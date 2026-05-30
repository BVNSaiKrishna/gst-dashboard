'use client';

import React, { useState, useEffect } from 'react';
import { useSync } from './SyncContext';
import { RefreshCw, CheckCircle2, AlertCircle, CloudLightning, Loader2 } from 'lucide-react';
import { getSheetsUrl } from '@/lib/storage';

export default function SyncHeader() {
  const { syncStatus, lastSyncedTime, triggerSync } = useSync();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleManualSync = async () => {
    if (syncStatus === 'syncing') return;
    await triggerSync();
  };

  if (!mounted) {
    return null; // Return null during server render and initial hydration
  }

  const hasUrl = !!getSheetsUrl();

  return (
    <div className="flex items-center gap-4.5 px-4.5 py-2.5 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 bg-white/60 dark:bg-zinc-950/60 backdrop-blur-md shadow-sm no-print select-none animate-fade-in">
      
      {/* Dynamic Status Badge */}
      <div className="flex items-center gap-2">
        {syncStatus === 'synced' && hasUrl && (
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Synced</span>
          </div>
        )}
        
        {syncStatus === 'syncing' && (
          <div className="flex items-center gap-1.5">
            <Loader2 className="h-3 w-3 animate-spin text-amber-500" />
            <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">Syncing...</span>
          </div>
        )}
        
        {(syncStatus === 'offline' || !hasUrl) && (
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-zinc-400 dark:bg-zinc-600" />
            <span className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Offline</span>
          </div>
        )}
      </div>

      {/* Vertical divider */}
      {lastSyncedTime && hasUrl && (
        <div className="h-3 w-[1px] bg-zinc-200 dark:bg-zinc-800" />
      )}

      {/* Last Synced Text */}
      {lastSyncedTime && hasUrl && (
        <div className="hidden sm:flex flex-col text-[10px] text-zinc-400 dark:text-zinc-500 font-medium">
          <span className="leading-none text-[8px] uppercase font-bold tracking-wider text-zinc-400">Last Synced</span>
          <span className="mt-1 leading-none font-mono">{lastSyncedTime}</span>
        </div>
      )}

      {/* Sync Button */}
      {hasUrl && (
        <button
          onClick={handleManualSync}
          disabled={syncStatus === 'syncing'}
          className={`
            p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none
            ${syncStatus === 'syncing' ? 'text-amber-500 animate-spin' : ''}
          `}
          title="Sync Now"
          aria-label="Manual Sync"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
