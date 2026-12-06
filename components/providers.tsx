'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'ar';

export interface CampaignAssetBundle {
  primaryKeyword: string;
  niche?: string;
  supportingKeywords?: string[];
  article?: {
    rawText: string;
    parts: { type: 'text' | 'image'; content: string; alt?: string; category?: string }[];
    mode: string;
    wordCount?: string;
    targetUrl?: string;
    productUrl?: string;
    metaDescription?: string;
    timestamp: number;
  };
  video?: {
    title: string;
    hook: string;
    script: string;
    description: string;
    format?: string;
    timestamp: number;
  };
  landing?: {
    productName: string;
    headline: string;
    subheadline: string;
    discountText: string;
    bullet1: string;
    bullet2: string;
    bullet3: string;
    testimonial: string;
    author: string;
    ctaText: string;
    targetUrl: string;
    template: string;
    timestamp: number;
  };
}

export function getRelevantImageUrl(keyword: string = '', niche: string = '', index: number = 1, hint: string = ''): { url: string; alt: string; category: string } {
  const text = `${keyword} ${niche} ${hint}`.toLowerCase();
  
  // Software / AI / Tech Tools / SaaS / CRM / Automation / SEO / Digital Marketing
  if (
    text.includes('ai') || 
    text.includes('tool') || 
    text.includes('software') || 
    text.includes('saas') || 
    text.includes('crm') || 
    text.includes('marketing') || 
    text.includes('seo') || 
    text.includes('cloud') || 
    text.includes('app') || 
    text.includes('bot') || 
    text.includes('automation') || 
    text.includes('tech') || 
    text.includes('analytics') || 
    text.includes('data') || 
    text.includes('platform') ||
    text.includes('برمجيات') ||
    text.includes('ذكاء') ||
    text.includes('أداة') ||
    text.includes('تسويق')
  ) {
    const techImages = [
      {
        url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
        alt: `${keyword || 'Software'} UI Dashboard & Analytics Overview`,
        category: 'Software UI & Data Dashboard'
      },
      {
        url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
        alt: `${keyword || 'Tech'} Workflow Automation & Modern Digital Workspace`,
        category: 'Digital Workspace & Analytics'
      },
      {
        url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
        alt: `${keyword || 'AI'} Advanced Technology Architecture`,
        category: 'AI Technology & Platform'
      }
    ];
    return techImages[(Math.max(1, index) - 1) % techImages.length];
  }
  
  // Fitness / Gym / Health / Weight Loss / Supplements
  if (
    text.includes('fitness') || 
    text.includes('gym') || 
    text.includes('workout') || 
    text.includes('health') || 
    text.includes('supplement') || 
    text.includes('diet') || 
    text.includes('weight') ||
    text.includes('رياضة') ||
    text.includes('صحة') ||
    text.includes('تنحيف')
  ) {
    const fitnessImages = [
      {
        url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1200&q=80',
        alt: `${keyword || 'Fitness'} Workout & Athletic Training Session`,
        category: 'Fitness & Gym'
      },
      {
        url: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1200&q=80',
        alt: `${keyword || 'Health'} Daily Healthy Lifestyle Routine`,
        category: 'Health & Wellness'
      }
    ];
    return fitnessImages[(Math.max(1, index) - 1) % fitnessImages.length];
  }

  // Audio / Headphones / Earbuds / Sound
  if (
    text.includes('headphone') || 
    text.includes('earbud') || 
    text.includes('audio') || 
    text.includes('speaker') || 
    text.includes('sound') || 
    text.includes('سماعات') || 
    text.includes('صوت')
  ) {
    const audioImages = [
      {
        url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
        alt: `${keyword || 'Audio'} Premium High-Fidelity Audio Gear`,
        category: 'Audio Gear'
      },
      {
        url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1200&q=80',
        alt: `${keyword || 'Audio'} Wireless Earbuds in Charging Case`,
        category: 'Wireless Audio'
      }
    ];
    return audioImages[(Math.max(1, index) - 1) % audioImages.length];
  }

  // Beauty / Skincare / Cosmetics
  if (
    text.includes('skin') || 
    text.includes('beauty') || 
    text.includes('serum') || 
    text.includes('cream') || 
    text.includes('cosmetic') || 
    text.includes('بشرة') || 
    text.includes('تجميل')
  ) {
    const beautyImages = [
      {
        url: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=80',
        alt: `${keyword || 'Beauty'} Natural Skincare Application`,
        category: 'Skincare & Beauty'
      },
      {
        url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1200&q=80',
        alt: `${keyword || 'Beauty'} Clean Organic Beauty Formula`,
        category: 'Organic Cosmetics'
      }
    ];
    return beautyImages[(Math.max(1, index) - 1) % beautyImages.length];
  }

  // Home / Ergonomic / Chair / Kitchen / Office
  if (
    text.includes('chair') || 
    text.includes('desk') || 
    text.includes('office') || 
    text.includes('home') || 
    text.includes('kitchen') || 
    text.includes('مكتب') || 
    text.includes('منزل')
  ) {
    const homeImages = [
      {
        url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80',
        alt: `${keyword || 'Ergonomic'} Workspace Setup`,
        category: 'Office & Ergonomics'
      },
      {
        url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80',
        alt: `${keyword || 'Home'} Modern Home & Living Essentials`,
        category: 'Home & Living'
      }
    ];
    return homeImages[(Math.max(1, index) - 1) % homeImages.length];
  }

  // Default Modern Quality Tech / Product
  const defaultImages = [
    {
      url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
      alt: `${keyword || 'Product'} Comprehensive Feature Overview & Performance`,
      category: 'Performance & Features'
    },
    {
      url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
      alt: `${keyword || 'Product'} Practical Daily Experience & Results`,
      category: 'Practical Usage'
    }
  ];
  return defaultImages[(Math.max(1, index) - 1) % defaultImages.length];
}

interface AppContextType {
  user: any | null;
  login: (email?: string) => void;
  logout: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  apiKeys: Record<string, string>;
  setApiKeys: (keys: Record<string, string>) => void;
  updateApiKey: (name: string, value: string) => void;
  campaignBundle: CampaignAssetBundle | null;
  saveCampaignArticle: (articleData: { rawText: string; parts: { type: 'text' | 'image'; content: string; alt?: string; category?: string }[]; mode?: string; wordCount?: string; targetUrl?: string; productUrl?: string; metaDescription?: string }, meta?: { primaryKeyword: string; niche?: string; supportingKeywords?: string[] }) => void;
  saveCampaignVideo: (videoData: { title: string; hook: string; script: string; description: string; format?: string }, meta?: { primaryKeyword: string; niche?: string; supportingKeywords?: string[] }) => void;
  saveCampaignLanding: (landingData: any, meta?: { primaryKeyword: string; niche?: string; supportingKeywords?: string[] }) => void;
  initializeNewCampaignKeyword: (keyword: string, niche?: string, supportingKeywords?: string[]) => void;
  clearCampaignBundle: () => void;
}

const translations = {
  en: {
    'nav.features': 'Features',
    'nav.pricing': 'Pricing',
    'nav.login': 'Log In',
    'nav.signup': 'Sign Up',
    'hero.title': 'Automate Your Affiliate Empire.',
    'hero.subtitle': 'Research, generate copy, and publish to all socials from one unified dashboard.',
    'hero.cta': 'Start Free Trial',
    'dashboard.title': 'Dashboard',
    'section.scraper': 'Product Scraper',
    'section.keywords': 'Keyword Research',
    'section.content': 'AI Content Generator',
    'section.publisher': 'Social Publisher',
    'section.landing': 'Landing Pages',
    'section.links': 'Link Manager',
    'section.analytics': 'Sales & Clicks Analytics',
    'section.smartlinks': 'Smart Link Engine',
    'section.autodm': 'Auto-DM Integration',
    'section.storycreator': 'Video & Story Creator',
    'section.reviewer': 'AI Article Reviewer',
    'section.seoaudit': 'SEO Content Audit',
    'section.settings': 'Settings',
  },
  ar: {
    'nav.features': 'الميزات',
    'nav.pricing': 'الأسعار',
    'nav.login': 'تسجيل الدخول',
    'nav.signup': 'إنشاء حساب',
    'hero.title': 'أتمتة إمبراطورية التسويق بالعمولة الخاصة بك.',
    'hero.subtitle': 'ابحث، أنشئ المحتوى، وانشر على جميع منصات التواصل الاجتماعي من لوحة تحكم واحدة.',
    'hero.cta': 'ابدأ التجربة المجانية',
    'dashboard.title': 'لوحة القيادة',
    'section.scraper': 'كاشط المنتجات',
    'section.keywords': 'بحث الكلمات المفتاحية',
    'section.content': 'مولد المحتوى بالذكاء الاصطناعي',
    'section.publisher': 'الناشر الاجتماعي',
    'section.landing': 'صفحات الهبوط',
    'section.links': 'مدير الروابط',
    'section.analytics': 'تحليلات المبيعات والنقرات',
    'section.smartlinks': 'محرك الروابط الذكية',
    'section.autodm': 'الرد الآلي على الرسائل',
    'section.storycreator': 'صانع الفيديوهات والقصص',
    'section.reviewer': 'كاتب المقالات البشرية',
    'section.seoaudit': 'تدقيق تحسين محركات البحث (SEO)',
    'section.settings': 'الإعدادات',
  }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function Providers({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [language, setLanguageState] = useState<Language>('ar');
  const [apiKeys, setApiKeysState] = useState<Record<string, string>>({});
  const [campaignBundle, setCampaignBundleState] = useState<CampaignAssetBundle | null>(null);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('affili_language');
      if (savedLang === 'en' || savedLang === 'ar') {
        setLanguageState(savedLang as Language);
        document.documentElement.dir = savedLang === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = savedLang;
      }
      const savedKeys = localStorage.getItem('affili_api_keys');
      if (savedKeys) {
        setApiKeysState(JSON.parse(savedKeys));
      }
      const savedBundle = localStorage.getItem('affili_campaign_bundle');
      if (savedBundle) {
        setCampaignBundleState(JSON.parse(savedBundle));
      }
    } catch (e) {
      console.warn('Could not load stored state on mount', e);
    }
  }, []);

  const setApiKeys = (keys: Record<string, string>) => {
    setApiKeysState(keys);
    try {
      localStorage.setItem('affili_api_keys', JSON.stringify(keys));
    } catch (e) {
      console.warn('Could not save api keys to storage', e);
    }
  };

  const updateApiKey = (name: string, value: string) => {
    setApiKeys({ ...apiKeys, [name]: value });
  };

  const setCampaignBundle = (bundle: CampaignAssetBundle | null) => {
    setCampaignBundleState(bundle);
    try {
      if (bundle) {
        localStorage.setItem('affili_campaign_bundle', JSON.stringify(bundle));
      } else {
        localStorage.removeItem('affili_campaign_bundle');
      }
    } catch (e) {
      console.warn('Could not persist campaign bundle', e);
    }
  };

  const initializeNewCampaignKeyword = (keyword: string, niche?: string, supportingKeywords?: string[]) => {
    if (!keyword) return;
    const cleanKw = keyword.trim();
    setCampaignBundleState(prev => {
      // If same keyword already exists, retain its generated assets!
      if (prev && prev.primaryKeyword.trim().toLowerCase() === cleanKw.toLowerCase()) {
        return {
          ...prev,
          niche: niche || prev.niche,
          supportingKeywords: supportingKeywords || prev.supportingKeywords
        };
      }
      // If it's a NEW keyword, reset previews cleanly
      const newBundle: CampaignAssetBundle = {
        primaryKeyword: cleanKw,
        niche: niche || 'Technology & Gadgets',
        supportingKeywords: supportingKeywords || []
      };
      try {
        localStorage.setItem('affili_campaign_bundle', JSON.stringify(newBundle));
      } catch (e) {
        console.warn('Could not save new campaign bundle', e);
      }
      return newBundle;
    });
  };

  const saveCampaignArticle = (
    articleData: { 
      rawText: string; 
      parts: { type: 'text' | 'image'; content: string; alt?: string; category?: string }[]; 
      mode?: string; 
      wordCount?: string; 
      targetUrl?: string; 
      productUrl?: string;
      metaDescription?: string;
    }, 
    meta?: { primaryKeyword: string; niche?: string; supportingKeywords?: string[] }
  ) => {
    setCampaignBundleState(prev => {
      const currentKeyword = meta?.primaryKeyword || prev?.primaryKeyword || 'Active Product';
      const updated: CampaignAssetBundle = {
        primaryKeyword: currentKeyword,
        niche: meta?.niche || prev?.niche || 'Technology & Gadgets',
        supportingKeywords: meta?.supportingKeywords || prev?.supportingKeywords || [],
        article: {
          rawText: articleData.rawText,
          parts: articleData.parts,
          mode: articleData.mode || 'review',
          wordCount: articleData.wordCount,
          targetUrl: articleData.targetUrl,
          productUrl: articleData.productUrl,
          metaDescription: articleData.metaDescription,
          timestamp: Date.now()
        },
        video: prev?.video,
        landing: prev?.landing
      };
      try {
        localStorage.setItem('affili_campaign_bundle', JSON.stringify(updated));
      } catch (e) {
        console.warn('Could not save article to bundle', e);
      }
      return updated;
    });
  };

  const saveCampaignVideo = (
    videoData: { title: string; hook: string; script: string; description: string; format?: string }, 
    meta?: { primaryKeyword: string; niche?: string; supportingKeywords?: string[] }
  ) => {
    setCampaignBundleState(prev => {
      const currentKeyword = meta?.primaryKeyword || prev?.primaryKeyword || 'Active Product';
      const updated: CampaignAssetBundle = {
        primaryKeyword: currentKeyword,
        niche: meta?.niche || prev?.niche || 'Technology & Gadgets',
        supportingKeywords: meta?.supportingKeywords || prev?.supportingKeywords || [],
        article: prev?.article,
        video: {
          ...videoData,
          timestamp: Date.now()
        },
        landing: prev?.landing
      };
      try {
        localStorage.setItem('affili_campaign_bundle', JSON.stringify(updated));
      } catch (e) {
        console.warn('Could not save video to bundle', e);
      }
      return updated;
    });
  };

  const saveCampaignLanding = (
    landingData: any, 
    meta?: { primaryKeyword: string; niche?: string; supportingKeywords?: string[] }
  ) => {
    setCampaignBundleState(prev => {
      const currentKeyword = meta?.primaryKeyword || prev?.primaryKeyword || 'Active Product';
      const updated: CampaignAssetBundle = {
        primaryKeyword: currentKeyword,
        niche: meta?.niche || prev?.niche || 'Technology & Gadgets',
        supportingKeywords: meta?.supportingKeywords || prev?.supportingKeywords || [],
        article: prev?.article,
        video: prev?.video,
        // FIX: merge with the previously saved landing page instead of
        // replacing it outright. The old code did:
        //   landing: { ...landingData, timestamp: Date.now() }
        // so any save that did not include targetUrl (e.g. generating a
        // new landing copy from the Studio modal) silently wiped the
        // saved AliExpress affiliate link, and the buy button fell back
        // to the Amazon placeholder. Merging keeps every previously
        // saved field, and the explicit targetUrl line below guarantees
        // a link is never wiped by a save that omits it.
        landing: {
          ...prev?.landing,
          ...landingData,
          targetUrl: landingData?.targetUrl || prev?.landing?.targetUrl || '',
          timestamp: Date.now()
        }
      };
      try {
        localStorage.setItem('affili_campaign_bundle', JSON.stringify(updated));
      } catch (e) {
        console.warn('Could not save landing page to bundle', e);
      }
      return updated;
    });
  };

  const clearCampaignBundle = () => {
    setCampaignBundle(null);
  };

  const login = (email: string = 'user@example.com') => setUser({ email, name: 'Demo User' });
  const logout = () => setUser(null);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('affili_language', lang);
    } catch (e) {
      console.warn('Could not save language to storage', e);
    }
    if (typeof document !== 'undefined') {
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = lang;
    }
  };

  const t = (key: string) => {
    return translations[language][key as keyof typeof translations['en']] || key;
  };

  useEffect(() => {
    // Initial dir setup
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  return (
    <AppContext.Provider value={{ 
      user, 
      login, 
      logout, 
      language, 
      setLanguage, 
      t, 
      apiKeys, 
      setApiKeys, 
      updateApiKey,
      campaignBundle,
      saveCampaignArticle,
      saveCampaignVideo,
      saveCampaignLanding,
      initializeNewCampaignKeyword,
      clearCampaignBundle
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within a Providers');
  }
  return context;
}
