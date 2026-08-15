'use client';

import React, { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { AlertCircle } from 'lucide-react';

interface ClubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  club?: any | null; // If null, mode is create; otherwise edit
}

export function ClubModal({ isOpen, onClose, onSuccess, club }: ClubModalProps) {
  const isEdit = Boolean(club);

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    category: 'Cultural & Technical',
    fee: 0,
    capacity: '',
    isOpen: true,
    isActive: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (club) {
      setFormData({
        code: club.code || '',
        name: club.name || '',
        description: club.description || '',
        category: club.category || 'Cultural & Technical',
        fee: club.fee || 0,
        capacity: club.capacity !== null && club.capacity !== undefined ? String(club.capacity) : '',
        isOpen: club.isOpen ?? true,
        isActive: club.isActive ?? true,
      });
    } else {
      setFormData({
        code: '',
        name: '',
        description: '',
        category: 'Cultural & Technical',
        fee: 0,
        capacity: '',
        isOpen: true,
        isActive: true,
      });
    }
    setError(null);
  }, [club, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const url = isEdit ? `/api/admin/clubs/${club.id}` : '/api/admin/clubs';
      const method = isEdit ? 'PATCH' : 'POST';

      const payload = {
        code: formData.code.trim().toUpperCase(),
        name: formData.name.trim(),
        description: formData.description.trim(),
        category: formData.category.trim(),
        fee: Number(formData.fee) || 0,
        capacity: formData.capacity ? Number(formData.capacity) : null,
        isOpen: formData.isOpen,
        isActive: formData.isActive,
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to save club details.');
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
      title={isEdit ? `Edit Club: ${club.name}` : 'Add Official GSC Club'}
      subtitle={isEdit ? 'Update club capacity, status, and details' : 'Configure a new council society / team'}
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
              Club Code <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              placeholder="e.g. CAMCIRCLE"
              disabled={isEdit}
              required
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442] uppercase font-mono disabled:bg-slate-100"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Category
            </label>
            <input
              type="text"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              placeholder="e.g. Visual Arts & Photography"
              required
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
            Club / Team Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. CamCircle – Photography"
            required
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
            Description <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe club activities and mission..."
            required
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Intake Capacity (Max Registrations)
            </label>
            <input
              type="number"
              min="0"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
              placeholder="Leave empty for unlimited"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
            />
            <p className="text-[10px] text-slate-400 mt-0.5">Leave blank for unlimited student intake</p>
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Registration Fee (INR)
            </label>
            <input
              type="number"
              min="0"
              value={formData.fee}
              onChange={(e) => setFormData({ ...formData, fee: Number(e.target.value) })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
            />
            <p className="text-[10px] text-slate-400 mt-0.5">Set to 0 for free club registration</p>
          </div>
        </div>

        <div className="flex items-center gap-6 pt-2 border-t border-slate-100">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isOpen}
              onChange={(e) => setFormData({ ...formData, isOpen: e.target.checked })}
              className="w-4 h-4 rounded text-[#0E2442] focus:ring-[#0E2442]"
            />
            <span className="font-semibold text-slate-800">Open for Registration</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 rounded text-[#0E2442] focus:ring-[#0E2442]"
            />
            <span className="font-semibold text-slate-800">Active Society</span>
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
            {loading ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Club'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
