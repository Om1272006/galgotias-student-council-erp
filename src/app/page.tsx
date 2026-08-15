import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import {
  ArrowRight,
  ShieldCheck,
  Building2,
  Users,
  Search,
  CheckCircle2,
  Calendar,
  Sparkles,
  Camera,
  Music,
  BookOpen,
  Palette,
  Layers,
  FileCheck2,
} from 'lucide-react';
import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const clubs = await prisma.club.findMany({
    where: { isActive: true },
    select: {
      id: true,
      code: true,
      name: true,
      description: true,
      category: true,
      isOpen: true,
      capacity: true,
      _count: {
        select: { registrations: true },
      },
    },
    orderBy: { name: 'asc' },
  });

  const clubIcons: Record<string, any> = {
    SMT: Layers,
    NOTEVEDA: Music,
    GPOST: FileCheck2,
    CAMCIRCLE: Camera,
    LINGOFREAKS: BookOpen,
    GRAPHEX: Palette,
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Hero Banner Section */}
      <section className="relative bg-gradient-to-b from-[#0E2442] via-[#133056] to-[#1A3F6E] text-white py-16 sm:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Subtle patterned institutional background elements */}
        <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px]" />

        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-6">
          {/* Institutional Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs sm:text-sm font-semibold text-amber-300 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Academic Session 2026-2027 • Official Registrations Open</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Galgotias Student Council
          </h1>

          <p className="text-lg sm:text-xl text-slate-200 max-w-2xl mx-auto font-normal leading-relaxed">
            Student Registration & Club Management Portal. Join official university societies, lead flagship initiatives, and develop leadership excellence.
          </p>

          {/* Action CTAs */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-[#0E2442] font-black text-base rounded-xl shadow-xl hover:shadow-amber-500/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>REGISTER NOW</span>
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              href="/status"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 bg-white/10 hover:bg-white/20 text-white font-bold text-base rounded-xl border border-white/20 backdrop-blur-sm transition-all"
            >
              <Search className="w-4 h-4 text-amber-300" />
              <span>CHECK REGISTRATION STATUS</span>
            </Link>
          </div>

          {/* Quick Stats Strip */}
          <div className="pt-8 grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-2xl mx-auto text-left border-t border-white/10">
            <div className="bg-white/5 p-4 rounded-xl border border-white/10">
              <span className="text-2xl font-black text-amber-300">6</span>
              <p className="text-xs text-slate-300 font-medium">Official GSC Clubs</p>
            </div>
            <div className="bg-white/5 p-4 rounded-xl border border-white/10">
              <span className="text-2xl font-black text-amber-300">100%</span>
              <p className="text-xs text-slate-300 font-medium">Verified Student Portal</p>
            </div>
            <div className="bg-white/5 p-4 rounded-xl border border-white/10 col-span-2 sm:col-span-1">
              <span className="text-2xl font-black text-amber-300">Direct</span>
              <p className="text-xs text-slate-300 font-medium">Instant ID Generation</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works (3 Steps) */}
      <section className="py-12 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#0E2442]">Simple 3-Step Process</h2>
            <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">How Registration Works</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 relative">
              <div className="w-10 h-10 rounded-xl bg-[#0E2442] text-amber-400 font-bold text-lg flex items-center justify-center mb-4">
                1
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-1">Select Your Preferred Club</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Choose from the official 6 Galgotias Student Council societies based on your interest, talent, and passion.
              </p>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 relative">
              <div className="w-10 h-10 rounded-xl bg-[#0E2442] text-amber-400 font-bold text-lg flex items-center justify-center mb-4">
                2
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-1">Enter Academic Credentials</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Provide your Name, Course, Admission Number, and 10-digit Phone Number in a clean 1-minute form.
              </p>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 relative">
              <div className="w-10 h-10 rounded-xl bg-[#0E2442] text-amber-400 font-bold text-lg flex items-center justify-center mb-4">
                3
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-1">Instant Registration ID & Slip</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Receive your unique permanent Registration ID immediately. Print or save your official confirmation slip anytime.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Official GSC Clubs Directory Grid */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#0E2442]">Official Societies</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Galgotias Student Council Clubs & Teams
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Explore the specialized teams shaping student life and events across the campus.
            </p>
          </div>

          <Link
            href="/clubs"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E2442] hover:text-amber-600"
          >
            <span>View All Club Details</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clubs.map((club) => {
            const Icon = clubIcons[club.code] || Building2;
            const isFull = club.capacity !== null && club._count.registrations >= club.capacity;

            return (
              <div
                key={club.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#0E2442]">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      !club.isOpen
                        ? 'bg-rose-100 text-rose-800'
                        : isFull
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {!club.isOpen ? 'CLOSED' : isFull ? 'FULL' : 'OPEN'}
                    </span>
                  </div>

                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    {club.category}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">{club.name}</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed line-clamp-3">
                    {club.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">{club._count.registrations}</span> Registered
                    {club.capacity && <span className="text-slate-400"> / {club.capacity} max</span>}
                  </div>

                  <Link
                    href={`/register?club=${club.id}`}
                    className={`text-xs font-bold px-4 py-2 rounded-lg transition-colors inline-flex items-center gap-1 ${
                      club.isOpen && !isFull
                        ? 'bg-[#0E2442] hover:bg-[#1A3F6E] text-white'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed pointer-events-none'
                    }`}
                  >
                    <span>Register</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Footer />
    </div>
  );
}
