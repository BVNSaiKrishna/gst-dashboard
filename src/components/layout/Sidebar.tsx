'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from './ThemeContext';
import { 
  LayoutDashboard, 
  ArrowDownLeft, 
  ArrowUpRight, 
  FilePlus2, 
  FolderLock, 
  Settings2, 
  Sun, 
  Moon,
  Menu,
  X,
  Activity,
  Receipt
} from 'lucide-react';
import { getPurchases, getSales } from '../../lib/storage';
import { calculateGstSummary, formatCurrency } from '../../lib/gst';

interface SidebarProps {
  // Can be extended if necessary
}

export default function Sidebar({}: SidebarProps) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [itcBalance, setItcBalance] = useState(0);
  const [gstPayable, setGstPayable] = useState(0);

  // Sync state with localstorage updates (e.g. from invoice additions)
  useEffect(() => {
    setMounted(true);
    const updateStats = () => {
      const purchases = getPurchases();
      const sales = getSales();
      const summary = calculateGstSummary(purchases, sales);
      setItcBalance(summary.itcBalance);
      setGstPayable(summary.gstPayable);
    };

    updateStats();

    // Listen to custom event for dynamic updates
    window.addEventListener('storage-update', updateStats);
    // Standard storage listener for cross-tab updates
    window.addEventListener('storage', updateStats);
    
    return () => {
      window.removeEventListener('storage-update', updateStats);
      window.removeEventListener('storage', updateStats);
    };
  }, []);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Purchases', path: '/purchases', icon: ArrowDownLeft },
    { name: 'Sales', path: '/sales', icon: ArrowUpRight },
    { name: 'Invoice Generator', path: '/generator', icon: FilePlus2 },
    { name: 'Invoices', path: '/invoices', icon: Receipt },
    { name: 'Settings', path: '/settings', icon: Settings2 },
  ];

  return (
    <>
      {/* Mobile Top Header (Glassmorphic) */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-40 h-16 glass border-b border-zinc-200/50 dark:border-zinc-800/50 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-zinc-900 dark:bg-zinc-100 flex items-center justify-center shadow-lg shadow-zinc-500/10">
            <Activity className="h-5 w-5 text-white dark:text-zinc-950 animate-pulse" />
          </div>
          <span className="font-bold tracking-tight text-zinc-900 dark:text-zinc-50 text-base">LedgerFlow</span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Theme Toggler */}
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </header>

      {/* Desktop Persistent Sidebar / Mobile Drawer Menu */}
      <aside className={`
        fixed top-0 bottom-0 left-0 z-50 w-64 glass border-r border-zinc-200/50 dark:border-zinc-800/50 p-5 flex flex-col justify-between transition-transform duration-300 ease-in-out md:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:fixed md:z-30 mt-16 md:mt-0
      `}>
        <div className="flex flex-col gap-6">
          {/* Desktop Logo Branding */}
          <div className="hidden md:flex items-center gap-3 py-1.5 px-2">
            <div className="h-10 w-10 rounded-xl bg-zinc-900 dark:bg-zinc-100 flex items-center justify-center shadow-lg shadow-zinc-500/10">
              <Activity className="h-5 w-5 text-white dark:text-zinc-950 animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-zinc-900 dark:text-zinc-50 text-base leading-none">LedgerFlow</span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-semibold tracking-wider uppercase mt-1">GST Analytics</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5 mt-2">
            {navItems.map((item) => {
              const isActive = pathname === item.path;
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`
                    flex items-center gap-3.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 relative group
                    ${isActive 
                      ? 'bg-zinc-900/5 dark:bg-zinc-100/5 text-zinc-950 dark:text-zinc-50' 
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100/30 dark:hover:bg-zinc-800/30'}
                  `}
                >
                  {/* Active highlight pill */}
                  {isActive && (
                    <div className="absolute left-0 top-2 bottom-2 w-1 rounded bg-zinc-900 dark:bg-zinc-100" />
                  )}
                  
                  <Icon className={`h-4.5 w-4.5 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-600 dark:group-hover:text-zinc-300'}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom widgets & Theme toggle */}
        <div className="flex flex-col gap-5">
          {/* Quick GST Health Status Widget */}
          {mounted && (
            <div className="rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 bg-zinc-50/50 dark:bg-zinc-900/50 p-4 flex flex-col gap-2">
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Net Position Summary</span>
              
              {gstPayable > 0 ? (
                <div className="flex flex-col">
                  <span className="text-xs text-rose-500 dark:text-rose-400 font-semibold flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-ping" />
                    GST Payable
                  </span>
                  <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50 mt-0.5">{formatCurrency(gstPayable)}</span>
                </div>
              ) : (
                <div className="flex flex-col">
                  <span className="text-xs text-emerald-500 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    ITC Credit Balance
                  </span>
                  <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50 mt-0.5">{formatCurrency(itcBalance)}</span>
                </div>
              )}
            </div>
          )}

          {/* Desktop Footer theme switch */}
          <div className="hidden md:flex items-center justify-between border-t border-zinc-200/40 dark:border-zinc-800/40 pt-4">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">Offline Core</span>
            </div>
            
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 transition-colors border border-zinc-200/30 dark:border-zinc-800/30 bg-zinc-50/20 dark:bg-zinc-900/20 shadow-sm"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Screen blur backdrop on mobile menu open */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-30 bg-zinc-950/20 dark:bg-zinc-950/45 backdrop-blur-[2px] md:hidden"
        />
      )}
    </>
  );
}
