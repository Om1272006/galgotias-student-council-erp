'use client';

import React, { useState, useEffect } from 'react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import {
  Settings,
  Activity,
  CheckCircle2,
  AlertCircle,
  Shield,
  Save,
  Lock,
  Building2,
  CreditCard,
  Bell,
  RefreshCw,
} from 'lucide-react';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [health, setHealth] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const fetchSettingsAndHealth = async () => {
    setLoading(true);
    try {
      const [settingsRes, healthRes] = await Promise.all([
        fetch('/api/admin/settings'),
        fetch('/api/admin/health'),
      ]);

      const sData = await settingsRes.json();
      const hData = await healthRes.json();

      if (sData.success) setSettings(sData.settings);
      if (hData.success) setHealth(hData.systemHealth);
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettingsAndHealth();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      const data = await res.json();
      if (data.success) {
        setMessage('System settings saved successfully.');
        setTimeout(() => setMessage(null), 4000);
      } else {
        alert(data.error || 'Failed to update settings.');
      }
    } catch (err) {
      console.error('Save settings error:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <AdminHeader
        user={{ name: 'Administrator', username: 'admin', role: 'CORE_ADMIN' }}
        onOpenMobileSidebar={() => {}}
        title="Institutional Settings & System Health"
        subtitle="Configure portal parameters, registration master switches, and inspect system readiness"
      />

      <main className="p-4 sm:p-8 space-y-8 flex-1 max-w-5xl">
        {/* Success Alert */}
        {message && (
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-emerald-900 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{message}</span>
          </div>
        )}

        {/* 1. System Health Diagnostics Panel */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#0E2442]" />
              <h2 className="text-base font-bold text-slate-900">System Health & Subsystem Readiness</h2>
            </div>

            <button
              onClick={fetchSettingsAndHealth}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Diagnostics</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
            {health.map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80 flex items-start justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-800 block">{item.component}</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed">{item.detail}</p>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                    item.variant === 'success'
                      ? 'bg-emerald-100 text-emerald-800'
                      : item.variant === 'warning'
                      ? 'bg-amber-100 text-amber-800'
                      : item.variant === 'danger'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Institutional Portal Configuration Form */}
        <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#0E2442]" />
              <h2 className="text-base font-bold text-slate-900">Institutional & Council Configuration</h2>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0E2442] hover:bg-[#1A3F6E] text-white font-bold text-xs rounded-xl shadow-sm transition-colors disabled:bg-slate-300"
            >
              <Save className="w-3.5 h-3.5 text-amber-400" />
              <span>{saving ? 'Saving...' : 'Save Settings'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Portal Name
              </label>
              <input
                type="text"
                value={settings.portal_name || ''}
                onChange={(e) => setSettings({ ...settings, portal_name: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Short Acronym
              </label>
              <input
                type="text"
                value={settings.short_name || ''}
                onChange={(e) => setSettings({ ...settings, short_name: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                University Name
              </label>
              <input
                type="text"
                value={settings.university_name || ''}
                onChange={(e) => setSettings({ ...settings, university_name: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Active Academic Session
              </label>
              <input
                type="text"
                value={settings.academic_year || ''}
                onChange={(e) => setSettings({ ...settings, academic_year: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Global Registration Availability Switch
              </label>
              <select
                value={settings.global_registration_open || 'true'}
                onChange={(e) => setSettings({ ...settings, global_registration_open: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
              >
                <option value="true">OPEN (Accepting Public Registrations)</option>
                <option value="false">CLOSED (Portal Disabled for Students)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Registration Mode
              </label>
              <select
                value={settings.registration_mode || 'PAYMENT_DISABLED'}
                onChange={(e) => setSettings({ ...settings, registration_mode: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
              >
                <option value="PAYMENT_DISABLED">PAYMENT DISABLED (Instant Confirmation)</option>
                <option value="PAYMENT_REQUIRED">PAYMENT REQUIRED (Requires Razorpay Order)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Registration ID Prefix
              </label>
              <input
                type="text"
                value={settings.reg_id_prefix || 'GSC-2026-'}
                onChange={(e) => setSettings({ ...settings, reg_id_prefix: e.target.value })}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
              />
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
