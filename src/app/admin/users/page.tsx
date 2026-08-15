'use client';

import React, { useState, useEffect } from 'react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { UserModal } from '@/components/admin/UserModal';
import {
  UserCheck,
  Plus,
  Edit2,
  Shield,
  KeyRound,
  Building2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Phone,
  Mail,
  UserX,
} from 'lucide-react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [clubs, setClubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const [usersRes, clubsRes] = await Promise.all([
        fetch('/api/admin/users'),
        fetch('/api/admin/clubs'),
      ]);

      const usersData = await usersRes.json();
      const clubsData = await clubsRes.json();

      if (usersData.success) setUsers(usersData.users);
      if (clubsData.success) setClubs(clubsData.clubs);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleActive = async (user: any) => {
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        fetchUsers();
      } else {
        alert(data.error || 'Failed to update user status.');
      }
    } catch (err) {
      console.error('Toggle active error:', err);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <AdminHeader
        user={{ name: 'Administrator', username: 'admin', role: 'CORE_ADMIN' }}
        onOpenMobileSidebar={() => {}}
        title="Club Head & Staff User Management"
        subtitle="Provision, manage, and configure login accounts for GSC society heads"
      />

      <main className="p-4 sm:p-8 space-y-6 flex-1">
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500 font-medium">
            Total Accounts: <strong className="text-slate-900">{users.length}</strong>
          </p>

          <button
            onClick={() => {
              setSelectedUser(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#0E2442] hover:bg-[#1A3F6E] text-white font-bold text-xs rounded-xl shadow-md transition-colors"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span>Create Club Head Account</span>
          </button>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-12 text-center text-xs text-slate-400 animate-pulse">
                Loading user accounts...
              </div>
            ) : users.length === 0 ? (
              <div className="p-16 text-center text-xs text-slate-400 space-y-2">
                <UserCheck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700">No club heads created yet</p>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Click "Create Club Head Account" to provision credentials for student society leads.
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3.5">User</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Assigned Society</th>
                    <th className="px-5 py-3.5">Contact Details</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Last Login</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0E2442] font-bold flex items-center justify-center text-xs border border-blue-100">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block">{u.name}</span>
                            <span className="font-mono text-[11px] text-slate-400 block">@{u.username}</span>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            u.role === 'CORE_ADMIN'
                              ? 'bg-purple-100 text-purple-900 border border-purple-200'
                              : 'bg-blue-100 text-blue-900 border border-blue-200'
                          }`}
                        >
                          {u.role === 'CORE_ADMIN' ? 'Core Admin' : 'Club Head'}
                        </span>
                      </td>

                      <td className="px-5 py-3.5">
                        {u.club ? (
                          <div className="inline-flex items-center gap-1 text-[#0E2442] font-semibold bg-blue-50 px-2.5 py-0.5 rounded-md text-[11px]">
                            <Building2 className="w-3 h-3 text-blue-700" />
                            <span>{u.club.name}</span>
                          </div>
                        ) : u.role === 'CORE_ADMIN' ? (
                          <span className="text-slate-400 italic text-[11px]">Global Council Scope</span>
                        ) : (
                          <span className="text-amber-600 italic text-[11px]">Unassigned</span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 space-y-0.5 text-[11px]">
                        {u.email && (
                          <div className="flex items-center gap-1 text-slate-600">
                            <Mail className="w-3 h-3 text-slate-400" />
                            <span>{u.email}</span>
                          </div>
                        )}
                        {u.phone && (
                          <div className="flex items-center gap-1 text-slate-600 font-mono">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>+91 {u.phone}</span>
                          </div>
                        )}
                        {!u.email && !u.phone && <span className="text-slate-400">N/A</span>}
                      </td>

                      <td className="px-5 py-3.5">
                        <button
                          onClick={() => handleToggleActive(u)}
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-colors ${
                            u.isActive
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                          }`}
                        >
                          {u.isActive ? 'ACTIVE' : 'DEACTIVATED'}
                        </button>
                      </td>

                      <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap text-[11px]">
                        {u.lastLoginAt
                          ? new Date(u.lastLoginAt).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : 'Never'}
                      </td>

                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <button
                          onClick={() => {
                            setSelectedUser(u);
                            setModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#0E2442] hover:bg-slate-100 transition-colors"
                          title="Edit User Account"
                        >
                          <Edit2 className="w-4 h-4" />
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

      <UserModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchUsers}
        user={selectedUser}
        clubs={clubs}
      />
    </div>
  );
}
