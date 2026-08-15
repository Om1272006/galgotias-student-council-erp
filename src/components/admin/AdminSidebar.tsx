'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Building2,
  UserCheck,
  CreditCard,
  BarChart3,
  ScrollText,
  Settings,
  User,
  LogOut,
  Shield,
  ExternalLink,
  Activity,
  Sliders,
} from 'lucide-react';

interface AdminSidebarProps {
  user: {
    name: string;
    username: string;
    role: string;
  };
  onCloseMobile?: () => void;
}

export function AdminSidebar({ user, onCloseMobile }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    { href: '/admin/dashboard', label: 'ERP Dashboard', icon: LayoutDashboard },
    { href: '/admin/registrations', label: 'Registrations', icon: Users },
    { href: '/admin/clubs', label: 'Clubs & Teams', icon: Building2 },
    { href: '/admin/users', label: 'Club Heads & Users', icon: UserCheck },
    { href: '/admin/customizer', label: 'Form Builder & Customizer', icon: Sliders },
    { href: '/admin/payments', label: 'Payments & Razorpay', icon: CreditCard },
    { href: '/admin/analytics', label: 'Analytics Reports', icon: BarChart3 },
    { href: '/admin/audit-logs', label: 'Audit Trail', icon: ScrollText },
    { href: '/admin/settings', label: 'Settings & Health', icon: Settings },
    { href: '/admin/profile', label: 'Admin Security', icon: User },
  ];

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const isActive = (path: string) => pathname === path || pathname.startsWith(path + '/');

  return (
    <aside className="w-64 bg-[#071324] text-slate-300 flex flex-col justify-between border-r border-slate-800 shrink-0 h-full">
      {/* Brand Header */}
      <div>
        <div className="p-5 border-b border-slate-800">
          <Link href="/admin/dashboard" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-[#0E2442] font-black text-lg flex items-center justify-center shadow-md">
              GSC
            </div>
            <div>
              <span className="font-bold text-sm text-white block tracking-tight">
                Galgotias Student Council
              </span>
              <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider block">
                Core Admin ERP
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-220px)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? 'bg-amber-400 text-[#0E2442] shadow-sm font-bold'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#0E2442]' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Profile & Logout */}
      <div className="p-4 border-t border-slate-800 space-y-3 bg-[#050e1a]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-amber-400">
              AD
            </div>
            <div className="overflow-hidden">
              <span className="text-xs font-bold text-white block truncate">{user.name}</span>
              <span className="text-[10px] text-emerald-400 font-mono block">@CORE_ADMIN</span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Sign out"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-center gap-1.5 w-full py-1.5 text-[11px] font-medium text-slate-400 hover:text-amber-300 bg-white/5 hover:bg-white/10 rounded-lg border border-white/5 transition-colors"
        >
          <span>Public Portal</span>
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>
    </aside>
  );
}
