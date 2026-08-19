'use client';

import React, { useEffect } from 'react';
import { Button } from '@/components/ui';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error safely without bubbling unhandled events
    console.error('App runtime error caught by boundary:', error?.message || error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0F172A] text-slate-200 p-6">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 p-6 rounded-2xl text-center space-y-4 shadow-2xl">
        <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">Something went wrong</h2>
          <p className="text-xs text-slate-400 mt-1">
            {error?.message || 'An unexpected issue occurred while rendering the workspace.'}
          </p>
        </div>
        <div className="pt-2">
          <Button 
            onClick={() => reset()} 
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold gap-2"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reload Component
          </Button>
        </div>
      </div>
    </div>
  );
}
