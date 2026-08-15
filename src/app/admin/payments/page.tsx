'use client';

import React, { useState, useEffect } from 'react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import {
  CreditCard,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RotateCcw,
  Banknote,
  Webhook,
  Activity,
  Layers,
  Lock,
} from 'lucide-react';

export default function AdminPaymentsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchPaymentData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/payments');
      const result = await res.json();
      if (result.success) {
        setData(result);
      }
    } catch (err) {
      console.error('Failed to fetch payment data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPaymentData();
  }, []);

  const handleUpdateMode = async (mode: string) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/payments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registrationMode: mode,
          razorpayEnabled: mode === 'PAYMENT_REQUIRED',
        }),
      });
      if (res.ok) {
        fetchPaymentData();
      }
    } catch (err) {
      console.error('Error updating payment mode:', err);
    } finally {
      setSaving(false);
    }
  };

  const config = data?.config || {
    registrationMode: 'PAYMENT_DISABLED',
    defaultFee: 0,
    razorpay: {
      isActive: false,
      isConfigured: false,
      statusText: 'DISABLED (CREDENTIALS NOT CONFIGURED)',
    },
  };

  const stats = data?.stats || {
    totalPayments: 0,
    totalCollection: 0,
    successCount: 0,
    pendingCount: 0,
    failedCount: 0,
  };

  const payments = data?.payments || [];
  const webhookEvents = data?.webhookEvents || [];

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <AdminHeader
        user={{ name: 'Administrator', username: 'admin', role: 'CORE_ADMIN' }}
        onOpenMobileSidebar={() => {}}
        title="Payment Architecture & Gateway Status"
        subtitle="Configure Razorpay gateway, registration fee modes, and inspect transaction telemetry"
      />

      <main className="p-4 sm:p-8 space-y-6 flex-1">
        {/* Gateway Architecture Status Banner */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Current Gateway State:
                </span>
                <span
                  className={`text-xs font-black px-3 py-1 rounded-full ${
                    config.registrationMode === 'PAYMENT_DISABLED'
                      ? 'bg-slate-100 text-slate-800 border border-slate-200'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  {config.registrationMode === 'PAYMENT_DISABLED' ? 'PAYMENT DISABLED (DIRECT MODE)' : 'PAYMENT REQUIRED'}
                </span>
              </div>

              <h2 className="text-xl font-extrabold text-slate-900">
                Razorpay Payment Gateway Infrastructure
              </h2>
              <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
                The ERP payment engine includes complete Razorpay order creation, cryptographic HMAC SHA256 signature verification, and idempotency-guaranteed webhook handling.
              </p>
            </div>

            {/* Mode Toggle Controls */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <button
                onClick={() => handleUpdateMode('PAYMENT_DISABLED')}
                disabled={saving || config.registrationMode === 'PAYMENT_DISABLED'}
                className={`w-full sm:w-auto px-4 py-2.5 rounded-xl font-bold text-xs transition-colors ${
                  config.registrationMode === 'PAYMENT_DISABLED'
                    ? 'bg-[#0E2442] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Disable Payment (Free Mode)
              </button>

              <button
                onClick={() => handleUpdateMode('PAYMENT_REQUIRED')}
                disabled={saving || config.registrationMode === 'PAYMENT_REQUIRED'}
                className={`w-full sm:w-auto px-4 py-2.5 rounded-xl font-bold text-xs transition-colors ${
                  config.registrationMode === 'PAYMENT_REQUIRED'
                    ? 'bg-[#0E2442] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Require Payment (Live Mode)
              </button>
            </div>
          </div>

          {/* Diagnostics Readiness Strip */}
          <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
              <span className="text-slate-400 font-semibold block text-[11px]">Razorpay Active Status</span>
              <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                {config.razorpay.isActive ? 'ONLINE & ACTIVE' : 'DISABLED'}
              </span>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
              <span className="text-slate-400 font-semibold block text-[11px]">API Key & Secret</span>
              <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                {config.razorpay.isConfigured ? 'CONFIGURED IN ENV' : 'NOT CONFIGURED'}
              </span>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
              <span className="text-slate-400 font-semibold block text-[11px]">Webhook Endpoint Status</span>
              <span className="font-mono text-slate-700 text-xs mt-0.5 block truncate" title="/api/payments/webhook">
                /api/payments/webhook
              </span>
            </div>
          </div>
        </div>

        {/* Payment Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Total Collections</span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">₹{stats.totalCollection}</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Completed Payments</span>
            <span className="text-2xl font-black text-emerald-600 mt-1 block">{stats.successCount}</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Pending Transactions</span>
            <span className="text-2xl font-black text-amber-600 mt-1 block">{stats.pendingCount}</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Failed Transactions</span>
            <span className="text-2xl font-black text-rose-600 mt-1 block">{stats.failedCount}</span>
          </div>
        </div>

        {/* Transactions Ledger */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Payment Transactions Ledger</h3>
              <p className="text-xs text-slate-500">Live transaction records created by students</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            {payments.length === 0 ? (
              <div className="p-16 text-center text-xs text-slate-400 space-y-2">
                <CreditCard className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700">No payment transactions yet.</p>
                <p className="text-xs text-slate-400">
                  Transactions will appear here when registrations occur under payment-enabled mode.
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3">Order ID</th>
                    <th className="px-5 py-3">Student</th>
                    <th className="px-5 py-3">Club</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Gateway Payment ID</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((p: any) => (
                    <tr key={p.id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3.5 font-mono font-bold text-slate-900">{p.orderId}</td>
                      <td className="px-5 py-3.5 font-semibold text-slate-800">
                        {p.registration?.studentName} ({p.registration?.admissionNumber})
                      </td>
                      <td className="px-5 py-3.5">{p.registration?.club?.name || 'N/A'}</td>
                      <td className="px-5 py-3.5 font-bold text-slate-900">₹{p.amount}</td>
                      <td className="px-5 py-3.5 font-mono text-slate-600">{p.paymentId || '—'}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            p.status === 'SUCCESS'
                              ? 'bg-emerald-100 text-emerald-800'
                              : p.status === 'FAILED'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">
                        {new Date(p.createdAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
