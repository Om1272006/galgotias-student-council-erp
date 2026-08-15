'use client';

import React from 'react';
import { Modal } from '@/components/ui/Modal';
import { AlertTriangle, Trash2 } from 'lucide-react';

interface BulkDeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  count: number;
  loading: boolean;
}

export function BulkDeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  count,
  loading,
}: BulkDeleteConfirmModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Confirm Bulk Deletion"
      subtitle="Permanent removal of selected registration records"
      maxWidth="md"
    >
      <div className="space-y-4 text-xs">
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl text-rose-900 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-sm">Delete {count} Selected Registration{count > 1 ? 's' : ''}?</p>
            <p className="mt-1 text-rose-800 leading-relaxed">
              This will permanently delete the selected student registration records from the database. This action cannot be undone.
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 rounded-lg border border-slate-300 font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold disabled:bg-slate-300 shadow-sm"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{loading ? 'Deleting...' : `Delete ${count} Record${count > 1 ? 's' : ''}`}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
