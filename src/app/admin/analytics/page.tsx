'use client';

import React, { useState, useEffect } from 'react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import {
  BarChart3,
  PieChart as PieIcon,
  TrendingUp,
  Building2,
  GraduationCap,
  CreditCard,
  Users,
} from 'lucide-react';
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
  Legend,
} from 'recharts';

const COLORS = ['#0E2442', '#3878BF', '#D4AF37', '#10B981', '#6366F1', '#EC4899', '#8B5CF6', '#F59E0B'];

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const res = await fetch('/api/admin/analytics');
        const result = await res.json();
        if (result.success) {
          setData(result);
        }
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="text-xs text-slate-500 animate-pulse">
          Aggregating dynamic analytics telemetry...
        </div>
      </div>
    );
  }

  const clubAnalytics = data?.clubAnalytics || [];
  const courseAnalytics = data?.courseAnalytics || [];
  const monthlyAnalytics = data?.monthlyAnalytics || [];
  const paymentBreakdown = data?.paymentBreakdown || [];
  const totalRegistrations = data?.totalRegistrations || 0;

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <AdminHeader
        user={{ name: 'Administrator', username: 'admin', role: 'CORE_ADMIN' }}
        onOpenMobileSidebar={() => {}}
        title="Council Analytics & Strategic Reports"
        subtitle="In-depth breakdown of student enrollment demographics, capacities, and velocities"
      />

      <main className="p-4 sm:p-8 space-y-8 flex-1">
        {/* Top Summary Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Student Intake</span>
            <h2 className="text-3xl font-black text-slate-900 mt-1">{totalRegistrations}</h2>
            <p className="text-xs text-slate-500 mt-0.5">Verified applications recorded in database</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#0E2442]">
            <BarChart3 className="w-7 h-7" />
          </div>
        </div>

        {/* Charts Row 1: Club Occupancy + Course Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Club Occupancy */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Club Enrollment & Capacity</h3>
                <p className="text-xs text-slate-500">Student count vs maximum intake capacity</p>
              </div>
              <Building2 className="w-4 h-4 text-slate-400" />
            </div>

            <div className="h-72 w-full">
              {clubAnalytics.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={clubAnalytics} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="code" tick={{ fontSize: 11, fill: '#64748b' }} />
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
                  No data available yet
                </div>
              )}
            </div>
          </div>

          {/* Course Distribution */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Top Degree Programs</h3>
                <p className="text-xs text-slate-500">Distribution by student academic course</p>
              </div>
              <GraduationCap className="w-4 h-4 text-slate-400" />
            </div>

            <div className="h-72 w-full">
              {courseAnalytics.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={courseAnalytics.slice(0, 6)}
                    layout="vertical"
                    margin={{ top: 10, right: 20, left: 40, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis dataKey="course" type="category" width={120} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0E2442', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                    <Bar dataKey="count" fill="#3878BF" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No student course data yet
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Charts Row 2: Monthly Trajectory + Payment Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly Trajectory */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Monthly Trajectory</h3>
                <p className="text-xs text-slate-500">Intake velocity across academic calendar</p>
              </div>
              <TrendingUp className="w-4 h-4 text-slate-400" />
            </div>

            <div className="h-64 w-full">
              {monthlyAnalytics.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyAnalytics} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0E2442', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                    <Bar dataKey="count" fill="#D4AF37" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No monthly data yet
                </div>
              )}
            </div>
          </div>

          {/* Payment Status Mix */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Payment Status Mix</h3>
                <p className="text-xs text-slate-500">Distribution of payment modes across all records</p>
              </div>
              <CreditCard className="w-4 h-4 text-slate-400" />
            </div>

            <div className="h-64 w-full">
              {totalRegistrations > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentBreakdown.filter((p: any) => p.count > 0)}
                      dataKey="count"
                      nameKey="label"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label
                    >
                      {paymentBreakdown.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No payment records to chart
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
