'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Modal } from '@/components/ui/Modal';
import {
  ScrollText,
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  Shield,
  Clock,
  Terminal,
  RotateCcw,
} from 'lucide-react';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [action, setAction] = useState('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [selectedLog, setSelectedLog] = useState<any | null>(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '25',
      });
      if (search) params.append('search', search);
      if (action !== 'ALL') params.append('action', action);

      const res = await fetch(`/api/admin/audit-logs?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs);
        setTotalPages(data.pagination.totalPages);
        setTotalCount(data.pagination.total);
      }
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  }, [page, search, action]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <AdminHeader
        user={{ name: 'Administrator', username: 'admin', role: 'CORE_ADMIN' }}
        onOpenMobileSidebar={() => {}}
        title="System Security & Audit Trail"
        subtitle="Immutable chronological ledger of all administrative actions, logins, and system events"
      />

      <main className="p-4 sm:p-8 space-y-6 flex-1">
        {/* Search & Action Filter */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search user, action, IP, or details..."
              className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <select
              value={action}
              onChange={(e) => {
                setAction(e.target.value);
                setPage(1);
              }}
              className="p-2.5 text-xs rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-[#0E2442]"
            >
              <option value="ALL">All Actions</option>
              <option value="LOGIN_SUCCESS">LOGIN_SUCCESS</option>
              <option value="FAILED_LOGIN">FAILED_LOGIN</option>
              <option value="STUDENT_REGISTERED_DIRECT">STUDENT_REGISTERED_DIRECT</option>
              <option value="CLUB_CREATED">CLUB_CREATED</option>
              <option value="CLUB_UPDATED">CLUB_UPDATED</option>
              <option value="USER_CREATED">USER_CREATED</option>
              <option value="USER_UPDATED">USER_UPDATED</option>
              <option value="EXPORT_REGISTRATIONS">EXPORT_REGISTRATIONS</option>
              <option value="SYSTEM_SETTINGS_UPDATED">SYSTEM_SETTINGS_UPDATED</option>
            </select>

            <button
              onClick={() => {
                setSearch('');
                setAction('ALL');
                setPage(1);
              }}
              className="p-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-600"
              title="Reset Filters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-12 text-center text-xs text-slate-400 animate-pulse">
                Querying audit events...
              </div>
            ) : logs.length === 0 ? (
              <div className="p-16 text-center text-xs text-slate-400">
                <ScrollText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="font-bold text-slate-700">No audit logs found</p>
              </div>
            ) : (
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3.5">Action Event</th>
                    <th className="px-5 py-3.5">Actor / User</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Entity</th>
                    <th className="px-5 py-3.5">IP Address</th>
                    <th className="px-5 py-3.5">Timestamp (IST)</th>
                    <th className="px-5 py-3.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5">
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-800">
                        {log.userName || 'System'}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-[#0E2442]">
                          {log.role || 'SYSTEM'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">
                        {log.entityType} {log.entityId ? `(#${log.entityId})` : ''}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-slate-500">
                        {log.ipAddress || '127.0.0.1'}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap text-[11px]">
                        {new Date(log.createdAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => setSelectedLog(log)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#0E2442] hover:bg-slate-100"
                          title="Inspect JSON Details"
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

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 bg-slate-50/50">
            <span>Showing {logs.length} of {totalCount} log records</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="p-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-medium">Page {page} of {totalPages}</span>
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
      </main>

      {/* JSON Inspector Modal */}
      <Modal
        isOpen={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        title={`Audit Event: ${selectedLog?.action}`}
        subtitle={`Recorded by ${selectedLog?.userName} on ${selectedLog ? new Date(selectedLog.createdAt).toLocaleString() : ''}`}
        maxWidth="lg"
      >
        {selectedLog && (
          <div className="space-y-4 text-xs">
            <div className="bg-slate-900 text-emerald-400 p-4 rounded-xl font-mono text-[11px] overflow-x-auto max-h-96">
              <pre>{JSON.stringify(JSON.parse(selectedLog.details || '{}'), null, 2)}</pre>
            </div>

            <div className="grid grid-cols-2 gap-2 text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div>
                <span className="font-bold text-slate-700 block">Actor ID:</span>
                <span className="font-mono">{selectedLog.userId || 'N/A'}</span>
              </div>
              <div>
                <span className="font-bold text-slate-700 block">IP Address:</span>
                <span className="font-mono">{selectedLog.ipAddress}</span>
              </div>
              <div className="col-span-2">
                <span className="font-bold text-slate-700 block">User Agent:</span>
                <span className="truncate block font-mono text-[10px]">{selectedLog.userAgent || 'Unknown'}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
