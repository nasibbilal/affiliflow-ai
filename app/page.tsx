'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useApp, getRelevantImageUrl } from '@/components/providers';
import { Button, Input, Card, Label, Select, Textarea } from '@/components/ui';
import { 
  Globe, LayoutDashboard, Search, FileText, Send, PanelsTopLeft, Link2, Settings, 
  Menu, X, LogIn, ChevronRight, BarChart3, Clock, Copy, Check, Youtube, Share2, ImageIcon,
  Flame, MessageCircle, Video, Activity, MousePointerClick, TrendingUp, PenTool,
  Sparkles, ExternalLink, Smartphone, Monitor, ShieldCheck, Star, CheckCircle2, AlertCircle,
  CheckSquare, Square, Rocket, Wand2, RefreshCw, Eye, ArrowRight, Layers, Play, Pause,
  Truck, HelpCircle, ChevronDown, ChevronUp, Zap, Award, ShoppingBag, Users, CheckCircle, Sliders
} from 'lucide-react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import dashboardPreviewImg from '@/src/assets/images/affiliate_dashboard_preview_1786399404697.jpg';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { marked } from 'marked';
import { ExportSyncModal } from '@/components/ExportSyncModal';
import { ArticleToScriptModal } from '@/components/ArticleToScriptModal';
import { WordCountStatsBar, WordCountInlineBadge } from '@/components/WordCountStats';
import { SEOChecklist } from '@/components/SEOChecklist';
import { parseFaqsAndSchema, ensureFaqSchemaInMarkdown, FAQ_SCHEMA_PROMPT_DIRECTIVE, FAQSchemaResult } from '@/lib/faqSchema';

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

  useEffect(() => {
    try {
      const p = sessionStorage.getItem('affili_scraper_platform');
      if (p) setPlatform(p);
      const r = sessionStorage.getItem('affili_scraper_results');
      if (r) setResults(JSON.parse(r));
      const q = sessionStorage.getItem('affili_scraper_query');
      if (q) setQuery(q);
      const s = sessionStorage.getItem('affili_scraper_source');
      if (s) setSearchSource(s);
      const m = sessionStorage.getItem('affili_scraper_message');
      if (m) setSearchMessage(m);
    } catch (e) {
      console.warn('Failed to load scraper state from sessionStorage', e);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        if (results && results.length > 0) {
          sessionStorage.setItem('affili_scraper_results', JSON.stringify(results));
        }
      } catch (e) {
        console.warn('Failed to save scraper results to sessionStorage', e);
      }
    }
  }, [results]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem('affili_scraper_query', query || '');
        sessionStorage.setItem('affili_scraper_platform', platform || 'aliexpress');
        sessionStorage.setItem('affili_scraper_source', searchSource || '');
        sessionStorage.setItem('affili_scraper_message', searchMessage || '');
      } catch (e) {
        console.warn('Failed to save scraper query metadata to sessionStorage', e);
      }
    }
  }, [query, platform, searchSource, searchMessage]);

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
          <p className="text-slate-400">ابحث بالاسم أو الصق رابط منتج مباشر (AliExpress, Amazon, Shopify) لجلب بياناته الحقيقية وربطه بمفاتيحك.</p>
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
          placeholder="ابحث بالاسم أو الصق رابط المنتج المباشر (AliExpress URL, Amazon, Shopify)..." 
          className="flex-1" 
          value={query} 
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }} 
        />
        <Button onClick={() => handleSearch()} disabled={isSearching} className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-md shadow-indigo-600/20 px-5">
          <Search className="w-4 h-4 mr-2" /> {isSearching ? 'جاري الجلب...' : 'بحث / جلب بالرابط'}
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
        <AnimatePresence mode="popLayout">
          {isSearching ? (
            // Animated Skeleton Loading Cards during Search
            Array.from({ length: 6 }).map((_, idx) => (
              <motion.div
                key={`skeleton-${idx}`}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                className="h-full"
              >
                <div className="h-full flex flex-col overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/60 p-0 shadow-sm animate-pulse">
                  <div className="h-48 bg-slate-800/60 w-full relative flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-slate-700/50 animate-spin" />
                  </div>
                  <div className="p-4 flex flex-col flex-1 space-y-3">
                    <div className="h-4 bg-slate-800/80 rounded-md w-3/4" />
                    <div className="h-3 bg-slate-800/50 rounded-md w-1/2" />
                    <div className="h-12 bg-slate-800/40 rounded-xl mt-2 w-full" />
                    <div className="h-9 bg-slate-800/60 rounded-xl mt-auto w-full" />
                  </div>
                </div>
              </motion.div>
            ))
          ) : results.length > 0 ? (
            results.map((item, index) => (
              <motion.div
                key={item.id || item.product_id || `product-${index}`}
                layout
                initial={{ opacity: 0, scale: 0.92, y: 22 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 15 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(index * 0.055, 0.45),
                  ease: [0.22, 1, 0.36, 1]
                }}
                whileHover={{ y: -6, transition: { duration: 0.22, ease: 'easeOut' } }}
                className="h-full"
              >
                <Card className="h-full flex flex-col overflow-hidden relative border border-slate-800 bg-slate-900/90 hover:border-indigo-500/60 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300 group rounded-2xl">
                  <div className="relative h-48 bg-slate-950 overflow-hidden">
                    <Image 
                      src={item.image || 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&auto=format&fit=crop&q=80'}
                      alt={item.title || 'Product Offer'}
                      fill
                      unoptimized
                      className="object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                    
                    {item.isBestSeller && (
                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: Math.min(index * 0.05 + 0.15, 0.6) }}
                        className="absolute top-2.5 left-2.5 bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 text-white px-2.5 py-1 rounded-lg text-xs font-bold shadow-lg flex items-center gap-1.5 backdrop-blur-sm"
                      >
                        <Flame className="w-3.5 h-3.5 fill-white animate-pulse" /> الأكثر مبيعاً
                      </motion.div>
                    )}
                    
                    {item.price && (
                      <motion.div 
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: Math.min(index * 0.05 + 0.15, 0.6) }}
                        className="absolute top-2.5 right-2.5 bg-emerald-600/95 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-bold text-white shadow-md flex items-center gap-1.5 border border-emerald-400/30"
                      >
                        <span className="text-sm font-extrabold">{item.price}</span>
                        {item.origPrice && (
                          <span className="line-through text-emerald-200/80 text-[10px] font-normal">{item.origPrice}</span>
                        )}
                      </motion.div>
                    )}
                    
                    {item.ordersCount && (
                      <div className="absolute bottom-2.5 left-2.5 bg-slate-900/90 backdrop-blur-md px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-200 border border-slate-700/80 shadow-sm flex items-center gap-1">
                        <ShoppingBag className="w-3 h-3 text-indigo-400" />
                        <span>{item.ordersCount}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="p-4 flex flex-col flex-1">
                    <div className="flex justify-between items-start mb-2.5">
                      <h3 className="font-semibold text-slate-100 line-clamp-2 text-sm leading-snug group-hover:text-indigo-200 transition-colors">
                        {item.title}
                      </h3>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs mb-4 bg-slate-800/60 p-2.5 rounded-xl border border-slate-800/80 group-hover:border-slate-700/80 transition-colors">
                      <div className="flex flex-col">
                        <span className="text-slate-400 text-[11px]">العمولة المقدرة</span>
                        <span className="font-bold text-emerald-400 flex items-center gap-1">
                          <Zap className="w-3 h-3 text-emerald-400" />
                          {item.commission}
                        </span>
                      </div>
                      <div className="flex flex-col text-right">
                        <span className="text-slate-400 text-[11px]">تقييم المشترين</span>
                        <span className="font-bold text-amber-400 flex items-center gap-1 justify-end">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {item.rating || '4.9/5'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="mt-auto flex gap-2 pt-1">
                      <Button 
                        className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold h-9 shadow-md shadow-indigo-600/20 active:scale-[0.98] transition-all rounded-xl flex items-center justify-center gap-1.5" 
                        onClick={() => onSelectOffer(item)}
                      >
                        <Rocket className="w-3.5 h-3.5" /> Select & Launch Campaign
                      </Button>
                      {item.link && (
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="h-9 w-9 rounded-xl border-slate-700 text-slate-300 hover:text-white shrink-0 hover:bg-slate-800 hover:border-slate-600 transition-colors" 
                          onClick={() => window.open(item.link, '_blank')}
                          title="Open Live Affiliate Link with Tracking ID"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))
          ) : !error ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="col-span-full py-12 text-center text-slate-400 border border-dashed border-slate-800 rounded-2xl bg-slate-900/30"
            >
              <Search className="w-10 h-10 mx-auto mb-3 text-indigo-400/40 animate-bounce" />
              <h4 className="font-semibold text-slate-200 mb-1">Search Products & Live AliExpress API</h4>
              <p className="text-sm text-slate-400 max-w-md mx-auto">
                Type keywords above or click any suggested niche to fetch real products, prices, images, and trackable affiliate links.
              </p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

interface CampaignData {
  primaryKeyword: string;
  supportingKeywords?: string[];
  allKeywords?: any[];
  niche?: string;
  platform?: string;
  targetTab?: string;
  productImage?: string;
  productLogo?: string;
  targetUrl?: string;
  // Real data from the scraper offer (price / rating / orders). The Launch
  // handler fills these from selectedOffer so the landing builder can use
  // real product facts instead of hardcoded earbuds copy.
  productPrice?: string;
  productOrigPrice?: string;
  productRating?: string;
  productOrders?: string;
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
  const [copiedCampaignFaq, setCopiedCampaignFaq] = useState(false);
  const campaignFaqSchema = useMemo(() => {
    return articleResult ? parseFaqsAndSchema(articleResult) : null;
  }, [articleResult]);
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
  }, [isOpen, primaryKeyword, campaignData?.niche, campaignData?.supportingKeywords, initializeNewCampaignKeyword]);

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
1. التزام تام بمجال المنتج وحظر التشتت (حظر الكلمات المشتركة Homonym Ban):
   - يجب أن ترتبط كل كلمة وعنوان وفرع وحجة بالمنتج أو الخدمة المحددة فقط ("${primaryKeyword}").
   - حظر مطلق لحشر كلمات غير متعلقة بالنيش (مثال: إذا كان المقال عن منصة Impact.com الرقمية للأفلييت، يُمنع منعاً باتاً حشر كلمات المعدات الصناعية مثل مفك impact driver أو دريل أو wrench!).
2. نبرة بشرية واقعية وحظر كليشيهات الذكاء الاصطناعي:
   - اكتب بصيغة المتكلم وتجربة شخصية حقيقية واقعية لمستخدم جرب المنتج بنفسه.
   - يمنع منعاً باتاً استخدام كليشيهات الـ AI الروبوتية مثل: "في هذا المقال"، "في الختام"، "من الجدير بالذكر"، "في عالمنا الرقمي اليوم"، "علاوة على ذلك"، "دعونا نتعمق"، "أتذكر اللحظة بالتحديد"، "القرار النهائي".
   - تجنب الأيقونات المبرمجة المستهلكة (> 💡 **نصيحة مجربة**).
3. حد إلزامي لروابط الأفلييت (3 إلى 4 روابط فقط كحد أقصى):
   - ضع رابط الأفلييت المرفق في 3 إلى 4 مواضع فقط في المقال بأكمله (رابط في المقدمة، رابط في جدول المقارنة، ورابط في الخاتمة). يمنع تكرار الرابط على كل سطر لتجنب عقوبة Thin Affiliate Content من قوقل.
4. الهيكل والتنسيق:
   - مقدمة جذابة ذات خطاف قوي (Hook).
   - جدول مقارنة تفاعلي بتنسيق Markdown بين هذا المنتج وأبرز المنافسين.
   - قسم تحليل تفصيلي (المواصفات، الأداء، الراحة، القيمة مقابل السعر).
   - قسم الأسئلة الشائعة (FAQ) مع الإجابات لحصد مقتطفات جوجل المميزة (Featured Snippets).
   - دعوات واضحة لاتخاذ إجراء (Call to Action - CTA) ورابط الشراء مع تحفيز العرض الحصري.
   - استخدم علامات توضيحية لأماكن الصور مثل [IMAGE_1] و [IMAGE_2].

${FAQ_SCHEMA_PROMPT_DIRECTIVE}` : `You are an elite SEO, E-Commerce, and Affiliate Copywriter.
Task: Write a comprehensive, search-engine-ranking affiliate review article for: "${primaryKeyword}".

MANDATORY WRITING RULES & STRATEGY:
1. STRICT DOMAIN GROUNDING & HOMONYM BAN (ZERO NICHE CONFUSION):
   - Every paragraph, feature breakdown, and subheading MUST be 100% strictly relevant to the exact domain/nature of "${primaryKeyword}".
   - FORBIDDEN HOMONYM KEYWORDS: If reviewing a software/digital service like "impact.com", DO NOT insert hardware tool keywords like impact driver, impact wrench, drill, or impact bits!
2. HUMAN WRITING PERSONA & ABSOLUTE BAN ON AI CLICHÉS:
   - Write from a genuine practitioner's first-person narrative ("In my testing...", "When I used this...").
   - STRICTLY BAN AI CLICHÉS: "In conclusion", "In this article", "It is important to note", "In today's digital landscape", "Furthermore", "Delve", "Tapestry", "I remember the exact moment", "Reality Check", "Final Verdict".
   - DO NOT use generic programmed callout icons like '> 💡 Personal Tip'.
3. AFFILIATE LINK DENSITY LIMIT (MAX 3 TO 4 LINKS TOTAL):
   - Embed affiliate links at most 3 to 4 times across the entire article (1 intro, 1 comparison table, 1 final CTA recommendation). Do NOT hyper-link every line or keyword.
4. Structure & Formatting:
   - H1 title (#), H2 sections (##), H3 subheadings (###).
   - Markdown comparison table between this product and top alternatives.
   - Deep dive breakdown, FAQs for Google snippets, and clear final CTA recommendation.
   - Image placeholders [IMAGE_1] and [IMAGE_2].

${FAQ_SCHEMA_PROMPT_DIRECTIVE}`;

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
      const rawText = data.text || '';
      const articleText = rawText ? ensureFaqSchemaInMarkdown(rawText) : (data.error || (isArabic ? 'حدث خطأ أثناء توليد المقال' : 'Error generating article'));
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
      // FIX v4: real product facts for THIS product — passed into the video
      // prompt so the script uses real price/rating/orders/models instead of
      // inventing them (e.g. a model that does not exist yet).
      const productFacts = [
        campaignData?.primaryKeyword ? `Product: ${campaignData.primaryKeyword}` : '',
        campaignData?.productPrice ? `Real price: ${campaignData.productPrice}` : '',
        campaignData?.productOrigPrice ? `Original price: ${campaignData.productOrigPrice}` : '',
        campaignData?.productRating ? `Buyer rating: ${campaignData.productRating}` : '',
        campaignData?.productOrders ? `Orders: ${campaignData.productOrders}` : '',
        campaignData?.targetUrl ? `Real affiliate link: ${campaignData.targetUrl}` : '',
      ].filter(Boolean).join('\n');
      const prompt = isArabic ? `أنت خبير في خوارزميات الفيديو على منصات YouTube Shorts، TikTok، Instagram Reels، و Rumble.
المهمة: ولد حزمة محتوى فيديو كاملة لتحقيق انتشار فيروسي (Viral Reach) ونسبة نقر عالية (High CTR) ونسبة مشاهدة حتى النهاية (High Retention) بناءً على:
الكلمة المفتاحية الرئيسية: "${primaryKeyword}"
الكلمات المفتاحية المساندة: ${supportingKeywords.join(', ')}
المنصة المستهدفة: ${campaignData.platform || 'YouTube'}
بيانات المنتج الحقيقية — استخدم هذه البيانات فقط للسعر والتقييم والطلبات والموديلات، ولا تخترع أي موديل أو سعر أو نسبة خصم غير موجودة فيها:
${productFacts}

قواعد صدق إلزامية:
1. أغلق كل حلقة مفتوحة: إذا وعدتَ باختبار أو مفاجأة في منتصف السكريبت، يجب أن تظهر نتيجتها في المشهد الأخير قبل الدعوة للشراء.
2. لا تدّعِ أنك جرّبت المنتج أو اختبرته لأسابيع ما لم تُعطَ هذه المعلومة.
3. ممنوع الادعاءات المطلقة مثل "لن يتساقط أبداً" أو "حماية كاملة" — استخدم صيغة "مصمم ليحمي" و "يحافظ على فروه مع العناية".
4. رابط الشراء هو رابط الأفلييت الحقيقي للمنتج فقط، ولا تكتب example.com أبداً.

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
Real product facts — use ONLY these for price, rating, orders and models; never invent a model, price or discount:
${productFacts}

Mandatory honesty rules:
1. Close every open loop: if you promise a test or a reveal mid-script, its result MUST appear in the final scene before the CTA.
2. Never claim you tested the product for weeks unless that fact was given to you.
3. No absolute claims like "never sheds" or "full protection" — use "designed to protect" and "keeps its fur with simple care".
4. The buy link is the product's real affiliate link only — never write example.com.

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
          script: `[0:00-0:05] إذا كنت تبحث عن ${primaryKeyword}، فهذا الفيديو لك.\n[0:05-0:25] هذه أبرز النقاط التي يجب أن تعرفها قبل الشراء.\n[0:25-0:50] الأداء والبطارية وجودة التصنيع تجاوزت كل التوقعات مقارنة بالمنافسين.\n[0:50-1:00] الرابط مع الخصم الحصري في أول تعليق والوصف، لا تفوت العرض!`,
          description: `مراجعة وتجربة حقيقية لـ ${primaryKeyword}. اكتشف المميزات والعيوب وكيف تحصل على أفضل خصم.\n\n🔗 رابط العرض المباشر في أول تعليق.\n\n#${primaryKeyword.replace(/\s+/g, '_')} #مراجعات #عروض`
        };
      } else {
        resultObj = {
          title: `🔥 The Truth About ${primaryKeyword} Nobody Tells You in 2026!`,
          hook: `Stop wasting your money before watching this 60-second breakdown! 🛑`,
          script: `[0:00-0:05] If you're considering ${primaryKeyword}، stop scrolling right now.\n[0:05-0:25] Here are 3 things you must know before buying.\n[0:25-0:50] The performance, build quality, and real-world results completely outperformed alternatives.\n[0:50-1:00] Grab the limited-time discount via the link in my bio/description before it expires!`,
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
      // Real product facts for THIS product — passed into the AI prompt so
      // the generated copy uses the real price/rating/orders instead of
      // inventing specs for every product.
      const productFacts = [
        campaignData?.primaryKeyword ? `Product: ${campaignData.primaryKeyword}` : '',
        campaignData?.productPrice ? `Real price: ${campaignData.productPrice}` : '',
        campaignData?.productOrigPrice ? `Original price: ${campaignData.productOrigPrice}` : '',
        campaignData?.productRating ? `Buyer rating: ${campaignData.productRating}` : '',
        campaignData?.productOrders ? `Orders: ${campaignData.productOrders}` : '',
      ].filter(Boolean).join('\n');
      const prompt = isArabic ? `أنت خبير في تصميم وهندسة صفحات الهبوط التسويقية ذات معدل التحويل العالي (CRO & High-Converting Landing Pages).
المهمة: أنشئ نصوص صفحة هبوط ترويجية (Bridge Page Funnel) قوية تعتمد على أسلوب AIDA و PAS لترويج: "${primaryKeyword}".
الكلمات المستهدفة: ${supportingKeywords.join(', ')}
بيانات المنتج الحقيقية من المتجر — استخدم هذه البيانات فقط للسعر والتقييم والطلبات، ولا تخترع مواصفات غير موجودة فيها:
${productFacts}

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
Real product facts from the store — use ONLY these for price, rating and orders, never invent specs:
${productFacts}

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
          bullet1: campaignData?.productRating ? `تقييم المشترين: ${campaignData.productRating}` : `منتج موثق من المتجر الرسمي`,
          bullet2: campaignData?.productPrice ? `السعر الحالي: ${campaignData.productPrice}` : `سعر مباشر من المتجر الرسمي`,
          bullet3: `منتج أصلي 100% مع شحن موثوق وضمان استرجاع`,
          testimonial: `"كنت متردداً في البداية، لكن بعد التجربة تأكدت أنه يستحق كل فلس. الجودة ممتازة مقارنة بالسعر!"`,
          author: `سامي ر. — مراجع تقني ومشترٍ معتمد ⭐️⭐️⭐️⭐️⭐️`,
          ctaText: `اطلب الآن واستفد من الخصم الحصري قبل نفاد الكمية ←`
        };
      } else {
        resultObj = {
          headline: `Experience Premium Performance with ${primaryKeyword} Without Overpaying`,
          subheadline: `The in-depth testing breakdown that convinced over 10,000+ buyers to upgrade today.`,
          discountText: `🔥 Exclusive Limited-Time 40% Off Discount - Fast Shipping & 30-Day Guarantee`,
          bullet1: campaignData?.productRating ? `Buyer rating: ${campaignData.productRating}` : `Verified product from the official store`,
          bullet2: campaignData?.productPrice ? `Current price: ${campaignData.productPrice}` : `Direct price from the official store`,
          bullet3: `100% genuine product with reliable shipping and return guarantee`,
          testimonial: `"I was skeptical at first, but after 2 weeks of daily use, this completely outperformed premium brands costing 3x as much!"`,
          author: `David S. — Verified Buyer ⭐⭐⭐⭐⭐`,
          ctaText: `Claim Exclusive Discount & Order Now →`
        };
      }
      setLandingResult(resultObj);
    } finally {
      if (resultObj) {
        saveCampaignLanding(
          { productName: primaryKeyword, ...resultObj, targetUrl: campaignData?.targetUrl || campaignBundle?.landing?.targetUrl || '' },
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
                <div className="space-y-4">
                  <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 prose prose-invert max-w-none text-sm leading-relaxed overflow-x-auto text-slate-300">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {articleResult}
                    </ReactMarkdown>
                  </div>

                  {campaignFaqSchema && campaignFaqSchema.hasFaq && (
                    <div className="p-4 bg-slate-950 border border-indigo-500/40 rounded-xl space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold">
                          <HelpCircle className="w-4 h-4 text-emerald-400" />
                          <span>{isArabic ? 'سكيمة الأسئلة الشائعة (FAQ Schema JSON-LD)' : 'FAQ Schema JSON-LD'}</span>
                          <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/30 font-medium">
                            {campaignFaqSchema.faqs.length} {isArabic ? 'أسئلة معتمدة للنتائج المنسقة' : 'Verified FAQ Schema Questions'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href="https://search.google.com/test/rich-results"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] text-indigo-300 hover:text-white bg-slate-900 border border-slate-700 px-2.5 py-1 rounded-lg flex items-center gap-1 transition-colors"
                          >
                            <span>{isArabic ? 'فحص النتائج المنسقة' : 'Test Rich Results'}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              navigator.clipboard.writeText(campaignFaqSchema.scriptTag);
                              setCopiedCampaignFaq(true);
                              setTimeout(() => setCopiedCampaignFaq(false), 2000);
                            }}
                            className="text-[11px] h-7 px-2.5 text-indigo-300 hover:text-white"
                          >
                            {copiedCampaignFaq ? <Check className="w-3 h-3 text-emerald-400 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
                            {copiedCampaignFaq ? (isArabic ? 'تم النسخ!' : 'Copied!') : (isArabic ? 'نسخ JSON-LD' : 'Copy JSON-LD')}
                          </Button>
                        </div>
                      </div>
                      <pre className="text-slate-300 text-xs leading-relaxed border border-slate-800 bg-slate-900/90 p-3 rounded-lg overflow-x-auto max-h-36 font-mono custom-scrollbar">
                        {campaignFaqSchema.scriptTag}
                      </pre>
                    </div>
                  )}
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

  useEffect(() => {
    try {
      const n = sessionStorage.getItem('affili_keywords_niche');
      if (n) setNiche(n);
      const r = sessionStorage.getItem('affili_keywords_results');
      if (r) setResults(JSON.parse(r));
    } catch (e) {
      console.warn('Failed to load keywords state from sessionStorage', e);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && results && results.length > 0) {
      try {
        sessionStorage.setItem('affili_keywords_results', JSON.stringify(results));
      } catch (e) {
        console.warn('Failed to save keywords results to sessionStorage', e);
      }
    }
  }, [results]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem('affili_keywords_niche', niche || '');
      } catch (e) {
        console.warn('Failed to save keywords niche to sessionStorage', e);
      }
    }
  }, [niche]);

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
  const { apiKeys, language, saveCampaignArticle } = useApp();
  const [productUrl, setProductUrl] = useState('');
  const [isFetchingProduct, setIsFetchingProduct] = useState(false);
  const [fetchMsg, setFetchMsg] = useState('');
  const [prompt, setPrompt] = useState(
    campaignData 
      ? `Product/Niche: ${campaignData.primaryKeyword}\nTarget Audience: People looking for the best ${campaignData.primaryKeyword}\nPrimary Focus Keyword: ${campaignData.primaryKeyword}\nSupporting LSI Keywords: ${(campaignData.supportingKeywords || []).join(', ')}`
      : ''
  );
  const [affiliateUrl, setAffiliateUrl] = useState('');
  const [targetKeywords, setTargetKeywords] = useState(
    campaignData ? [campaignData.primaryKeyword, ...(campaignData.supportingKeywords || [])].join(', ') : ''
  );
  const [platform, setPlatform] = useState('My Personal Blog / WordPress');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [copiedResult, setCopiedResult] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isScriptModalOpen, setIsScriptModalOpen] = useState(false);
  const [scriptModalMode, setScriptModalMode] = useState<'article_to_script' | 'video_to_article'>('article_to_script');
  const [publishStatus, setPublishStatus] = useState<{ [key: string]: string }>({});
  const isArabic = language === 'ar';

  const [copiedFaqSchema, setCopiedFaqSchema] = useState(false);
  const [copiedRawJson, setCopiedRawJson] = useState(false);
  const [expandedFaqIndex, setExpandedFaqIndex] = useState<number | null>(null);

  const faqSchemaResult = useMemo(() => {
    return result ? parseFaqsAndSchema(result, { fallbackSubject: prompt || productUrl, language: isArabic ? 'ar' : 'en' }) : null;
  }, [result, prompt, productUrl, isArabic]);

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
          extractedContext += `Primary Focus Keyword: ${campaignData.primaryKeyword}\nSupporting LSI Keywords: ${(campaignData.supportingKeywords || []).join(', ')}`;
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
        const affToUse = affiliateUrl.trim() || ''; // FIX v4: no fake link — empty beats example.com

        promptText = isArabic 
          ? `اكتب مقال مدونة شخصي متكامل باللغة العربية متوافق تماماً مع معايير محركات البحث (SEO) لمدونات ووردبريس.
الموضوع/المنتج: ${prompt}.
الكلمات المفتاحية المستهدفة (SEO): ${kwToUse}.
رابط الأفلييت / الدعوة للشراء: ${affToUse}.

قواعد الكتابة الإلزامية والأسلوب البشري الحقيقي:
1. التزام تام بمجال المنتج وحظر التشتت (حظر الكلمات المشتركة Homonym Ban):
   - يجب أن ترتبط كل كلمة وعنوان وفرع وحجة بالمنتج أو الخدمة المحددة فقط ("${prompt}").
   - حظر مطلق لحشر كلمات غير متعلقة بالنيش (مثال: إذا كان المقال عن منصة Impact.com الرقمية للأفلييت، يُمنع منعاً باتاً حشر كلمات المعدات الصناعية مثل مفك impact driver أو دريل أو wrench!).
2. نبرة بشرية واقعية وحظر كليشيهات الذكاء الاصطناعي:
   - اكتب بصيغة المتكلم ("من واقع تجربتي الشخصية"، "عندما اختبرت هذا في عملي...") بدون جمل مبتذلة.
   - يمنع منعاً باتاً استخدام كليشيهات الـ AI الروبوتية مثل: "في هذا المقال"، "في الختام"، "من الجدير بالذكر"، "في عالمنا الرقمي اليوم"، "علاوة على ذلك"، "دعونا نتعمق"، "أتذكر اللحظة بالتحديد"، "إذا كنت تبحث عن"، "القرار النهائي".
   - تجنب إجبار الأيقونات والوسوم المبرمجة مثل (> 💡 **نصيحة مجربة**). اكتب بفقرات عادية واقتباسات تحريرية طبيعية عند الحاجة.
   - اذكر عيوباً وتحديات واقعية متوازنة للمنتج (مثل صعوبات الاعتماد أو الشروط) لإعفاء المقال من تصنيف الإعلانات المضللة.
3. حد إلزامي لروابط الأفلييت (3 إلى 4 روابط فقط كحد أقصى):
   - ضع رابط الأفلييت (${affToUse}) في 3 إلى 4 مواضع فقط في المقال بأكمله (رابط في المقدمة، رابط في جدول المقارنة، ورابط في الخاتمة). يمنع تكرار الرابط على كل سطر لتجنب عقوبة Thin Affiliate Content من قوقل.
4. تنسيق ماركداون نظيف:
   - # للعنوان الرئيسي (H1)، ## للعناوين (H2)، ### للعناوين الفرعية (H3).
   - قوائم نقطية (-)، جدول مقارنة بتنسيق Markdown، وتحديد وسوم الصور [IMAGE_1] و [IMAGE_2] بين الأقسام.

${FAQ_SCHEMA_PROMPT_DIRECTIVE}`
          : `Write an SEO-optimized, first-person blog post in English for a WordPress site.
Topic/Product: ${prompt}.
Target SEO Keywords: ${kwToUse}.
Target Affiliate Link / CTA URL: ${affToUse}.

CRITICAL MANDATORY DIRECTIVES FOR SEARCH RANKING & HUMAN PASSING:

1. STRICT DOMAIN GROUNDING & HOMONYM BAN (ZERO NICHE CONFUSION):
   - Every single word, paragraph, feature breakdown, comparison, and subheading MUST be 100% strictly relevant to the exact domain/nature of the subject (${prompt}).
   - ABSOLUTELY FORBIDDEN FROM INSERTING HOMONYM KEYWORDS FROM UNRELATED INDUSTRIES!
     * Example: If reviewing "impact.com" (a digital affiliate network/SaaS platform), DO NOT insert hardware tool keywords like impact driver, impact wrench, drill, bits, impact gun, DeWalt, or Milwaukee!
     * Example: If reviewing physical hardware tools, DO NOT insert software/SaaS affiliate platform terms.
   - Maintain 100% semantic relevance strictly focused on the real-world function, features, pricing, and pros/cons of ${prompt}.

2. HUMAN WRITING PERSONA & ABSOLUTE BAN ON AI CLICHÉS & ROBOTIC PATTERNS:
   - Write from a genuine practitioner's first-person perspective ("In my 6 months using this platform...", "When I first configured tracking...", "What stood out during my testing...").
   - STRICTLY BAN ALL AI CLICHÉ OPENERS & ROBOTIC TRANSITION PHRASES:
     - DO NOT USE: "In conclusion", "To conclude", "In summary", "In this article", "It is important to note", "It is worth mentioning", "It is crucial to understand", "In today's digital landscape", "In today's fast-paced world", "Without further ado", "Let's dive in", "Look no further", "Furthermore", "Delve", "Tapestry", "I remember the exact moment", "If you are hunting for...", "is non-negotiable", "Reality Check", "Final Verdict".
   - DO NOT USE PROGRAMMED ICON CALLOUT BOXES like "> 💡 **Personal Tip**:" or "> ⚠️ **Watch Out**:". Use clean Markdown prose with natural editorial blockquotes if needed (> Note:...).
   - Include REAL PRACTICAL NUANCES & BALANCED CRITIQUE: Mention realistic friction points (e.g., for SaaS/Impact.com: strict publisher approval requirements, learning curve for tracking parameters, payment threshold rules; for physical products: real weight, noise level, price).

3. STRICT AFFILIATE LINK DENSITY LIMIT (MAX 3 TO 4 LINKS TOTAL):
   - STRICTLY LIMIT the affiliate hyperlink (${affToUse}) to EXACTLY 3 TO 4 NATURAL PLACEMENTS across the ENTIRE article:
     1. One natural text link in the opening introduction narrative.
     2. One link inside the Markdown summary comparison table.
     3. One final clear Call-To-Action (CTA) link in the final recommendation.
   - DO NOT hyper-link every keyword or insert links in every paragraph. High link density causes Google "Thin Affiliate Content" search penalties.

4. CLEAN BLOG MARKDOWN FORMATTING:
   - Main Blog Title MUST start with # (H1) at the very top.
   - Main section headers MUST start with ## (H2).
   - Sub-sections MUST start with ### (H3).
   - Use bullet points (-) for key specs, pros, and cons.
   - Include a crisp Markdown Comparison Table comparing this option against top alternatives.
   - Insert EXACTLY TWO image placeholders formatted as "[IMAGE_1]" and "[IMAGE_2]" interspersed between major sections.

${FAQ_SCHEMA_PROMPT_DIRECTIVE}`;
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
      const rawOutput = data.text || '';
      const finalArticle = rawOutput ? ensureFaqSchemaInMarkdown(rawOutput, { fallbackSubject: prompt || targetKeywords || productUrl, language: isArabic ? 'ar' : 'en' }) : (data.error || 'Error generating content.');
      setResult(finalArticle);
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
              حملة نشطة: <strong>{campaignData.primaryKeyword}</strong> ({(campaignData.supportingKeywords || []).length + 1} كلمات)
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
            <div className="flex items-center gap-3">
              <Label>Generated Output</Label>
              {result && (
                <WordCountInlineBadge text={result} isArabic={isArabic} />
              )}
            </div>
            {result ? (
              <div className="flex items-center gap-2 flex-wrap">
                <Button 
                  size="sm"
                  onClick={() => {
                    setScriptModalMode('article_to_script');
                    setIsScriptModalOpen(true);
                  }}
                  className="text-xs bg-gradient-to-r from-rose-600 via-purple-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white font-bold h-7 px-2.5 shadow-md flex items-center gap-1"
                >
                  <Video className="w-3 h-3 text-rose-200" />
                  <span>{isArabic ? 'تحويل لسكريبت فيديو 🎬' : 'Convert to Script 🎬'}</span>
                </Button>
                <Button 
                  size="sm"
                  onClick={() => {
                    setScriptModalMode('video_to_article');
                    setIsScriptModalOpen(true);
                  }}
                  className="text-xs bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold h-7 px-2.5 shadow-md flex items-center gap-1"
                >
                  <Youtube className="w-3 h-3 text-rose-300" />
                  <span>{isArabic ? 'تحويل فيديو لمقال 📝' : 'Video to Article 📝'}</span>
                </Button>
                {platform === 'My Personal Blog / WordPress' && (
                  <Button 
                    size="sm" 
                    onClick={() => setIsExportModalOpen(true)}
                    className="text-xs bg-gradient-to-r from-indigo-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold h-7 px-2.5 shadow-md"
                  >
                    <Share2 className="w-3 h-3 mr-1" />
                    <span>{isArabic ? 'تصدير لـ CMS' : 'Export to CMS'}</span>
                  </Button>
                )}
                {faqSchemaResult && faqSchemaResult.hasFaq && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => {
                      navigator.clipboard.writeText(faqSchemaResult.scriptTag);
                      setCopiedFaqSchema(true);
                      setTimeout(() => setCopiedFaqSchema(false), 2000);
                    }}
                    className="text-xs bg-indigo-950/60 border-indigo-500/50 text-indigo-300 hover:bg-indigo-900/60 hover:text-white h-7 px-2.5 flex items-center gap-1 shadow-sm"
                    title={isArabic ? "نسخ سكيمة الأسئلة الشائعة بصيغة JSON-LD" : "Copy FAQ Schema JSON-LD Script Tag"}
                  >
                    {copiedFaqSchema ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> : <HelpCircle className="w-3.5 h-3.5 mr-1 text-amber-300" />}
                    <span>{copiedFaqSchema ? (isArabic ? 'تم نسخ السكيمة!' : 'JSON-LD Copied!') : (isArabic ? 'نسخ FAQ Schema' : 'Copy FAQ Schema')}</span>
                  </Button>
                )}
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleCopyResult}
                  className="text-xs text-indigo-300 hover:text-indigo-200 hover:bg-indigo-950/40 border border-indigo-500/30 h-7 px-2.5"
                >
                  {copiedResult ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 mr-1"/>}
                  {copiedResult ? (isArabic ? 'تم النسخ!' : 'Copied!') : (isArabic ? 'نسخ الكل' : 'Copy All')}
                </Button>
              </div>
            ) : (
              <Button 
                size="sm"
                onClick={() => {
                  setScriptModalMode('video_to_article');
                  setIsScriptModalOpen(true);
                }}
                className="text-xs bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold h-7 px-2.5 shadow-md flex items-center gap-1"
              >
                <Youtube className="w-3 h-3 text-rose-200" />
                <span>{isArabic ? 'تحويل فيديو يوتيوب لمقال 🎬' : 'Convert Video URL to Article 🎬'}</span>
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

        {/* Dedicated FAQ Schema Card in ReviewerSection */}
        {faqSchemaResult && faqSchemaResult.hasFaq && (
          <Card className="bg-slate-900/80 border-indigo-500/40 overflow-hidden shadow-2xl p-0 mt-4 relative md:col-span-2">
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-600 shadow-[0_0_15px_rgba(99,102,241,0.5)]"></div>
            <div className="p-5 flex flex-col gap-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div className="flex items-center gap-2 text-indigo-400">
                  <HelpCircle className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-semibold text-lg text-slate-100">
                    {isArabic ? 'سكيمة الأسئلة الشائعة (FAQ Schema JSON-LD)' : 'FAQ Schema JSON-LD'}
                  </h3>
                  <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-500/30 font-medium flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-300" />
                    <span>{isArabic ? 'مجهز لمقتطفات جوجل (Rich Snippets)' : 'Google Rich Snippet Ready'}</span>
                  </span>
                  <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700 font-mono">
                    {faqSchemaResult.faqs.length} {isArabic ? 'أسئلة معتمدة' : 'Verified Questions'}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <a
                    href="https://search.google.com/test/rich-results"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-indigo-300 hover:text-white bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                  >
                    <span>{isArabic ? 'فحص النتائج المنسقة' : 'Test Rich Results'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(faqSchemaResult.schemaJson);
                      setCopiedRawJson(true);
                      setTimeout(() => setCopiedRawJson(false), 2000);
                    }}
                    className="text-xs border-indigo-500/40 hover:bg-indigo-950/50 text-indigo-300 h-8 px-3 flex items-center gap-1.5"
                  >
                    {copiedRawJson ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-indigo-300" />}
                    <span>{copiedRawJson ? (isArabic ? 'تم نسخ JSON!' : 'JSON Copied!') : (isArabic ? 'نسخ JSON الخام' : 'Copy Raw JSON')}</span>
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(faqSchemaResult.scriptTag);
                      setCopiedFaqSchema(true);
                      setTimeout(() => setCopiedFaqSchema(false), 2000);
                    }}
                    className="text-xs border-indigo-500/50 hover:bg-indigo-900/40 text-indigo-300 h-8 px-3 flex items-center gap-1.5"
                  >
                    {copiedFaqSchema ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedFaqSchema ? (isArabic ? 'تم نسخ السكيمة!' : 'JSON-LD Copied!') : (isArabic ? 'نسخ وسم JSON-LD' : 'Copy JSON-LD Tag')}</span>
                  </Button>
                </div>
              </div>

              {/* Google SERP Interactive Accordion Preview */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold flex items-center justify-between">
                  <span>{isArabic ? 'معاينة المقتطفات في بحث جوجل (Google SERP FAQ Accordion)' : 'Google Search FAQ Rich Snippet Preview'}</span>
                  <span className="text-emerald-400 text-[10px] font-mono">Schema.org/FAQPage Validated ✓</span>
                </div>

                <div className="space-y-1.5 pt-1">
                  {faqSchemaResult.faqs.map((faq, idx) => (
                    <div key={idx} className="border border-slate-800 rounded-lg overflow-hidden bg-slate-900/60">
                      <button
                        type="button"
                        onClick={() => setExpandedFaqIndex(expandedFaqIndex === idx ? null : idx)}
                        className="w-full p-2.5 text-left text-xs font-medium text-slate-200 hover:text-indigo-300 flex items-center justify-between gap-2 transition-colors"
                      >
                        <span className="truncate">{faq.question}</span>
                        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${expandedFaqIndex === idx ? 'rotate-180 text-indigo-400' : ''}`} />
                      </button>
                      {expandedFaqIndex === idx && (
                        <div className="p-2.5 pt-0 text-[11px] text-slate-400 border-t border-slate-800/60 bg-slate-950/40 leading-relaxed font-sans">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Formatted Code Block with Copy Button */}
              <div className="relative group/code">
                <pre className="text-slate-300 text-xs leading-relaxed border border-slate-800 bg-slate-950 p-3.5 rounded-lg overflow-x-auto max-h-48 font-mono custom-scrollbar">
                  {faqSchemaResult.scriptTag}
                </pre>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    navigator.clipboard.writeText(faqSchemaResult.scriptTag);
                    setCopiedFaqSchema(true);
                    setTimeout(() => setCopiedFaqSchema(false), 2000);
                  }}
                  className="absolute top-2 right-2 text-[11px] h-7 px-2.5 bg-slate-900/90 border border-slate-700/80 text-slate-300 hover:text-white hover:bg-slate-800 shadow-md flex items-center gap-1"
                >
                  {copiedFaqSchema ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedFaqSchema ? (isArabic ? 'تم النسخ!' : 'Copied!') : (isArabic ? 'نسخ الكود' : 'Copy Code')}</span>
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>

      <ExportSyncModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        articleText={result}
        defaultTitle={productUrl ? `${productUrl} - Comprehensive In-Depth Review` : ''}
        primaryKeyword={campaignData?.primaryKeyword || productUrl || ''}
      />
      <ArticleToScriptModal
        isOpen={isScriptModalOpen}
        onClose={() => setIsScriptModalOpen(false)}
        articleText={result}
        primaryKeyword={campaignData?.primaryKeyword || productUrl || ''}
        niche={campaignData?.niche || 'General'}
        affiliateUrl={affiliateUrl}
        initialMode={scriptModalMode}
        onArticleGenerated={(newArticle, kw) => {
          setResult(newArticle);
          if (kw) setProductUrl(kw);
          setIsScriptModalOpen(false);
          saveCampaignArticle(
            { rawText: newArticle, parts: [{ type: 'text', content: newArticle }] },
            { primaryKeyword: kw || campaignData?.primaryKeyword || 'Product' }
          );
        }}
      />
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
    const origin = typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://affiliflow-ai.vercel.app';
    const slug = Math.random().toString(36).substring(2, 8);
    const targetUrl = url.trim();
    const encodedTarget = encodeURIComponent(targetUrl);
    const geoCode = geo.toLowerCase().substring(0, 2);
    setCloaked(`${origin}/r/${slug}?url=${encodedTarget}&utm_source=${utmSource}&geo=${geoCode}`);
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
      const origin = typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : 'https://affiliflow-ai.vercel.app';
      const sampleTarget = encodeURIComponent('https://amazon.com/dp/B08N5WRWNW');
      const finalDm = spintaxExpanded.replace('{smart_link}', `${origin}/r/prod_99x?url=${sampleTarget}`);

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
  showProblemHook = true,
  solutionLeft = '💧 ترطيب فوري يدوم 24 ساعة',
  showSolutionLeft = true,
  solutionRight = '🌿 مكونات طبيعية 100% بدون كحول',
  showSolutionRight = true,
  socialProofText = '⭐⭐⭐⭐⭐ 4.9/5 | أكثر من 1,450 مشترٍ موثق',
  showSocialProof = true,
  ctaText = 'اطلب الآن بخصم 40% من رابط البايو ✨',
  showCta = true,
  format,
  visualTheme = 'luxury-oud',
  fontFamily = 'Montserrat, sans-serif',
  fontSize = 30,
  fontWeight = '800',
  textColor = '#FFFFFF',
  bgColor = '#0F172A',
  textYPercent = 10,
  enableParticles = true,
  enableShimmer = true,
}: {
  imageSrc: string;
  hookText: string;
  showProblemHook?: boolean;
  solutionLeft?: string;
  showSolutionLeft?: boolean;
  solutionRight?: string;
  showSolutionRight?: boolean;
  socialProofText?: string;
  showSocialProof?: boolean;
  ctaText?: string;
  showCta?: boolean;
  format: string;
  visualTheme?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  textColor?: string;
  bgColor?: string;
  textYPercent?: number;
  enableParticles?: boolean;
  enableShimmer?: boolean;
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
        aspectClass: 'aspect-[9/16] w-[320px]', // FIX v6: bigger preview — the old 280px looked like a thumbnail
      label: '9:16 Vertical (TikTok / Reels / Story)'
    };
  }, [format]);

  // Pre-seed ambient dust/bokeh particles for stable organic floating motion
  const particlesRef = React.useRef<Array<{ x: number; y: number; r: number; speed: number; phase: number; opacity: number }>>(
    Array.from({ length: 42 }, (_, i) => ({ // FIX v6: denser golden bokeh = richer light
      x: (i * 37) % 450,
      y: (i * 53) % 800,
      r: 1.5 + (i % 4) * 1.2,
      speed: 0.25 + (i % 3) * 0.2,
      phase: i * 0.45,
      opacity: 0.2 + (i % 5) * 0.15
    }))
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const startTime = performance.now();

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

    const durationMs = 12000; // FIX v6: 12s loop = 4 real ad scenes (Hook 0-3s, Solution 3-6s, Proof 6-9s, CTA 9-12s), not everything at once

    const drawFrame = (now: number) => {
      const elapsed = (now - startTime) % durationMs;
      const progress = elapsed / durationMs; // 0.0 to 1.0
      // FIX v6: each overlay lives in its own scene window and fades in/out,
      // so the preview plays like a real ad video instead of a static poster
      // with every text stacked on top of each other.
      const fade = (p: number, s: number, e: number) => {
        const fIn = Math.min(1, Math.max(0, (p - s) / 0.05));
        const fOut = Math.min(1, Math.max(0, (e - p) / 0.05));
        return Math.min(fIn, fOut);
      };
      const hookA = fade(progress, 0.0, 0.32);
      const solA = fade(progress, 0.27, 0.60);
      const proofA = fade(progress, 0.55, 0.85);
      const ctaA = fade(progress, 0.80, 1.01);

      // Ken Burns parameters: continuous smooth cinematic zoom (1.0 -> 1.15 -> 1.0) and subtle pan
      const zoom = 1.0 + Math.sin(progress * Math.PI) * 0.08; // FIX v6: slower, calmer zoom — luxury, not shaky
      const panX = Math.cos(progress * Math.PI * 2) * 6;
      const panY = Math.sin(progress * Math.PI * 2) * 4;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Luxury Theme Background Gradients & Ambient Glow
      const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      let glowColor = 'rgba(236, 72, 153, 0.28)';
      let borderGlow = 'rgba(236, 72, 153, 0.6)';
      let shimmerColor = 'rgba(255, 255, 255, 0.25)';

      if (visualTheme === 'luxury-oud') {
        bgGrad.addColorStop(0, '#1c130b');
        bgGrad.addColorStop(0.5, '#2e1c0c');
        bgGrad.addColorStop(1, '#0a0604');
        glowColor = 'rgba(245, 158, 11, 0.32)';
        borderGlow = 'rgba(245, 158, 11, 0.75)';
        shimmerColor = 'rgba(251, 191, 36, 0.35)';
      } else if (visualTheme === 'lavender-bloom') {
        bgGrad.addColorStop(0, '#2e1065');
        bgGrad.addColorStop(0.5, '#1e1b4b');
        bgGrad.addColorStop(1, '#0f0728');
        glowColor = 'rgba(168, 85, 247, 0.32)';
        borderGlow = 'rgba(192, 132, 252, 0.7)';
        shimmerColor = 'rgba(233, 213, 255, 0.35)';
      } else if (visualTheme === 'fresh-matcha') {
        bgGrad.addColorStop(0, '#052e16');
        bgGrad.addColorStop(0.5, '#064e3b');
        bgGrad.addColorStop(1, '#02140a');
        glowColor = 'rgba(34, 197, 94, 0.32)';
        borderGlow = 'rgba(74, 222, 128, 0.7)';
        shimmerColor = 'rgba(187, 247, 208, 0.35)';
      } else if (visualTheme === 'midnight-sapphire') {
        bgGrad.addColorStop(0, '#082f49');
        bgGrad.addColorStop(0.5, '#0f172a');
        bgGrad.addColorStop(1, '#020617');
        glowColor = 'rgba(14, 165, 233, 0.35)';
        borderGlow = 'rgba(56, 189, 248, 0.75)';
        shimmerColor = 'rgba(224, 242, 254, 0.4)';
      } else {
        // Default cyber dark
        bgGrad.addColorStop(0, '#0f172a');
        bgGrad.addColorStop(0.5, '#1e1b4b');
        bgGrad.addColorStop(1, '#020617');
        glowColor = 'rgba(236, 72, 153, 0.28)';
        borderGlow = 'rgba(236, 72, 153, 0.6)';
        shimmerColor = 'rgba(255, 255, 255, 0.3)';
      }

      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Radial background light glow
      const glowX = canvas.width / 2 + Math.sin(progress * Math.PI * 2) * 25;
      const glowY = canvas.height * 0.45 + Math.cos(progress * Math.PI * 2) * 15;
      const glow = ctx.createRadialGradient(glowX, glowY, 15, glowX, glowY, canvas.width * 0.7);
      glow.addColorStop(0, glowColor);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 2. Floating Ambient Particles / Luxury Mist Bokeh
      if (enableParticles) {
        ctx.save();
        particlesRef.current.forEach((p, idx) => {
          const currentY = (p.y - (elapsed * 0.03 * p.speed)) % canvas.height;
          const adjustedY = currentY < 0 ? currentY + canvas.height : currentY;
          const currentX = (p.x + Math.sin(progress * Math.PI * 2 + p.phase) * 16) % canvas.width;
          const adjustedX = currentX < 0 ? currentX + canvas.width : currentX;
          const pAlpha = p.opacity * (0.6 + Math.sin(progress * Math.PI * 4 + idx) * 0.4);

          ctx.beginPath();
          ctx.arc(adjustedX, adjustedY, p.r, 0, Math.PI * 2);
          ctx.fillStyle = visualTheme === 'luxury-oud' ? `rgba(251, 191, 36, ${pAlpha})` :
                          visualTheme === 'lavender-bloom' ? `rgba(216, 180, 254, ${pAlpha})` :
                          visualTheme === 'fresh-matcha' ? `rgba(134, 239, 172, ${pAlpha})` :
                          visualTheme === 'midnight-sapphire' ? `rgba(186, 230, 253, ${pAlpha})` :
                          `rgba(255, 255, 255, ${pAlpha})`;
          ctx.fill();
        });
        ctx.restore();
      }

      // FIX v6: warm spotlight behind the product — the light that makes
      // the product glow and the viewer want it, instead of a flat dark card.
      // (Drawn here, before the card, using the card geometry below.)
      // 3. Product Image Container Math (Adapts to 9:16, 1:1, 16:9, 2:3)
      const isLandscape = config.width > config.height;
      const isSquare = config.width === config.height;

      const cardW = canvas.width - (isSquare ? 80 : isLandscape ? 120 : 60);
      const cardH = isLandscape ? canvas.height * 0.58 : isSquare ? canvas.height * 0.48 : canvas.height * 0.48;
      const cardX = (canvas.width - cardW) / 2;
      const cardY = isLandscape ? canvas.height * 0.22 : isSquare ? canvas.height * 0.30 : canvas.height * 0.28;

      // Spotlight halo centred on the product card
      {
        const spotX = canvas.width / 2;
        const spotY = cardY + cardH * 0.45;
        const spot = ctx.createRadialGradient(spotX, spotY, 10, spotX, spotY, cardW * 0.85);
        spot.addColorStop(0, glowColor.replace(/0\.\d+\)$/, '0.55)'));
        spot.addColorStop(0.6, glowColor);
        spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = spot;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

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

      // 4. Cinematic 3D Light Sweep / Shimmer Reflection Bar
      if (enableShimmer) {
        ctx.save();
        const shimmerX = cardX - cardW + (progress * (cardW * 3));
        const shimmerGrad = ctx.createLinearGradient(shimmerX, cardY, shimmerX + 90, cardY + cardH);
        shimmerGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        shimmerGrad.addColorStop(0.5, shimmerColor);
        shimmerGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = shimmerGrad;
        ctx.fillRect(cardX, cardY, cardW, cardH);
        ctx.restore();
      }

      // Card border highlight
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = borderGlow;
      ctx.stroke();
      ctx.restore();

      // Convert hex to rgba helper
      const hexToRgba = (hexStr: string, alpha: number = 0.88) => {
        if (!hexStr || !hexStr.startsWith('#')) return `rgba(15, 23, 42, ${alpha})`;
        const r = parseInt(hexStr.slice(1, 3), 16) || 15;
        const g = parseInt(hexStr.slice(3, 5), 16) || 23;
        const b = parseInt(hexStr.slice(5, 7), 16) || 42;
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      };

      // Wrap text helper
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

      // 5. Hook Overlay Text (Problem Hook at Top - High Contrast & Scroll-Stopping)
      if (showProblemHook && hookA > 0) {
        ctx.globalAlpha = hookA;
        const text = hookText || "هل تعاني من ضعف ثبات العطور؟ 😫";
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';

        const userFontSize = fontSize || 28;
        ctx.font = `${fontWeight} ${userFontSize}px ${fontFamily}`;

        const titleY = (canvas.height * (textYPercent ?? 10)) / 100;
        const maxTextWidth = canvas.width - 60;
        const textLines = wrapText(ctx, text, maxTextWidth);
        const lineHeight = userFontSize * 1.22;
        const paddingX = 20;
        const paddingY = 10;

        let maxLineWidth = 0;
        textLines.forEach(line => {
          const m = ctx.measureText(line);
          if (m.width > maxLineWidth) maxLineWidth = m.width;
        });

        const bannerW = Math.min(canvas.width - 24, maxLineWidth + paddingX * 2);
        const bannerH = textLines.length * lineHeight + paddingY * 2;
        const bannerX = (canvas.width - bannerW) / 2;

        // Hook background pill with subtle pulse
        const hookPulse = 1.0 + Math.sin(progress * Math.PI * 4) * 0.02;
        ctx.save();
        ctx.translate(canvas.width / 2, titleY + bannerH / 2);
        ctx.scale(hookPulse, hookPulse);
        ctx.translate(-canvas.width / 2, -(titleY + bannerH / 2));

        ctx.fillStyle = hexToRgba(bgColor, 0.92);
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(bannerX, titleY, bannerW, bannerH, 16);
        } else {
          ctx.rect(bannerX, titleY, bannerW, bannerH);
        }
        ctx.fill();

        ctx.lineWidth = 2;
        ctx.strokeStyle = borderGlow;
        ctx.stroke();

        ctx.fillStyle = textColor || '#FFFFFF';
        ctx.shadowColor = '#000000';
        ctx.shadowBlur = 10;

        textLines.forEach((line, index) => {
          const lineY = titleY + paddingY + index * lineHeight;
          ctx.fillText(line, canvas.width / 2, lineY);
        });
        ctx.restore();
        ctx.restore();
      }

      // 6. Dynamic Problem-Solving Badges (Flying in from Left & Right with Timing)
      // Left Solution Badge (Slides smoothly from left)
      if (showSolutionLeft && solutionLeft && solA > 0) {
        ctx.globalAlpha = solA;
        ctx.save();
        // Timing: reaches peak visibility at 0.2 to 0.9 progress
        const slideInFactor = Math.min(1.0, Math.max(0.0, progress * 4.0));
        const easedX = -150 + slideInFactor * 165;
        const badgeY = cardY + cardH * 0.30;

        ctx.font = `700 13px ${fontFamily}`;
        const metrics = ctx.measureText(solutionLeft);
        const bW = metrics.width + 24;
        const bH = 34;
        const bX = Math.max(14, easedX);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(bX, badgeY, bW, bH, 17);
        } else {
          ctx.rect(bX, badgeY, bW, bH);
        }
        ctx.fill();

        ctx.lineWidth = 1.5;
        ctx.strokeStyle = visualTheme === 'luxury-oud' ? '#f59e0b' : '#38bdf8';
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.shadowBlur = 0;
        ctx.fillText(solutionLeft, bX + 12, badgeY + bH / 2);
        ctx.restore();
      }

      // Right Feature Badge (Slides smoothly from right)
      if (showSolutionRight && solutionRight && solA > 0) {
        ctx.globalAlpha = solA;
        ctx.save();
        const slideInFactorR = Math.min(1.0, Math.max(0.0, (progress - 0.15) * 4.0));
        const badgeY_R = cardY + cardH * 0.62;

        ctx.font = `700 13px ${fontFamily}`;
        const metricsR = ctx.measureText(solutionRight);
        const bW_R = metricsR.width + 24;
        const bH_R = 34;
        const targetX = canvas.width - bW_R - 14;
        const bX_R = canvas.width + 100 - slideInFactorR * (100 + (canvas.width - targetX));

        ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(Math.min(canvas.width - bW_R - 14, bX_R), badgeY_R, bW_R, bH_R, 17);
        } else {
          ctx.rect(Math.min(canvas.width - bW_R - 14, bX_R), badgeY_R, bW_R, bH_R);
        }
        ctx.fill();

        ctx.lineWidth = 1.5;
        ctx.strokeStyle = visualTheme === 'luxury-oud' ? '#fbbf24' : '#ec4899';
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.shadowBlur = 0;
        ctx.fillText(solutionRight, Math.min(canvas.width - bW_R - 14, bX_R) + 12, badgeY_R + bH_R / 2);
        ctx.restore();
      }

      // 7. Social Proof & Verified Buyer Rating Badge (Builds Trust and Confidence)
      if (showSocialProof && socialProofText && proofA > 0) {
        ctx.globalAlpha = proofA;
        ctx.save();
        const proofY = cardY + cardH + 14;
        ctx.font = `700 12px ${fontFamily}`;
        const proofMetrics = ctx.measureText(socialProofText);
        const proofW = Math.min(canvas.width - 32, proofMetrics.width + 28);
        const proofH = 30;
        const proofX = (canvas.width - proofW) / 2;

        const proofPop = 1.0 + Math.sin(progress * Math.PI * 2) * 0.02;
        ctx.save();
        ctx.translate(canvas.width / 2, proofY + proofH / 2);
        ctx.scale(proofPop, proofPop);
        ctx.translate(-canvas.width / 2, -(proofY + proofH / 2));

        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(proofX, proofY, proofW, proofH, 15);
        } else {
          ctx.rect(proofX, proofY, proofW, proofH);
        }
        ctx.fill();

        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
        ctx.stroke();

        ctx.fillStyle = '#fbbf24';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(socialProofText, canvas.width / 2, proofY + proofH / 2);
        ctx.restore();
        ctx.restore();
      }

      // 8. Pulsing High-Converting "Call To Action" Button
      if (showCta && ctaA > 0) {
        ctx.globalAlpha = ctaA;
        ctx.save();
        const ctaY = canvas.height - (isLandscape ? 56 : isSquare ? 62 : 78);
        const pulse = 1.0 + Math.sin(progress * Math.PI * 4) * 0.03;
        const ctaW = (canvas.width * 0.82) * pulse;
        const ctaH = 46;
        const ctaX = (canvas.width - ctaW) / 2;

        const ctaGrad = ctx.createLinearGradient(ctaX, ctaY, ctaX + ctaW, ctaY);
        if (visualTheme === 'luxury-oud') {
          ctaGrad.addColorStop(0, '#d97706');
          ctaGrad.addColorStop(1, '#b45309');
          ctx.shadowColor = 'rgba(217, 119, 6, 0.65)';
        } else if (visualTheme === 'fresh-matcha') {
          ctaGrad.addColorStop(0, '#16a34a');
          ctaGrad.addColorStop(1, '#059669');
          ctx.shadowColor = 'rgba(22, 163, 74, 0.65)';
        } else if (visualTheme === 'midnight-sapphire') {
          ctaGrad.addColorStop(0, '#0284c7');
          ctaGrad.addColorStop(1, '#2563eb');
          ctx.shadowColor = 'rgba(2, 132, 199, 0.65)';
        } else {
          ctaGrad.addColorStop(0, '#db2777');
          ctaGrad.addColorStop(1, '#e11d48');
          ctx.shadowColor = 'rgba(219, 39, 119, 0.65)';
        }

        ctx.fillStyle = ctaGrad;
        ctx.shadowBlur = 16;

        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(ctaX, ctaY, ctaW, ctaH, 23);
        } else {
          ctx.rect(ctaX, ctaY, ctaW, ctaH);
        }
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = `bold 14px ${fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowBlur = 0;
        ctx.fillText(ctaText, canvas.width / 2, ctaY + ctaH / 2);
        ctx.restore();
      }

      // FIX v6: cinematic vignette — darkened edges, bright centre: the
      // product stays the hero and the frame looks like a film, not a poster.
      {
        const vig = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) * 0.35, canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) * 0.75);
        vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vig.addColorStop(1, 'rgba(0, 0, 0, 0.45)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // 9. Video Progress Bar at Top
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fillRect(0, 0, canvas.width, 4);
      ctx.fillStyle = visualTheme === 'luxury-oud' ? '#f59e0b' : visualTheme === 'fresh-matcha' ? '#22c55e' : visualTheme === 'midnight-sapphire' ? '#38bdf8' : '#ec4899';
      ctx.fillRect(0, 0, canvas.width * progress, 4);

      if (isPlaying) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    animId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [
    imageSrc, hookText, showProblemHook, solutionLeft, showSolutionLeft, solutionRight, 
    showSolutionRight, socialProofText, showSocialProof, ctaText, showCta, config, 
    visualTheme, isPlaying, fontFamily, fontSize, fontWeight, textColor, bgColor, 
    textYPercent, enableParticles, enableShimmer
  ]);

  // FIX v6: record the live canvas as a real video file (12s WebM) instead
  // of only a PNG still frame — this is what "extract a video" means.
  const [isRecording, setIsRecording] = useState(false);
  const handleRecordVideo = () => {
    const canvas = canvasRef.current;
    if (!canvas || isRecording) return;
    try {
      const stream = (canvas as HTMLCanvasElement).captureStream(30);
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8_000_000 });
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `cinematic-product-ad-12s-${Date.now()}.webm`;
        link.href = url;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        setIsRecording(false);
      };
      setIsPlaying(true);
      setIsRecording(true);
      rec.start();
      // One full 12s loop, then stop automatically
      setTimeout(() => { if (rec.state !== 'inactive') rec.stop(); }, 12000);
    } catch (e) {
      console.warn('Canvas video recording failed (image may block CORS):', e);
      setIsRecording(false);
    }
  };

  const handleDownloadPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `cinematic-product-ad-${Date.now()}.png`;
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

      {/* FIX v6: scene timeline — the preview is a 12s video with 4 scenes, shown here so it reads as a video, not a poster */}
      <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold">
        {[
          { t: '0:00', l: 'الخطاف' },
          { t: '0:03', l: 'الحل' },
          { t: '0:06', l: 'الدليل' },
          { t: '0:09', l: 'الشراء' },
        ].map((s, i) => (
          <span key={s.t} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-slate-600">›</span>}
            <span className="px-2 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300">{s.t} {s.l}</span>
          </span>
        ))}
        <span className="px-2 py-1 rounded-full bg-pink-600/20 border border-pink-500/40 text-pink-300">12 ثانية</span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          size="sm"
          onClick={handleRecordVideo}
          disabled={isRecording}
          className="bg-pink-600 hover:bg-pink-700 text-white text-xs font-semibold"
        >
          {isRecording ? <RefreshCw className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Video className="w-3.5 h-3.5 mr-1" />}
          {isRecording ? 'جارٍ تسجيل الفيديو (12 ثانية)...' : 'استخراج فيديو حقيقي (WebM ‏12 ثانية)'}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setIsPlaying(!isPlaying)}
          className="text-xs border-slate-700 text-slate-300 hover:bg-slate-800"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5 mr-1 text-pink-400" /> : <Play className="w-3.5 h-3.5 mr-1 text-emerald-400" />}
          {isPlaying ? 'إيقاف مؤقت' : 'تشغيل العرض الحي'}
        </Button>
        <Button
          size="sm"
          onClick={handleDownloadPNG}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
        >
          {downloaded ? <Check className="w-3.5 h-3.5 mr-1 text-white" /> : <ImageIcon className="w-3.5 h-3.5 mr-1" />}
          {downloaded ? 'تم التحميل بنجاح! ✓' : 'تحميل صورة الإعلان (PNG)'}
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
  const { campaignBundle, saveCampaignVideo, apiKeys, language } = useApp();
  const [activeSubTab, setActiveSubTab] = useState<'canvas' | 'pas' | 'prompts'>('canvas');
  const [loading, setLoading] = useState(false);
  const [isScraping, setIsScraping] = useState(false);
  const [isGeneratingPAS, setIsGeneratingPAS] = useState(false);
  const [productUrl, setProductUrl] = useState(() => campaignData?.primaryKeyword || campaignBundle?.primaryKeyword || '');
  const [scrapedImage, setScrapedImage] = useState<string>(() => {
    return campaignBundle?.article?.parts?.find(p => p.type === 'image')?.content || 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1200&q=80';
  });
  const [scrapeSource, setScrapeSource] = useState<string>('');
  const [created, setCreated] = useState(true);

  const isArabic = language === 'ar';

  // Problem-Solution Hook & Overlay Badges
  const [hookText, setHookText] = useState(() => {
    if (campaignBundle?.video?.hook) return campaignBundle.video.hook;
    if (campaignBundle?.video?.title) return campaignBundle.video.title;
    if (campaignData) return isArabic 
      ? `هل تعاني من مشكلة مع ${campaignData.primaryKeyword}؟ هذا هو الحل الجذري! 😱`
      : `Struggling with ${campaignData.primaryKeyword}? Here is the ultimate solution! 😱`;
    return isArabic 
      ? 'هل تعاني من ضعف ثبات العطور وبهتان الرائحة؟ 😫'
      : 'Tired of poor product quality and high prices? 😫';
  });
  const [showProblemHook, setShowProblemHook] = useState(true);

  const [solutionLeft, setSolutionLeft] = useState(() => isArabic ? '💧 ثبات معتق يدوم أكثر من 24 ساعة' : '💧 Premium 24+ Hour Long-Lasting Quality');
  const [showSolutionLeft, setShowSolutionLeft] = useState(true);

  const [solutionRight, setSolutionRight] = useState(() => isArabic ? '🌿 خلاصة طبيعية نقية 100% بدون كحول' : '🌿 100% Pure & Authentic Formula');
  const [showSolutionRight, setShowSolutionRight] = useState(true);

  const [socialProofText, setSocialProofText] = useState(() => isArabic ? '⭐⭐⭐⭐⭐ 4.9/5 | أكثر من 1,450 عميل راضٍ وموثق' : '⭐⭐⭐⭐⭐ 4.9/5 | Over 1,450+ Verified Satisfied Buyers');
  const [showSocialProof, setShowSocialProof] = useState(true);

  const [ctaText, setCtaText] = useState(() => isArabic ? 'اطلب الآن بخصم 40% من الرابط في البايو ✨' : 'Order now with 40% OFF via the link in bio ✨');
  const [showCta, setShowCta] = useState(true);

  const [format, setFormat] = useState(() => campaignBundle?.video?.format || 'TikTok/Reel (9:16)');
  const [visualTheme, setVisualTheme] = useState('luxury-oud');
  const [enableParticles, setEnableParticles] = useState(true);
  const [enableShimmer, setEnableShimmer] = useState(true);

  // Typography & Text Customization States
  const [fontFamily, setFontFamily] = useState('Montserrat, sans-serif');
  const [fontSize, setFontSize] = useState(28);
  const [fontWeight, setFontWeight] = useState('800');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [bgColor, setBgColor] = useState('#0F172A');
  const [textYPercent, setTextYPercent] = useState(10);

  // Script & PAS Strategy State
  const [pasData, setPasData] = useState<{
    problem: string;
    agitation: string;
    solution1: string;
    solution2: string;
    socialProof: string;
    cta: string;
    script: string;
    postAdCopy: string;
  }>(() => isArabic ? {
    problem: 'المشكلة الشائعة: 85% من الناس يعانون من تلاشي رائحة العطر بعد ساعات قليلة أو تسببه في حساسية بالجلد.',
    agitation: 'التفاقم: إهدار مبالغ طائلة على زجاجات تجارية لا تدوم، والشعور بالإحراج في المناسبات الهامة.',
    solution1: 'الحل الأول: تركيبة مركزة من دهن العود المعتق وثبات فائق يدوم 24 ساعة برشة واحدة فقط.',
    solution2: 'الميزة الفريدة: مستخلص نقي 100% بدون أي كحول مضاف، آمن تماماً على البشرة والملابس.',
    socialProof: '⭐⭐⭐⭐⭐ تقييم 4.9/5 بناءً على 1,450+ تقييم حقيقي: "أفضل عطر اشتريته هذا العام، الثبات خيالي!"',
    cta: 'احصل على عبوتك اليوم مع شحن مجاني وخصم 40% لفترة محدودة من الرابط في البايو.',
    script: `[0:00 - 0:05] الخطاف الجاذب (Problem Hook):
"تعبت من العطور اللي تختفي بعد ساعة وتضيع فلوسك عالفاضي؟ 😫"

[0:05 - 0:18] تفاقم المشكلة (Agitation):
"أغلب العطور التجارية مليانة كحول ومواد مخففة تتبخر فوراً وتسيبك محرج بنص اليوم."

[0:18 - 0:38] استعراض الحل والميزات الفائقة (Solution & Features):
"هنا يجي الحل السحري! تركيبة مركزة من العود الطبيعي المعتق، ثبات حقيقي يدوم 24 ساعة متواصلة مع فوحان يأسر الحواس."

[0:38 - 0:48] الدليل الاجتماعي وثقة المشترين (Social Proof):
"أكثر من 1,400 تقييم 5 نجوم وضمان استرجاع كامل لو ما عجبك الثبات!"

[0:48 - 0:60] النداء الفوري لاتخاذ إجراء (Urgent CTA):
"الكمية محدودة جداً! اضغط على الرابط في البايو واطلب الآن بخصم 40% قبل نفاد العرض 🚀"`,
    postAdCopy: `هل تعاني من ضعف ثبات العطور وسرعة تلاشيها؟ 😫💔

أكبر مشكلة تواجه عشاق الأناقة هي إن العطر يختفي بعد ساعة واحدة بس!

الحل وصلك اليوم:
✨ ثبات أسطوري يدوم أكثر من 24 ساعة برشة واحدة
🌿 خلاصة دهن عود نقي 100% خالي تماماً من الكحول
🛡️ ضمان ذهبي للاسترجاع وتوصيل سريع لباب بيتك
⭐ تقييم 4.9/5 من أكثر من 1,450 مشترٍ موثق

🔥 خصم حصري 40% لأول 50 طلب اليوم فقط!
👇 اطلب الآن عبر الرابط في البايو واستمتع بفخامة لا تُنسى
#عطور #عود_فاخر #ثبات_وعطر #عناية #عروض_حصرية`
  } : {
    problem: 'Common Pain Point: 85% of buyers struggle with poor quality products that break or fade after just a few uses.',
    agitation: 'Agitation: Wasting hundreds of dollars on cheap commercial alternatives and feeling frustrated with poor value.',
    solution1: 'Primary Solution: Ultra-durable build quality and high performance that lasts 24+ hours on a single charge.',
    solution2: 'Unique Feature: 100% premium quality tested ingredients/materials, completely safe and certified.',
    socialProof: '⭐⭐⭐⭐⭐ Rated 4.9/5 based on 1,450+ verified reviews: "Best purchase I made this year, amazing quality!"',
    cta: 'Claim your unit today with FREE Shipping and 40% OFF limited-time discount via the link in bio.',
    script: `[0:00 - 0:05] Problem Hook:
"Tired of products that stop working after a week and waste your hard-earned money? 😫"

[0:05 - 0:18] Agitation:
"Most budget options on the market use low-grade materials that break down right when you need them most."

[0:18 - 0:38] Solution & Key Features:
"Here is the game-changer! Premium-grade construction, proven performance, and rock-solid durability tested by real users."

[0:38 - 0:48] Social Proof & Guarantee:
"Over 1,400 5-star reviews plus a 100% money-back guarantee if you are not totally impressed!"

[0:48 - 0:60] Urgent CTA:
"Stock is extremely limited! Tap the link in bio and order now with 40% OFF before the deal expires 🚀"`,
    postAdCopy: `Struggling to find real quality without overpaying? 😫💔

The biggest frustration for smart shoppers is overpaying for products that don't last!

The ultimate solution is here:
✨ Premium durability engineered for maximum performance
🌿 100% authentic, verified materials and build quality
🛡️ 100% Satisfaction Money-Back Guarantee & fast delivery
⭐ Rated 4.9/5 by over 1,450+ verified happy buyers

🔥 Exclusive 40% OFF discount for the first 50 orders today only!
👇 Order now via the link in bio and grab your deal before it's gone
#TechDeals #ProductReview #ExclusiveOffer #BestDeals #Unboxing`
  });

  // Cinematic Prompts Presets
  // --- FIX v5: UGC video styles — one detailed prompt per style, in both
  // languages. The prompt sent to the AI is built from the style the user
  // picks (ugcStyle) and from the program language (isArabic): Arabic UI
  // language => the whole script is written in Arabic, English => English.
  type UgcStyleKey = 'testimonial' | 'unboxing' | 'problem' | 'beforeAfter' | 'demo' | 'comparison' | 'viral' | 'lifestyle';
  const [ugcStyle, setUgcStyle] = useState<UgcStyleKey>('testimonial');
  const ugcStyles: Record<UgcStyleKey, { nameAr: string; nameEn: string; descAr: string; descEn: string; promptAr: string; promptEn: string }> = {
    testimonial: {
      nameAr: '🗣️ تجربة شخصية (Testimonial)',
      nameEn: '🗣️ Personal Testimonial',
      descAr: 'شخص حقيقي يحكي تجربته مع المنتج بصدق، كأنه يوصي صديقاً.',
      descEn: 'A real person honestly shares their experience, like recommending it to a friend.',
      promptAr: `أسلوب الفيديو: تجربة شخصية (UGC Testimonial) بصوت المتكلم بصيغة المتكلم، نبرة صادقة وعفوية كأنه يوصي صديقاً مقرباً، بدون مبالغة إعلانية.
الخطاف (0-5 ثوانٍ): جملة شخصية صادمة من تجربته ("كنت متردداً قبل الشراء، لكن...").
المشاهد: [0-5] الخطاف بوجه المتكلم وهو يمسك المنتج؛ [5-20] ما المشكلة التي كان يعاني منها قبل المنتج؛ [20-40] كيف استخدمه وما الذي لاحظه فعلاً (نتيجة ملموسة واحدة فقط، من بيانات المنتج الحقيقية)؛ [40-50] لمن يناسبه ولمن لا يناسبه بصدق؛ [50-60] دعوة شراء هادئة مع الرابط.
النص على الشاشة: جملة واحدة قصيرة في كل مشهد تلخص ما يُقال. لا تدّعِ تجربة أسابيع ما لم تُعطَ هذه المعلومة.`,
      promptEn: `Video style: personal UGC testimonial, first-person voice, honest and casual tone, like recommending the product to a close friend, no hype.
Hook (0-5s): a personal, surprising line from their experience ("I was hesitant before buying, but...").
Scenes: [0-5] hook, speaker on camera holding the product; [5-20] the problem they had before the product; [20-40] how they used it and one concrete result they actually noticed (from the real product facts only); [40-50] who it suits and who it does not, honestly; [50-60] calm CTA with the link.
On-screen text: one short line per scene summarising what is said. Never claim weeks of testing unless that fact was given.`,
    },
    unboxing: {
      nameAr: '📦 فتح العلبة (Unboxing)',
      nameEn: '📦 Unboxing',
      descAr: 'فتح العلبة أمام الكاميرا، واستعراض كل ما فيها قطعة قطعة.',
      descEn: 'Open the box on camera and show everything inside, piece by piece.',
      promptAr: `أسلوب الفيديو: فتح علبة (UGC Unboxing) — تصوير قريب لليدين والعلبة، إثارة وفضول، "ماذا يوجد داخل العلبة؟".
الخطاف (0-5 ثوانٍ): "وصلني أخيراً! لنفتحه معاً ونرى هل يستحق سعره؟".
المشاهد: [0-5] الخطاف مع العلبة مغلقة؛ [5-15] فتح العلبة وإخراج المنتج ببطء؛ [15-30] استعراض كل قطعة داخل العلبة (الملحقات، الكتيب، الكابل) مع اسم كل قطعة؛ [30-45] أول انطباع: الخامة والوزن والجودة باللمس والنظر؛ [45-60] الحكم النهائي بصراحة + دعوة شراء مع الرابط.
النص على الشاشة: اسم كل قطعة عند ظهورها + السعر الحقيقي. لا تخترع ملحقات غير موجودة في بيانات المنتج.`,
      promptEn: `Video style: UGC unboxing — close-up of hands and the box, curiosity and excitement, "what is inside the box?".
Hook (0-5s): "It finally arrived! Let's open it together — is it worth the price?"
Scenes: [0-5] hook with the sealed box; [5-15] slowly open the box and take the product out; [15-30] show every item inside (accessories, manual, cable) and name each one; [30-45] first impression: material, weight and build quality by touch and look; [45-60] honest final verdict + CTA with the link.
On-screen text: name of each item as it appears + the real price. Never invent accessories that are not in the product facts.`,
    },
    problem: {
      nameAr: '😖 مشكلة وحل (Problem & Solution)',
      nameEn: '😖 Problem & Solution',
      descAr: 'يبدأ بالألم الذي يعاني منه المشاهد، ثم يقدم المنتج كحل.',
      descEn: 'Start with the viewer\u2019s pain, then present the product as the solution.',
      promptAr: `أسلوب الفيديو: مشكلة وحل (PAS) — خطاف ألم قوي في أول 3 ثوانٍ يوقف التمرير.
الخطاف (0-5 ثوانٍ): سؤال يخاطب الألم مباشرة ("هل مللت من...؟").
المشاهد: [0-5] الخطاف؛ [5-20] تفاقم المشكلة: ماذا يخسر المشاهد كل يوم بسببها (وقت/مال/إحراج)؛ [20-40] الحل: المنتج يظهر وكيف يحل المشكلة خطوة بخطوة مع ميزة واحدة مميزة؛ [40-50] دليل اجتماعي: التقييم الحقيقي وعدد الطلبات من بيانات المنتج؛ [50-60] دعوة شراء عاجلة مع الرابط والخصم الحقيقي إن وُجد.
قاعدة إلزامية: إذا وعدتَ باختبار أو نتيجة في منتصف الفيديو، أظهر نتيجتها في المشهد الأخير قبل الدعوة للشراء.`,
      promptEn: `Video style: problem & solution (PAS) — a strong pain hook in the first 3 seconds that stops the scroll.
Hook (0-5s): a question that speaks directly to the pain ("Are you tired of...?").
Scenes: [0-5] hook; [5-20] agitate the problem: what the viewer loses every day because of it (time/money/embarrassment); [20-40] the solution: the product appears and solves the problem step by step, with one standout feature; [40-50] social proof: the real rating and order count from the product facts; [50-60] urgent CTA with the link and the real discount if one exists.
Mandatory rule: if you promise a test or a result mid-video, show its result in the final scene before the CTA.`,
    },
    beforeAfter: {
      nameAr: '🔄 قبل وبعد (Before & After)',
      nameEn: '🔄 Before & After',
      descAr: 'مقارنة واضحة بين الوضع قبل المنتج وبعده.',
      descEn: 'A clear comparison between life before and after the product.',
      promptAr: `أسلوب الفيديو: قبل وبعد (Before & After) — تباين بصري قوي بين الحالتين.
الخطاف (0-5 ثوانٍ): لقطة "قبل" المحبطة أولاً ("هكذا كان وضعي قبل...").
المشاهد: [0-5] حالة "قبل": المشكلة واضحة بصرياً؛ [5-15] لحظة التحول: إدخال المنتج؛ [15-40] حالة "بعد": النتيجة خطوة بخطوة مع لقطات مقارنة جنباً إلى جنب؛ [40-50] الفرق بالأرقام الحقيقية من بيانات المنتج فقط (السعر، التقييم)؛ [50-60] دعوة شراء مع الرابط.
النص على الشاشة: كلمتا "قبل" و"بعد" ظاهرتان بوضوح في كل لقطة مقارنة. لا تخترع نتائج أو أرقاماً غير موجودة في بيانات المنتج.`,
      promptEn: `Video style: before & after — a strong visual contrast between the two states.
Hook (0-5s): the frustrating "before" shot first ("This is how it was before...").
Scenes: [0-5] the "before" state, problem clearly visible; [5-15] the turning point: introducing the product; [15-40] the "after" state: the result step by step, with side-by-side comparison shots; [40-50] the difference, using only real numbers from the product facts (price, rating); [50-60] CTA with the link.
On-screen text: the words "Before" and "After" clearly visible on every comparison shot. Never invent results or numbers that are not in the product facts.`,
    },
    demo: {
      nameAr: '🎬 تجربة المنتج (Live Demo)',
      nameEn: '🎬 Live Demo',
      descAr: 'إظهار المنتج وهو يعمل فعلاً، خطوة بخطوة.',
      descEn: 'Show the product actually working, step by step.',
      promptAr: `أسلوب الفيديو: تجربة حية للمنتج (Live Demo) — الكاميرا تركز على المنتج وهو يعمل، وليس على المتكلم.
الخطاف (0-5 ثوانٍ): "سأجربه أمامك الآن، بدون مونتاج".
المشاهد: [0-5] الخطاف مع المنتج في اليد؛ [5-15] شرح سريع: ماذا يفعل المنتج وكيف يُشغَّل؛ [15-40] التجربة الحية خطوة بخطوة (3 خطوات كحد أقصى)، مع إظهار النتيجة في كل خطوة؛ [40-50] ملخص: أهم ميزتين فقط؛ [50-60] دعوة شراء مع الرابط.
النص على الشاشة: رقم كل خطوة (خطوة 1، خطوة 2...) أثناء تنفيذها. لا تدّعِ نتيجة لم تُظهرها التجربة، ولا تعد بنتيجة في النهاية دون إظهارها.`,
      promptEn: `Video style: live product demo — the camera stays on the product while it works, not on the speaker.
Hook (0-5s): "I'll test it in front of you right now, no editing."
Scenes: [0-5] hook, product in hand; [5-15] quick explanation: what the product does and how to use it; [15-40] the live demo step by step (max 3 steps), showing the result of each step; [40-50] summary: only the two most important features; [50-60] CTA with the link.
On-screen text: the number of each step (Step 1, Step 2...) while it is performed. Never claim a result the demo did not show, and never promise a final result without showing it.`,
    },
    comparison: {
      nameAr: '⚖️ مقارنة (Comparison)',
      nameEn: '⚖️ Comparison',
      descAr: 'المنتج مقابل البديل العادي أو المنافس، نقطة بنقطة.',
      descEn: 'The product vs the ordinary alternative or a competitor, point by point.',
      promptAr: `أسلوب الفيديو: مقارنة (Comparison) — المنتج مقابل البديل العادي، بإنصاف ووضوح.
الخطاف (0-5 ثوانٍ): "هذا المنتج مقابل البديل الرخيص — الفرق سيفاجئك".
المشاهد: [0-5] الخطاف مع المنتجين جنباً إلى جنب؛ [5-20] وجه المقارنة الأول (السعر أو الجودة)؛ [20-35] وجه المقارنة الثاني (الأداء أو التصميم)؛ [35-50] جدول المقارنة: 3 نقاط فقط، مع ذكر نقطة واحدة يتفوق فيها البديل بصدق إن وُجدت؛ [50-60] الخلاصة: لمن يستحق هذا المنتج + دعوة شراء مع الرابط.
النص على الشاشة: جدول مقارنة بسيط (الميزة | هذا المنتج | البديل). استخدم فقط بيانات المنتج الحقيقية؛ لا تخترع مواصفات للمنافس.`,
      promptEn: `Video style: comparison — the product vs the ordinary alternative, fair and clear.
Hook (0-5s): "This product vs the cheap alternative — the difference will surprise you."
Scenes: [0-5] hook with both products side by side; [5-20] first comparison point (price or quality); [20-35] second comparison point (performance or design); [35-50] comparison table: only 3 points, honestly naming one point where the alternative is better if there is one; [50-60] conclusion: who this product is worth it for + CTA with the link.
On-screen text: a simple comparison table (Feature | This product | Alternative). Use only the real product facts; never invent specs for the competitor.`,
    },
    viral: {
      nameAr: '🔥 ترند فيروسي (Viral Trend)',
      nameEn: '🔥 Viral Trend',
      descAr: 'أسلوب سريع وصادم يركب الترند، مناسب لريلز وتيك توك.',
      descEn: 'Fast, punchy, trend-driven style for Reels and TikTok.',
      promptAr: `أسلوب الفيديو: ترند فيروسي (Viral Trend) — إيقاع سريع، جمل قصيرة، قصات سريعة، مناسب لريلز وتيك توك.
الخطاف (0-3 ثوانٍ): جملة صادمة أو سؤال استفزازي يوقف التمرير فوراً.
المشاهد: [0-3] الخطاف؛ [3-15] 3 لقطات سريعة متتالية للمنتج من زوايا مختلفة؛ [15-30] الميزة الأقوى في جملة واحدة لا تُنسى؛ [30-45] رد فعل حقيقي أو نتيجة سريعة؛ [45-60] دعوة شراء قصيرة ومباشرة مع الرابط.
النص على الشاشة: كلمات كبيرة وجريئة، جملة واحدة في كل لقطة. النبرة حماسية لكن بدون ادعاءات مطلقة مثل "الأفضل في العالم" أو "لن يتساقط أبداً".`,
      promptEn: `Video style: viral trend — fast pace, short sentences, quick cuts, made for Reels and TikTok.
Hook (0-3s): a shocking line or provocative question that stops the scroll instantly.
Scenes: [0-3] hook; [3-15] 3 fast consecutive shots of the product from different angles; [15-30] the single strongest feature in one memorable line; [30-45] a genuine reaction or a quick result; [45-60] a short, direct CTA with the link.
On-screen text: big bold words, one line per shot. Energetic tone, but no absolute claims like "the best in the world" or "never sheds".`,
    },
    lifestyle: {
      nameAr: '☕ أسلوب حياة (Lifestyle)',
      nameEn: '☕ Lifestyle',
      descAr: 'المنتج جزء من يوم عادي جميل، بدون أن يبدو إعلاناً.',
      descEn: 'The product as part of a beautiful ordinary day, without feeling like an ad.',
      promptAr: `أسلوب الفيديو: أسلوب حياة (Lifestyle UGC) — المنتج يظهر بشكل طبيعي داخل يوم عادي، بدون أن يبدو إعلاناً مباشراً.
الخطاف (0-5 ثوانٍ): مشهد يومي هادئ وجميل يظهر فيه المنتج بشكل طبيعي.
المشاهد: [0-10] صباح أو لحظة يومية مع المنتج؛ [10-30] المنتج يُستخدم بشكل طبيعي أثناء نشاط يومي (عمل، قهوة، سفر)؛ [30-45] لحظة صغيرة تُظهر فائدته دون شرح طويل؛ [45-60] ذكر خفيف للمنتج والرابط كتوصية شخصية، وليس كإعلان.
النص على الشاشة: قليل جداً، جملة واحدة أو اثنتان فقط طوال الفيديو. النبرة دافئة وهادئة، والبيع غير مباشر.`,
      promptEn: `Video style: lifestyle UGC — the product appears naturally inside an ordinary day, without feeling like a direct ad.
Hook (0-5s): a calm, beautiful everyday scene where the product appears naturally.
Scenes: [0-10] a morning or everyday moment with the product; [10-30] the product used naturally during a daily activity (work, coffee, travel); [30-45] a small moment that shows its benefit without a long explanation; [45-60] a light mention of the product and the link as a personal recommendation, not an ad.
On-screen text: very little — one or two lines in the whole video. Warm, calm tone, indirect selling.`,
    },
  };
  const [selectedPromptPreset, setSelectedPromptPreset] = useState<'oud' | 'skincare' | 'macro' | 'tech' | 'coffee' | 'jewelry'>('oud');
  const [copiedPromptKey, setCopiedPromptKey] = useState<string | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedAdCopy, setCopiedAdCopy] = useState(false);

  const cinematicPresets = {
    oud: {
      name: '🪵 عطور شرقية وفاخرة (Luxury Oud & Amber)',
      imagePrompt: 'Ultra-luxurious perfume bottle nestled between ancient dark natural oud wood branches, warm golden rim lighting, rich amber shadows, photorealistic glass and metallic reflections, 8k resolution, cinematic commercial product photography, 35mm lens --ar 9:16 --v 6.1 --style raw',
      videoPrompt: 'Cinematic slow camera orbit around the luxury perfume bottle, subtle drifting mist particles, warm golden light sweep across the metallic cap and faceted glass bottle, hyper-realistic, ultra-smooth motion, 4k 60fps.',
      cameraSettings: 'Camera: Slow 360 Orbit & Push-in | Lighting: Golden Rim & Specular Flare | Atmosphere: Drifting Bokeh Particles | FPS: 60fps 4K'
    },
    skincare: {
      name: '🌸 مستحضرات عناية وبشرة طبيعية (Floral Skincare)',
      imagePrompt: 'Minimalist purple luxury cosmetic tube centered on a soft pastel surface surrounded by blooming purple freesia flowers, floating delicate soap bubbles, soft studio diffuser lighting, delicate botanical shadows, high-end beauty commercial, 8k --ar 9:16',
      videoPrompt: 'Slow vertical tilt up, flower petals gently swaying in a soft natural breeze, iridescent bubbles slowly rising in the blurred background, ultra-smooth commercial motion, luminous pastel reflection.',
      cameraSettings: 'Camera: Slow Tilt Up & Macro Focus | Lighting: Soft Studio Diffuser | Atmosphere: Floating Soap Bubbles & Swaying Petals'
    },
    macro: {
      name: '💧 ماكرو قطرات الماء والنضارة (Botanical Macro Splash)',
      imagePrompt: 'Extreme macro close-up of a frosted green cosmetic bottle surface with crisp condensation droplets, a single thick glossy water droplet gliding down the text surface, fresh botanical rim lighting, shallow depth of field, 8k --ar 9:16',
      videoPrompt: 'Micro-movement camera tracking the glossy water droplet rolling smoothly down the bottle surface, light refractions shimmering on water droplets, ultra-slow motion 120fps feel, crisp crystal clarity.',
      cameraSettings: 'Camera: Micro Tracking Zoom | Lighting: Crisp Sunbeam Refraction | Atmosphere: Gliding Water Condensation'
    },
    tech: {
      name: '⌚ ساعات ذكية وتيتانيوم إلكتروني (High-Tech Chrono & Watches)',
      imagePrompt: 'Matte black and brushed titanium smartwatch floating above a dark futuristic obsidian rock base, neon cyan and violet edge lighting, ultra-sharp display metrics, volumetric smoke atmosphere, 8k product render --ar 9:16',
      videoPrompt: 'Dynamic slow camera push-in with electric cyan light sweep traversing the glass watchface, floating carbon fiber particles, sleek premium tech showcase.',
      cameraSettings: 'Camera: Dynamic Push-in & Dutch Angle | Lighting: Cyber Neon Edge Glint | Atmosphere: Floating Carbon Dust'
    },
    coffee: {
      name: '☕ قهوة ومشروبات فاخرة (Artisan Espresso & Gourmet)',
      imagePrompt: 'Artisan matte ceramic coffee cup on dark textured slate surrounded by roasted arabica beans, thick golden crema, rich aromatic steam swirling upwards, warm morning cinematic backlight, 8k commercial --ar 9:16',
      videoPrompt: 'Smooth slow-motion close up of swirling aromatic steam rising gracefully from the rich crema, subtle warm sunbeams shifting across the roasted coffee beans.',
      cameraSettings: 'Camera: Slow Pan & Shallow Focus | Lighting: Warm Backlit Sunbeam | Atmosphere: Swirling Aromatic Steam'
    },
    jewelry: {
      name: '💍 مجوهرات ألماس وذهب برّاق (Diamond & Gold Jewelry)',
      imagePrompt: 'Pure 18k solid gold diamond ring resting on deep emerald velvet cushion, prismatic light dispersion creating rainbow caustics, macro jewelry studio lighting, ultra-luxury high jewelry catalogue, 8k --ar 9:16',
      videoPrompt: 'Slow rotating turntable movement, dazzling diamond rainbow sparkles catching the light, golden metallic sheen shimmering across the band, hyper-crisp reflections.',
      cameraSettings: 'Camera: Smooth 360 Turntable | Lighting: Prismatic Gemstone Caustics | Atmosphere: Dazzling Sparkle Flashes'
    }
  };

  const handleCopyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPromptKey(key);
    setTimeout(() => setCopiedPromptKey(null), 2000);
  };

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
        if (data.title) {
          setHookText(language === 'ar' ? `هل تعاني من مشكلة مع ${data.title}؟ الحل الفوري هنا! 😱` : `Struggling with ${data.title}? Here is the instant solution! 😱`);
        }
        setScrapeSource(data.source === 'html_og_metadata' ? 'OG Metadata ✓' : data.source === 'ai_product_scraper' ? 'AI Scraper ✓' : 'Direct Photo ✓');
      }
    } catch (e) {
      console.warn("Product image extraction error:", e);
    } finally {
      setIsScraping(false);
    }
  };

  // AI-Powered PAS Generator (Problem, Agitation, Solution, Trust Badges, Video Script & Ad Copy)
  const handleGeneratePASStrategy = async () => {
    setIsGeneratingPAS(true);
    const isArabic = language === 'ar';
    const targetProduct = campaignData?.primaryKeyword || productUrl || (isArabic ? 'المنتج المميز' : 'Featured Product');
    // FIX v4: same real product facts as generateVideo, so PAS scripts also
    // stop inventing models, prices and discounts.
    const productFacts = [
      campaignData?.primaryKeyword ? `Product: ${campaignData.primaryKeyword}` : '',
      campaignData?.productPrice ? `Real price: ${campaignData.productPrice}` : '',
      campaignData?.productOrigPrice ? `Original price: ${campaignData.productOrigPrice}` : '',
      campaignData?.productRating ? `Buyer rating: ${campaignData.productRating}` : '',
      campaignData?.productOrders ? `Orders: ${campaignData.productOrders}` : '',
      campaignData?.targetUrl ? `Real affiliate link: ${campaignData.targetUrl}` : '',
    ].filter(Boolean).join('\n');

    // FIX v5: the prompt sent to the AI is built from the UGC style the user
    // picked above, in the program language (isArabic). Changing the style
    // in the UI changes this prompt; changing the program language changes
    // the whole script language (Arabic <-> English).
    const ugc = ugcStyles[ugcStyle];
    const ugcPrompt = isArabic ? ugc.promptAr : ugc.promptEn;
    const ugcStyleName = isArabic ? ugc.nameAr : ugc.nameEn;

    try {
      const prompt = isArabic 
        ? `أنت خبير تسويق رقمي وصانع إعلانات فيروسية (Viral Ads Strategist) محترف في علم نفس المشتري وصيغ (PAS: Problem-Agitate-Solve) و (AIDA).
المنتج المستهدف: "${targetProduct}".
بيانات المنتج الحقيقية — استخدم هذه البيانات فقط، ولا تخترع موديلاً أو سعراً أو نسبة خصم:
${productFacts}

قواعد صدق إلزامية: أغلق كل حلقة مفتوحة بنتيجتها قبل الدعوة للشراء، ولا تدّعِ تجربة المنتج لأسابيع ما لم تُعطَ هذه المعلومة، وممنوع الادعاءات المطلقة مثل "لن يتساقط أبداً" أو "حماية كاملة"، ولا تكتب example.com أبداً — رابط الشراء هو رابط الأفلييت الحقيقي فقط.

نوع فيديو UGC المختار: ${ugcStyleName}
اتبع برومبت هذا النوع حرفياً — خطافه ومشاهده ونبرته ودعوته للشراء:
${ugcPrompt}

اكتب كل الحقول (problem و agitation و solution1 و solution2 و socialProof و cta و script و postAdCopy) باللغة العربية فقط، ولا تخلط أي كلمة إنجليزية إلا أسماء المنصات والمنتج.

المطلوب:
1. توليد خطاف جاذب للمشكلة (Problem Hook) يخاطب الألم المباشر للمشاهد ليوقفه عن التمرير في ريلز وتيك توك.
2. حل للمشكلة (Solution 1) يبرز النتيجة الفورية.
3. ميزة فريدة (Solution 2) تضمن الجودة والثقة.
4. دليل اجتماعي وتقييم موثق (Social Proof).
5. نداء لاتخاذ إجراء عاجل مع خصم (Urgent CTA).
6. سيناريو فيديو تفصيلي من 4 مشاهد محددة بالثواني (0-5s, 5-20s, 20-40s, 40-60s).
7. نص بوست إعلاني جذاب لمنصات إنستغرام وتيك توك وفيسبوك يحتوي على إيموجيات وهاشتاغات.

أعد النتيجة بصيغة JSON فقط بهذا التنسيق:
{
  "problem": "...",
  "agitation": "...",
  "solution1": "...",
  "solution2": "...",
  "socialProof": "...",
  "cta": "...",
  "script": "...",
  "postAdCopy": "..."
}`
        : `You are an elite Viral Ads Strategist & CRO Copywriter expert in PAS (Problem-Agitate-Solve) and AIDA frameworks.
Target Product/Niche: "${targetProduct}".
Real product facts — use ONLY these, never invent a model, price or discount:
${productFacts}

Mandatory honesty rules: close every open loop with its result before the CTA, never claim you tested the product for weeks unless given that fact, no absolute claims like "never sheds" or "full protection", and never write example.com — the buy link is the real affiliate link only.

Selected UGC video style: ${ugcStyleName}
Follow this style's prompt exactly — its hook, scenes, tone and CTA:
${ugcPrompt}

Write every field (problem, agitation, solution1, solution2, socialProof, cta, script, postAdCopy) in English only.

Generate:
1. Scroll-stopping Problem Hook addressing pain point directly.
2. Immediate Solution highlight (Solution 1).
3. Unique feature/guarantee (Solution 2).
4. Verified Social Proof badge quote.
5. High-urgency CTA with discount offer.
6. Timestamped 60s Video Script across 4 scenes.
7. Engaging Social Media Post Ad Copy with emojis and hashtags.

Return ONLY pure valid JSON in native ENGLISH:
{
  "problem": "...",
  "agitation": "...",
  "solution1": "...",
  "solution2": "...",
  "socialProof": "...",
  "cta": "...",
  "script": "...",
  "postAdCopy": "..."
}`;

      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          apiKey: apiKeys?.geminiKey || apiKeys?.gemini,
          systemInstruction: isArabic ? 'You are an Elite Video Marketing Director & Conversion Copywriter writing in Arabic. Return pure valid JSON only.' : 'You are an Elite Video Marketing Director & Conversion Copywriter writing in English. Return pure valid JSON only.',
          language
        })
      });

      const json = await res.json();
      if (json.text) {
        let cleanText = json.text.trim();
        if (cleanText.startsWith('```json')) cleanText = cleanText.replace(/```json\n?/, '').replace(/```$/, '');
        else if (cleanText.startsWith('```')) cleanText = cleanText.replace(/```\n?/, '').replace(/```$/, '');

        const parsed = JSON.parse(cleanText);
        setPasData(parsed);

        // Apply directly to canvas overlays
        if (parsed.problem) setHookText(parsed.problem.slice(0, 75));
        if (parsed.solution1) setSolutionLeft(parsed.solution1.slice(0, 45));
        if (parsed.solution2) setSolutionRight(parsed.solution2.slice(0, 45));
        if (parsed.socialProof) setSocialProofText(parsed.socialProof.slice(0, 50));
        if (parsed.cta) setCtaText(parsed.cta.slice(0, 45));

        // Save to campaign bundle
        saveCampaignVideo(
          {
            title: parsed.problem || targetProduct,
            hook: parsed.problem || targetProduct,
            script: parsed.script || '',
            description: parsed.postAdCopy || '',
            format
          },
          {
            primaryKeyword: targetProduct,
            niche: campaignData?.niche,
            supportingKeywords: campaignData?.supportingKeywords
          }
        );
      }
    } catch (e) {
      console.warn("PAS generation fallback to custom rules:", e);
    } finally {
      setIsGeneratingPAS(false);
    }
  };

  const handleApplyPASToCanvas = () => {
    if (pasData.problem) setHookText(pasData.problem.slice(0, 75));
    if (pasData.solution1) setSolutionLeft(pasData.solution1.slice(0, 45));
    if (pasData.solution2) setSolutionRight(pasData.solution2.slice(0, 45));
    if (pasData.socialProof) setSocialProofText(pasData.socialProof.slice(0, 50));
    if (pasData.cta) setCtaText(pasData.cta.slice(0, 45));
    setActiveSubTab('canvas');
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header & Active Campaign Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-pink-400">
              <Video className="w-4 h-4" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white">استوديو الفيديو وصانع الإعلانات السينمائية</h2>
          </div>
          <p className="text-slate-400 text-sm mt-1">
            صمم فيديوهات مبهرة تعتمد على علم نفس المشتري (المشكلة والحل)، مع تأثيرات سينمائية وبرومبتات احترافية لـ Kling AI و Runway.
          </p>
        </div>

        {campaignData && (
          <div className="flex items-center gap-2 bg-pink-950/60 border border-pink-500/40 px-3.5 py-1.5 rounded-xl shadow-sm">
            <Sparkles className="w-4 h-4 text-pink-400 shrink-0 animate-pulse" />
            <span className="text-xs text-pink-200 font-medium">
              منتج الحملة: <strong>{campaignData.primaryKeyword}</strong>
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

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveSubTab('canvas')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            activeSubTab === 'canvas'
              ? 'bg-pink-600/20 text-pink-400 border border-pink-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Play className="w-4 h-4" /> 🎬 المحرر والقماش السينمائي الحي
        </button>

        <button
          onClick={() => setActiveSubTab('pas')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            activeSubTab === 'pas'
              ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Zap className="w-4 h-4" /> 🧠 استراتيجية المشكلة والحل (PAS) وسيناريو الإعلان
        </button>

        <button
          onClick={() => setActiveSubTab('prompts')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            activeSubTab === 'prompts'
              ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Wand2 className="w-4 h-4" /> 💎 برومبتات الفيديو السينمائي (Kling & Runway AI)
        </button>
      </div>

      {/* SUB-TAB 1: LIVE ANIMATED CANVAS & OVERLAYS */}
      {activeSubTab === 'canvas' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Controls Column */}
          <Card className="p-6 space-y-4 bg-slate-900/80 border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-pink-400" /> إعدادات الإعلان وعناصر الإبهار
              </h3>
              <Button
                size="sm"
                variant="outline"
                onClick={handleGeneratePASStrategy}
                disabled={isGeneratingPAS}
                className="text-[11px] h-7 border-pink-500/40 text-pink-300 hover:bg-pink-950/40"
              >
                {isGeneratingPAS ? <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1" /> : <Wand2 className="w-3.5 h-3.5 mr-1" />}
                {isGeneratingPAS ? 'توليد بالـ AI...' : 'ملء ذكي بالـ AI'}
              </Button>
            </div>

            {/* Source Image & Scraper */}
            <div>
              <Label className="text-xs text-slate-300">رابط صورة المنتج أو صفحة البيع</Label>
              <div className="flex gap-2 mt-1">
                <Input 
                  placeholder="رابط أمازون، علي إكسبريس، أو رابط صورة مباشرة..." 
                  value={productUrl}
                  onChange={(e) => setProductUrl(e.target.value)}
                  className="text-xs"
                  onBlur={() => {
                    if (productUrl.startsWith('http')) handleScrapeProductUrl();
                  }}
                />
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleScrapeProductUrl()} 
                  disabled={isScraping}
                  className="shrink-0 border-pink-500/40 text-pink-300 hover:bg-pink-950/40 text-xs"
                >
                  {isScraping ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5 mr-1" />}
                  {isScraping ? 'جلب...' : 'استخراج'}
                </Button>
              </div>
              {scrapeSource && (
                <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1 font-medium">
                  <CheckCircle2 className="w-3 h-3" /> تم استخراج الصورة بنجاح ({scrapeSource})
                </p>
              )}
            </div>

            {/* Format & Theme */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs text-slate-300">أبعاد الفيديو</Label>
                <Select className="mt-1 text-xs" value={format} onChange={(e) => setFormat(e.target.value)}>
                  <option value="TikTok/Reel (9:16)">Reels / TikTok (9:16)</option>
                  <option value="Facebook Square (1:1)">Square / Feed (1:1)</option>
                  <option value="Pinterest Pin (2:3)">Pinterest Pin (2:3)</option>
                  <option value="YouTube Landscape (16:9)">YouTube / Web (16:9)</option>
                </Select>
              </div>

              <div>
                <Label className="text-xs text-slate-300">طابع الإضاءة والخلفية</Label>
                <Select className="mt-1 text-xs" value={visualTheme} onChange={(e) => setVisualTheme(e.target.value)}>
                  <option value="luxury-oud">🪵 عود وفاخر (Amber Gold)</option>
                  <option value="lavender-bloom">🌸 لافندر وزهور (Soft Lilac)</option>
                  <option value="fresh-matcha">💧 ماكرو نباتي (Fresh Dew)</option>
                  <option value="midnight-sapphire">🌌 ياقوتي ليلي (Sapphire Blue)</option>
                  <option value="cyber-dark">⚡ سايبر داكن (Neon Contrast)</option>
                </Select>
              </div>
            </div>

            {/* Problem Hook Input */}
            <div className="space-y-1.5 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-pink-300 flex items-center gap-1">
                  🔴 عبارة خطاف المشكلة (Problem Hook)
                </Label>
                <button
                  type="button"
                  onClick={() => setShowProblemHook(!showProblemHook)}
                  className={`text-[10px] px-2 py-0.5 rounded ${showProblemHook ? 'bg-pink-600/30 text-pink-300' : 'bg-slate-800 text-slate-500'}`}
                >
                  {showProblemHook ? 'مفعّل ✓' : 'معطّل'}
                </button>
              </div>
              <Input 
                placeholder="مثال: تعاني من ضعف ثبات العطور وبهتان الرائحة؟ 😫" 
                value={hookText}
                onChange={(e) => setHookText(e.target.value)}
                className="text-xs border-pink-500/30 focus:border-pink-500"
              />
            </div>

            {/* Flying Solutions Badges */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-sky-300">
                  🟢 الحل المباشر (شارة تنزلق من اليمين)
                </Label>
                <button
                  type="button"
                  onClick={() => setShowSolutionLeft(!showSolutionLeft)}
                  className={`text-[10px] px-2 py-0.5 rounded ${showSolutionLeft ? 'bg-sky-600/30 text-sky-300' : 'bg-slate-800 text-slate-500'}`}
                >
                  {showSolutionLeft ? 'مفعّل ✓' : 'معطّل'}
                </button>
              </div>
              <Input 
                placeholder="مثال: 💧 ثبات معتق يدوم 24 ساعة برشة واحدة" 
                value={solutionLeft}
                onChange={(e) => setSolutionLeft(e.target.value)}
                className="text-xs border-sky-500/30"
              />

              <div className="flex items-center justify-between pt-1">
                <Label className="text-xs font-semibold text-emerald-300">
                  🔵 الميزة الفريدة (شارة تنزلق من اليسار)
                </Label>
                <button
                  type="button"
                  onClick={() => setShowSolutionRight(!showSolutionRight)}
                  className={`text-[10px] px-2 py-0.5 rounded ${showSolutionRight ? 'bg-emerald-600/30 text-emerald-300' : 'bg-slate-800 text-slate-500'}`}
                >
                  {showSolutionRight ? 'مفعّل ✓' : 'معطّل'}
                </button>
              </div>
              <Input 
                placeholder="مثال: 🌿 مستخلص طبيعي نقي 100% بدون كحول" 
                value={solutionRight}
                onChange={(e) => setSolutionRight(e.target.value)}
                className="text-xs border-emerald-500/30"
              />
            </div>

            {/* Social Proof & Rating Badge */}
            <div className="space-y-1.5 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-amber-300 flex items-center gap-1">
                  ⭐ تجارب المشترين وبناء الثقة (Social Proof)
                </Label>
                <button
                  type="button"
                  onClick={() => setShowSocialProof(!showSocialProof)}
                  className={`text-[10px] px-2 py-0.5 rounded ${showSocialProof ? 'bg-amber-600/30 text-amber-300' : 'bg-slate-800 text-slate-500'}`}
                >
                  {showSocialProof ? 'مفعّل ✓' : 'معطّل'}
                </button>
              </div>
              <Input 
                placeholder="مثال: ⭐⭐⭐⭐⭐ 4.9/5 | أكثر من 1,450 مشترٍ موثق" 
                value={socialProofText}
                onChange={(e) => setSocialProofText(e.target.value)}
                className="text-xs border-amber-500/30 text-amber-200"
              />
            </div>

            {/* CTA Button */}
            <div className="space-y-1.5 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-rose-300">
                  ⚡ زر الحث على الشراء (Call To Action)
                </Label>
                <button
                  type="button"
                  onClick={() => setShowCta(!showCta)}
                  className={`text-[10px] px-2 py-0.5 rounded ${showCta ? 'bg-rose-600/30 text-rose-300' : 'bg-slate-800 text-slate-500'}`}
                >
                  {showCta ? 'مفعّل ✓' : 'معطّل'}
                </button>
              </div>
              <Input 
                placeholder="مثال: اطلب الآن بخصم 40% من الرابط في البايو ✨" 
                value={ctaText}
                onChange={(e) => setCtaText(e.target.value)}
                className="text-xs"
              />
            </div>

            {/* Visual FX Toggles */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
              <label className="flex items-center gap-1.5 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={enableParticles}
                  onChange={(e) => setEnableParticles(e.target.checked)}
                  className="rounded border-slate-700 text-pink-600"
                />
                جزيئات إضاءة سينمائية (Bokeh)
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={enableShimmer}
                  onChange={(e) => setEnableShimmer(e.target.checked)}
                  className="rounded border-slate-700 text-pink-600"
                />
                مسح ضوئي ثلاثي الأبعاد (Shimmer)
              </label>
            </div>
          </Card>

          {/* Live Preview Canvas Column */}
          <Card className="p-6 col-span-2 bg-slate-900/90 border-slate-800 flex flex-col items-center justify-center min-h-[500px]">
            <div className="flex flex-col items-center animate-in zoom-in-95 w-full space-y-6">
              <AnimatedCanvasPreview
                imageSrc={scrapedImage}
                hookText={hookText}
                showProblemHook={showProblemHook}
                solutionLeft={solutionLeft}
                showSolutionLeft={showSolutionLeft}
                solutionRight={solutionRight}
                showSolutionRight={showSolutionRight}
                socialProofText={socialProofText}
                showSocialProof={showSocialProof}
                ctaText={ctaText}
                showCta={showCta}
                format={format}
                visualTheme={visualTheme}
                fontFamily={fontFamily}
                fontSize={fontSize}
                fontWeight={fontWeight}
                textColor={textColor}
                bgColor={bgColor}
                textYPercent={textYPercent}
                enableParticles={enableParticles}
                enableShimmer={enableShimmer}
              />
            </div>
          </Card>
        </div>
      )}

      {/* SUB-TAB 2: PAS PROBLEM-AGITATION-SOLVE STRATEGY & AD COPY */}
      {activeSubTab === 'pas' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6 space-y-5 bg-slate-900 border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-semibold text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" /> نموذج الإقناع (PAS Framework)
              </h3>
              <Button
                size="sm"
                onClick={handleGeneratePASStrategy}
                disabled={isGeneratingPAS}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs"
              >
                {isGeneratingPAS ? <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1" /> : <Wand2 className="w-3.5 h-3.5 mr-1" />}
                {isGeneratingPAS ? 'جاري التوليد...' : 'توليد استراتيجية جديدة'}
              </Button>
            </div>

            {/* FIX v5: UGC video style selector — picking a style changes the
                prompt below AND the prompt sent to the AI. The script language
                follows the program language (Arabic <-> English). */}
            <div className="p-4 rounded-xl bg-violet-950/40 border border-violet-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-violet-300 font-bold text-sm flex items-center gap-1">
                  🎬 {isArabic ? 'نوع فيديو UGC' : 'UGC Video Style'}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {isArabic ? 'لغة السكريبت: ' : 'Script language: '}{isArabic ? 'العربية' : 'English'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(ugcStyles) as UgcStyleKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setUgcStyle(key)}
                    className={`p-2.5 rounded-lg border text-right transition-all ${
                      ugcStyle === key
                        ? 'bg-violet-600/30 border-violet-400 text-white shadow-sm'
                        : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:border-violet-500/50'
                    }`}
                  >
                    <span className="block text-xs font-bold">{isArabic ? ugcStyles[key].nameAr : ugcStyles[key].nameEn}</span>
                    <span className="block text-[11px] text-slate-400 mt-0.5 leading-snug">{isArabic ? ugcStyles[key].descAr : ugcStyles[key].descEn}</span>
                  </button>
                ))}
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-semibold text-violet-300">
                    {isArabic ? 'البرومبت الذي سيُرسل للذكاء الاصطناعي لهذا الخيار:' : 'Prompt that will be sent to the AI for this choice:'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(isArabic ? ugcStyles[ugcStyle].promptAr : ugcStyles[ugcStyle].promptEn, 'ugcPrompt')}
                    className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 flex items-center gap-1"
                  >
                    {copiedPromptKey === 'ugcPrompt' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copiedPromptKey === 'ugcPrompt' ? (isArabic ? 'تم النسخ!' : 'Copied!') : (isArabic ? 'نسخ البرومبت' : 'Copy prompt')}
                  </button>
                </div>
                <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-[11px] whitespace-pre-wrap leading-relaxed max-h-[180px] overflow-y-auto">
                  {isArabic ? ugcStyles[ugcStyle].promptAr : ugcStyles[ugcStyle].promptEn}
                </pre>
              </div>
            </div>

            {/* PAS Breakdown Cards */}
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 space-y-1">
                <span className="text-rose-400 font-bold uppercase tracking-wider block">1. المشكلة الصادمة (Problem Hook)</span>
                <p className="text-slate-200 leading-relaxed">{pasData.problem}</p>
              </div>

              <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/30 space-y-1">
                <span className="text-amber-400 font-bold uppercase tracking-wider block">2. تفاقم الألم والشعور بالإهدار (Agitation)</span>
                <p className="text-slate-200 leading-relaxed">{pasData.agitation}</p>
              </div>

              <div className="p-3 rounded-xl bg-sky-950/40 border border-sky-500/30 space-y-1">
                <span className="text-sky-400 font-bold uppercase tracking-wider block">3. الحل الفوري والميزة الفريدة (Solution & Unique Feature)</span>
                <p className="text-slate-200 leading-relaxed">{pasData.solution1}</p>
                <p className="text-slate-300 leading-relaxed mt-1 font-medium">{pasData.solution2}</p>
              </div>

              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 space-y-1">
                <span className="text-emerald-400 font-bold uppercase tracking-wider block">4. الدليل الاجتماعي وبناء الثقة (Social Proof)</span>
                <p className="text-slate-200 leading-relaxed">{pasData.socialProof}</p>
              </div>

              <div className="p-3 rounded-xl bg-pink-950/40 border border-pink-500/30 space-y-1">
                <span className="text-pink-400 font-bold uppercase tracking-wider block">5. الحث على الإجراء الفوري (Urgent Call-To-Action)</span>
                <p className="text-slate-200 leading-relaxed">{pasData.cta}</p>
              </div>
            </div>

            <Button
              className="w-full bg-pink-600 hover:bg-pink-700 text-white text-xs font-semibold"
              onClick={handleApplyPASToCanvas}
            >
              <Sparkles className="w-3.5 h-3.5 mr-1.5" /> تطبيق هذه الاستراتيجية على شاشة الفيديو الحية
            </Button>
          </Card>

          {/* Video Script & Social Post Ad Copy Column */}
          <div className="col-span-2 space-y-6">
            {/* Video Script Card */}
            <Card className="p-6 bg-slate-900 border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="font-semibold text-white flex items-center gap-2">
                    <Video className="w-4 h-4 text-pink-400" /> سيناريو الفيديو القصير (Video Script Breakdown)
                  </h3>
                  <p className="text-xs text-slate-400">مقسم بالثواني لشد الانتباه وضمان أعلى نسبة إكمال ومشاهدة (High Retention Rate).</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleCopyText(pasData.script, 'script')}
                  className="text-xs border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  {copiedPromptKey === 'script' ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                  {copiedPromptKey === 'script' ? 'تم النسخ!' : 'نسخ السيناريو'}
                </Button>
              </div>

              <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono whitespace-pre-wrap leading-relaxed max-h-[300px] overflow-y-auto">
                {pasData.script}
              </pre>
            </Card>

            {/* Social Ad Post Copy Card */}
            <Card className="p-6 bg-slate-900 border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="font-semibold text-white flex items-center gap-2">
                    <Send className="w-4 h-4 text-indigo-400" /> نص المنشور الإعلاني للترويج (Social Ad Copy)
                  </h3>
                  <p className="text-xs text-slate-400">صيغة إعلانية متكاملة للنشر مع الفيديو على إنستغرام وتيك توك وفيسبوك.</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleCopyText(pasData.postAdCopy, 'adCopy')}
                  className="text-xs border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  {copiedPromptKey === 'adCopy' ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                  {copiedPromptKey === 'adCopy' ? 'تم النسخ!' : 'نسخ نص الإعلان'}
                </Button>
              </div>

              <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono whitespace-pre-wrap leading-relaxed max-h-[220px] overflow-y-auto">
                {pasData.postAdCopy}
              </pre>
            </Card>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: CINEMATIC AI VIDEO PROMPTS (KLING AI / RUNWAY GEN-3 / MIDJOURNEY) */}
      {activeSubTab === 'prompts' && (
        <div className="space-y-6">
          {/* Preset Category Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {Object.entries(cinematicPresets).map(([key, item]) => (
              <button
                key={key}
                onClick={() => setSelectedPromptPreset(key as any)}
                className={`p-3 rounded-xl border text-right transition-all flex flex-col justify-between ${
                  selectedPromptPreset === key
                    ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300 shadow-md'
                    : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <span className="text-xs font-bold block truncate">{item.name}</span>
                <span className="text-[10px] text-slate-500 mt-1">برومبت 4K فائق الدقة</span>
              </button>
            ))}
          </div>

          {/* Preset Prompt Details */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Image Generation Prompt Card */}
            <Card className="p-6 bg-slate-900 border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-pink-500/20 text-pink-400 flex items-center justify-center">
                    <ImageIcon className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white text-sm">1. برومبت توليد الصورة (Midjourney / Flux)</h4>
                    <span className="text-[10px] text-slate-400">توليد الصورة الأساسية فائقة الجمالية</span>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleCopyText(cinematicPresets[selectedPromptPreset].imagePrompt, 'imgPrompt')}
                  className="text-xs border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  {copiedPromptKey === 'imgPrompt' ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                  {copiedPromptKey === 'imgPrompt' ? 'تم النسخ!' : 'نسخ'}
                </Button>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-pink-300 font-mono text-xs leading-relaxed max-h-[220px] overflow-y-auto">
                {cinematicPresets[selectedPromptPreset].imagePrompt}
              </div>

              <div className="text-[11px] text-slate-400 space-y-1 bg-slate-950/50 p-2.5 rounded-lg">
                <span className="font-semibold text-slate-300 block">💡 طريقة الاستخدام:</span>
                <p>انسخ هذا البرومبت وضعه في Midjourney v6.1 أو Flux Pro للحصول على زجاجة وخلفية سينمائية لا مثيل لها.</p>
              </div>
            </Card>

            {/* Video Motion Prompt Card */}
            <Card className="p-6 bg-slate-900 border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <Video className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white text-sm">2. برومبت تحريك الفيديو (Kling / Runway Gen-3)</h4>
                    <span className="text-[10px] text-slate-400">تحويل الصورة إلى فيديو إعلاني مبهر</span>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleCopyText(cinematicPresets[selectedPromptPreset].videoPrompt, 'vidPrompt')}
                  className="text-xs border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  {copiedPromptKey === 'vidPrompt' ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                  {copiedPromptKey === 'vidPrompt' ? 'تم النسخ!' : 'نسخ'}
                </Button>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-emerald-300 font-mono text-xs leading-relaxed max-h-[220px] overflow-y-auto">
                {cinematicPresets[selectedPromptPreset].videoPrompt}
              </div>

              <div className="text-[11px] text-slate-400 space-y-1 bg-slate-950/50 p-2.5 rounded-lg">
                <span className="font-semibold text-slate-300 block">💡 طريقة الاستخدام:</span>
                <p>ارفع الصورة المولدة إلى Kling AI Pro في وضع (Image-to-Video) والصق هذا الأمر لتحريك الكاميرا بانسيابية وسحر.</p>
              </div>
            </Card>

            {/* Director Camera Settings */}
            <Card className="p-6 bg-slate-900 border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center">
                    <Sliders className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white text-sm">3. إعدادات الإخراج السينمائي (Director Specs)</h4>
                    <span className="text-[10px] text-slate-400">تكوين الإضاءة وزاوية الكاميرا</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-sky-300 font-mono text-xs leading-relaxed">
                {cinematicPresets[selectedPromptPreset].cameraSettings}
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">حركة الكاميرا (Camera Motion):</span>
                  <span className="text-slate-200 font-medium font-mono">Slow 360 Orbit & Push-in</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">الإضاءة والانعكاس (Lighting):</span>
                  <span className="text-slate-200 font-medium font-mono">Specular Rim & Light Sweep</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">الجودة والتردد (FPS):</span>
                  <span className="text-emerald-400 font-medium font-mono">60fps 4K Ultra-HD</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">أداة رفع الجودة (Upscaler):</span>
                  <span className="text-slate-200 font-medium font-mono">Topaz Video AI / Kling Pro</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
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

  useEffect(() => {
    if (language) setLang(language);
  }, [language]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isScriptModalOpen, setIsScriptModalOpen] = useState(false);
  const [scriptModalMode, setScriptModalMode] = useState<'article_to_script' | 'video_to_article'>('article_to_script');
  const [metaDescription, setMetaDescription] = useState(campaignBundle?.article?.metaDescription || '');
  const [copiedMeta, setCopiedMeta] = useState(false);
  const [faqSchemaResult, setFaqSchemaResult] = useState<FAQSchemaResult | null>(() => {
    const raw = initialArticle || campaignBundle?.article?.rawText || '';
    return raw ? parseFaqsAndSchema(raw) : null;
  });
  const [copiedFaqSchema, setCopiedFaqSchema] = useState(false);
  const [copiedRawJson, setCopiedRawJson] = useState(false);
  const [expandedFaqIndex, setExpandedFaqIndex] = useState<number | null>(null);

  const parseMarkdownParts = useCallback((text: string, currentKeyword: string = '', currentNiche: string = '') => {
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
  }, [productUrl, campaignData?.primaryKeyword, campaignBundle?.primaryKeyword, niche]);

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
        setFaqSchemaResult(parseFaqsAndSchema(initialArticle));
      } else if (!initialArticle && campaignBundle?.article && articleParts.length === 0) {
        if (campaignBundle.article.parts && campaignBundle.article.parts.length > 0) {
          setArticleParts(campaignBundle.article.parts);
        } else if (campaignBundle.article.rawText) {
          setArticleParts(parseMarkdownParts(campaignBundle.article.rawText, campaignBundle.primaryKeyword, campaignBundle.niche));
        }
        if (campaignBundle.article.metaDescription) {
          setMetaDescription(campaignBundle.article.metaDescription);
        }
        if (campaignBundle.article.rawText) {
          setFaqSchemaResult(parseFaqsAndSchema(campaignBundle.article.rawText));
        }
      }
    });
  }, [campaignBundle, initialArticle, campaignData?.primaryKeyword, campaignData?.niche, productUrl, niche, articleParts.length, parseMarkdownParts]);

  const getFormattedArticleText = useCallback(() => {
    const raw = articleParts.map(p => {
      if (p.type === 'image') {
        return `<p dir="ltr" style="text-align: left;"><img src="${p.content}" alt="${p.alt || 'Descriptive keyword for SEO'}" /></p>`;
      }
      return p.content;
    }).join('\n\n');
    return ensureFaqSchemaInMarkdown(raw);
  }, [articleParts]);

  const handleCopy = () => {
    const text = getFormattedArticleText();
    let htmlContent = marked.parse(text) as string;
    // Ensure all links open in new tab and have SEO rel attributes
    htmlContent = htmlContent.replace(/<a /g, '<a target="_blank" rel="noopener nofollow" ');
    
    // Ensure FAQ Schema script tag is included in htmlContent
    const faqData = parseFaqsAndSchema(text);
    if (faqData.hasFaq && !htmlContent.includes('application/ld+json')) {
      htmlContent += `\n${faqData.scriptTag}`;
    }

    // Fallback title if there's no H1 at the very top (though prompt enforces it)
    let finalHtml = htmlContent;
    if (!htmlContent.toLowerCase().includes('<h1')) {
       finalHtml = `<h1>${productUrl || 'Product Review'}</h1>\n${htmlContent}`;
    }

    navigator.clipboard.writeText(finalHtml);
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
      const metaDescriptionDirective = `
GOOGLE META DESCRIPTION & SEARCH INTENT:
At the very end of your response, append a dedicated section for the Google Meta Description formatted EXACTLY like this:
---META_DESCRIPTION---
[Your 150-character meta description here]
---END_META_DESCRIPTION---
The meta description MUST:
- Be strictly around 150 characters.
- Clearly state the problem or pain point the audience is facing.
- Explicitly state that the solution can be found in this article to encourage reading.
- Highlight the exact benefit or value the reader will get.`;

      let prompt = '';
      const languageText = lang === 'ar' ? 'Arabic' : 'English';
      const affiliateLinkText = (targetUrl && targetUrl.trim()) ? targetUrl.trim() : ''; // FIX v4: no fake link — empty beats example.com
      const keywordsList = (targetKeywords && targetKeywords.trim()) ? targetKeywords.trim() : (productUrl || 'Product Review');
      
      if (mode === 'review') {
        let lengthRule = '';
        let targetWordEstimate = 800;
        
        if (wordCount.includes('2500') || wordCount.includes('3000') || wordCount.includes('In-Depth')) {
          targetWordEstimate = 3000;
          lengthRule = `CRITICAL WORD COUNT DIRECTIVE: THIS MUST BE AN EXHAUSTIVE, MEGA IN-DEPTH GUIDE. YOU MUST GENERATE A MASSIVE 4000+ WORD ARTICLE TO SATISFY THE REQUIREMENT.
DO NOT SHORTEN OR SUMMARIZE. Write extensive, highly detailed paragraphs under at least 10 to 14 distinct H2 (##) and H3 (###) subheadings.
You MUST expand each of the following sections with rich hands-on details, technical observations, real-world examples, and deep analysis:
1. Title & Engaging First-Person Story Hook (Personal backstory, testing environment, initial doubts - 400+ words)
2. In-Depth Product Overview & Specifications Breakdown (400+ words)
3. 30-Day Real World Testing & Performance Review (Deep hands-on experience, benchmark tests - 600+ words)
4. Comprehensive Feature-by-Feature Deep Dive (Design, Usability, Performance, Value - 600+ words)
5. Exhaustive Pros & Cons List (Detailed analysis of every single pro and limitation - 400+ words)
6. Markdown Comparison Table & Competitor Analysis (Comparing top 3 alternatives - 400+ words)
7. Who Should Buy This & Who Should Skip It? (Target audience profiling - 300+ words)
8. Pricing, Plans & True Value For Money Assessment (300+ words)
9. Setup, Best Practices & Optimization Tips (Step-by-step walkthrough - 400+ words)
10. Frequently Asked Questions (FAQ) (At least 6-8 detailed Q&A pairs answering real "People Also Ask" queries from Google - 500+ words)
11. Final Verdict & Clear Recommendation (Honest summary + affiliate CTA hyperlink - 300+ words)
WRITE EXTENSIVELY TO FULLY SATISFY THE 4000+ WORDS TARGET TO ENSURE AT LEAST 3000 ACTUAL WORDS ARE DELIVERED. IF YOU WRITE LESS THAN 3000 WORDS, YOU HAVE FAILED YOUR MISSION.`;
        } else if (wordCount.includes('1200') || wordCount.includes('1500') || wordCount.includes('Standard')) {
          targetWordEstimate = 1500;
          lengthRule = `CRITICAL WORD COUNT DIRECTIVE: Target length is a comprehensive 1200 to 1500 word blog post across 6 to 8 detailed H2/H3 sections with rich paragraphs, detailed pros/cons, and comparison tables.`;
        } else {
          targetWordEstimate = 800;
          lengthRule = `CRITICAL WORD COUNT DIRECTIVE: Target length is a focused 600 to 800 word review highlighting core features, hands-on testing, pros/cons, and quick buying advice.`;
        }
        
        const minKws = Math.floor(targetWordEstimate * 0.015);
        const maxKws = Math.floor(targetWordEstimate * 0.025);
        
        prompt = `You are an expert SEO Content Strategist, highly authentic human blogger, and professional Copywriter writing a top-ranking first-person blog review in ${languageText}.

Subject / Target Product: ${productUrl}.
Target Niche / Category: ${niche}.
Target SEO Keywords: ${keywordsList}.
Target Affiliate Link / CTA URL: ${affiliateLinkText}.

CRITICAL MANDATORY DIRECTIVES FOR SEARCH RANKING, HUMAN PASSING, AND GOOGLE EEAT COMPLIANCE:

1. KEYWORD DENSITY CONTROL & ANTI-STUFFING (ABSOLUTE ENFORCEMENT):
   - You are STRICTLY FORBIDDEN from repeating the exact primary keyword phrase more than 4 times.
   - Use the exact primary keyphrase EXACTLY 4 TIMES in the entire article. Place it ONLY in these SEO-approved locations:
     1. Once in the Main Title (H1)
     2. Once in the Introduction paragraph
     3. Once in ONE Subheading (H2)
     4. Once in the Conclusion
   - DO NOT insert the exact long-tail keyword anywhere else in the body paragraphs, lists, or table cells.
   - For all other references in the body text, you MUST use natural synonyms, brand names, or contextual pronouns (e.g., "this platform", "the network", "the system", "this guide").
   - You MUST satisfy Google's Experience, Expertise, Authoritativeness, and Trustworthiness (EEAT) guidelines. Provide original insights, deep analysis, and a realistic evaluation. 

2. STRICT DOMAIN GROUNDING & HOMONYM BAN (ZERO NICHE CONFUSION):
   - Every single word, paragraph, feature breakdown, comparison, and subheading MUST be 100% strictly relevant to the exact domain/nature of the subject (${productUrl}) in the "${niche}" category.
   - ABSOLUTELY FORBIDDEN FROM INSERTING HOMONYM KEYWORDS FROM UNRELATED INDUSTRIES!
   - Maintain 100% semantic relevance strictly focused on the real-world function, features, pricing, and pros/cons of ${productUrl}.

3. HUMAN VOICE & FLOW:
   - Write in an authentic, first-person practitioner tone ("I", "my experience").
   - Vary sentence structures (mix short, medium, and long sentences).
   - STRICTLY BAN ALL AI CLICHÉ OPENERS & ROBOTIC TRANSITION PHRASES:
     - DO NOT USE: "In conclusion", "To conclude", "In summary", "In this article", "It is important to note", "It is worth mentioning", "It is crucial to understand", "In today's digital landscape", "In today's fast-paced world", "Without further ado", "Let's dive in", "Look no further", "Furthermore", "Delve", "Tapestry", "I remember the exact moment", "If you are hunting for...", "is non-negotiable", "Reality Check", "Final Verdict", "testament to".
     - Forbidden Arabic clichés: "في ختام هذا المقال", "في هذا المقال", "من الجدير بالذكر", "من المهم الإشارة إلى", "في عصرنا الرقمي اليوم", "علاوة على ذلك", "دعونا نتعمق", "أتذكر اللحظة بالتحديد", "إذا كنت تبحث عن", "أمر لا تفاوض فيه", "القرار النهائي".
   - DO NOT USE PROGRAMMED ICON CALLOUT BOXES like "> 💡 **Personal Tip**:" or "> ⚠️ **Watch Out**:". Use clean Markdown prose with natural editorial blockquotes if needed (> Note:...).
   - Include REAL PRACTICAL NUANCES & BALANCED CRITIQUE.

4. STRICT AFFILIATE LINK DENSITY LIMIT (MAX 3 TO 4 LINKS TOTAL):
   - STRICTLY LIMIT the affiliate hyperlink (${affiliateLinkText}) to EXACTLY 3 TO 4 NATURAL PLACEMENTS across the ENTIRE article.
   - DO NOT hyper-link every keyword or insert links in every paragraph. High link density causes Google "Thin Affiliate Content" and SPAM penalties.

5. CLEAN BLOG MARKDOWN FORMATTING:
   - Match the target output language strictly with the user's input request language.
   - Main Blog Title MUST start with # (H1) at the very top.
   - Main section headers MUST start with ## (H2) (use 2 to 4 clear headings minimum).
   - Sub-sections MUST start with ### (H3).
   - Use bullet points (-) for key specs, pros, and cons.
   - Include a crisp Markdown Comparison Table where appropriate for conversion optimization (CRO).
   - Insert EXACTLY TWO image placeholders formatted as "[IMAGE_1]" and "[IMAGE_2]" interspersed between major sections.

${lengthRule}
${FAQ_SCHEMA_PROMPT_DIRECTIVE}
${metaDescriptionDirective}
`;
      } else if (mode === 'rewriter') {
        prompt = `You are a humanizing article editor and SEO expert. Rewrite the following text in ${languageText} for a "${niche}" audience into a high-ranking first-person blog post.
Target SEO Keywords: ${keywordsList}.
Target Affiliate Link: ${affiliateLinkText}.

Original Article:
${originalArticle}

CRITICAL REWRITING DIRECTIVES:

1. KEYWORD DENSITY CONTROL & ANTI-STUFFING (ABSOLUTE ENFORCEMENT):
   - You are STRICTLY FORBIDDEN from repeating the exact primary keyword phrase more than 4 times.
   - Use the exact primary keyphrase EXACTLY 4 TIMES in the entire article. Place it ONLY in these SEO-approved locations:
     1. Once in the Main Title (H1)
     2. Once in the Introduction paragraph
     3. Once in ONE Subheading (H2)
     4. Once in the Conclusion
   - DO NOT insert the exact long-tail keyword anywhere else in the body paragraphs, lists, or table cells.
   - For all other references in the body text, you MUST use natural synonyms, brand names, or contextual pronouns (e.g., "this platform", "the network", "the system", "this guide").

2. HUMAN VOICE & FLOW:
   - Rewrite in an authentic, first-person practitioner tone ("I", "my experience").
   - Vary sentence structures (mix short, medium, and long sentences).
   - REMOVE ALL robotic AI clichés ("In conclusion", "In this article", "It is important to note", "In today's digital landscape", "Furthermore", "Delve", "testament to", "final verdict", "في ختام هذا المقال", "في هذا المقال", "من الجدير بالذكر").

3. STRUCTURE & FORMATTING:
   - Format with clean Markdown: # for main title (H1), ## for sections (H2) (use 2 to 4 clear headings minimum), ### for subsections (H3).
   - Include bullet points and a Markdown comparison table where appropriate for conversion optimization (CRO).
   - Match the target output language strictly with the user's input request language.

4. STRICT AFFILIATE LINK LIMIT (EXACTLY 3 TO 4 LINKS TOTAL):
   - Embed affiliate link (${affiliateLinkText}) strictly 3 to 4 times across the entire article in natural spots. DO NOT hyper-link every paragraph to prevent Google spam penalties.
   - Keep image placeholders like [IMAGE_1] and [IMAGE_2].

${FAQ_SCHEMA_PROMPT_DIRECTIVE}
${metaDescriptionDirective}
`;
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

      if (!res.ok) {
        if (data.error && (data.error.includes("exceeded your current quota") || data.error.includes("429") || data.error.includes("RESOURCE_EXHAUSTED"))) {
          setArticleParts([{ type: 'text', content: lang === 'ar' ? '⚠️ لقد استنفدت حصتك المجانية من كلمات Gemini لهذا اليوم (25 مليون رمز). يرجى العودة غداً أو إضافة مفتاح API خاص بك في الإعدادات.' : '⚠️ You have exhausted your daily free Gemini quota (25M tokens). Please come back tomorrow or add your own API key in Settings.' }]);
          setLoading(false);
          return;
        }
        throw new Error(data.error || "Failed to generate");
      }

      let text = data.text || '';
      
      if (mode === 'review' && (wordCount.includes('2500') || wordCount.includes('3000') || wordCount.includes('In-Depth'))) {
        const numWords = text.trim().split(/\s+/).filter((w: string) => w.length > 0).length;
        if (numWords < 2500) {
          const expansionPrompt = `The previous article you generated was only ${numWords} words. The strict requirement is a MASSIVE 3000+ word in-depth guide.
You MUST expand the article below. DO NOT change the existing good content, but INJECT much deeper analysis, more technical details, additional H2/H3 subsections, extended pros/cons, and more real-world examples.
Make it significantly longer and richer.

Here is the current article to expand:
${text}

Return the FULL, EXPANDED Markdown article. DO NOT include conversational wrapper text.`;

          const expandRes = await fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                prompt: expansionPrompt,
                apiKey: apiKeys.geminiKey,
                systemInstruction: lang === 'ar'
                  ? "You are an expert human copywriter and digital marketer writing authentic, high-converting Arabic."
                  : "You are an expert human copywriter and digital marketer writing authentic, high-converting English.",
                language: lang
            })
          });
          const expandData = await expandRes.json();
          if (expandRes.ok && expandData.text) {
             text = expandData.text;
          }
        }
      }

      let metaDesc = '';
      if (text.includes('---META_DESCRIPTION---')) {
        const splitParts = text.split('---META_DESCRIPTION---');
        text = splitParts[0].trim();
        const metaPart = splitParts[1] || '';
        if (metaPart.includes('---END_META_DESCRIPTION---')) {
          metaDesc = metaPart.split('---END_META_DESCRIPTION---')[0].trim();
          text += '\n' + (metaPart.split('---END_META_DESCRIPTION---')[1] || '').trim();
        } else {
          metaDesc = metaPart.trim();
        }
      }
      setMetaDescription(metaDesc);

      // Ensure valid Schema.org FAQPage JSON-LD is embedded in the markdown output
      text = ensureFaqSchemaInMarkdown(text);
      const parsedFaqData = parseFaqsAndSchema(text);
      setFaqSchemaResult(parsedFaqData);

      const parts = parseMarkdownParts(text, productUrl || campaignData?.primaryKeyword, niche);
      setArticleParts(parts);

      const parsedSupportingKeywords = targetKeywords.split(',').map(s => s.trim()).filter(Boolean);
      saveCampaignArticle(
        { rawText: text, parts, mode, wordCount, targetUrl, productUrl, metaDescription: metaDesc },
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
                  className="mt-1 h-32 text-sm font-mono mb-2"
                  value={originalArticle}
                  onChange={(e) => {
                    setOriginalArticle(e.target.value);
                    setArticleParts(parseMarkdownParts(e.target.value));
                  }}
                />
                <WordCountInlineBadge text={originalArticle} isArabic={language === 'ar'} />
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

          <Button 
            type="button"
            variant="outline"
            onClick={() => {
              setScriptModalMode('video_to_article');
              setIsScriptModalOpen(true);
            }}
            className="w-full mt-2.5 border-rose-500/40 text-rose-300 hover:bg-rose-950/40 text-xs font-semibold h-9 flex items-center justify-center gap-1.5"
          >
            <Youtube className="w-3.5 h-3.5 text-rose-400" />
            <span>{language === 'ar' ? 'تحويل فيديو يوتيوب إلى مقال متصدر 🎬' : 'Convert YouTube Video to Article 🎬'}</span>
          </Button>
        </Card>

        <Card className="p-6 col-span-1 lg:col-span-2 bg-slate-900 border-slate-800 min-h-[600px] flex flex-col">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-4 pb-2 border-b border-slate-800">
            <h3 className="font-semibold text-slate-100">Generated Content Preview</h3>
            {articleParts.length > 0 ? (
              <div className="flex items-center gap-2 flex-wrap">
                <Button 
                  onClick={() => {
                    setScriptModalMode('article_to_script');
                    setIsScriptModalOpen(true);
                  }}
                  className="text-xs bg-gradient-to-r from-rose-600 via-purple-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white font-bold shadow-lg shadow-rose-500/20 h-8 px-3 flex items-center gap-1.5"
                >
                  <Video className="w-3.5 h-3.5 text-rose-200" />
                  <span>{language === 'ar' ? 'تحويل المقال إلى سكريبت فيديو 🎬' : 'Convert to Video Script 🎬'}</span>
                </Button>
                <Button 
                  onClick={() => {
                    setScriptModalMode('video_to_article');
                    setIsScriptModalOpen(true);
                  }}
                  className="text-xs bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-600 hover:from-indigo-500 hover:to-rose-500 text-white font-bold shadow-lg shadow-purple-500/20 h-8 px-3 flex items-center gap-1.5"
                >
                  <Youtube className="w-3.5 h-3.5 text-rose-300" />
                  <span>{language === 'ar' ? 'تحويل فيديو يوتيوب إلى مقال 📝' : 'Convert Video URL to Article 📝'}</span>
                </Button>
                <Button 
                  onClick={() => setIsExportModalOpen(true)}
                  className="text-xs bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold shadow-lg shadow-indigo-500/20 h-8 px-3"
                >
                  <Share2 className="w-3.5 h-3.5 mr-1.5" />
                  <span>{language === 'ar' ? 'تصدير ومزامنة مع CMS' : 'Export & Sync to CMS'}</span>
                </Button>
                {faqSchemaResult && faqSchemaResult.hasFaq && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => {
                      navigator.clipboard.writeText(faqSchemaResult.scriptTag);
                      setCopiedFaqSchema(true);
                      setTimeout(() => setCopiedFaqSchema(false), 2000);
                    }}
                    className="text-xs bg-indigo-950/60 border-indigo-500/50 hover:bg-indigo-900/60 text-indigo-300 hover:text-white h-8 px-3 flex items-center gap-1.5 shadow-md"
                    title={language === 'ar' ? "نسخ سكيمة الأسئلة الشائعة بصيغة JSON-LD" : "Copy FAQ Schema JSON-LD Script Tag"}
                  >
                    {copiedFaqSchema ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> : <HelpCircle className="w-3.5 h-3.5 mr-1 text-amber-300" />}
                    <span>{copiedFaqSchema ? (language === 'ar' ? 'تم نسخ السكيمة!' : 'JSON-LD Copied!') : (language === 'ar' ? 'نسخ FAQ Schema' : 'Copy FAQ Schema')}</span>
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={handleCopy} className="text-xs border-slate-700 hover:bg-slate-800 text-slate-300 h-8 px-3">
                  {copied ? <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 mr-1.5" />}
                  {copied ? (language === 'ar' ? 'تم نسخ HTML!' : 'HTML Copied!') : (language === 'ar' ? 'نسخ HTML' : 'Copy HTML')}
                </Button>
              </div>
            ) : (
              <Button 
                onClick={() => {
                  setScriptModalMode('video_to_article');
                  setIsScriptModalOpen(true);
                }}
                className="text-xs bg-gradient-to-r from-rose-600 via-purple-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white font-bold shadow-md shadow-rose-500/20 h-8 px-3 flex items-center gap-1.5"
              >
                <Youtube className="w-3.5 h-3.5 text-rose-200" />
                <span>{language === 'ar' ? 'تحويل فيديو يوتيوب إلى مقال 📝' : 'Convert Video URL to Article 📝'}</span>
              </Button>
            )}
          </div>
          {articleParts.length > 0 && (
            <div className="mb-4 space-y-3">
              <WordCountStatsBar 
                text={articleParts.map(p => p.content).join('\n\n')} 
                isArabic={language === 'ar'}
                targetWordCount={
                  wordCount.includes('2500') || wordCount.includes('3000') || wordCount.includes('In-Depth')
                    ? 2800
                    : wordCount.includes('1200') || wordCount.includes('1500') || wordCount.includes('Standard')
                    ? 1500
                    : 700
                }
              />
              <SEOChecklist 
                text={articleParts.map(p => p.content).join('\n\n')}
                primaryKeyword={productUrl || campaignData?.primaryKeyword || campaignBundle?.primaryKeyword || ''}
                targetKeywords={targetKeywords}
                affiliateUrl={targetUrl}
                targetWordCount={wordCount}
                isArabic={language === 'ar'}
                parts={articleParts}
                onUpdateArticle={(newRawText) => {
                  const updatedParts = parseMarkdownParts(newRawText, productUrl || campaignData?.primaryKeyword || 'Product', niche);
                  setArticleParts(updatedParts);
                  if (saveCampaignArticle) {
                    saveCampaignArticle({ rawText: newRawText, parts: updatedParts });
                  }
                }}
              />
            </div>
          )}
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

        {metaDescription && (
          <Card className="bg-slate-900/50 border-emerald-500/30 overflow-hidden shadow-2xl p-0 animate-in fade-in slide-in-from-bottom-4 relative">
            <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500/80 shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
            <div className="p-5 flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Search className="w-5 h-5" />
                  <h3 className="font-semibold text-lg">Google Meta Description</h3>
                  <span className="text-xs bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30 font-mono ml-2">
                    {metaDescription.length} chars
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(metaDescription);
                    setCopiedMeta(true);
                    setTimeout(() => setCopiedMeta(false), 2000);
                  }}
                  className="text-xs border-emerald-700/50 hover:bg-emerald-900/50 text-emerald-300 h-8 px-3"
                >
                  {copiedMeta ? <Check className="w-3.5 h-3.5 mr-1.5" /> : <Copy className="w-3.5 h-3.5 mr-1.5" />}
                  {copiedMeta ? 'Copied!' : 'Copy Meta Description'}
                </Button>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed border border-slate-700/60 bg-slate-950/60 p-3 rounded-lg shadow-inner font-mono text-emerald-200/90">
                {metaDescription}
              </p>
            </div>
          </Card>
        )}

        {faqSchemaResult && faqSchemaResult.hasFaq && (
          <Card className="bg-slate-900/60 border-indigo-500/40 overflow-hidden shadow-2xl p-0 animate-in fade-in slide-in-from-bottom-4 relative">
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-600 shadow-[0_0_15px_rgba(99,102,241,0.5)]"></div>
            <div className="p-5 flex flex-col gap-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div className="flex items-center gap-2 text-indigo-400">
                  <HelpCircle className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-semibold text-lg text-slate-100">
                    {lang === 'ar' ? 'سكيمة الأسئلة الشائعة (FAQ Schema JSON-LD)' : 'FAQ Schema JSON-LD'}
                  </h3>
                  <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-500/30 font-medium flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-300" />
                    <span>{lang === 'ar' ? 'مجهز لمقتطفات جوجل (Rich Snippets)' : 'Google Rich Snippet Ready'}</span>
                  </span>
                  <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700 font-mono">
                    {faqSchemaResult.faqs.length} {lang === 'ar' ? 'أسئلة' : 'Questions'}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <a
                    href="https://search.google.com/test/rich-results"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-indigo-300 hover:text-white bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                  >
                    <span>{lang === 'ar' ? 'فحص النتائج المنسقة' : 'Test Rich Results'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(faqSchemaResult.schemaJson);
                      setCopiedRawJson(true);
                      setTimeout(() => setCopiedRawJson(false), 2000);
                    }}
                    className="text-xs border-indigo-500/40 hover:bg-indigo-950/50 text-indigo-300 h-8 px-3 flex items-center gap-1.5"
                  >
                    {copiedRawJson ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-indigo-300" />}
                    <span>{copiedRawJson ? (lang === 'ar' ? 'تم نسخ JSON!' : 'JSON Copied!') : (lang === 'ar' ? 'نسخ JSON الخام' : 'Copy Raw JSON')}</span>
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(faqSchemaResult.scriptTag);
                      setCopiedFaqSchema(true);
                      setTimeout(() => setCopiedFaqSchema(false), 2000);
                    }}
                    className="text-xs border-indigo-500/50 hover:bg-indigo-900/40 text-indigo-300 h-8 px-3 flex items-center gap-1.5"
                  >
                    {copiedFaqSchema ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedFaqSchema ? (lang === 'ar' ? 'تم نسخ السكيمة!' : 'JSON-LD Copied!') : (lang === 'ar' ? 'نسخ وسم JSON-LD' : 'Copy JSON-LD Tag')}</span>
                  </Button>
                </div>
              </div>

              {/* Google SERP Interactive Accordion Preview */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold flex items-center justify-between">
                  <span>{lang === 'ar' ? 'معاينة المقتطفات في بحث جوجل (Google SERP FAQ Accordion)' : 'Google Search FAQ Rich Snippet Preview'}</span>
                  <span className="text-emerald-400 text-[10px] font-mono">Schema.org/FAQPage Validated ✓</span>
                </div>

                <div className="space-y-1.5 pt-1">
                  {faqSchemaResult.faqs.map((faq, idx) => (
                    <div key={idx} className="border border-slate-800 rounded-lg overflow-hidden bg-slate-900/60">
                      <button
                        type="button"
                        onClick={() => setExpandedFaqIndex(expandedFaqIndex === idx ? null : idx)}
                        className="w-full p-2.5 text-left text-xs font-medium text-slate-200 hover:text-indigo-300 flex items-center justify-between gap-2 transition-colors"
                      >
                        <span className="truncate">{faq.question}</span>
                        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${expandedFaqIndex === idx ? 'rotate-180 text-indigo-400' : ''}`} />
                      </button>
                      {expandedFaqIndex === idx && (
                        <div className="p-2.5 pt-0 text-[11px] text-slate-400 border-t border-slate-800/60 bg-slate-950/40 leading-relaxed font-sans">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Formatted Code Block with Copy Button */}
              <div className="relative group/code">
                <pre className="text-slate-300 text-xs leading-relaxed border border-slate-800 bg-slate-950 p-3.5 rounded-lg overflow-x-auto max-h-48 font-mono custom-scrollbar">
                  {faqSchemaResult.scriptTag}
                </pre>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    navigator.clipboard.writeText(faqSchemaResult.scriptTag);
                    setCopiedFaqSchema(true);
                    setTimeout(() => setCopiedFaqSchema(false), 2000);
                  }}
                  className="absolute top-2 right-2 text-[11px] h-7 px-2.5 bg-slate-900/90 border border-slate-700/80 text-slate-300 hover:text-white hover:bg-slate-800 shadow-md flex items-center gap-1"
                >
                  {copiedFaqSchema ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedFaqSchema ? (lang === 'ar' ? 'تم النسخ!' : 'Copied!') : (lang === 'ar' ? 'نسخ الكود' : 'Copy Code')}</span>
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>

      <ExportSyncModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        articleText={getFormattedArticleText()}
        defaultTitle={productUrl ? `${productUrl} - Comprehensive In-Depth Review` : ''}
        images={articleParts.filter(p => p.type === 'image').map(p => ({
          url: p.content,
          alt: p.alt,
          category: p.category
        }))}
        primaryKeyword={productUrl || campaignData?.primaryKeyword || campaignBundle?.primaryKeyword || 'Product Review'}
        niche={niche}
      />
      <ArticleToScriptModal
        isOpen={isScriptModalOpen}
        onClose={() => setIsScriptModalOpen(false)}
        articleText={getFormattedArticleText()}
        primaryKeyword={productUrl || campaignData?.primaryKeyword || campaignBundle?.primaryKeyword || 'Product Review'}
        niche={niche}
        affiliateUrl={targetUrl}
        initialMode={scriptModalMode}
        onArticleGenerated={(articleMarkdown, kw) => {
          const kwToUse = kw || productUrl || 'Product Review';
          if (kw) setProductUrl(kw);
          const withFaqSchema = ensureFaqSchemaInMarkdown(articleMarkdown);
          const parsed = parseMarkdownParts(withFaqSchema, kwToUse, niche);
          setArticleParts(parsed);
          setFaqSchemaResult(parseFaqsAndSchema(withFaqSchema));
          setIsScriptModalOpen(false);
          saveCampaignArticle(
            { 
              rawText: withFaqSchema, 
              parts: parsed, 
              targetUrl, 
              productUrl: kwToUse,
              metaDescription: metaDescription 
            },
            { primaryKeyword: kwToUse, niche }
          );
        }}
      />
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
      const targetWords = auditResult.wordCount || 1000;

      const prompt = `Rewrite the following article to improve its SEO score to 100/100.
      Target Keyword: "${keyword}"
      Current Suggestions to fix: ${auditResult.suggestions?.join(', ')}
      
      Ensure you:
      - Add H2/H3 subheadings if missing.
      - Make the sentence length bursty (AI safe).
      - Maintain Markdown formatting and placeholders.
      - CRITICAL ANTI-STUFFING RULE: You are STRICTLY FORBIDDEN from using the exact keyword phrase "${keyword}" more than 4 times. You MUST ensure it appears EXACTLY 4 times in the entire text (H1, Intro, one H2, Conclusion) and REMOVE all other occurrences. Use pronouns or synonyms for all other mentions.
      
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
  const [targetUrl, setTargetUrl] = useState(campaignData?.targetUrl || campaignBundle?.landing?.targetUrl || '');
  const [template, setTemplate] = useState(campaignBundle?.landing?.template || 'review');
  const [productImage, setProductImage] = useState<string>(
    campaignData?.productImage || (campaignBundle as any)?.productImage || 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop&q=80'
  );
  const [productLogo, setProductLogo] = useState<string>(
    (campaignBundle as any)?.productLogo || ''
  );

  // FIX (real product data): real facts for THIS product, from the offer the
  // user selected in the scraper. Before this fix the Launch handler only
  // passed title/image/link, so every landing page fell back to hardcoded
  // earbuds copy (noise cancellation, battery hours, waterproof rating,
  // invented buyer counts and prices).
  const realPrice = campaignData?.productPrice || '';
  const realOrigPrice = campaignData?.productOrigPrice || '';
  const realRating = campaignData?.productRating || '';
  const realOrders = campaignData?.productOrders || '';

  // Scraper State
  const [productScrapeUrl, setProductScrapeUrl] = useState('');
  const [isScrapingProduct, setIsScrapingProduct] = useState(false);
  const [scrapeMsg, setScrapeMsg] = useState('');
  const [smartLinkMsg, setSmartLinkMsg] = useState('');

  // Landing Page Copy States
  const [headline, setHeadline] = useState(() => {
    if (campaignBundle?.landing?.headline) return campaignBundle.landing.headline;
    if (campaignData) return isArabic ? `دليل 2026 الشامل والموثق لـ ${campaignData.primaryKeyword}` : `The Ultimate 2026 Guide to ${campaignData.primaryKeyword}`;
    return isArabic ? 'اكتشف هذا المنتج المميز بجودة موثوقة من المتجر الرسمي' : 'Discover this featured product with trusted quality from the official store';
  });
  const [subheadline, setSubheadline] = useState(() => {
    if (campaignBundle?.landing?.subheadline) return campaignBundle.landing.subheadline;
    if (campaignData) return isArabic ? `المراجعة الصادقة ونتائج الفحص الواقعي ولماذا يتهافت المشترون على ${campaignData.primaryKeyword}.` : `Honest breakdown, real test results, and why ${campaignData.primaryKeyword} is going viral right now.`;
    return realOrders ? (isArabic ? 'المراجعة الصادقة ونتائج الفحص الواقعي — ' + realOrders + ' طلب من المشترين.' : 'Honest breakdown and real test results — ' + realOrders + ' buyer orders.') : (isArabic ? 'المراجعة الصادقة ونتائج الفحص الواقعي لهذا المنتج.' : 'Honest breakdown and real test results for this product.');
  });
  const [discountText, setDiscountText] = useState(() => {
    if (campaignBundle?.landing?.discountText) return campaignBundle.landing.discountText;
    if (realOrigPrice && realPrice) return isArabic ? '🔥 ' + realPrice + ' بدل ' + realOrigPrice + ' — لفترة محدودة' : '🔥 ' + realPrice + ' instead of ' + realOrigPrice + ' — limited time';
    if (realPrice) return isArabic ? '🔥 عرض خاص: ' + realPrice + ' لفترة محدودة' : '🔥 Special offer: ' + realPrice + ' for a limited time';
    return isArabic ? '🔥 عرض خاص لفترة محدودة' : 'Limited-Time Special Offer';
  });
  const [bullet1, setBullet1] = useState(() => campaignBundle?.landing?.bullet1 || (realRating ? (isArabic ? 'تقييم المشترين: ' + realRating + (realOrders ? ' — ' + realOrders + ' طلب' : '') : 'Buyer rating: ' + realRating + (realOrders ? ' — ' + realOrders + ' orders' : '')) : (isArabic ? 'منتج موثق من المتجر الرسمي' : 'Verified product from the official store')));
  const [bullet2, setBullet2] = useState(() => campaignBundle?.landing?.bullet2 || (realPrice ? (isArabic ? 'السعر الحالي: ' + realPrice + (realOrigPrice ? ' بدل ' + realOrigPrice : '') : 'Current price: ' + realPrice + (realOrigPrice ? ' instead of ' + realOrigPrice : '')) : (isArabic ? 'سعر مباشر من المتجر الرسمي' : 'Direct price from the official store')));
  const [bullet3, setBullet3] = useState(() => campaignBundle?.landing?.bullet3 || (isArabic ? 'منتج أصلي 100% مع شحن موثوق وضمان استرجاع' : '100% genuine product with reliable shipping and return guarantee'));
  const [testimonial, setTestimonial] = useState(() => campaignBundle?.landing?.testimonial || (realRating ? (isArabic ? '"قيّم المشترون هذا المنتج بـ ' + realRating + ' من 5."' : '"Buyers rated this product ' + realRating + ' out of 5."') : (isArabic ? '"تجربة شراء موثقة من المتجر الرسمي."' : '"A verified purchase from the official store."')));
  const [author, setAuthor] = useState(() => campaignBundle?.landing?.author || (isArabic ? 'مشترون موثقون ⭐️⭐️⭐️⭐️⭐️' : 'Verified Buyers ⭐⭐⭐⭐⭐'));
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
      feature: isArabic ? 'السعر' : 'Price',
      us: realPrice || (isArabic ? 'سعر المتجر الرسمي' : 'Official store price'),
      others: realOrigPrice || (isArabic ? 'سعر التجزئة المعتاد' : 'Regular retail price')
    },
    {
      feature: isArabic ? 'تقييم المشترين' : 'Buyer Rating',
      us: realRating || '—',
      others: isArabic ? 'بدون تقييم موثق' : 'No verified rating'
    },
    {
      feature: isArabic ? 'عدد الطلبات' : 'Orders',
      us: realOrders || '—',
      others: '—'
    },
    {
      feature: isArabic ? 'المتجر' : 'Store',
      us: isArabic ? 'متجر رسمي موثق' : 'Verified official store',
      others: isArabic ? 'بائع غير موثق' : 'Unverified seller'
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

  const handleCountdownChange = (newMode: '15m' | '1h' | '24h' | 'disabled') => {
    setCountdownMode(newMode);
    if (newMode !== 'disabled') {
      const initialSecs = newMode === '15m' ? 15 * 60 : newMode === '1h' ? 60 * 60 : 24 * 60 * 60;
      setSecondsLeft(initialSecs);
    }
  };

  // Sync Countdown timer
  useEffect(() => {
    if (countdownMode === 'disabled') return;
    const initialSecs = countdownMode === '15m' ? 15 * 60 : countdownMode === '1h' ? 60 * 60 : 24 * 60 * 60;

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
        if (landing.targetUrl) setTargetUrl(landing.targetUrl);
      });
    }
  }, [campaignBundle?.landing]);

  // FIX: sync the selected offer's affiliate link into the buy button.
  // campaignData.targetUrl is set from selectedOffer.link when a campaign
  // is launched (see the Launch handler). Without this, a new campaign
  // kept the stale Amazon placeholder URL instead of the AliExpress link.
  useEffect(() => {
    const incomingUrl = campaignData?.targetUrl || campaignBundle?.landing?.targetUrl;
    if (incomingUrl) setTargetUrl(incomingUrl);
  }, [campaignData?.targetUrl, campaignBundle?.landing?.targetUrl]);

  // FIX (Smart Link): turn the landing page buy-button link into a cloaked
  // Smart Link (/r/<slug>?url=...&utm_source=landing_page&geo=gl), the same
  // format SmartLinksSection generates. The destination stays the exact
  // affiliate URL already in targetUrl (e.g. the AliExpress deep link with
  // your Tracking ID) — the Smart Link only cloaks it and adds tracking.
  // NOTE: this program's Smart Link does NOT switch stores per country;
  // it forwards to the one destination URL. Commission from any country
  // works because the AliExpress link itself is global, not because the
  // Smart Link changes store. True per-country store switching would need
  // a /r/ route that picks a destination by visitor country (or a service
  // like Amazon OneLink / Geniuslink for Amazon locales).
  const generateSmartLinkForLanding = () => {
    const current = (targetUrl || '').trim();
    if (!current) return;
    if (current.includes('/r/')) {
      setSmartLinkMsg(isArabic ? 'هذا الرابط ذكي بالفعل — لا حاجة لتحويله مرة أخرى.' : 'This is already a Smart Link — no need to convert it again.');
      return;
    }
    const origin = typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://affiliflow-ai.vercel.app';
    const slug = Math.random().toString(36).substring(2, 8);
    const smartLink = `${origin}/r/${slug}?url=${encodeURIComponent(current)}&utm_source=landing_page&geo=gl`;
    setTargetUrl(smartLink);
    setSmartLinkMsg(isArabic ? '✓ تم تحويل زر الشراء إلى رابط ذكي — سيُحفظ مع صفحة الهبوط.' : '✓ Buy button converted to a Smart Link — it will be saved with the landing page.');
  };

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

        if (data.image) {
          setProductImage(data.image);
        }
        if (data.logo) {
          setProductLogo(data.logo);
        }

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
    
    ${productLogo ? `
    <!-- Brand / Store Logo Header -->
    <div class="flex items-center justify-between border-b border-slate-800/80 pb-3">
      <img src="${productLogo}" alt="Brand Logo" class="h-7 object-contain max-w-[140px] rounded" />
      <span class="text-[11px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
        <span>✓</span> <span>${isArabic ? 'متجر معتمد وموثق' : 'Verified Official Store'}</span>
      </span>
    </div>` : ''}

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

    <!-- Headline & Subheadline -->
    <div class="space-y-2">
      <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
        ${headline}
      </h1>
      <p class="text-slate-400 text-sm sm:text-base leading-relaxed">
        ${subheadline}
      </p>
    </div>

    ${productImage ? `
    <!-- Product Real Hero Visual Media -->
    <div class="relative w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-inner group">
      <img 
        src="${productImage}" 
        alt="${productName}" 
        class="w-full max-h-[360px] object-cover sm:object-contain bg-slate-950/80 rounded-2xl transition-transform duration-500 group-hover:scale-105"
      />
      <div class="absolute top-3 right-3 bg-slate-900/90 backdrop-blur-md border border-emerald-500/30 text-emerald-400 text-xs px-3 py-1.5 rounded-full font-bold flex items-center gap-1.5 shadow-lg">
        <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        <span>${isArabic ? 'منتج أصلي 100%' : '100% Authentic Product'}</span>
      </div>
      ${discountText ? `
      <div class="absolute bottom-3 left-3 bg-rose-600/90 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-xl font-extrabold shadow-lg">
        ${discountText}
      </div>` : ''}
    </div>` : ''}

    <!-- Rating & Social Score -->
    <div class="flex items-center gap-2 text-xs text-slate-300 py-1 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
      <div class="flex text-amber-400">
        <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
      </div>
      <span class="font-bold text-white">${realRating || '4.9 / 5.0'}</span>
      <span class="text-slate-400">• (${realOrders ? (isArabic ? realOrders + ' طلب موثق من المشترين' : realOrders + ' verified buyer orders') : (isArabic ? 'تقييم موثق من المشترين' : 'Verified buyer reviews')})</span>
    </div>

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
            <Button
              onClick={generateSmartLinkForLanding}
              disabled={!targetUrl || targetUrl.includes('/r/')}
              className="mt-2 w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs shrink-0 px-3"
            >
              <Link2 className="w-3.5 h-3.5 mr-1" />
              {isArabic ? 'حوّل زر الشراء إلى رابط ذكي (Smart Link)' : 'Convert Buy Button to Smart Link'}
            </Button>
            {smartLinkMsg && (
              <p className="text-[11px] font-medium text-emerald-400 mt-1.5">{smartLinkMsg}</p>
            )}
            <p className="text-[11px] text-slate-500 mt-1">
              {isArabic ? 'يحول رابط الأفلييت الحالي إلى رابط مختصر /r/ مع تتبع، ويبقى الوجهة نفس رابط المنتج (AliExpress مع Tracking ID الخاص بك).' : 'Turns the current affiliate URL into a cloaked /r/ link with tracking; the destination stays the same product URL (AliExpress with your Tracking ID).'}
            </p>
          </div>

          <div>
            <Label className="text-xs">Funnel Template Style</Label>
            <Select value={template} onChange={e => setTemplate(e.target.value)} className="mt-1 text-xs">
              <option value="review">Honest Review & Value Bridge (High Trust)</option>
              <option value="scarcity">Urgency & Flash Discount (High Impulse)</option>
              <option value="comparison">Product vs Competitors Matrix (High Ticket)</option>
            </Select>
          </div>

          {/* Product Media: Authentic Image & Logo */}
          <div className="border-t border-slate-800 pt-4 space-y-3">
            <Label className="text-indigo-400 font-semibold text-xs flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                <span>{isArabic ? 'صورة وشعار المنتج (Product Media)' : 'Product Media & Logo'}</span>
              </span>
              <span className="text-[10px] text-emerald-400 font-normal">{productImage ? '✓ Image Loaded' : ''}</span>
            </Label>
            <div>
              <span className="text-[11px] text-slate-400">{isArabic ? 'رابط صورة المنتج الحقيقية (Product Image URL)' : 'Product Image URL'}</span>
              <Input 
                value={productImage} 
                onChange={e => setProductImage(e.target.value)} 
                placeholder="https://... image url" 
                className="mt-1 text-xs" 
              />
            </div>
            <div>
              <span className="text-[11px] text-slate-400">{isArabic ? 'شعار المتجر أو العلامة التجارية (Store / Brand Logo URL)' : 'Store / Brand Logo URL (Optional)'}</span>
              <Input 
                value={productLogo} 
                onChange={e => setProductLogo(e.target.value)} 
                placeholder="https://... logo url (e.g. AliExpress, Amazon, Brand)" 
                className="mt-1 text-xs" 
              />
            </div>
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
                <Select value={countdownMode} onChange={e => handleCountdownChange(e.target.value as any)} className="text-xs">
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
                
                {/* 0. Brand / Store Logo Header */}
                {productLogo && (
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                    <img src={productLogo} alt="Store Logo" className="h-6 object-contain max-w-[120px] rounded" />
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-400" />
                      <span>{isArabic ? 'متجر معتمد' : 'Verified Store'}</span>
                    </span>
                  </div>
                )}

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

                {/* 2.5 Real Product Visual Hero Image */}
                {productImage && (
                  <div className="relative w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-md group">
                    <img 
                      src={productImage} 
                      alt={productName} 
                      className={`w-full ${viewMode === 'mobile' ? 'max-h-48' : 'max-h-64'} object-cover bg-slate-950/60 rounded-2xl transition-transform duration-500 group-hover:scale-105`} 
                    />
                    <div className="absolute top-2.5 right-2.5 bg-slate-900/90 backdrop-blur-md border border-emerald-500/40 text-emerald-400 text-[11px] px-2.5 py-1 rounded-full font-bold flex items-center gap-1 shadow-md">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span>{isArabic ? 'منتج أصلي 100%' : '100% Authentic'}</span>
                    </div>
                    {discountText && (
                      <div className="absolute bottom-2.5 left-2.5 bg-rose-600/90 backdrop-blur-md text-white text-[11px] px-2.5 py-1 rounded-lg font-bold shadow-md">
                        {discountText}
                      </div>
                    )}
                  </div>
                )}

                {/* Rating score */}
                <div className="flex items-center gap-2 text-xs text-slate-300 py-1">
                  <div className="flex text-amber-400">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star key={star} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="font-semibold">{realRating || '4.9 / 5.0'}</span>
                  <span className="text-slate-500">• ({realOrders ? realOrders + ' verified reviews' : 'Verified buyer reviews'})</span>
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

        <div>
          <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-2">
            <h3 className="text-lg font-semibold text-slate-200">5. Connected CMS & E-Commerce Stores (Direct Export & Sync)</h3>
            <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2.5 py-0.5 rounded-full font-mono border border-indigo-500/30">
              Live Auto-Sync
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ApiSettingCard 
              title="WordPress (REST API Sync)" 
              fields={[
                { name: 'wpUrl', label: 'WordPress Site URL (e.g. https://myblog.com)' },
                { name: 'wpUsername', label: 'WordPress Username / Admin' },
                { name: 'wpAppPassword', label: 'Application Password', type: 'password' }
              ]} 
              onTest={async () => {
                const res = await fetch('/api/export-cms', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    action: 'test',
                    platform: 'wordpress',
                    keys: apiKeys
                  })
                });
                const data = await res.json();
                return res.ok && data.success;
              }}
            />
            <ApiSettingCard 
              title="Shopify Blog (Admin API)" 
              fields={[
                { name: 'shopifyStoreUrl', label: 'Store Domain (e.g. store.myshopify.com)' },
                { name: 'shopifyAdminToken', label: 'Admin Access Token (shpat_...)', type: 'password' },
                { name: 'shopifyBlogId', label: 'Blog ID (Optional: leave blank for default)' }
              ]} 
              onTest={async () => {
                const res = await fetch('/api/export-cms', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    action: 'test',
                    platform: 'shopify',
                    keys: apiKeys
                  })
                });
                const data = await res.json();
                return res.ok && data.success;
              }}
            />
            <ApiSettingCard 
              title="Custom Webhook / Zapier / Make" 
              fields={[
                { name: 'customWebhookUrl', label: 'Webhook Endpoint URL' }
              ]} 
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
            <div className={activeTab === 'analytics' ? 'block' : 'hidden'}>
              <AnalyticsSection />
            </div>
            <div className={activeTab === 'scraper' ? 'block' : 'hidden'}>
              <ScraperSection onSelectOffer={(offer) => { setSelectedOffer(offer); setCampaignModal(true); }} />
            </div>
            <div className={activeTab === 'keywords' ? 'block' : 'hidden'}>
              <KeywordsSection onLaunchCampaign={handleLaunchCampaignFromKeywords} />
            </div>
            <div className={activeTab === 'reviewer' ? 'block' : 'hidden'}>
              <ReviewerSection 
                key={activeCampaignData?.primaryKeyword || activeReviewerArticle ? `${activeCampaignData?.primaryKeyword}-${activeReviewerArticle.length}` : 'default-reviewer'}
                campaignData={activeCampaignData}
                initialArticle={activeReviewerArticle}
                onClearCampaign={() => {
                  setActiveCampaignData(null);
                  setActiveReviewerArticle('');
                }}
              />
            </div>
            <div className={activeTab === 'seoaudit' ? 'block' : 'hidden'}>
              <SEOAuditSection />
            </div>
            <div className={activeTab === 'content' ? 'block' : 'hidden'}>
              <AIContentSection 
                key={activeCampaignData?.primaryKeyword || 'default'} 
                campaignData={activeCampaignData} 
                onClearCampaign={() => setActiveCampaignData(null)} 
              />
            </div>
            <div className={activeTab === 'storycreator' ? 'block' : 'hidden'}>
              <StoryCreatorSection 
                key={activeCampaignData?.primaryKeyword || 'default'} 
                campaignData={activeCampaignData} 
                onClearCampaign={() => setActiveCampaignData(null)} 
              />
            </div>
            <div className={activeTab === 'publisher' ? 'block' : 'hidden'}>
              <PublisherSection />
            </div>
            <div className={activeTab === 'autodm' ? 'block' : 'hidden'}>
              <AutoDMSection />
            </div>
            <div className={activeTab === 'landing' ? 'block' : 'hidden'}>
              <LandingPageBuilderSection 
                key={activeCampaignData?.primaryKeyword || 'default'} 
                campaignData={activeCampaignData} 
                onClearCampaign={() => setActiveCampaignData(null)} 
              />
            </div>
            <div className={activeTab === 'smartlinks' ? 'block' : 'hidden'}>
              <SmartLinksSection />
            </div>
            <div className={activeTab === 'settings' ? 'block' : 'hidden'}>
              <SettingsSection />
            </div>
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
                <Button 
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-md shadow-indigo-600/20" 
                  onClick={() => {
                    if (selectedOffer) {
                      const newCamp: CampaignData = {
                        primaryKeyword: selectedOffer.title,
                        niche: 'E-Commerce & Tech',
                        supportingKeywords: ['Best Price', 'Official Store', 'Verified Review', 'Discount Deal'],
                        productImage: selectedOffer.image,
                        targetUrl: selectedOffer.link,
                        productPrice: selectedOffer.price,
                        productOrigPrice: selectedOffer.origPrice,
                        productRating: selectedOffer.rating,
                        productOrders: selectedOffer.ordersCount
                      };
                      setActiveCampaignData(newCamp);
                      setActiveTab('landing');
                    }
                    setCampaignModal(false);
                  }}
                >
                  Launch Campaign Workspace
                </Button>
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
  const { login, t, language } = useApp();
  const [showAuth, setShowAuth] = useState(false);
  const isArabic = language === 'ar';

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
          <a href="#demo" className="text-slate-400 hover:text-slate-200 transition-colors">{isArabic ? 'العرض المباشر' : 'Live Demo'}</a>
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
            {isArabic ? 'معمارية منصة متوافقة ومجازة لـ AdSense' : 'AdSense Approved Platform Architecture'}
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-balance">
            {t('hero.title')}
          </h1>
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto text-balance">
            {t('hero.subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button size="lg" className="h-12 px-8 text-base w-full sm:w-auto" onClick={() => setShowAuth(true)}>
              {t('hero.cta')} <ChevronRight className="ml-2 w-4 h-4 rtl:rotate-180" />
            </Button>
            <Button size="lg" variant="outline" className="h-12 px-8 text-base w-full sm:w-auto">
              {isArabic ? 'استعراض دراسات الحالة' : 'View Case Studies'}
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
            <h4 className="font-semibold mb-4 text-slate-100">{isArabic ? 'المنتج' : 'Product'}</h4>
            <ul className="space-y-2 text-slate-400">
              <li>{isArabic ? 'أداة الفحص والتحليل' : 'Scraper Tool'}</li>
              <li>{isArabic ? 'مولد المحتوى الذكي' : 'AI Copy Generator'}</li>
              <li>{isArabic ? 'صفحات الهبوط' : 'Landing Pages'}</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-slate-100">{isArabic ? 'المصادر' : 'Resources'}</h4>
            <ul className="space-y-2 text-slate-400">
              <li>{isArabic ? 'مدونة التسويق' : 'Affiliate Blog'}</li>
              <li>{isArabic ? 'أدلة السيو (SEO)' : 'SEO Guides'}</li>
              <li>{isArabic ? 'دراسات الحالة' : 'Case Studies'}</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-slate-100">{isArabic ? 'القانونية' : 'Legal'}</h4>
            <ul className="space-y-2 text-slate-400">
              <li>{isArabic ? 'سياسة الخصوصية' : 'Privacy Policy'}</li>
              <li>{isArabic ? 'شروط الخدمة' : 'Terms of Service'}</li>
              <li>{isArabic ? 'إخلاء مسؤولية التسويق' : 'Affiliate Disclosure'}</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-slate-100">{isArabic ? 'الشركة' : 'Company'}</h4>
            <ul className="space-y-2 text-slate-400">
              <li>{isArabic ? 'من نحن' : 'About Us'}</li>
              <li>{isArabic ? 'اتصل بنا' : 'Contact'}</li>
              <li>{isArabic ? 'الوظائف' : 'Careers'}</li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500">
          <p>{isArabic ? '© 2026 منصة AffiliFlow AI. جميع الحقوق محفوظة.' : '© 2026 AffiliFlow AI SaaS. All rights reserved.'}</p>
          <p className="mt-2 md:mt-0 max-w-xl text-center md:text-right">
            {isArabic 
              ? 'إفصاح التسويق: قد نحصل على عمولات من الروابط التابعة في هذا الموقع. نحن نلتزم بإرشادات FTC و AdSense.' 
              : 'Affiliate Disclosure: We may earn commissions from partner links on this site. We comply with FTC and AdSense guidelines.'}
          </p>
        </div>
      </footer>

      {/* Auth Modal */}
      {showAuth && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#1E293B] border border-slate-800 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">{isArabic ? 'مرحباً بعودتك' : 'Welcome Back'}</h3>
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
                  {isArabic ? 'تسجيل الدخول باستخدام Google' : 'Sign in with Google'}
                </Button>
                
                <div className="relative flex items-center py-2">
                  <div className="flex-grow border-t border-slate-700"></div>
                  <span className="flex-shrink-0 mx-4 text-xs text-slate-500">{isArabic ? 'أو المتابعة عبر البريد الإلكتروني' : 'or continue with email'}</span>
                  <div className="flex-grow border-t border-slate-700"></div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label>{isArabic ? 'عنوان البريد الإلكتروني' : 'Email Address'}</Label>
                    <Input placeholder="you@example.com" className="mt-1" />
                  </div>
                  <Button className="w-full h-12" onClick={() => { login(); setShowAuth(false); }}>
                    <LogIn className="w-4 h-4 mr-2" /> {isArabic ? 'متابعة' : 'Continue'}
                  </Button>
                </div>
              </div>
            </div>
            <div className="bg-slate-900/50 p-4 text-center text-xs text-slate-500 border-t border-slate-800">
              {isArabic 
                ? 'بالمتابعة، أنت توافق على شروط الخدمة وسياسة الخصوصية الخاصة بنا.' 
                : 'By continuing, you agree to our Terms of Service and Privacy Policy.'}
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
