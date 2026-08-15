'use client';

import React, { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  user?: any | null; // If null, create mode; otherwise edit mode
  clubs: { id: string; name: string; code: string }[];
}

export function UserModal({ isOpen, onClose, onSuccess, user, clubs }: UserModalProps) {
  const isEdit = Boolean(user);

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    role: 'CLUB_HEAD',
    clubId: '',
    password: '',
    isActive: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        username: user.username || '',
        email: user.email || '',
        phone: user.phone || '',
        role: user.role || 'CLUB_HEAD',
        clubId: user.clubId || '',
        password: '',
        isActive: user.isActive ?? true,
      });
    } else {
      setFormData({
        name: '',
        username: '',
        email: '',
        phone: '',
        role: 'CLUB_HEAD',
        clubId: clubs[0]?.id || '',
        password: '',
        isActive: true,
      });
    }
    setError(null);
  }, [user, isOpen, clubs]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const url = isEdit ? `/api/admin/users/${user.id}` : '/api/admin/users';
      const method = isEdit ? 'PATCH' : 'POST';

      const payload: any = {
        name: formData.name.trim(),
        username: formData.username.trim().toLowerCase(),
        email: formData.email ? formData.email.trim() : null,
        phone: formData.phone ? formData.phone.trim() : null,
        role: formData.role,
        clubId: formData.role === 'CLUB_HEAD' ? formData.clubId || null : null,
        isActive: formData.isActive,
      };

      if (!isEdit) {
        if (!formData.password || formData.password.length < 8) {
          setError('Temporary password must be at least 8 characters long.');
          setLoading(false);
          return;
        }
        payload.password = formData.password;
        payload.mustChangePassword = true;
      } else if (formData.password) {
        if (formData.password.length < 8) {
          setError('New password must be at least 8 characters long.');
          setLoading(false);
          return;
        }
        payload.newPassword = formData.password;
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to save user account.');
      } else {
        onSuccess();
        onClose();
      }
    } catch (err) {
      setError('A network error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit User: @${user.username}` : 'Create New Club Head Account'}
      subtitle={isEdit ? 'Update account credentials, role or assigned society' : 'Assign login credentials to club president or coordinator'}
      maxWidth="xl"
    >
      {error && (
        <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl mb-4 text-xs text-rose-900 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Rahul Verma"
              required
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Username <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              placeholder="e.g. camcircle_head"
              disabled={isEdit}
              required
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442] lowercase disabled:bg-slate-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="e.g. head@galgotiasuniversity.edu.in"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Contact Phone
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="e.g. 9876543210"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Role Permission
            </label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442] bg-white"
            >
              <option value="CLUB_HEAD">Club Head (Assigned Club Only)</option>
              <option value="CORE_ADMIN">Core Administrator (Full ERP Access)</option>
              <option value="STAFF">Staff Member</option>
            </select>
          </div>

          {formData.role === 'CLUB_HEAD' && (
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Assigned GSC Club <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.clubId}
                onChange={(e) => setFormData({ ...formData, clubId: e.target.value })}
                required
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442] bg-white"
              >
                <option value="">-- Select Assigned Club --</option>
                {clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div>
          <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
            {isEdit ? 'Reset Password (Leave blank to keep unchanged)' : 'Temporary Password *'}
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder={isEdit ? 'Enter new temporary password...' : 'Minimum 8 characters'}
              required={!isEdit}
              className="w-full pl-3 pr-10 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-2 text-slate-400 hover:text-slate-600"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">
            User will be prompted to update this password upon first login.
          </p>
        </div>

        <div className="pt-2 border-t border-slate-100">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 rounded text-[#0E2442] focus:ring-[#0E2442]"
            />
            <span className="font-semibold text-slate-800">Account Active (Permit login)</span>
          </label>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 rounded-lg bg-[#0E2442] hover:bg-[#1A3F6E] text-white font-bold disabled:bg-slate-300"
          >
            {loading ? 'Saving...' : isEdit ? 'Update Account' : 'Create User'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
