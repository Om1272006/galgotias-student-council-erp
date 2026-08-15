import React from 'react';
import { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'navy' | 'amber' | 'emerald' | 'rose' | 'slate';
}

export function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'slate',
}: KPICardProps) {
  const iconVariants = {
    navy: 'bg-blue-50 text-[#0E2442] border-blue-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    rose: 'bg-rose-50 text-rose-700 border-rose-100',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
  }[variant];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-black text-slate-900 mt-1 tracking-tight">{value}</p>
          {subtitle && <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>}
        </div>

        <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${iconVariants}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}
