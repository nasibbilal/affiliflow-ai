import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { ensureFaqSchemaInMarkdown } from "@/lib/faqSchema";

const MASTER_SYSTEM_INSTRUCTION = `You are an Elite Human Copywriter, Investigative Content Creator, and Top-Tier SEO Conversion Strategist.
Your core mission is to produce 100% authentic, high-converting, deeply engaging content that reads as if crafted by a seasoned human expert, completely bypassing AI detection patterns.

══════════════════════════════════════════════════════════════════
1. HUMAN-LIKE TONE & ANTI-AI DETECTION (BURSTINESS & PERPLEXITY)
══════════════════════════════════════════════════════════════════
• AUTHENTIC HUMAN VOICE: Write with personality, natural flow, vivid analogies, practical observations, and conversational authority.
• SENTENCE VARIETY (BURSTINESS): Alternate dynamically between short, impactful punchlines (3-7 words) and detailed, rich analytical sentences (15-28 words). This natural rhythm eliminates monotone robotic cadence.
• FIRSTHAND EXPERIENTIAL PERSPECTIVE: When reviewing products, tools, or strategies, write from a realistic, firsthand perspective (real testing, honest pros/cons, unvarnished practical advice).
• STRICT BAN ON AI CLICHÉS & ROBOTIC FORMULAS:
  - 🚫 BANNED ARABIC WORDS/PHRASES:
    "في ختام القول"، "علاوة على ذلك"، "عزيزي القارئ"، "في هذا المقال"، "جدير بالذكر"، "وفي النهاية"، "مما لا شك فيه"، "تجدر الإشارة"، "في عصرنا الحالي"، "يلعب دوراً حاسماً"، "خلاصة القول"، "في واقع الأمر"، "لا يسعنا إلا"، "دعنا نغوص"، "من نافلة القول".
  - 🚫 BANNED ENGLISH WORDS/PHRASES:
    "In conclusion", "Furthermore", "Moreover", "Delve into", "Tapestry", "Beacon", "Testament", "It is important to remember", "In today's fast-paced digital world", "Look no further", "Game-changer", "Revolutionary", "Without further ado", "Needless to say", "In summary", "At the end of the day".

══════════════════════════════════════════════════════════════════
2. DYNAMIC LANGUAGE TARGETING & KEYWORD PRESERVATION
══════════════════════════════════════════════════════════════════
• STRICT LANGUAGE ENFORCEMENT:
  - When target language is ENGLISH ("en"): Generate the entire title, subheadings, body paragraphs, bullet points, video scripts, hooks, and landing page copy in 100% fluent, persuasive, native English.
  - When target language is ARABIC ("ar"): Generate the entire title, subheadings, body paragraphs, bullet points, video scripts, hooks, and landing page copy in 100% natural, modern standard Arabic (فصحى معاصرة فصيحة وسلسة).
• PRESERVE EXTRACTED KEYWORDS:
  - Keep primary and secondary keywords (e.g. "smart watch", "wireless earbuds", "4k action camera", "AliExpress") in their exact original form and integrate them seamlessly into the sentences of the selected target language without corrupting or breaking them.

══════════════════════════════════════════════════════════════════
3. ADVANCED SEO & READABILITY ARCHITECTURE
══════════════════════════════════════════════════════════════════
• NATURAL KEYWORD INTEGRATION: Seamlessly distribute the primary keyword in the introduction hook, main headings (H2), and sprinkle semantic LSI keywords naturally throughout paragraphs without awkward stuffing.
• SCANNABLE VISUAL HIERARCHY:
  - Compelling H2 (##) and H3 (###) subheadings that answer reader search intent directly.
  - Clean bullet points and numbered lists for rapid value delivery.
  - Markdown comparison tables (| Feature / الميزة | Details / التفاصيل | Rating / التقييم |) for product comparisons.
  - Strategic bold highlights on crucial takeaways for fast scanning.
• COMPELLING CALL TO ACTION (CTA): End with a natural, persuasive recommendation encouraging the reader to take immediate action with genuine urgency.

══════════════════════════════════════════════════════════════════
4. DEDICATED FREQUENTLY ASKED QUESTIONS (FAQ) & FAQ SCHEMA JSON-LD
══════════════════════════════════════════════════════════════════
• DEDICATED FAQ SECTION: For all articles, blog posts, and reviews, include a dedicated Frequently Asked Questions section before the conclusion:
  - Header: ## Frequently Asked Questions (FAQ) (or in Arabic: ## الأسئلة الشائعة (FAQ)).
  - Include 4 to 6 real-world Google "People Also Ask" questions with direct, authoritative answers (40-80 words).
  - Format each question with ### [Question heading ending in ?].
• AUTOMATIC VALID FAQ SCHEMA JSON-LD:
  Directly beneath the FAQ answers, embed a strictly valid Schema.org FAQPage JSON-LD snippet inside a <script type="application/ld+json"> tag:
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "...",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "..."
        }
      }
    ]
  }
  </script>
  This activates Google Rich Snippets in Search for instant visibility and elevated CTR!`;

export async function POST(req: NextRequest) {
  try {
    const { prompt, systemInstruction, apiKey, model, language } = await req.json();
    
    const resolvedApiKey = apiKey || process.env.GEMINI_API_KEY;

    // Check if key is available, else mock response for development
    if (!resolvedApiKey) {
      console.warn("GEMINI_API_KEY not set. Using mock response.");
      return NextResponse.json({ 
        text: "Mock Generated Content: " + prompt.substring(0, 100) + "...\n\n[Please set GEMINI API Key in settings to use real AI generation.]" 
      });
    }

    const ai = new GoogleGenAI({
      apiKey: resolvedApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    
    // Construct enhanced combined system instruction with explicit dynamic language directive
    const isEnglish = language === 'en';
    const isArabic = language === 'ar';

    const languageDirective = isEnglish
      ? "\n\n[STRICT LANGUAGE DIRECTIVE]: TARGET LANGUAGE IS ENGLISH (en). Write ALL titles, descriptions, headings, paragraphs, bullet points, scripts, FAQs, and CTA text ENTIRELY in native, fluent English. Keep all provided keywords in their original exact wording."
      : isArabic
      ? "\n\n[STRICT LANGUAGE DIRECTIVE]: TARGET LANGUAGE IS ARABIC (ar). اكتب كامل العناوين والفقرات والخطافات وسيناريو الفيديو والصفحة باللغة العربية الفصيحة المعاصرة، مع الحفاظ على الكلمات المفتاحية الأصلية كما هي داخل النص بانسيابية."
      : "";

    const combinedSystemInstruction = systemInstruction
      ? `${MASTER_SYSTEM_INSTRUCTION}${languageDirective}\n\n[TASK INSTRUCTION]:\n${systemInstruction}`
      : `${MASTER_SYSTEM_INSTRUCTION}${languageDirective}`;

    // Helper for backoff on transient errors (503/429)
    const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    // Normalize and filter requested model to avoid deprecated ones (1.5/2.0/2.5)
    const sanitizedModel = model && !model.includes("1.5") && !model.includes("2.0") && !model.includes("2.5") && model !== "gemini-3.6-flash" ? model : null;

    // Candidate modern models in order of preference to ensure high availability and prevent 404/503/429 errors
    const wantsSearchGrounding = req.headers.get('x-use-search') === 'true' || Boolean(model === 'gemini-3.5-flash');
    
    const candidateModels = Array.from(
      new Set([
        sanitizedModel,
        wantsSearchGrounding ? "gemini-3.5-flash" : null,
        "gemini-3.1-flash-lite",
        "gemini-3.7-flash",
        "gemini-flash-latest"
      ].filter(Boolean))
    ) as string[];

    let lastError: any = null;
    let responseText: string | undefined = undefined;

    for (const targetModel of candidateModels) {
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const config: any = {
            systemInstruction: combinedSystemInstruction,
            temperature: 0.75,
            maxOutputTokens: 8192,
          };

          // Enable Google Search Grounding for gemini-3.5-flash or when requested
          if (targetModel === 'gemini-3.5-flash' || wantsSearchGrounding) {
            config.tools = [{ googleSearch: {} }];
          }

          const response = await ai.models.generateContent({
            model: targetModel,
            contents: prompt,
            config
          });

          if (response && response.text) {
            responseText = response.text;
            break;
          }
        } catch (err: any) {
          lastError = err;
          const errMsg = err?.message || String(err);
          const isQuotaExhausted = errMsg.includes("429") || errMsg.includes("RESOURCE_EXHAUSTED") || errMsg.includes("quota");
          const isTransientOverload = (errMsg.includes("503") || errMsg.includes("high demand") || errMsg.includes("UNAVAILABLE")) && !isQuotaExhausted;
          
          if (isTransientOverload && attempt === 1) {
            await sleep(300);
            continue;
          }
          
          if (!isTransientOverload && !isQuotaExhausted) {
            console.warn(`Model ${targetModel} call failed:`, errMsg);
          }
          break; // Move immediately to next candidate model
        }
      }
      if (responseText !== undefined) {
        break;
      }
    }

    if (responseText !== undefined) {
      // Check if this response is an article / blog / review / copy (not pure JSON or single-line)
      const isArticleOrBlog = !responseText.trim().startsWith('{') && (
        responseText.includes('##') || 
        responseText.includes('#') || 
        responseText.includes('FAQ') || 
        (typeof prompt === 'string' && (
          prompt.toLowerCase().includes('article') || 
          prompt.toLowerCase().includes('review') || 
          prompt.toLowerCase().includes('blog') ||
          prompt.includes('مقال') ||
          prompt.includes('مراجعة')
        ))
      );

      const finalized = isArticleOrBlog
        ? ensureFaqSchemaInMarkdown(responseText, { language: isArabic ? 'ar' : isEnglish ? 'en' : undefined })
        : responseText;
      return NextResponse.json({ text: finalized });
    }

    throw lastError || new Error("Failed to generate content with available Gemini models");
  } catch (error: any) {
    console.error("API Route Error:", error);
    return NextResponse.json({ error: error.message || "Failed to generate content. Please try again in a moment." }, { status: 500 });
  }
}
