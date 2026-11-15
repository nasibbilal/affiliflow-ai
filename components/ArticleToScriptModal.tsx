'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '@/components/providers';
import { Button, Input, Card, Label, Select, Textarea } from '@/components/ui';
import { 
  Video, Youtube, Share2, Sparkles, Copy, Check, X, RefreshCw, 
  Play, Smartphone, Monitor, Film, Wand2, Eye, Download, FileText,
  TrendingUp, Award, Zap, Layers, MessageSquare, ArrowRight, Tag,
  Clock, Volume2, ShieldCheck, CheckCircle2, ChevronRight, ExternalLink,
  BookOpen, ArrowLeftRight, CheckCheck, HelpCircle, Search, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { parseFaqsAndSchema, ensureFaqSchemaInMarkdown } from '@/lib/faqSchema';

export interface ArticleToScriptModalProps {
  isOpen: boolean;
  onClose: () => void;
  articleText: string;
  primaryKeyword?: string;
  niche?: string;
  affiliateUrl?: string;
  initialMode?: 'article_to_script' | 'video_to_article';
  onArticleGenerated?: (articleMarkdown: string, keyword?: string) => void;
}

export type TargetVideoPlatform = 'youtube_long' | 'youtube_shorts' | 'tiktok' | 'instagram_reels' | 'facebook_watch';

export function ArticleToScriptModal({
  isOpen,
  onClose,
  articleText,
  primaryKeyword = '',
  niche = '',
  affiliateUrl = '',
  initialMode = 'article_to_script',
  onArticleGenerated
}: ArticleToScriptModalProps) {
  const { language, apiKeys } = useApp();
  const isArabic = language === 'ar';

  // Mode: Article -> Video Script OR Video URL -> SEO Article
  const [modalMode, setModalMode] = useState<'article_to_script' | 'video_to_article'>(initialMode);

  useEffect(() => {
    if (isOpen && initialMode) {
      setModalMode(initialMode);
    }
  }, [isOpen, initialMode]);

  // ==========================================
  // STATE: Article -> Video Script (Mode 1)
  // ==========================================
  const [platform, setPlatform] = useState<TargetVideoPlatform>('youtube_long');
  const [targetDuration, setTargetDuration] = useState<string>('8-10_min');
  const [tone, setTone] = useState<string>('authoritative');
  const [includeBRoll, setIncludeBRoll] = useState<boolean>(true);
  
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [scriptOutput, setScriptOutput] = useState<string>('');
  const [scriptActiveTab, setScriptActiveTab] = useState<'script' | 'teleprompter' | 'seo_pack' | 'broll'>('script');

  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedTeleprompter, setCopiedTeleprompter] = useState(false);
  const [copiedSEO, setCopiedSEO] = useState(false);
  const [teleprompterSpeed, setTeleprompterSpeed] = useState<number>(1);
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'huge'>('large');

  // ==========================================
  // STATE: Video URL -> SEO Article (Mode 2)
  // ==========================================
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [videoKeyword, setVideoKeyword] = useState(primaryKeyword || '');
  const [secondaryConcepts, setSecondaryConcepts] = useState('');
  const [targetWordCount, setTargetWordCount] = useState('1500-2500 words');
  const [articleLanguage, setArticleLanguage] = useState<'en' | 'ar'>(language === 'ar' ? 'ar' : 'en');
  const [customTranscript, setCustomTranscript] = useState('');
  const [showCustomTranscript, setShowCustomTranscript] = useState(false);

  const [isGeneratingArticle, setIsGeneratingArticle] = useState(false);
  const [articleOutput, setArticleOutput] = useState<string>('');
  const [metaDescription, setMetaDescription] = useState<string>('');
  const [extractedVideoData, setExtractedVideoData] = useState<any>(null);
  const [articleActiveTab, setArticleActiveTab] = useState<'article' | 'preview' | 'seo_meta' | 'video_info'>('article');
  const [articleWordCount, setArticleWordCount] = useState<number>(0);
  const [appliedToEditor, setAppliedToEditor] = useState(false);
  const [articleError, setArticleError] = useState<string | null>(null);

  const [copiedArticleMarkdown, setCopiedArticleMarkdown] = useState(false);
  const [copiedArticleHtml, setCopiedArticleHtml] = useState(false);
  const [copiedArticleMeta, setCopiedArticleMeta] = useState(false);
  const [copiedFaqSchema, setCopiedFaqSchema] = useState(false);

  const articleFaqSchema = useMemo(() => {
    return articleOutput ? parseFaqsAndSchema(articleOutput) : null;
  }, [articleOutput]);

  // Extract clean text from incoming article
  const cleanArticleText = useMemo(() => {
    if (!articleText) return '';
    return articleText
      .replace(/\[IMAGE_\d(?::\s*[^\]]*)?\]/g, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }, [articleText]);

  // Update video keyword when modal opens with props
  useEffect(() => {
    if (primaryKeyword && !videoKeyword) {
      setVideoKeyword(primaryKeyword);
    }
  }, [primaryKeyword, videoKeyword]);

  // ==========================================
  // HANDLERS: Script Generation
  // ==========================================
  const handleGenerateScript = async () => {
    const sourceContent = cleanArticleText || articleOutput;
    if (!sourceContent || isGeneratingScript) return;
    setIsGeneratingScript(true);
    setScriptOutput('');

    try {
      const platformNames: Record<TargetVideoPlatform, string> = {
        youtube_long: 'YouTube In-Depth Long-Form Video (16:9 Landscape, High Ranking SEO Video Essay)',
        youtube_shorts: 'YouTube Shorts (9:16 Vertical, 60-Second High Retention Fast-Paced Script)',
        tiktok: 'TikTok Viral Review Video (9:16 Vertical, Hook-First Native Storytelling)',
        instagram_reels: 'Instagram Reels (9:16 Vertical, High Visual Aesthetic & Instant Engagement)',
        facebook_watch: 'Facebook Watch (16:9 or 1:1, Story-Driven Problem-Agitation-Solution Video)'
      };

      const promptText = `You are a world-class YouTube Video Director, Video Editor, and Conversion Rate Optimization (CRO) Scriptwriter specializing in Maximum Audience Retention (AVD > 60%) and #1 YouTube Search Rankings.

TASK: Convert the following written blog/review article into a professional, high-ranking, highly-engaging VIDEO SCRIPT designed to rank #1 on ${platformNames[platform]} search and maximize viewer retention!

CRITICAL AUDIENCE RETENTION & VIDEO SEO RULES:
1. NO FILLER OR BORING INTROS: DO NOT start with "Hello guys welcome back to my channel" or "In this video today". Start IMMEDIATELY with an intense 0-5 second visual/verbal Hook (Pattern Interrupt).
2. OPEN LOOP (TEASER AT 30 SECONDS): Create an intriguing Open Loop early in the script teasing a major reveal/test/warning coming up later in the video.
3. SEARCH INTENT AUDIO INDEXING: Articulate the primary keyword "${videoKeyword || primaryKeyword || 'Product'}" naturally within the first 30 seconds so YouTube's Automatic Captioning AI indexes the audio for #1 Search Rankings.
4. MICRO-HOOKS EVERY 45 SECONDS: Insert visual cutaways, sound effect cues, price comparisons, and screen text overlays every 30-45 seconds to refresh visual attention and prevent drop-off.
5. HIGH-CONVERTING AFFILIATE CTA (AT RETENTION PEAK): Direct viewers to the affiliate link "${affiliateUrl || 'https://example.com'}" in the description and pinned comment during the natural decision-making climax of the video.

SCRIPT REQUIREMENTS:
1. Target Platform: ${platformNames[platform]}
2. Target Duration: ${targetDuration}
3. Voice & Tone: ${tone} (Authentic practitioner perspective, 100% human voice, zero robotic AI clichés)
4. Primary Focus Keyword: "${videoKeyword || primaryKeyword || 'Product'}"
5. Affiliate Target Link: "${affiliateUrl || 'https://example.com'}"
6. Include B-Roll & Visual Scene Cues: ${includeBRoll ? 'YES (Add clear bracketed visual cues like [VISUAL: Close-up of build quality], [SOUND EFFECT: Whoosh], [ON-SCREEN TEXT: 50% Off Deal], [GRAPHIC: Comparison Chart])' : 'NO'}

REQUIRED SCRIPT SECTIONS TO GENERATE:
SECTION 1: 🎬 FULL RETENTION-OPTIMIZED SCRIPT (With Visuals, Audio & On-Screen Overlay Text)
SECTION 2: 📺 VIDEO SEO & PUBLISHING PACK (FOR #1 RANKING)
SECTION 3: 🗣️ CLEAN TELEPROMPTER VOICE-ONLY TEXT

${isArabic ? 'Write everything in fluent, highly engaging, persuasive ARABIC language.' : 'Write everything in fluent, high-converting ENGLISH.'}

ARTICLE TEXT TO CONVERT:
${sourceContent}`;

      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptText,
          systemInstruction: isArabic ? 'You are a master video producer writing in fluent Arabic.' : 'You are a master video producer writing in fluent English.',
          apiKey: apiKeys.geminiKey,
          temperature: 0.7,
          language: isArabic ? 'ar' : 'en'
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to generate video script');
      }

      const data = await res.json();
      setScriptOutput(data.text || '');
    } catch (err: any) {
      console.error('Video script generation error:', err);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  // ==========================================
  // HANDLERS: Video URL -> SEO Article Generation
  // ==========================================
  const handleGenerateArticleFromVideo = async () => {
    if (!youtubeUrl.trim() || isGeneratingArticle) return;
    setIsGeneratingArticle(true);
    setArticleError(null);
    setAppliedToEditor(false);

    try {
      const res = await fetch('/api/video-to-article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          youtubeUrl: youtubeUrl.trim(),
          primaryKeyword: videoKeyword.trim(),
          secondaryKeywords: secondaryConcepts.trim(),
          targetWordCount,
          targetLanguage: articleLanguage,
          customTranscript,
          niche: niche || 'General',
          apiKeys
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to process YouTube video into an article.');
      }

      setArticleOutput(data.articleMarkdown || '');
      setMetaDescription(data.metaDescription || '');
      setArticleWordCount(data.wordCount || 0);
      setExtractedVideoData(data.video || null);
      if (data.primaryKeyword && !videoKeyword) {
        setVideoKeyword(data.primaryKeyword);
      }
      setArticleActiveTab('article');
    } catch (err: any) {
      console.error('Error generating article from video:', err);
      setArticleError(err.message || 'Failed to generate article from YouTube video.');
    } finally {
      setIsGeneratingArticle(false);
    }
  };

  // Insert generated article into main editor
  const handleApplyToMainEditor = () => {
    if (!articleOutput) return;
    if (onArticleGenerated) {
      onArticleGenerated(articleOutput, videoKeyword || extractedVideoData?.title);
      setAppliedToEditor(true);
      setTimeout(() => {
        setAppliedToEditor(false);
      }, 3000);
    }
  };

  // Convert newly generated article to video script
  const handleSendArticleToScriptMode = () => {
    if (!articleOutput) return;
    setModalMode('article_to_script');
  };

  // Copy helper
  const handleCopyText = (textToCopy: string, setCopiedFn: (val: boolean) => void) => {
    navigator.clipboard.writeText(textToCopy);
    setCopiedFn(true);
    setTimeout(() => setCopiedFn(false), 2000);
  };

  // Parsed sections for script mode
  const teleprompterText = useMemo(() => {
    if (!scriptOutput) return '';
    const sectionMatch = scriptOutput.match(/SECTION 3:.*?\n([\s\S]*)/i) || scriptOutput.match(/TELEPROMPTER[\s\S]*/i);
    if (sectionMatch && sectionMatch[1]) return sectionMatch[1].trim();
    return scriptOutput
      .replace(/\[VISUAL:[^\]]*\]/gi, '')
      .replace(/\[ON-SCREEN TEXT:[^\]]*\]/gi, '')
      .replace(/\[GRAPHIC:[^\]]*\]/gi, '')
      .replace(/\[B-ROLL:[^\]]*\]/gi, '')
      .trim();
  }, [scriptOutput]);

  const seoPackText = useMemo(() => {
    if (!scriptOutput) return '';
    const sectionMatch = scriptOutput.match(/SECTION 2:.*?\n([\s\S]*?)(?=SECTION 3:|$)/i);
    if (sectionMatch && sectionMatch[1]) return sectionMatch[1].trim();
    return '';
  }, [scriptOutput]);

  const brollText = useMemo(() => {
    if (!scriptOutput) return '';
    const visualMatches = scriptOutput.match(/\[(VISUAL|ON-SCREEN TEXT|GRAPHIC|B-ROLL):[^\]]+\]/gi);
    if (visualMatches && visualMatches.length > 0) {
      return visualMatches.map((m, idx) => `Shot ${idx + 1}: ${m}`).join('\n\n');
    }
    return 'No specific B-Roll tags detected in output.';
  }, [scriptOutput]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Modal Top Header with 2-Way Switcher */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-rose-600 to-indigo-600 text-white shadow-lg shadow-rose-500/20">
              {modalMode === 'video_to_article' ? (
                <FileText className="w-5 h-5 text-indigo-200" />
              ) : (
                <Video className="w-5 h-5 text-rose-200" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  {modalMode === 'video_to_article' 
                    ? (isArabic ? 'تحويل رابط فيديو يوتيوب إلى مقال SEO متصدر' : 'Convert YouTube Video URL to SEO Blog Post')
                    : (isArabic ? 'تحويل المقال إلى سكريبت فيديو متصدر' : 'Convert Article to High-Ranking Video Script')
                  }
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {modalMode === 'video_to_article' ? 'YouTube ➔ Article' : 'Article ➔ Video Script'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {modalMode === 'video_to_article' 
                  ? (isArabic 
                      ? 'استخرج النقاط الجوهرية والخطوات العملية من رابط أي فيديو يوتيوب وحوّله إلى مقال سيو بشري 100% بدون حشو كلمات.' 
                      : 'Extract core insights and step-by-step guidance from any YouTube URL and convert it into a comprehensive, high-ranking SEO article.')
                  : (isArabic 
                      ? 'حوّل مقالك إلى سكريبت فيديو احترافي مع المشاهد البصرية، الكلمات المنطوقة، وحزمة سيو يوتيوب ليتصدر نتائج البحث.'
                      : 'Transform your review article into a high-retention video script with visual prompts, voiceover cues, and full YouTube SEO pack.')
                }
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* 2-Way Mode Switcher Tabs */}
            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setModalMode('video_to_article')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  modalMode === 'video_to_article'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Youtube className="w-3.5 h-3.5 text-rose-400" />
                <span>{isArabic ? 'فيديو ⬅ مقال SEO 📝' : 'Video ➔ Article 📝'}</span>
              </button>

              <button
                type="button"
                onClick={() => setModalMode('article_to_script')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  modalMode === 'article_to_script'
                    ? 'bg-gradient-to-r from-rose-600 via-purple-600 to-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Video className="w-3.5 h-3.5 text-rose-300" />
                <span>{isArabic ? 'مقال ⬅ سكريبت فيديو 🎬' : 'Article ➔ Script 🎬'}</span>
              </button>
            </div>

            <button 
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Main Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 custom-scrollbar">

          {/* ======================================================== */}
          {/* MODE 2: YOUTUBE VIDEO URL TO SEO ARTICLE                 */}
          {/* ======================================================== */}
          {modalMode === 'video_to_article' && (
            <div className="space-y-5">
              {/* YouTube Input & Controls Panel */}
              <div className="bg-slate-950/80 p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Youtube className="w-4 h-4 text-rose-500" />
                    {isArabic ? '1. رابط فيديو يوتيوب والكلمة المستهدفة' : '1. YouTube Video URL & Target Keyword'}
                  </h4>
                  <span className="text-[11px] text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                    {isArabic ? 'استخراج ذكي بدون حشو كلمات (3-4 مرات فقط)' : 'Zero Keyword Stuffing (3-4x Max)'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  {/* YouTube URL input */}
                  <div className="md:col-span-8">
                    <Label className="text-[11px] text-slate-300 mb-1 block">
                      {isArabic ? 'رابط فيديو يوتيوب (YouTube Video URL):' : 'YouTube Video URL (watch, shorts, or share link):'}
                    </Label>
                    <div className="relative">
                      <Input
                        value={youtubeUrl}
                        onChange={(e) => setYoutubeUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                        className="bg-slate-900 border-slate-700 text-xs text-slate-100 pl-9 pr-3 h-10 font-mono"
                      />
                      <Youtube className="w-4 h-4 text-rose-500 absolute left-3 top-3" />
                    </div>
                  </div>

                  {/* Target Primary Keyword */}
                  <div className="md:col-span-4">
                    <Label className="text-[11px] text-slate-300 mb-1 block">
                      {isArabic ? 'الكلمة المفتاحية الرئيسية (3-4 مرات كحد أقصى):' : 'Primary Focus Keyword (Max 3-4x):'}
                    </Label>
                    <Input
                      value={videoKeyword}
                      onChange={(e) => setVideoKeyword(e.target.value)}
                      placeholder={isArabic ? 'اترك فارغاً للاستخراج التلقائي' : 'Leave empty to auto-extract'}
                      className="bg-slate-900 border-slate-700 text-xs text-slate-100 h-10"
                    />
                  </div>
                </div>

                {/* Second row: Word count, Language, Secondary concepts */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <Label className="text-[11px] text-slate-300 mb-1 block">
                      {isArabic ? 'حجم المقال المستهدف (Word Count):' : 'Target Word Count:'}
                    </Label>
                    <Select
                      value={targetWordCount}
                      onChange={(e) => setTargetWordCount(e.target.value)}
                      className="bg-slate-900 border-slate-700 text-xs text-slate-200 h-9"
                    >
                      <option value="1500-2500 words">{isArabic ? '1500 - 2500 كلمة (مقال شامل متصدر)' : '1500 - 2500 Words (Comprehensive)'}</option>
                      <option value="1000-1500 words">{isArabic ? '1000 - 1500 كلمة (مقال متوسط)' : '1000 - 1500 Words (Standard)'}</option>
                      <option value="2500-3500 words">{isArabic ? '2500 - 3500 كلمة (دليل مرجعي ضخم)' : '2500 - 3500 Words (Ultimate Guide)'}</option>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-[11px] text-slate-300 mb-1 block">
                      {isArabic ? 'لغة المقال الناتجة:' : 'Output Article Language:'}
                    </Label>
                    <Select
                      value={articleLanguage}
                      onChange={(e) => setArticleLanguage(e.target.value as 'en' | 'ar')}
                      className="bg-slate-900 border-slate-700 text-xs text-slate-200 h-9"
                    >
                      <option value="en">{isArabic ? 'الإنجليزية (English) 🇺🇸' : 'English 🇺🇸'}</option>
                      <option value="ar">{isArabic ? 'العربية الفصيحة 🇸🇦' : 'Arabic (فصحى) 🇸🇦'}</option>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-[11px] text-slate-300 mb-1 block">
                      {isArabic ? 'مفاهيم ومصطلحات ثانوية (اختياري):' : 'Secondary Concepts (Optional):'}
                    </Label>
                    <Input
                      value={secondaryConcepts}
                      onChange={(e) => setSecondaryConcepts(e.target.value)}
                      placeholder={isArabic ? 'مفاهيم فرعية مفصولة بفواصل' : 'E.g. S2S tracking, Deep linking'}
                      className="bg-slate-900 border-slate-700 text-xs text-slate-100 h-9"
                    />
                  </div>
                </div>

                {/* Optional Custom Transcript Collapsible */}
                <div>
                  <button
                    type="button"
                    onClick={() => setShowCustomTranscript(!showCustomTranscript)}
                    className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium"
                  >
                    <span>{showCustomTranscript ? '▼' : '►'}</span>
                    <span>{isArabic ? 'لصق تفريغ الفيديو أو ملاحظات مخصصة يدوياً (اختياري / في حال كان الفيديو بدون ترجمة تلقائية)' : 'Paste Custom Video Transcript or Notes (Optional fallback)'}</span>
                  </button>

                  {showCustomTranscript && (
                    <div className="mt-2">
                      <Textarea
                        value={customTranscript}
                        onChange={(e) => setCustomTranscript(e.target.value)}
                        placeholder={isArabic ? 'الصق تفريغ الفيديو أو النص هنا في حال رغبت بتجاوز الاستخراج الآلي...' : 'Paste transcript text or speech notes here if you want to override automated extraction...'}
                        className="bg-slate-900 border-slate-700 text-xs text-slate-200 h-24 font-mono"
                      />
                    </div>
                  )}
                </div>

                {/* Action Button */}
                <div className="pt-1">
                  <Button
                    onClick={handleGenerateArticleFromVideo}
                    disabled={isGeneratingArticle || !youtubeUrl.trim()}
                    className="w-full h-10 bg-gradient-to-r from-rose-600 via-purple-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-500/20 border border-purple-400/30 flex items-center justify-center gap-2"
                  >
                    {isGeneratingArticle ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
                        <span>{isArabic ? 'جاري استخراج الفيديو وكتابة المقال البشري المتصدر...' : 'Extracting Video & Generating 1500+ Word Human SEO Article...'}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-amber-300" />
                        <span>{isArabic ? '🚀 تحويل الفيديو إلى مقال SEO متكامل وبشري 100%' : '🚀 Convert Video into Full SEO Blog Post'}</span>
                      </>
                    )}
                  </Button>
                </div>

                {/* Error Banner */}
                {articleError && (
                  <div className="p-3 bg-red-950/50 border border-red-500/40 rounded-xl text-xs text-red-300 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>{articleError}</span>
                  </div>
                )}
              </div>

              {/* Video Info Preview (if fetched) */}
              {extractedVideoData && (
                <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center gap-3">
                  {extractedVideoData.thumbnailUrl && (
                    <img 
                      src={extractedVideoData.thumbnailUrl} 
                      alt={extractedVideoData.title} 
                      className="w-24 h-16 object-cover rounded-lg border border-slate-700 shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-100 truncate">{extractedVideoData.title}</div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                      <span>{extractedVideoData.channelTitle}</span>
                      {extractedVideoData.duration && <span>• {extractedVideoData.duration}</span>}
                      {articleWordCount > 0 && <span className="text-emerald-400 font-semibold">• {articleWordCount} {isArabic ? 'كلمة' : 'words'}</span>}
                    </div>
                  </div>
                </div>
              )}

              {/* Generated Article Display */}
              {articleOutput ? (
                <div className="space-y-3">
                  {/* Article Tabs & Copy / Insert Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setArticleActiveTab('article')}
                        className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                          articleActiveTab === 'article'
                            ? 'bg-indigo-600 text-white shadow-md'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{isArabic ? 'المقال الكامل (Markdown)' : 'Full Article (Markdown)'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setArticleActiveTab('preview')}
                        className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                          articleActiveTab === 'preview'
                            ? 'bg-purple-600 text-white shadow-md'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isArabic ? 'معاينة المقال المنسق' : 'Visual Preview'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setArticleActiveTab('seo_meta')}
                        className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                          articleActiveTab === 'seo_meta'
                            ? 'bg-emerald-600 text-white shadow-md'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        <Search className="w-3.5 h-3.5" />
                        <span>{isArabic ? 'وصف الميتا و FAQs' : 'Meta & FAQs'}</span>
                      </button>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Insert into main editor */}
                      {onArticleGenerated && (
                        <Button
                          size="sm"
                          onClick={handleApplyToMainEditor}
                          className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold h-8 px-3 flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                        >
                          {appliedToEditor ? <CheckCheck className="w-3.5 h-3.5 text-white" /> : <BookOpen className="w-3.5 h-3.5" />}
                          <span>{appliedToEditor ? (isArabic ? 'تم الإدراج بنجاح!' : 'Inserted!') : (isArabic ? 'إدراج في المحرر الرئيسي' : 'Insert into Editor')}</span>
                        </Button>
                      )}

                      {/* Convert back to script */}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleSendArticleToScriptMode}
                        className="text-xs border-purple-500/40 text-purple-300 hover:bg-purple-950/40 h-8 px-2.5 flex items-center gap-1"
                        title={isArabic ? 'تحويل هذا المقال لسكريبت فيديو جديد' : 'Convert this article to a video script'}
                      >
                        <Video className="w-3.5 h-3.5 text-rose-400" />
                        <span>{isArabic ? 'تحويل لسكريبت 🎬' : 'To Script 🎬'}</span>
                      </Button>

                      {/* Copy Markdown */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopyText(articleOutput, setCopiedArticleMarkdown)}
                        className="text-xs border-slate-700 hover:bg-slate-800 text-slate-300 h-8 px-2.5"
                      >
                        {copiedArticleMarkdown ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                        <span>{copiedArticleMarkdown ? (isArabic ? 'تم النسخ!' : 'Copied!') : 'Markdown'}</span>
                      </Button>
                    </div>
                  </div>

                  {/* Tab 1: Full Article Markdown */}
                  {articleActiveTab === 'article' && (
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed max-h-[460px] overflow-y-auto custom-scrollbar">
                      {articleOutput}
                    </div>
                  )}

                  {/* Tab 2: Visual Preview */}
                  {articleActiveTab === 'preview' && (
                    <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 prose prose-invert max-w-none text-slate-300 text-sm max-h-[460px] overflow-y-auto custom-scrollbar">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {articleOutput}
                      </ReactMarkdown>
                    </div>
                  )}

                  {/* Tab 3: SEO Meta & FAQs */}
                  {articleActiveTab === 'seo_meta' && (
                    <div className="space-y-4 max-h-[460px] overflow-y-auto custom-scrollbar">
                      <div className="bg-indigo-950/30 border border-indigo-500/30 p-4 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-indigo-300 uppercase tracking-wide flex items-center gap-1.5">
                            <Search className="w-3.5 h-3.5 text-indigo-400" />
                            {isArabic ? 'وصف الميتا المحسوب للنقر (150 حرف تقريباً)' : 'Google CTR Meta Description (~150 chars)'}
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleCopyText(metaDescription || articleOutput, setCopiedArticleMeta)}
                            className="text-[11px] h-6 px-2 text-indigo-300 hover:text-white"
                          >
                            {copiedArticleMeta ? <Check className="w-3 h-3 text-emerald-400 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
                            {copiedArticleMeta ? 'Copied' : 'Copy'}
                          </Button>
                        </div>
                        <p className="text-xs font-sans text-slate-200 bg-slate-900/80 p-3 rounded-lg border border-slate-800 leading-relaxed">
                          {metaDescription || (isArabic ? 'تم دمج وصف الميتا في نهاية المقال' : 'Meta description is appended at the end of the article.')}
                        </p>
                      </div>

                      {articleFaqSchema && articleFaqSchema.hasFaq && (
                        <div className="bg-slate-950 p-4 rounded-xl border border-indigo-500/30 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300">
                              <HelpCircle className="w-4 h-4 text-emerald-400" />
                              <span>{isArabic ? 'كود سكيمة الأسئلة الشائعة (FAQ Schema JSON-LD)' : 'FAQ Schema JSON-LD (Rich Snippets)'}</span>
                              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">
                                {articleFaqSchema.faqs.length} {isArabic ? 'أسئلة' : 'Questions'}
                              </span>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleCopyText(articleFaqSchema.scriptTag, setCopiedFaqSchema)}
                              className="text-[11px] h-6 px-2 text-indigo-300 hover:text-white"
                            >
                              {copiedFaqSchema ? <Check className="w-3 h-3 text-emerald-400 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
                              {copiedFaqSchema ? (isArabic ? 'تم النسخ!' : 'Copied!') : (isArabic ? 'نسخ JSON-LD' : 'Copy JSON-LD')}
                            </Button>
                          </div>
                          <pre className="text-slate-300 text-xs leading-relaxed border border-slate-800 bg-slate-900/90 p-3 rounded-lg overflow-x-auto max-h-40 font-mono custom-scrollbar">
                            {articleFaqSchema.scriptTag}
                          </pre>
                        </div>
                      )}

                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-2">
                        <div className="font-bold text-slate-200 flex items-center gap-1.5">
                          <HelpCircle className="w-4 h-4 text-emerald-400" />
                          <span>{isArabic ? 'قواعد السيو المطبقة على المقال:' : 'SEO Rules Applied to Article:'}</span>
                        </div>
                        <ul className="list-disc pl-5 space-y-1 text-slate-400 text-[11px]">
                          <li>{isArabic ? 'الكلمة المفتاحية مكررة 3 إلى 4 مرات فقط كحد أقصى (H1، المقدمة، H2، الخاتمة).' : 'Primary keyword capped at 3-4x maximum (H1, Intro, 1 H2, Conclusion).'}</li>
                          <li>{isArabic ? 'استخدام مرادفات سياقية في جميع الفقرات لتجنب عقوبات حشو الكلمات.' : 'Natural synonyms & contextual pronouns used throughout body paragraphs.'}</li>
                          <li>{isArabic ? 'أسئلة شائعة من بحث جوجل الفعلي (People Also Ask) مع إجابات مباشرة.' : 'People Also Ask FAQ section with concise, high-value answers.'}</li>
                          <li>{isArabic ? 'تضمين صورة الفيديو الرسمية وجداول مقارنة لرفع معدل التحويل (CRO).' : 'Official video thumbnail and comparison table injected for CRO.'}</li>
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Empty state prompt */
                <div className="bg-slate-950/40 border border-dashed border-slate-800 rounded-2xl p-10 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="p-4 rounded-2xl bg-gradient-to-tr from-rose-950/60 to-indigo-950/60 text-indigo-400 border border-indigo-500/20">
                    <Youtube className="w-8 h-8 text-rose-500" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-200">
                    {isArabic ? 'جاهز لتحويل أي فيديو يوتيوب إلى مقال SEO بشري متكامل' : 'Ready to Convert Any YouTube Video into a Full SEO Article'}
                  </h4>
                  <p className="text-xs text-slate-400 max-w-md">
                    {isArabic 
                      ? 'ضع رابط فيديو يوتيوب أعلاه واضغط على زر التحويل لاستخراج الشرح والخطوات العملية وتوليد مقال بشري بين 1500 و 2500 كلمة مع الأسئلة الشائعة ووصف الميتا.'
                      : 'Paste any YouTube URL above and click Convert to extract key insights, step-by-step guidance, and generate a 1500-2500 word human SEO article with FAQs & Meta.'
                    }
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* MODE 1: ARTICLE TO VIDEO SCRIPT                          */}
          {/* ======================================================== */}
          {modalMode === 'article_to_script' && (
            <div className="space-y-5">
              {/* Target Platform & Script Settings Selection Bar */}
              <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Monitor className="w-3.5 h-3.5" />
                    {isArabic ? '1. اختر منصة الفيديو وإعدادات السكريبت' : '1. Select Video Platform & Script Settings'}
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    {isArabic ? `الكلمة المفتاحية المستهدفة: "${primaryKeyword || videoKeyword || 'المنتج'}"` : `Target Keyword: "${primaryKeyword || videoKeyword || 'Product'}"`}
                  </span>
                </div>

                {/* Platform Selection Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {[
                    { 
                      id: 'youtube_long' as TargetVideoPlatform, 
                      titleAr: 'يوتيوب طويل (16:9)', 
                      titleEn: 'YouTube Long-Form', 
                      descAr: 'فيديو تفصيلي يتصدر نتائج البحث', 
                      descEn: 'High Ranking Video Essay',
                      icon: Youtube,
                      color: 'hover:border-rose-500/50 bg-rose-950/10'
                    },
                    { 
                      id: 'youtube_shorts' as TargetVideoPlatform, 
                      titleAr: 'يوتيوب شورتس', 
                      titleEn: 'YouTube Shorts', 
                      descAr: 'فيديو رأسي 60 ثانية سريع', 
                      descEn: '60s Vertical Viral Short',
                      icon: Smartphone,
                      color: 'hover:border-red-500/50 bg-red-950/10'
                    },
                    { 
                      id: 'tiktok' as TargetVideoPlatform, 
                      titleAr: 'تيك توك (TikTok)', 
                      titleEn: 'TikTok Viral Review', 
                      descAr: 'هووك سريع وقصة تفاعلية', 
                      descEn: 'Hook-First Native Story',
                      icon: Play,
                      color: 'hover:border-cyan-500/50 bg-cyan-950/10'
                    },
                    { 
                      id: 'instagram_reels' as TargetVideoPlatform, 
                      titleAr: 'إنستغرام ريلز', 
                      titleEn: 'Instagram Reels', 
                      descAr: 'جمالي بصري ونسبة تحويل عالية', 
                      descEn: 'Visual & High Engagement',
                      icon: Film,
                      color: 'hover:border-purple-500/50 bg-purple-950/10'
                    },
                    { 
                      id: 'facebook_watch' as TargetVideoPlatform, 
                      titleAr: 'فيسبوك ووتش', 
                      titleEn: 'Facebook Watch', 
                      descAr: 'فيديو قصصي لحل المشكلات', 
                      descEn: 'Story & Problem-Solving',
                      icon: Video,
                      color: 'hover:border-blue-500/50 bg-blue-950/10'
                    },
                  ].map(p => {
                    const IconComp = p.icon;
                    const isSelected = platform === p.id;
                    return (
                      <div
                        key={p.id}
                        onClick={() => setPlatform(p.id)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer select-none flex flex-col justify-between ${p.color} ${
                          isSelected 
                            ? 'border-indigo-500 bg-indigo-950/40 ring-1 ring-indigo-500 shadow-md' 
                            : 'border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <IconComp className={`w-4 h-4 ${isSelected ? 'text-indigo-400' : 'text-slate-400'}`} />
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-100">{isArabic ? p.titleAr : p.titleEn}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5 leading-tight">{isArabic ? p.descAr : p.descEn}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Sub-Options: Duration & Tone */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div>
                    <Label className="text-[11px] text-slate-300 mb-1 block">
                      {isArabic ? 'مدة الفيديو المستهدفة:' : 'Target Video Duration:'}
                    </Label>
                    <Select
                      value={targetDuration}
                      onChange={(e) => setTargetDuration(e.target.value)}
                      className="bg-slate-900 border-slate-700 text-xs text-slate-200 h-9"
                    >
                      <option value="60_sec">{isArabic ? '60 ثانية (فيديو قصير Shorts/TikTok)' : '60 Seconds (Shorts/TikTok)'}</option>
                      <option value="3-5_min">{isArabic ? '3 إلى 5 دقائق (مراجعة سريعة)' : '3 - 5 Minutes (Quick Review)'}</option>
                      <option value="8-10_min">{isArabic ? '8 إلى 10 دقائق (مقال تفصيلي يوتيوب)' : '8 - 10 Minutes (Standard YouTube)'}</option>
                      <option value="12-15_min">{isArabic ? '12 إلى 15 دقيقة (دليل شامل وبحث عميق)' : '12 - 15 Minutes (In-Depth Guide)'}</option>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-[11px] text-slate-300 mb-1 block">
                      {isArabic ? 'نبرة وأسلوب الإلقاء:' : 'Voice & Delivery Tone:'}
                    </Label>
                    <Select
                      value={tone}
                      onChange={(e) => setTone(e.target.value)}
                      className="bg-slate-900 border-slate-700 text-xs text-slate-200 h-9"
                    >
                      <option value="authoritative">{isArabic ? 'خبير ومراجع موثوق (Authoritative Tester)' : 'Authoritative & Expert Tester'}</option>
                      <option value="energetic_viral">{isArabic ? 'حماسي وفيروسي (High Energy & Viral)' : 'High Energy & Viral'}</option>
                      <option value="conversational_story">{isArabic ? 'قصصي وودي (Conversational Storyteller)' : 'Conversational Storyteller'}</option>
                      <option value="direct_response_sales">{isArabic ? 'مباشر للتحويل والشراء (Direct Response CRO)' : 'Direct Response Sales CRO'}</option>
                    </Select>
                  </div>

                  <div className="flex flex-col justify-end">
                    <Button
                      onClick={handleGenerateScript}
                      disabled={isGeneratingScript || (!cleanArticleText && !articleOutput)}
                      className="w-full h-9 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold text-xs shadow-lg shadow-indigo-500/20 border border-indigo-400/30 flex items-center justify-center gap-2"
                    >
                      {isGeneratingScript ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>{isArabic ? 'جاري توليد سكريبت الفيديو...' : 'Generating Video Script...'}</span>
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-4 h-4 text-amber-300" />
                          <span>{isArabic ? '🎬 إنتاج سكريبت الفيديو وحزمة السيو' : '🎬 Generate Video Script & SEO Pack'}</span>
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Generated Output Viewer */}
              {scriptOutput ? (
                <div className="space-y-3">
                  {/* Navigation Tabs */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setScriptActiveTab('script')}
                        className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                          scriptActiveTab === 'script' 
                            ? 'bg-indigo-600 text-white shadow-md' 
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        <Film className="w-3.5 h-3.5" />
                        {isArabic ? 'السكريبت الكامل مع مشاهد البصر' : 'Full Script with Visuals'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setScriptActiveTab('teleprompter')}
                        className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                          scriptActiveTab === 'teleprompter' 
                            ? 'bg-emerald-600 text-white shadow-md' 
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        {isArabic ? '🗣️ قارئ الملقن (Teleprompter Mode)' : '🗣️ Teleprompter Voice Mode'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setScriptActiveTab('seo_pack')}
                        className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                          scriptActiveTab === 'seo_pack' 
                            ? 'bg-purple-600 text-white shadow-md' 
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        <Youtube className="w-3.5 h-3.5 text-rose-400" />
                        {isArabic ? '📺 حزمة سيو يوتيوب والغلاف' : '📺 YouTube SEO & Thumbnail Pack'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setScriptActiveTab('broll')}
                        className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                          scriptActiveTab === 'broll' 
                            ? 'bg-cyan-600 text-white shadow-md' 
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        {isArabic ? 'قائمة المشاهد والتصوير (B-Roll)' : 'B-Roll Shot List'}
                      </button>
                    </div>

                    {/* Copy Buttons */}
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopyText(
                          scriptActiveTab === 'teleprompter' ? teleprompterText : scriptActiveTab === 'seo_pack' ? seoPackText : scriptOutput,
                          scriptActiveTab === 'teleprompter' ? setCopiedTeleprompter : scriptActiveTab === 'seo_pack' ? setCopiedSEO : setCopiedScript
                        )}
                        className="text-xs border-slate-700 hover:bg-slate-800 text-slate-300 h-8 px-3"
                      >
                        {(scriptActiveTab === 'teleprompter' ? copiedTeleprompter : scriptActiveTab === 'seo_pack' ? copiedSEO : copiedScript) ? (
                          <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 mr-1.5" />
                        )}
                        {(scriptActiveTab === 'teleprompter' ? copiedTeleprompter : scriptActiveTab === 'seo_pack' ? copiedSEO : copiedScript) 
                          ? (isArabic ? 'تم النسخ!' : 'Copied!') 
                          : (isArabic ? 'نسخ محتوى التاب' : 'Copy Tab Content')
                        }
                      </Button>
                    </div>
                  </div>

                  {/* Tab 1: Full Script Display */}
                  {scriptActiveTab === 'script' && (
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed max-h-[450px] overflow-y-auto custom-scrollbar">
                      {scriptOutput}
                    </div>
                  )}

                  {/* Tab 2: Teleprompter Reader Mode */}
                  {scriptActiveTab === 'teleprompter' && (
                    <div className="space-y-3">
                      <div className="bg-emerald-950/40 border border-emerald-500/30 p-3 rounded-xl flex items-center justify-between gap-3 text-xs text-emerald-300">
                        <div className="flex items-center gap-2">
                          <Volume2 className="w-4 h-4 text-emerald-400" />
                          <span>{isArabic ? 'وضع الملقن الصوتي: نص خالٍ من الوسوم البصرية جاهز للإلقاء المباشر أو التجميع الصوتي.' : 'Clean Teleprompter Mode: Pure spoken text ready for recording or mic reading.'}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-400">{isArabic ? 'حجم الخط:' : 'Font Size:'}</span>
                          <button 
                            type="button" 
                            onClick={() => setFontSize('normal')}
                            className={`px-2 py-0.5 rounded text-[11px] font-bold ${fontSize === 'normal' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                          >
                            A
                          </button>
                          <button 
                            type="button" 
                            onClick={() => setFontSize('large')}
                            className={`px-2 py-0.5 rounded text-[11px] font-bold ${fontSize === 'large' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                          >
                            A+
                          </button>
                          <button 
                            type="button" 
                            onClick={() => setFontSize('huge')}
                            className={`px-2 py-0.5 rounded text-[11px] font-bold ${fontSize === 'huge' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                          >
                            A++
                          </button>
                        </div>
                      </div>

                      <div className={`bg-slate-950 p-6 rounded-xl border border-emerald-900/50 text-slate-100 whitespace-pre-wrap leading-relaxed max-h-[420px] overflow-y-auto custom-scrollbar ${
                        fontSize === 'normal' ? 'text-sm' : fontSize === 'large' ? 'text-base font-semibold' : 'text-xl font-bold leading-loose'
                      }`}>
                        {teleprompterText}
                      </div>
                    </div>
                  )}

                  {/* Tab 3: YouTube SEO Pack */}
                  {scriptActiveTab === 'seo_pack' && (
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed max-h-[450px] overflow-y-auto custom-scrollbar">
                      {seoPackText || scriptOutput}
                    </div>
                  )}

                  {/* Tab 4: B-Roll Shot List */}
                  {scriptActiveTab === 'broll' && (
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-indigo-200 whitespace-pre-wrap leading-relaxed max-h-[450px] overflow-y-auto custom-scrollbar">
                      {brollText}
                    </div>
                  )}
                </div>
              ) : (
                /* Empty State Prompt */
                <div className="bg-slate-950/40 border border-dashed border-slate-800 rounded-2xl p-10 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="p-4 rounded-2xl bg-indigo-950/60 text-indigo-400 border border-indigo-500/20">
                    <Video className="w-8 h-8" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-200">
                    {isArabic ? 'جاهز لتحويل المقال إلى سكريبت فيديو متصدر' : 'Ready to Convert Article to High-Ranking Video Script'}
                  </h4>
                  <p className="text-xs text-slate-400 max-w-md">
                    {isArabic 
                      ? 'اختر المنصة ونبرة الصوت أعلاه ثم انقر على "إنتاج سكريبت الفيديو" للحصول على سكريبت كامل مع وسوم المصور، نص القارئ، وعناوين يوتيوب الجذابة.'
                      : 'Select your target video platform and tone above, then click Generate Video Script to build visual cues, teleprompter voiceover, and YouTube SEO pack.'
                    }
                  </p>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>
              {modalMode === 'video_to_article' 
                ? (isArabic ? 'صياغة بشرية 100%، بدون حشو كلمات، مع وصف الميتا وأسئلة شائعة' : '100% Human Writing, Zero Keyword Stuffing, with Meta & FAQs')
                : (isArabic ? 'يتضمن صياغة بشرية 100% وروابط أفلييت في وصف الفيديو والملاحظات' : 'Includes 100% Human Scripting & Affiliate CTA Links')
              }
            </span>
          </div>

          <Button variant="outline" onClick={onClose} className="text-xs border-slate-700 text-slate-300">
            {isArabic ? 'إغلاق' : 'Close'}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
