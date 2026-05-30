'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { syncFromGoogleSheets, getSheetsUrl } from '@/lib/storage';

export type SyncState = 'synced' | 'syncing' | 'offline';

interface SyncContextType {
  syncStatus: SyncState;
  lastSyncedTime: string | null;
  triggerSync: () => Promise<boolean>;
}

const SyncContext = createContext<SyncContextType | undefined>(undefined);

export function SyncProvider({ children }: { children: React.ReactNode }) {
  const [syncStatus, setSyncStatus] = useState<SyncState>('offline');
  const [lastSyncedTime, setLastSyncedTime] = useState<string | null>(null);

  const loadLastSynced = () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('gst_tracker_last_sync');
      setLastSyncedTime(stored);
      
      const url = getSheetsUrl();
      if (!url) {
        setSyncStatus('offline');
      } else {
        // If has URL, assume synced on startup or set status
        setSyncStatus('synced');
      }
    }
  };

  useEffect(() => {
    loadLastSynced();
    
    // Auto sync on mount if connected
    const url = getSheetsUrl();
    if (url) {
      triggerSync();
    }

    // Listen for storage events
    window.addEventListener('storage-update', loadLastSynced);
    return () => window.removeEventListener('storage-update', loadLastSynced);
  }, []);

  const triggerSync = async (): Promise<boolean> => {
    const url = getSheetsUrl();
    if (!url) {
      setSyncStatus('offline');
      return false;
    }

    setSyncStatus('syncing');
    
    // Artificial delay of 800ms to make the micro-animation highly satisfying & visible
    await new Promise(resolve => setTimeout(resolve, 800));

    const success = await syncFromGoogleSheets();
    if (success) {
      const now = new Date();
      const formattedTime = now.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }) + ' ' + now.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
      
      localStorage.setItem('gst_tracker_last_sync', formattedTime);
      setLastSyncedTime(formattedTime);
      setSyncStatus('synced');
      return true;
    } else {
      setSyncStatus('offline');
      return false;
    }
  };

  return (
    <SyncContext.Provider value={{ syncStatus, lastSyncedTime, triggerSync }}>
      {children}
    </SyncContext.Provider>
  );
}

export function useSync() {
  const context = useContext(SyncContext);
  if (context === undefined) {
    throw new Error('useSync must be used within a SyncProvider');
  }
  return context;
}
