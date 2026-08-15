'use client';

import React from 'react';
import { Printer, CheckCircle2, ShieldCheck, ArrowRight, Building2, Calendar, FileText } from 'lucide-react';
import Link from 'next/link';

export interface ConfirmationData {
  registrationId: string;
  studentName: string;
  admissionNumber: string;
  course: string;
  clubName: string;
  clubCode?: string;
  phone: string;
  paymentStatus: string;
  registrationStatus: string;
  amountPaid?: number;
  paymentId?: string | null;
  orderId?: string | null;
  createdAt?: string | Date;
  registrationDate?: string | Date;
}

interface ConfirmationSlipProps {
  data: ConfirmationData;
  showActions?: boolean;
}

export function ConfirmationSlip({ data, showActions = true }: ConfirmationSlipProps) {
  const dateStr = new Date(data.createdAt || data.registrationDate || Date.now()).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Official Printable Card */}
      <div className="printable-area bg-white rounded-2xl border-2 border-slate-200 shadow-xl overflow-hidden relative">
        {/* Top Institutional Header */}
        <div className="bg-[#0E2442] text-white p-6 sm:p-8 relative overflow-hidden">
          {/* Subtle decorative gold accent line */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500" />

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-amber-400 font-bold text-xl shadow-inner">
                GSC
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white">Galgotias Student Council</h1>
                <p className="text-xs text-amber-300 font-medium tracking-wide">Galgotias University • Academic Session 2026-2027</p>
              </div>
            </div>

            <div className="sm:text-right bg-white/10 px-3.5 py-1.5 rounded-lg border border-white/10 backdrop-blur-sm">
              <span className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block">Official Receipt</span>
              <span className="text-xs font-mono font-bold text-amber-300">{data.registrationId}</span>
            </div>
          </div>
        </div>

        {/* Verification Success Ribbon */}
        <div className="bg-emerald-50 border-y border-emerald-100 px-6 py-3 flex items-center justify-between text-emerald-900 text-xs font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Registration Form Successfully Processed & Recorded</span>
          </div>
          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
            {data.registrationStatus || 'CONFIRMED'}
          </span>
        </div>

        {/* Slip Body Details */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-sm">
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
                Student Full Name
              </span>
              <span className="font-bold text-slate-900 text-base">{data.studentName}</span>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
                Admission Number
              </span>
              <span className="font-mono font-bold text-slate-900 text-base bg-slate-100 px-2 py-0.5 rounded">
                {data.admissionNumber}
              </span>
            </div>

            <div className="sm:col-span-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
                Enrolled Academic Course
              </span>
              <span className="font-medium text-slate-800">{data.course}</span>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
                Assigned GSC Club / Team
              </span>
              <div className="inline-flex items-center gap-1.5 font-bold text-[#0E2442] bg-blue-50 border border-blue-100 px-3 py-1 rounded-lg">
                <Building2 className="w-4 h-4 text-blue-700" />
                <span>{data.clubName}</span>
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
                Registered Contact Number
              </span>
              <span className="font-medium text-slate-800">{data.phone}</span>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
                Registration Timestamp
              </span>
              <div className="flex items-center gap-1.5 text-slate-700">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{dateStr}</span>
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
                Payment Verification
              </span>
              <span className={`inline-flex items-center gap-1 font-semibold text-xs px-2.5 py-1 rounded-full ${
                data.paymentStatus === 'PAYMENT_SUCCESS'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : data.paymentStatus === 'PAYMENT_DISABLED'
                  ? 'bg-slate-100 text-slate-700 border border-slate-200'
                  : 'bg-amber-100 text-amber-800 border border-amber-200'
              }`}>
                <ShieldCheck className="w-3.5 h-3.5" />
                {data.paymentStatus === 'PAYMENT_DISABLED' ? 'FREE / PAYMENT DISABLED' : data.paymentStatus}
              </span>
            </div>

            {data.paymentId && (
              <div className="sm:col-span-2 bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-slate-500 block">Gateway Payment ID:</span>
                    <span className="font-mono font-medium text-slate-900">{data.paymentId}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Amount Paid:</span>
                    <span className="font-bold text-slate-900">₹{data.amountPaid || 0}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Barcode & Official Watermark representation */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-400" />
              <span>Institutional Record ID: <strong className="font-mono text-slate-600">{data.registrationId}</strong></span>
            </div>
            <div className="text-[11px] text-center sm:text-right">
              Galgotias University Student Council Verification System
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons (Hidden on Print) */}
      {showActions && (
        <div className="no-print mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={handlePrint}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0E2442] hover:bg-[#1A3F6E] text-white font-semibold px-6 py-3 rounded-xl shadow-md transition-colors"
          >
            <Printer className="w-4 h-4 text-amber-400" />
            <span>Print / Save PDF Slip</span>
          </button>

          <Link
            href="/status"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-100 text-slate-800 font-semibold px-6 py-3 rounded-xl border border-slate-300 shadow-sm transition-colors"
          >
            <span>Lookup Another Status</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
