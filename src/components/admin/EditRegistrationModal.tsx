'use client';

import React, { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { GALGOTIAS_COURSES } from '@/lib/constants';
import { AlertCircle, Save, Trash2, CheckCircle2 } from 'lucide-react';

interface EditRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  registration: any | null;
  clubs?: any[];
  isAdmin?: boolean;
}

export function EditRegistrationModal({
  isOpen,
  onClose,
  onSuccess,
  registration,
  clubs = [],
  isAdmin = false,
}: EditRegistrationModalProps) {
  const [formData, setFormData] = useState({
    studentName: '',
    course: '',
    admissionNumber: '',
    phone: '',
    clubId: '',
    paymentStatus: 'PAYMENT_DISABLED',
    registrationStatus: 'REGISTERED',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (registration) {
      setFormData({
        studentName: registration.studentName || '',
        course: registration.course || '',
        admissionNumber: registration.admissionNumber || '',
        phone: registration.phone || '',
        clubId: registration.clubId || (registration.club?.id || ''),
        paymentStatus: registration.paymentStatus || 'PAYMENT_DISABLED',
        registrationStatus: registration.registrationStatus || 'REGISTERED',
      });
    }
    setError(null);
  }, [registration, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registration) return;

    setLoading(true);
    setError(null);

    try {
      const endpoint = isAdmin
        ? `/api/admin/registrations/${registration.id}`
        : `/api/club-head/registrations/${registration.id}`;

      const payload: any = {
        studentName: formData.studentName.trim(),
        course: formData.course.trim(),
        admissionNumber: formData.admissionNumber.trim().toUpperCase(),
        phone: formData.phone.trim(),
      };

      if (isAdmin) {
        payload.clubId = formData.clubId;
        payload.paymentStatus = formData.paymentStatus;
        payload.registrationStatus = formData.registrationStatus;
      }

      const res = await fetch(endpoint, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to update student registration.');
      } else {
        onSuccess();
        onClose();
      }
    } catch (err) {
      setError('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!registration) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Edit Student: ${registration.studentName}`}
      subtitle={`Registration ID: ${registration.registrationId}`}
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
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442]"
            />
          </div>

          {isAdmin && clubs.length > 0 && (
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Assigned Society / Club <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.clubId}
                onChange={(e) => setFormData({ ...formData, clubId: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442] bg-white"
              >
                {clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {isAdmin && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Payment Status
              </label>
              <select
                value={formData.paymentStatus}
                onChange={(e) => setFormData({ ...formData, paymentStatus: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442] bg-white"
              >
                <option value="PAYMENT_DISABLED">PAYMENT_DISABLED</option>
                <option value="PAYMENT_SUCCESS">PAYMENT_SUCCESS</option>
                <option value="PAYMENT_PENDING">PAYMENT_PENDING</option>
                <option value="PAYMENT_FAILED">PAYMENT_FAILED</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Registration Status
              </label>
              <select
                value={formData.registrationStatus}
                onChange={(e) => setFormData({ ...formData, registrationStatus: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0E2442] bg-white"
              >
                <option value="REGISTERED">REGISTERED</option>
                <option value="PAYMENT_PENDING">PAYMENT_PENDING</option>
                <option value="PAYMENT_FAILED">PAYMENT_FAILED</option>
              </select>
            </div>
          </div>
        )}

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
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#0E2442] hover:bg-[#1A3F6E] text-white font-bold disabled:bg-slate-300"
          >
            <Save className="w-3.5 h-3.5 text-amber-400" />
            <span>{loading ? 'Saving Changes...' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
