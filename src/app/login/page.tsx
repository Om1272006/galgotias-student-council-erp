'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Shield, Lock, User, ArrowRight, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Invalid credentials. Please verify your login details.');
        setLoading(false);
        return;
      }

      // Redirect based on role or original requested path
      if (redirectUrl && (redirectUrl.startsWith('/admin') || redirectUrl.startsWith('/club-head'))) {
        router.push(redirectUrl);
      } else if (data.user.role === 'CORE_ADMIN') {
        router.push('/admin/dashboard');
      } else {
        router.push('/club-head/dashboard');
      }
    } catch (err) {
      setError('A network error occurred. Please check your connection.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-gradient-to-b from-[#0E2442] via-[#133056] to-[#071324] text-white px-4 sm:px-6 lg:px-8 py-12">
      {/* Back to Public Portal Link */}
      <div className="max-w-md w-full mx-auto mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Galgotias Student Council Home</span>
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-700/30 text-slate-900">
        {/* Institutional Login Header */}
        <div className="bg-[#071324] p-8 text-center text-white relative">
          <div className="w-14 h-14 rounded-2xl bg-amber-400 text-[#0E2442] font-black text-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
            GSC
          </div>
          <h1 className="text-xl font-bold tracking-tight">Galgotias Student Council</h1>
          <p className="text-xs text-amber-300 font-semibold tracking-wider uppercase mt-0.5">
            Core Admin & Club Head ERP Portal
          </p>
        </div>

        {/* Form Body */}
        <div className="p-8">
          {error && (
            <div className="bg-rose-50 border-l-4 border-rose-500 p-4 rounded-xl mb-6 text-xs text-rose-900 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold">Authentication Failed</p>
                <p className="mt-0.5">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Username
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin or club-head username"
                  required
                  autoFocus
                  className="w-full pl-10 pr-4 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full pl-10 pr-4 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading || !username.trim() || !password}
                className="w-full py-3.5 px-4 rounded-xl bg-[#0E2442] hover:bg-[#1A3F6E] font-extrabold text-xs text-white shadow-lg transition-all flex items-center justify-center gap-2 disabled:bg-slate-300"
              >
                {loading ? (
                  <span>Authenticating...</span>
                ) : (
                  <>
                    <span>SECURE ERP LOGIN</span>
                    <ArrowRight className="w-4 h-4 text-amber-400" />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center text-xs text-slate-500">
            <div className="flex items-center justify-center gap-1.5 font-medium text-slate-600 mb-1">
              <Shield className="w-3.5 h-3.5 text-emerald-600" />
              <span>Institutional Single Sign-On Gateway</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Only authorized Core Administrators and Club Heads may access this system.
            </p>
          </div>
        </div>
      </div>

      <div className="text-center mt-6 text-xs text-slate-400">
        © 2026 Galgotias Student Council • Galgotias University
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0E2442] flex items-center justify-center text-white text-xs">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
