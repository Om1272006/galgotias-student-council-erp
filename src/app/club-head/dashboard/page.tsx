'use client';

import React, { useState, useEffect } from 'react';
import { ClubHeadHeader } from '@/components/club-head/ClubHeadHeader';
import { KPICard } from '@/components/admin/KPICard';
import { RegistrationModal } from '@/components/admin/RegistrationModal';
import {
  Users,
  Calendar,
  TrendingUp,
  Building2,
  Eye,
  ArrowRight,
  Sparkles,
  GraduationCap,
} from 'lucide-react';
import Link from 'next/link';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';

export default function ClubHeadDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedReg, setSelectedReg] = useState<any | null>(null);

  const fetchDashboardData = async () => {
    try {
      const res = await fetch('/api/club-head/dashboard');
      const result = await res.json();
      if (result.success) {
        setData(result);
      }
    } catch (err) {
      console.error('Failed to load club head dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center text-xs text-slate-500 animate-pulse">
        Loading club society telemetry...
      </div>
    );
  }

  const club = data?.club || { name: 'Assigned Society' };
  const kpis = data?.kpis || { totalRegistrations: 0, todayRegistrations: 0, monthRegistrations: 0 };
  const charts = data?.charts || {};
  const recentRegistrations = data?.recentRegistrations || [];

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <ClubHeadHeader
        user={{ name: 'Club Head', clubName: club.name, clubCode: club.code }}
        onOpenMobileSidebar={() => {}}
        title={`${club.name} Dashboard`}
        subtitle="Exclusive management view for registered student members"
      />

      <main className="p-4 sm:p-8 space-y-8 flex-1">
        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KPICard
            title="Total Registered Students"
            value={kpis.totalRegistrations}
            subtitle={kpis.capacity ? `Intake capacity: ${kpis.capacity}` : 'Unlimited Intake'}
            icon={Users}
            variant="navy"
          />

          <KPICard
            title="Today's Applications"
            value={kpis.todayRegistrations}
            subtitle="Registered today since midnight"
            icon={Calendar}
            variant="amber"
          />

          <KPICard
            title="This Month's Intake"
            value={kpis.monthRegistrations}
            subtitle="Current academic session month"
            icon={TrendingUp}
            variant="emerald"
          />
        </div>

        {/* Charts: Course Mix + Daily Velocity for this club */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Course Mix */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Student Course Distribution</h3>
                <p className="text-xs text-slate-500">Academic programs of registered students</p>
              </div>
              <GraduationCap className="w-4 h-4 text-slate-400" />
            </div>

            <div className="h-64 w-full">
              {charts.courseDistribution && charts.courseDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts.courseDistribution.slice(0, 6)} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0E2442', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                    <Bar dataKey="count" fill="#0E2442" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No registered students for {club.name} yet
                </div>
              )}
            </div>
          </div>

          {/* Daily Trend */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-sm text-slate-900">7-Day Registration Velocity</h3>
                <p className="text-xs text-slate-500">Recent application trend</p>
              </div>
              <TrendingUp className="w-4 h-4 text-slate-400" />
            </div>

            <div className="h-64 w-full">
              {charts.dailyRegistrations && charts.dailyRegistrations.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={charts.dailyRegistrations} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0E2442', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                    <Line type="monotone" dataKey="count" stroke="#D4AF37" strokeWidth={3} dot={{ fill: '#0E2442', r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No registration activity yet
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Students Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Recent Society Registrations</h3>
              <p className="text-xs text-slate-500">Students enrolled in {club.name}</p>
            </div>

            <Link
              href="/club-head/registrations"
              className="text-xs font-bold text-[#0E2442] hover:text-amber-600 inline-flex items-center gap-1"
            >
              <span>View All Students</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            {recentRegistrations.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-400 space-y-2">
                <Users className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-semibold text-slate-600">No students registered yet for this club.</p>
                <p>When students submit the registration form selecting {club.name}, they will appear here.</p>
              </div>
            ) : (
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3">Registration ID</th>
                    <th className="px-5 py-3">Student Name</th>
                    <th className="px-5 py-3">Admission No</th>
                    <th className="px-5 py-3">Course</th>
                    <th className="px-5 py-3">Phone</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentRegistrations.map((reg: any) => (
                    <tr key={reg.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5 font-mono font-bold text-slate-900">{reg.registrationId}</td>
                      <td className="px-5 py-3.5 font-bold text-slate-900">{reg.studentName}</td>
                      <td className="px-5 py-3.5 font-mono text-slate-700">{reg.admissionNumber}</td>
                      <td className="px-5 py-3.5 max-w-[200px] truncate">{reg.course}</td>
                      <td className="px-5 py-3.5 font-mono">+91 {reg.phone}</td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => setSelectedReg({ ...reg, clubName: club.name })}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#0E2442] hover:bg-slate-100"
                          title="View Official Slip"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>

      <RegistrationModal
        isOpen={Boolean(selectedReg)}
        onClose={() => setSelectedReg(null)}
        registration={selectedReg}
      />
    </div>
  );
}
