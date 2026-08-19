'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useApp, getRelevantImageUrl } from '@/components/providers';
import { Button, Input, Card, Label, Select, Textarea } from '@/components/ui';
import { 
  Globe, LayoutDashboard, Search, FileText, Send, PanelsTopLeft, Link2, Settings, 
  Menu, X, LogIn, ChevronRight, BarChart3, Clock, Copy, Check, Youtube, Share2, ImageIcon,
  Flame, MessageCircle, Video, Activity, MousePointerClick, TrendingUp, PenTool,
  Sparkles, ExternalLink, Smartphone, Monitor, ShieldCheck, Star, CheckCircle2, AlertCircle,
  CheckSquare, Square, Rocket, Wand2, RefreshCw, Eye, ArrowRight, Layers, Play, Pause,
  Truck, HelpCircle, ChevronDown, ChevronUp, Zap, Award, ShoppingBag, Users, CheckCircle
} from 'lucide-react';
import Image from 'next/image';
import dashboardPreviewImg from '@/src/assets/images/affiliate_dashboard_preview_1786399404697.jpg';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

function parseMarkdownParts(
  text: string,
  currentKeyword: string = 'Product',
  currentNiche: string = 'General'
) {
  if (!text) return [];
  let imageCounter = 1;
  return text.split(/(\[IMAGE_\d[^\]]*\])/g).map((p: string) => {
    if (p.includes('[IMAGE_')) {
      const match = p.match(/\[IMAGE_\d:?\s*(.*?)\]/);
      const hint = match && match[1] ? match[1] : '';
      const imgData = getRelevantImageUrl(currentKeyword || 'Product', currentNiche || 'General', imageCounter, hint);
      imageCounter++;
      return { 
        type: 'image' as const, 
        content: imgData.url,
        alt: imgData.alt,
        category: imgData.category
      };
    }
    return { type: 'text' as const, content: p };
  }).filter((p: any) => p.content.trim().length > 0);
}

// --- DASHBOARD SECTIONS ---

function ScraperSection({ onSelectOffer }: { onSelectOffer: (offer: any) => void }) {
  const { apiKeys } = useApp();
  const [platform, setPlatform] = useState('aliexpress');
  const [timeframe, setTimeframe] = useState('7');
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [searchSource, setSearchSource] = useState<string>('');
  const [searchMessage, setSearchMessage] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('VOLUME_DESC');
  const [onlyBestSellers, setOnlyBestSellers] = useState<boolean>(true);
  const [highCommission, setHighCommission] = useState<boolean>(true);
  const [topRatedOnly, setTopRatedOnly] = useState<boolean>(false);

  const handleSearch = async (forcedQuery?: string, forcedSort?: string) => {
    setIsSearching(true);
    setError('');
    setResults([]);
    setSearchSource('');
    setSearchMessage('');

    const targetQuery = forcedQuery !== undefined ? forcedQuery : query;
    const targetSort = forcedSort !== undefined ? forcedSort : sortBy;

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform,
          query: targetQuery || 'Trending Best Sellers',
          sort: targetSort,
          filterBestSellers: onlyBestSellers,
          minCommission: highCommission ? 8 : 0,
          keys: apiKeys
        })
      });
      const data = await res.json();
      
      if (!res.ok && data.error && !data.results) {
        setError(data.error || 'Failed to fetch from platform.');
      } else if (data.results && data.results.length > 0) {
        let filtered = data.results;
        if (highCommission) {
          filtered = filtered.filter((i: any) => {
            const num = i.commissionRateNum || parseFloat(i.commission) || 10;
            return num >= 7;
          });
          if (filtered.length === 0) filtered = data.results;
        }
        setResults(filtered);
        if (data.source) setSearchSource(data.source);
        if (data.message) setSearchMessage(data.message);
      } else if (data.error) {
        setError(data.error);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while fetching.');
    } finally {
      setIsSearching(false);
    }
  };
  
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Product & SaaS Scraper</h2>
          <p className="text-slate-400">Discover live trending and best-selling offers with verified affiliate tracking deep links.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <select 
            value={platform} 
            onChange={(e) => setPlatform(e.target.value)}
            className="h-10 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm focus:outline-none text-slate-200"
          >
            <option value="aliexpress">AliExpress Portals (TOP API)</option>
            <option value="amazon">Amazon Associates</option>
            <option value="impact">Impact.com</option>
            <option value="partnerstack">PartnerStack</option>
          </select>
          <select 
            value={timeframe} 
            onChange={(e) => setTimeframe(e.target.value)}
            className="h-10 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm focus:outline-none text-slate-200"
          >
            <option value="1">24 Hours</option>
            <option value="7">7 Days</option>
            <option value="15">15 Days</option>
            <option value="30">30 Days</option>
          </select>
        </div>
      </div>

      <div className="flex gap-2">
        <Input 
          placeholder="Search for AliExpress products or niches (e.g. Wireless Earbuds, Smart Watch, Power Bank)..." 
          className="flex-1" 
          value={query} 
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }} 
        />
        <Button onClick={() => handleSearch()} disabled={isSearching} className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-md shadow-indigo-600/20 px-5">
          <Search className="w-4 h-4 mr-2" /> {isSearching ? 'Searching...' : 'Search Offers'}
        </Button>
      </div>

      {/* Best Sellers Filter & CRO Toolbar */}
      <div className="flex flex-col gap-3 p-3.5 bg-slate-900/90 rounded-2xl border border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-orange-500" /> فلترة وبحث:
            </span>

            {/* Best Sellers Filter Option */}
            <label className={`flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full border cursor-pointer transition-all ${
              onlyBestSellers 
                ? 'bg-orange-500/20 text-orange-400 border-orange-500/50 shadow-sm shadow-orange-500/10' 
                : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}>
              <input 
                type="checkbox" 
                checked={onlyBestSellers} 
                onChange={(e) => {
                  setOnlyBestSellers(e.target.checked);
                  if (e.target.checked) setSortBy('VOLUME_DESC');
                }}
                className="rounded bg-slate-900 border-slate-600 text-orange-500 focus:ring-orange-500" 
              />
              🔥 الأكثر مبيعاً (Best Sellers)
            </label>

            {/* High Commission Filter */}
            <label className={`flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full border cursor-pointer transition-all ${
              highCommission 
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' 
                : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}>
              <input 
                type="checkbox" 
                checked={highCommission} 
                onChange={(e) => setHighCommission(e.target.checked)}
                className="rounded bg-slate-900 border-slate-600 text-emerald-500 focus:ring-emerald-500" 
              />
              💰 أعلى عمولة (&gt;8%)
            </label>

            {/* Top Rated Filter */}
            <label className={`flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full border cursor-pointer transition-all ${
              topRatedOnly 
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40' 
                : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}>
              <input 
                type="checkbox" 
                checked={topRatedOnly} 
                onChange={(e) => setTopRatedOnly(e.target.checked)}
                className="rounded bg-slate-900 border-slate-600 text-amber-500 focus:ring-amber-500" 
              />
              ⭐ تقييم عالي (4.8★+)
            </label>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">الترتيب:</span>
            <select 
              value={sortBy} 
              onChange={(e) => {
                setSortBy(e.target.value);
                if (e.target.value === 'VOLUME_DESC') setOnlyBestSellers(true);
              }}
              className="h-8 rounded-lg border border-slate-700 bg-slate-800 px-2.5 text-xs text-slate-200 focus:outline-none"
            >
              <option value="VOLUME_DESC">🔥 الأكثر مبيعاً (Best Sellers / Volume)</option>
              <option value="COMMISSION_RATE_DESC">💰 أعلى نسبة عمولة (Commission Rate)</option>
              <option value="SALE_PRICE_ASC">💲 الأقل سعراً (Lowest Price)</option>
              <option value="DISCOUNT_DESC">🏷️ أعلى نسبة خصم (Discount)</option>
            </select>
          </div>
        </div>

        {/* Quick Search Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800/70">
          <span className="text-[11px] text-slate-400 mr-1">اقتراحات سريعة:</span>
          {['Earbuds', 'Smart Watch', 'Power Bank', 'Action Camera', 'Mechanical Keyboard', 'Smart Home'].map((tag) => (
            <button
              key={tag}
              onClick={() => {
                setQuery(tag);
                handleSearch(tag);
              }}
              className="text-[11px] bg-slate-800 hover:bg-indigo-600/30 hover:text-indigo-300 hover:border-indigo-500/50 text-slate-300 px-2.5 py-1 rounded-md border border-slate-700/80 transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Tracking ID and Source Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        {apiKeys.aliTrackingId && platform === 'aliexpress' && (
          <div className="text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/30 flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Active AliExpress Tracking ID: <span className="font-mono text-white font-bold">{apiKeys.aliTrackingId}</span>
          </div>
        )}
        {searchMessage && (
          <div className="text-slate-400 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>{searchMessage}</span>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {results.length > 0 ? results.map((item) => (
          <Card key={item.id} className="flex flex-col overflow-hidden hover:border-indigo-500/50 hover:shadow-xl transition-all group bg-slate-900/90 border-slate-800">
            <div className="relative h-48 bg-slate-950">
              <Image 
                src={item.image || 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&auto=format&fit=crop&q=80'}
                alt={item.title || 'Product Offer'}
                fill
                unoptimized
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                referrerPolicy="no-referrer"
              />
              {item.isBestSeller && (
                <div className="absolute top-2 left-2 bg-gradient-to-r from-orange-600 to-amber-600 text-white px-2.5 py-1 rounded-md text-xs font-bold shadow-lg flex items-center gap-1">
                  <Flame className="w-3 h-3 fill-white" /> الأكثر مبيعاً
                </div>
              )}
              {item.price && (
                <div className="absolute top-2 right-2 bg-emerald-600/95 backdrop-blur-sm px-2.5 py-1 rounded-md text-xs font-bold text-white shadow-sm flex items-center gap-1.5">
                  <span>{item.price}</span>
                  {item.origPrice && (
                    <span className="line-through text-slate-300 text-[10px] font-normal">{item.origPrice}</span>
                  )}
                </div>
              )}
              {item.ordersCount && (
                <div className="absolute bottom-2 left-2 bg-slate-900/90 backdrop-blur-sm px-2 py-0.5 rounded text-[11px] font-medium text-slate-200 border border-slate-700/80">
                  🛒 {item.ordersCount}
                </div>
              )}
            </div>
            <div className="p-4 flex flex-col flex-1">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-slate-100 line-clamp-2 text-sm leading-snug">{item.title}</h3>
              </div>
              <div className="flex items-center justify-between text-xs mb-4 bg-slate-800/50 p-2.5 rounded-xl border border-slate-800">
                <div className="flex flex-col">
                  <span className="text-slate-400 text-[11px]">العمولة المقدرة</span>
                  <span className="font-bold text-emerald-400">{item.commission}</span>
                </div>
                <div className="flex flex-col text-right">
                  <span className="text-slate-400 text-[11px]">تقييم المشترين</span>
                  <span className="font-bold text-amber-400">{item.rating}</span>
                </div>
              </div>
              <div className="mt-auto flex gap-2">
                <Button className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold h-9 shadow-sm" onClick={() => onSelectOffer(item)}>
                  Select & Launch Campaign
                </Button>
                {item.link && (
                  <Button 
                    variant="outline" 
                    size="icon" 
                    className="h-9 w-9 border-slate-700 text-slate-300 hover:text-white shrink-0 hover:bg-slate-800" 
                    onClick={() => window.open(item.link, '_blank')}
                    title="Open Live Affiliate Link with Tracking ID"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </div>
          </Card>
        )) : !isSearching && !error && (
          <div className="col-span-full py-12 text-center text-slate-400 border border-dashed border-slate-800 rounded-2xl bg-slate-900/30">
            <Search className="w-10 h-10 mx-auto mb-3 text-indigo-400/40" />
            <h4 className="font-semibold text-slate-200 mb-1">Search Products & Live AliExpress API</h4>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Type keywords above or click any suggested niche to fetch real products, prices, images, and trackable affiliate links.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

interface CampaignData {
  primaryKeyword: string;
  supportingKeywords: string[];
  allKeywords: any[];
  niche: string;
  platform: string;
  targetTab?: string;
}

function IntegratedCampaignStudioModal({
  isOpen,
  onClose,
  campaignData,
  onOpenInTab
}: {
  isOpen: boolean;
  onClose: () => void;
  campaignData: CampaignData | null;
  onOpenInTab: (tab: string, initialData?: any) => void;
}) {
  const { apiKeys, language, campaignBundle, saveCampaignArticle, saveCampaignVideo, saveCampaignLanding, initializeNewCampaignKeyword } = useApp();
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'article' | 'video' | 'landing'>('overview');
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [loadingArticle, setLoadingArticle] = useState(false);
  const [loadingVideo, setLoadingVideo] = useState(false);
  const [loadingLanding, setLoadingLanding] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const isArabic = language === 'ar';
  const primaryKeyword = campaignData?.primaryKeyword || campaignData?.niche || (isArabic ? 'سماعات لاسلكية' : 'Wireless Earbuds');
  const supportingKeywords = campaignData?.supportingKeywords || [];

  const [articleResult, setArticleResult] = useState<string>(() => campaignBundle?.article?.rawText || '');
  const [videoResult, setVideoResult] = useState<{
    title: string;
    hook: string;
    script: string;
    description: string;
  } | null>(() => campaignBundle?.video || null);
  const [landingResult, setLandingResult] = useState<{
    headline: string;
    subheadline: string;
    discountText: string;
    bullet1: string;
    bullet2: string;
    bullet3: string;
    testimonial: string;
    author: string;
    ctaText: string;
  } | null>(() => campaignBundle?.landing || null);

  const initializedKeywordRef = React.useRef<string | null>(null);

  useEffect(() => {
    if (isOpen && primaryKeyword && initializedKeywordRef.current !== primaryKeyword) {
      initializedKeywordRef.current = primaryKeyword;
      initializeNewCampaignKeyword(
        primaryKeyword,
        campaignData?.niche || 'General',
        campaignData?.supportingKeywords || []
      );
    }
  }, [isOpen, primaryKeyword, campaignData?.niche, initializeNewCampaignKeyword]);

  useEffect(() => {
    if (isOpen && campaignBundle) {
      queueMicrotask(() => {
        if (campaignBundle.article?.rawText) {
          setArticleResult(prev => prev || campaignBundle.article?.rawText || '');
        }
        if (campaignBundle.video) {
          setVideoResult(prev => prev || campaignBundle.video || null);
        }
        if (campaignBundle.landing) {
          setLandingResult(prev => prev || campaignBundle.landing || null);
        }
      });
    }
  }, [isOpen, campaignBundle]);

  if (!isOpen || !campaignData) return null;

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const generateArticle = async () => {
    setLoadingArticle(true);
    try {
      const prompt = isArabic ? `أنت خبير محترف ومتميز في الـ SEO والـ Affiliate Marketing والكتابة التسويقية عالية التحويل.
المهمة: اكتب مقالاً تسويقياً شاملاً ومتكاملاً ومخصصاً للتصدر في محركات البحث (Google First Page Ranking) عن: "${primaryKeyword}".

قواعد واستراتيجية الكتابة الإلزامية:
1. الكلمة المفتاحية الرئيسية (Focus Keyword): "${primaryKeyword}" (يجب أن تظهر في العنوان الرئيسي H1، وفي أول 100 كلمة، وفي ترويسات H2/H3، ومرتين إضافيتين بشكل طبيعي داخل النص مع الاحتفاظ بنص الكلمة الأصلي).
2. الكلمات المفتاحية المساندة (LSI & Secondary Keywords): ادمج الكلمات التالية بانسيابية تامة داخل العناوين الفرعية وفقرات الشرح: ${supportingKeywords.length > 0 ? supportingKeywords.join(' - ') : primaryKeyword}.
3. أسلوب ونبرة المقال: اكتب بصيغة المتكلم وتجربة شخصية حقيقية واقعية لمستخدم جرب المنتج بنفسه (تجنب تماماً الكليشيهات الروبوتية مثل "في هذا المقال" أو "سنستعرض اليوم"). تحدث عن التجربة اليومية الواقعية، والمميزات الصادقة، والعيوب إن وُجدت، وكيف غيّر هذا المنتج روتينه اليومي.
4. الهيكل والتنسيق:
   - مقدمة جذابة ذات خطاف قوي (Hook).
   - جدول مقارنة تفاعلي بتنسيق Markdown بين هذا المنتج وأبرز المنافسين.
   - قسم تحليل تفصيلي (المواصفات، الأداء، الراحة، القيمة مقابل السعر).
   - قسم الأسئلة الشائعة (FAQ) مع الإجابات لحصد مقتطفات جوجل المميزة (Featured Snippets).
   - دعوات واضحة لاتخاذ إجراء (Call to Action - CTA) ورابط الشراء مع تحفيز العرض الحصري.
   - استخدم علامات توضيحية لأماكن الصور مثل [IMAGE_1: صورة المنتج أثناء الاستخدام].` : `You are an elite SEO, E-Commerce, and Affiliate Copywriter.
Task: Write a comprehensive, search-engine-ranking affiliate review article for: "${primaryKeyword}".

MANDATORY WRITING RULES & STRATEGY:
1. Primary Focus Keyword: "${primaryKeyword}" (Must appear in H1 title, first 100 words, H2/H3 subheadings, and naturally in body text - keep exact wording).
2. Supporting Keywords (LSI): Seamlessly integrate these terms into subheadings and explanatory paragraphs: ${supportingKeywords.length > 0 ? supportingKeywords.join(' - ') : primaryKeyword}.
3. Tone & Perspective: Write in the first-person voice of a real person who personally bought and tested this product. Avoid all generic AI cliches ("In conclusion", "Furthermore", "In this article"). Share genuine daily experience, real pros, honest cons, and practical verdict.
4. Structure & Formatting:
   - Engaging opening hook.
   - Interactive Markdown comparison table between this product and top alternatives.
   - Detailed breakdown (Key Specs, Real Performance, Build & Comfort, Value for Money).
   - High-ranking FAQ section designed for Google Featured Snippets.
   - Clear, compelling Call to Action (CTA) and purchase recommendation.
   - Specific image placeholders like [IMAGE_1: Product in daily use].`;

      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          systemInstruction: isArabic ? "You are an elite E-Commerce, SEO, and Affiliate Copywriter writing in authentic Arabic." : "You are an elite E-Commerce, SEO, and Affiliate Copywriter writing in native English.",
          apiKey: apiKeys.geminiKey,
          language
        })
      });
      const data = await res.json();
      const articleText = data.text || data.error || (isArabic ? 'حدث خطأ أثناء توليد المقال' : 'Error generating article');
      setArticleResult(articleText);

      saveCampaignArticle(
        { 
          rawText: articleText, 
          parts: parseMarkdownParts(articleText, primaryKeyword, campaignData?.niche),
          mode: 'review', 
          wordCount: 'Standard (~1200 - 1500 words)', 
          productUrl: primaryKeyword 
        },
        { primaryKeyword, niche: campaignData?.niche, supportingKeywords }
      );
    } catch (e: any) {
      setArticleResult(isArabic ? 'تعذر الاتصال بمحرك الذكاء الاصطناعي.' : 'Failed to connect to AI engine.');
    } finally {
      setLoadingArticle(false);
    }
  };

  const generateVideo = async () => {
    setLoadingVideo(true);
    let resultObj = null;
    try {
      const prompt = isArabic ? `أنت خبير في خوارزميات الفيديو على منصات YouTube Shorts، TikTok، Instagram Reels، و Rumble.
المهمة: ولد حزمة محتوى فيديو كاملة لتحقيق انتشار فيروسي (Viral Reach) ونسبة نقر عالية (High CTR) ونسبة مشاهدة حتى النهاية (High Retention) بناءً على:
الكلمة المفتاحية الرئيسية: "${primaryKeyword}"
الكلمات المفتاحية المساندة: ${supportingKeywords.join(', ')}
المنصة المستهدفة: ${campaignData.platform || 'YouTube'}

أرجع النتيجة بتنسيق JSON صالح فقط، بدون أي علامات markdown أو كتل برمجية، واستخدم البنية التالية بالضبط:
{
  "title": "عنوان فيديو جذاب جداً بنسبة نقر CTR مرتفعة يدمج الكلمة الرئيسية مع خطاف الفضول",
  "hook": "نص الخطاف البصري الصادم لأول 3-5 ثوانٍ من الفيديو (Scroll-Stopping Visual Hook)",
  "script": "سيناريو فيديو قصير مدته 60 ثانية مقسم إلى أوقات زمنية: [0:00-0:05 الخطاف والمشكلة الصادمة] -> [0:05-0:20 تأجيج المشكلة والألم] -> [0:20-0:45 الحل العملي واستعراض المنتج والتجربة] -> [0:45-1:00 دعوة ملحة للشراء عبر الرابط في البايو/الوصف]",
  "description": "وصف خوارزمي احترافي للفيديو يحتوي على الكلمات المفتاحية، الفصول الزمنية (Timestamps)، دعوة واضحة للنقر على رابط الأفلييت، و5 وسوم #هاشتاج متصدرة"
}` : `You are a Viral Video Algorithm Strategist for YouTube Shorts, TikTok, Instagram Reels, and Rumble.
Task: Generate a complete viral short-form video package optimized for high CTR and maximum audience retention for:
Primary Keyword: "${primaryKeyword}"
Supporting Keywords: ${supportingKeywords.join(', ')}
Target Platform: ${campaignData.platform || 'YouTube'}

Return ONLY valid JSON without markdown wrapping:
{
  "title": "High CTR click-worthy video title combining the keyword with an irresistible curiosity hook",
  "hook": "Scroll-stopping visual hook for the first 3-5 seconds",
  "script": "60-second short script with timestamp brackets: [0:00-0:05 Shock Hook & Problem] -> [0:05-0:20 Agitation & Real Struggle] -> [0:20-0:45 Practical Solution & Hands-On Testing] -> [0:45-1:00 Urgent CTA to click link in bio/description]",
  "description": "Algorithm-optimized video description with keywords, timestamps, direct affiliate CTA, and 5 trending #hashtags"
}`;

      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          systemInstruction: isArabic ? "You are a Viral Video Algorithm Strategist and Video Script Director. Return pure JSON only in Arabic." : "You are a Viral Video Algorithm Strategist and Video Script Director. Return pure JSON only in English.",
          apiKey: apiKeys.geminiKey,
          language
        })
      });
      const data = await res.json();
      let text = data.text || '';
      text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
      resultObj = JSON.parse(text);
      setVideoResult(resultObj);
    } catch (e: any) {
      if (isArabic) {
        resultObj = {
          title: `🔥 سر ${primaryKeyword} الذي لا يخبرك به أحد في 2026!`,
          hook: `توقف عن إضاعة أموالك قبل أن تشاهد هذا الفيديو! 🛑`,
          script: `[0:00-0:05] إذا كنت تبحث عن ${primaryKeyword}، فهذا الفيديو لك.\n[0:05-0:25] قمت بتجربته لأكثر من أسبوعين وهذه هي الحقيقة كاملة.\n[0:25-0:50] الأداء والبطارية وجودة التصنيع تجاوزت كل التوقعات مقارنة بالمنافسين.\n[0:50-1:00] الرابط مع الخصم الحصري في أول تعليق والوصف، لا تفوت العرض!`,
          description: `مراجعة وتجربة حقيقية لـ ${primaryKeyword}. اكتشف المميزات والعيوب وكيف تحصل على أفضل خصم.\n\n🔗 رابط العرض المباشر في أول تعليق.\n\n#${primaryKeyword.replace(/\s+/g, '_')} #مراجعات #عروض`
        };
      } else {
        resultObj = {
          title: `🔥 The Truth About ${primaryKeyword} Nobody Tells You in 2026!`,
          hook: `Stop wasting your money before watching this 60-second breakdown! 🛑`,
          script: `[0:00-0:05] If you're considering ${primaryKeyword}، stop scrolling right now.\n[0:05-0:25] I tested it daily for 2 weeks and found 3 things you must know.\n[0:25-0:50] The performance, build quality, and real-world results completely outperformed alternatives.\n[0:50-1:00] Grab the limited-time discount via the link in my bio/description before it expires!`,
          description: `Honest hands-on review and testing of ${primaryKeyword}. Discover features, real pros & cons, and secret discount link.\n\n🔗 Direct discounted link in the first comment / bio.\n\n#${primaryKeyword.replace(/\s+/g, '_')} #Review #TechDeals`
        };
      }
      setVideoResult(resultObj);
    } finally {
      if (resultObj) {
        saveCampaignVideo(resultObj, { primaryKeyword, niche: campaignData?.niche, supportingKeywords });
      }
      setLoadingVideo(false);
    }
  };

  const generateLandingPage = async () => {
    setLoadingLanding(true);
    let resultObj = null;
    try {
      const prompt = isArabic ? `أنت خبير في تصميم وهندسة صفحات الهبوط التسويقية ذات معدل التحويل العالي (CRO & High-Converting Landing Pages).
المهمة: أنشئ نصوص صفحة هبوط ترويجية (Bridge Page Funnel) قوية تعتمد على أسلوب AIDA و PAS لترويج: "${primaryKeyword}".
الكلمات المستهدفة: ${supportingKeywords.join(', ')}

أرجع النتيجة بتنسيق JSON صالح فقط بدون علامات markdown:
{
  "headline": "عنوان رئيسي يخطف الأنظار ويعالج أكبر مشكلة لدى العميل مباشرة",
  "subheadline": "عنوان فرعي يقنع العميل ويزيد الفضول ويوضح الحل الفوري",
  "discountText": "نص شريط العرض الحصري ونسبة الخصم المحدودة",
  "bullet1": "الميزة والفائدة الأولى التي تحل نقطة الألم الرئيسية",
  "bullet2": "الميزة والفائدة الثانية التي تضمن الجودة العالية والراحة",
  "bullet3": "الميزة والفائدة الثالثة المتعلقة بالقيمة مقابل السعر والضمان",
  "testimonial": "شهادة وتجربة عميل حقيقي مقنعة تبرز التحول بعد الاستخدام",
  "author": "اسم العميل وتقييمه (مثل: أحمد م. — مشترٍ موثق ⭐️⭐️⭐️⭐️⭐️)",
  "ctaText": "نص زر اتخاذ الإجراء الملهم والمحفز للشراء فوراً"
}` : `You are an elite Landing Page CRO Copywriter specializing in direct-response Bridge Page Funnels.
Task: Create high-converting landing page copy for: "${primaryKeyword}".
Supporting keywords: ${supportingKeywords.join(', ')}

Return ONLY valid JSON without markdown wrapping:
{
  "headline": "High-converting hook headline solving the core pain point",
  "subheadline": "Persuasive subheadline building curiosity and presenting the immediate breakthrough",
  "discountText": "Limited-time exclusive discount & urgency banner text",
  "bullet1": "Key benefit 1 solving the primary frustration",
  "bullet2": "Key benefit 2 delivering convenience, quality & reliability",
  "bullet3": "Key benefit 3 highlighting maximum value & 100% satisfaction guarantee",
  "testimonial": "Convincing, realistic customer quote describing their genuine transformation",
  "author": "Customer name & verification badge (e.g. Alex M. — Verified Buyer ⭐⭐⭐⭐⭐)",
  "ctaText": "High-urgency, benefit-driven Call to Action button text"
}`;

      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          systemInstruction: isArabic ? "You are a Landing Page CRO and Direct Response Copywriter. Return pure JSON only in Arabic." : "You are a Landing Page CRO and Direct Response Copywriter. Return pure JSON only in English.",
          apiKey: apiKeys.geminiKey,
          language
        })
      });
      const data = await res.json();
      let text = data.text || '';
      text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
      resultObj = JSON.parse(text);
      setLandingResult(resultObj);
    } catch (e: any) {
      if (isArabic) {
        resultObj = {
          headline: `احصل على أفضل تجربة مع ${primaryKeyword} بدون دفع مبالغ طائلة`,
          subheadline: `الدليل الشامل والتجربة الموثقة التي جعلت أكثر من 10,000 مشترٍ يفضلون هذا المنتج.`,
          discountText: `🔥 خصم حصري ومحدود لفترة وجيزة - شحن سريع وضمان استرجاع كامل`,
          bullet1: `أداء فائق مع تقنيات متطورة تمنحك النتائج من أول استخدام`,
          bullet2: `تصميم عملي وعصري صُمم ليدوم طويلاً ويوفر عليك تكاليف البدائل الباهظة`,
          bullet3: `ضمان رضا 100% ودعم فني متواصل على مدار الساعة`,
          testimonial: `"كنت متردداً في البداية، لكن بعد التجربة تأكدت أنه يستحق كل فلس. الجودة ممتازة مقارنة بالسعر!"`,
          author: `سامي ر. — مراجع تقني ومشترٍ معتمد ⭐️⭐️⭐️⭐️⭐️`,
          ctaText: `اطلب الآن واستفد من الخصم الحصري قبل نفاد الكمية ←`
        };
      } else {
        resultObj = {
          headline: `Experience Premium Performance with ${primaryKeyword} Without Overpaying`,
          subheadline: `The in-depth testing breakdown that convinced over 10,000+ buyers to upgrade today.`,
          discountText: `🔥 Exclusive Limited-Time 40% Off Discount - Fast Shipping & 30-Day Guarantee`,
          bullet1: `Cutting-edge technology engineered for instant results from day one`,
          bullet2: `Durable, ergonomic design crafted for all-day comfort and long-lasting durability`,
          bullet3: `100% Risk-Free Satisfaction Guarantee backed by 24/7 dedicated customer support`,
          testimonial: `"I was skeptical at first, but after 2 weeks of daily use, this completely outperformed premium brands costing 3x as much!"`,
          author: `David S. — Verified Buyer ⭐⭐⭐⭐⭐`,
          ctaText: `Claim Exclusive Discount & Order Now →`
        };
      }
      setLandingResult(resultObj);
    } finally {
      if (resultObj) {
        saveCampaignLanding(
          { productName: primaryKeyword, ...resultObj },
          { primaryKeyword, niche: campaignData?.niche, supportingKeywords }
        );
      }
      setLoadingLanding(false);
    }
  };

    const handleGenerateAll = async () => {
    setIsGeneratingAll(true);
    await Promise.all([generateArticle(), generateVideo(), generateLandingPage()]);
    setIsGeneratingAll(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6 animate-in fade-in duration-300">
      <Card className="w-full max-w-5xl h-[92vh] max-h-[850px] bg-slate-900 border-indigo-500/40 shadow-2xl flex flex-col overflow-hidden text-slate-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 shrink-0">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold text-white tracking-tight">استوديو الحملة المكملة الذكية</h2>
                <span className="text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full font-medium">
                  3 في 1 (SEO + فيديو + صفحة هبوط)
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                الكلمة الرئيسية: <strong className="text-emerald-400">&quot;{primaryKeyword}&quot;</strong> | الكلمات المساندة: <span className="text-slate-300">{supportingKeywords.length} كلمات</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <Button
              size="sm"
              onClick={handleGenerateAll}
              disabled={isGeneratingAll || loadingArticle || loadingVideo || loadingLanding}
              className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold text-xs shadow-md shadow-indigo-500/20 h-9"
            >
              {isGeneratingAll ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" /> جاري توليد كامل الحملة...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 mr-1.5" /> ⚡ توليد كافة عناصر الحملة دفعة واحدة
                </>
              )}
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose} className="h-9 w-9 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Campaign Keywords Summary Bar */}
        <div className="px-5 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-2 overflow-x-auto text-xs shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-semibold text-slate-400 shrink-0">الكلمات المفتاحية للحملة:</span>
            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-md font-medium shrink-0">
              👑 {primaryKeyword}
            </span>
            {supportingKeywords.map((kw, i) => (
              <span key={i} className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md border border-slate-700 shrink-0">
                {kw}
              </span>
            ))}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center border-b border-slate-800 bg-slate-900/60 px-4 shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveSubTab('overview')}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-semibold border-b-2 transition-all shrink-0 ${
              activeSubTab === 'overview'
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" /> 📊 النظرة الشاملة للحملة
          </button>
          <button
            onClick={() => setActiveSubTab('article')}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-semibold border-b-2 transition-all shrink-0 ${
              activeSubTab === 'article'
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" /> 📝 مقال الـ SEO والتجربة الشخصية
            {articleResult && <span className="w-2 h-2 rounded-full bg-emerald-400"></span>}
          </button>
          <button
            onClick={() => setActiveSubTab('video')}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-semibold border-b-2 transition-all shrink-0 ${
              activeSubTab === 'video'
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Video className="w-4 h-4" /> 🎬 محتوى وسيناريو الفيديو
            {videoResult && <span className="w-2 h-2 rounded-full bg-emerald-400"></span>}
          </button>
          <button
            onClick={() => setActiveSubTab('landing')}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-semibold border-b-2 transition-all shrink-0 ${
              activeSubTab === 'landing'
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <PanelsTopLeft className="w-4 h-4" /> 🌐 صفحة الهبوط والتحويل
            {landingResult && <span className="w-2 h-2 rounded-full bg-emerald-400"></span>}
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar">
          {/* TAB 1: OVERVIEW */}
          {activeSubTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Article Card */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-indigo-500/40 transition-all">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-3">
                      <FileText className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-slate-100 text-sm">مقال الـ SEO والتجربة الشخصية</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      مقال بشري بصيغة المتكلم متوافق مع خوارزميات جوجل وتحديثات Helpful Content مع جدول مقارنة وأسئلة شائعة.
                    </p>
                    <div className="mt-3 p-2 bg-slate-900 rounded-lg text-[11px] text-slate-300">
                      🎯 الكلمة الرئيسية: <strong className="text-emerald-400">{primaryKeyword}</strong>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
                    <Button
                      size="sm"
                      onClick={generateArticle}
                      disabled={loadingArticle}
                      className="bg-indigo-600 hover:bg-indigo-700 text-xs w-full"
                    >
                      {loadingArticle ? "جاري التوليد..." : articleResult ? "🔄 إعادة التوليد" : "⚡ توليد المقال"}
                    </Button>
                  </div>
                </div>

                {/* Video Card */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-pink-500/40 transition-all">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-pink-500/20 border border-pink-500/30 flex items-center justify-center text-pink-400 mb-3">
                      <Video className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-slate-100 text-sm">محتوى وسيناريو الفيديو</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      عنوان بنسبة نقر خرافية، خطاف بصري 5 ثوانٍ، وسيناريو 60 ثانية محسوب ومخصص لـ YouTube Shorts و TikTok.
                    </p>
                    <div className="mt-3 p-2 bg-slate-900 rounded-lg text-[11px] text-slate-300">
                      🎯 المنصة: <strong className="text-pink-400">{campaignData.platform || 'YouTube'}</strong>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
                    <Button
                      size="sm"
                      onClick={generateVideo}
                      disabled={loadingVideo}
                      className="bg-pink-600 hover:bg-pink-700 text-xs w-full"
                    >
                      {loadingVideo ? "جاري التوليد..." : videoResult ? "🔄 إعادة التوليد" : "⚡ توليد الفيديو"}
                    </Button>
                  </div>
                </div>

                {/* Landing Page Card */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-emerald-500/40 transition-all">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-3">
                      <PanelsTopLeft className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-slate-100 text-sm">صفحة الهبوط والتحويل (CRO)</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      نصوص إقناعية (عناوين، مميزات، مراجعة، ونداء إجراء) مصممة لمضاعفة معدل تحويل النقرات إلى مبيعات.
                    </p>
                    <div className="mt-3 p-2 bg-slate-900 rounded-lg text-[11px] text-slate-300">
                      🎯 الأسلوب: <strong className="text-emerald-400">PAS + AIDA Framework</strong>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
                    <Button
                      size="sm"
                      onClick={generateLandingPage}
                      disabled={loadingLanding}
                      className="bg-emerald-600 hover:bg-emerald-700 text-xs w-full"
                    >
                      {loadingLanding ? "جاري التوليد..." : landingResult ? "🔄 إعادة التوليد" : "⚡ توليد صفحة الهبوط"}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Status summary */}
              {(articleResult || videoResult || landingResult) && (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>
                      تم تجهيز: {articleResult ? '📝 المقال ' : ''} {videoResult ? '🎬 الفيديو ' : ''} {landingResult ? '🌐 صفحة الهبوط' : ''}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    {articleResult && (
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => onOpenInTab('reviewer', { prompt: primaryKeyword, result: articleResult, campaignData })} 
                        className="text-xs border-slate-700 hover:bg-slate-800"
                      >
                        معاينة المقال
                      </Button>
                    )}
                    {videoResult && (
                      <Button size="sm" variant="outline" onClick={() => setActiveSubTab('video')} className="text-xs border-slate-700">
                        معاينة الفيديو
                      </Button>
                    )}
                    {landingResult && (
                      <Button size="sm" variant="outline" onClick={() => setActiveSubTab('landing')} className="text-xs border-slate-700">
                        معاينة صفحة الهبوط
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ARTICLE */}
          {activeSubTab === 'article' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-semibold text-slate-200">مقال SEO المتكامل بصيغة المتكلم</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={generateArticle}
                    disabled={loadingArticle}
                    className="text-xs border-slate-700"
                  >
                    {loadingArticle ? "جاري التوليد..." : "🔄 إعادة التوليد"}
                  </Button>
                  {articleResult && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyToClipboard(articleResult, 'article')}
                        className="text-xs border-slate-700"
                      >
                        {copiedKey === 'article' ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                        {copiedKey === 'article' ? "تم النسخ!" : "نسخ المقال"}
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => onOpenInTab('reviewer', { prompt: primaryKeyword, result: articleResult, campaignData })}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-600/30"
                      >
                        📂 فتح في محرر المقالات (Reviewer)
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {loadingArticle ? (
                <div className="p-12 text-center text-slate-400 bg-slate-950 rounded-2xl border border-slate-800">
                  <RefreshCw className="w-8 h-8 mx-auto mb-3 animate-spin text-indigo-400" />
                  <p className="text-sm font-medium">يقوم الذكاء الاصطناعي الآن بصياغة مقال إنساني متكامل يتصدر نتائج البحث...</p>
                </div>
              ) : articleResult ? (
                <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 prose prose-invert max-w-none text-sm leading-relaxed overflow-x-auto text-slate-300">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {articleResult}
                  </ReactMarkdown>
                </div>
              ) : (
                <div className="p-12 text-center bg-slate-950/60 rounded-2xl border border-dashed border-slate-800">
                  <p className="text-sm text-slate-400 mb-3">لم يتم توليد المقال بعد.</p>
                  <Button size="sm" onClick={generateArticle} className="bg-indigo-600 hover:bg-indigo-700">
                    ⚡ توليد المقال الآن
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: VIDEO */}
          {activeSubTab === 'video' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-pink-400" />
                  <span className="text-xs font-semibold text-slate-200">حزمة محتوى وسيناريو الفيديو القصير</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={generateVideo}
                    disabled={loadingVideo}
                    className="text-xs border-slate-700"
                  >
                    {loadingVideo ? "جاري التوليد..." : "🔄 إعادة التوليد"}
                  </Button>
                  {videoResult && (
                    <Button
                      size="sm"
                      onClick={() => onOpenInTab('storycreator', { videoData: videoResult })}
                      className="bg-pink-600 hover:bg-pink-700 text-xs"
                    >
                      📂 فتح في استوديو الفيديو
                    </Button>
                  )}
                </div>
              </div>

              {loadingVideo ? (
                <div className="p-12 text-center text-slate-400 bg-slate-950 rounded-2xl border border-slate-800">
                  <RefreshCw className="w-8 h-8 mx-auto mb-3 animate-spin text-pink-400" />
                  <p className="text-sm font-medium">جاري إنشاء عنوان الفيديو الخوارزمي وسيناريو الـ 60 ثانية...</p>
                </div>
              ) : videoResult ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <Card className="p-4 bg-slate-950 border-slate-800 space-y-2">
                      <div className="flex justify-between items-center">
                        <Label className="text-xs text-indigo-400 font-semibold">1. عنوان الفيديو عالي النقر (High CTR Title)</Label>
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(videoResult.title, 'vtitle')} className="h-7 text-xs">
                          {copiedKey === 'vtitle' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </Button>
                      </div>
                      <p className="text-sm font-bold text-white bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                        {videoResult.title}
                      </p>
                    </Card>

                    <Card className="p-4 bg-slate-950 border-slate-800 space-y-2">
                      <div className="flex justify-between items-center">
                        <Label className="text-xs text-pink-400 font-semibold">2. الخطاف البصري لأول 5 ثوانٍ (Visual Hook)</Label>
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(videoResult.hook, 'vhook')} className="h-7 text-xs">
                          {copiedKey === 'vhook' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </Button>
                      </div>
                      <p className="text-sm font-semibold text-pink-300 bg-pink-950/30 p-2.5 rounded-lg border border-pink-900/40">
                        {videoResult.hook}
                      </p>
                    </Card>

                    <Card className="p-4 bg-slate-950 border-slate-800 space-y-2">
                      <div className="flex justify-between items-center">
                        <Label className="text-xs text-emerald-400 font-semibold">3. وصف الفيديو ورابط الأفلييت (Description)</Label>
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(videoResult.description, 'vdesc')} className="h-7 text-xs">
                          {copiedKey === 'vdesc' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </Button>
                      </div>
                      <div className="text-xs whitespace-pre-wrap font-mono text-slate-300 bg-slate-900 p-2.5 rounded-lg border border-slate-800 max-h-48 overflow-y-auto">
                        {videoResult.description}
                      </div>
                    </Card>
                  </div>

                  <Card className="p-4 bg-slate-950 border-slate-800 flex flex-col">
                    <div className="flex justify-between items-center mb-2">
                      <Label className="text-xs text-amber-400 font-semibold">4. سيناريو الـ 60 ثانية (Script Breakdown)</Label>
                      <Button variant="ghost" size="sm" onClick={() => copyToClipboard(videoResult.script, 'vscript')} className="h-7 text-xs">
                        {copiedKey === 'vscript' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </Button>
                    </div>
                    <div className="flex-1 p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs whitespace-pre-wrap font-mono text-slate-200 overflow-y-auto leading-relaxed max-h-[380px]">
                      {videoResult.script}
                    </div>
                  </Card>
                </div>
              ) : (
                <div className="p-12 text-center bg-slate-950/60 rounded-2xl border border-dashed border-slate-800">
                  <p className="text-sm text-slate-400 mb-3">لم يتم توليد محتوى الفيديو بعد.</p>
                  <Button size="sm" onClick={generateVideo} className="bg-pink-600 hover:bg-pink-700">
                    ⚡ توليد الفيديو الآن
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: LANDING PAGE */}
          {activeSubTab === 'landing' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <div className="flex items-center gap-2">
                  <PanelsTopLeft className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-semibold text-slate-200">نصوص صفحة الهبوط الإقناعية (Bridge Funnel)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={generateLandingPage}
                    disabled={loadingLanding}
                    className="text-xs border-slate-700"
                  >
                    {loadingLanding ? "جاري التوليد..." : "🔄 إعادة التوليد"}
                  </Button>
                  {landingResult && (
                    <Button
                      size="sm"
                      onClick={() => onOpenInTab('landing', { landingData: landingResult })}
                      className="bg-emerald-600 hover:bg-emerald-700 text-xs"
                    >
                      📂 فتح في منشئ صفحات الهبوط
                    </Button>
                  )}
                </div>
              </div>

              {loadingLanding ? (
                <div className="p-12 text-center text-slate-400 bg-slate-950 rounded-2xl border border-slate-800">
                  <RefreshCw className="w-8 h-8 mx-auto mb-3 animate-spin text-emerald-400" />
                  <p className="text-sm font-medium">جاري صياغة نصوص صفحة الهبوط التسويقية بمعدل تحويل عالي...</p>
                </div>
              ) : landingResult ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Copy details */}
                  <div className="space-y-3">
                    <Card className="p-4 bg-slate-950 border-slate-800 space-y-1.5">
                      <Label className="text-[11px] text-slate-400">العنوان الرئيسي (Headline)</Label>
                      <p className="text-sm font-bold text-white">{landingResult.headline}</p>
                    </Card>

                    <Card className="p-4 bg-slate-950 border-slate-800 space-y-1.5">
                      <Label className="text-[11px] text-slate-400">العنوان الفرعي (Subheadline)</Label>
                      <p className="text-xs text-slate-300">{landingResult.subheadline}</p>
                    </Card>

                    <Card className="p-4 bg-slate-950 border-slate-800 space-y-1.5">
                      <Label className="text-[11px] text-slate-400">شريط الحث والخصم (Scarcity Banner)</Label>
                      <p className="text-xs font-semibold text-emerald-400">{landingResult.discountText}</p>
                    </Card>

                    <Card className="p-4 bg-slate-950 border-slate-800 space-y-2">
                      <Label className="text-[11px] text-slate-400">المميزات الرئيسية (3 Core Benefits)</Label>
                      <div className="space-y-1 text-xs text-slate-200">
                        <div className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{landingResult.bullet1}</span>
                        </div>
                        <div className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{landingResult.bullet2}</span>
                        </div>
                        <div className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{landingResult.bullet3}</span>
                        </div>
                      </div>
                    </Card>

                    <Card className="p-4 bg-slate-950 border-slate-800 space-y-1.5">
                      <Label className="text-[11px] text-slate-400">شهادة العميل (Social Proof)</Label>
                      <p className="text-xs italic text-slate-300">{landingResult.testimonial}</p>
                      <span className="text-[10px] text-emerald-400 font-medium block">{landingResult.author}</span>
                    </Card>
                  </div>

                  {/* Live Bridge Page Preview */}
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                        <span className="text-[11px] font-semibold text-slate-400">معاينة مباشرة لشكل صفحة الهبوط:</span>
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full">High-Converting</span>
                      </div>

                      <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs px-3 py-1.5 rounded-lg text-center font-medium">
                        {landingResult.discountText}
                      </div>

                      <h3 className="text-lg font-extrabold text-white text-center leading-snug">
                        {landingResult.headline}
                      </h3>

                      <p className="text-xs text-slate-300 text-center leading-relaxed">
                        {landingResult.subheadline}
                      </p>

                      <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800 space-y-2">
                        <div className="flex items-center gap-2 text-xs text-slate-200">
                          <Check className="w-4 h-4 text-emerald-400" /> {landingResult.bullet1}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-200">
                          <Check className="w-4 h-4 text-emerald-400" /> {landingResult.bullet2}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-200">
                          <Check className="w-4 h-4 text-emerald-400" /> {landingResult.bullet3}
                        </div>
                      </div>

                      <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 text-xs">
                        <p className="italic text-slate-300">{landingResult.testimonial}</p>
                        <p className="text-[10px] text-indigo-400 mt-1 font-semibold">{landingResult.author}</p>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-800">
                      <Button className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs py-3 rounded-xl shadow-lg shadow-emerald-900/40">
                        {landingResult.ctaText}
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center bg-slate-950/60 rounded-2xl border border-dashed border-slate-800">
                  <p className="text-sm text-slate-400 mb-3">لم يتم توليد نصوص صفحة الهبوط بعد.</p>
                  <Button size="sm" onClick={generateLandingPage} className="bg-emerald-600 hover:bg-emerald-700">
                    ⚡ توليد صفحة الهبوط الآن
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

function KeywordsSection({
  onLaunchCampaign
}: {
  onLaunchCampaign?: (data: CampaignData) => void;
}) {
  const { apiKeys } = useApp();
  const [niche, setNiche] = useState('');
  const [platform, setPlatform] = useState('YouTube');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([
    { title: 'wireless earbuds with anc 2026', volume: '68,400 / mo', vol: 'Very High (68,400)', comp: 'Low (Easy to Rank)', compColor: 'text-emerald-400', intent: 'Commercial Investigation', cpc: '$2.15' },
    { title: 'best budget bluetooth earbuds under 50', volume: '42,100 / mo', vol: 'High (42,100)', comp: 'Low (Easy to Rank)', compColor: 'text-emerald-400', intent: 'Transactional (Buyer Intent)', cpc: '$2.80' },
    { title: 'anker soundcore p20i full review', volume: '18,500 / mo', vol: 'High (18,500)', comp: 'Low (Easy to Rank)', compColor: 'text-emerald-400', intent: 'Commercial Investigation', cpc: '$1.95' },
    { title: 'how to fix wireless earbuds pairing problem', volume: '14,200 / mo', vol: 'Medium (14,200)', comp: 'Low (Easy to Rank)', compColor: 'text-emerald-400', intent: 'Tutorial & Guide', cpc: '$1.20' }
  ]);
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const generateKeywords = async () => {
    if (!niche.trim()) return;
    setLoading(true);
    setError('');
    
    try {
      const res = await fetch('/api/keywords', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          niche: niche.trim(),
          platform
        })
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || 'Failed to fetch live autocomplete suggestions.');
      } else if (data.results && data.results.length > 0) {
        setResults(data.results);
        setSelectedKeywords([]);
      } else {
        setError('No keyword suggestions returned. Try another keyword or niche.');
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with keyword autocomplete API.');
    } finally {
      setLoading(false);
    }
  };

  const toggleKeyword = (kwTitle: string) => {
    setSelectedKeywords(prev => 
      prev.includes(kwTitle) 
        ? prev.filter(k => k !== kwTitle)
        : [...prev, kwTitle]
    );
  };

  const handleSelectAll = () => {
    if (selectedKeywords.length === results.length) {
      setSelectedKeywords([]);
    } else {
      setSelectedKeywords(results.map(r => r.title));
    }
  };

  const handleCopyAll = () => {
    const text = results.map(r => r.title).join('\n');
    navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleCopySingle = (title: string, index: number) => {
    navigator.clipboard.writeText(title);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  const buildCampaignData = (targetTab?: string): CampaignData => {
    const selectedObjects = results.filter(r => selectedKeywords.includes(r.title));
    const primary = selectedObjects[0]?.title || selectedKeywords[0] || niche || 'Affiliate Product';
    const supporting = selectedKeywords.filter(k => k !== primary);

    return {
      primaryKeyword: primary,
      supportingKeywords: supporting,
      allKeywords: selectedObjects,
      niche: niche || primary,
      platform,
      targetTab
    };
  };

  const handleTriggerCampaign = (targetTab?: string) => {
    if (selectedKeywords.length === 0) return;
    const data = buildCampaignData(targetTab);
    if (onLaunchCampaign) {
      onLaunchCampaign(data);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 relative pb-16">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Real-Time SEO & Keyword Autocomplete</h2>
          <p className="text-slate-400">Live autocomplete suggestions directly from search engines and video platforms.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 col-span-1 lg:col-span-1 space-y-4 bg-slate-900/90 border-slate-800">
          <div>
            <Label className="text-xs font-semibold text-slate-300">Target Niche or Seed Keyword</Label>
            <Input 
              placeholder="e.g. Earbuds, Smart Watch, AI CRM, Weight Loss..." 
              className="mt-1.5 bg-slate-950 border-slate-700" 
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') generateKeywords(); }}
            />
          </div>
          <div>
            <Label className="text-xs font-semibold text-slate-300">Platform Intent & Source</Label>
            <Select 
              className="mt-1.5 bg-slate-950 border-slate-700 text-slate-200" 
              value={platform} 
              onChange={(e) => setPlatform(e.target.value)}
            >
              <option value="YouTube">🔴 YouTube (Live Suggest ds=yt)</option>
              <option value="Google Search">🔍 Google Search (Live Autocomplete)</option>
              <option value="Rumble">🟢 Rumble (Video Search & Queries)</option>
              <option value="TikTok">📱 TikTok (Viral & Trends)</option>
              <option value="Instagram Reels">📸 Instagram Reels</option>
              <option value="Pinterest">📌 Pinterest (Visual Search)</option>
              <option value="Amazon & E-Commerce">🛒 Amazon & E-Commerce</option>
              <option value="LinkedIn & B2B">💼 LinkedIn & B2B SaaS</option>
              <option value="X (Twitter)">🐦 X (Twitter Discussions)</option>
            </Select>
          </div>

          <div className="pt-2">
            <Button 
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-md shadow-indigo-600/20" 
              onClick={generateKeywords} 
              disabled={loading || !niche.trim()}
            >
              <Search className="w-4 h-4 mr-2" />
              {loading ? "Fetching Live Autocomplete..." : "Extract Live Keywords"}
            </Button>
          </div>

          {/* Quick Suggestions */}
          <div className="pt-2 border-t border-slate-800">
            <span className="text-[11px] text-slate-400 block mb-2 font-medium">Quick Seed Niches:</span>
            <div className="flex flex-wrap gap-1.5">
              {['Wireless Earbuds', 'Smart Watch', 'AI Tools', 'Affiliate Marketing', 'Home Gym', 'Laser Hair Removal'].map((tag) => (
                <button
                  key={tag}
                  onClick={() => {
                    setNiche(tag);
                  }}
                  className="text-[11px] bg-slate-800 hover:bg-indigo-600/30 hover:text-indigo-300 text-slate-300 px-2.5 py-1 rounded-md border border-slate-700/80 transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card className="p-6 col-span-1 lg:col-span-2 bg-slate-900/90 border-slate-800 flex flex-col">
          <div className="flex flex-wrap justify-between items-center mb-4 pb-3 border-b border-slate-800 gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <h3 className="font-semibold text-slate-200">
                Live Suggested Keywords ({results.length})
              </h3>
              <span className="text-xs bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/20 font-medium">
                {platform}
              </span>
              {selectedKeywords.length > 0 && (
                <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30 font-semibold animate-in fade-in">
                  ({selectedKeywords.length} محددة)
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSelectAll}
                disabled={results.length === 0}
                className="border-slate-700 hover:bg-slate-800 text-xs h-8"
              >
                {selectedKeywords.length === results.length && results.length > 0 ? (
                  <>
                    <CheckSquare className="w-3.5 h-3.5 mr-1 text-indigo-400" /> إلغاء تحديد الكل
                  </>
                ) : (
                  <>
                    <Square className="w-3.5 h-3.5 mr-1" /> تحديد الكل
                  </>
                )}
              </Button>
              
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleCopyAll}
                disabled={results.length === 0}
                className="border-slate-700 hover:bg-slate-800 text-xs h-8"
              >
                {copiedAll ? (
                  <>
                    <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> تم النسخ!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 mr-1" /> نسخ الكل
                  </>
                )}
              </Button>
            </div>
          </div>

          {error && (
            <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs flex items-center gap-2 mb-4">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[520px] pr-1">
            {results.map((kw, idx) => {
              const isSelected = selectedKeywords.includes(kw.title);
              return (
                <div 
                  key={idx} 
                  onClick={() => toggleKeyword(kw.title)}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between p-3 border transition-all rounded-xl gap-2.5 cursor-pointer select-none ${
                    isSelected
                      ? 'border-indigo-500/60 bg-indigo-950/40 shadow-sm shadow-indigo-950/50'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900/80'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleKeyword(kw.title);
                      }}
                      className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all shrink-0 mt-0.5 sm:mt-0 ${
                        isSelected 
                          ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm' 
                          : 'border-slate-700 bg-slate-900 hover:border-indigo-500/50'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </button>

                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`font-medium text-sm truncate ${isSelected ? 'text-white font-semibold' : 'text-slate-100'}`} title={kw.title}>
                          {kw.title}
                        </span>
                        {kw.intent && (
                          <span className="text-[10px] bg-slate-800 text-indigo-300 px-2 py-0.5 rounded-md border border-slate-700 shrink-0">
                            {kw.intent}
                          </span>
                        )}
                        {isSelected && (
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-1.5 py-0.2 rounded font-medium shrink-0">
                            محددة للحملة ✓
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <BarChart3 className="w-3 h-3 text-indigo-400" />
                          حجم البحث: <strong className="text-slate-200">{kw.volume || kw.vol}</strong>
                        </span>
                        <span className="flex items-center gap-1">
                          المنافسة: <strong className={kw.compColor || "text-emerald-400"}>{kw.comp}</strong>
                        </span>
                        {kw.cpc && (
                          <span className="text-slate-400">
                            CPC: <strong className="text-emerald-400">{kw.cpc}</strong>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopySingle(kw.title, idx);
                      }}
                      className="h-8 px-2.5 text-xs text-slate-300 hover:text-white hover:bg-slate-800"
                      title="Copy Keyword"
                    >
                      {copiedIndex === idx ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Floating Action Bar when keywords are selected */}
      {selectedKeywords.length > 0 && (
        <div className="sticky bottom-4 z-30 mt-6 bg-slate-900/95 backdrop-blur-md border-2 border-indigo-500/50 rounded-2xl p-4 shadow-2xl shadow-indigo-950/70 animate-in slide-in-from-bottom-6 duration-300">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full lg:w-auto">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-pink-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/30 shrink-0">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-white">
                    ✨ تم تحديد ({selectedKeywords.length}) كلمات مفتاحية
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-semibold truncate max-w-xs">
                    الرئيسية: &quot;{selectedKeywords[0]}&quot;
                  </span>
                </div>
                <p className="text-xs text-slate-400 truncate max-w-md mt-0.5">
                  المساندة (LSI): {selectedKeywords.slice(1).join(' • ') || 'لا توجد كلمات مساندة أخرى'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap w-full lg:w-auto justify-end">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setSelectedKeywords([])} 
                className="text-xs text-slate-400 hover:text-slate-200 h-9 px-3"
              >
                <X className="w-3.5 h-3.5 mr-1" /> إلغاء
              </Button>

              <Button 
                size="sm" 
                variant="outline"
                onClick={() => handleTriggerCampaign('reviewer')}
                className="border-indigo-500/40 hover:bg-indigo-950/50 text-indigo-300 text-xs h-9"
                title="توليد مقال متوافق مع معايير SEO ومراجعته"
              >
                <FileText className="w-3.5 h-3.5 mr-1.5" /> 📝 توليد ومراجعة المقال
              </Button>

              <Button 
                size="sm" 
                variant="outline"
                onClick={() => handleTriggerCampaign('storycreator')}
                className="border-pink-500/40 hover:bg-pink-950/50 text-pink-300 text-xs h-9"
                title="توليد فيديو وسيناريو قصير"
              >
                <Video className="w-3.5 h-3.5 mr-1.5" /> 🎬 فيديو وسيناريو
              </Button>

              <Button 
                size="sm" 
                variant="outline"
                onClick={() => handleTriggerCampaign('landing')}
                className="border-emerald-500/40 hover:bg-emerald-950/50 text-emerald-300 text-xs h-9"
                title="إنشاء صفحة هبوط تحويل عالي"
              >
                <PanelsTopLeft className="w-3.5 h-3.5 mr-1.5" /> 🌐 صفحة الهبوط
              </Button>

              <Button 
                size="sm" 
                onClick={() => handleTriggerCampaign('campaignStudio')}
                className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:via-purple-500 hover:to-pink-500 text-white font-bold text-xs h-9 px-4 shadow-lg shadow-indigo-600/30"
              >
                🚀 إنشاء الحملة المكملة (مقال + فيديو + صفحة هبوط)
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AIContentSection({
  campaignData,
  onClearCampaign
}: {
  campaignData?: CampaignData | null;
  onClearCampaign?: () => void;
}) {
  const { apiKeys, language } = useApp();
  const [productUrl, setProductUrl] = useState('');
  const [isFetchingProduct, setIsFetchingProduct] = useState(false);
  const [fetchMsg, setFetchMsg] = useState('');
  const [prompt, setPrompt] = useState(
    campaignData 
      ? `Product/Niche: ${campaignData.primaryKeyword}\nTarget Audience: People looking for the best ${campaignData.primaryKeyword}\nPrimary Focus Keyword: ${campaignData.primaryKeyword}\nSupporting LSI Keywords: ${campaignData.supportingKeywords.join(', ')}`
      : ''
  );
  const [affiliateUrl, setAffiliateUrl] = useState('');
  const [targetKeywords, setTargetKeywords] = useState(
    campaignData ? [campaignData.primaryKeyword, ...campaignData.supportingKeywords].join(', ') : ''
  );
  const [platform, setPlatform] = useState('My Personal Blog / WordPress');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [copiedResult, setCopiedResult] = useState(false);
  const [publishStatus, setPublishStatus] = useState<{ [key: string]: string }>({});

  const isArabic = language === 'ar';

  const handleCopyResult = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopiedResult(true);
    setTimeout(() => setCopiedResult(false), 2000);
  };

  const handleFetchProductData = async (targetUrl?: string) => {
    const urlToScrape = targetUrl || productUrl;
    if (!urlToScrape || !urlToScrape.trim()) return;
    setIsFetchingProduct(true);
    setFetchMsg('');

    try {
      const res = await fetch('/api/scrape-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: urlToScrape,
          keys: apiKeys
        })
      });
      const data = await res.json();
      if (res.ok && data.title) {
        let extractedContext = `Product Title: ${data.title}\n`;
        if (data.price) extractedContext += `Price: ${data.price}\n`;
        if (data.brand) extractedContext += `Brand/Vendor: ${data.brand}\n`;
        if (data.description) extractedContext += `Key Details: ${data.description}\n`;
        if (data.specs && Array.isArray(data.specs) && data.specs.length > 0) {
          extractedContext += `Key Features:\n- ${data.specs.join('\n- ')}\n`;
        }
        extractedContext += `Product Link: ${urlToScrape}\n`;

        if (campaignData) {
          extractedContext += `Primary Focus Keyword: ${campaignData.primaryKeyword}\nSupporting LSI Keywords: ${campaignData.supportingKeywords.join(', ')}`;
        }

        setPrompt(extractedContext);
        setFetchMsg(isArabic ? "✓ تم جلب بيانات المنتج وتحديث السياق تلقائياً" : "✓ Product data extracted & updated automatically");
      }
    } catch (e) {
      console.warn("Product fetching error:", e);
      setFetchMsg(isArabic ? "تعذر جلب بيانات المنتج من هذا الرابط" : "Could not fetch product details");
    } finally {
      setIsFetchingProduct(false);
    }
  };

  const generate = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      let promptText = isArabic 
        ? `أنشئ نصاً تسويقياً عالي التحويل للمنتج/المجال التالي: ${prompt}. صيغة المنصة المستهدفة: ${platform}. ركز على الخطاف الجذاب، والتفاعل العالي، ودعوة واضحة لاتخاذ إجراء (CTA). مع الاحتفاظ بأي كلمات مفتاحية إنجليزية كما هي.`
        : `Generate high-converting affiliate marketing copy for the following product/niche: ${prompt}. Target platform format: ${platform}. Focus on hooks, engagement, and a clear call to action. Preserve original keywords.`;
      
      if (platform === 'My Personal Blog / WordPress') {
        const kwToUse = targetKeywords.trim() || prompt;
        const affToUse = affiliateUrl.trim() || 'https://example.com/affiliate-link';

        promptText = isArabic 
          ? `اكتب مقال مدونة شخصي متكامل باللغة العربية متوافق تماماً مع معايير SEO لموقع ووردبريس.
الموضوع/المنتج: ${prompt}.
الكلمات المفتاحية المستهدفة (SEO): ${kwToUse}.
رابط الأفلييت / الدعوة للشراء: ${affToUse}.

قواعد الكتابة الإلزامية والأسلوب البشري:
1. أسلوب بشري بصيغة المتكلم (أنا/تجربتي): اكتب المقال كاملاً برواية شخصية حقيقية ("من واقع تجربتي الشخصية"، "عندما اختبرت هذا في متجري..."، "بعد 3 سنوات من الاستخدام...").
2. حظر مطلق لكليشيهات الذكاء الاصطناعي: يمنع منعاً باتاً استخدام عبارات مثل ("في هذا المقال"، "في الختام"، "من المهم الإشارة إلى أن"، "في عالمنا الرقمي اليوم"، "علاوة على ذلك"، "دعونا نتعمق"). نوع في أطوال الجمل بوضوح لإعطاء رتم بشري طبيعي.
3. تنسيق ماركداون نظيف للمدونات:
   - استخدم # للعنوان الرئيسي للمقال (H1).
   - استخدم ## للعناوين الرئيسية للأقسام (H2).
   - استخدم ### للعناوين الفرعية (H3).
   - ضع قوائم نقطية (-)، وجدول مقارنة بتنسيق Markdown، وصناديق تنبيهات (> 💡 **نصيحة مجربة**: ...).
   - ضع وسوم للصور مثل [IMAGE_1] و [IMAGE_2] بين الفقرات.
4. دمج الكلمات المفتاحية وروابط الأفلييت:
   - ادمج الكلمات المفتاحية المستهدفة طبيعياً في العنوان والعناوين الفرعية والفقرات.
   - ادمج رابط الأفلييت المرفق كروابط ماركداون متشعبة [نص الرابط](${affToUse}) في 3 مواضع مختلفة على الأقل (البداية، المنتصف، والخاتمة المحفزة).`
          : `Write an SEO-optimized, first-person blog post in English for a WordPress site.
Topic/Product: ${prompt}.
Target SEO Keywords: ${kwToUse}.
Target Affiliate Link / CTA URL: ${affToUse}.

CRITICAL REQUIREMENTS FOR HUMAN-FIRST BLOG POSTS:
1. FIRST-PERSON STORYTELLING PERSONA (HUMAN TOUCH):
   - Write the entire article from a personal "I/My" narrative ("In my experience", "When I tested this on my store...", "After 3 years of using it...", "My first impressions...").
   - Sound like an authentic, experienced practitioner sharing hands-on insights.

2. STRICT BAN ON ROBOTIC AI DETECTOR PHRASES:
   - NEVER use phrases like "In conclusion", "It is important to note", "In today's digital landscape", "In this article", "Furthermore", "Without further ado", "Let's dive in", "Look no further", "Delve", "Tapestry".
   - Vary sentence lengths dramatically to create a natural human reading rhythm.

3. CLEAN BLOG MARKDOWN FORMATTING:
   - Main Blog Title MUST start with # (H1).
   - Main section headers MUST start with ## (H2).
   - Sub-sections MUST start with ### (H3).
   - Use bullet points (-), Markdown comparison tables (| Feature | My Experience | Alternatives |), and callout boxes (> 💡 **Pro Tip**: ...).
   - Insert image placeholders like [IMAGE_1] and [IMAGE_2] between major sections.

4. SEO KEYWORD & DYNAMIC AFFILIATE LINK INTEGRATION:
   - Naturally integrate target keywords (${kwToUse}) into Title (H1), H2 subheadings, and body paragraphs.
   - Embed affiliate link (${affToUse}) naturally using markdown hyperlinks [Anchor Text](${affToUse}) across early, middle, and final CTA sections.`;
      }

      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt: promptText,
          systemInstruction: isArabic ? "You are an elite human blogger and SEO copywriting expert writing in Arabic." : "You are an elite human blogger and SEO copywriting expert writing in English.",
          apiKey: apiKeys.geminiKey,
          language
        })
      });
      const data = await res.json();
      setResult(data.text || data.error);
    } catch (e) {
      setResult(isArabic ? "حدث خطأ أثناء الاتصال بالذكاء الاصطناعي." : "Error connecting to AI.");
    }
    setLoading(false);
  };

  const handlePublish = (target: string, requiredKey: string) => {
    if (!apiKeys[requiredKey]) {
      setPublishStatus(prev => ({ ...prev, [target]: 'Error: API Key missing in Settings' }));
      return;
    }
    
    setPublishStatus(prev => ({ ...prev, [target]: 'Publishing...' }));
    
    // Simulate API call to social platform
    setTimeout(() => {
      setPublishStatus(prev => ({ ...prev, [target]: 'Success! Published.' }));
    }, 1500);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">AI Content & Copy Generator</h2>
          <p className="text-slate-400">Algorithm-optimized copy for every platform with integrated SEO keywords.</p>
        </div>

        {campaignData && (
          <div className="flex items-center gap-2 bg-indigo-950/60 border border-indigo-500/40 px-3 py-1.5 rounded-xl">
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
            <span className="text-xs text-indigo-200">
              حملة نشطة: <strong>{campaignData.primaryKeyword}</strong> ({campaignData.supportingKeywords.length + 1} كلمات)
            </span>
            {onClearCampaign && (
              <button 
                onClick={onClearCampaign}
                className="text-slate-400 hover:text-red-400 ml-1 text-xs"
                title="إلغاء ربط الكلمات المفتاحية"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4 flex flex-col">
          <div>
            <Label>Product / Offer URL (Auto-Fetch)</Label>
            <div className="flex gap-2 mt-1">
              <Input 
                placeholder="Paste AliExpress, Amazon, Shopify, or eBay link..." 
                value={productUrl}
                onChange={(e) => setProductUrl(e.target.value)}
                onBlur={() => {
                  if (productUrl.startsWith('http') && !prompt) {
                    handleFetchProductData();
                  }
                }}
              />
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => handleFetchProductData()} 
                disabled={isFetchingProduct}
                className="shrink-0 border-indigo-500/40 text-indigo-300 hover:bg-indigo-950/40"
              >
                {isFetchingProduct ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4 mr-1" />}
                {isFetchingProduct ? 'Fetching...' : 'Fetch Product Data'}
              </Button>
            </div>
            {fetchMsg && (
              <p className={`text-[11px] mt-1 font-medium flex items-center gap-1 ${fetchMsg.includes('✓') ? 'text-emerald-400' : 'text-amber-400'}`}>
                {fetchMsg.includes('✓') && <CheckCircle2 className="w-3 h-3" />}
                {fetchMsg}
              </p>
            )}
          </div>

          <div>
            <Label>Product/Offer Context</Label>
            <Textarea 
              className="mt-1 min-h-[120px]" 
              placeholder="Describe the offer, target audience, and key benefits (or fetch automatically via URL above)..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <Label>Platform Format</Label>
              <Select className="mt-1" value={platform} onChange={(e) => setPlatform(e.target.value)}>
                <option value="My Personal Blog / WordPress">My Personal Blog / WordPress</option>
                <option value="Medium">Medium</option>
                <option value="Reddit">Reddit</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Quora">Quora</option>
                <option value="Facebook">Facebook</option>
                <option value="Instagram">Instagram</option>
                <option value="Pinterest">Pinterest</option>
                <option value="X (Twitter)">X (Twitter)</option>
                <option value="Threads">Threads</option>
              </Select>
            </div>
            <div className="flex-1">
              <Label>Tone</Label>
              <Select className="mt-1">
                <option>Urgent / Sales-Driven</option>
                <option>Educational / Professional</option>
                <option>Casual / Storytelling</option>
              </Select>
            </div>
          </div>
          <Button onClick={generate} disabled={loading || !prompt} className="w-full mt-auto">
            {loading ? "Generating..." : "Generate High-Converting Copy"}
          </Button>
        </Card>

        <Card className="p-6 flex flex-col h-[400px]">
          <div className="flex justify-between items-center mb-2">
            <Label>Generated Output</Label>
            {result && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleCopyResult}
                className="text-xs text-indigo-300 hover:text-indigo-200 hover:bg-indigo-950/40 border border-indigo-500/30"
              >
                {copiedResult ? <Check className="w-4 h-4 mr-1.5 text-emerald-400" /> : <Copy className="w-4 h-4 mr-1.5"/>}
                {copiedResult ? (isArabic ? 'تم نسخ النص كاملاً ✓' : 'Copied All!') : (isArabic ? 'نسخ النص كاملاً' : 'Copy All')}
              </Button>
            )}
          </div>
          <div 
            className="flex-1 p-4 bg-slate-900 rounded-xl border border-slate-700 overflow-y-auto text-sm font-mono text-slate-300 relative group cursor-pointer"
            onClick={() => {
              if (result) handleCopyResult();
            }}
            title={result ? (isArabic ? "انقر لنسخ النص كاملاً" : "Click to copy all text") : ""}
          >
            {result ? (
              <>
                {platform === 'My Personal Blog / WordPress' ? (
                  <div className="prose prose-invert max-w-none text-slate-300 font-sans cursor-text whitespace-normal" onClick={(e) => e.stopPropagation()}>
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        a: ({ node, href, children, ...props }) => (
                          <a
                            {...props}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-400 hover:text-blue-300 underline font-semibold transition-colors decoration-blue-400/80 hover:decoration-blue-300 inline-flex items-center gap-1 bg-blue-950/60 px-2 py-0.5 rounded border border-blue-500/40 hover:border-blue-400/80 shadow-md text-xs my-0.5"
                          >
                            <span>{children}</span>
                            <ExternalLink className="w-3 h-3 inline text-blue-400 shrink-0" />
                          </a>
                        ),
                        h1: ({ node, ...props }) => (
                          <h1 className="text-xl font-extrabold text-slate-100 my-3 pb-2 border-b border-slate-800" {...props} />
                        ),
                        h2: ({ node, ...props }) => (
                          <h2 className="text-lg font-bold text-indigo-300 mt-5 mb-2 border-l-4 border-indigo-500 pl-2.5 py-0.5 bg-slate-900/60 rounded-r" {...props} />
                        ),
                        h3: ({ node, ...props }) => (
                          <h3 className="text-base font-semibold text-slate-200 mt-4 mb-1 text-indigo-200" {...props} />
                        ),
                        blockquote: ({ node, ...props }) => (
                          <blockquote className="border-l-4 border-blue-500 bg-blue-950/30 text-blue-100 p-3 my-3 rounded-r-xl italic text-xs border-y border-r border-blue-500/30" {...props} />
                        ),
                        table: ({ node, ...props }) => (
                          <div className="overflow-x-auto my-3 rounded-xl border border-slate-700 shadow-md">
                            <table className="w-full text-left text-xs text-slate-200 border-collapse" {...props} />
                          </div>
                        ),
                        th: ({ node, ...props }) => (
                          <th className="bg-slate-800 text-slate-100 font-bold px-3 py-2 border-b border-slate-700" {...props} />
                        ),
                        td: ({ node, ...props }) => (
                          <td className="px-3 py-2 border-b border-slate-800/80 bg-slate-900/50" {...props} />
                        )
                      }}
                    >
                      {result}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap font-mono">{result}</div>
                )}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800/90 text-xs px-2 py-1 rounded text-slate-300 border border-slate-700 flex items-center gap-1 pointer-events-none">
                  {copiedResult ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedResult ? 'Copied!' : 'Click to copy all'}</span>
                </div>
              </>
            ) : (
              "Your generated, SEO-optimized copy will appear here..."
            )}
          </div>
          {result && (
            <div className="pt-4 border-t border-slate-800 mt-4 flex flex-col gap-2">
              <Label className="text-xs text-slate-400">Direct Publish to Socials</Label>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
                <Button size="sm" variant="outline" onClick={() => handlePublish('X (Twitter)', 'twitterKey')} className="justify-start">
                   X (Twitter) {publishStatus['X (Twitter)'] && <span className="ml-2 text-xs truncate">- {publishStatus['X (Twitter)']}</span>}
                </Button>
                <Button size="sm" variant="outline" onClick={() => handlePublish('LinkedIn', 'linkedinToken')} className="justify-start">
                   LinkedIn {publishStatus['LinkedIn'] && <span className="ml-2 text-xs truncate">- {publishStatus['LinkedIn']}</span>}
                </Button>
                <Button size="sm" variant="outline" onClick={() => handlePublish('Facebook', 'metaToken')} className="justify-start">
                   Facebook {publishStatus['Facebook'] && <span className="ml-2 text-xs truncate">- {publishStatus['Facebook']}</span>}
                </Button>
                <Button size="sm" variant="outline" onClick={() => handlePublish('Pinterest', 'pinterestToken')} className="justify-start">
                   Pinterest {publishStatus['Pinterest'] && <span className="ml-2 text-xs truncate">- {publishStatus['Pinterest']}</span>}
                </Button>
                <Button size="sm" variant="outline" onClick={() => handlePublish('TikTok', 'tiktokKey')} className="justify-start">
                   TikTok {publishStatus['TikTok'] && <span className="ml-2 text-xs truncate">- {publishStatus['TikTok']}</span>}
                </Button>
                <Button size="sm" variant="outline" onClick={() => handlePublish('YouTube', 'youtubeKey')} className="justify-start">
                   YouTube {publishStatus['YouTube'] && <span className="ml-2 text-xs truncate">- {publishStatus['YouTube']}</span>}
                </Button>
                <Button size="sm" variant="outline" onClick={() => handlePublish('Snapchat', 'snapchatToken')} className="justify-start">
                   Snapchat {publishStatus['Snapchat'] && <span className="ml-2 text-xs truncate">- {publishStatus['Snapchat']}</span>}
                </Button>
                <Button size="sm" variant="outline" onClick={() => handlePublish('Rumble', 'rumbleWebhook')} className="justify-start">
                   Rumble {publishStatus['Rumble'] && <span className="ml-2 text-xs truncate">- {publishStatus['Rumble']}</span>}
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function PublisherSection() {
  const { apiKeys } = useApp();
  const [status, setStatus] = useState<{ [key: string]: string }>({});

  const platforms = [
    { id: 'youtube', name: 'YouTube', key: 'youtubeKey', icon: Youtube },
    { id: 'meta', name: 'Meta (FB/IG)', key: 'metaToken', icon: Share2 },
    { id: 'tiktok', name: 'TikTok', key: 'tiktokKey', icon: Share2 },
    { id: 'pinterest', name: 'Pinterest', key: 'pinterestToken', icon: ImageIcon },
    { id: 'twitter', name: 'X (Twitter)', key: 'twitterKey', icon: Share2 },
    { id: 'linkedin', name: 'LinkedIn', key: 'linkedinToken', icon: Share2 },
    { id: 'snapchat', name: 'Snapchat', key: 'snapchatToken', icon: Share2 },
    { id: 'rumble', name: 'Rumble', key: 'rumbleWebhook', icon: Share2 },
  ];

  const handleSchedule = (key: string, name: string) => {
    if (!apiKeys[key]) {
      setStatus(prev => ({ ...prev, [name]: 'Error: API Key missing in Settings.' }));
      return;
    }
    
    setStatus(prev => ({ ...prev, [name]: 'Scheduling...' }));
    
    // Simulate scheduling via API
    setTimeout(() => {
      setStatus(prev => ({ ...prev, [name]: 'Scheduled successfully!' }));
    }, 1500);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Multi-Platform Publisher</h2>
        <p className="text-slate-400">Schedule and deploy campaigns automatically across all configured social channels.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {platforms.map(p => (
          <Card key={p.id} className="p-6 flex flex-col items-center text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mb-2">
              <p.icon className="w-6 h-6 text-indigo-400" />
            </div>
            <h3 className="font-semibold text-lg">{p.name}</h3>
            
            {!apiKeys[p.key] ? (
              <p className="text-sm text-red-400">Not configured. Add key in Settings.</p>
            ) : (
              <p className="text-sm text-emerald-500">Ready to publish</p>
            )}

            <div className="w-full pt-4 mt-auto border-t border-slate-800">
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => handleSchedule(p.key, p.name)}
              >
                Schedule Campaign
              </Button>
              {status[p.name] && (
                <p className={`text-xs mt-2 ${status[p.name].includes('Error') ? 'text-red-400' : 'text-indigo-400'}`}>
                  {status[p.name]}
                </p>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AnalyticsSection() {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Sales & Clicks Analytics</h2>
        <p className="text-slate-400">Track conversions, estimated revenue, and click-through rates across all active links.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6 bg-slate-900 border-slate-800 border-t-4 border-t-indigo-500">
          <p className="text-sm font-medium text-slate-400">Total Clicks</p>
          <div className="flex items-center gap-2 mt-2">
            <MousePointerClick className="w-5 h-5 text-indigo-400" />
            <h3 className="text-3xl font-bold text-slate-100">12,482</h3>
          </div>
          <p className="text-xs text-emerald-500 mt-2 flex items-center gap-1"><TrendingUp className="w-3 h-3"/> +14% vs last week</p>
        </Card>
        
        <Card className="p-6 bg-slate-900 border-slate-800 border-t-4 border-t-emerald-500">
          <p className="text-sm font-medium text-slate-400">Conversion Rate (CR%)</p>
          <div className="flex items-center gap-2 mt-2">
            <Activity className="w-5 h-5 text-emerald-400" />
            <h3 className="text-3xl font-bold text-slate-100">4.2%</h3>
          </div>
          <p className="text-xs text-emerald-500 mt-2 flex items-center gap-1"><TrendingUp className="w-3 h-3"/> +0.8% vs last week</p>
        </Card>

        <Card className="p-6 bg-slate-900 border-slate-800 border-t-4 border-t-amber-500">
          <p className="text-sm font-medium text-slate-400">Est. Earnings</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xl font-bold text-amber-400">$</span>
            <h3 className="text-3xl font-bold text-slate-100">3,240.50</h3>
          </div>
          <p className="text-xs text-emerald-500 mt-2 flex items-center gap-1"><TrendingUp className="w-3 h-3"/> +22% vs last week</p>
        </Card>

        <Card className="p-6 bg-slate-900 border-slate-800 border-t-4 border-t-pink-500">
          <p className="text-sm font-medium text-slate-400">Top Platform</p>
          <div className="flex items-center gap-2 mt-2">
            <Youtube className="w-5 h-5 text-pink-400" />
            <h3 className="text-xl font-bold text-slate-100 mt-1">YouTube Shorts</h3>
          </div>
          <p className="text-xs text-slate-400 mt-2">Drives 68% of total traffic</p>
        </Card>
      </div>

      <Card className="p-6 border-slate-800 bg-slate-900">
        <h3 className="text-lg font-semibold mb-4">Top Performing Links</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 uppercase bg-slate-800/50">
              <tr>
                <th className="px-4 py-3 rounded-l-lg">Campaign / Offer</th>
                <th className="px-4 py-3">Platform</th>
                <th className="px-4 py-3 text-right">Clicks</th>
                <th className="px-4 py-3 text-right">Sales</th>
                <th className="px-4 py-3 text-right">CR%</th>
                <th className="px-4 py-3 text-right rounded-r-lg">Earnings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              <tr className="hover:bg-slate-800/30 transition-colors">
                <td className="px-4 py-4 font-medium text-slate-200">AI CRM Software Subscriptions</td>
                <td className="px-4 py-4 text-slate-400">PartnerStack</td>
                <td className="px-4 py-4 text-right">4,210</td>
                <td className="px-4 py-4 text-right">184</td>
                <td className="px-4 py-4 text-right text-emerald-400">4.37%</td>
                <td className="px-4 py-4 text-right font-bold text-amber-400">$1,840</td>
              </tr>
              <tr className="hover:bg-slate-800/30 transition-colors">
                <td className="px-4 py-4 font-medium text-slate-200">Wireless Noise-Canceling Earbuds</td>
                <td className="px-4 py-4 text-slate-400">Amazon</td>
                <td className="px-4 py-4 text-right">8,105</td>
                <td className="px-4 py-4 text-right">241</td>
                <td className="px-4 py-4 text-right text-emerald-400">2.97%</td>
                <td className="px-4 py-4 text-right font-bold text-amber-400">$845</td>
              </tr>
              <tr className="hover:bg-slate-800/30 transition-colors">
                <td className="px-4 py-4 font-medium text-slate-200">LED Room Lights (TikTok Viral)</td>
                <td className="px-4 py-4 text-slate-400">AliExpress</td>
                <td className="px-4 py-4 text-right">167</td>
                <td className="px-4 py-4 text-right">12</td>
                <td className="px-4 py-4 text-right text-emerald-400">7.18%</td>
                <td className="px-4 py-4 text-right font-bold text-amber-400">$55</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function SmartLinksSection() {
  const [url, setUrl] = useState('');
  const [geo, setGeo] = useState('Global (Default)');
  const [utmSource, setUtmSource] = useState('youtube');
  const [cloaked, setCloaked] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const generateLink = () => {
    if (!url) return;
    setCloaked(`https://go.affiliflow.ai/${Math.random().toString(36).substring(2, 8)}?utm_source=${utmSource}&geo=${geo.toLowerCase().substring(0,2)}`);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Smart Link Engine</h2>
        <p className="text-slate-400">Cloak links, add Geo-Targeting, and append UTM parameters for maximum conversion tracking.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <h3 className="font-semibold text-lg border-b border-slate-800 pb-2">Link Configuration</h3>
          <div>
            <Label>Original Affiliate URL</Label>
            <Input placeholder="https://amazon.com/dp/B08.../?tag=yourtag-20" value={url} onChange={e=>setUrl(e.target.value)} className="mt-1" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Geo-Targeting Routing</Label>
              <Select className="mt-1" value={geo} onChange={e=>setGeo(e.target.value)}>
                <option>Global (Default)</option>
                <option>US Only (Redirect others)</option>
                <option>EU Only (Redirect others)</option>
              </Select>
            </div>
            <div>
              <Label>UTM Source (Auto-Append)</Label>
              <Select className="mt-1" value={utmSource} onChange={e=>setUtmSource(e.target.value)}>
                <option value="youtube">YouTube</option>
                <option value="tiktok">TikTok</option>
                <option value="instagram">Instagram</option>
                <option value="pinterest">Pinterest</option>
              </Select>
            </div>
          </div>
          <Button className="w-full" onClick={generateLink}>Generate Smart Link</Button>
        </Card>

        <Card className="p-6 bg-slate-900 border-slate-800 flex flex-col justify-center items-center text-center">
          <Link2 className="w-12 h-12 text-slate-700 mb-4" />
          {cloaked ? (
            <div className="space-y-4 w-full animate-in zoom-in-95">
              <h3 className="text-emerald-400 font-semibold">Link Generated & Cloaked!</h3>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 font-mono text-sm text-indigo-300 break-all">
                {cloaked}
              </div>
              <Button 
                variant="outline" 
                className="w-full bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700" 
                onClick={() => {
                  if (!cloaked) return;
                  navigator.clipboard.writeText(cloaked);
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 2000);
                }}
              >
                {copiedLink ? <Check className="w-4 h-4 mr-2 text-emerald-400" /> : <Copy className="w-4 h-4 mr-2"/>}
                {copiedLink ? 'Copied Link ✓' : 'Copy to Clipboard'}
              </Button>
            </div>
          ) : (
            <p className="text-slate-500 max-w-sm">Enter your raw affiliate URL and configure targeting parameters to generate a clean, cloaked, high-converting smart link.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

function AutoDMSection() {
  const { language } = useApp();
  const isArabic = language === 'ar';

  const [status, setStatus] = useState<Record<string, boolean>>({
    instagram: true,
    facebook: false
  });

  // State for Instagram Auto-DM
  const [igKeywords, setIgKeywords] = useState('LINK, link, تم, مهتم, تفاصيل, رابط, ارسل');
  const [igTemplate, setIgTemplate] = useState(
    'Hey! Thanks for commenting. Here is the link you requested: {smart_link} Let me know if you have any questions! 👇\n|\nHi there! Here is the exclusive link to the product: {smart_link} Enjoy! ✨\n|\nDone! Sent you the full details in your DMs: {smart_link}'
  );
  const [enableIgPublicReply, setEnableIgPublicReply] = useState(true);
  const [igPublicReply, setIgPublicReply] = useState('Done! Check your DMs 📩 / تم الإرسال في الخاص 📩');

  // State for Facebook Auto-DM
  const [fbKeywords, setFbKeywords] = useState('INFO, info, تفاصيل, رابط, ارسل, مهتم');
  const [fbTemplate, setFbTemplate] = useState(
    'Hi! As promised, here is the exclusive link: {smart_link} Have a great day!\n|\nHello! Here is the direct product link: {smart_link} Let me know if you need anything else!'
  );
  const [enableFbPublicReply, setEnableFbPublicReply] = useState(true);
  const [fbPublicReply, setFbPublicReply] = useState('Sent! Please check your Messenger inbox 📬 / تم إرسال التفاصيل في الرسائل 📬');

  // Save Feedback State
  const [savedStatus, setSavedStatus] = useState<Record<string, string>>({});

  // Simulator State
  const [simPlatform, setSimPlatform] = useState<'instagram' | 'facebook'>('instagram');
  const [simComment, setSimComment] = useState('أرسل لي التفاصيل لو سمحت');
  const [simResult, setSimResult] = useState<{
    success: boolean;
    matchedKey?: string;
    message: string;
    dmOutput?: string;
    publicReplyOutput?: string;
    variationIndex?: number;
    totalVariations?: number;
  } | null>(null);

  const toggle = (key: string) => setStatus(s => ({ ...s, [key]: !s[key] }));

  // Helper to parse comma-separated keywords cleanly
  const parseKeywords = (raw: string): string[] => {
    return raw
      .split(',')
      .map(k => k.trim())
      .filter(k => k.length > 0);
  };

  // Helper to parse message variations separated by '|' or newlines, and expand Spintax {a|b|c}
  const parseMessageVariations = (rawText: string): string[] => {
    if (!rawText) return [];
    // Split by pipe or empty line
    const rawList = rawText.split(/(?:\n\s*\||\s*\|\s*|\n\n+)/).map(v => v.trim()).filter(v => v.length > 0);
    return rawList.length > 0 ? rawList : [rawText.trim()];
  };

  // Process Spintax {Option1|Option2|Option3}
  const processSpintax = (text: string): string => {
    return text.replace(/\{([^{}]+)\}/g, (_, choices) => {
      const options = choices.split('|');
      return options[Math.floor(Math.random() * options.length)].trim();
    });
  };

  const handleSaveWorkflow = (platformKey: string) => {
    setSavedStatus(prev => ({ ...prev, [platformKey]: isArabic ? 'تم حفظ أتمتة الردود والرسائل بنجاح! ✓' : 'Workflow & Anti-Spam Saved Successfully! ✓' }));
    setTimeout(() => {
      setSavedStatus(prev => ({ ...prev, [platformKey]: '' }));
    }, 2500);
  };

  // Test Comment Matcher with Partial Text Inclusion + Spintax Message Variation Engine
  const handleTestSimulator = () => {
    if (!simComment || !simComment.trim()) {
      setSimResult({
        success: false,
        message: isArabic ? 'يرجى كتابة تعليق تجريبي للاختبار.' : 'Please enter a test comment.'
      });
      return;
    }

    const rawKw = simPlatform === 'instagram' ? igKeywords : fbKeywords;
    const templateText = simPlatform === 'instagram' ? igTemplate : fbTemplate;
    const isPublicEnabled = simPlatform === 'instagram' ? enableIgPublicReply : enableFbPublicReply;
    const publicReplyText = simPlatform === 'instagram' ? igPublicReply : fbPublicReply;

    const activeKeywords = parseKeywords(rawKw);
    const commentLower = simComment.trim().toLowerCase();

    // Flexible partial matching logic: substring inclusion
    const matchedKw = activeKeywords.find(kw => commentLower.includes(kw.toLowerCase()));

    if (matchedKw) {
      const variations = parseMessageVariations(templateText);
      const chosenVarIndex = Math.floor(Math.random() * variations.length);
      const chosenRawVar = variations[chosenVarIndex];
      const spintaxExpanded = processSpintax(chosenRawVar);
      const finalDm = spintaxExpanded.replace('{smart_link}', 'https://go.affiliflow.ai/prod_99x');

      const finalPublicReply = isPublicEnabled ? processSpintax(publicReplyText) : undefined;

      setSimResult({
        success: true,
        matchedKey: matchedKw,
        message: isArabic 
          ? `✓ تم تطابق الكلمة المفتاحية: "${matchedKw}" داخل التعليق!`
          : `✓ Trigger matched! Found keyword "${matchedKw}" inside comment.`,
        dmOutput: finalDm,
        publicReplyOutput: finalPublicReply,
        variationIndex: chosenVarIndex + 1,
        totalVariations: variations.length
      });
    } else {
      setSimResult({
        success: false,
        message: isArabic 
          ? `❌ لم يتم العثور على أي كلمة مفتاحية. الكلمات المفعلة: [${activeKeywords.join(', ')}]`
          : `❌ No trigger keyword matched. Active keywords tested: [${activeKeywords.join(', ')}]`
      });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Auto-DM & Anti-Spam Automation</h2>
        <p className="text-slate-400">
          Connect social accounts to automatically send direct messages and public replies when users comment trigger words (e.g., &apos;LINK, تفاصيل, رابط&apos;).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Instagram Auto-Reply Card */}
        <Card className="p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex justify-between items-start mb-4 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-pink-500/10 flex items-center justify-center text-pink-500 shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Instagram Auto-Reply</h3>
                  <p className="text-xs text-slate-400">DM + Public Comment Automation</p>
                </div>
              </div>
              <button 
                onClick={() => toggle('instagram')}
                className={`w-12 h-6 rounded-full transition-colors relative shrink-0 ${status.instagram ? 'bg-pink-600' : 'bg-slate-700'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${status.instagram ? 'left-7' : 'left-1'}`} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Trigger Keywords */}
              <div>
                <Label>Trigger Keywords (Comma-Separated)</Label>
                <Input 
                  value={igKeywords} 
                  onChange={(e) => setIgKeywords(e.target.value)}
                  placeholder="e.g. LINK, link, تم, مهتم, تفاصيل, رابط" 
                  className="mt-1 font-mono text-sm" 
                />
                <p className="text-xs text-slate-400 mt-1">
                  Separate multiple trigger words with commas. Triggers if any word appears anywhere in user comment.
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {parseKeywords(igKeywords).map((kw, i) => (
                    <span key={i} className="inline-flex items-center text-[11px] font-mono bg-pink-950/60 border border-pink-500/30 text-pink-300 px-2 py-0.5 rounded-md">
                      #{kw}
                    </span>
                  ))}
                </div>
              </div>

              {/* DM Variations (Spintax / Anti-Spam) */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <Label>Private DM Variations (Anti-Spam Spintax)</Label>
                  <span className="text-[10px] bg-pink-500/20 text-pink-300 px-2 py-0.5 rounded border border-pink-500/30 font-mono">
                    {parseMessageVariations(igTemplate).length} Variations Active
                  </span>
                </div>
                <Textarea 
                  value={igTemplate} 
                  onChange={(e) => setIgTemplate(e.target.value)}
                  className="mt-1 h-28 text-xs font-mono" 
                  placeholder="Variation 1 | Variation 2 | {Hey|Hi} Check this link: {smart_link}"
                />
                <p className="text-xs text-slate-400 mt-1">
                  Separate variations with &apos;|&apos; or write on new lines. Use Spintax like <code className="text-pink-300">{`{Hey|Hi|Hello}`}</code> to alternate messages & avoid spam blocks.
                </p>
              </div>

              {/* Public Comment Reply Toggle & Field */}
              <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-200">Reply to comment publicly</span>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30 font-mono">
                      Algorithm Booster 🚀
                    </span>
                  </div>
                  <button 
                    onClick={() => setEnableIgPublicReply(!enableIgPublicReply)}
                    className={`w-10 h-5 rounded-full transition-colors relative shrink-0 ${enableIgPublicReply ? 'bg-emerald-500' : 'bg-slate-700'}`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full bg-white absolute top-0.75 transition-all ${enableIgPublicReply ? 'left-5.5' : 'left-1'}`} />
                  </button>
                </div>

                {enableIgPublicReply && (
                  <div>
                    <Label className="text-xs text-slate-300">Public Comment Reply Text</Label>
                    <Input 
                      value={igPublicReply} 
                      onChange={(e) => setIgPublicReply(e.target.value)}
                      placeholder="Done! Check your DMs 📩 / تم الإرسال في الخاص 📩"
                      className="mt-1 text-xs"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Auto-replying publicly increases post engagement in social algorithms and notifies users to open their inbox.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/60 space-y-2">
            <Button 
              onClick={() => handleSaveWorkflow('instagram')} 
              variant="outline" 
              className="w-full border-pink-500/40 text-pink-300 hover:bg-pink-950/40"
            >
              Save Instagram Anti-Spam Workflow
            </Button>
            {savedStatus.instagram && (
              <p className="text-xs text-emerald-400 font-medium text-center animate-in fade-in">
                {savedStatus.instagram}
              </p>
            )}
          </div>
        </Card>

        {/* Facebook Messenger Card */}
        <Card className="p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex justify-between items-start mb-4 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Facebook Messenger</h3>
                  <p className="text-xs text-slate-400">Post Comment & Messenger Automation</p>
                </div>
              </div>
              <button 
                onClick={() => toggle('facebook')}
                className={`w-12 h-6 rounded-full transition-colors relative shrink-0 ${status.facebook ? 'bg-blue-600' : 'bg-slate-700'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${status.facebook ? 'left-7' : 'left-1'}`} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Trigger Keywords */}
              <div>
                <Label>Trigger Keywords (Comma-Separated)</Label>
                <Input 
                  value={fbKeywords} 
                  onChange={(e) => setFbKeywords(e.target.value)}
                  placeholder="e.g. INFO, info, تفاصيل, رابط, ارسل" 
                  className="mt-1 font-mono text-sm" 
                />
                <p className="text-xs text-slate-400 mt-1">
                  Separate multiple trigger words with commas. Triggers if any word appears anywhere in user comment.
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {parseKeywords(fbKeywords).map((kw, i) => (
                    <span key={i} className="inline-flex items-center text-[11px] font-mono bg-blue-950/60 border border-blue-500/30 text-blue-300 px-2 py-0.5 rounded-md">
                      #{kw}
                    </span>
                  ))}
                </div>
              </div>

              {/* DM Variations (Spintax / Anti-Spam) */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <Label>Messenger DM Variations (Anti-Spam Spintax)</Label>
                  <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded border border-blue-500/30 font-mono">
                    {parseMessageVariations(fbTemplate).length} Variations Active
                  </span>
                </div>
                <Textarea 
                  value={fbTemplate} 
                  onChange={(e) => setFbTemplate(e.target.value)}
                  className="mt-1 h-28 text-xs font-mono" 
                  placeholder="Variation 1 | Variation 2"
                />
                <p className="text-xs text-slate-400 mt-1">
                  Separate variations with &apos;|&apos; or write on new lines. Use Spintax like <code className="text-blue-300">{`{Hi|Hello}`}</code> to alternate messages.
                </p>
              </div>

              {/* Public Comment Reply Toggle & Field */}
              <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-200">Reply to comment publicly</span>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30 font-mono">
                      Algorithm Booster 🚀
                    </span>
                  </div>
                  <button 
                    onClick={() => setEnableFbPublicReply(!enableFbPublicReply)}
                    className={`w-10 h-5 rounded-full transition-colors relative shrink-0 ${enableFbPublicReply ? 'bg-emerald-500' : 'bg-slate-700'}`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full bg-white absolute top-0.75 transition-all ${enableFbPublicReply ? 'left-5.5' : 'left-1'}`} />
                  </button>
                </div>

                {enableFbPublicReply && (
                  <div>
                    <Label className="text-xs text-slate-300">Public Comment Reply Text</Label>
                    <Input 
                      value={fbPublicReply} 
                      onChange={(e) => setFbPublicReply(e.target.value)}
                      placeholder="Sent! Please check your Messenger inbox 📬"
                      className="mt-1 text-xs"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Auto-replying publicly increases post engagement in Facebook algorithms and notifies users to open their Messenger.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/60 space-y-2">
            <Button 
              onClick={() => handleSaveWorkflow('facebook')} 
              variant="outline" 
              className="w-full border-blue-500/40 text-blue-300 hover:bg-blue-950/40"
            >
              Save Facebook Anti-Spam Workflow
            </Button>
            {savedStatus.facebook && (
              <p className="text-xs text-emerald-400 font-medium text-center animate-in fade-in">
                {savedStatus.facebook}
              </p>
            )}
          </div>
        </Card>
      </div>

      {/* Interactive Comment Auto-DM Tester / Simulator */}
      <Card className="p-6 bg-slate-900/90 border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <h3 className="font-semibold text-slate-100 text-lg">Live Auto-DM & Public Reply Simulator</h3>
          </div>
          <span className="text-xs text-indigo-300 bg-indigo-950/80 px-2.5 py-1 rounded-full border border-indigo-500/40 font-mono">
            Anti-Spam Spintax & Multi-Keyword Engine
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label>Target Platform</Label>
            <Select 
              value={simPlatform} 
              onChange={(e) => setSimPlatform(e.target.value as 'instagram' | 'facebook')}
              className="mt-1"
            >
              <option value="instagram">Instagram Auto-Reply</option>
              <option value="facebook">Facebook Messenger</option>
            </Select>
          </div>

          <div className="sm:col-span-2">
            <Label>Simulated User Comment</Label>
            <div className="flex gap-2 mt-1">
              <Input 
                value={simComment} 
                onChange={(e) => setSimComment(e.target.value)}
                placeholder="e.g. أرسل لي التفاصيل لو سمحت or Send me the link please!"
              />
              <Button onClick={handleTestSimulator} className="shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold">
                Test Trigger
              </Button>
            </div>
          </div>
        </div>

        {/* Simulation Output Result Box */}
        {simResult && (
          <div className={`p-4 rounded-xl border animate-in fade-in slide-in-from-top-2 duration-300 ${
            simResult.success ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200' : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
          }`}>
            <div className="flex items-start gap-2.5">
              {simResult.success ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-3 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-sm">{simResult.message}</p>
                  {simResult.variationIndex && simResult.totalVariations && (
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono border border-emerald-500/30">
                      Rotated Message Variation #{simResult.variationIndex} of {simResult.totalVariations}
                    </span>
                  )}
                </div>

                {simResult.dmOutput && (
                  <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800 font-sans text-xs text-slate-200 space-y-1">
                    <div className="text-[10px] uppercase font-mono text-pink-400 font-semibold flex items-center gap-1">
                      <span>📩 Private Direct Message (DM) Sent:</span>
                    </div>
                    <p className="whitespace-pre-wrap text-emerald-300 font-medium">{simResult.dmOutput}</p>
                  </div>
                )}

                {simResult.publicReplyOutput && (
                  <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800 font-sans text-xs text-slate-200 space-y-1">
                    <div className="text-[10px] uppercase font-mono text-indigo-400 font-semibold flex items-center gap-1">
                      <span>💬 Public Comment Reply Posted:</span>
                    </div>
                    <p className="whitespace-pre-wrap text-indigo-200 font-medium">{simResult.publicReplyOutput}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

function AnimatedCanvasPreview({
  imageSrc,
  hookText,
  format,
  fontFamily = 'Montserrat, sans-serif',
  fontSize = 32,
  fontWeight = '800',
  textColor = '#FFFFFF',
  bgColor = '#0F172A',
  textYPercent = 12,
}: {
  imageSrc: string;
  hookText: string;
  format: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  textColor?: string;
  bgColor?: string;
  textYPercent?: number;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [downloaded, setDownloaded] = useState(false);

  // Derive aspect ratio config dynamically from format selection
  const config = React.useMemo(() => {
    if (format.includes('1:1')) {
      return {
        width: 600,
        height: 600,
        aspectClass: 'aspect-square w-full max-w-[380px]',
        label: '1:1 Square (Instagram / FB)'
      };
    }
    if (format.includes('16:9')) {
      return {
        width: 800,
        height: 450,
        aspectClass: 'aspect-video w-full max-w-[560px]',
        label: '16:9 Landscape (YouTube / Web)'
      };
    }
    if (format.includes('2:3')) {
      return {
        width: 500,
        height: 750,
        aspectClass: 'aspect-[2/3] w-[320px]',
        label: '2:3 Pin (Pinterest)'
      };
    }
    // Default 9:16
    return {
      width: 450,
      height: 800,
      aspectClass: 'aspect-[9/16] w-[280px]',
      label: '9:16 Vertical (TikTok / Reels / Story)'
    };
  }, [format]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let startTime = performance.now();

    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    let imgLoaded = false;

    img.onload = () => {
      imgLoaded = true;
    };
    img.onerror = () => {
      imgLoaded = false;
    };
    if (imageSrc) {
      img.src = imageSrc;
    }

    const durationMs = 6000; // 6 seconds loop cycle

    const drawFrame = (now: number) => {
      const elapsed = (now - startTime) % durationMs;
      const progress = elapsed / durationMs; // 0.0 to 1.0

      // Ken Burns parameters: continuous smooth zoom (1.0 -> 1.18 -> 1.0) and subtle pan
      const zoom = 1.0 + Math.sin(progress * Math.PI) * 0.18;
      const panX = Math.cos(progress * Math.PI * 2) * 12;
      const panY = Math.sin(progress * Math.PI * 2) * 8;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Sleek Mesh Background Gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      bgGrad.addColorStop(0, '#0f172a');
      bgGrad.addColorStop(0.5, '#1e1b4b');
      bgGrad.addColorStop(1, '#020617');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Radial pink/purple background glow
      const glowX = canvas.width / 2 + Math.sin(progress * Math.PI * 2) * 30;
      const glowY = canvas.height * 0.45 + Math.cos(progress * Math.PI * 2) * 15;
      const glow = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, canvas.width * 0.65);
      glow.addColorStop(0, 'rgba(236, 72, 153, 0.28)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 2. Product Image Container Math (Adapts to 9:16, 1:1, 16:9, 2:3)
      const isLandscape = config.width > config.height;
      const isSquare = config.width === config.height;

      let cardW = canvas.width - (isSquare ? 80 : isLandscape ? 120 : 60);
      let cardH = isLandscape ? canvas.height * 0.58 : isSquare ? canvas.height * 0.48 : canvas.height * 0.48;
      let cardX = (canvas.width - cardW) / 2;
      let cardY = isLandscape ? canvas.height * 0.22 : isSquare ? canvas.height * 0.30 : canvas.height * 0.28;

      ctx.save();
      const radius = 24;

      // Safe rounded rectangle clip
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(cardX, cardY, cardW, cardH, radius);
      } else {
        ctx.rect(cardX, cardY, cardW, cardH);
      }
      ctx.clip();

      if (imgLoaded) {
        try {
          ctx.save();
          const centerX = cardX + cardW / 2 + panX;
          const centerY = cardY + cardH / 2 + panY;
          ctx.translate(centerX, centerY);
          ctx.scale(zoom, zoom);

          const imgRatio = img.width / img.height;
          const cardRatio = cardW / cardH;
          let drawW = cardW;
          let drawH = cardH;

          if (imgRatio > cardRatio) {
            drawW = cardH * imgRatio;
          } else {
            drawH = cardW / imgRatio;
          }

          ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
          ctx.restore();
        } catch {
          // Fallback if CORS blocks canvas drawImage
          ctx.fillStyle = '#334155';
          ctx.fillRect(cardX, cardY, cardW, cardH);
        }
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(cardX, cardY, cardW, cardH);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Product Photo Preview', cardX + cardW / 2, cardY + cardH / 2);
      }

      // Card border highlight
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.6)';
      ctx.stroke();
      ctx.restore();

      // 3. Hook Overlay Text (Configurable Typography, Position & Multiline High-Contrast Pill)
      const text = hookText || "You won't believe this Amazon find! 😱";
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';

      const userFontSize = fontSize || 32;
      ctx.font = `${fontWeight} ${userFontSize}px ${fontFamily}`;

      // Calculate vertical position percentage
      const titleY = (canvas.height * (textYPercent ?? 12)) / 100;

      // Convert hex to rgba helper
      const hexToRgba = (hexStr: string, alpha: number = 0.88) => {
        if (!hexStr || !hexStr.startsWith('#')) return `rgba(15, 23, 42, ${alpha})`;
        const r = parseInt(hexStr.slice(1, 3), 16) || 15;
        const g = parseInt(hexStr.slice(3, 5), 16) || 23;
        const b = parseInt(hexStr.slice(5, 7), 16) || 42;
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      };

      // Wrap text into multiline if it exceeds max width
      const maxTextWidth = canvas.width - 60;
      const wrapText = (context: CanvasRenderingContext2D, textStr: string, maxW: number) => {
        const words = textStr.split(' ');
        const lines: string[] = [];
        let currentLine = '';

        for (let i = 0; i < words.length; i++) {
          const word = words[i];
          const testLine = currentLine ? `${currentLine} ${word}` : word;
          const metrics = context.measureText(testLine);
          if (metrics.width > maxW && i > 0) {
            lines.push(currentLine);
            currentLine = word;
          } else {
            currentLine = testLine;
          }
        }
        if (currentLine) lines.push(currentLine);
        return lines;
      };

      const textLines = wrapText(ctx, text, maxTextWidth);
      const lineHeight = userFontSize * 1.22;
      const paddingX = 22;
      const paddingY = 12;

      let maxLineWidth = 0;
      textLines.forEach(line => {
        const m = ctx.measureText(line);
        if (m.width > maxLineWidth) maxLineWidth = m.width;
      });

      const bannerW = Math.min(canvas.width - 24, maxLineWidth + paddingX * 2);
      const bannerH = textLines.length * lineHeight + paddingY * 2;
      const bannerX = (canvas.width - bannerW) / 2;

      // Custom background pill for readable hook text
      ctx.fillStyle = hexToRgba(bgColor, 0.90);
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(bannerX, titleY, bannerW, bannerH, 18);
      } else {
        ctx.rect(bannerX, titleY, bannerW, bannerH);
      }
      ctx.fill();

      // Text with drop shadow
      ctx.fillStyle = textColor || '#FFFFFF';
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 12;

      textLines.forEach((line, index) => {
        const lineY = titleY + paddingY + index * lineHeight;
        ctx.fillText(line, canvas.width / 2, lineY);
      });
      ctx.restore();

      // 4. Pulsing "Link in Bio ✨" CTA Button
      ctx.save();
      const ctaY = canvas.height - (isLandscape ? 60 : isSquare ? 65 : 85);
      const pulse = 1.0 + Math.sin(progress * Math.PI * 4) * 0.035;
      const ctaW = (canvas.width * 0.72) * pulse;
      const ctaH = 50;
      const ctaX = (canvas.width - ctaW) / 2;

      const ctaGrad = ctx.createLinearGradient(ctaX, ctaY, ctaX + ctaW, ctaY);
      ctaGrad.addColorStop(0, '#db2777');
      ctaGrad.addColorStop(1, '#e11d48');
      ctx.fillStyle = ctaGrad;
      ctx.shadowColor = 'rgba(219, 39, 119, 0.65)';
      ctx.shadowBlur = 18;

      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(ctaX, ctaY, ctaW, ctaH, 25);
      } else {
        ctx.rect(ctaX, ctaY, ctaW, ctaH);
      }
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowBlur = 0;
      ctx.fillText('Link in Bio ✨', canvas.width / 2, ctaY + ctaH / 2);
      ctx.restore();

      // 5. Video Progress Bar at Top
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fillRect(0, 0, canvas.width, 5);
      ctx.fillStyle = '#ec4899';
      ctx.fillRect(0, 0, canvas.width * progress, 5);

      if (isPlaying) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    animId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [imageSrc, hookText, config, isPlaying, fontFamily, fontSize, fontWeight, textColor, bgColor, textYPercent]);

  const handleDownloadPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `video-story-template-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2000);
    } catch (e) {
      console.warn("Canvas download warning:", e);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className={`relative rounded-2xl overflow-hidden border-4 border-slate-700 bg-slate-950 shadow-2xl transition-all duration-300 ${config.aspectClass}`}>
        <canvas
          ref={canvasRef}
          width={config.width}
          height={config.height}
          className="w-full h-full object-contain"
        />
        <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] text-pink-300 border border-pink-500/30 flex items-center gap-1.5 font-mono shadow-md">
          <span className="w-2 h-2 rounded-full bg-pink-500 animate-ping" />
          <span>{config.label}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => setIsPlaying(!isPlaying)}
          className="text-xs border-slate-700 text-slate-300 hover:bg-slate-800"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5 mr-1 text-pink-400" /> : <Play className="w-3.5 h-3.5 mr-1 text-emerald-400" />}
          {isPlaying ? 'Pause Animation' : 'Play Animated Loop'}
        </Button>
        <Button
          size="sm"
          onClick={handleDownloadPNG}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
        >
          {downloaded ? <Check className="w-3.5 h-3.5 mr-1 text-white" /> : <ImageIcon className="w-3.5 h-3.5 mr-1" />}
          {downloaded ? 'Frame Downloaded! ✓' : 'Download Canvas Frame (PNG)'}
        </Button>
      </div>
    </div>
  );
}

function StoryCreatorSection({
  campaignData,
  onClearCampaign
}: {
  campaignData?: CampaignData | null;
  onClearCampaign?: () => void;
}) {
  const { campaignBundle, saveCampaignVideo, apiKeys } = useApp();
  const [loading, setLoading] = useState(false);
  const [isScraping, setIsScraping] = useState(false);
  const [productUrl, setProductUrl] = useState(() => campaignData?.primaryKeyword || campaignBundle?.primaryKeyword || '');
  const [scrapedImage, setScrapedImage] = useState<string>(() => {
    return campaignBundle?.article?.parts?.find(p => p.type === 'image')?.content || 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1200&q=80';
  });
  const [scrapeSource, setScrapeSource] = useState<string>('');
  const [created, setCreated] = useState(() => !!campaignBundle?.video);
  const [hookText, setHookText] = useState(() => {
    if (campaignBundle?.video?.hook) return campaignBundle.video.hook;
    if (campaignBundle?.video?.title) return campaignBundle.video.title;
    if (campaignData) return `Stop scrolling if you need ${campaignData.primaryKeyword}! 😱`;
    return '';
  });
  const [format, setFormat] = useState(() => campaignBundle?.video?.format || 'TikTok/Reel (9:16)');
  const [copiedScript, setCopiedScript] = useState(false);

  // Typography & Text Customization States
  const [fontFamily, setFontFamily] = useState('Montserrat, sans-serif');
  const [fontSize, setFontSize] = useState(36);
  const [fontWeight, setFontWeight] = useState('800');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [bgColor, setBgColor] = useState('#0F172A');
  const [textYPercent, setTextYPercent] = useState(12);

  const lastVideoTimestampRef = React.useRef<number | undefined>(campaignBundle?.video?.timestamp);

  const handleCopyScript = () => {
    const textToCopy = `Title / Hook: ${hookText || "You won't believe this Amazon find! 😱"}\nFormat: ${format}\n\nScript Breakdown:\n[0:00-0:05] ${hookText || "You won't believe this Amazon find! 😱"}\n[0:05-0:25] Real hands-on experience and specs.\n[0:25-0:50] Key results and top advantages.\n[0:50-1:00] Click the link in bio for the exclusive discount!`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  useEffect(() => {
    const video = campaignBundle?.video;
    if (video && video.timestamp !== lastVideoTimestampRef.current) {
      lastVideoTimestampRef.current = video.timestamp;
      queueMicrotask(() => {
        if (video.hook) setHookText(video.hook);
        else if (video.title) setHookText(video.title);
        setCreated(true);
      });
    }
  }, [campaignBundle?.video]);

  const handleScrapeProductUrl = async (targetUrl?: string) => {
    const urlToScrape = targetUrl || productUrl;
    if (!urlToScrape || !urlToScrape.trim()) return;
    setIsScraping(true);
    setScrapeSource('');

    try {
      const res = await fetch('/api/scrape-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: urlToScrape,
          keys: apiKeys
        })
      });
      const data = await res.json();
      if (res.ok && data.image) {
        setScrapedImage(data.image);
        if (data.title && !hookText) {
          setHookText(`Stop scrolling if you need ${data.title}! 😱`);
        }
        setScrapeSource(data.source === 'html_og_metadata' ? 'OG Metadata ✓' : data.source === 'ai_product_scraper' ? 'AI Scraper ✓' : 'Direct Photo ✓');
      }
    } catch (e) {
      console.warn("Product image extraction error:", e);
    } finally {
      setIsScraping(false);
    }
  };

  const handleCreate = async () => {
    setLoading(true);
    if (productUrl && (!scrapedImage || scrapedImage.includes('unsplash'))) {
      await handleScrapeProductUrl();
    }
    setTimeout(() => {
      setLoading(false);
      setCreated(true);
      const text = hookText || `Stop scrolling if you need ${campaignData?.primaryKeyword || campaignBundle?.primaryKeyword || 'this product'}! 😱`;
      saveCampaignVideo(
        {
          title: text,
          hook: text,
          script: `[0:00-0:05] ${text}\n[0:05-0:25] Real hands-on experience and specs.\n[0:25-0:50] Key results and top advantages.\n[0:50-1:00] Click the link in bio for the exclusive discount!`,
          description: `Video script and visual story for ${campaignData?.primaryKeyword || campaignBundle?.primaryKeyword || 'Active Campaign'}`,
          format
        },
        {
          primaryKeyword: campaignData?.primaryKeyword || campaignBundle?.primaryKeyword || 'Active Product',
          niche: campaignData?.niche || campaignBundle?.niche,
          supportingKeywords: campaignData?.supportingKeywords || campaignBundle?.supportingKeywords
        }
      );
    }, 800);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Video & Story Creator</h2>
          <p className="text-slate-400">Turn product links and keywords into viral short-form video templates instantly (Stories/Reels/Pins).</p>
        </div>

        {campaignData && (
          <div className="flex items-center gap-2 bg-pink-950/60 border border-pink-500/40 px-3 py-1.5 rounded-xl">
            <Video className="w-4 h-4 text-pink-400 shrink-0" />
            <span className="text-xs text-pink-200">
              حملة نشطة: <strong>{campaignData.primaryKeyword}</strong>
            </span>
            {onClearCampaign && (
              <button 
                onClick={onClearCampaign}
                className="text-slate-400 hover:text-red-400 ml-1 text-xs"
                title="إلغاء ربط الكلمات المفتاحية"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 space-y-4">
          <h3 className="font-semibold">Source Assets</h3>
          <div>
            <Label>Product / Image URL</Label>
            <div className="flex gap-2 mt-1">
              <Input 
                placeholder="Paste Amazon, AliExpress, Shopify link or image URL..." 
                value={productUrl}
                onChange={(e) => setProductUrl(e.target.value)}
                onBlur={() => {
                  if (productUrl.startsWith('http')) handleScrapeProductUrl();
                }}
              />
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => handleScrapeProductUrl()} 
                disabled={isScraping}
                className="shrink-0 border-pink-500/40 text-pink-300 hover:bg-pink-950/40"
              >
                {isScraping ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4 mr-1" />}
                {isScraping ? 'Scraping...' : 'Extract Image'}
              </Button>
            </div>
            {scrapeSource && (
              <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1 font-medium">
                <CheckCircle2 className="w-3 h-3" /> Extracted main product image ({scrapeSource})
              </p>
            )}
          </div>
          <div>
            <Label>Video Format / Aspect Ratio</Label>
            <Select className="mt-1" value={format} onChange={(e) => setFormat(e.target.value)}>
              <option value="TikTok/Reel (9:16)">TikTok / Reel / Story (9:16)</option>
              <option value="Facebook Square (1:1)">Instagram / Facebook Square (1:1)</option>
              <option value="Pinterest Pin (2:3)">Pinterest Pin (2:3)</option>
              <option value="YouTube Landscape (16:9)">YouTube / Web Landscape (16:9)</option>
            </Select>
          </div>
          <div>
            <Label>Hook Overlay Text</Label>
            <Input 
              placeholder="e.g. You won't believe this Amazon find!" 
              className="mt-1"
              value={hookText}
              onChange={(e) => setHookText(e.target.value)}
            />
          </div>

          <div className="pt-3 border-t border-slate-800 space-y-3">
            <h4 className="text-xs font-semibold text-pink-300 uppercase tracking-wider flex items-center gap-1.5">
              <PenTool className="w-3.5 h-3.5 text-pink-400" /> Typography Customization
            </h4>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Font Family</Label>
                <Select 
                  className="mt-1 text-xs" 
                  value={fontFamily} 
                  onChange={(e) => setFontFamily(e.target.value)}
                >
                  <option value="Montserrat, sans-serif">Montserrat (Modern)</option>
                  <option value="Impact, sans-serif">Impact (Viral Meme)</option>
                  <option value="Anton, sans-serif">Anton (Bold Display)</option>
                  <option value="Inter, sans-serif">Inter (Clean UI)</option>
                  <option value="system-ui, sans-serif">System UI (Native)</option>
                </Select>
              </div>

              <div>
                <Label className="text-xs">Font Weight</Label>
                <Select 
                  className="mt-1 text-xs" 
                  value={fontWeight} 
                  onChange={(e) => setFontWeight(e.target.value)}
                >
                  <option value="900">Black (900)</option>
                  <option value="800">Extra Bold (800)</option>
                  <option value="700">Bold (700)</option>
                  <option value="400">Regular (400)</option>
                </Select>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center text-xs text-slate-300">
                <Label className="text-xs font-semibold text-pink-200">حجم الخط (Font Size)</Label>
                <span className="font-mono text-[11px] text-pink-300 font-bold">{fontSize}px</span>
              </div>
              <input 
                type="range" 
                min={16} 
                max={84} 
                value={fontSize} 
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full mt-1.5 accent-pink-500 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between items-center text-xs text-slate-300">
                <Label className="text-xs font-semibold text-pink-200">موقع النص على الفيديو (Text Position)</Label>
                <span className="font-mono text-[11px] text-pink-300 font-bold">{textYPercent}%</span>
              </div>
              <div className="flex items-center gap-1.5 mt-1 mb-1.5">
                <Button 
                  type="button" 
                  size="sm" 
                  variant={textYPercent === 10 ? 'default' : 'outline'}
                  onClick={() => setTextYPercent(10)}
                  className={`text-[11px] h-7 px-2.5 font-medium ${textYPercent === 10 ? 'bg-pink-600 text-white border-pink-500' : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'}`}
                >
                  أعلى (Top)
                </Button>
                <Button 
                  type="button" 
                  size="sm" 
                  variant={textYPercent === 42 ? 'default' : 'outline'}
                  onClick={() => setTextYPercent(42)}
                  className={`text-[11px] h-7 px-2.5 font-medium ${textYPercent === 42 ? 'bg-pink-600 text-white border-pink-500' : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'}`}
                >
                  وسط (Center)
                </Button>
                <Button 
                  type="button" 
                  size="sm" 
                  variant={textYPercent === 72 ? 'default' : 'outline'}
                  onClick={() => setTextYPercent(72)}
                  className={`text-[11px] h-7 px-2.5 font-medium ${textYPercent === 72 ? 'bg-pink-600 text-white border-pink-500' : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'}`}
                >
                  أسفل (Bottom)
                </Button>
              </div>
              <input 
                type="range" 
                min={5} 
                max={82} 
                value={textYPercent} 
                onChange={(e) => setTextYPercent(Number(e.target.value))}
                className="w-full accent-pink-500 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <Label className="text-xs">Text Color</Label>
                <div className="flex items-center gap-2 mt-1">
                  <input 
                    type="color" 
                    value={textColor} 
                    onChange={(e) => setTextColor(e.target.value)}
                    className="w-7 h-7 rounded border border-slate-700 bg-transparent cursor-pointer p-0.5"
                  />
                  <span className="text-[11px] font-mono text-slate-400 uppercase">{textColor}</span>
                </div>
              </div>

              <div>
                <Label className="text-xs">Pill Background</Label>
                <div className="flex items-center gap-2 mt-1">
                  <input 
                    type="color" 
                    value={bgColor} 
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-7 h-7 rounded border border-slate-700 bg-transparent cursor-pointer p-0.5"
                  />
                  <span className="text-[11px] font-mono text-slate-400 uppercase">{bgColor}</span>
                </div>
              </div>
            </div>
          </div>

          <Button className="w-full bg-pink-600 hover:bg-pink-700 text-white font-medium" onClick={handleCreate} disabled={loading || isScraping}>
            {loading ? 'Generating Canvas...' : 'Generate Live Animated Template'}
          </Button>
        </Card>

        <Card className="p-6 col-span-2 bg-slate-900 border-slate-800 flex flex-col items-center justify-center min-h-[450px]">
          {created ? (
            <div className="flex flex-col items-center animate-in zoom-in-95 w-full space-y-6">
              <AnimatedCanvasPreview
                imageSrc={scrapedImage}
                hookText={hookText}
                format={format}
                fontFamily={fontFamily}
                fontSize={fontSize}
                fontWeight={fontWeight}
                textColor={textColor}
                bgColor={bgColor}
                textYPercent={textYPercent}
              />
              <div className="flex justify-center gap-4">
                <Button 
                  variant="outline" 
                  onClick={handleCopyScript} 
                  className="border-pink-500/40 text-pink-300 hover:bg-pink-950/40 text-xs"
                >
                  {copiedScript ? <Check className="w-4 h-4 mr-2 text-emerald-400" /> : <Copy className="w-4 h-4 mr-2" />}
                  {copiedScript ? 'Copied Script ✓' : 'Copy Video Script'}
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center text-slate-500 py-12">
              <Video className="w-12 h-12 mx-auto mb-4 opacity-30 text-pink-400" />
              <p className="text-sm">Configure product image and format on the left to render<br/> an interactive, animated HTML5 canvas template.</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function ReviewerSection({
  campaignData,
  initialArticle,
  onClearCampaign
}: {
  campaignData?: CampaignData | null;
  initialArticle?: string;
  onClearCampaign?: () => void;
}) {
  const { apiKeys, language, t, campaignBundle, saveCampaignArticle } = useApp();
  const [mode, setMode] = useState(initialArticle ? 'rewriter' : 'review');
  const [productUrl, setProductUrl] = useState(campaignData?.primaryKeyword || campaignBundle?.primaryKeyword || '');
  const [originalArticle, setOriginalArticle] = useState(initialArticle || '');
  const [targetUrl, setTargetUrl] = useState(() => campaignBundle?.landing?.targetUrl || '');
  const [targetKeywords, setTargetKeywords] = useState(() => {
    if (campaignData) {
      return [campaignData.primaryKeyword, ...(campaignData.supportingKeywords || [])].join(', ');
    }
    if (campaignBundle) {
      return [campaignBundle.primaryKeyword, ...(campaignBundle.supportingKeywords || [])].join(', ');
    }
    return '';
  });
  const [niche, setNiche] = useState(campaignData?.niche || campaignBundle?.niche || 'Technology & Gadgets');
  const [wordCount, setWordCount] = useState('Standard (~1200 - 1500 words)');
  const [lang, setLang] = useState(language || 'ar');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const parseMarkdownParts = (text: string, currentKeyword: string = '', currentNiche: string = '') => {
    if (!text) return [];
    let imageCounter = 1;
    return text.split(/(\[IMAGE_\d[^\]]*\])/g).map((p: string) => {
      if (p.includes('[IMAGE_')) {
        const match = p.match(/\[IMAGE_\d:?\s*(.*?)\]/);
        const hint = match && match[1] ? match[1] : '';
        const kwToUse = currentKeyword || productUrl || campaignData?.primaryKeyword || campaignBundle?.primaryKeyword || 'Product';
        const imgData = getRelevantImageUrl(kwToUse, currentNiche || niche, imageCounter, hint);
        imageCounter++;
        return { 
          type: 'image' as const, 
          content: imgData.url,
          alt: imgData.alt,
          category: imgData.category
        };
      }
      return { type: 'text' as const, content: p };
    }).filter((p: any) => p.content.trim().length > 0);
  };

  const [articleParts, setArticleParts] = useState<{type: 'text'|'image', content: string, alt?: string, category?: string}[]>(() => {
    if (initialArticle) {
      return parseMarkdownParts(initialArticle, campaignData?.primaryKeyword || 'Product', campaignData?.niche);
    }
    if (campaignBundle?.article) {
      if (campaignBundle.article.parts && campaignBundle.article.parts.length > 0) {
        return campaignBundle.article.parts;
      }
      if (campaignBundle.article.rawText) {
        return parseMarkdownParts(campaignBundle.article.rawText, campaignBundle.primaryKeyword, campaignBundle.niche);
      }
    }
    return [];
  });

  const lastInitialArticleRef = React.useRef(initialArticle);

  useEffect(() => {
    queueMicrotask(() => {
      if (initialArticle && initialArticle !== lastInitialArticleRef.current) {
        lastInitialArticleRef.current = initialArticle;
        setArticleParts(parseMarkdownParts(initialArticle, campaignData?.primaryKeyword || productUrl, campaignData?.niche || niche));
      } else if (!initialArticle && campaignBundle?.article && articleParts.length === 0) {
        if (campaignBundle.article.parts && campaignBundle.article.parts.length > 0) {
          setArticleParts(campaignBundle.article.parts);
        } else if (campaignBundle.article.rawText) {
          setArticleParts(parseMarkdownParts(campaignBundle.article.rawText, campaignBundle.primaryKeyword, campaignBundle.niche));
        }
      }
    });
  }, [campaignBundle, initialArticle, campaignData?.primaryKeyword, campaignData?.niche, productUrl, niche, articleParts.length]);

  const handleCopy = () => {
    const text = articleParts.map(p => p.content).join('\n\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const generateArticle = async () => {
    if (mode === 'review' && !productUrl) return;
    if (mode === 'rewriter' && !originalArticle) return;
    if (mode === 'forum' && (!productUrl || !targetUrl)) return;
    
    setLoading(true);
    setArticleParts([]);
    
    try {
      let prompt = '';
      const languageText = lang === 'ar' ? 'Arabic' : 'English';
      const affiliateLinkText = (targetUrl && targetUrl.trim()) ? targetUrl.trim() : 'https://example.com/affiliate-offer';
      const keywordsList = (targetKeywords && targetKeywords.trim()) ? targetKeywords.trim() : (productUrl || 'Product Review');
      
      if (mode === 'review') {
        let lengthRule = `Length expectation: ${wordCount}.`;
        
        prompt = `You are a professional human blogger writing a high-ranking, authentic first-person blog post in ${languageText} for the "${niche}" niche.
Subject/Product: ${productUrl}.
Target SEO Keywords to integrate: ${keywordsList}.
Target Affiliate Link / CTA URL: ${affiliateLinkText}.

STRICT WRITING DIRECTIVES:

1. FIRST-PERSON STORYTELLING PERSONA (HUMAN TOUCH):
   - Write the ENTIRE article from a personal "I/My" narrative ("In my experience", "When I tested this on my site...", "After 3 years of using it...", "When I first set this up...", "In my real-world testing...").
   - Sound like an authentic, experienced practitioner sharing hands-on insights and personal observations.

2. ABSOLUTE BAN ON AI DETECTOR CLICHÉS & ROBOTIC PHRASES:
   - STRICTLY FORBIDDEN from using robotic phrases and clichés:
     - "In conclusion", "To conclude", "In summary", "In this article"
     - "It is important to note", "It is worth mentioning", "It is crucial to understand"
     - "In today's digital landscape", "In today's fast-paced world"
     - "Without further ado", "Let's dive in", "Look no further", "Furthermore", "Delve", "Tapestry"
   - Vary sentence lengths dramatically (mix short punchy observations with slightly longer descriptive sentences to achieve a natural human reading rhythm).

3. CLEAN BLOG MARKDOWN FORMATTING:
   - Main Blog Title MUST start with # (H1) at the very top.
   - Main section headers MUST start with ## (H2).
   - Sub-sections MUST start with ### (H3).
   - Use bullet points (-) for key features, pros, and cons.
   - Include a Markdown Comparison Table (e.g. comparing this option against traditional alternatives).
   - Include callout boxes using blockquotes (e.g., '> 💡 **Personal Tip**: ...' or '> ⚠️ **Watch Out**: ...').
   - Insert EXACTLY two image placeholders formatted as "[IMAGE_1]" and "[IMAGE_2]" interspersed between major section paragraphs.

4. SEO KEYWORDS & DYNAMIC AFFILIATE LINK INTEGRATION:
   - Naturally integrate target keywords (${keywordsList}) into H1 title, H2 subheadings, and body paragraphs.
   - Embed the affiliate URL (${affiliateLinkText}) as Markdown hyperlinks [Anchor Text](${affiliateLinkText}) at least 3 times across early, middle, and final CTA sections.

${lengthRule}
`;
      } else if (mode === 'rewriter') {
        prompt = `You are a humanizing article editor. Rewrite the following text in ${languageText} for a "${niche}" audience into a high-ranking first-person blog post.
Target SEO Keywords: ${keywordsList}.
Target Affiliate Link: ${affiliateLinkText}.

Original Article:
${originalArticle}

CRITICAL REWRITING DIRECTIVES:
- Rewrite in a first-person "I/My" storytelling narrative ("In my experience", "When I tested this...", "After using this for months...").
- REMOVE ALL robotic AI clichés ("In conclusion", "In this article", "It is important to note", "In today's digital landscape", "Furthermore", "Delve").
- Format with clean Markdown: # for main title (H1), ## for sections (H2), ### for subsections (H3).
- Include bullet points, a Markdown comparison table, and callout boxes (> 💡 **Pro Tip**: ...).
- Embed target keywords naturally into H1, H2, and body paragraphs.
- Embed affiliate link (${affiliateLinkText}) using markdown hyperlinks [Anchor Text](${affiliateLinkText}) across early, middle, and end sections.
- Keep image placeholders like [IMAGE_1] and [IMAGE_2].`;
      } else if (mode === 'forum') {
        prompt = `Write a smart, helpful forum/Quora answer in ${languageText} for the "${niche}" niche.
        Topic/Question context: ${productUrl}
        My Target Article/Blog URL to promote: ${targetUrl}
        
        RULES FOR WRITING:
        - Write a highly valuable, direct answer that actually solves the user's problem.
        - Sound like a real community member (Reddit/Quora style). NO promotional or salesy language.
        - Provide practical steps or insights.
        - Smoothly and contextually insert my target URL (${targetUrl}) at the end, suggesting they read it for "full details", "step-by-step tutorial", or "to see pictures of my experience". Do not make it look like spam.`;
      }

      const res = await fetch('/api/generate', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ 
            prompt, 
            apiKey: apiKeys.geminiKey, 
            systemInstruction: lang === 'ar' 
              ? "You are an expert human copywriter and digital marketer writing authentic, high-converting Arabic." 
              : "You are an expert human copywriter and digital marketer writing authentic, high-converting English.",
            language: lang
         })
      });
      const data = await res.json();
      const text = data.text || '';
      
      const parts = parseMarkdownParts(text, productUrl || campaignData?.primaryKeyword, niche);
      setArticleParts(parts);

      const parsedSupportingKeywords = targetKeywords.split(',').map(s => s.trim()).filter(Boolean);
      saveCampaignArticle(
        { rawText: text, parts, mode, wordCount, targetUrl, productUrl },
        { primaryKeyword: productUrl || campaignData?.primaryKeyword || 'Active Product', niche, supportingKeywords: parsedSupportingKeywords }
      );
    } catch (e) {
      setArticleParts([{ type: 'text', content: 'Error generating article. Please make sure your Gemini API key is configured.' }]);
    }
    setLoading(false);
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{t('section.reviewer')}</h2>
          <p className="text-slate-400">Generate highly authentic, human-like first-person product reviews with automated image fetching.</p>
        </div>

        {campaignData && (
          <div className="flex items-center gap-2 bg-indigo-950/60 border border-indigo-500/40 px-3.5 py-1.5 rounded-xl shadow-sm">
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
            <span className="text-xs text-indigo-200">
              حملة نشطة: <strong>{campaignData.primaryKeyword}</strong> ({campaignData.supportingKeywords?.length ? campaignData.supportingKeywords.length + 1 : 1} كلمات)
            </span>
            {onClearCampaign && (
              <button 
                onClick={onClearCampaign}
                className="text-slate-400 hover:text-red-400 ml-1.5 text-xs p-0.5 rounded"
                title="إلغاء ربط الكلمات المفتاحية"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 col-span-1 space-y-4 h-fit">
          <h3 className="font-semibold border-b border-slate-800 pb-2">Inputs & Settings</h3>
          
          <div>
            <Label>Content Type / Mode</Label>
            <Select className="mt-1" value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="review">Full Human Review Article</option>
              <option value="rewriter">Article Rewriter & Humanizer</option>
              <option value="forum">Smart Forum & Quora Answer</option>
            </Select>
          </div>

          <div>
            <Label>Select Category / Niche</Label>
            <Select className="mt-1" value={niche} onChange={(e) => setNiche(e.target.value)}>
              <option value="Technology & Gadgets">Technology & Gadgets</option>
              <option value="Home & Kitchen">Home & Kitchen</option>
              <option value="Health & Fitness">Health & Fitness</option>
              <option value="Digital Tools & SaaS">Digital Tools & SaaS</option>
              <option value="Beauty & Personal Care">Beauty & Personal Care</option>
              <option value="Finance & Business">Finance & Business</option>
            </Select>
          </div>

          {(mode === 'review' || mode === 'rewriter') && (
            <div>
              <Label>Target Word Count</Label>
              <Select className="mt-1" value={wordCount} onChange={(e) => setWordCount(e.target.value)}>
                <option value="Short (~500 - 800 words)">Short (~500 - 800 words)</option>
                <option value="Standard (~1200 - 1500 words)">Standard (~1200 - 1500 words)</option>
                <option value="In-Depth Guide (~2500 - 3000+ words)">In-Depth Guide (~2500 - 3000+ words)</option>
              </Select>
            </div>
          )}
          
          {mode === 'review' && (
            <>
              <div>
                <Label>Product URL or Keyword / Name</Label>
                <Input 
                  placeholder="Paste link from Amazon, AliExpress, or Keyword..." 
                  className="mt-1" 
                  value={productUrl}
                  onChange={(e) => setProductUrl(e.target.value)}
                />
              </div>
              <div>
                <Label>Target SEO Keywords & LSI (Comma Separated)</Label>
                <Input 
                  placeholder="e.g. cloudways review, cloudways promo code, cloudways wordpress setup, cloudways migrate" 
                  className="mt-1 text-xs" 
                  value={targetKeywords}
                  onChange={(e) => setTargetKeywords(e.target.value)}
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Will be integrated naturally into H1, H2 headings, and body paragraphs.
                </p>
              </div>
              <div>
                <Label>Target Affiliate Link / CTA URL</Label>
                <Input 
                  placeholder="https://your-affiliate-link.com" 
                  className="mt-1 text-xs font-mono text-emerald-400" 
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Embedded as clickable links `[Anchor Text](URL)` across intro, middle, and final CTA.
                </p>
              </div>
            </>
          )}

          {mode === 'rewriter' && (
            <>
              <div>
                <Label>Target SEO Keywords (Optional)</Label>
                <Input 
                  placeholder="e.g. cloudways review, cloudways promo code" 
                  className="mt-1 text-xs" 
                  value={targetKeywords}
                  onChange={(e) => setTargetKeywords(e.target.value)}
                />
              </div>
              <div>
                <Label>Target Affiliate Link (Optional)</Label>
                <Input 
                  placeholder="https://your-affiliate-link.com" 
                  className="mt-1 text-xs font-mono text-emerald-400" 
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                />
              </div>
              <div>
                <Label>Original Article Text</Label>
                <Textarea 
                  placeholder="Paste the AI-generated or rough text here to humanize it into first-person narrative..." 
                  className="mt-1 h-32 text-sm font-mono"
                  value={originalArticle}
                  onChange={(e) => {
                    setOriginalArticle(e.target.value);
                    setArticleParts(parseMarkdownParts(e.target.value));
                  }}
                />
              </div>
            </>
          )}

          {mode === 'forum' && (
            <>
              <div>
                <Label>Topic or Question Context</Label>
                <Input 
                  placeholder="e.g. Best CRM for small business?" 
                  className="mt-1" 
                  value={productUrl}
                  onChange={(e) => setProductUrl(e.target.value)}
                />
              </div>
              <div>
                <Label>My Target Article URL (To promote)</Label>
                <Input 
                  placeholder="https://myblog.com/best-crms" 
                  className="mt-1" 
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                />
              </div>
            </>
          )}

          <div>
            <Label>Language</Label>
            <Select className="mt-1" value={lang} onChange={(e) => setLang(e.target.value as 'ar' | 'en')}>
              <option value="ar">العربية (Arabic)</option>
              <option value="en">English</option>
            </Select>
          </div>
          <Button className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 font-semibold" onClick={generateArticle} disabled={loading}>
            {loading ? 'Generating...' : (mode === 'review' ? 'Generate Human-Like Article' : mode === 'rewriter' ? 'Rewrite & Humanize' : 'Generate Smart Answer')}
          </Button>
        </Card>

        <Card className="p-6 col-span-1 lg:col-span-2 bg-slate-900 border-slate-800 min-h-[600px] flex flex-col">
          <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-800">
            <h3 className="font-semibold text-slate-100">Generated Content Preview</h3>
            {articleParts.length > 0 && (
              <Button variant="outline" size="sm" onClick={handleCopy} className="text-xs border-slate-700 hover:bg-slate-800 text-slate-300">
                {copied ? <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 mr-1.5" />}
                {copied ? "Copied!" : "Copy Output"}
              </Button>
            )}
          </div>
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {articleParts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 py-16">
                <PenTool className="w-12 h-12 mb-4 opacity-20" />
                <p className="text-sm">Waiting for inputs or article transfer...</p>
              </div>
            ) : (
              <div className="prose prose-invert prose-indigo max-w-none text-slate-300">
                {articleParts.map((part, idx) => {
                  if (part.type === 'image') {
                    return (
                      <div key={idx} className="my-6 rounded-2xl overflow-hidden shadow-2xl border border-slate-700/80 relative h-72 w-full group">
                        <Image src={part.content} alt={part.alt || 'Product Visual'} fill className="object-cover transition-transform duration-500 group-hover:scale-105" referrerPolicy="no-referrer" />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent pointer-events-none"></div>
                        <div className="absolute top-3 left-3 bg-indigo-950/90 border border-indigo-500/50 text-indigo-300 text-xs px-3 py-1 rounded-full font-semibold shadow-lg flex items-center gap-1.5 backdrop-blur-md">
                          <span>🎯 {part.category || 'Relevant Product Visual'}</span>
                        </div>
                        <div className="absolute bottom-3 left-3 right-3 text-xs text-slate-300 font-medium bg-slate-900/85 p-2.5 rounded-xl border border-slate-700/60 backdrop-blur-md truncate flex items-center justify-between">
                          <span className="truncate">📸 {part.alt || `Matched Keyword: "${productUrl || campaignData?.primaryKeyword || 'Focus Keyword'}"`}</span>
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30 shrink-0 font-mono">Context Match ✓</span>
                        </div>
                      </div>
                    );
                  }
                  return (
                    <ReactMarkdown 
                      key={idx} 
                      remarkPlugins={[remarkGfm]}
                      components={{
                        a: ({ node, href, children, ...props }) => (
                          <a
                            {...props}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-400 hover:text-blue-300 underline font-semibold transition-colors decoration-blue-400/80 hover:decoration-blue-300 inline-flex items-center gap-1.5 bg-blue-950/60 px-2.5 py-0.5 rounded-md border border-blue-500/40 hover:border-blue-400/80 shadow-md text-sm my-0.5"
                          >
                            <span>{children}</span>
                            <ExternalLink className="w-3.5 h-3.5 inline text-blue-400 shrink-0" />
                          </a>
                        ),
                        h1: ({ node, ...props }) => (
                          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 my-5 pb-3 border-b border-slate-800 tracking-tight" {...props} />
                        ),
                        h2: ({ node, ...props }) => (
                          <h2 className="text-xl sm:text-2xl font-bold text-indigo-300 mt-8 mb-3 flex items-center gap-2 border-l-4 border-indigo-500 pl-3 py-1 bg-slate-900/60 rounded-r border-y border-r border-indigo-500/20" {...props} />
                        ),
                        h3: ({ node, ...props }) => (
                          <h3 className="text-lg font-semibold text-slate-200 mt-6 mb-2 text-indigo-200" {...props} />
                        ),
                        p: ({ node, ...props }) => (
                          <p className="my-3 text-slate-300 leading-relaxed font-normal" {...props} />
                        ),
                        ul: ({ node, ...props }) => (
                          <ul className="list-disc list-inside space-y-2 my-4 text-slate-300 pl-2" {...props} />
                        ),
                        ol: ({ node, ...props }) => (
                          <ol className="list-decimal list-inside space-y-2 my-4 text-slate-300 pl-2" {...props} />
                        ),
                        li: ({ node, ...props }) => (
                          <li className="text-slate-300 leading-relaxed" {...props} />
                        ),
                        blockquote: ({ node, ...props }) => (
                          <blockquote className="border-l-4 border-blue-500 bg-blue-950/30 text-blue-100 p-4 my-5 rounded-r-xl italic shadow-inner border-y border-r border-blue-500/30" {...props} />
                        ),
                        table: ({ node, ...props }) => (
                          <div className="overflow-x-auto my-6 rounded-xl border border-slate-700/80 shadow-xl">
                            <table className="w-full text-left text-sm text-slate-200 border-collapse" {...props} />
                          </div>
                        ),
                        th: ({ node, ...props }) => (
                          <th className="bg-slate-800/90 text-slate-100 font-bold px-4 py-3 border-b border-slate-700 uppercase tracking-wider text-xs" {...props} />
                        ),
                        td: ({ node, ...props }) => (
                          <td className="px-4 py-3 border-b border-slate-800/80 bg-slate-900/60" {...props} />
                        )
                      }}
                    >
                      {part.content}
                    </ReactMarkdown>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

function SEOAuditSection() {
  const { apiKeys, language, t } = useApp();
  const [content, setContent] = useState('');
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [fixing, setFixing] = useState(false);
  const [auditResult, setAuditResult] = useState<any>(null);

  const runAudit = async (textToAudit?: string | React.MouseEvent) => {
    const text = typeof textToAudit === 'string' ? textToAudit : content;
    if (!text) return;
    setLoading(true);
    
    const words = text.trim().split(/\s+/).filter(w => w.length > 0);
    const wordCount = words.length;
    
    let density = 0;
    if (keyword && wordCount > 0) {
      const kwRegex = new RegExp(keyword, 'gi');
      const matches = text.match(kwRegex);
      const matchCount = matches ? matches.length : 0;
      density = Number(((matchCount / wordCount) * 100).toFixed(2));
    }
    
    try {
      const prompt = `Analyze the following content for SEO.
      Target Keyword: "${keyword || 'None provided'}"
      Word Count: ${wordCount}
      Calculated Keyword Density: ${density}%
      
      Provide a JSON response with the following keys:
      - "seoScore": number (0 to 100)
      - "readingLevel": string (e.g. "8th Grade", "College")
      - "readabilityScore": string (e.g. "65/100 (Standard)")
      - "checklist": {
          "keywordInTitle": boolean,
          "keywordInFirst100": boolean,
          "optimalDensity": boolean,
          "hasSubheadings": boolean,
          "hasVisualsAndTables": boolean,
          "aiDetectorSafe": boolean
      }
      - "suggestions": string[] (Array of actionable suggestions to improve SEO rankings and readability. At least 3 points.)
      
      Content:
      ${text.substring(0, 4000)}
      `;

      const res = await fetch('/api/generate', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ 
            prompt, 
            apiKey: apiKeys.geminiKey, 
            systemInstruction: "You are an expert SEO auditor. Return ONLY a raw JSON object, no markdown code blocks, no backticks.",
            language
         })
      });
      const data = await res.json();
      
      let parsed;
      try {
        let textToParse = data.text.trim();
        if (textToParse.startsWith('\`\`\`json')) {
            textToParse = textToParse.substring(7);
            if (textToParse.endsWith('\`\`\`')) {
                textToParse = textToParse.substring(0, textToParse.length - 3);
            }
        }
        parsed = JSON.parse(textToParse);
      } catch(parseErr) {
        throw new Error("Failed to parse JSON response");
      }
      
      setAuditResult({
        wordCount,
        density,
        ...parsed
      });
    } catch (e) {
      console.error(e);
      setAuditResult({
        error: "Failed to parse audit results. Check your Gemini API key or try again."
      });
    }
    setLoading(false);
  }

  const autoFixSEO = async () => {
    if (!content || !auditResult) return;
    setFixing(true);
    try {
      const prompt = `Rewrite the following article to improve its SEO score to 100/100.
      Target Keyword: "${keyword}"
      Current Suggestions to fix: ${auditResult.suggestions?.join(', ')}
      
      Ensure you:
      - Include the keyword in the title/H1 and first 100 words.
      - Add H2/H3 subheadings if missing.
      - Make the sentence length bursty (AI safe).
      - Maintain Markdown formatting and placeholders.
      
      Content:
      ${content}
      `;

      const res = await fetch('/api/generate', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ 
            prompt, 
            apiKey: apiKeys.geminiKey, 
            systemInstruction: language === 'ar'
              ? "You are an expert SEO copywriter writing in authentic Arabic. Return ONLY the optimized article in Markdown."
              : "You are an expert SEO copywriter writing in English. Return ONLY the optimized article in Markdown.",
            language
         })
      });
      const data = await res.json();
      const newContent = data.text || '';
      if (newContent) {
        let cleanContent = newContent;
        if (cleanContent.startsWith('\`\`\`markdown')) cleanContent = cleanContent.substring(11);
        else if (cleanContent.startsWith('\`\`\`')) cleanContent = cleanContent.substring(3);
        if (cleanContent.endsWith('\`\`\`')) cleanContent = cleanContent.substring(0, cleanContent.length - 3);
        
        setContent(cleanContent.trim());
        await runAudit(cleanContent.trim());
      }
    } catch (e) {
      console.error("Failed to auto fix", e);
    }
    setFixing(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{t('section.seoaudit')}</h2>
        <p className="text-slate-400">Analyze content for keyword density, reading level, and SEO rankings improvements.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 flex flex-col h-full space-y-4">
          <h3 className="font-semibold border-b border-slate-800 pb-2">Content to Audit</h3>
          
          <div>
            <Label>Target Keyword (Optional)</Label>
            <Input 
              placeholder="e.g. best running shoes" 
              className="mt-1" 
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>

          <div className="flex-1 flex flex-col min-h-[300px]">
            <Label className="mb-1">Article / Page Content</Label>
            <Textarea 
              placeholder="Paste your generated article or blog post here to analyze..." 
              className="flex-1 resize-none mt-1"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          <Button className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700" onClick={runAudit} disabled={loading || !content}>
            {loading ? 'Running Audit...' : 'Run Full SEO Audit'}
          </Button>
        </Card>

        <Card className="p-6 bg-slate-900 border-slate-800 min-h-[500px]">
          <h3 className="font-semibold border-b border-slate-800 pb-2 mb-4">Audit Results</h3>
          
          {!auditResult && !loading && (
             <div className="h-full flex flex-col items-center justify-center text-slate-500 mt-20">
                <Activity className="w-12 h-12 mb-4 opacity-20" />
                <p>Paste content and click Run Audit</p>
             </div>
          )}

          {loading && (
             <div className="h-full flex flex-col items-center justify-center text-indigo-400 mt-20 space-y-4">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                <p>Analyzing metrics...</p>
             </div>
          )}

          {auditResult && !loading && auditResult.error && (
            <div className="text-red-400 p-4 bg-red-400/10 rounded-lg">
              {auditResult.error}
            </div>
          )}

          {auditResult && !loading && !auditResult.error && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="flex items-center justify-between p-4 bg-slate-800 rounded-xl border border-slate-700">
                <div>
                  <h4 className="text-lg font-bold text-white mb-1">SEO Score</h4>
                  <p className="text-sm text-slate-400">Overall content readiness</p>
                </div>
                <div className={`text-4xl font-black ${auditResult.seoScore >= 80 ? 'text-emerald-500' : auditResult.seoScore >= 50 ? 'text-amber-500' : 'text-red-500'}`}>
                  {auditResult.seoScore}/100
                </div>
              </div>

              {auditResult.seoScore < 80 && (
                <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white" onClick={autoFixSEO} disabled={fixing}>
                  {fixing ? 'Fixing SEO Gaps...' : 'Auto-Fix SEO Gaps 🪄'}
                </Button>
              )}

              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                 <h4 className="font-semibold text-slate-200 mb-3">SEO Checklist</h4>
                 <ul className="space-y-2 text-sm text-slate-300">
                    <li className="flex justify-between items-center py-1 border-b border-slate-700/50">
                       <span>Focus Keyword in Title & H1</span>
                       <span>{auditResult.checklist?.keywordInTitle ? '✅' : '❌'}</span>
                    </li>
                    <li className="flex justify-between items-center py-1 border-b border-slate-700/50">
                       <span>Focus Keyword in First 100 Words</span>
                       <span>{auditResult.checklist?.keywordInFirst100 ? '✅' : '❌'}</span>
                    </li>
                    <li className="flex justify-between items-center py-1 border-b border-slate-700/50">
                       <span>Optimal Keyword Density (1-2.5%)</span>
                       <span>{auditResult.checklist?.optimalDensity ? '✅' : '❌'}</span>
                    </li>
                    <li className="flex justify-between items-center py-1 border-b border-slate-700/50">
                       <span>Subheadings (H2/H3) Distribution</span>
                       <span>{auditResult.checklist?.hasSubheadings ? '✅' : '❌'}</span>
                    </li>
                    <li className="flex justify-between items-center py-1 border-b border-slate-700/50">
                       <span>Comparison Table & Visual Assets Included</span>
                       <span>{auditResult.checklist?.hasVisualsAndTables ? '✅' : '❌'}</span>
                    </li>
                    <li className="flex justify-between items-center py-1">
                       <span>AI Detector Safe (Sentence Length Burstiness)</span>
                       <span>{auditResult.checklist?.aiDetectorSafe ? '✅' : '❌'}</span>
                    </li>
                 </ul>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-800 rounded-xl border border-slate-700">
                  <div className="text-xs text-slate-400 mb-1">Word Count</div>
                  <div className="text-2xl font-bold text-white">{auditResult.wordCount}</div>
                </div>
                <div className="p-4 bg-slate-800 rounded-xl border border-slate-700">
                  <div className="text-xs text-slate-400 mb-1">Keyword Density</div>
                  <div className={`text-2xl font-bold ${auditResult.density > 2.5 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {auditResult.density}%
                  </div>
                </div>
                <div className="p-4 bg-slate-800 rounded-xl border border-slate-700">
                  <div className="text-xs text-slate-400 mb-1">Reading Level</div>
                  <div className="text-lg font-bold text-white">{auditResult.readingLevel}</div>
                </div>
                <div className="p-4 bg-slate-800 rounded-xl border border-slate-700">
                  <div className="text-xs text-slate-400 mb-1">Readability Score</div>
                  <div className="text-lg font-bold text-indigo-400">{auditResult.readabilityScore}</div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-emerald-400 mb-3 flex items-center">
                  <Check className="w-4 h-4 mr-2" /> Actionable Suggestions
                </h4>
                <ul className="space-y-3">
                  {auditResult.suggestions?.map((suggestion: string, idx: number) => (
                    <li key={idx} className="flex items-start text-sm text-slate-300 bg-slate-800/50 p-3 rounded-lg border border-slate-700/50">
                      <div className="mr-3 mt-0.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"></div>
                      <span className="leading-relaxed">{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function LandingPageBuilderSection({
  campaignData,
  onClearCampaign
}: {
  campaignData?: CampaignData | null;
  onClearCampaign?: () => void;
}) {
  const { apiKeys, language, t, campaignBundle, saveCampaignLanding } = useApp();
  const isArabic = language === 'ar';

  // Basic States
  const [productName, setProductName] = useState(
    campaignData?.primaryKeyword || campaignBundle?.primaryKeyword || (isArabic ? 'سماعات لاسلكية عازلة للضوضاء' : 'Pro Wireless Noise-Cancelling Earbuds')
  );
  const [targetUrl, setTargetUrl] = useState(campaignBundle?.landing?.targetUrl || 'https://amazon.com/dp/B09XYZ?tag=affiliate-20');
  const [template, setTemplate] = useState(campaignBundle?.landing?.template || 'review');

  // Scraper State
  const [productScrapeUrl, setProductScrapeUrl] = useState('');
  const [isScrapingProduct, setIsScrapingProduct] = useState(false);
  const [scrapeMsg, setScrapeMsg] = useState('');

  // Landing Page Copy States
  const [headline, setHeadline] = useState(() => {
    if (campaignBundle?.landing?.headline) return campaignBundle.landing.headline;
    if (campaignData) return isArabic ? `دليل 2026 الشامل والموثق لـ ${campaignData.primaryKeyword}` : `The Ultimate 2026 Guide to ${campaignData.primaryKeyword}`;
    return isArabic ? 'تمتع بصوت استوديو نقي وفائق دون دفع مئات الدولارات' : 'Experience Studio-Quality Sound Without Paying $300+';
  });
  const [subheadline, setSubheadline] = useState(() => {
    if (campaignBundle?.landing?.subheadline) return campaignBundle.landing.subheadline;
    if (campaignData) return isArabic ? `المراجعة الصادقة ونتائج الفحص الواقعي ولماذا يتهافت المشترون على ${campaignData.primaryKeyword}.` : `Honest breakdown, real test results, and why ${campaignData.primaryKeyword} is going viral right now.`;
    return isArabic ? 'تفاصيل عمر البطارية وعزل الضوضاء الحقيقي ولماذا اختاره أكثر من 14,000 مشترٍ.' : 'The honest breakdown of battery life, noise cancellation, and why 14,000+ buyers switched.';
  });
  const [discountText, setDiscountText] = useState(() => campaignBundle?.landing?.discountText || (isArabic ? '🔥 خصم حصري ومحدود 40% سارٍ الآن لفترة قصيرة' : 'Exclusive 40% Off Limited Time Discount Applied'));
  const [bullet1, setBullet1] = useState(() => campaignBundle?.landing?.bullet1 || (isArabic ? 'تقنية عزل الضوضاء النشط المتطورة مع 3 أوضاع استماع محيطية' : 'Industry-leading Active Noise Cancellation (ANC) with 3 ambient modes'));
  const [bullet2, setBullet2] = useState(() => campaignBundle?.landing?.bullet2 || (isArabic ? 'بطارية تدوم حتى 42 ساعة مع شحن سريع عبر منفذ USB-C' : '42-Hour Total Battery Life with USB-C Fast Charging'));
  const [bullet3, setBullet3] = useState(() => campaignBundle?.landing?.bullet3 || (isArabic ? 'مقاومة الماء بتصنيف IPX7 مثالية للرياضة والأنشطة اليومية' : 'IPX7 Waterproof rating perfect for workouts & rainy commutes'));
  const [testimonial, setTestimonial] = useState(() => campaignBundle?.landing?.testimonial || (isArabic ? '"قارنت هذه السماعات ببدائل شهيرة تفوقها سعراً بثلاثة أضعاف، وكانت النتيجة مبهرة من حيث الأداء والعزل."' : '"I compared these side-by-side with leading premium alternatives, and the performance and value blew me away."'));
  const [author, setAuthor] = useState(() => campaignBundle?.landing?.author || (isArabic ? 'أحمد م. — مراجع تقني موثق ⭐️⭐️⭐️⭐️⭐️' : 'Mark R. — Verified Tech Reviewer'));
  const [ctaText, setCtaText] = useState(() => campaignBundle?.landing?.ctaText || (isArabic ? 'احصل على الخصم الحصري من المتجر الرسمي الآن ←' : 'Claim Exclusive Discount on Official Store →'));

  // CRO Feature States
  const [countdownMode, setCountdownMode] = useState<'15m' | '1h' | '24h' | 'disabled'>('15m');
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [enableSocialProof, setEnableSocialProof] = useState(true);
  const [activeSocialIndex, setActiveSocialIndex] = useState(0);
  const [enableTrustBadges, setEnableTrustBadges] = useState(true);
  const [enableComparison, setEnableComparison] = useState(true);
  const [enableFAQ, setEnableFAQ] = useState(true);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Comparison Rows State
  const [comparisonItems, setComparisonItems] = useState([
    {
      feature: isArabic ? 'تقنية العزل والافتراضية' : 'Noise Cancellation (ANC)',
      us: isArabic ? 'عزل هجين 45dB بـ 3 أوضاع' : '45dB Hybrid ANC (3 Modes)',
      others: isArabic ? 'عزل خامل عادي' : 'Basic Passive Isolation'
    },
    {
      feature: isArabic ? 'إجمالي عمر البطارية' : 'Total Battery Life',
      us: isArabic ? '42 ساعة + شحن سريع' : '42 Hours + Fast Charging',
      others: isArabic ? '12-18 ساعة كحد أقصى' : '12-18 Hours Max'
    },
    {
      feature: isArabic ? 'مقاومة الماء والتعرق' : 'Waterproof Rating',
      us: isArabic ? 'IPX7 معتمدة للرياضة' : 'IPX7 Certified Waterproof',
      others: isArabic ? 'IPX4 رذاذ خفيف فقط' : 'IPX4 Splash Only'
    },
    {
      feature: isArabic ? 'السعر والمقيمة مقابل السعر' : 'Price & Direct Value',
      us: isArabic ? 'سعر المصنع المباشر ($49)' : 'Factory Direct ($49)',
      others: isArabic ? 'هامش العلامة التجارية ($199+)' : 'Brand Markup ($199+)'
    }
  ]);

  // FAQ Items State
  const [faqs, setFaqs] = useState([
    {
      q: isArabic ? 'كم يستغرق الشحن والتوصيل؟' : 'How long does shipping take?',
      a: isArabic ? 'يتم تجهيز الطلب فوراً ويستغرق التوصيل السريع من 2 إلى 4 أيام عمل مع إمكانية التتبع المباشر.' : 'Orders are processed instantly and delivered via Express Shipping within 2-4 business days with full live tracking.'
    },
    {
      q: isArabic ? 'ما هي سياسة الاسترجاع والضمان؟' : 'What is your refund and warranty policy?',
      a: isArabic ? 'نوفر ضمان استرجاع كامل الأموال خلال 30 يوماً بدون أي تعقيدات، بالإضافة إلى ضمان تصنيعي لمدة عام كامل.' : 'We offer a 100% risk-free 30-day money-back guarantee and a 1-year full replacement manufacturer warranty.'
    },
    {
      q: isArabic ? 'كيف أحصل على الخصم الحصري 40%؟' : 'How do I claim the exclusive 40% discount?',
      a: isArabic ? 'الخصم مفعّل تلقائياً عند الضغط على زر الشراء في هذه الصفحة والانتقال للمتجر الرسمي مباشرة.' : 'The 40% discount is automatically applied when you click through the official store link on this page.'
    },
    {
      q: isArabic ? 'هل المنتج أصلي ومطابق للمواصفات؟' : 'Is this 100% genuine original quality?',
      a: isArabic ? 'نعم، جميع المنتجات أصلية 100% ومفحوصة جودةً وتأتي مع كفالة التوثيق الرسمية.' : 'Yes, all products are 100% authentic, quality inspected, and backed by full official warranty.'
    }
  ]);

  // Social Proof Mock Data
  const socialProofBuyers = useMemo(() => [
    { name: isArabic ? 'سارة م. من الرياض' : 'Sarah M. from New York', action: isArabic ? 'اشترت المنتج بنجاح' : 'purchased 1x Pro Earbuds', time: isArabic ? 'قبل دقيقتين' : '2 mins ago' },
    { name: isArabic ? 'خالد العتيبي من دبي' : 'David K. from London', action: isArabic ? 'استفاد من خصم 40%' : 'claimed 40% discount', time: isArabic ? 'قبل 4 دقائق' : '4 mins ago' },
    { name: isArabic ? 'فاطمة هـ. من الكويت' : 'Elena R. from Toronto', action: isArabic ? 'أضافت تقييماً 5 نجوم' : 'left a 5-star review', time: isArabic ? 'قبل 6 دقائق' : '6 mins ago' },
    { name: isArabic ? 'عمر القحطاني من جدة' : 'Omar A. from Dubai', action: isArabic ? 'طلب 2x مع الشحن السريع' : 'ordered 2x with Express Delivery', time: isArabic ? 'قبل 9 دقائق' : '9 mins ago' }
  ], [isArabic]);

  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Sync Countdown timer
  useEffect(() => {
    if (countdownMode === 'disabled') return;
    const initialSecs = countdownMode === '15m' ? 15 * 60 : countdownMode === '1h' ? 60 * 60 : 24 * 60 * 60;
    setSecondsLeft(initialSecs);

    const timer = setInterval(() => {
      setSecondsLeft(prev => (prev > 0 ? prev - 1 : initialSecs));
    }, 1000);

    return () => clearInterval(timer);
  }, [countdownMode]);

  // Format Countdown Timer String
  const formattedCountdown = useMemo(() => {
    const hrs = Math.floor(secondsLeft / 3600);
    const mins = Math.floor((secondsLeft % 3600) / 60);
    const secs = secondsLeft % 60;
    const pad = (n: number) => n.toString().padStart(2, '0');
    if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    return `${pad(mins)}:${pad(secs)}`;
  }, [secondsLeft]);

  // Sync Social Proof Rotation
  useEffect(() => {
    if (!enableSocialProof) return;
    const interval = setInterval(() => {
      setActiveSocialIndex(prev => (prev + 1) % socialProofBuyers.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [enableSocialProof, socialProofBuyers.length]);

  const lastLandingTimestampRef = React.useRef<number | undefined>(campaignBundle?.landing?.timestamp);

  useEffect(() => {
    const landing = campaignBundle?.landing;
    if (landing && landing.timestamp !== lastLandingTimestampRef.current) {
      lastLandingTimestampRef.current = landing.timestamp;
      queueMicrotask(() => {
        if (landing.headline) setHeadline(landing.headline);
        if (landing.subheadline) setSubheadline(landing.subheadline);
        if (landing.discountText) setDiscountText(landing.discountText);
        if (landing.bullet1) setBullet1(landing.bullet1);
        if (landing.bullet2) setBullet2(landing.bullet2);
        if (landing.bullet3) setBullet3(landing.bullet3);
        if (landing.testimonial) setTestimonial(landing.testimonial);
        if (landing.author) setAuthor(landing.author);
        if (landing.ctaText) setCtaText(landing.ctaText);
      });
    }
  }, [campaignBundle?.landing]);

  // Handle URL Scraping + Auto-Filling
  const handleScrapeAndFill = async () => {
    const urlToScrape = productScrapeUrl.trim();
    if (!urlToScrape) return;
    setIsScrapingProduct(true);
    setScrapeMsg('');

    try {
      const res = await fetch('/api/scrape-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlToScrape, keys: apiKeys })
      });
      const data = await res.json();

      if (res.ok && data.title) {
        setProductName(data.title);
        if (urlToScrape) setTargetUrl(urlToScrape);

        // Immediate direct binding of authentic product details
        if (data.price || data.discount) {
          const disc = data.discount || 'Special Offer';
          const pr = data.price ? ` — ${data.price}` : '';
          setDiscountText(`🔥 ${disc}${pr}`);
        }

        if (Array.isArray(data.specs) && data.specs.length > 0) {
          if (data.specs[0]) setBullet1(data.specs[0]);
          if (data.specs[1]) setBullet2(data.specs[1]);
          if (data.specs[2]) setBullet3(data.specs[2]);
        }

        if (Array.isArray(data.reviews) && data.reviews.length > 0) {
          const r0 = data.reviews[0];
          if (typeof r0 === 'string') {
            setTestimonial(`"${r0}"`);
            setAuthor(isArabic ? 'مشترٍ موثق ⭐️⭐️⭐️⭐️⭐️' : 'Verified Buyer ⭐️⭐️⭐️⭐️⭐️');
          } else if (r0 && r0.quote) {
            setTestimonial(`"${r0.quote}"`);
            if (r0.author) setAuthor(`${r0.author} — ⭐️⭐️⭐️⭐️⭐️`);
          }
        }

        setScrapeMsg(isArabic ? `✓ تم كشط بيانات ${data.vendorStore || 'المنتج'} الحقيقية بنجاح!` : `✓ Successfully extracted real data from ${data.vendorStore || 'store'}!`);

        // Build rich authentic context string for CRO copy generation
        let authenticContext = `EXACT PRODUCT TITLE: ${data.title}\n`;
        if (data.price) authenticContext += `SALE PRICE: ${data.price}\n`;
        if (data.originalPrice) authenticContext += `ORIGINAL PRICE: ${data.originalPrice}\n`;
        if (data.discount) authenticContext += `ACTIVE DISCOUNT: ${data.discount}\n`;
        if (data.brand) authenticContext += `BRAND / STORE: ${data.brand}\n`;
        if (data.description) authenticContext += `REAL PRODUCT SUMMARY: ${data.description}\n`;
        if (data.specs && data.specs.length > 0) {
          authenticContext += `AUTHENTIC SPECIFICATIONS:\n- ${data.specs.join('\n- ')}\n`;
        }
        if (data.reviews && data.reviews.length > 0) {
          authenticContext += `REAL REVIEWS:\n- ${data.reviews.map((r: any) => typeof r === 'string' ? r : `${r.author}: "${r.quote}"`).join('\n- ')}\n`;
        }

        await generateWithAI(authenticContext, data);
      } else {
        setScrapeMsg(isArabic ? 'تعذر كشط الصفحة مباشرة، سيتم التوليد بناءً على الاسم' : 'Direct scrape limited; generating from product name');
        await generateWithAI();
      }
    } catch (e) {
      console.warn("Scrape error:", e);
      setScrapeMsg(isArabic ? 'حدث خطأ أثناء كشط الرابط' : 'Could not scrape product URL');
      await generateWithAI();
    } finally {
      setIsScrapingProduct(false);
    }
  };

  const generateWithAI = async (customContext?: string, directData?: any) => {
    const pName = productName || 'Product';
    setIsGenerating(true);
    try {
      const prompt = isArabic ? `أنت خبير استراتيجي في تحسين معدل التحويل (CRO) وكتابة صفحات الهبوط بناءً على البيانات الحقيقية للمنتج.
المنتج المستهدف: "${pName}".
بيانات المنتج الحقيقية المكشوطة من المتجر:
${customContext || 'لا يوجد سياق إضافي'}
نوع القالب: ${template}

قواعد إلزامية حارمة:
1. صمم العنوان الرئيسي والعنوان الفرعي ليعكسا بوضوح الخصم الحقيقي والقيمة الفعلية للمنتج بناءً على البيانات المذكورة أعلاه.
2. تجنب تماماً أي نصوص وظيفية وهمية أو كليشيهات الذكاء الاصطناعي العامة.
3. التزم بالخصيصات والمميزات الحقيقية للمنتج.

أرجع النتيجة بتنسيق JSON صالح فقط بدون أي علامات markdown أو كتل برمجية:
{
  "headline": "عنوان رئيسي جذاب يعكس الفائدة الحقيقية والخصم المباشر للمنتج",
  "subheadline": "عنوان فرعي مقنع يوضح القيمة الاستثنائية ويحل مشكلة العميل الأساسية",
  "discountText": "نص شريط الخصم والعرض الحقيقي",
  "bullet1": "الميزة والمواصفة الفنية العملية الأولى الحقيقية",
  "bullet2": "الميزة والمواصفة الفنية العملية الثانية الحقيقية",
  "bullet3": "الميزة والمواصفة الفنية العملية الثالثة الحقيقية",
  "testimonial": "شهادة واقتباس عميل حقيقي أو واقعي جداً يبرز جودة المنتج",
  "author": "اسم العميل وتوثيق الشراء",
  "ctaText": "نص زر اتخاذ الإجراء المحفز والمباشر للشراء"
}` : `You are an elite CRO copywriter generating landing page copy based on REAL SCRAPED PRODUCT DATA.
Target Product: "${pName}".
Scraped Authentic Product Metadata:
${customContext || 'None provided'}
Template Style: ${template}

STRICT REQUIREMENTS:
1. Base all headlines, subheadlines, bullet points, and value propositions EXCLUSIVELY on the authentic product specifications and real discount provided above.
2. DO NOT use generic fake templates or cliché AI phrases (like "Stop Burning Ad Spend" or "Supercharge Your Sales").
3. Ensure exact alignment between product specs, real user savings, and the CTA.

Return ONLY a valid JSON object with the following keys (no markdown code blocks, no backticks):
{
  "headline": "Ultra high-converting hook headline highlighting real product value & discount",
  "subheadline": "Persuasive sub-headline building curiosity and addressing real product benefits",
  "discountText": "Urgency/Discount banner text reflecting actual sale offer",
  "bullet1": "Key authentic benefit/spec 1",
  "bullet2": "Key authentic benefit/spec 2",
  "bullet3": "Key authentic benefit/spec 3",
  "testimonial": "Realistic social proof buyer quote based on product features",
  "author": "Name and verified buyer credentials",
  "ctaText": "Urgent, benefit-driven CTA button text"
}`;

      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          apiKey: apiKeys.geminiKey,
          systemInstruction: isArabic 
            ? "You are an elite CRO copywriter writing authentic Arabic based on real product facts. Return ONLY clean JSON."
            : "You are an elite CRO copywriter writing native English based on real product facts. Return ONLY clean JSON.",
          language
        })
      });
      const data = await res.json();
      let textToParse = (data.text || '').trim();
      if (textToParse.startsWith('```json')) {
        textToParse = textToParse.substring(7);
        if (textToParse.endsWith('```')) {
          textToParse = textToParse.substring(0, textToParse.length - 3);
        }
      }
      const parsed = JSON.parse(textToParse.trim());
      if (parsed.headline) setHeadline(parsed.headline);
      if (parsed.subheadline) setSubheadline(parsed.subheadline);
      if (parsed.discountText) setDiscountText(parsed.discountText);
      else if (directData?.discount || directData?.price) {
        setDiscountText(`🔥 ${directData.discount || 'Special Offer'} — ${directData.price || ''}`);
      }
      if (parsed.bullet1) setBullet1(parsed.bullet1);
      else if (directData?.specs?.[0]) setBullet1(directData.specs[0]);

      if (parsed.bullet2) setBullet2(parsed.bullet2);
      else if (directData?.specs?.[1]) setBullet2(directData.specs[1]);

      if (parsed.bullet3) setBullet3(parsed.bullet3);
      else if (directData?.specs?.[2]) setBullet3(directData.specs[2]);

      if (parsed.testimonial) setTestimonial(parsed.testimonial);
      if (parsed.author) setAuthor(parsed.author);
      if (parsed.ctaText) setCtaText(parsed.ctaText);

      saveCampaignLanding(
        {
          productName,
          headline: parsed.headline || headline,
          subheadline: parsed.subheadline || subheadline,
          discountText: parsed.discountText || discountText,
          bullet1: parsed.bullet1 || bullet1,
          bullet2: parsed.bullet2 || bullet2,
          bullet3: parsed.bullet3 || bullet3,
          testimonial: parsed.testimonial || testimonial,
          author: parsed.author || author,
          ctaText: parsed.ctaText || ctaText,
          targetUrl,
          template
        },
        {
          primaryKeyword: productName || campaignData?.primaryKeyword || 'Active Product',
          niche: campaignData?.niche,
          supportingKeywords: campaignData?.supportingKeywords
        }
      );
    } catch (e) {
      console.error("AI Generation error", e);
    }
    setIsGenerating(false);
  };

  const fullHtmlCode = `<!DOCTYPE html>
<html lang="${isArabic ? 'ar' : 'en'}" dir="${isArabic ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${headline}</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen flex flex-col items-center justify-center p-4">
  <div class="max-w-2xl w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-10 shadow-2xl space-y-6 relative overflow-hidden">
    
    ${countdownMode !== 'disabled' ? `
    <!-- Scarcity Countdown Banner -->
    <div class="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 flex items-center justify-between text-xs font-semibold text-amber-400">
      <div class="flex items-center gap-2">
        <span class="animate-pulse">🔥</span>
        <span>${discountText}</span>
      </div>
      <div class="bg-amber-500/20 px-2.5 py-1 rounded-lg font-mono text-white flex items-center gap-1">
        <span>⏱️</span>
        <span id="countdown">${formattedCountdown}</span>
      </div>
    </div>` : ''}

    <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
      ${headline}
    </h1>
    
    <p class="text-slate-400 text-sm sm:text-base leading-relaxed">
      ${subheadline}
    </p>

    <!-- Bullets -->
    <div class="space-y-3 bg-slate-800/60 p-5 rounded-xl border border-slate-700/60">
      <div class="flex items-start gap-3 text-sm text-slate-200">
        <span class="text-emerald-400 font-bold">✓</span>
        <span>${bullet1}</span>
      </div>
      <div class="flex items-start gap-3 text-sm text-slate-200">
        <span class="text-emerald-400 font-bold">✓</span>
        <span>${bullet2}</span>
      </div>
      <div class="flex items-start gap-3 text-sm text-slate-200">
        <span class="text-emerald-400 font-bold">✓</span>
        <span>${bullet3}</span>
      </div>
    </div>

    ${enableComparison ? `
    <!-- Comparison Matrix -->
    <div class="space-y-3 pt-2">
      <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400">${isArabic ? 'مقارنة القيمة مقابل البدائل' : 'Product vs. Alternatives'}</h3>
      <div class="overflow-x-auto rounded-xl border border-slate-800">
        <table class="w-full text-xs text-left">
          <thead class="bg-slate-800/80 text-slate-300">
            <tr>
              <th class="p-2.5">${isArabic ? 'الميزة' : 'Feature'}</th>
              <th class="p-2.5 text-emerald-400">${isArabic ? 'منتجنا' : 'Our Product'}</th>
              <th class="p-2.5 text-slate-400">${isArabic ? 'البدائل الأخرى' : 'Others'}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800 bg-slate-950/60">
            ${comparisonItems.map(item => `
            <tr>
              <td class="p-2.5 font-medium text-slate-200">${item.feature}</td>
              <td class="p-2.5 text-emerald-400 font-semibold">✓ ${item.us}</td>
              <td class="p-2.5 text-slate-500">✕ ${item.others}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>` : ''}

    <!-- Testimonial -->
    <blockquote class="border-l-4 border-indigo-500 pl-4 py-2 italic text-slate-300 text-sm bg-slate-800/30 rounded-r-lg">
      ${testimonial}
      <div class="text-xs text-slate-400 font-semibold mt-2 not-italic">— ${author}</div>
    </blockquote>

    <!-- CTA & Trust Badges -->
    <div class="pt-2 space-y-3">
      <a href="${targetUrl}" target="_blank" rel="noopener noreferrer" class="block w-full text-center bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold py-4 px-6 rounded-xl shadow-lg transform transition hover:-translate-y-0.5 text-base">
        ${ctaText}
      </a>

      ${enableTrustBadges ? `
      <!-- Trust Guarantee Bar -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-[10px] text-slate-400 border-t border-slate-800/80">
        <div class="flex items-center gap-1.5 justify-center p-1.5 bg-slate-950 rounded-lg border border-slate-800">
          <span>🛡️</span> <span>${isArabic ? 'تشفير 256-Bit SSL' : '256-Bit SSL'}</span>
        </div>
        <div class="flex items-center gap-1.5 justify-center p-1.5 bg-slate-950 rounded-lg border border-slate-800">
          <span>🚚</span> <span>${isArabic ? 'شحن سريع 2-4 أيام' : 'Fast Shipping'}</span>
        </div>
        <div class="flex items-center gap-1.5 justify-center p-1.5 bg-slate-950 rounded-lg border border-slate-800">
          <span>🔄</span> <span>${isArabic ? 'ضمان 30 يوماً' : '30-Day Guarantee'}</span>
        </div>
        <div class="flex items-center gap-1.5 justify-center p-1.5 bg-slate-950 rounded-lg border border-slate-800">
          <span>💳</span> <span>${isArabic ? 'دفع آمن وموثق' : 'Verified Pay'}</span>
        </div>
      </div>` : ''}
    </div>

    ${enableFAQ ? `
    <!-- FAQ Accordion -->
    <div class="space-y-3 pt-4 border-t border-slate-800">
      <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400">${isArabic ? 'الأسئلة الشائعة (FAQ)' : 'Frequently Asked Questions'}</h3>
      <div class="space-y-2">
        ${faqs.map((f, i) => `
        <details class="group bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs" ${i === 0 ? 'open' : ''}>
          <summary class="font-semibold text-slate-200 cursor-pointer flex justify-between items-center list-none">
            <span>${f.q}</span>
            <span class="group-open:rotate-180 transition-transform">▼</span>
          </summary>
          <p class="mt-2 text-slate-400 leading-relaxed pt-2 border-t border-slate-800/60">${f.a}</p>
        </details>`).join('')}
      </div>
    </div>` : ''}

  </div>

  ${enableSocialProof ? `
  <!-- Social Proof Popup Toast -->
  <div id="social-proof-toast" class="fixed bottom-4 left-4 z-50 bg-slate-900 border border-emerald-500/40 p-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs max-w-xs animate-bounce">
    <div class="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold shrink-0">✓</div>
    <div>
      <p class="font-semibold text-white">${socialProofBuyers[0].name}</p>
      <p class="text-slate-400 text-[11px]">${socialProofBuyers[0].action} • <span class="text-emerald-400">${socialProofBuyers[0].time}</span></p>
    </div>
  </div>` : ''}

</body>
</html>`;

  const copyHtml = () => {
    navigator.clipboard.writeText(fullHtmlCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{t('section.landing')}</h2>
          <p className="text-slate-400">Generate, customize, and deploy ultra-high-converting bridge landing pages with AI URL Scraper & CRO triggers.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={copyHtml} variant="outline" className="border-slate-700 hover:bg-slate-800 text-xs">
            {copiedCode ? <Check className="w-4 h-4 mr-1 text-emerald-400" /> : <Copy className="w-4 h-4 mr-1" />}
            {copiedCode ? 'HTML Copied!' : 'Export HTML Code'}
          </Button>
          <Button onClick={() => generateWithAI()} disabled={isGenerating || !productName} className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs">
            <Sparkles className="w-4 h-4 mr-1" />
            {isGenerating ? 'Generating...' : 'AI Auto-Write Copy'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editor Controls Sidebar */}
        <Card className="lg:col-span-5 p-6 space-y-5 max-h-[850px] overflow-y-auto bg-slate-900 border-slate-800">
          <h3 className="font-semibold text-white border-b border-slate-800 pb-2 flex items-center justify-between">
            <span>Page Configuration</span>
            <span className="text-xs text-indigo-400 font-normal">Bridge Funnel CRO v3.0</span>
          </h3>

          {/* AI URL Scraper & Auto-Fill Input */}
          <div className="p-3.5 bg-slate-950 rounded-xl border border-indigo-500/30 space-y-2">
            <Label className="text-xs text-indigo-300 font-semibold flex items-center gap-1.5">
              <Wand2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>AI Product URL Scraper (Auto-Fill)</span>
            </Label>
            <div className="flex gap-2">
              <Input 
                value={productScrapeUrl}
                onChange={e => setProductScrapeUrl(e.target.value)}
                placeholder="Paste AliExpress, Amazon, Shopify, or eBay link..."
                className="text-xs bg-slate-900 border-slate-700"
              />
              <Button 
                onClick={handleScrapeAndFill}
                disabled={isScrapingProduct || !productScrapeUrl.trim()}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs shrink-0 px-3"
              >
                {isScrapingProduct ? <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1" /> : <Zap className="w-3.5 h-3.5 mr-1" />}
                {isScrapingProduct ? 'Scraping...' : 'Scrape & Fill'}
              </Button>
            </div>
            {scrapeMsg && (
              <p className={`text-[11px] font-medium flex items-center gap-1 ${scrapeMsg.includes('✓') ? 'text-emerald-400' : 'text-amber-400'}`}>
                {scrapeMsg.includes('✓') && <CheckCircle2 className="w-3 h-3" />}
                {scrapeMsg}
              </p>
            )}
          </div>

          <div>
            <Label className="text-xs">Product / Offer Name</Label>
            <Input 
              value={productName} 
              onChange={e => setProductName(e.target.value)} 
              placeholder="e.g. Ergonomic Office Chair" 
              className="mt-1 text-xs"
            />
          </div>

          <div>
            <Label className="text-xs">Target Affiliate Link</Label>
            <Input 
              value={targetUrl} 
              onChange={e => setTargetUrl(e.target.value)} 
              placeholder="https://your-affiliate-link.com" 
              className="mt-1 text-xs"
            />
          </div>

          <div>
            <Label className="text-xs">Funnel Template Style</Label>
            <Select value={template} onChange={e => setTemplate(e.target.value)} className="mt-1 text-xs">
              <option value="review">Honest Review & Value Bridge (High Trust)</option>
              <option value="scarcity">Urgency & Flash Discount (High Impulse)</option>
              <option value="comparison">Product vs Competitors Matrix (High Ticket)</option>
            </Select>
          </div>

          {/* Scarcity & CRO Triggers Section */}
          <div className="border-t border-slate-800 pt-4 space-y-3">
            <Label className="text-indigo-400 font-semibold text-xs flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>Scarcity & CRO Conversion Triggers</span>
            </Label>
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-[11px] text-slate-400 block mb-1">Countdown Timer</span>
                <Select value={countdownMode} onChange={e => setCountdownMode(e.target.value as any)} className="text-xs">
                  <option value="15m">15 Minutes (Flash)</option>
                  <option value="1h">1 Hour (Urgency)</option>
                  <option value="24h">24 Hours (Daily)</option>
                  <option value="disabled">Disabled</option>
                </Select>
              </div>

              <div>
                <span className="text-[11px] text-slate-400 block mb-1">Social Proof Popups</span>
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => setEnableSocialProof(!enableSocialProof)}
                  className={`w-full text-xs h-9 justify-start ${enableSocialProof ? 'border-emerald-500/50 text-emerald-400 bg-emerald-950/30' : 'border-slate-700 text-slate-400'}`}
                >
                  {enableSocialProof ? '✓ Enabled' : '✕ Disabled'}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <span className="text-[11px] text-slate-400 block mb-1">Trust & Guarantee Bar</span>
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => setEnableTrustBadges(!enableTrustBadges)}
                  className={`w-full text-xs h-9 justify-start ${enableTrustBadges ? 'border-emerald-500/50 text-emerald-400 bg-emerald-950/30' : 'border-slate-700 text-slate-400'}`}
                >
                  {enableTrustBadges ? '✓ Enabled' : '✕ Disabled'}
                </Button>
              </div>

              <div>
                <span className="text-[11px] text-slate-400 block mb-1">Comparison Matrix</span>
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => setEnableComparison(!enableComparison)}
                  className={`w-full text-xs h-9 justify-start ${enableComparison ? 'border-emerald-500/50 text-emerald-400 bg-emerald-950/30' : 'border-slate-700 text-slate-400'}`}
                >
                  {enableComparison ? '✓ Enabled' : '✕ Disabled'}
                </Button>
              </div>
            </div>
          </div>

          {/* Copy Editing Controls */}
          <div className="border-t border-slate-800 pt-4 space-y-3">
            <Label className="text-indigo-400 font-semibold text-xs">Headlines & Discount Text</Label>
            <div>
              <span className="text-[11px] text-slate-400">Main Headline</span>
              <Input value={headline} onChange={e => setHeadline(e.target.value)} className="mt-1 text-xs" />
            </div>
            <div>
              <span className="text-[11px] text-slate-400">Sub-Headline</span>
              <Textarea value={subheadline} onChange={e => setSubheadline(e.target.value)} className="mt-1 text-xs resize-none h-16" />
            </div>
            <div>
              <span className="text-[11px] text-slate-400">Discount / Scarcity Badge Text</span>
              <Input value={discountText} onChange={e => setDiscountText(e.target.value)} className="mt-1 text-xs" />
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4 space-y-2">
            <Label className="text-indigo-400 font-semibold text-xs">Bullet Highlights (3 Core Wins)</Label>
            <Input value={bullet1} onChange={e => setBullet1(e.target.value)} className="text-xs" />
            <Input value={bullet2} onChange={e => setBullet2(e.target.value)} className="text-xs" />
            <Input value={bullet3} onChange={e => setBullet3(e.target.value)} className="text-xs" />
          </div>

          <div className="border-t border-slate-800 pt-4 space-y-3">
            <Label className="text-indigo-400 font-semibold text-xs">Social Proof & CTA</Label>
            <div>
              <span className="text-[11px] text-slate-400">Testimonial Quote</span>
              <Textarea value={testimonial} onChange={e => setTestimonial(e.target.value)} className="mt-1 text-xs resize-none h-16" />
            </div>
            <div>
              <span className="text-[11px] text-slate-400">Reviewer / Source</span>
              <Input value={author} onChange={e => setAuthor(e.target.value)} className="mt-1 text-xs" />
            </div>
            <div>
              <span className="text-[11px] text-slate-400">CTA Button Text</span>
              <Input value={ctaText} onChange={e => setCtaText(e.target.value)} className="mt-1 text-xs font-semibold text-emerald-400" />
            </div>
          </div>
        </Card>

        {/* Live Interactive Preview */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="flex items-center justify-between bg-slate-900 p-2.5 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 pl-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-semibold text-slate-200">Live CRO Bridge Page Preview</span>
            </div>
            <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-lg border border-slate-700">
              <button 
                onClick={() => setViewMode('desktop')} 
                className={`p-1.5 rounded text-xs flex items-center gap-1 ${viewMode === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Monitor className="w-3.5 h-3.5" /> Desktop
              </button>
              <button 
                onClick={() => setViewMode('mobile')} 
                className={`p-1.5 rounded text-xs flex items-center gap-1 ${viewMode === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Smartphone className="w-3.5 h-3.5" /> Mobile
              </button>
            </div>
          </div>

          <div className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-6 flex items-center justify-center overflow-auto min-h-[600px] relative">
            <div className={`w-full transition-all duration-300 relative ${viewMode === 'mobile' ? 'max-w-xs border-4 border-slate-700 rounded-3xl p-4 shadow-2xl bg-slate-900' : 'max-w-xl bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl'}`}>
              
              {/* Bridge Page Content */}
              <div className="space-y-5">
                
                {/* 1. Countdown Scarcity Header */}
                {countdownMode !== 'disabled' && (
                  <div className="bg-gradient-to-r from-amber-500/15 via-pink-500/10 to-amber-500/15 border border-amber-500/30 rounded-xl p-2.5 flex items-center justify-between text-xs font-semibold text-amber-300">
                    <div className="flex items-center gap-1.5 truncate">
                      <Flame className="w-4 h-4 text-amber-400 shrink-0 animate-bounce" />
                      <span className="truncate">{discountText}</span>
                    </div>
                    <div className="bg-amber-500/20 px-2 py-1 rounded-lg font-mono text-white flex items-center gap-1 shrink-0 border border-amber-500/30">
                      <Clock className="w-3 h-3 text-amber-400" />
                      <span>{formattedCountdown}</span>
                    </div>
                  </div>
                )}

                {/* 2. Headline & Subheadline */}
                <h1 className={`font-extrabold tracking-tight text-white leading-snug ${viewMode === 'mobile' ? 'text-lg' : 'text-2xl'}`}>
                  {headline}
                </h1>

                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                  {subheadline}
                </p>

                {/* Rating score */}
                <div className="flex items-center gap-2 text-xs text-slate-300 py-1">
                  <div className="flex text-amber-400">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star key={star} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="font-semibold">4.9 / 5.0</span>
                  <span className="text-slate-500">• (1,480+ verified reviews)</span>
                </div>

                {/* 3. Bullet Highlights */}
                <div className="space-y-2.5 bg-slate-800/70 p-4 rounded-xl border border-slate-700/60">
                  <div className="flex items-start gap-2.5 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{bullet1}</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{bullet2}</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{bullet3}</span>
                  </div>
                </div>

                {/* 4. Comparison Table (CRO) */}
                {enableComparison && (
                  <div className="space-y-2 pt-1">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{isArabic ? 'مقارنة القيمة مقابل البدائل' : 'Product vs. Alternatives'}</h4>
                    <div className="overflow-x-auto rounded-xl border border-slate-800">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-800/80 text-slate-300">
                          <tr>
                            <th className="p-2 font-semibold">{isArabic ? 'الميزة' : 'Feature'}</th>
                            <th className="p-2 font-semibold text-emerald-400">{isArabic ? 'منتجنا' : 'Our Product'}</th>
                            <th className="p-2 font-semibold text-slate-400">{isArabic ? 'البدائل' : 'Others'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80 bg-slate-950/60 text-[11px]">
                          {comparisonItems.map((item, idx) => (
                            <tr key={idx}>
                              <td className="p-2 font-medium text-slate-200">{item.feature}</td>
                              <td className="p-2 text-emerald-400 font-semibold">✓ {item.us}</td>
                              <td className="p-2 text-slate-500">✕ {item.others}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 5. Testimonial */}
                <div className="border-l-4 border-indigo-500 pl-3 py-1.5 italic text-slate-300 text-xs bg-slate-800/40 rounded-r-lg">
                  <p>{testimonial}</p>
                  <div className="text-[11px] text-indigo-400 font-semibold mt-1.5 not-italic">— {author}</div>
                </div>

                {/* 6. CTA & Trust Badges */}
                <div className="pt-2 space-y-3">
                  <a 
                    href={targetUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="flex items-center justify-center gap-2 w-full text-center bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-emerald-500/20 transform transition hover:-translate-y-0.5 text-sm cursor-pointer"
                  >
                    <span>{ctaText}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>

                  {enableTrustBadges && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1 text-[10px] text-slate-400">
                      <div className="flex items-center gap-1 justify-center p-1.5 bg-slate-950 rounded-lg border border-slate-800/80">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">{isArabic ? 'تشفير SSL' : '256-Bit SSL'}</span>
                      </div>
                      <div className="flex items-center gap-1 justify-center p-1.5 bg-slate-950 rounded-lg border border-slate-800/80">
                        <Truck className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span className="truncate">{isArabic ? 'شحن سريع' : 'Fast Shipping'}</span>
                      </div>
                      <div className="flex items-center gap-1 justify-center p-1.5 bg-slate-950 rounded-lg border border-slate-800/80">
                        <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span className="truncate">{isArabic ? 'ضمان 30 يوم' : '30-Day Guarantee'}</span>
                      </div>
                      <div className="flex items-center gap-1 justify-center p-1.5 bg-slate-950 rounded-lg border border-slate-800/80">
                        <CheckCircle className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                        <span className="truncate">{isArabic ? 'دفع آمن' : 'Verified Pay'}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 7. Collapsible FAQ Accordion */}
                {enableFAQ && (
                  <div className="space-y-2 pt-3 border-t border-slate-800">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{isArabic ? 'الأسئلة الشائعة (FAQ)' : 'Frequently Asked Questions'}</span>
                    </h4>
                    <div className="space-y-1.5">
                      {faqs.map((faq, idx) => {
                        const isOpen = openFaqIndex === idx;
                        return (
                          <div key={idx} className="bg-slate-950 border border-slate-800/80 rounded-xl p-2.5 text-xs transition-all">
                            <button 
                              type="button"
                              onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                              className="w-full text-left flex justify-between items-center font-semibold text-slate-200"
                            >
                              <span>{faq.q}</span>
                              {isOpen ? <ChevronUp className="w-3.5 h-3.5 text-indigo-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-500" />}
                            </button>
                            {isOpen && (
                              <p className="mt-2 text-slate-400 text-[11px] leading-relaxed pt-2 border-t border-slate-800/60 animate-in fade-in">
                                {faq.a}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              </div>

              {/* 8. Live Social Proof Toast Overlay */}
              {enableSocialProof && (
                <div className="absolute bottom-3 left-3 right-3 sm:right-auto z-20 bg-slate-900/95 backdrop-blur-md border border-emerald-500/40 p-2.5 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs max-w-xs animate-in slide-in-from-bottom-3 duration-300">
                  <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold shrink-0">
                    <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-white text-[11px] truncate">{socialProofBuyers[activeSocialIndex].name}</p>
                    <p className="text-slate-400 text-[10px] truncate">
                      {socialProofBuyers[activeSocialIndex].action} • <span className="text-emerald-400 font-medium">{socialProofBuyers[activeSocialIndex].time}</span>
                    </p>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PlaceholderSection({ title, desc }: { title: string, desc: string }) {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        <p className="text-slate-400">{desc}</p>
      </div>
      <Card className="p-12 flex flex-col items-center justify-center text-center border-dashed border-2 bg-transparent border-slate-700">
        <Clock className="w-12 h-12 text-slate-600 mb-4" />
        <h3 className="text-lg font-semibold mb-2">Module Active</h3>
        <p className="text-sm text-slate-400 max-w-md">
          This section is currently ready to integrate. Make sure all API settings are populated.
        </p>
      </Card>
    </div>
  );
}

function ApiSettingCard({ 
  title, 
  fields,
  onTest
}: { 
  title: string; 
  fields: { name: string, label: string, type?: string }[];
  onTest?: () => Promise<boolean>;
}) {
  const { apiKeys, updateApiKey } = useApp();
  const [status, setStatus] = useState<'idle' | 'testing' | 'connected' | 'failed'>('idle');
  const [statusMsg, setStatusMsg] = useState('');

  const testConnection = async () => {
    setStatus('testing');
    setStatusMsg('');
    const allFilled = fields.every(f => (apiKeys[f.name] || '').trim().length > 0);
    if (!allFilled) {
      setStatus('failed');
      setStatusMsg('Please fill in all required fields first');
      return;
    }

    if (onTest) {
      try {
        const success = await onTest();
        if (success) {
          setStatus('connected');
          setStatusMsg('Verified & Connected');
        } else {
          setStatus('failed');
          setStatusMsg('Connection check failed');
        }
      } catch (err: any) {
        setStatus('failed');
        setStatusMsg(err.message || 'Connection error');
      }
    } else {
      setTimeout(() => {
        setStatus('connected');
        setStatusMsg('Credentials Saved');
      }, 800);
    }
  };

  return (
    <Card className="p-6 space-y-4 bg-slate-900/90 border-slate-800">
      <div className="flex justify-between items-start">
        <h3 className="font-semibold text-slate-200">{title}</h3>
        {status === 'testing' && <span className="text-xs font-medium text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">Testing...</span>}
        {status === 'connected' && <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">✓ {statusMsg || 'Connected'}</span>}
        {status === 'failed' && <span className="text-xs font-medium text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20">✕ {statusMsg || 'Connection Failed'}</span>}
      </div>
      <div className="space-y-3">
        {fields.map(f => (
          <div key={f.name}>
            <Label className="text-slate-400 text-xs">{f.label}</Label>
            <Input 
              type={f.type || 'text'}
              className="mt-1 bg-slate-950 border-slate-800 text-slate-200"
              value={apiKeys[f.name] || ''}
              onChange={(e) => updateApiKey(f.name, e.target.value)}
              placeholder={`Enter ${f.label}`}
            />
          </div>
        ))}
      </div>
      <Button variant="outline" size="sm" className="w-full border-slate-700 text-slate-300 hover:bg-slate-800" onClick={testConnection} disabled={status === 'testing'}>
        {status === 'testing' ? 'Verifying Credentials...' : 'Test Connection'}
      </Button>
    </Card>
  )
}

function SettingsSection() {
  const { apiKeys } = useApp();
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
    }, 1000);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Platform Settings & API Keys</h2>
          <p className="text-slate-400">Configure your external integrations, LLM providers, and billing.</p>
        </div>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? "Saving..." : "Save All Settings"}
        </Button>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-4 text-slate-300 border-b border-slate-800 pb-2">1. AI Core Engine</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ApiSettingCard 
              title="Gemini API" 
              fields={[{ name: 'geminiKey', label: 'Gemini API Key', type: 'password' }]} 
            />
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-4 text-slate-300 border-b border-slate-800 pb-2">2. Affiliate Networks & Store Credentials</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ApiSettingCard 
              title="Amazon Associates" 
              fields={[
                { name: 'amazonTag', label: 'Associate Tag' },
                { name: 'amazonKey', label: 'API Key', type: 'password' },
                { name: 'amazonSecret', label: 'Secret Key', type: 'password' }
              ]} 
            />
            <ApiSettingCard 
              title="AliExpress Portals" 
              fields={[
                { name: 'aliAppKey', label: 'App Key', type: 'password' },
                { name: 'aliSecret', label: 'App Secret', type: 'password' },
                { name: 'aliTrackingId', label: 'Tracking ID' }
              ]} 
              onTest={async () => {
                const res = await fetch('/api/products', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    platform: 'aliexpress',
                    query: 'test',
                    keys: apiKeys
                  })
                });
                const data = await res.json();
                return res.ok && !data.error;
              }}
            />
            <ApiSettingCard 
              title="Impact.com" 
              fields={[
                { name: 'impactSid', label: 'Account SID' },
                { name: 'impactAuthToken', label: 'Auth Token', type: 'password' }
              ]} 
            />
            <ApiSettingCard 
              title="PartnerStack" 
              fields={[
                { name: 'psApiKey', label: 'API Key', type: 'password' },
                { name: 'psSecret', label: 'Secret Key', type: 'password' }
              ]} 
            />
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-4 text-slate-300 border-b border-slate-800 pb-2">3. Product Scrapers & Media Extraction APIs</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ApiSettingCard 
              title="Product Scrapers & RapidAPI" 
              fields={[
                { name: 'rapidApiKey', label: 'RapidAPI Key', type: 'password' },
                { name: 'scraperApiKey', label: 'Scraper API Key', type: 'password' }
              ]} 
            />
            <ApiSettingCard 
              title="Unsplash & Visual Media" 
              fields={[
                { name: 'unsplashKey', label: 'Unsplash Access Key', type: 'password' },
                { name: 'pexelsKey', label: 'Pexels API Key', type: 'password' }
              ]} 
            />
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-4 text-slate-300 border-b border-slate-800 pb-2">4. Social Media & Publishing Platforms</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ApiSettingCard 
              title="YouTube" 
              fields={[{ name: 'youtubeKey', label: 'YouTube API Key', type: 'password' }]} 
            />
            <ApiSettingCard 
              title="Meta (Facebook & Instagram)" 
              fields={[{ name: 'metaToken', label: 'Access Token', type: 'password' }]} 
            />
            <ApiSettingCard 
              title="Pinterest" 
              fields={[{ name: 'pinterestToken', label: 'Access Token', type: 'password' }]} 
            />
            <ApiSettingCard 
              title="Snapchat" 
              fields={[{ name: 'snapchatToken', label: 'Publisher Token', type: 'password' }]} 
            />
            <ApiSettingCard 
              title="TikTok" 
              fields={[{ name: 'tiktokKey', label: 'Creator API Key', type: 'password' }]} 
            />
            <ApiSettingCard 
              title="X (Twitter)" 
              fields={[
                { name: 'twitterKey', label: 'API Key', type: 'password' },
                { name: 'twitterSecret', label: 'API Secret', type: 'password' }
              ]} 
            />
            <ApiSettingCard 
              title="LinkedIn" 
              fields={[{ name: 'linkedinToken', label: 'Access Token', type: 'password' }]} 
            />
            <ApiSettingCard 
              title="Rumble" 
              fields={[{ name: 'rumbleWebhook', label: 'Webhook / Integration URL' }]} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// --- MAIN DASHBOARD SHELL ---

function Dashboard() {
  const { user, logout, t } = useApp();
  const [activeTab, setActiveTab] = useState('scraper');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [campaignModal, setCampaignModal] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<any>(null);
  const [campaignStudioData, setCampaignStudioData] = useState<CampaignData | null>(null);
  const [showCampaignStudio, setShowCampaignStudio] = useState(false);
  const [activeCampaignData, setActiveCampaignData] = useState<CampaignData | null>(null);
  const [activeReviewerArticle, setActiveReviewerArticle] = useState<string>('');

  const tabs = [
    { id: 'analytics', icon: Activity, label: t('section.analytics') },
    { id: 'scraper', icon: Search, label: t('section.scraper') },
    { id: 'keywords', icon: BarChart3, label: t('section.keywords') },
    { id: 'reviewer', icon: PenTool, label: t('section.reviewer') },
    { id: 'seoaudit', icon: Activity, label: t('section.seoaudit') },
    { id: 'content', icon: FileText, label: t('section.content') },
    { id: 'storycreator', icon: Video, label: t('section.storycreator') },
    { id: 'publisher', icon: Send, label: t('section.publisher') },
    { id: 'autodm', icon: MessageCircle, label: t('section.autodm') },
    { id: 'landing', icon: PanelsTopLeft, label: t('section.landing') },
    { id: 'smartlinks', icon: Link2, label: t('section.smartlinks') },
    { id: 'settings', icon: Settings, label: t('section.settings') },
  ];

  const handleLaunchCampaignFromKeywords = (data: CampaignData) => {
    if (data.targetTab === 'campaignStudio' || !data.targetTab) {
      setCampaignStudioData(data);
      setShowCampaignStudio(true);
    } else if (data.targetTab === 'reviewer') {
      setActiveCampaignData(data);
      setActiveTab('reviewer');
    } else if (data.targetTab === 'content') {
      setActiveCampaignData(data);
      setActiveTab('content');
    } else if (data.targetTab === 'storycreator') {
      setActiveCampaignData(data);
      setActiveTab('storycreator');
    } else if (data.targetTab === 'landing') {
      setActiveCampaignData(data);
      setActiveTab('landing');
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#0F172A] text-slate-200">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r border-slate-800 bg-[#1E293B] h-screen shrink-0">
        <div className="p-5 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">A</div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white block leading-none">AffiliFlow AI</span>
              <span className="text-[10px] text-indigo-400 font-medium tracking-wide uppercase">Affiliate OS</span>
            </div>
          </div>
        </div>

        {/* Scrollable Navigation - All 12 Sections Accessible */}
        <nav className="flex-1 overflow-y-auto p-3.5 space-y-1.5 custom-scrollbar">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all text-left ${
                activeTab === tab.id 
                  ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/40 font-semibold shadow-sm' 
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 border border-transparent'
              }`}
            >
              <tab.icon className={`w-4 h-4 shrink-0 ${activeTab === tab.id ? 'text-indigo-400' : 'text-slate-400'}`} />
              <span className="truncate">{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* User Card & Settings */}
        <div className="p-4 border-t border-slate-800 shrink-0 bg-slate-900/60">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold text-sm">
              {user?.name ? user.name.substring(0, 2).toUpperCase() : 'JD'}
            </div>
            <div className="flex-1 flex flex-col text-left min-w-0">
              <span className="text-sm font-semibold truncate text-slate-200">{user?.name || 'User'}</span>
              <span className="text-[11px] text-emerald-400 font-medium">Pro Plan Active</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              className={`flex-1 text-xs h-8 border-slate-700 hover:bg-slate-800 text-slate-300 ${activeTab === 'settings' ? 'bg-indigo-600/20 text-indigo-400 border-indigo-500/40' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <Settings className="w-3.5 h-3.5 mr-1" />
              {t('section.settings')}
            </Button>
            <Button variant="ghost" className="text-xs h-8 px-2.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10" onClick={logout} title="Sign Out">
              <LogIn className="w-3.5 h-3.5 rotate-180" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <header className="h-16 border-b border-slate-800 bg-[#0F172A] flex items-center justify-between px-6 md:px-8 z-10 shrink-0">
          <div className="flex items-center md:hidden gap-2">
            <Button variant="ghost" size="icon" onClick={() => setMobileMenu(true)}>
              <Menu className="w-5 h-5 text-slate-400" />
            </Button>
            <span className="font-bold tracking-tight text-white text-sm">AffiliFlow AI</span>
          </div>
          <div className="hidden md:flex items-center bg-slate-800/80 rounded-full px-4 py-1.5 border border-slate-700">
            <LanguageToggle />
          </div>
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm" 
              className={`hidden sm:flex items-center gap-1.5 text-xs text-slate-300 hover:text-white border border-slate-700/60 ${activeTab === 'settings' ? 'bg-indigo-600/20 text-indigo-400 border-indigo-500/30' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{t('section.settings')}</span>
            </Button>
            <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-600/20" onClick={() => setCampaignModal(true)}>
              + New Campaign
            </Button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-[#0F172A]">
          <div className="max-w-6xl mx-auto h-full">
            {activeTab === 'analytics' && <AnalyticsSection />}
            {activeTab === 'scraper' && <ScraperSection onSelectOffer={(offer) => { setSelectedOffer(offer); setCampaignModal(true); }} />}
            {activeTab === 'keywords' && <KeywordsSection onLaunchCampaign={handleLaunchCampaignFromKeywords} />}
            {activeTab === 'reviewer' && (
              <ReviewerSection 
                key={activeCampaignData?.primaryKeyword || activeReviewerArticle ? `${activeCampaignData?.primaryKeyword}-${activeReviewerArticle.length}` : 'default-reviewer'}
                campaignData={activeCampaignData}
                initialArticle={activeReviewerArticle}
                onClearCampaign={() => {
                  setActiveCampaignData(null);
                  setActiveReviewerArticle('');
                }}
              />
            )}
            {activeTab === 'seoaudit' && <SEOAuditSection />}
            {activeTab === 'content' && (
              <AIContentSection 
                key={activeCampaignData?.primaryKeyword || 'default'} 
                campaignData={activeCampaignData} 
                onClearCampaign={() => setActiveCampaignData(null)} 
              />
            )}
            {activeTab === 'storycreator' && (
              <StoryCreatorSection 
                key={activeCampaignData?.primaryKeyword || 'default'} 
                campaignData={activeCampaignData} 
                onClearCampaign={() => setActiveCampaignData(null)} 
              />
            )}
            {activeTab === 'publisher' && <PublisherSection />}
            {activeTab === 'autodm' && <AutoDMSection />}
            {activeTab === 'landing' && (
              <LandingPageBuilderSection 
                key={activeCampaignData?.primaryKeyword || 'default'} 
                campaignData={activeCampaignData} 
                onClearCampaign={() => setActiveCampaignData(null)} 
              />
            )}
            {activeTab === 'smartlinks' && <SmartLinksSection />}
            {activeTab === 'settings' && <SettingsSection />}
          </div>
        </div>

        {/* Integrated Campaign Studio Modal */}
        {showCampaignStudio && campaignStudioData && (
          <IntegratedCampaignStudioModal 
            isOpen={showCampaignStudio}
            campaignData={campaignStudioData}
            onClose={() => setShowCampaignStudio(false)}
            onOpenInTab={(tabId, extraData) => {
              setShowCampaignStudio(false);
              setActiveCampaignData(campaignStudioData);
              if (extraData?.result) {
                setActiveReviewerArticle(extraData.result);
              }
              setActiveTab(tabId);
            }}
          />
        )}

        {campaignModal && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
            <Card className="w-full max-w-lg p-6 space-y-6 bg-slate-900 border-slate-700 shadow-2xl animate-in zoom-in-95">
              <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                <h2 className="text-xl font-bold">Create New Campaign</h2>
                <Button variant="ghost" size="icon" onClick={() => setCampaignModal(false)}>
                  <X className="w-5 h-5 text-slate-400" />
                </Button>
              </div>
              <div className="space-y-4">
                <div>
                  <Label>Campaign Name</Label>
                  <Input placeholder="e.g. Summer AI SaaS Promo" className="mt-1" defaultValue={selectedOffer ? `Promo: ${selectedOffer.title.substring(0, 30)}...` : ''} />
                </div>
                <div>
                  <Label>Target Platforms</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="px-3 py-1 bg-slate-800 rounded-full text-xs font-medium border border-slate-700">YouTube</span>
                    <span className="px-3 py-1 bg-slate-800 rounded-full text-xs font-medium border border-slate-700">TikTok</span>
                    <span className="px-3 py-1 bg-slate-800 rounded-full text-xs font-medium border border-slate-700">LinkedIn</span>
                    <span className="px-3 py-1 bg-slate-800 rounded-full text-xs font-medium border border-slate-700">Pinterest</span>
                  </div>
                </div>
                <div>
                  <Label>Link Source</Label>
                  {selectedOffer ? (
                    <div className="mt-2 p-3 bg-slate-800 rounded-lg border border-slate-700 flex items-center gap-3">
                      {selectedOffer.image && (
                        <div className="relative w-10 h-10 rounded overflow-hidden shrink-0">
                          <Image src={selectedOffer.image} alt="Product" fill className="object-cover" referrerPolicy="no-referrer" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{selectedOffer.title}</p>
                        <p className="text-xs text-slate-400">Commission: {selectedOffer.commission}</p>
                      </div>
                    </div>
                  ) : (
                    <Select className="mt-1">
                      <option>Select an offer from Scraper...</option>
                      <option>PartnerStack - AI Marketing CRM</option>
                      <option>Amazon - Wireless Earbuds</option>
                    </Select>
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <Button variant="ghost" onClick={() => setCampaignModal(false)}>Cancel</Button>
                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white" onClick={() => setCampaignModal(false)}>Launch Campaign Workspace</Button>
              </div>
            </Card>
          </div>
        )}

        {/* Mobile menu overlay */}
        {mobileMenu && (
          <div className="absolute inset-0 z-50 md:hidden flex">
            <div className="w-72 bg-[#1E293B] border-r border-slate-800 h-full flex flex-col shadow-2xl animate-in slide-in-from-left">
              <div className="p-4 flex justify-between items-center border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-white text-xs">A</div>
                  <span className="font-bold text-white">AffiliFlow AI</span>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setMobileMenu(false)}>
                  <X className="w-5 h-5 text-slate-400" />
                </Button>
              </div>
              <div className="p-3 border-b border-slate-800">
                <LanguageToggle />
              </div>
              <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => { setActiveTab(tab.id); setMobileMenu(false); }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      activeTab === tab.id 
                        ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/40' 
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <tab.icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                ))}
              </nav>
              <div className="p-4 border-t border-slate-800">
                <Button variant="outline" className="w-full text-xs h-8 border-slate-700 text-slate-300" onClick={logout}>Sign Out</Button>
              </div>
            </div>
            <div className="flex-1 bg-black/60 backdrop-blur-xs" onClick={() => setMobileMenu(false)}></div>
          </div>
        )}
      </main>
    </div>
  );
}

// --- PUBLIC LANDING PAGE ---

function LanguageToggle() {
  const { language, setLanguage } = useApp();
  return (
    <Button 
      variant="ghost" 
      size="sm" 
      onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
      className="flex items-center gap-2 font-medium"
    >
      <Globe className="w-4 h-4" />
      {language === 'en' ? 'العربية' : 'English'}
    </Button>
  );
}

function LandingPage() {
  const { login, t } = useApp();
  const [showAuth, setShowAuth] = useState(false);

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-200 flex flex-col">
      <header className="fixed top-0 inset-x-0 h-16 border-b border-slate-800 bg-[#0F172A]/80 backdrop-blur-md z-40 flex items-center justify-between px-6 md:px-12">
        <div className="flex items-center gap-2 font-bold text-xl tracking-tighter">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-white">A</div>
          AffiliFlow AI
        </div>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          <a href="#features" className="text-slate-400 hover:text-slate-200 transition-colors">{t('nav.features')}</a>
          <a href="#pricing" className="text-slate-400 hover:text-slate-200 transition-colors">{t('nav.pricing')}</a>
          <a href="#demo" className="text-slate-400 hover:text-slate-200 transition-colors">Live Demo</a>
        </nav>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center bg-slate-800 rounded-full px-4 py-1.5 border border-slate-700">
            <LanguageToggle />
          </div>
          <Button variant="ghost" className="hidden sm:inline-flex" onClick={() => setShowAuth(true)}>{t('nav.login')}</Button>
          <Button onClick={() => setShowAuth(true)}>{t('nav.signup')}</Button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center pt-32 pb-24 px-6">
        <div className="max-w-4xl text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 text-xs font-semibold mb-4 border border-slate-700 shadow-sm text-slate-300">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            AdSense Approved Platform Architecture
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-balance">
            {t('hero.title')}
          </h1>
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto text-balance">
            {t('hero.subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button size="lg" className="h-12 px-8 text-base w-full sm:w-auto" onClick={() => setShowAuth(true)}>
              {t('hero.cta')} <ChevronRight className="ml-2 w-4 h-4" />
            </Button>
            <Button size="lg" variant="outline" className="h-12 px-8 text-base w-full sm:w-auto">
              View Case Studies
            </Button>
          </div>
        </div>

        <div className="mt-24 w-full max-w-6xl rounded-3xl border border-slate-800 bg-[#1E293B] p-2 md:p-4 shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] to-transparent via-transparent z-10 top-1/2 pointer-events-none"></div>
          <Image 
            src={dashboardPreviewImg} 
            alt="Dashboard Preview" 
            className="rounded-2xl border border-slate-700 shadow-sm object-cover w-full h-auto"
            referrerPolicy="no-referrer"
          />
        </div>
      </main>

      <footer className="bg-[#1E293B] py-12 px-6 border-t border-slate-800 mt-auto">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-8 text-sm">
          <div>
            <h4 className="font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-slate-400">
              <li>Scraper Tool</li>
              <li>AI Copy Generator</li>
              <li>Landing Pages</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Resources</h4>
            <ul className="space-y-2 text-slate-400">
              <li>Affiliate Blog</li>
              <li>SEO Guides</li>
              <li>Case Studies</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-slate-400">
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
              <li>Affiliate Disclosure</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-slate-400">
              <li>About Us</li>
              <li>Contact</li>
              <li>Careers</li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500">
          <p>© 2026 AffiliFlow AI SaaS. All rights reserved.</p>
          <p className="mt-2 md:mt-0 max-w-xl text-center md:text-right">
            Affiliate Disclosure: We may earn commissions from partner links on this site. We comply with FTC and AdSense guidelines.
          </p>
        </div>
      </footer>

      {/* Auth Modal */}
      {showAuth && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#1E293B] border border-slate-800 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Welcome Back</h3>
                <Button variant="ghost" size="icon" onClick={() => setShowAuth(false)} className="-mr-2 -mt-2">
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <div className="space-y-4">
                <Button 
                  variant="outline" 
                  className="w-full h-12 flex items-center justify-center gap-3 relative font-medium"
                  onClick={() => { login(); setShowAuth(false); }}
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Sign in with Google
                </Button>
                
                <div className="relative flex items-center py-2">
                  <div className="flex-grow border-t border-slate-700"></div>
                  <span className="flex-shrink-0 mx-4 text-xs text-slate-500">or continue with email</span>
                  <div className="flex-grow border-t border-slate-700"></div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label>Email Address</Label>
                    <Input placeholder="you@example.com" className="mt-1" />
                  </div>
                  <Button className="w-full h-12" onClick={() => { login(); setShowAuth(false); }}>
                    <LogIn className="w-4 h-4 mr-2" /> Continue
                  </Button>
                </div>
              </div>
            </div>
            <div className="bg-slate-900/50 p-4 text-center text-xs text-slate-500 border-t border-slate-800">
              By continuing, you agree to our Terms of Service and Privacy Policy.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const { user } = useApp();

  if (user) {
    return <Dashboard />;
  }

  return <LandingPage />;
}
