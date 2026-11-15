import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { ensureFaqSchemaInMarkdown, parseFaqsAndSchema, FAQ_SCHEMA_PROMPT_DIRECTIVE } from "@/lib/faqSchema";

// Extract YouTube video ID from various URL formats
function extractYouTubeVideoId(url: string): string | null {
  if (!url) return null;
  const cleanUrl = url.trim();
  const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = cleanUrl.match(regExp);
  if (match && match[1]) return match[1];
  // If user passed a bare 11-character video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(cleanUrl)) return cleanUrl;
  return null;
}

// Fetch official YouTube metadata via YouTube Data API v3 if API key exists, or fallback to oEmbed
async function getYouTubeVideoMetadata(videoId: string, apiKey?: string) {
  let title = '';
  let description = '';
  let channelTitle = '';
  let tags: string[] = [];
  let thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  let duration = '';
  let viewCount = '';

  // 1. If user has YouTube API Key in settings
  if (apiKey) {
    try {
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${videoId}&key=${apiKey}`
      );
      if (res.ok) {
        const data = await res.json();
        if (data.items && data.items.length > 0) {
          const item = data.items[0];
          title = item.snippet?.title || '';
          description = item.snippet?.description || '';
          channelTitle = item.snippet?.channelTitle || '';
          tags = item.snippet?.tags || [];
          duration = item.contentDetails?.duration || '';
          viewCount = item.statistics?.viewCount || '';
          const thumbs = item.snippet?.thumbnails;
          thumbnailUrl = thumbs?.maxres?.url || thumbs?.standard?.url || thumbs?.high?.url || thumbnailUrl;
        }
      }
    } catch (e) {
      console.warn("YouTube Data API fetch error, falling back to oEmbed:", e);
    }
  }

  // 2. Fallback to oEmbed if title is not yet resolved
  if (!title) {
    try {
      const oembedRes = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
      );
      if (oembedRes.ok) {
        const oembedData = await oembedRes.json();
        title = oembedData.title || title;
        channelTitle = oembedData.author_name || channelTitle;
        thumbnailUrl = oembedData.thumbnail_url || thumbnailUrl;
      }
    } catch (e) {
      console.warn("oEmbed fetch error:", e);
    }
  }

  return {
    videoId,
    title: title || `YouTube Video (${videoId})`,
    description,
    channelTitle: channelTitle || 'YouTube Creator',
    tags,
    thumbnailUrl,
    duration,
    viewCount
  };
}

// Scrape YouTube transcript / captions directly from the video page
async function fetchYouTubeCaptions(videoId: string): Promise<string> {
  try {
    const videoPageRes = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9,ar;q=0.8',
      },
    });

    if (!videoPageRes.ok) return '';
    const html = await videoPageRes.text();

    // Look for captionTracks in ytInitialPlayerResponse
    const captionTracksMatch = html.match(/"captionTracks":\s*(\[.*?\])/);
    if (!captionTracksMatch || !captionTracksMatch[1]) {
      return '';
    }

    const captionTracks = JSON.parse(captionTracksMatch[1]);
    if (!Array.isArray(captionTracks) || captionTracks.length === 0) {
      return '';
    }

    // Prefer English or first track
    const selectedTrack =
      captionTracks.find((t: any) => t.languageCode === 'en' || t.languageCode?.startsWith('en')) ||
      captionTracks.find((t: any) => t.languageCode === 'ar') ||
      captionTracks[0];

    if (!selectedTrack?.baseUrl) return '';

    // Fetch the caption track XML/JSON
    const captionRes = await fetch(selectedTrack.baseUrl);
    if (!captionRes.ok) return '';
    const captionXml = await captionRes.text();

    // Parse XML text nodes
    const textMatches = captionXml.match(/<text[^>]*>([\s\S]*?)<\/text>/g);
    if (!textMatches) return '';

    const lines = textMatches.map((t) => {
      return t
        .replace(/<text[^>]*>/, '')
        .replace(/<\/text>/, '')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\n/g, ' ')
        .trim();
    }).filter(Boolean);

    // Group into coherent sentences / paragraphs
    return lines.join(' ');
  } catch (err) {
    console.warn("Could not fetch YouTube captions:", err);
    return '';
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      youtubeUrl,
      primaryKeyword,
      secondaryKeywords,
      targetWordCount = '1500-2500 words',
      targetLanguage = 'en',
      customTranscript = '',
      niche = 'Technology & Gadgets',
      apiKeys = {}
    } = body;

    if (!youtubeUrl) {
      return NextResponse.json({ error: "Missing YouTube URL." }, { status: 400 });
    }

    const videoId = extractYouTubeVideoId(youtubeUrl);
    if (!videoId) {
      return NextResponse.json(
        { error: "Invalid YouTube URL. Please provide a valid YouTube watch link, Shorts link, or video ID." },
        { status: 400 }
      );
    }

    // 1. Fetch video metadata using settings key if available
    const youtubeKey = apiKeys.youtubeKey || process.env.YOUTUBE_API_KEY;
    const metadata = await getYouTubeVideoMetadata(videoId, youtubeKey);

    // 2. Fetch transcript (automated captions from YouTube, or use customTranscript)
    let transcriptText = customTranscript ? customTranscript.trim() : '';
    if (!transcriptText) {
      transcriptText = await fetchYouTubeCaptions(videoId);
    }

    // 3. Resolve Gemini API Key from settings or environment
    const resolvedGeminiKey = apiKeys.geminiKey || process.env.GEMINI_API_KEY;
    if (!resolvedGeminiKey) {
      return NextResponse.json(
        { 
          error: "Gemini API Key is required. Please add your Gemini API Key in Platform Settings or environment variables.",
          video: metadata
        },
        { status: 400 }
      );
    }

    const isArabic = targetLanguage === 'ar';
    const effectiveKeyword = primaryKeyword?.trim() || metadata.title.replace(/[\(\[\{].*?[\)\]\}]/g, '').trim();

    // 4. Build prompt adhering to the user's exact instructions and strict SEO rules
    const promptInstructions = `You are a World-Class SEO Content Creator, Affiliate Strategist, and Conversion Rate Optimization (CRO) Copywriter.

Process the YouTube video provided at this URL: ${youtubeUrl}

VIDEO METADATA:
- Video Title: ${metadata.title}
- Channel / Creator: ${metadata.channelTitle}
- Video URL: https://www.youtube.com/watch?v=${videoId}
- Primary Focus Keyword: "${effectiveKeyword}"
- Secondary Concepts: "${secondaryKeywords || (metadata.tags.slice(0, 5).join(', ') || 'Extracted from video content')}"
- Niche / Industry: "${niche}"
- Target Word Count: ${targetWordCount} (Aim for comprehensive depth between 1500 and 2500 words)
- Target Language: ${isArabic ? 'ARABIC (العربية الفصيحة المعاصرة)' : 'ENGLISH (en)'}

VIDEO TRANSCRIPT / CONTENT SOURCE:
${transcriptText ? transcriptText.substring(0, 16000) : (metadata.description || 'No direct transcript available. Synthesize an in-depth review based on video title, description, and deep topical domain expertise.')}

${metadata.description ? `\nVIDEO DESCRIPTION & CHAPTERS:\n${metadata.description.substring(0, 3000)}` : ''}

YOUR TASKS:
1. Extract the core message, main points, step-by-step instructions, and key insights from the video transcript and content.
2. Filter out all conversational spoken filler (e.g., "welcome back to the channel", "don't forget to like and subscribe", "hit that notification bell", sponsor pitches, audio stumbles).
3. Convert the content into a complete, comprehensive, highly authoritative SEO-optimized blog post in ${isArabic ? 'fluent Arabic' : 'fluent English'}.
4. Use proper Markdown hierarchy:
   - Exactly ONE <h1> (# Title) for the main article title.
   - Clear <h2> (## Subheadings) and <h3> (### Key Steps / Sections).
   - Clean bullet points for key steps and takeaways.
   - Bold text for crucial terminology and figures.
5. Add an engaging Introduction, structured in-depth Body Paragraphs, and an Actionable Conclusion with FAQs.
6. Target Word Count: ${targetWordCount}.

STRICT SEO & WRITING RULES (ABSOLUTE ENFORCEMENT):
1. STRICT KEYWORD DENSITY CONTROL:
   - The primary keyword is: "${effectiveKeyword}"
   - NEVER overuse or stuff the keyword. Keep density strictly under 1.2%.
   - Place the EXACT primary keyword ONLY 3 TO 4 TIMES IN THE ENTIRE ARTICLE:
     * 1x in the Main H1 Title (#)
     * 1x in the Introduction (first 100 words)
     * 1x in ONE Subheading (##)
     * 1x in the Conclusion
   - In all other places, you MUST use natural synonyms, brand names, or contextual proxies (e.g. ${isArabic ? '"هذه المنصة"، "هذا النظام"، "هذه الأداة"، "البرنامج"، "الدليل"' : '"this platform", "the software", "this system", "the tool", "this guide"'}).
   - STRICT BAN on repeating the long-tail keyword string inside body paragraphs, lists, or sentence endings.

2. AUTHENTIC HUMAN TONE (BURSTINESS & PERPLEXITY):
   - Write from a first-person practitioner perspective ("I tested", "in my workflow", "what I noticed").
   - Dynamic sentence variety: mix quick punchy statements with rich, analytical insights.
   - BAN ALL ROBOTIC CLICHÉS:
     🚫 Do NOT use: "In conclusion", "Furthermore", "Moreover", "Delve into", "Testament", "It is important to remember", "In today's fast-paced world", "At the end of the day", "علاوة على ذلك", "في ختام القول", "جدير بالذكر", "في عصرنا الحالي".

3. PRODUCT / VIDEO IMAGE INJECTION:
   - Embed this exact image tag immediately following the introduction or near the review section:
   <p dir="ltr" style="text-align: center;"><img src="${metadata.thumbnailUrl}" alt="${effectiveKeyword} Official Video Overview & Insights" /></p>

4. CONVERSION OPTIMIZATION & COMPARISON TABLE:
   - Include at least one clean Markdown comparison table (| Feature / Aspect | Practical Verdict | Rating |) summarizing key specs or pros/cons extracted from the video.

${FAQ_SCHEMA_PROMPT_DIRECTIVE}

6. META DESCRIPTION (GOOGLE CTR SNIPPET):
   At the very end of the article, provide:
   ---
   ### 🔍 Meta Description (Google CTR Snippet)
   A 150-character meta description stating the audience's problem, the solution in the article, and the benefit they gain.`;

    const ai = new GoogleGenAI({
      apiKey: resolvedGeminiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const candidateModels = [
      "gemini-3.1-flash-lite",
      "gemini-3.7-flash",
      "gemini-flash-latest"
    ];

    let generatedText = '';
    let usedModel = '';

    for (const modelName of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: promptInstructions,
        });

        if (response && response.text) {
          generatedText = response.text;
          usedModel = modelName;
          break;
        }
      } catch (err: any) {
        console.warn(`Attempt with ${modelName} failed:`, err?.message || err);
      }
    }

    if (!generatedText) {
      return NextResponse.json(
        { error: "Failed to generate article from video. Please check your Gemini API key." },
        { status: 500 }
      );
    }

    // Automatically ensure Schema.org FAQPage JSON-LD is embedded in the markdown output
    generatedText = ensureFaqSchemaInMarkdown(generatedText);
    const parsedFaqData = parseFaqsAndSchema(generatedText);

    // Extract Meta Description from the output if present
    let extractedMeta = '';
    const metaMatch = generatedText.match(/Meta Description.*?\n+([^\n#]+)/i);
    if (metaMatch && metaMatch[1]) {
      extractedMeta = metaMatch[1].replace(/^[>\s*-]+/, '').trim();
    }

    // Calculate word count
    const words = generatedText.trim().split(/\s+/).filter(Boolean).length;

    return NextResponse.json({
      success: true,
      video: metadata,
      hasTranscript: Boolean(transcriptText),
      transcriptSnippet: transcriptText ? transcriptText.substring(0, 300) + '...' : '',
      primaryKeyword: effectiveKeyword,
      articleMarkdown: generatedText,
      metaDescription: extractedMeta,
      faqSchema: parsedFaqData,
      wordCount: words,
      usedModel
    });
  } catch (error: any) {
    console.error("Video to Article Route Error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error while processing video." },
      { status: 500 }
    );
  }
}
