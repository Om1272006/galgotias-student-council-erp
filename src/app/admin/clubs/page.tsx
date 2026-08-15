'use client';

import React, { useState, useEffect } from 'react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { ClubModal } from '@/components/admin/ClubModal';
import {
  Building2,
  Plus,
  Edit2,
  Users,
  CheckCircle2,
  XCircle,
  Layers,
  Palette,
  Camera,
  Music,
  BookOpen,
  FileCheck2,
  Lock,
  Unlock,
} from 'lucide-react';

const clubIcons: Record<string, any> = {
  SMT: Layers,
  NOTEVEDA: Music,
  GPOST: FileCheck2,
  CAMCIRCLE: Camera,
  LINGOFREAKS: BookOpen,
  GRAPHEX: Palette,
};

export default function AdminClubsPage() {
  const [clubs, setClubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedClub, setSelectedClub] = useState<any | null>(null);

  const fetchClubs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/clubs');
      const data = await res.json();
      if (data.success) {
        setClubs(data.clubs);
      }
    } catch (err) {
      console.error('Failed to fetch clubs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClubs();
  }, []);

  const handleToggleOpen = async (club: any) => {
    try {
      const res = await fetch(`/api/admin/clubs/${club.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isOpen: !club.isOpen }),
      });
      if (res.ok) {
        fetchClubs();
      }
    } catch (err) {
      console.error('Failed to toggle club status:', err);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <AdminHeader
        user={{ name: 'Administrator', username: 'admin', role: 'CORE_ADMIN' }}
        onOpenMobileSidebar={() => {}}
        title="Galgotias Student Council Clubs Management"
        subtitle="Manage official student council societies, capacities, fees, and registration availability"
      />

      <main className="p-4 sm:p-8 space-y-6 flex-1">
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500 font-medium">
            Active GSC Societies: <strong className="text-slate-900">{clubs.length}</strong>
          </p>

          <button
            onClick={() => {
              setSelectedClub(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#0E2442] hover:bg-[#1A3F6E] text-white font-bold text-xs rounded-xl shadow-md transition-colors"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span>Add New Club / Society</span>
          </button>
        </div>

        {/* Clubs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clubs.map((club) => {
            const Icon = clubIcons[club.code] || Building2;
            const regCount = club._count?.registrations || 0;
            const isFull = club.capacity !== null && regCount >= club.capacity;
            const assignedHeads = club.heads || [];

            return (
              <div
                key={club.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#0E2442]">
                      <Icon className="w-6 h-6" />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleToggleOpen(club)}
                        title={club.isOpen ? 'Click to Close Registrations' : 'Click to Open Registrations'}
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 transition-colors ${
                          club.isOpen
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                        }`}
                      >
                        {club.isOpen ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                        <span>{club.isOpen ? 'OPEN' : 'CLOSED'}</span>
                      </button>

                      <button
                        onClick={() => {
                          setSelectedClub(club);
                          setModalOpen(true);
                        }}
                        className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                        title="Edit Club"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    {club.category} • Code: <strong className="font-mono text-slate-600">{club.code}</strong>
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">{club.name}</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed line-clamp-3">
                    {club.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Registrations</span>
                      <span className="font-bold text-slate-900 text-sm">{regCount}</span>
                      {club.capacity && (
                        <span className="text-slate-400 text-[10px]"> / {club.capacity} max</span>
                      )}
                    </div>

                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Reg. Fee</span>
                      <span className="font-bold text-slate-900 text-sm">
                        {club.fee > 0 ? `₹${club.fee}` : 'Free'}
                      </span>
                    </div>
                  </div>

                  {/* Assigned Club Head */}
                  <div className="text-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Assigned Club Head(s):
                    </span>
                    {assignedHeads.length === 0 ? (
                      <span className="text-amber-600 text-xs italic">No club head assigned yet</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {assignedHeads.map((h: any) => (
                          <span
                            key={h.id}
                            className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] font-medium"
                          >
                            {h.name} (@{h.username})
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <ClubModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchClubs}
        club={selectedClub}
      />
    </div>
  );
}
