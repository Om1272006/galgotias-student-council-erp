'use client';

import React, { useEffect, useState } from 'react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { KPICard } from '@/components/admin/KPICard';
import { RegistrationModal } from '@/components/admin/RegistrationModal';
import {
  Users,
  Calendar,
  Building2,
  UserCheck,
  CreditCard,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  FileSpreadsheet,
  AlertCircle,
  Eye,
  CheckCircle2,
  Clock,
  Banknote,
  PieChart as PieChartIcon,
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
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';

const CHART_COLORS = ['#0E2442', '#3878BF', '#D4AF37', '#10B981', '#6366F1', '#EC4899', '#8B5CF6'];

export default function AdminDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedReg, setSelectedReg] = useState<any | null>(null);

  const fetchDashboardData = async () => {
    try {
      const res = await fetch('/api/admin/dashboard');
      const result = await res.json();
      if (result.success) {
        setData(result);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="text-center text-xs text-slate-500 animate-pulse">
          Loading live ERP dashboard metrics...
        </div>
      </div>
    );
  }

  const kpis = data?.kpis || {
    totalRegistrations: 0,
    todayRegistrations: 0,
    weekRegistrations: 0,
    monthRegistrations: 0,
    activeClubs: 0,
    activeClubHeads: 0,
    paymentSuccess: 0,
    paymentPending: 0,
    paymentFailed: 0,
    totalCollection: 0,
  };

  const charts = data?.charts || {};
  const recentRegistrations = data?.recentRegistrations || [];

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <AdminHeader
        user={{ name: 'Administrator', username: 'admin', role: 'CORE_ADMIN' }}
        onOpenMobileSidebar={() => {}}
        title="Galgotias Student Council ERP Dashboard"
        subtitle="Real-time institutional management & registration telemetry"
      />

      <main className="p-4 sm:p-8 space-y-8 flex-1">
        {/* KPI Metrics Grid (10 KPIs) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Total Registrations"
            value={kpis.totalRegistrations}
            subtitle="All verified records in database"
            icon={Users}
            variant="navy"
          />

          <KPICard
            title="Today's Registrations"
            value={kpis.todayRegistrations}
            subtitle="Submissions since midnight (IST)"
            icon={Calendar}
            variant="amber"
          />

          <KPICard
            title="This Month's Submissions"
            value={kpis.monthRegistrations}
            subtitle="Current calendar month total"
            icon={TrendingUp}
            variant="emerald"
          />

          <KPICard
            title="Total Revenue Collection"
            value={`₹${kpis.totalCollection}`}
            subtitle="Verified payment gateway intake"
            icon={Banknote}
            variant="emerald"
          />
        </div>

        {/* Secondary KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Active Clubs</p>
              <p className="text-xl font-bold text-slate-900 mt-0.5">{kpis.activeClubs}</p>
            </div>
            <Building2 className="w-5 h-5 text-[#0E2442]" />
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Active Club Heads</p>
              <p className="text-xl font-bold text-slate-900 mt-0.5">{kpis.activeClubHeads}</p>
            </div>
            <UserCheck className="w-5 h-5 text-blue-600" />
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Successful Payments</p>
              <p className="text-xl font-bold text-emerald-600 mt-0.5">{kpis.paymentSuccess}</p>
            </div>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Pending / Direct</p>
              <p className="text-xl font-bold text-amber-600 mt-0.5">{kpis.paymentPending}</p>
            </div>
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
        </div>

        {/* Dynamic Visual Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Club-wise Registrations */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Club-Wise Registrations</h3>
                <p className="text-xs text-slate-500">Student enrollment distribution across GSC clubs</p>
              </div>
              <Building2 className="w-4 h-4 text-slate-400" />
            </div>

            <div className="h-64 w-full">
              {charts.clubDistribution && charts.clubDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts.clubDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="code" tick={{ fontSize: 11, fill: '#64748b' }} interval={0} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0E2442', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                      formatter={(val: any, name: any, item: any) => [`${val} students`, item.payload.name]}
                    />
                    <Bar dataKey="count" fill="#0E2442" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No registration data available yet
                </div>
              )}
            </div>
          </div>

          {/* Chart 2: 7-Day Velocity Trend */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Daily Registration Trend</h3>
                <p className="text-xs text-slate-500">Last 7 days registration velocity</p>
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
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0E2442', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                    />
                    <Line type="monotone" dataKey="count" stroke="#D4AF37" strokeWidth={3} dot={{ fill: '#0E2442', r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No trend data available yet
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Registrations Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Recent Student Registrations</h3>
              <p className="text-xs text-slate-500">Latest incoming records directly from the database</p>
            </div>

            <Link
              href="/admin/registrations"
              className="text-xs font-bold text-[#0E2442] hover:text-amber-600 inline-flex items-center gap-1"
            >
              <span>View All Registrations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            {recentRegistrations.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-400 space-y-2">
                <Users className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-semibold text-slate-600">No registrations yet.</p>
                <p>New student registrations from the public portal will appear here in real time.</p>
              </div>
            ) : (
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3">Reg ID</th>
                    <th className="px-6 py-3">Student Name</th>
                    <th className="px-6 py-3">Admission No</th>
                    <th className="px-6 py-3">Course</th>
                    <th className="px-6 py-3">Club</th>
                    <th className="px-6 py-3">Payment</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentRegistrations.map((reg: any) => (
                    <tr key={reg.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-3.5 font-mono font-bold text-slate-900">
                        {reg.registrationId}
                      </td>
                      <td className="px-6 py-3.5 font-semibold text-slate-800">
                        {reg.studentName}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-slate-700">
                        {reg.admissionNumber}
                      </td>
                      <td className="px-6 py-3.5 max-w-[200px] truncate" title={reg.course}>
                        {reg.course}
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#0E2442] border border-blue-100">
                          {reg.club?.name || 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          reg.paymentStatus === 'PAYMENT_SUCCESS'
                            ? 'bg-emerald-100 text-emerald-800'
                            : reg.paymentStatus === 'PAYMENT_DISABLED'
                            ? 'bg-slate-100 text-slate-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {reg.paymentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          onClick={() => setSelectedReg(reg)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#0E2442] hover:bg-slate-100 transition-colors"
                          title="View Slip"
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
