import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '../components/layout/ThemeContext';
import { SyncProvider } from '../components/layout/SyncContext';
import Sidebar from '../components/layout/Sidebar';
import SyncHeader from '../components/layout/SyncHeader';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'LedgerFlow | Premium GST Tracker SaaS',
  description: 'Simple, visual, and beautiful GST tracking and invoicing platform for modern enterprises.',
  icons: {
    icon: '/favicon.ico',
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <ThemeProvider>
          <SyncProvider>
            {/* Main Layout wrapper */}
            <div className="flex-1 flex flex-col md:flex-row relative">
              {/* Nav Sidebar */}
              <Sidebar />
              
              {/* Floating Sync Header Panel (Global Sync Badge) */}
              <div className="fixed top-3 right-14 md:top-6 md:right-8 z-50 no-print">
                <SyncHeader />
              </div>
              
              {/* Dynamic Main Work Area */}
              <main className="flex-1 min-h-screen pl-0 md:pl-64 pt-16 md:pt-0 flex flex-col transition-all duration-300">
                <div className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto animate-fade-in">
                  {children}
                </div>
              </main>
            </div>
          </SyncProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
