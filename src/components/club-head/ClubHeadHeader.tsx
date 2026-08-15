'use client';

import React from 'react';
import { Menu, Building2 } from 'lucide-react';

interface ClubHeadHeaderProps {
  user: {
    name: string;
    clubName?: string | null;
    clubCode?: string | null;
  };
  onOpenMobileSidebar: () => void;
  title: string;
  subtitle?: string;
}

export function ClubHeadHeader({ user, onOpenMobileSidebar, title, subtitle }: ClubHeadHeaderProps) {
  const currentDate = new Date().toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-4 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Open Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">{title}</h1>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="font-medium">{currentDate}</span>
        </div>

        {user.clubName && (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-900 border border-amber-200 rounded-lg text-xs font-bold">
            <Building2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="max-w-[140px] sm:max-w-[200px] truncate">{user.clubName}</span>
          </div>
        )}
      </div>
    </header>
  );
}
