'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ClubHeadSidebar } from '@/components/club-head/ClubHeadSidebar';
import { ToastProvider } from '@/components/ui/Toast';

export default function ClubHeadLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/auth/session');
        const data = await res.json();

        if (!res.ok || !data.authenticated) {
          router.push('/login?redirect=/club-head/dashboard');
          return;
        }

        // Must be CLUB_HEAD or CORE_ADMIN
        if (data.user.role !== 'CLUB_HEAD' && data.user.role !== 'CORE_ADMIN') {
          router.push('/login');
          return;
        }

        setUser(data.user);
      } catch (err) {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    }
    checkAuth();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#071324] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-400 text-[#0E2442] font-black text-xl flex items-center justify-center animate-pulse">
            GSC
          </div>
          <p className="text-xs font-semibold text-slate-300">Loading Club Head Portal...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <ToastProvider>
      <div className="min-h-screen flex bg-slate-50 text-slate-900 overflow-hidden">
        {/* Desktop Sidebar */}
        <div className="hidden md:flex shrink-0">
          <ClubHeadSidebar user={user} />
        </div>

        {/* Mobile Sidebar */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <div className="relative z-10 w-64 flex">
              <ClubHeadSidebar user={user} onCloseMobile={() => setMobileSidebarOpen(false)} />
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
          {children}
        </div>
      </div>
    </ToastProvider>
  );
}
