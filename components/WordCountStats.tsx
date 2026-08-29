'use client';

import React from 'react';
import { FileText, Clock, AlignLeft, Hash, CheckCircle2, TrendingUp, Sparkles } from 'lucide-react';

export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  readingTimeMinutes: number;
  paragraphs: number;
  headings: number;
  sentences: number;
}

/**
 * Accurately calculates word count, reading time, characters, and structural metrics
 * across English, Arabic, and Markdown documents.
 */
export function calculateTextStats(text: string): TextStats {
  if (!text || typeof text !== 'string') {
    return {
      words: 0,
      characters: 0,
      charactersNoSpaces: 0,
      readingTimeMinutes: 0,
      paragraphs: 0,
      headings: 0,
      sentences: 0,
    };
  }

  // Remove markdown placeholders and styling tags to count real human words
  const cleanForWords = text
    .replace(/^#+\s+/gm, '') // H1, H2, H3 headers marker
    .replace(/\[IMAGE_\d(?::\s*[^\]]*)?\]/g, '') // Image placeholders
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // [link text](url) -> link text
    .replace(/[*_~`>|#-]/g, ' ') // Special markdown characters & table pipes
    .replace(/<[^>]*>/g, ' ') // Raw HTML tags if any
    .replace(/\s+/g, ' ')
    .trim();

  // Split by whitespace to extract words accurately
  const wordsArray = cleanForWords.length > 0 
    ? cleanForWords.split(/\s+/).filter(w => w.trim().length > 0)
    : [];
  const words = wordsArray.length;

  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, '').length;

  // Paragraphs
  const paragraphs = text
    .split(/\n\s*\n/)
    .map(p => p.trim())
    .filter(p => p.length > 0 && !p.startsWith('[IMAGE_')).length;

  // Headings
  const headings = (text.match(/^#+\s+.+$/gm) || []).length;

  // Sentences (approximate across Western punctuation .!? and Arabic ؟)
  const sentencesMatch = text.match(/[^.!?؟\n]+[.!?؟]+(?:\s|$)/g);
  const sentences = sentencesMatch ? sentencesMatch.length : (words > 0 ? 1 : 0);

  // Reading time at ~200 words per minute average reading pace
  const readingTimeMinutes = words > 0 ? Math.max(1, Math.ceil(words / 200)) : 0;

  return {
    words,
    characters,
    charactersNoSpaces,
    readingTimeMinutes,
    paragraphs: paragraphs || (words > 0 ? 1 : 0),
    headings,
    sentences,
  };
}

export interface WordCountStatsBarProps {
  text: string;
  targetWordCount?: string | number;
  isArabic?: boolean;
  className?: string;
  showDetails?: boolean;
}

export function WordCountStatsBar({
  text,
  targetWordCount,
  isArabic = false,
  className = '',
  showDetails = true,
}: WordCountStatsBarProps) {
  const stats = React.useMemo(() => calculateTextStats(text), [text]);

  // Target word count parsing
  const targetNumber = React.useMemo(() => {
    if (!targetWordCount) return null;
    if (typeof targetWordCount === 'number') return targetWordCount;
    const match = targetWordCount.match(/\d[\d,]*/);
    if (match) {
      return parseInt(match[0].replace(/,/g, ''), 10);
    }
    return 1500;
  }, [targetWordCount]);

  const progressPercent = targetNumber ? Math.min(100, Math.round((stats.words / targetNumber) * 100)) : null;

  return (
    <div className={`p-3 bg-slate-950/70 border border-slate-800 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs shadow-inner ${className}`}>
      
      {/* Primary Word Count & Reading Time Badges */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Main Word Counter Badge */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-950/80 border border-indigo-500/40 text-indigo-200 font-medium shadow-sm">
          <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
          <span className="font-mono text-sm font-bold text-white tracking-tight">
            {stats.words.toLocaleString()}
          </span>
          <span className="text-indigo-300/90 text-xs">
            {isArabic ? 'كلمة' : 'words'}
          </span>
        </div>

        {/* Reading Time Badge */}
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 font-medium">
          <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>
            {isArabic 
              ? `~${stats.readingTimeMinutes} ${stats.readingTimeMinutes === 1 ? 'دقيقة قراءة' : stats.readingTimeMinutes === 2 ? 'دقيقتان قراءة' : 'دقائق قراءة'}`
              : `~${stats.readingTimeMinutes} min read`
            }
          </span>
        </div>

        {/* Character Count */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700/80 text-slate-300 font-mono">
          <Hash className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>{stats.characters.toLocaleString()}</span>
          <span className="text-slate-500 text-[11px] font-sans">
            {isArabic ? 'حرف' : 'chars'}
          </span>
        </div>

        {/* Paragraphs & Headings */}
        {showDetails && (
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700/80 text-slate-300">
            <AlignLeft className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>
              {stats.paragraphs} {isArabic ? 'فقرة' : 'paragraphs'}
            </span>
            {stats.headings > 0 && (
              <>
                <span className="text-slate-600">•</span>
                <span>{stats.headings} {isArabic ? 'عنوان' : 'headings'}</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Target Word Count Progress (if provided) */}
      {targetNumber && (
        <div className="flex items-center gap-2.5 ml-auto">
          <div className="text-right">
            <div className="text-[11px] text-slate-400 flex items-center gap-1 justify-end">
              <TrendingUp className="w-3 h-3 text-indigo-400" />
              <span>
                {isArabic ? 'الهدف:' : 'Target:'} {targetNumber.toLocaleString()} {isArabic ? 'كلمة' : 'words'}
              </span>
            </div>
            <div className="w-28 sm:w-36 h-2 bg-slate-800 rounded-full overflow-hidden mt-1 border border-slate-700/50">
              <div 
                className={`h-full transition-all duration-500 rounded-full ${
                  (progressPercent || 0) >= 100 
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400' 
                    : (progressPercent || 0) >= 70
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500'
                    : 'bg-gradient-to-r from-amber-500 to-indigo-500'
                }`}
                style={{ width: `${progressPercent || 0}%` }}
              />
            </div>
          </div>
          <span className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded ${
            (progressPercent || 0) >= 100 
              ? 'text-emerald-400 bg-emerald-950/60 border border-emerald-500/30' 
              : 'text-indigo-300 bg-indigo-950/60'
          }`}>
            {progressPercent || 0}%
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Compact inline counter to display under input textareas or edit boxes
 */
export function WordCountInlineBadge({
  text,
  isArabic = false,
  className = '',
}: {
  text: string;
  isArabic?: boolean;
  className?: string;
}) {
  const stats = React.useMemo(() => calculateTextStats(text), [text]);

  if (!text || text.trim().length === 0) return null;

  return (
    <div className={`flex items-center gap-2 text-[11px] text-slate-400 font-medium ${className}`}>
      <span className="flex items-center gap-1 text-indigo-300 font-mono font-semibold">
        <FileText className="w-3 h-3 text-indigo-400" />
        {stats.words.toLocaleString()} {isArabic ? 'كلمة' : 'words'}
      </span>
      <span>•</span>
      <span>{stats.characters.toLocaleString()} {isArabic ? 'حرف' : 'chars'}</span>
      {stats.words > 30 && (
        <>
          <span>•</span>
          <span className="text-emerald-400/90 flex items-center gap-0.5">
            <Clock className="w-3 h-3" />
            ~{stats.readingTimeMinutes} {isArabic ? 'د قراءة' : 'min'}
          </span>
        </>
      )}
    </div>
  );
}
