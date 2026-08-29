'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/components/providers';
import { Button, Input, Card, Label, Select, Textarea } from '@/components/ui';
import { 
  Video, Youtube, Share2, Sparkles, Copy, Check, X, RefreshCw, 
  Play, Smartphone, Monitor, Film, Wand2, Eye, Download, FileText,
  TrendingUp, Award, Zap, Layers, MessageSquare, ArrowRight, Tag,
  Clock, Volume2, ShieldCheck, CheckCircle2, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface ArticleToScriptModalProps {
  isOpen: boolean;
  onClose: () => void;
  articleText: string;
  primaryKeyword?: string;
  niche?: string;
  affiliateUrl?: string;
}

export type TargetVideoPlatform = 'youtube_long' | 'youtube_shorts' | 'tiktok' | 'instagram_reels' | 'facebook_watch';

export function ArticleToScriptModal({
  isOpen,
  onClose,
  articleText,
  primaryKeyword = '',
  niche = '',
  affiliateUrl = ''
}: ArticleToScriptModalProps) {
  const { language } = useApp();
  const isArabic = language === 'ar';

  const [platform, setPlatform] = useState<TargetVideoPlatform>('youtube_long');
  const [targetDuration, setTargetDuration] = useState<string>('8-10_min');
  const [tone, setTone] = useState<string>('authoritative');
  const [includeBRoll, setIncludeBRoll] = useState<boolean>(true);
  const [includeTeleprompter, setIncludeTeleprompter] = useState<boolean>(true);
  
  // Script Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  const [scriptOutput, setScriptOutput] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'script' | 'teleprompter' | 'seo_pack' | 'broll'>('script');

  // Interactive Copy State
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedTeleprompter, setCopiedTeleprompter] = useState(false);
  const [copiedSEO, setCopiedSEO] = useState(false);

  // Teleprompter reader mode settings
  const [teleprompterSpeed, setTeleprompterSpeed] = useState<number>(1);
  const [isScrolling, setIsScrolling] = useState<boolean>(false);
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'huge'>('large');

  // Extract clean text from article markdown
  const cleanArticleText = useMemo(() => {
    if (!articleText) return '';
    return articleText
      .replace(/\[IMAGE_\d(?::\s*[^\]]*)?\]/g, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }, [articleText]);

  // Handle Script Generation
  const handleGenerateScript = async () => {
    if (!cleanArticleText || isGenerating) return;
    setIsGenerating(true);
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
2. OPEN LOOP (TEASER AT 30 SECONDS): Create an intriguing Open Loop early in the script teasing a major reveal/test/warning coming up later in the video (e.g. "Before you buy this, wait until you see the stress-test result at 4:30..."). This keeps Average View Duration (AVD) ultra-high!
3. SEARCH INTENT AUDIO INDEXING: Articulate the primary keyword "${primaryKeyword || 'Product'}" naturally within the first 30 seconds so YouTube's Automatic Captioning AI indexes the audio for #1 Search Rankings.
4. MICRO-HOOKS EVERY 45 SECONDS: Insert visual cutaways, sound effect cues, price comparisons, and screen text overlays every 30-45 seconds to refresh visual attention and prevent drop-off.
5. HIGH-CONVERTING AFFILIATE CTA (AT RETENTION PEAK): Direct viewers to the affiliate link "${affiliateUrl || 'https://example.com'}" in the description and pinned comment during the natural decision-making climax of the video.

SCRIPT REQUIREMENTS:
1. Target Platform: ${platformNames[platform]}
2. Target Duration: ${targetDuration}
3. Voice & Tone: ${tone} (Authentic practitioner perspective, 100% human voice, zero robotic AI clichés)
4. Primary Focus Keyword: "${primaryKeyword || 'Product'}"
5. Affiliate Target Link: "${affiliateUrl || 'https://example.com'}"
6. Include B-Roll & Visual Scene Cues: ${includeBRoll ? 'YES (Add clear bracketed visual cues like [VISUAL: Close-up of build quality], [SOUND EFFECT: Whoosh], [ON-SCREEN TEXT: 50% Off Deal], [GRAPHIC: Comparison Chart])' : 'NO'}

REQUIRED SCRIPT SECTIONS TO GENERATE:

SECTION 1: 🎬 FULL RETENTION-OPTIMIZED SCRIPT (With Visuals, Audio & On-Screen Overlay Text)
- 0-5 Second Hook (Pattern Interrupt): Visual/Verbal shock metric or core dilemma.
- 15-30 Second Open Loop: Teasing the crucial test or hidden flaw revealed later.
- Main Body (Timestamped Chapters): Hands-on testing, real-world stress test, pros/cons, alternative comparison.
- High-Converting CTA Call-out: Natural recommendation guiding viewers to click the affiliate link.

SECTION 2: 📺 VIDEO SEO & PUBLISHING PACK (FOR #1 RANKING)
- 5 High-CTR Clickable Video Titles (Optimized for search intent and curiosity gap)
- 3 High-CTR Thumbnail Design Prompts (Detailed visual descriptions for AI image generation or Photoshop designers)
- Full YouTube Video Description (With hook intro, timestamp chapters 0:00 Intro..., and affiliate link callouts)
- 20 Search-Intent Video Tags & Hashtags

SECTION 3: 🗣️ CLEAN TELEPROMPTER VOICE-ONLY TEXT
- Pure spoken voiceover script without any bracketed visual notes or scene headers, formatted for smooth reading on a teleprompter or mic recording.

${isArabic ? 'Write everything in fluent, highly engaging, persuasive ARABIC language.' : 'Write everything in fluent, high-converting ENGLISH.'}

ARTICLE TEXT TO CONVERT:
${cleanArticleText}`;

      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptText,
          systemInstruction: isArabic ? 'You are a master video producer writing in fluent Arabic.' : 'You are a master video producer writing in fluent English.',
          temperature: 0.7,
          language: isArabic ? 'ar' : 'en'
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to generate video script');
      }

      const data = await res.json();
      setScriptOutput(data.text || '');
    } catch (err) {
      console.error('Video script generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Extract teleprompter voiceover section from output
  const teleprompterText = useMemo(() => {
    if (!scriptOutput) return '';
    const sectionMatch = scriptOutput.match(/SECTION 3:.*?\n([\s\S]*)/i) || scriptOutput.match(/TELEPROMPTER[\s\S]*/i);
    if (sectionMatch && sectionMatch[1]) {
      return sectionMatch[1].trim();
    }
    // Fallback: strip out bracketed visual tags
    return scriptOutput
      .replace(/\[VISUAL:[^\]]*\]/gi, '')
      .replace(/\[ON-SCREEN TEXT:[^\]]*\]/gi, '')
      .replace(/\[GRAPHIC:[^\]]*\]/gi, '')
      .replace(/\[B-ROLL:[^\]]*\]/gi, '')
      .trim();
  }, [scriptOutput]);

  // Extract SEO pack section
  const seoPackText = useMemo(() => {
    if (!scriptOutput) return '';
    const sectionMatch = scriptOutput.match(/SECTION 2:.*?\n([\s\S]*?)(?=SECTION 3:|$)/i);
    if (sectionMatch && sectionMatch[1]) {
      return sectionMatch[1].trim();
    }
    return '';
  }, [scriptOutput]);

  // Extract B-Roll & Visual shots
  const brollText = useMemo(() => {
    if (!scriptOutput) return '';
    const visualMatches = scriptOutput.match(/\[(VISUAL|ON-SCREEN TEXT|GRAPHIC|B-ROLL):[^\]]+\]/gi);
    if (visualMatches && visualMatches.length > 0) {
      return visualMatches.map((m, idx) => `Shot ${idx + 1}: ${m}`).join('\n\n');
    }
    return 'No specific B-Roll tags detected in output.';
  }, [scriptOutput]);

  const handleCopyText = (textToCopy: string, setCopiedFn: (val: boolean) => void) => {
    navigator.clipboard.writeText(textToCopy);
    setCopiedFn(true);
    setTimeout(() => setCopiedFn(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Modal Top Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-rose-600 to-indigo-600 text-white shadow-lg shadow-rose-500/20">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  {isArabic ? 'تحويل المقال إلى سكريبت فيديو متصدر' : 'Convert Article to High-Ranking Video Script'}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  {isArabic ? 'استراتيجية فيديو SEO & CRO' : 'Video SEO & CRO Engine'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {isArabic 
                  ? 'حوّل مقالك إلى سكريبت فيديو احترافي مع المشاهد البصرية، الكلمات المنطوقة، وحزمة سيو يوتيوب ليتصدر نتائج البحث.'
                  : 'Transform your review article into a high-retention video script with visual prompts, voiceover cues, and full YouTube SEO pack.'
                }
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 custom-scrollbar">
          
          {/* Target Platform & Script Settings Selection Bar */}
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <Monitor className="w-3.5 h-3.5" />
                {isArabic ? '1. اختر منصة الفيديو وإعدادات السكريبت' : '1. Select Video Platform & Script Settings'}
              </h4>
              <span className="text-[11px] text-slate-400">
                {isArabic ? `الكلمة المفتاحية المستهدفة: "${primaryKeyword || 'المنتج'}"` : `Target Keyword: "${primaryKeyword || 'Product'}"`}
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
                  disabled={isGenerating}
                  className="w-full h-9 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold text-xs shadow-lg shadow-indigo-500/20 border border-indigo-400/30 flex items-center justify-center gap-2"
                >
                  {isGenerating ? (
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
                    onClick={() => setActiveTab('script')}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                      activeTab === 'script' 
                        ? 'bg-indigo-600 text-white shadow-md' 
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <Film className="w-3.5 h-3.5" />
                    {isArabic ? 'السكريبت الكامل مع مشاهد البصر' : 'Full Script with Visuals'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('teleprompter')}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                      activeTab === 'teleprompter' 
                        ? 'bg-emerald-600 text-white shadow-md' 
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    {isArabic ? '🗣️ قارئ الملقن (Teleprompter Mode)' : '🗣️ Teleprompter Voice Mode'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('seo_pack')}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                      activeTab === 'seo_pack' 
                        ? 'bg-purple-600 text-white shadow-md' 
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <Youtube className="w-3.5 h-3.5 text-rose-400" />
                    {isArabic ? '📺 حزمة سيو يوتيوب والغلاف' : '📺 YouTube SEO & Thumbnail Pack'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('broll')}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                      activeTab === 'broll' 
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
                      activeTab === 'teleprompter' ? teleprompterText : activeTab === 'seo_pack' ? seoPackText : scriptOutput,
                      activeTab === 'teleprompter' ? setCopiedTeleprompter : activeTab === 'seo_pack' ? setCopiedSEO : setCopiedScript
                    )}
                    className="text-xs border-slate-700 hover:bg-slate-800 text-slate-300 h-8 px-3"
                  >
                    {(activeTab === 'teleprompter' ? copiedTeleprompter : activeTab === 'seo_pack' ? copiedSEO : copiedScript) ? (
                      <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 mr-1.5" />
                    )}
                    {(activeTab === 'teleprompter' ? copiedTeleprompter : activeTab === 'seo_pack' ? copiedSEO : copiedScript) 
                      ? (isArabic ? 'تم النسخ!' : 'Copied!') 
                      : (isArabic ? 'نسخ محتوى التاب' : 'Copy Tab Content')
                    }
                  </Button>
                </div>
              </div>

              {/* Tab 1: Full Script Display */}
              {activeTab === 'script' && (
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed max-h-[450px] overflow-y-auto custom-scrollbar">
                  {scriptOutput}
                </div>
              )}

              {/* Tab 2: Teleprompter Reader Mode */}
              {activeTab === 'teleprompter' && (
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
              {activeTab === 'seo_pack' && (
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed max-h-[450px] overflow-y-auto custom-scrollbar">
                  {seoPackText || scriptOutput}
                </div>
              )}

              {/* Tab 4: B-Roll Shot List */}
              {activeTab === 'broll' && (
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

        {/* Modal Footer */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>{isArabic ? 'يتضمن صياغة بشرية 100% وروابط أفلييت في وصف الفيديو والملاحظات' : 'Includes 100% Human Scripting & Affiliate CTA Links'}</span>
          </div>

          <Button variant="outline" onClick={onClose} className="text-xs border-slate-700 text-slate-300">
            {isArabic ? 'إغلاق' : 'Close'}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
