'use client';

import React, { useState } from 'react';
import { marked } from 'marked';
import { useApp } from '@/components/providers';
import { Button, Input, Card, Label, Select, Textarea } from '@/components/ui';
import { 
  Share2, Send, Check, Copy, ExternalLink, Globe, ShoppingBag, 
  Settings, AlertCircle, CheckCircle2, RefreshCw, X, Download, 
  FileCode, FileText, Sparkles, ArrowRight, ShieldCheck, Layers
} from 'lucide-react';

export interface ExportSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  articleText: string;
  defaultTitle?: string;
  images?: { url: string; alt?: string; category?: string }[];
  primaryKeyword?: string;
  niche?: string;
}

export function ExportSyncModal({
  isOpen,
  onClose,
  articleText,
  defaultTitle = '',
  images = [],
  primaryKeyword = '',
  niche = ''
}: ExportSyncModalProps) {
  const { apiKeys, updateApiKey, language } = useApp();
  const isArabic = language === 'ar';

  // Extract initial title
  const initialExtractedTitle = React.useMemo(() => {
    if (defaultTitle) return defaultTitle;
    const match = articleText.match(/^#\s+(.+)$/m);
    if (match && match[1]) return match[1].replace(/[*_#`]/g, '').trim();
    return primaryKeyword ? `${primaryKeyword} Comprehensive In-Depth Review` : 'Complete Product Review';
  }, [defaultTitle, articleText, primaryKeyword]);

  const [selectedPlatform, setSelectedPlatform] = useState<'wordpress' | 'shopify' | 'webhook' | 'files'>('wordpress');
  const [articleTitle, setArticleTitle] = useState(initialExtractedTitle);
  const [publishStatus, setPublishStatus] = useState<'draft' | 'publish'>('draft');
  const [includeDisclosure, setIncludeDisclosure] = useState(true);
  const [includeImages, setIncludeImages] = useState(true);
  const [tagsInput, setTagsInput] = useState(() => {
    return [primaryKeyword, niche, 'Review', 'Buying Guide'].filter(Boolean).join(', ');
  });

  // Inline credentials override / configuration states
  const [showConfigDrawer, setShowConfigDrawer] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  // Sync / Export states
  const [isExporting, setIsExporting] = useState(false);
  const [exportResult, setExportResult] = useState<{
    success: boolean;
    platform?: string;
    postId?: string | number;
    title?: string;
    status?: string;
    viewUrl?: string;
    editUrl?: string;
    message?: string;
    error?: string;
  } | null>(null);

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState<'html' | 'md' | null>(null);

  if (!isOpen) return null;

  // Platform credentials check
  const isWpConfigured = !!(apiKeys.wpUrl && apiKeys.wpUsername && apiKeys.wpAppPassword);
  const isShopifyConfigured = !!(apiKeys.shopifyStoreUrl && apiKeys.shopifyAdminToken);
  const isWebhookConfigured = !!apiKeys.customWebhookUrl;

  const handleTestConnection = async () => {
    setTestingConnection(true);
    setTestResult(null);

    try {
      const res = await fetch('/api/export-cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'test',
          platform: selectedPlatform,
          keys: apiKeys
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setTestResult({ success: true, message: data.message || 'Connection verified successfully!' });
      } else {
        setTestResult({ success: false, message: data.error || 'Connection failed.' });
      }
    } catch (e: any) {
      setTestResult({ success: false, message: e.message || 'Network error' });
    } finally {
      setTestingConnection(false);
    }
  };

  const handleSyncNow = async () => {
    setIsExporting(true);
    setExportResult(null);

    try {
      const parsedTags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);
      const res = await fetch('/api/export-cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'export',
          platform: selectedPlatform,
          articleText: articleText,
          articleTitle: articleTitle,
          status: publishStatus,
          tags: parsedTags,
          images: includeImages ? images : [],
          includeDisclosure: includeDisclosure,
          keys: apiKeys
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setExportResult(data);
      } else {
        setExportResult({
          success: false,
          error: data.error || 'Failed to export article.'
        });
      }
    } catch (err: any) {
      setExportResult({
        success: false,
        error: err.message || 'Export request failed.'
      });
    } finally {
      setIsExporting(false);
    }
  };

  const downloadFile = (filename: string, content: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadMarkdown = () => {
    downloadFile(`${articleTitle.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'review-article'}.md`, articleText, 'text/markdown');
  };

  const getBloggerOptimizedHtml = () => {
    // Parse Markdown to HTML
    let htmlContent = marked.parse(articleText) as string;
    
    // Ensure all links open in new tab and have SEO rel attributes
    htmlContent = htmlContent.replace(/<a /g, '<a target="_blank" rel="noopener nofollow" ');

    // Inject title as H1 at the top if not already present
    let fullBody = htmlContent;
    if (!htmlContent.toLowerCase().includes('<h1')) {
      fullBody = `<h1>${articleTitle}</h1>\n${htmlContent}`;
    }
    
    return fullBody;
  };

  const handleDownloadHtml = () => {
    const fullBody = getBloggerOptimizedHtml();
    
    const plainHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${articleTitle}</title>
  <style>
    /* Clean, white-background, default styling for Blogger/SEO */
    body { font-family: Arial, Helvetica, sans-serif; line-height: 1.6; color: #111; background-color: #fff; max-width: 800px; margin: 40px auto; padding: 0 20px; }
    h1 { font-size: 28px; color: #000; margin-bottom: 24px; }
    h2 { font-size: 24px; color: #222; margin-top: 32px; border-bottom: 1px solid #eee; padding-bottom: 8px; }
    h3 { font-size: 20px; color: #333; margin-top: 24px; }
    p { margin-bottom: 16px; }
    a { color: #0056b3; text-decoration: underline; font-weight: bold; }
    img { max-width: 100%; height: auto; display: block; margin: 20px auto; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
    ul, ol { margin-bottom: 20px; padding-left: 30px; }
    li { margin-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; margin: 24px 0; }
    th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
    th { background-color: #f9f9f9; font-weight: bold; }
    blockquote { border-left: 4px solid #0056b3; background-color: #f4f8fb; padding: 16px; margin: 24px 0; font-style: italic; color: #444; }
  </style>
</head>
<body>
${fullBody}
</body>
</html>`;
    downloadFile(`${articleTitle.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'review-article'}.html`, plainHtml, 'text/html');
  };

  const handleCopyCode = (type: 'html' | 'md') => {
    const textToCopy = type === 'md' ? articleText : getBloggerOptimizedHtml();
    navigator.clipboard.writeText(textToCopy);
    setCopiedCode(type);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md px-4 p-2 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <Card className="w-full max-w-2xl bg-slate-900 border-slate-700 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col animate-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-lg shadow-indigo-500/10">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">
                  {isArabic ? 'تصدير ومزامنة المقال مع CMS' : 'Export & Sync Review to CMS'}
                </h2>
                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full font-semibold border border-indigo-500/30">
                  WordPress & Shopify API
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {isArabic ? 'انشر مراجعتك الغنية بالصور والروابط مباشرة إلى متجرك أو مدونتك بضغطة زر' : 'Publish your SEO article with styled tables, images & affiliate links directly to your CMS.'}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1 custom-scrollbar">
          
          {/* SUCCESS BANNER */}
          {exportResult && exportResult.success && (
            <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 shadow-xl space-y-3 animate-in slide-in-from-top-3 duration-300">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-emerald-300">
                    {exportResult.message || 'Article Synchronized Successfully!'}
                  </h4>
                  <p className="text-xs text-emerald-200/80 mt-0.5">
                    {isArabic ? 'تم رفع المقال بتنسيق HTML كامل وتضمين الصور والروابط وجداول المقارنة.' : 'Article uploaded with formatted HTML, embedded images, tables, and affiliate tags.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-emerald-500/30">
                {exportResult.viewUrl && (
                  <a 
                    href={exportResult.viewUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md transition-all"
                  >
                    <span>{isArabic ? 'معاينة المقال المباشر' : 'View Live Article'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {exportResult.editUrl && (
                  <a 
                    href={exportResult.editUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all"
                  >
                    <span>{isArabic ? 'فتح في لوحة تحكم CMS' : 'Edit in CMS Dashboard'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  onClick={() => {
                    const url = exportResult.viewUrl || exportResult.editUrl || '';
                    if (url) {
                      navigator.clipboard.writeText(url);
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 2000);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700/80"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? (isArabic ? 'تم النسخ!' : 'Copied!') : (isArabic ? 'نسخ الرابط' : 'Copy Link')}</span>
                </button>
              </div>
            </div>
          )}

          {/* ERROR BANNER */}
          {exportResult && !exportResult.success && (
            <div className="p-4 rounded-2xl bg-rose-950/80 border border-rose-500/50 flex items-start gap-3 text-xs text-rose-200 animate-in shake">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-rose-300 font-bold mb-0.5">Export Failed</strong>
                {exportResult.error || 'Check API credentials in Settings and try again.'}
              </div>
            </div>
          )}

          {/* PLATFORM SELECTOR TABS */}
          <div>
            <Label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-2">
              {isArabic ? '1. اختر منصة النشر أو الوجهة:' : '1. Select Publishing Destination:'}
            </Label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              
              {/* WordPress */}
              <button
                type="button"
                onClick={() => setSelectedPlatform('wordpress')}
                className={`p-3 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                  selectedPlatform === 'wordpress'
                    ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-500/10'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-base">
                    W
                  </div>
                  {isWpConfigured ? (
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" title="API Configured" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-amber-400/60" title="Missing Config" />
                  )}
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-200">WordPress</div>
                  <div className="text-[10px] text-slate-400">REST API Sync</div>
                </div>
              </button>

              {/* Shopify Blog */}
              <button
                type="button"
                onClick={() => setSelectedPlatform('shopify')}
                className={`p-3 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                  selectedPlatform === 'shopify'
                    ? 'bg-emerald-600/20 border-emerald-500 text-white shadow-lg shadow-emerald-500/10'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  {isShopifyConfigured ? (
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" title="API Configured" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-amber-400/60" title="Missing Config" />
                  )}
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-200">Shopify Blog</div>
                  <div className="text-[10px] text-slate-400">Admin API Sync</div>
                </div>
              </button>

              {/* Webhook / Zapier */}
              <button
                type="button"
                onClick={() => setSelectedPlatform('webhook')}
                className={`p-3 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                  selectedPlatform === 'webhook'
                    ? 'bg-amber-600/20 border-amber-500 text-white shadow-lg shadow-amber-500/10'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                    <Send className="w-4 h-4" />
                  </div>
                  {isWebhookConfigured ? (
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-slate-600" />
                  )}
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-200">Custom Webhook</div>
                  <div className="text-[10px] text-slate-400">Zapier / Make</div>
                </div>
              </button>

              {/* Files & HTML Download */}
              <button
                type="button"
                onClick={() => setSelectedPlatform('files')}
                className={`p-3 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                  selectedPlatform === 'files'
                    ? 'bg-purple-600/20 border-purple-500 text-white shadow-lg shadow-purple-500/10'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
                    <Download className="w-4 h-4" />
                  </div>
                  <span className="w-2 h-2 rounded-full bg-purple-400" />
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-200">Download & Copy</div>
                  <div className="text-[10px] text-slate-400">.HTML / .MD Files</div>
                </div>
              </button>

            </div>
          </div>

          {/* CREDENTIALS STATUS & INLINE CONFIGURATION ACCORDION */}
          {selectedPlatform !== 'files' && (
            <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Settings className="w-3.5 h-3.5 text-indigo-400" />
                    <span>
                      {selectedPlatform === 'wordpress' ? 'WordPress Credentials' : selectedPlatform === 'shopify' ? 'Shopify API Credentials' : 'Webhook Target URL'}
                    </span>
                  </div>
                  {((selectedPlatform === 'wordpress' && isWpConfigured) || (selectedPlatform === 'shopify' && isShopifyConfigured) || (selectedPlatform === 'webhook' && isWebhookConfigured)) ? (
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1 font-mono">
                      ✓ Configured
                    </span>
                  ) : (
                    <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1 font-mono">
                      ⚠️ Needs Setup
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleTestConnection}
                    disabled={testingConnection}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1 transition-colors"
                  >
                    <RefreshCw className={`w-3 h-3 ${testingConnection ? 'animate-spin text-indigo-400' : ''}`} />
                    <span>{testingConnection ? 'Testing...' : 'Test Connection'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowConfigDrawer(!showConfigDrawer)}
                    className="text-[11px] text-indigo-400 hover:text-indigo-300 underline font-medium"
                  >
                    {showConfigDrawer ? 'Hide Details' : 'Configure'}
                  </button>
                </div>
              </div>

              {testResult && (
                <div className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                  testResult.success 
                    ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300' 
                    : 'bg-rose-950/60 border border-rose-500/40 text-rose-300'
                }`}>
                  {testResult.success ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                  <span className="truncate">{testResult.message}</span>
                </div>
              )}

              {/* Collapsible Quick Settings Inputs */}
              {showConfigDrawer && (
                <div className="space-y-3 pt-3 border-t border-slate-800/80 animate-in fade-in">
                  {selectedPlatform === 'wordpress' && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <Label className="text-[10px] text-slate-400">Site URL</Label>
                        <Input 
                          placeholder="https://myblog.com" 
                          value={apiKeys.wpUrl || ''} 
                          onChange={e => updateApiKey('wpUrl', e.target.value)}
                          className="h-8 text-xs font-mono mt-1" 
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] text-slate-400">Username / Admin</Label>
                        <Input 
                          placeholder="admin" 
                          value={apiKeys.wpUsername || ''} 
                          onChange={e => updateApiKey('wpUsername', e.target.value)}
                          className="h-8 text-xs mt-1" 
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] text-slate-400">Application Password</Label>
                        <Input 
                          type="password"
                          placeholder="xxxx xxxx xxxx xxxx" 
                          value={apiKeys.wpAppPassword || ''} 
                          onChange={e => updateApiKey('wpAppPassword', e.target.value)}
                          className="h-8 text-xs font-mono mt-1" 
                        />
                      </div>
                    </div>
                  )}

                  {selectedPlatform === 'shopify' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <Label className="text-[10px] text-slate-400">Store Domain</Label>
                        <Input 
                          placeholder="your-store.myshopify.com" 
                          value={apiKeys.shopifyStoreUrl || ''} 
                          onChange={e => updateApiKey('shopifyStoreUrl', e.target.value)}
                          className="h-8 text-xs font-mono mt-1" 
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] text-slate-400">Admin API Access Token (shpat_...)</Label>
                        <Input 
                          type="password"
                          placeholder="shpat_xxxxxxxxxxxx" 
                          value={apiKeys.shopifyAdminToken || ''} 
                          onChange={e => updateApiKey('shopifyAdminToken', e.target.value)}
                          className="h-8 text-xs font-mono mt-1" 
                        />
                      </div>
                    </div>
                  )}

                  {selectedPlatform === 'webhook' && (
                    <div>
                      <Label className="text-[10px] text-slate-400">Webhook Endpoint URL (Zapier / Make / n8n)</Label>
                      <Input 
                        placeholder="https://hooks.zapier.com/hooks/catch/..." 
                        value={apiKeys.customWebhookUrl || ''} 
                        onChange={e => updateApiKey('customWebhookUrl', e.target.value)}
                        className="h-8 text-xs font-mono mt-1" 
                      />
                    </div>
                  )}

                  <p className="text-[10px] text-slate-400">
                    💡 All credentials are saved automatically to your local settings for future 1-click syncs.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ARTICLE SYNC OPTIONS (FOR CMS & WEBHOOK) */}
          {selectedPlatform !== 'files' ? (
            <div className="space-y-4">
              <div>
                <Label className="text-xs font-semibold text-slate-300">
                  {isArabic ? 'عنوان المقال في CMS:' : 'Article Title in CMS:'}
                </Label>
                <Input 
                  value={articleTitle}
                  onChange={e => setArticleTitle(e.target.value)}
                  className="mt-1 text-sm font-semibold text-slate-100"
                  placeholder="Enter custom post title..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold text-slate-300">
                    {isArabic ? 'حالة النشر (Publishing Status):' : 'Publishing Status:'}
                  </Label>
                  <Select 
                    value={publishStatus} 
                    onChange={e => setPublishStatus(e.target.value as 'draft' | 'publish')}
                    className="mt-1 text-xs"
                  >
                    <option value="draft">📝 Draft (مسودة - Recommended for SEO Review)</option>
                    <option value="publish">🚀 Publish Live (نشر فوري مباشر)</option>
                  </Select>
                </div>

                <div>
                  <Label className="text-xs font-semibold text-slate-300">
                    {isArabic ? 'الوسوم والكلمات المفتاحية (Tags):' : 'Tags & Keywords:'}
                  </Label>
                  <Input 
                    value={tagsInput}
                    onChange={e => setTagsInput(e.target.value)}
                    className="mt-1 text-xs"
                    placeholder="tag1, tag2, tag3"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 space-y-2.5">
                <label className="flex items-center justify-between text-xs cursor-pointer">
                  <span className="text-slate-300 font-medium flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>{isArabic ? 'تضمين إفصاح التسويق بالعمولة (FTC Disclosure)' : 'Include Affiliate Disclosure Banner'}</span>
                  </span>
                  <input 
                    type="checkbox" 
                    checked={includeDisclosure}
                    onChange={e => setIncludeDisclosure(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-indigo-500"
                  />
                </label>

                <label className="flex items-center justify-between text-xs cursor-pointer pt-2 border-t border-slate-800/60">
                  <span className="text-slate-300 font-medium flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    <span>{isArabic ? 'تضمين صور المنتج الحقيقية وجداول المقارنة' : 'Embed Scraped Product Photos & Comparison Tables'}</span>
                  </span>
                  <input 
                    type="checkbox" 
                    checked={includeImages}
                    onChange={e => setIncludeImages(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-indigo-500"
                  />
                </label>
              </div>

            </div>
          ) : (
            /* DOWNLOAD & COPY FILES SECTION */
            <div className="space-y-4">
              <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <Download className="w-4 h-4 text-purple-400" />
                  <span>{isArabic ? 'تنزيل ملفات المقال الجاهزة للنشر:' : 'Direct File Downloads:'}</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Button 
                    onClick={handleDownloadHtml}
                    variant="outline" 
                    className="border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 justify-start h-12"
                  >
                    <FileCode className="w-5 h-5 text-indigo-400 mr-2 shrink-0" />
                    <div className="text-left">
                      <div className="text-xs font-bold">Download .HTML</div>
                      <div className="text-[10px] text-slate-400">Styled Article + CSS</div>
                    </div>
                  </Button>

                  <Button 
                    onClick={handleDownloadMarkdown}
                    variant="outline" 
                    className="border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 justify-start h-12"
                  >
                    <FileText className="w-5 h-5 text-emerald-400 mr-2 shrink-0" />
                    <div className="text-left">
                      <div className="text-xs font-bold">Download .MD</div>
                      <div className="text-[10px] text-slate-400">Pure Markdown with Links</div>
                    </div>
                  </Button>
                </div>
              </div>

              {/* Quick Copy Snippets */}
              <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <Copy className="w-4 h-4 text-indigo-400" />
                  <span>{isArabic ? 'نسخ الكود إلى الحافظة:' : 'Copy Raw Code:'}</span>
                </h4>
                <div className="flex gap-2">
                  <Button 
                    onClick={() => handleCopyCode('html')}
                    className="flex-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                  >
                    {copiedCode === 'html' ? <Check className="w-4 h-4 mr-1.5 text-emerald-400" /> : <CodeIcon className="w-4 h-4 mr-1.5 text-indigo-400" />}
                    {copiedCode === 'html' ? 'Copied HTML!' : 'Copy Formatted HTML'}
                  </Button>
                  <Button 
                    onClick={() => handleCopyCode('md')}
                    className="flex-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                  >
                    {copiedCode === 'md' ? <Check className="w-4 h-4 mr-1.5 text-emerald-400" /> : <Copy className="w-4 h-4 mr-1.5 text-emerald-400" />}
                    {copiedCode === 'md' ? 'Copied Markdown!' : 'Copy Raw Markdown'}
                  </Button>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between shrink-0">
          <Button 
            variant="ghost" 
            onClick={onClose}
            className="text-xs text-slate-400 hover:text-slate-200"
          >
            {isArabic ? 'إغلاق' : 'Close'}
          </Button>

          {selectedPlatform !== 'files' ? (
            <Button
              onClick={handleSyncNow}
              disabled={isExporting}
              className={`text-xs font-bold px-6 shadow-xl ${
                selectedPlatform === 'wordpress' 
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20' 
                  : selectedPlatform === 'shopify'
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                  : 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/20'
              }`}
            >
              {isExporting ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  <span>{isArabic ? 'جاري المزامنة مع CMS...' : 'Syncing to CMS...'}</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  <span>
                    {isArabic 
                      ? (publishStatus === 'publish' ? `نشر المقال فوراً على ${selectedPlatform === 'wordpress' ? 'WordPress' : selectedPlatform === 'shopify' ? 'Shopify' : 'Webhook'}` : `إنشاء مسودة على ${selectedPlatform === 'wordpress' ? 'WordPress' : selectedPlatform === 'shopify' ? 'Shopify' : 'Webhook'}`)
                      : `Sync & Export to ${selectedPlatform === 'wordpress' ? 'WordPress' : selectedPlatform === 'shopify' ? 'Shopify Blog' : 'Webhook'}`
                    }
                  </span>
                </>
              )}
            </Button>
          ) : (
            <Button 
              onClick={handleDownloadHtml}
              className="text-xs font-bold px-6 bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/20"
            >
              <Download className="w-4 h-4 mr-2" />
              <span>{isArabic ? 'تنزيل ملف HTML' : 'Download Complete HTML'}</span>
            </Button>
          )}
        </div>

      </Card>
    </div>
  );
}

function CodeIcon(props: any) {
  return (
    <svg 
      {...props}
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}
