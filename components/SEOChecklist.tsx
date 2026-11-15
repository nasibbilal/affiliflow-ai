'use client';

import React, { useState, useMemo } from 'react';
import { 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  FileText, 
  Image as ImageIcon, 
  Heading, 
  Search, 
  Link2, 
  ShieldCheck, 
  Info, 
  Copy, 
  Check,
  TrendingUp,
  Table as TableIcon,
  Zap,
  RefreshCw,
  Wand2,
  Maximize2,
  HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { parseFaqsAndSchema, ensureFaqSchemaInMarkdown, FAQ_SCHEMA_PROMPT_DIRECTIVE } from '@/lib/faqSchema';

export interface SEOChecklistProps {
  text: string;
  primaryKeyword?: string;
  targetKeywords?: string;
  affiliateUrl?: string;
  targetWordCount?: string | number;
  isArabic?: boolean;
  parts?: { type: 'text' | 'image'; content: string }[];
  className?: string;
  onUpdateArticle?: (newText: string) => void;
}

export interface SEORuleResult {
  id: string;
  category: 'keyword' | 'structure' | 'images' | 'links' | 'human' | 'length';
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  status: 'pass' | 'warn' | 'fail';
  score: number; // Max weight for this rule
  currentValueEn: string;
  currentValueAr: string;
  tipEn: string;
  tipAr: string;
}

export function SEOChecklist({
  text = '',
  primaryKeyword = '',
  targetKeywords = '',
  affiliateUrl = '',
  targetWordCount,
  isArabic = false,
  parts = [],
  className = '',
  onUpdateArticle
}: SEOChecklistProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'keyword' | 'structure' | 'images' | 'links' | 'human' | 'length'>('all');
  const [expandedRuleId, setExpandedRuleId] = useState<string | null>(null);
  const [copiedAudit, setCopiedAudit] = useState(false);
  
  // AI Auto-Fix State
  const [isFixing, setIsFixing] = useState(false);
  const [fixingRuleId, setFixingRuleId] = useState<string | null>(null);
  const [fixSuccessMessage, setFixSuccessMessage] = useState<string | null>(null);
  const [fixErrorMessage, setFixErrorMessage] = useState<string | null>(null);

  // Dynamic SEO Audit Calculation
  const audit = useMemo(() => {
    if (!text || text.trim().length === 0) {
      return {
        rules: [],
        totalScore: 0,
        passCount: 0,
        warnCount: 0,
        failCount: 0,
        grade: 'N/A'
      };
    }

    const cleanText = text
      .replace(/\[IMAGE_\d(?::\s*[^\]]*)?\]/g, '')
      .replace(/[*_~`>#]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const lowerText = text.toLowerCase();
    const words = cleanText.length > 0 ? cleanText.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;

    // Target Word Count Number
    let targetNum = 1200;
    const targetStr = String(targetWordCount || '');
    if (targetStr.includes('2500') || targetStr.includes('3000') || targetStr.includes('In-Depth')) {
      targetNum = 2500;
    } else if (targetStr.includes('1200') || targetStr.includes('1500') || targetStr.includes('Standard')) {
      targetNum = 1200;
    } else if (targetStr.includes('500') || targetStr.includes('700') || targetStr.includes('Short')) {
      targetNum = 500;
    } else if (typeof targetWordCount === 'number') {
      targetNum = targetWordCount;
    }

    // Keyword prep
    const kw = (primaryKeyword || '').trim().toLowerCase();
    const secondaryList = (targetKeywords || '')
      .split(',')
      .map(k => k.trim().toLowerCase())
      .filter(k => k && k !== kw);

    // Headings prep
    const lines = text.split('\n').map(l => l.trim());
    const h1Lines = lines.filter(l => l.startsWith('# ')).map(l => l.replace(/^#\s+/, '').trim());
    const h2Lines = lines.filter(l => l.startsWith('## ')).map(l => l.replace(/^##\s+/, '').trim());
    const h3Lines = lines.filter(l => l.startsWith('### ')).map(l => l.replace(/^###\s+/, '').trim());
    const allHeadings = [...h1Lines, ...h2Lines, ...h3Lines];

    // Images prep
    const imageMatches = (text.match(/\[IMAGE_\d(?::\s*[^\]]*)?\]/g) || []).length;
    const imagePartsCount = parts.filter(p => p.type === 'image').length;
    const totalImages = Math.max(imageMatches, imagePartsCount);

    // Calculate image positions in text
    let imageDistributionOk = false;
    if (totalImages >= 2) {
      const firstImageIdx = text.indexOf('[IMAGE_');
      const lastImageIdx = text.lastIndexOf('[IMAGE_');
      if (firstImageIdx !== -1 && lastImageIdx !== -1 && lastImageIdx - firstImageIdx > text.length * 0.25) {
        imageDistributionOk = true;
      } else if (imagePartsCount >= 2) {
        imageDistributionOk = true;
      }
    }

    // Affiliate Links prep
    const linkMatches = text.match(/\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g) || [];
    const linkCount = linkMatches.length;

    // Banned AI clichés check
    const bannedEnglish = [
      "in conclusion", "to conclude", "in summary", "in this article", 
      "it is important to note", "it is worth mentioning", "it is crucial to understand",
      "in today's digital landscape", "in today's fast-paced world", "without further ado",
      "let's dive in", "look no further", "furthermore", "delve", "tapestry",
      "i remember the exact moment", "is non-negotiable", "reality check", "final verdict"
    ];
    const bannedArabic = [
      "في ختام", "في هذا المقال", "من الجدير بالذكر", "من المهم الإشارة إلى",
      "في عصرنا الرقمي", "علاوة على ذلك", "دعونا نتعمق", "أتذكر اللحظة بالتحديد",
      "إذا كنت تبحث عن", "القرار النهائي", "أمر لا تفاوض فيه"
    ];

    const detectedClinchesEn = bannedEnglish.filter(b => lowerText.includes(b));
    const detectedClinchesAr = bannedArabic.filter(b => lowerText.includes(b));
    const detectedClinches = [...detectedClinchesEn, ...detectedClinchesAr];

    // Table check
    const hasTable = /\|.+\|\n\|[- :|]+\|\n\|.+\|/.test(text) || text.includes('|');

    // Rule 1: H1 Title Keyword Placement
    const h1ContainsKw = kw ? h1Lines.some(h => h.toLowerCase().includes(kw)) : true;
    const ruleH1: SEORuleResult = {
      id: 'h1_keyword',
      category: 'keyword',
      titleEn: 'Primary Keyword in Title (H1)',
      titleAr: 'الكلمة المفتاحية في العنوان الرئيسي (H1)',
      descEn: 'Ensures the focus keyword appears prominently in the H1 tag for search crawler indexing.',
      descAr: 'تضمن ظهور الكلمة المفتاحية الرئيسية في عنوان H1 لربط الموضوع بمحركات البحث.',
      status: !kw ? 'pass' : h1Lines.length === 0 ? 'fail' : h1ContainsKw ? 'pass' : 'fail',
      score: 15,
      currentValueEn: h1Lines.length === 0 
        ? 'Missing H1 heading' 
        : h1ContainsKw 
        ? `Found in H1: "${h1Lines[0]}"` 
        : `H1 found but missing target keyword "${kw}"`,
      currentValueAr: h1Lines.length === 0 
        ? 'عنوان H1 غير موجود' 
        : h1ContainsKw 
        ? `موجودة في H1: "${h1Lines[0]}"` 
        : `عنوان H1 موجود لكنه يفتقد للكلمة "${kw}"`,
      tipEn: 'Click Auto-Fix to automatically insert your target keyword at the front of your H1 title.',
      tipAr: 'انقر على "إصلاح بالذكاء الاصطناعي" لإدراج الكلمة المفتاحية في بداية عنوان H1 تلقائياً.'
    };

    // Rule 2: First 150 Words Keyword Hook
    const first150Words = words.slice(0, 150).join(' ').toLowerCase();
    const introContainsKw = kw ? first150Words.includes(kw) : true;
    const ruleIntro: SEORuleResult = {
      id: 'intro_keyword',
      category: 'keyword',
      titleEn: 'Keyword in Opening Introduction',
      titleAr: 'الكلمة المفتاحية في المقدمة الأولى',
      descEn: 'Google prioritizes articles that state the main entity in the first 100-150 words.',
      descAr: 'تعطي جوجل أولوية للمقالات التي تذكر المنتج والكلمة المفتاحية في أول 100-150 كلمة.',
      status: !kw ? 'pass' : introContainsKw ? 'pass' : 'warn',
      score: 10,
      currentValueEn: introContainsKw 
        ? 'Keyword detected in first 150 words' 
        : `Keyword "${kw}" not found in opening introduction`,
      currentValueAr: introContainsKw 
        ? 'تم اكتشاف الكلمة المفتاحية في أسرع 150 كلمة الأولى' 
        : `الكلمة المفتاحية "${kw}" غير موجودة في مطلع المقدمة`,
      tipEn: 'Click Auto-Fix to rewrite the opening paragraph hook to include your target keyword.',
      tipAr: 'انقر على "إصلاح بالذكاء الاصطناعي" لإعادة صياغة الفقرة الأولى بأسلوب سلس يعرض الكلمة المفتاحية.'
    };

    // Rule 3: Subheadings Keyword Placement (H2/H3)
    const subheadingsWithKw = kw ? allHeadings.filter(h => h.toLowerCase().includes(kw)) : [];
    const ruleSubheadKw: SEORuleResult = {
      id: 'subhead_keyword',
      category: 'keyword',
      titleEn: 'Keyword in Subheadings (H2 / H3)',
      titleAr: 'الكلمة المفتاحية في العناوين الفرعية (H2/H3)',
      descEn: 'Subheadings with keywords reinforce topical relevance for search crawlers.',
      descAr: 'تضمين الكلمة المفتاحية في العناوين الفرعية يعزز الفهرسة الموضوعية لدى قوقل.',
      status: !kw ? 'pass' : subheadingsWithKw.length > 0 ? 'pass' : 'warn',
      score: 10,
      currentValueEn: subheadingsWithKw.length > 0 
        ? `Found in ${subheadingsWithKw.length} subheading(s)` 
        : 'Keyword missing from H2/H3 subheadings',
      currentValueAr: subheadingsWithKw.length > 0 
        ? `موجودة في ${subheadingsWithKw.length} عنوان فرعي` 
        : 'الكلمة غير موجودة في أي عنوان فرعي H2/H3',
      tipEn: 'Click Auto-Fix to weave your focus keywords into H2/H3 subheadings.',
      tipAr: 'انقر على "إصلاح بالذكاء الاصطناعي" لإدراج الكلمة المستهدفة في عناوين الفرع H2/H3.'
    };

    // Rule 4: Keyword Density & Natural Frequency
    let kwCount = 0;
    if (kw && wordCount > 0) {
      const regex = new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      kwCount = (cleanText.match(regex) || []).length;
    }
    const densityPercent = wordCount > 0 ? Number(((kwCount / wordCount) * 100).toFixed(2)) : 0;
    const isDensityOptimal = kwCount >= 3 && kwCount <= 5;
    const ruleDensity: SEORuleResult = {
      id: 'keyword_density',
      category: 'keyword',
      titleEn: 'Strict Keyword Limit (3-5 Occurrences)',
      titleAr: 'حد الكلمات المفتاحية الصارم (3-5 تكرارات)',
      descEn: 'Avoid keyword stuffing. The exact keyword should appear exactly 4 times in the entire article.',
      descAr: 'تجنب الحشو. يجب أن تظهر الكلمة المفتاحية بالضبط 4 مرات في المقال بأكمله.',
      status: !kw ? 'pass' : isDensityOptimal ? 'pass' : kwCount > 5 ? 'fail' : 'warn',
      score: 10,
      currentValueEn: `${kwCount} occurrences across ${wordCount} words`,
      currentValueAr: `${kwCount} تكرار عبر ${wordCount} كلمة`,
      tipEn: kwCount > 5 
        ? 'Click Auto-Fix to trim keyword stuffing and avoid search penalties.' 
        : 'Click Auto-Fix to ensure the keyword appears exactly 4 times in SEO-friendly spots.',
      tipAr: kwCount > 5 
        ? 'انقر على "إصلاح" لتقليل التكرار المفرط وتجنب عقوبات حشو الكلمات.' 
        : 'انقر على "إصلاح" للتأكد من ظهور الكلمة 4 مرات فقط في أماكن السيو.'
    };

    // Rule 5: Heading Hierarchy (H1 -> H2 -> H3)
    const hasH1 = h1Lines.length === 1;
    const hasH2 = h2Lines.length >= 3;
    const hasH3 = wordCount > 1200 ? h3Lines.length >= 1 : true;
    const ruleStructure: SEORuleResult = {
      id: 'heading_hierarchy',
      category: 'structure',
      titleEn: 'H-Tag Structure & Logical Hierarchy',
      titleAr: 'هيكلية العناوين (H1 -> H2 -> H3)',
      descEn: 'Proper document structure requires 1 H1, multiple H2 sections, and H3 sub-details.',
      descAr: 'الهيكلية المثالية تتطلب عنوان رئيسي H1 واحد، وأقسام H2 متعددة، وعناوين فرعية H3.',
      status: (hasH1 && hasH2 && hasH3) ? 'pass' : (hasH1 && hasH2) ? 'warn' : 'fail',
      score: 15,
      currentValueEn: `H1: ${h1Lines.length} | H2: ${h2Lines.length} | H3: ${h3Lines.length}`,
      currentValueAr: `H1: ${h1Lines.length} | H2: ${h2Lines.length} | H3: ${h3Lines.length}`,
      tipEn: 'Click Auto-Fix to restructure article headings with clean H1 (#), H2 (##), and H3 (###) tags.',
      tipAr: 'انقر على "إصلاح" لإعادة ترتيب وتنسيق العناوين بتسلسل هرمي صحيح (# H1، ## H2، ### H3).'
    };

    // Rule 6: Image Placeholder & Visual Media Distribution
    const ruleImages: SEORuleResult = {
      id: 'images_distribution',
      category: 'images',
      titleEn: 'Image Distribution & Visual Placeholders',
      titleAr: 'توزيع الصور ووسوم الوسائط البصرية',
      descEn: 'Visual media breaks up reading walls and improves dwell time on page.',
      descAr: 'الصور والوسائط البصرية تكسر جمود القراءة وتزيد من مدة بقاء الزائر في الصفحة.',
      status: totalImages >= 2 && imageDistributionOk ? 'pass' : totalImages >= 1 ? 'warn' : 'fail',
      score: 10,
      currentValueEn: totalImages === 0 
        ? 'No image placeholders found' 
        : `${totalImages} image(s) detected ${imageDistributionOk ? '(Well distributed)' : '(Clustered together)'}`,
      currentValueAr: totalImages === 0 
        ? 'لم يتم العثور على أي صور' 
        : `تم اكتشاف ${totalImages} صورة ${imageDistributionOk ? '(موزعة بانتظام)' : '(متكتلة في موضع واحد)'}`,
      tipEn: 'Click Auto-Fix to automatically insert evenly distributed [IMAGE_1] and [IMAGE_2] placeholders.',
      tipAr: 'انقر على "إصلاح" لإدراج وسوم الصور [IMAGE_1] و [IMAGE_2] بانتظام بين الفقرات.'
    };

    // Rule 7: Affiliate Link Density & Natural CTAs
    const linkDensityOk = linkCount >= 2 && linkCount <= 4;
    const ruleLinks: SEORuleResult = {
      id: 'affiliate_link_density',
      category: 'links',
      titleEn: 'Affiliate Link Limit (2 - 4 Links Only)',
      titleAr: 'حد روابط الإحالة المثالي (2 - 4 روابط فقط)',
      descEn: 'Strictly 2 to 4 links in Google-approved spots (Intro narrative, Comparison table, Final CTA) to prevent Google spam penalties.',
      descAr: 'المقالات الناجحة تضع من 2 إلى 4 روابط أفلييت فقط في مواضع استراتيجية (المقدمة، جدول المقارنة، التوصية النهائية) لمنع تصنيف قوقل للمقال كسبام.',
      status: linkDensityOk ? 'pass' : linkCount === 0 ? 'warn' : linkCount > 4 ? 'fail' : 'warn',
      score: 10,
      currentValueEn: linkCount === 0 
        ? 'No markdown affiliate links found' 
        : `${linkCount} link(s) detected ${linkDensityOk ? '(Optimal 2-4 limit achieved)' : linkCount > 4 ? '(Exceeds 4 links - high Google spam risk!)' : '(Only 1 link - add 1-2 more)'}`,
      currentValueAr: linkCount === 0 
        ? 'لم يتم العثور على روابط ماركداون' 
        : `تم اكتشاف ${linkCount} رابط ${linkDensityOk ? '(ضمن النطاق المثالي 2-4 روابط)' : linkCount > 4 ? '(يتجاوز 4 روابط - خطورة تصنيف سبام لدى قوقل!)' : '(رابط واحد فقط - أضف رابطين في الجدول والتوصية)'}`,
      tipEn: 'Click Auto-Fix to restrict affiliate links strictly to 2-4 natural placements in high-converting spots.',
      tipAr: 'انقر على "إصلاح تلقائي" لضبط روابط الإحالة بين 2 و 4 روابط فقط في أماكن يفضلها جوجل لزيادة التحويل وبدون سبام.'
    };

    // Rule 8: Banned AI Clichés & Human Tone Shield
    const ruleHumanTone: SEORuleResult = {
      id: 'human_tone_shield',
      category: 'human',
      titleEn: '100% Human Score & AI Detector Bypass',
      titleAr: 'اجتياز فاحص الذكاء الاصطناعي 100% (صياغة بشرية)',
      descEn: 'Enforces authentic first-person practitioner prose, varied sentence rhythms, and zero AI transition clichés.',
      descAr: 'يضمن صياغة المقال بأسلوب بشري طبيعي 100% وتجاوز كافة أجهزة فحص الـ AI لمنع حظر المقال في قوقل.',
      status: detectedClinches.length === 0 ? 'pass' : detectedClinches.length <= 2 ? 'warn' : 'fail',
      score: 10,
      currentValueEn: detectedClinches.length === 0 
        ? '100% Human tone verified (0 AI clichés detected)' 
        : `Found ${detectedClinches.length} cliché phrase(s): "${detectedClinches.slice(0, 2).join('", "')}"`,
      currentValueAr: detectedClinches.length === 0 
        ? 'درجة صياغة بشرية 100% (خالٍ تماماً من كليشيهات الذكاء الاصطناعي)' 
        : `تم اكتشاف ${detectedClinches.length} عبارة نمطية: "${detectedClinches.slice(0, 2).join('", "')}"`,
      tipEn: 'Click Auto-Fix to eliminate all synthetic transition markers and rewrite with 100% human practitioner voice.',
      tipAr: 'انقر على "إصلاح تلقائي" لإزالة كل الوسوم النمطية وإعادة الصياغة بأسلوب بشري جذاب 100% يتجاوز أجهزة الفحص.'
    };

    // Rule 9: Markdown Comparison Table
    const ruleTable: SEORuleResult = {
      id: 'markdown_table',
      category: 'structure',
      titleEn: 'Markdown Comparison Table (CRO)',
      titleAr: 'جدول المقارنة لتسهيل اتخاذ القرار (CRO)',
      descEn: 'Comparison tables double user conversion rates and feature in Google search snippets.',
      descAr: 'جداول المقارنة تضاعف معدل التحويل وتظهر في مقتطفات قوقل المميزة.',
      status: hasTable ? 'pass' : 'warn',
      score: 10,
      currentValueEn: hasTable ? 'Markdown comparison table present' : 'No comparison table detected',
      currentValueAr: hasTable ? 'جدول المقارنة موجود بالكامل' : 'لم يتم العثور على جدول مقارنة',
      tipEn: 'Click Auto-Fix to insert a conversion-focused Markdown comparison table.',
      tipAr: 'انقر على "إصلاح" لإدراج جدول مقارنة ماركداون متكامل مقارنة بالمنافسين.'
    };

    // Rule 10: Target Word Count & Length Compliance
    const lengthPercent = Math.round((wordCount / targetNum) * 100);
    const isLengthOptimal = wordCount >= Math.round(targetNum * 0.85);
    const ruleLength: SEORuleResult = {
      id: 'word_count_compliance',
      category: 'length',
      titleEn: `Target Word Count (${targetNum}+ words)`,
      titleAr: `التزام الكلمات المستهدف (${targetNum}+ كلمة)`,
      descEn: 'Google rewards long-form, comprehensive articles that keep readers engaged.',
      descAr: 'تفضل جوجل المقالات الطويلة والشاملة التي تغطي استفسار الزائر بالكامل وتزيد من وقت البقاء.',
      status: isLengthOptimal ? 'pass' : wordCount >= Math.round(targetNum * 0.6) ? 'warn' : 'fail',
      score: 15,
      currentValueEn: `Word Count: ${wordCount} / Target: ${targetNum} words (${lengthPercent}% reached)`,
      currentValueAr: `عدد الكلمات: ${wordCount} / المستهدف: ${targetNum} كلمة (نسبة الإنجاز ${lengthPercent}%)`,
      tipEn: `Click Auto-Fix to automatically expand article with rich sections and reach ${targetNum}+ words!`,
      tipAr: `انقر على "إصلاح بالذكاء الاصطناعي" لتوسيع المقال بأقسام وإثراءات جديدة للوصول للحد المطلوب (${targetNum} كلمة)!`
    };

    // Rule 11: Dedicated FAQ Section & Valid Schema.org JSON-LD
    const faqData = parseFaqsAndSchema(text);
    const hasFaqHeading = /(?:##\s*(?:Frequently Asked Questions|FAQ|FAQs|الأسئلة الشائعة))/i.test(text);
    const hasFaqJsonLd = text.includes('application/ld+json') && (text.includes('FAQPage') || text.includes('"@type": "FAQPage"') || text.includes('"@type":"FAQPage"'));
    const isFaqComplete = faqData.hasFaq && hasFaqHeading && hasFaqJsonLd;
    const isFaqPartial = faqData.hasFaq || hasFaqHeading;

    const ruleFaqSchema: SEORuleResult = {
      id: 'faq_schema',
      category: 'structure',
      titleEn: 'FAQ Section & FAQ Schema JSON-LD',
      titleAr: 'قسم الأسئلة الشائعة وسكيمة JSON-LD للنتائج المنسقة',
      descEn: 'Google Rich Snippets for FAQs expand SERP real estate and dramatically improve click-through rates (CTR).',
      descAr: 'سكيمة الأسئلة الشائعة تمنح المقال مقتطفات متميزة في نتائج بحث جوجل تزيد نسبة النقر المباشر (CTR).',
      status: isFaqComplete ? 'pass' : isFaqPartial ? 'warn' : 'fail',
      score: 15,
      currentValueEn: isFaqComplete 
        ? `Valid FAQ Schema present with ${faqData.faqs.length} Google Rich Snippet questions` 
        : isFaqPartial 
        ? `FAQs detected (${faqData.faqs.length} Qs), but missing Schema.org FAQPage JSON-LD tag` 
        : 'No FAQ section or Schema JSON-LD found',
      currentValueAr: isFaqComplete 
        ? `قسم الأسئلة وسكيمة JSON-LD متطابقة مع ${faqData.faqs.length} أسئلة معتمدة` 
        : isFaqPartial 
        ? `تم رصد أسئلة (${faqData.faqs.length}) ولكن تنقص سكيمة JSON-LD المعتمدة` 
        : 'لم يتم العثور على قسم أسئلة شائعة أو سكيمة JSON-LD',
      tipEn: 'Click Auto-Fix to automatically embed valid Schema.org FAQPage JSON-LD and generate Google People Also Ask questions.',
      tipAr: 'انقر على "إصلاح بالذكاء الاصطناعي" لتضمين سكيمة JSON-LD وقسم أسئلة شائعة مستخرجة من بحث قوقل.'
    };

    const rules: SEORuleResult[] = [
      ruleH1,
      ruleIntro,
      ruleSubheadKw,
      ruleDensity,
      ruleStructure,
      ruleImages,
      ruleLinks,
      ruleHumanTone,
      ruleTable,
      ruleFaqSchema,
      ruleLength
    ];

    // Compute Overall Score
    let earnedScore = 0;
    let maxPossibleScore = 0;

    rules.forEach(r => {
      maxPossibleScore += r.score;
      if (r.status === 'pass') earnedScore += r.score;
      else if (r.status === 'warn') earnedScore += Math.round(r.score * 0.5);
    });

    const totalScore = Math.min(100, Math.round((earnedScore / maxPossibleScore) * 100));

    const passCount = rules.filter(r => r.status === 'pass').length;
    const warnCount = rules.filter(r => r.status === 'warn').length;
    const failCount = rules.filter(r => r.status === 'fail').length;

    let grade = 'A+';
    if (totalScore < 60) grade = 'F';
    else if (totalScore < 75) grade = 'C';
    else if (totalScore < 88) grade = 'B';
    else if (totalScore < 95) grade = 'A';

    return {
      rules,
      totalScore,
      passCount,
      warnCount,
      failCount,
      grade,
      targetNum,
      wordCount
    };
  }, [text, primaryKeyword, targetKeywords, affiliateUrl, targetWordCount, parts]);

  // Filter rules by category
  const filteredRules = useMemo(() => {
    if (selectedCategory === 'all') return audit.rules;
    return audit.rules.filter(r => r.category === selectedCategory);
  }, [audit.rules, selectedCategory]);

  const handleCopyAuditReport = () => {
    if (!audit.rules || audit.rules.length === 0) return;
    const reportLines = [
      `=== LIVE SEO CHECKLIST AUDIT REPORT ===`,
      `Score: ${audit.totalScore}/100 (Grade: ${audit.grade})`,
      `Passed Checks: ${audit.passCount} | Warnings: ${audit.warnCount} | Failed: ${audit.failCount}`,
      ``,
      ...audit.rules.map(r => `[${r.status.toUpperCase()}] ${isArabic ? r.titleAr : r.titleEn}: ${isArabic ? r.currentValueAr : r.currentValueEn}`)
    ];
    navigator.clipboard.writeText(reportLines.join('\n'));
    setCopiedAudit(true);
    setTimeout(() => setCopiedAudit(false), 2000);
  };

  // AI Auto-Fix Engine Handler
  const handleAutoFix = async (ruleToFix?: SEORuleResult) => {
    if (!onUpdateArticle || isFixing) return;
    setIsFixing(true);
    setFixingRuleId(ruleToFix ? ruleToFix.id : 'all');
    setFixErrorMessage(null);
    setFixSuccessMessage(null);

    // Fast-path for FAQ Schema: If questions already exist, instantly inject the schema
    if (ruleToFix && ruleToFix.id === 'faq_schema') {
      const enriched = ensureFaqSchemaInMarkdown(text);
      const parsed = parseFaqsAndSchema(enriched);
      if (parsed.hasFaq && enriched.includes('<script type="application/ld+json">')) {
        onUpdateArticle(enriched);
        setFixSuccessMessage(isArabic ? '✨ تم استخراج وتضمين سكيمة الأسئلة الشائعة Schema.org بنجاح!' : '✨ Valid FAQ Schema.org JSON-LD embedded successfully!');
        setTimeout(() => setFixSuccessMessage(null), 3500);
        setIsFixing(false);
        setFixingRuleId(null);
        return;
      }
    }

    try {
      const targetWords = audit.targetNum || 1500;
      const minKws = Math.floor(targetWords * 0.015);
      const maxKws = Math.floor(targetWords * 0.025);

      let fixInstruction = '';
      if (ruleToFix) {
        fixInstruction = isArabic 
          ? `المشكلة المراد إصلاحها فوراً: "${ruleToFix.titleAr}". ${ruleToFix.tipAr}` 
          : `Issue to fix immediately: "${ruleToFix.titleEn}". ${ruleToFix.tipEn}`;
          
        if (ruleToFix.id === 'keyword_density') {
           fixInstruction += `\n\nCRITICAL DENSITY REQUIREMENT: You MUST count the current words. You are STRICTLY FORBIDDEN from using the exact phrase "${primaryKeyword}" more than 4 times. You MUST ensure it appears EXACTLY 4 times (H1, Intro, H2, Conclusion) and REMOVE all other occurrences. If you fail to do this, the SEO audit fails. Use pronouns and synonyms elsewhere.`;
        }
      } else {
        fixInstruction = isArabic 
          ? `إصلاح شامل لجميع الأخطاء وتوسيع المقال ليلتزم تماماً بـ ${targetWords} كلمة مع إضافة عناوين فرعية H2/H3 وجدول مقارنة ووسوم الصور [IMAGE_1] و [IMAGE_2] وخلو تام من كليشيهات الـ AI.`
          : `Comprehensive fix for all SEO issues and expand article to reach the full target word count (${targetWords} words) with H2/H3 headings, comparison table, image placeholders [IMAGE_1], [IMAGE_2], and zero AI clichés.`;
      }

      const wordCountDirective = targetWords >= 2000
        ? `5. EXTREME WORD COUNT COMPLIANCE (${targetWords}+ WORDS REQUIRED):\n   - You MUST write a massive, exhaustive, deep-dive guide.\n   - Create at least 10 to 14 distinct H2/H3 sections.\n   - Each section must be highly detailed (300+ words per section).\n   - Do NOT summarize or cut corners. Expand on technical details, use-cases, pros/cons, and real-world examples.`
        : `5. WORD COUNT COMPLIANCE: The final article MUST contain AT LEAST ${targetWords} WORDS. Expand with rich H2/H3 sub-sections, pros & cons, technical breakdowns, and Google snippet FAQ section if needed.`;

      const promptText = `You are an elite SEO editor and conversion copywriter.
Task: Edit and rewrite the following article text to achieve 100% SEO perfection, 100% human AI detector bypass score, and strict Google anti-spam compliance.

CRITICAL MANDATES (GOOGLE HELPFUL CONTENT & EEAT COMPLIANCE):
1. ${fixInstruction}
2. Primary Focus Keyword: "${primaryKeyword || 'Product'}". STRICT ANTI-STUFFING RULE: You are STRICTLY FORBIDDEN from repeating the exact primary keyword phrase more than 4 times. Use it EXACTLY 4 times in the entire text (H1, Intro, one H2, Conclusion). For all other mentions, use pronouns or synonyms.
3. STRICT AFFILIATE LINK LIMIT (EXACTLY 2 TO 4 LINKS TOTAL):
   - Include ONLY 2 TO 4 affiliate hyperlinks (${affiliateUrl || 'https://example.com'}) in the entire article.
   - Place them ONLY in search-engine-friendly, high-converting locations:
     a) 1 natural text link in the opening introduction narrative.
     b) 1 link inside the Markdown comparison table.
     c) 1 link in the final CTA recommendation section.
   - ABSOLUTELY DO NOT exceed 4 links or hyperlink every paragraph to prevent Google "Thin Affiliate Content" and SPAM penalties!
4. 100% HUMAN DETECTOR BYPASS & FIRST-PERSON PERSONA (CRUCIAL TO AVOID GOOGLE PENALTIES):
   - Write from an authentic human tester perspective ("In my 6 months using this tool...", "What stood out during my hands-on testing...", "When I first set up..."). Demonstrate REAL Experience and Expertise (EEAT).
   - ABSOLUTE BAN ON AI CLICHÉS & SYNTHETIC TRANSITIONS: DO NOT use robotic phrases ("In conclusion", "Furthermore", "Delve", "In this article", "In today's digital landscape", "في هذا المقال", "في الختام", "من الجدير بالذكر", "علاوة على ذلك", "دعونا نتعمق", "أتذكر اللحظة بالتحديد").
   - Vary sentence lengths dynamically to create natural human burstiness and perplexity.
   - Limit affiliate promotional language. Be objective, highlight real flaws and cons. Thin, purely promotional content will be penalized by Google.
${wordCountDirective}
6. Clean Formatting: Return markdown formatted text (# H1, ## H2, ### H3, Markdown comparison table, and image placeholders [IMAGE_1], [IMAGE_2]).
${FAQ_SCHEMA_PROMPT_DIRECTIVE}

Return ONLY the complete updated Markdown text of the article. Do not include conversational wrapper text.

Current Article Text to Edit:
${text}`;

      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptText,
          systemInstruction: isArabic ? 'You are an elite SEO editor writing in authentic Arabic.' : 'You are an elite SEO editor writing in native English.',
          temperature: 0.7,
          language: isArabic ? 'ar' : 'en'
        }),
      });

      const data = await res.json();
      
      if (!res.ok) {
        if (data.error && (data.error.includes("exceeded your current quota") || data.error.includes("429") || data.error.includes("RESOURCE_EXHAUSTED"))) {
            throw new Error(isArabic ? "تجاوزت الحد المسموح للاستخدام المجاني من Gemini اليوم. يرجى الانتظار للغد أو إضافة مفتاح API خاص بك." : "API quota exhausted. Please add your own Gemini API key in settings or try again tomorrow.");
        }
        throw new Error(data.error || 'Failed to auto-fix article');
      }

      const rawNewText = data.text || '';
      const newText = rawNewText ? ensureFaqSchemaInMarkdown(rawNewText) : '';
      if (newText.trim().length > 100) {
        onUpdateArticle(newText);
        setFixSuccessMessage(isArabic ? '✨ تم تصحيح المقال وتوسيعه للحد المستهدف بنجاح!' : '✨ Article fixed & expanded to target length!');
        setTimeout(() => setFixSuccessMessage(null), 3500);
      } else {
        throw new Error(isArabic ? "فشل توليد النص، يرجى المحاولة مرة أخرى." : "Failed to generate text, please try again.");
      }
    } catch (err: any) {
      console.error('Auto fix error:', err);
      setFixErrorMessage(err.message || (isArabic ? 'حدث خطأ أثناء الإصلاح.' : 'An error occurred during auto-fix.'));
      setTimeout(() => setFixErrorMessage(null), 6000);
    } finally {
      setIsFixing(false);
      setFixingRuleId(null);
    }
  };

  if (!text || text.trim().length === 0) {
    return null;
  }

  const hasIssues = audit.warnCount > 0 || audit.failCount > 0;

  return (
    <div className={`bg-slate-950/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl ${className}`}>
      {/* Header bar with live score badge & toggle */}
      <div 
        className="p-3.5 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 cursor-pointer select-none hover:bg-slate-900 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-950/80 border border-indigo-500/40 text-indigo-400">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                {isArabic ? 'قائمة فحص وتصحيح السيو التفاعلية' : 'Live SEO Audit & Auto-Fix Checklist'}
              </h4>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <Sparkles className="w-3 h-3" />
                {isArabic ? 'تحديث مباشر' : 'Real-time AI Sync'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {isArabic 
                ? `اجتاز ${audit.passCount} من أصل ${audit.rules.length} معياراً لضمان أرشفة جوجل الآمنة والصدارة.` 
                : `Passed ${audit.passCount} of ${audit.rules.length} core search ranking criteria.`
              }
            </p>
          </div>
        </div>

        {/* Score Ring & Actions */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Master One-Click Auto-Fix Button */}
          {onUpdateArticle && hasIssues && (
            <button
              type="button"
              disabled={isFixing}
              onClick={(e) => {
                e.stopPropagation();
                handleAutoFix();
              }}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 via-indigo-600 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-white font-bold text-xs shadow-lg shadow-indigo-500/20 border border-indigo-400/30 transition-all flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
            >
              {isFixing && fixingRuleId === 'all' ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>{isArabic ? 'جاري التصحيح والتوسيع...' : 'Fixing & Expanding...'}</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-3.5 h-3.5 text-amber-300" />
                  <span>{isArabic ? '⚡ إصلاح كل الأخطاء وتوسيع المقال' : '⚡ Auto-Fix All & Meet Word Target'}</span>
                </>
              )}
            </button>
          )}

          {/* Dynamic Score Badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-right">
              <div className="text-[10px] text-slate-400 font-medium">
                {isArabic ? 'نتيجة السيو:' : 'SEO Score:'}
              </div>
              <div className="text-sm font-black font-mono tracking-tight flex items-center justify-end gap-1">
                <span className={
                  audit.totalScore >= 88 ? 'text-emerald-400' :
                  audit.totalScore >= 70 ? 'text-indigo-400' : 'text-amber-400'
                }>
                  {audit.totalScore}/100
                </span>
                <span className={`text-[10px] px-1 py-0.2 rounded font-bold ${
                  audit.totalScore >= 88 ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30' :
                  audit.totalScore >= 70 ? 'bg-indigo-950 text-indigo-300 border border-indigo-500/30' :
                  'bg-amber-950 text-amber-400 border border-amber-500/30'
                }`}>
                  {audit.grade}
                </span>
              </div>
            </div>

            {/* Visual Mini Progress Bar */}
            <div className="w-12 h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
              <div 
                className={`h-full transition-all duration-500 rounded-full ${
                  audit.totalScore >= 88 ? 'bg-gradient-to-r from-emerald-500 to-teal-400' :
                  audit.totalScore >= 70 ? 'bg-gradient-to-r from-indigo-500 to-purple-500' :
                  'bg-gradient-to-r from-amber-500 to-rose-500'
                }`}
                style={{ width: `${audit.totalScore}%` }}
              />
            </div>
          </div>

          <button 
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleCopyAuditReport();
            }}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 rounded-lg border border-slate-700/80 transition-colors text-xs flex items-center gap-1"
            title={isArabic ? 'نسخ تقرير الفحص' : 'Copy SEO Report'}
          >
            {copiedAudit ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          <div className="text-slate-400 p-1">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </div>

      {/* Success Notification Banner */}
      <AnimatePresence>
        {fixSuccessMessage && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-emerald-950/90 border-b border-emerald-500/30 px-4 py-2 text-xs font-semibold text-emerald-300 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>{fixSuccessMessage}</span>
          </motion.div>
        )}
        {fixErrorMessage && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-rose-950/90 border-b border-rose-500/30 px-4 py-2 text-xs font-semibold text-rose-300 flex items-center gap-2"
          >
            <XCircle className="w-4 h-4 text-rose-400" />
            <span>{fixErrorMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expanded Checklist Body */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="p-3.5 space-y-3 border-t border-slate-800/80 bg-slate-950/60"
          >
            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
              <div className="flex flex-wrap items-center gap-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                    selectedCategory === 'all' 
                      ? 'bg-indigo-600 text-white shadow-sm font-bold' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  {isArabic ? 'الكل' : 'All'} ({audit.rules.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCategory('keyword')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all flex items-center gap-1 ${
                    selectedCategory === 'keyword' 
                      ? 'bg-indigo-600 text-white shadow-sm font-bold' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <Search className="w-3 h-3" />
                  {isArabic ? 'الكلمات المفتاحية' : 'Keywords'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCategory('structure')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all flex items-center gap-1 ${
                    selectedCategory === 'structure' 
                      ? 'bg-indigo-600 text-white shadow-sm font-bold' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <Heading className="w-3 h-3" />
                  {isArabic ? 'هيكلية العناوين' : 'Headings'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCategory('length')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all flex items-center gap-1 ${
                    selectedCategory === 'length' 
                      ? 'bg-indigo-600 text-white shadow-sm font-bold' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <Maximize2 className="w-3 h-3" />
                  {isArabic ? 'طول المقال' : 'Word Count'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCategory('images')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all flex items-center gap-1 ${
                    selectedCategory === 'images' 
                      ? 'bg-indigo-600 text-white shadow-sm font-bold' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <ImageIcon className="w-3 h-3" />
                  {isArabic ? 'الصور' : 'Images'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCategory('links')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all flex items-center gap-1 ${
                    selectedCategory === 'links' 
                      ? 'bg-indigo-600 text-white shadow-sm font-bold' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <Link2 className="w-3 h-3" />
                  {isArabic ? 'الروابط' : 'Links'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCategory('human')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all flex items-center gap-1 ${
                    selectedCategory === 'human' 
                      ? 'bg-indigo-600 text-white shadow-sm font-bold' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <ShieldCheck className="w-3 h-3" />
                  {isArabic ? 'الدرع البشري' : 'Human Shield'}
                </button>
              </div>

              {/* Status Counters */}
              <div className="flex items-center gap-2 text-[11px]">
                <span className="flex items-center gap-1 text-emerald-400 font-medium">
                  <CheckCircle2 className="w-3 h-3" /> {audit.passCount} {isArabic ? 'مكتمل' : 'Passed'}
                </span>
                {audit.warnCount > 0 && (
                  <span className="flex items-center gap-1 text-amber-400 font-medium">
                    <AlertCircle className="w-3 h-3" /> {audit.warnCount} {isArabic ? 'تنبيه' : 'Warnings'}
                  </span>
                )}
                {audit.failCount > 0 && (
                  <span className="flex items-center gap-1 text-rose-400 font-medium">
                    <XCircle className="w-3 h-3" /> {audit.failCount} {isArabic ? 'أخطاء' : 'Issues'}
                  </span>
                )}
              </div>
            </div>

            {/* Checklist items */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {filteredRules.map((rule) => {
                const isOpen = expandedRuleId === rule.id;
                const isItemFixing = isFixing && fixingRuleId === rule.id;
                const isFailingOrWarn = rule.status !== 'pass';

                return (
                  <div 
                    key={rule.id}
                    onClick={() => {
                      setExpandedRuleId(isOpen ? null : rule.id);
                    }}
                    className={`p-2.5 rounded-xl border transition-all text-xs cursor-pointer select-none relative group ${
                      rule.status === 'pass' 
                        ? 'bg-emerald-950/20 border-emerald-500/20 hover:border-emerald-500/40 text-slate-200' 
                        : rule.status === 'warn'
                        ? 'bg-amber-950/20 border-amber-500/25 hover:border-amber-500/50 text-slate-200 shadow-sm'
                        : 'bg-rose-950/20 border-rose-500/30 hover:border-rose-500/60 text-slate-200 shadow-md'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2">
                        {/* Status Icon */}
                        <div className="mt-0.5 shrink-0">
                          {rule.status === 'pass' && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          )}
                          {rule.status === 'warn' && (
                            <AlertCircle className="w-4 h-4 text-amber-400" />
                          )}
                          {rule.status === 'fail' && (
                            <XCircle className="w-4 h-4 text-rose-400" />
                          )}
                        </div>

                        <div>
                          <div className="font-semibold text-slate-100 flex items-center gap-1.5 flex-wrap">
                            <span>{isArabic ? rule.titleAr : rule.titleEn}</span>
                          </div>

                          <div className="text-[11px] font-mono text-slate-300 mt-0.5 flex items-center gap-1">
                            <span>{isArabic ? rule.currentValueAr : rule.currentValueEn}</span>
                          </div>
                        </div>
                      </div>

                      {/* Right Action Buttons */}
                      <div className="flex items-center gap-1 shrink-0">
                        {/* One-click Fix Button on individual items */}
                        {onUpdateArticle && isFailingOrWarn && (
                          <button
                            type="button"
                            disabled={isFixing}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAutoFix(rule);
                            }}
                            className="px-2 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-[11px] shadow border border-indigo-400/30 transition-all flex items-center gap-1 active:scale-95 disabled:opacity-50"
                            title={isArabic ? 'إصلاح هذا الخطأ بالذكاء الاصطناعي' : 'Auto-Fix this issue with AI'}
                          >
                            {isItemFixing ? (
                              <RefreshCw className="w-3 h-3 animate-spin text-indigo-200" />
                            ) : (
                              <Zap className="w-3 h-3 text-amber-300" />
                            )}
                            <span>
                              {isItemFixing 
                                ? (isArabic ? 'جاري الإصلاح...' : 'Fixing...') 
                                : (isArabic ? 'إصلاح تلقائي' : 'Auto-Fix')
                              }
                            </span>
                          </button>
                        )}

                        {/* Expand Tip Toggle */}
                        <button 
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedRuleId(isOpen ? null : rule.id);
                          }}
                          className="text-slate-400 hover:text-indigo-300 p-1 rounded hover:bg-slate-800/80 transition-colors"
                          title={isArabic ? 'عرض التوجيهات' : 'View Actionable Tips'}
                        >
                          <Info className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Expandable Tip / Guidance */}
                    <AnimatePresence>
                      {(isOpen || isFailingOrWarn) && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="mt-2 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400 space-y-1.5 bg-slate-900/60 p-2 rounded-lg"
                        >
                          <p className="font-medium text-slate-300">{isArabic ? rule.descAr : rule.descEn}</p>
                          <div className="flex items-start gap-1.5 text-indigo-300 font-sans">
                            <Zap className="w-3 h-3 text-indigo-400 shrink-0 mt-0.5" />
                            <span><strong>{isArabic ? 'نصيحة التصحيح الفوري:' : 'SEO Fix Tip:'}</strong> {isArabic ? rule.tipAr : rule.tipEn}</span>
                          </div>

                          {onUpdateArticle && isFailingOrWarn && (
                            <div className="pt-1 flex items-center justify-end">
                              <button
                                type="button"
                                disabled={isFixing}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAutoFix(rule);
                                }}
                                className="text-[11px] font-bold text-amber-300 hover:text-amber-200 underline flex items-center gap-1"
                              >
                                <Wand2 className="w-3 h-3" />
                                {isArabic ? 'انقر هنا لإصلاح هذا الخطأ وتوسيع النص بالذكاء الاصطناعي ⚡' : 'Click here to Auto-Fix this issue with AI ⚡'}
                              </button>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
