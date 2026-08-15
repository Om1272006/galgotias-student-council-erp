'use client';

import React from 'react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmationSlip } from '@/components/ui/ConfirmationSlip';

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  registration: any | null;
}

export function RegistrationModal({ isOpen, onClose, registration }: RegistrationModalProps) {
  if (!registration) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Student Registration Details"
      subtitle={`Record ID: ${registration.registrationId}`}
      maxWidth="2xl"
    >
      <div className="space-y-4">
        <ConfirmationSlip
          data={{
            registrationId: registration.registrationId,
            studentName: registration.studentName,
            admissionNumber: registration.admissionNumber,
            course: registration.course,
            clubName: registration.club?.name || registration.clubName || 'N/A',
            phone: registration.phone,
            paymentStatus: registration.paymentStatus,
            registrationStatus: registration.registrationStatus,
            amountPaid: registration.amountPaid,
            paymentId: registration.paymentId,
            orderId: registration.orderId,
            createdAt: registration.createdAt,
          }}
          showActions={true}
        />
      </div>
    </Modal>
  );
}
