'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { RegistrationModal } from '@/components/admin/RegistrationModal';
import { EditRegistrationModal } from '@/components/admin/EditRegistrationModal';
import { AddRegistrationModal } from '@/components/admin/AddRegistrationModal';
import { BulkDeleteConfirmModal } from '@/components/admin/BulkDeleteConfirmModal';
import { GALGOTIAS_COURSES } from '@/lib/constants';
import {
  Search,
  Filter,
  Download,
  Eye,
  Edit2,
  Trash2,
  UserPlus,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Users,
  FileSpreadsheet,
  FileText,
  CheckSquare,
  Square,
  AlertCircle,
} from 'lucide-react';

export default function AdminRegistrationsPage() {
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [clubs, setClubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<string | null>(null);

  // Multi-select state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);

  // Modals state
  const [viewReg, setViewReg] = useState<any | null>(null);
  const [editReg, setEditReg] = useState<any | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [clubId, setClubId] = useState('ALL');
  const [course, setCourse] = useState('ALL');
  const [paymentStatus, setPaymentStatus] = useState('ALL');
  const [registrationStatus, setRegistrationStatus] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Fetch clubs
  useEffect(() => {
    async function loadClubs() {
      try {
        const res = await fetch('/api/admin/clubs');
        const data = await res.json();
        if (data.success) setClubs(data.clubs);
      } catch (err) {
        console.error('Failed to load clubs:', err);
      }
    }
    loadClubs();
  }, []);

  const fetchRegistrations = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });

      if (search) params.append('search', search);
      if (clubId !== 'ALL') params.append('clubId', clubId);
      if (course !== 'ALL') params.append('course', course);
      if (paymentStatus !== 'ALL') params.append('paymentStatus', paymentStatus);
      if (registrationStatus !== 'ALL') params.append('registrationStatus', registrationStatus);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const res = await fetch(`/api/admin/registrations?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setRegistrations(data.registrations);
        setTotalPages(data.pagination.totalPages);
        setTotalCount(data.pagination.total);
        // Clear selection if current page items change
        setSelectedIds([]);
      }
    } catch (err) {
      console.error('Failed to fetch registrations:', err);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, clubId, course, paymentStatus, registrationStatus, startDate, endDate]);

  useEffect(() => {
    fetchRegistrations();
  }, [fetchRegistrations]);

  // Checkbox handlers
  const handleSelectAll = () => {
    if (selectedIds.length === registrations.length && registrations.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(registrations.map((r) => r.id));
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Bulk Delete
  const handleConfirmBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    setBulkDeleting(true);
    try {
      const res = await fetch('/api/admin/registrations/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedIds }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setShowBulkDeleteModal(false);
        setSelectedIds([]);
        fetchRegistrations();
      } else {
        alert(data.error || 'Failed to delete selected records.');
      }
    } catch (err) {
      console.error('Bulk delete error:', err);
    } finally {
      setBulkDeleting(false);
    }
  };

  // Single Delete
  const handleDeleteSingle = async (reg: any) => {
    if (!confirm(`Are you sure you want to delete registration ${reg.registrationId} (${reg.studentName})?`)) return;
    try {
      const res = await fetch(`/api/admin/registrations/${reg.id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchRegistrations();
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const handleExport = async (format: 'csv' | 'xlsx') => {
    setExporting(format);
    try {
      const payload = {
        format,
        search: search || undefined,
        clubId: clubId !== 'ALL' ? clubId : undefined,
        course: course !== 'ALL' ? course : undefined,
        paymentStatus: paymentStatus !== 'ALL' ? paymentStatus : undefined,
        registrationStatus: registrationStatus !== 'ALL' ? registrationStatus : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      };

      const res = await fetch('/api/admin/registrations/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Export failed');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GSC_Registrations_${new Date().toISOString().slice(0, 10)}.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export error:', err);
    } finally {
      setExporting(null);
    }
  };

  const isAllSelected = selectedIds.length === registrations.length && registrations.length > 0;

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <AdminHeader
        user={{ name: 'Administrator', username: 'admin', role: 'CORE_ADMIN' }}
        onOpenMobileSidebar={() => {}}
        title="Student Registration Management"
        subtitle={`Verified database records: ${totalCount}`}
      />

      <main className="p-4 sm:p-8 space-y-6 flex-1">
        {/* Top Actions & Search Bar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="relative w-full lg:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name, admission no, reg ID, phone..."
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-end">
              {selectedIds.length > 0 && (
                <button
                  onClick={() => setShowBulkDeleteModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Selected ({selectedIds.length})</span>
                </button>
              )}

              <button
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#0E2442] hover:bg-[#1A3F6E] rounded-xl shadow-xs transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5 text-amber-400" />
                <span>Add Spot Registration</span>
              </button>

              <button
                onClick={() => handleExport('csv')}
                disabled={exporting !== null}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>

              <button
                onClick={() => handleExport('xlsx')}
                disabled={exporting !== null}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Excel (XLSX)</span>
              </button>
            </div>
          </div>

          {/* Filter Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-3 border-t border-slate-100 text-xs">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Club / Society</label>
              <select
                value={clubId}
                onChange={(e) => {
                  setClubId(e.target.value);
                  setPage(1);
                }}
                className="w-full p-2 text-xs rounded-lg border border-slate-300 bg-white"
              >
                <option value="ALL">All Official Clubs</option>
                {clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-600 mb-1">Academic Course</label>
              <select
                value={course}
                onChange={(e) => {
                  setCourse(e.target.value);
                  setPage(1);
                }}
                className="w-full p-2 text-xs rounded-lg border border-slate-300 bg-white"
              >
                <option value="ALL">All Academic Courses</option>
                {GALGOTIAS_COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-600 mb-1">Payment Status</label>
              <select
                value={paymentStatus}
                onChange={(e) => {
                  setPaymentStatus(e.target.value);
                  setPage(1);
                }}
                className="w-full p-2 text-xs rounded-lg border border-slate-300 bg-white"
              >
                <option value="ALL">All Payment Statuses</option>
                <option value="PAYMENT_DISABLED">PAYMENT_DISABLED</option>
                <option value="PAYMENT_SUCCESS">PAYMENT_SUCCESS</option>
                <option value="PAYMENT_PENDING">PAYMENT_PENDING</option>
                <option value="PAYMENT_FAILED">PAYMENT_FAILED</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-600 mb-1">Registration Status</label>
              <select
                value={registrationStatus}
                onChange={(e) => {
                  setRegistrationStatus(e.target.value);
                  setPage(1);
                }}
                className="w-full p-2 text-xs rounded-lg border border-slate-300 bg-white"
              >
                <option value="ALL">All Reg Statuses</option>
                <option value="REGISTERED">REGISTERED</option>
                <option value="PAYMENT_PENDING">PAYMENT_PENDING</option>
                <option value="PAYMENT_FAILED">PAYMENT_FAILED</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => {
                  setSearch('');
                  setClubId('ALL');
                  setCourse('ALL');
                  setPaymentStatus('ALL');
                  setRegistrationStatus('ALL');
                  setPage(1);
                }}
                className="w-full py-2 px-3 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 font-semibold flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-12 text-center text-xs text-slate-400 animate-pulse">
                Querying database records...
              </div>
            ) : registrations.length === 0 ? (
              <div className="p-16 text-center text-xs text-slate-400 space-y-2">
                <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700">No registrations found</p>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Click "Add Spot Registration" to manually onboard a student, or register from the public portal.
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3.5 w-10">
                      <button
                        onClick={handleSelectAll}
                        className="text-slate-400 hover:text-slate-700 flex items-center"
                        title="Select / Deselect all on current page"
                      >
                        {isAllSelected ? (
                          <CheckSquare className="w-4 h-4 text-[#0E2442]" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </th>
                    <th className="px-4 py-3.5">Reg ID</th>
                    <th className="px-4 py-3.5">Student Name</th>
                    <th className="px-4 py-3.5">Admission No</th>
                    <th className="px-4 py-3.5">Course</th>
                    <th className="px-4 py-3.5">Club</th>
                    <th className="px-4 py-3.5">Phone</th>
                    <th className="px-4 py-3.5">Payment</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {registrations.map((reg) => {
                    const isSelected = selectedIds.includes(reg.id);
                    return (
                      <tr
                        key={reg.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50/80'
                        }`}
                      >
                        <td className="px-4 py-3.5">
                          <button
                            onClick={() => handleToggleSelect(reg.id)}
                            className="text-slate-400 hover:text-slate-700 flex items-center"
                          >
                            {isSelected ? (
                              <CheckSquare className="w-4 h-4 text-[#0E2442]" />
                            ) : (
                              <Square className="w-4 h-4" />
                            )}
                          </button>
                        </td>
                        <td className="px-4 py-3.5 font-mono font-bold text-slate-900">
                          {reg.registrationId}
                        </td>
                        <td className="px-4 py-3.5 font-bold text-slate-900">
                          {reg.studentName}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-slate-700">
                          {reg.admissionNumber}
                        </td>
                        <td className="px-4 py-3.5 max-w-[170px] truncate" title={reg.course}>
                          {reg.course}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-[#0E2442] border border-blue-100">
                            {reg.club?.name || 'N/A'}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-slate-600">
                          +91 {reg.phone}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              reg.paymentStatus === 'PAYMENT_SUCCESS'
                                ? 'bg-emerald-100 text-emerald-800'
                                : reg.paymentStatus === 'PAYMENT_DISABLED'
                                ? 'bg-slate-100 text-slate-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {reg.paymentStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">
                          {new Date(reg.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                          })}
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => setViewReg(reg)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-[#0E2442] hover:bg-slate-100"
                              title="View Slip"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEditReg(reg)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                              title="Edit Student Details"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteSingle(reg)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                              title="Delete Record"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 bg-slate-50/50">
            <div className="flex items-center gap-2">
              <span>Showing {registrations.length} of {totalCount} records</span>
              <span className="text-slate-300">|</span>
              <span>Rows per page:</span>
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="p-1 rounded border border-slate-300 bg-white"
              >
                <option value="25">25</option>
                <option value="50">50</option>
                <option value="100">100</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span>Page {page} of {totalPages}</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="p-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="p-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <RegistrationModal
        isOpen={Boolean(viewReg)}
        onClose={() => setViewReg(null)}
        registration={viewReg}
      />

      <EditRegistrationModal
        isOpen={Boolean(editReg)}
        onClose={() => setEditReg(null)}
        onSuccess={fetchRegistrations}
        registration={editReg}
        clubs={clubs}
        isAdmin={true}
      />

      <AddRegistrationModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={fetchRegistrations}
        clubs={clubs}
        isAdmin={true}
      />

      <BulkDeleteConfirmModal
        isOpen={showBulkDeleteModal}
        onClose={() => setShowBulkDeleteModal(false)}
        onConfirm={handleConfirmBulkDelete}
        count={selectedIds.length}
        loading={bulkDeleting}
      />
    </div>
  );
}
