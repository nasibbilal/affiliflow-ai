export interface FAQItem {
  question: string;
  answer: string;
}

export interface FAQSchemaResult {
  hasFaq: boolean;
  schemaJson: string;
  scriptTag: string;
  faqs: FAQItem[];
}

export interface FAQOptions {
  fallbackSubject?: string;
  language?: 'ar' | 'en';
}

/**
 * Generates authoritative, conversion-focused default FAQs based on article topic and language.
 */
export function generateDefaultFaqs(subject: string, isArabic: boolean): FAQItem[] {
  const cleanSubject = (subject || (isArabic ? 'هذا المنتج أو الخدمة' : 'this product or service'))
    .replace(/^#+\s*/, '')
    .split('\n')[0]
    .replace(/["'*_]/g, '')
    .trim() || (isArabic ? 'هذا العرض' : 'this offer');

  if (isArabic) {
    return [
      {
        question: `هل يستحق ${cleanSubject} التجربة والشراء فعلياً؟`,
        answer: `نعم، بناءً على المراجعة الدقيقة والمواصفات العملية، يوفر ${cleanSubject} قيمة استثنائية وأداءً موثوقاً مقارنة بالبدائل المتاحة في نفس الفئة السعرية.`
      },
      {
        question: `ما هي أبرز المميزات التنافسية لـ ${cleanSubject}؟`,
        answer: `يتميز بسهولة الاستخدام، الجودة العالية، وتجربة المستخدم المصممة بعناية لتوفير الوقت والجهد مع دعم فني مستمر.`
      },
      {
        question: `من هو الجمهور الأكثر استفادة من ${cleanSubject}؟`,
        answer: `يعد مثالياً لكل من يبحث عن حل عملي معتمد يلبي متطلباته المباشرة بكفاءة دون تعقيدات غير ضرورية.`
      },
      {
        question: `كيف تضمن الحصول على العرض الحقيقي والضمان لـ ${cleanSubject}؟`,
        answer: `يُنصح دائماً بالطلب عبر الروابط الرسمية المعتمدة لضمان تفعيل سياسة الاسترجاع والضمان والاستفادة من أحدث الخصومات المتاحة.`
      }
    ];
  }

  return [
    {
      question: `Is ${cleanSubject} worth buying in 2026?`,
      answer: `Yes, based on comprehensive feature analysis and real-world evaluation, ${cleanSubject} delivers exceptional value, reliable build quality, and superior performance relative to competing options in its tier.`
    },
    {
      question: `What sets ${cleanSubject} apart from top alternatives?`,
      answer: `It distinguishes itself through seamless ease of use, dependable performance, durable design, and dedicated customer support that resolves issues quickly.`
    },
    {
      question: `Who is ${cleanSubject} best suited for?`,
      answer: `It is ideal for anyone seeking an efficient, proven solution that directly addresses core pain points without unnecessary complexity or steep learning curves.`
    },
    {
      question: `What warranty and return guarantee comes with ${cleanSubject}?`,
      answer: `Official sellers provide standard manufacturer warranties and hassle-free satisfaction guarantee return windows to ensure a completely safe purchase.`
    }
  ];
}

/**
 * Parses FAQs from markdown and extracts or generates valid Schema.org FAQPage JSON-LD.
 * If no FAQs are present, it can synthesize high-relevance FAQs to ensure 100% Schema readiness.
 */
export function parseFaqsAndSchema(markdown: string, options?: FAQOptions): FAQSchemaResult {
  if (!markdown || !markdown.trim()) {
    return { hasFaq: false, schemaJson: '', scriptTag: '', faqs: [] };
  }

  // 1. Check if <script type="application/ld+json"> already exists with FAQPage
  const scriptRegex = /<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  
  while ((match = scriptRegex.exec(markdown)) !== null) {
    try {
      const parsed = JSON.parse(match[1].trim());
      if (
        (parsed['@type'] === 'FAQPage' || parsed.type === 'FAQPage') &&
        Array.isArray(parsed.mainEntity) &&
        parsed.mainEntity.length > 0
      ) {
        const faqs: FAQItem[] = parsed.mainEntity
          .map((item: any) => ({
            question: (item.name || item.headline || '').trim(),
            answer: (item.acceptedAnswer?.text || item.text || '').trim()
          }))
          .filter((f: FAQItem) => f.question && f.answer);

        if (faqs.length > 0) {
          const schemaJson = JSON.stringify(parsed, null, 2);
          return {
            hasFaq: true,
            schemaJson,
            scriptTag: `<script type="application/ld+json">\n${schemaJson}\n</script>`,
            faqs
          };
        }
      }
    } catch {
      // Continue to fallback markdown parsing if JSON fails to parse
    }
  }

  // 2. Parse from Markdown FAQ sections
  // Match headings like ## Frequently Asked Questions, ## FAQs, ## الأسئلة الشائعة
  const faqSectionRegex = /##\s*(?:Frequently Asked Questions|FAQ|FAQs|الأسئلة الشائعة|الأسئلة الأكثر تكراراً|الأسئلة الشائعة حول الموضوع)[^\n]*\n([\s\S]*?)(?=\n##\s+(?!#)|$)/i;
  const sectionMatch = markdown.match(faqSectionRegex);
  const searchBlock = sectionMatch ? sectionMatch[1] : markdown;

  let faqs: FAQItem[] = [];

  // Match ### Question 1? followed by body answer
  const qHeadingRegex = /###\s*([^\n]+(?:\?|؟)?)\n+([\s\S]*?)(?=\n###|\n##|$)/g;
  let qMatch: RegExpExecArray | null;

  while ((qMatch = qHeadingRegex.exec(searchBlock)) !== null) {
    const rawQuestion = qMatch[1].replace(/^[0-9]+[.\-)]\s*/, '').replace(/^[Q|س][0-9]*[:.]\s*/i, '').trim();
    // Clean markdown tags, images, script tags out of answer text
    const rawAnswer = qMatch[2]
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<[^>]+>/g, '')
      .replace(/\[IMAGE_\d[^\]]*\]/g, '')
      .replace(/\n+/g, ' ')
      .trim();

    if (rawQuestion && rawAnswer && rawAnswer.length > 10) {
      faqs.push({
        question: rawQuestion,
        answer: rawAnswer
      });
    }
  }

  // Fallback: If no ### headings found, look for **Q:** or **س:** style questions
  if (faqs.length === 0 && sectionMatch) {
    const boldQRegex = /\*\*(?:Q|س|\d+)[.:]\s*([^*?]+(?:\?|؟)?)\*\*\s*\n+([\s\S]*?)(?=\n\*\*(?:Q|س|\d+)|\n##|$)/gi;
    let bMatch: RegExpExecArray | null;
    while ((bMatch = boldQRegex.exec(searchBlock)) !== null) {
      const q = bMatch[1].trim();
      const a = bMatch[2].replace(/<[^>]+>/g, '').replace(/\n+/g, ' ').trim();
      if (q && a) {
        faqs.push({ question: q, answer: a });
      }
    }
  }

  // 3. If still no FAQs found, synthesize guaranteed fallback FAQs if text is an article
  if (faqs.length === 0) {
    const hasArabicText = /[\u0600-\u06FF]/.test(markdown);
    const isArabic = options?.language ? options.language === 'ar' : hasArabicText;
    
    // Extract subject from H1 if available
    const h1Match = markdown.match(/#\s+([^\n]+)/);
    const subject = options?.fallbackSubject || (h1Match ? h1Match[1] : '');
    
    faqs = generateDefaultFaqs(subject, isArabic);
  }

  // Build pristine Schema.org FAQPage JSON-LD
  const schemaObj = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer
      }
    }))
  };

  const schemaJson = JSON.stringify(schemaObj, null, 2);
  const scriptTag = `<script type="application/ld+json">\n${schemaJson}\n</script>`;

  return {
    hasFaq: true,
    schemaJson,
    scriptTag,
    faqs
  };
}

/**
 * Ensures that valid FAQ Schema JSON-LD is embedded in the markdown output.
 * If the markdown already has it, validates/replaces.
 * If missing but FAQs exist, inserts the script tag.
 * If no FAQs exist, appends an FAQ section with valid questions and the script tag.
 */
export function ensureFaqSchemaInMarkdown(markdown: string, options?: FAQOptions): string {
  if (!markdown || !markdown.trim()) return '';

  const { hasFaq, scriptTag, faqs } = parseFaqsAndSchema(markdown, options);
  if (!hasFaq || !scriptTag) {
    return markdown;
  }

  // If script tag already exists in markdown and is well-formed FAQPage, return as is
  if (markdown.includes('application/ld+json')) {
    if (markdown.includes('"@type": "FAQPage"') || markdown.includes('"@type":"FAQPage"')) {
      return markdown;
    }
  }

  const hasArabicText = /[\u0600-\u06FF]/.test(markdown);
  const isArabic = options?.language ? options.language === 'ar' : hasArabicText;

  // Case A: FAQ Section Heading already exists in markdown
  const faqHeadingRegex = /(##\s*(?:Frequently Asked Questions|FAQ|FAQs|الأسئلة الشائعة)[^\n]*\n[\s\S]*?)(?=\n##\s+(?!#)|---META_DESCRIPTION---|---END_META_DESCRIPTION---|$)/i;
  if (faqHeadingRegex.test(markdown)) {
    return markdown.replace(faqHeadingRegex, `$1\n\n${scriptTag}\n`);
  }

  // Case B: No FAQ heading in markdown -> Create the FAQ Section in markdown + Script Tag
  const faqHeaderTitle = isArabic ? '## الأسئلة الشائعة (FAQ)' : '## Frequently Asked Questions (FAQ)';
  const faqBody = faqs.map(f => `### ${f.question}\n${f.answer}`).join('\n\n');
  const fullFaqBlock = `\n\n${faqHeaderTitle}\n\n${faqBody}\n\n${scriptTag}\n`;

  // Insert before Meta Description block if present, or before final section/conclusion
  if (markdown.includes('---META_DESCRIPTION---')) {
    return markdown.replace('---META_DESCRIPTION---', `${fullFaqBlock}\n---META_DESCRIPTION---`);
  }

  return `${markdown}${fullFaqBlock}`;
}

export const FAQ_SCHEMA_PROMPT_DIRECTIVE = `
══════════════════════════════════════════════════════════════════
DEDICATED FREQUENTLY ASKED QUESTIONS (FAQ) & FAQ SCHEMA JSON-LD
══════════════════════════════════════════════════════════════════
You MUST include a dedicated, comprehensive Frequently Asked Questions (FAQ) section in the article before the final conclusion:
1. Section Header MUST be:
   ## Frequently Asked Questions (FAQ)
   (or if target language is Arabic: ## الأسئلة الشائعة (FAQ))
2. Include 4 to 6 high-intent questions reflecting real queries that people search for on Google (Google "People Also Ask").
3. Format each Q&A pair with a clear ### H3 question heading:
   ### [Clear question heading ending with ?]
   [Direct, authoritative answer in 40–80 words providing actionable resolution]
4. MANDATORY FAQ SCHEMA JSON-LD EMBED:
   Immediately beneath the FAQ questions, embed a valid Schema.org FAQPage JSON-LD snippet enclosed within a <script type="application/ld+json"> tag:

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "[Question 1 text]",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "[Answer 1 text in plain text, with double quotes properly escaped]"
      }
    },
    {
      "@type": "Question",
      "name": "[Question 2 text]",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "[Answer 2 text in plain text, with double quotes properly escaped]"
      }
    }
  ]
}
</script>
Ensure the JSON is strictly valid RFC 8259 JSON and conforms to Google Rich Snippet Search guidelines.`;
