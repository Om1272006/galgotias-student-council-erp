'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { GALGOTIAS_COURSES } from '@/lib/constants';
import { AlertCircle, UserPlus, CheckCircle2 } from 'lucide-react';

interface AddRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  clubs?: any[];
  defaultClubId?: string;
  isAdmin?: boolean;
}

export function AddRegistrationModal({
  isOpen,
  onClose,
  onSuccess,
  clubs = [],
  defaultClubId = '',
  isAdmin = false,
}: AddRegistrationModalProps) {
  const [formData, setFormData] = useState({
    studentName: '',
    course: '',
    admissionNumber: '',
    phone: '',
    clubId: defaultClubId || clubs[0]?.id || '',
    paymentStatus: 'PAYMENT_DISABLED',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setFormData((prev) => ({
        ...prev,
        clubId: prev.clubId || defaultClubId || clubs[0]?.id || '',
      }));
    }
  }, [isOpen, clubs, defaultClubId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const endpoint = isAdmin
        ? '/api/admin/registrations/create'
        : '/api/club-head/registrations/create';

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: formData.studentName.trim(),
          course: formData.course.trim(),
          admissionNumber: formData.admissionNumber.trim().toUpperCase(),
          phone: formData.phone.trim(),
          clubId: isAdmin ? formData.clubId : undefined,
          paymentStatus: formData.paymentStatus,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to add student registration.');
      } else {
        setFormData({
          studentName: '',
          course: '',
          admissionNumber: '',
          phone: '',
          clubId: defaultClubId || clubs[0]?.id || '',
          paymentStatus: 'PAYMENT_DISABLED',
        });
        onSuccess();
        onClose();
      }
    } catch (err) {
      setError('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Spot / Manual Student Registration"
      subtitle="Direct manual onboarding for walk-ins and offline registrations"
      maxWidth="lg"
    >
      {error && (
        <div className="bg-rose-50 border border-rose-200 p-3.5 rounded-xl mb-4 text-xs text-rose-900 flex items-center gap-2">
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
              value={formData.studentName}
              onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
              placeholder="e.g. Rahul Sharma"
              required
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Admission Number <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={formData.admissionNumber}
              onChange={(e) => setFormData({ ...formData, admissionNumber: e.target.value.toUpperCase() })}
              placeholder="e.g. 23SCSE101001"
              required
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442] uppercase"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
            Academic Course / Program <span className="text-rose-500">*</span>
          </label>
          <select
            value={formData.course}
            onChange={(e) => setFormData({ ...formData, course: e.target.value })}
            required
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442] bg-white"
          >
            <option value="">-- Select Degree Program --</option>
            {GALGOTIAS_COURSES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Contact Mobile Number <span className="text-rose-500">*</span>
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })}
              placeholder="9876543210"
              maxLength={10}
              required
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
            />
          </div>

          {isAdmin && clubs.length > 0 && (
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                GSC Club / Society <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.clubId}
                onChange={(e) => setFormData({ ...formData, clubId: e.target.value })}
                required
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442] bg-white"
              >
                <option value="">-- Choose Official GSC Club --</option>
                {clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}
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
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#0E2442] hover:bg-[#1A3F6E] text-white font-bold disabled:bg-slate-300 shadow-sm"
          >
            <UserPlus className="w-3.5 h-3.5 text-amber-400" />
            <span>{loading ? 'Creating Record...' : 'Confirm Registration'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
