import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { Building2, ArrowRight, Camera, Music, BookOpen, Palette, Layers, FileCheck2, Users, CheckCircle2 } from 'lucide-react';
import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function ClubsCatalogPage() {
  const clubs = await prisma.club.findMany({
    where: { isActive: true },
    select: {
      id: true,
      code: true,
      name: true,
      description: true,
      category: true,
      fee: true,
      capacity: true,
      isOpen: true,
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

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-[11px] font-bold text-[#0E2442] uppercase tracking-wider mb-2">
            <span>Official Directory</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Galgotias Student Council Clubs & Teams
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            Explore the official university societies, their domains, responsibilities, and register directly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {clubs.map((club) => {
            const Icon = clubIcons[club.code] || Building2;
            const isFull = club.capacity !== null && club._count.registrations >= club.capacity;

            return (
              <div
                key={club.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition-all p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#0E2442]">
                      <Icon className="w-7 h-7" />
                    </div>
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full ${
                        !club.isOpen
                          ? 'bg-rose-100 text-rose-800'
                          : isFull
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {!club.isOpen ? 'REGISTRATIONS CLOSED' : isFull ? 'CAPACITY FULL' : 'OPEN FOR REGISTRATION'}
                    </span>
                  </div>

                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    {club.category}
                  </span>
                  <h2 className="text-xl font-bold text-slate-900 mt-1">{club.name}</h2>
                  <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                    {club.description}
                  </p>
                </div>

                <div className="mt-8 pt-5 border-t border-slate-100 space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-1.5 font-medium">
                      <Users className="w-4 h-4 text-slate-400" />
                      <span>{club._count.registrations} Registered</span>
                    </div>
                    {club.capacity ? (
                      <span className="text-slate-500">Capacity: {club.capacity}</span>
                    ) : (
                      <span className="text-emerald-600 font-semibold">Unlimited Intake</span>
                    )}
                  </div>

                  <Link
                    href={`/register?club=${club.id}`}
                    className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                      club.isOpen && !isFull
                        ? 'bg-[#0E2442] hover:bg-[#1A3F6E] text-white shadow-md'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed pointer-events-none'
                    }`}
                  >
                    <span>Register for {club.name.split(' – ')[0]}</span>
                    <ArrowRight className="w-4 h-4 text-amber-400" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
