'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { ConfirmationSlip, ConfirmationData } from '@/components/ui/ConfirmationSlip';
import { Search, AlertCircle, CheckCircle2, Building2, Calendar, FileText, ArrowRight, Shield } from 'lucide-react';

export default function StatusPage() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<ConfirmationData[] | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const res = await fetch(`/api/public/status?query=${encodeURIComponent(query.trim())}`);
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'No records found matching your query.');
      } else {
        setResults(data.registrations);
      }
    } catch (err) {
      setError('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-[11px] font-bold text-[#0E2442] uppercase tracking-wider mb-2">
            <Search className="w-3.5 h-3.5" />
            <span>Official Record Verification</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Check Registration Status
          </h1>
          <p className="text-sm text-slate-600 mt-2 max-w-lg mx-auto">
            Lookup your Galgotias Student Council registration record using your <strong>Registration ID</strong> or <strong>Admission Number</strong>.
          </p>
        </div>

        {/* Search Bar Box */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-6 sm:p-8 mb-10 no-print">
          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Registration ID or Admission Number
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. GSC-2026-000001 or 23SCSE101001"
                  required
                  className="flex-1 px-4 py-3.5 text-sm font-mono rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442] uppercase"
                />
                <button
                  type="submit"
                  disabled={loading || !query.trim()}
                  className="inline-flex items-center justify-center gap-2 bg-[#0E2442] hover:bg-[#1A3F6E] text-white font-extrabold text-xs px-7 py-3.5 rounded-xl shadow-md transition-all disabled:bg-slate-300"
                >
                  {loading ? (
                    <span>Searching...</span>
                  ) : (
                    <>
                      <Search className="w-4 h-4 text-amber-400" />
                      <span>LOOKUP RECORD</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            <p className="text-[11px] text-slate-400">
              Tip: Case-insensitive search. You can enter either your GSC Registration ID or your Student Admission Number.
            </p>
          </form>
        </div>

        {/* Error Notice */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 p-5 rounded-2xl text-rose-900 text-sm flex items-start gap-3 shadow-sm mb-8">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold text-xs uppercase tracking-wide">Record Not Found</p>
              <p className="mt-0.5 text-xs text-rose-800">{error}</p>
            </div>
          </div>
        )}

        {/* Results */}
        {results && results.length > 0 && (
          <div className="space-y-8">
            <div className="flex items-center justify-between no-print border-b border-slate-200 pb-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Found {results.length} Matching Record{results.length > 1 ? 's' : ''}
              </span>
            </div>

            {results.map((item, idx) => (
              <div key={item.registrationId || idx} className="space-y-4">
                <ConfirmationSlip data={item} />
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
