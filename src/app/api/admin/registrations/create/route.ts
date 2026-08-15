import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { requireCoreAdmin, handleApiError } from '@/lib/rbac';
import { generateRegistrationId } from '@/lib/registration-id';
import { logAuditEvent } from '@/lib/audit';

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const body = await request.json();
    const { studentName, course, admissionNumber, clubId, phone, paymentStatus, customData } = body;

    if (!studentName?.trim()) {
      return NextResponse.json({ success: false, error: 'Full student name is required.' }, { status: 400 });
    }
    if (!course?.trim()) {
      return NextResponse.json({ success: false, error: 'Academic course program is required.' }, { status: 400 });
    }
    if (!admissionNumber?.trim()) {
      return NextResponse.json({ success: false, error: 'Admission number is required.' }, { status: 400 });
    }
    if (!clubId?.trim()) {
      return NextResponse.json({ success: false, error: 'Please select a GSC Club / Society.' }, { status: 400 });
    }
    if (!phone?.trim()) {
      return NextResponse.json({ success: false, error: 'Contact phone number is required.' }, { status: 400 });
    }

    const trimmedAdm = String(admissionNumber).trim().toUpperCase();

    // Duplicate check
    const existing = await prisma.registration.findUnique({
      where: {
        unique_admission_per_club: {
          admissionNumber: trimmedAdm,
          clubId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: `Admission number "${trimmedAdm}" is already registered in this club.` },
        { status: 409 }
      );
    }

    const club = await prisma.club.findUnique({ where: { id: clubId } });
    if (!club) {
      return NextResponse.json({ success: false, error: 'Selected club not found.' }, { status: 404 });
    }

    const registrationId = await generateRegistrationId();

    const newReg = await prisma.registration.create({
      data: {
        registrationId,
        studentName: studentName.trim(),
        course: course.trim(),
        admissionNumber: trimmedAdm,
        phone: phone.trim(),
        clubId,
        paymentStatus: paymentStatus || 'PAYMENT_DISABLED',
        registrationStatus: 'REGISTERED',
        amountPaid: paymentStatus === 'PAYMENT_SUCCESS' ? (club.fee || 0) : 0,
        customData: customData ? JSON.stringify(customData) : null,
      },
      include: {
        club: true,
      },
    });

    await logAuditEvent({
      action: 'ADMIN_MANUAL_REGISTRATION_CREATED',
      entityType: 'REGISTRATION',
      entityId: newReg.registrationId,
      session,
      details: { admissionNumber: trimmedAdm, club: club.name },
      request,
    });

    return NextResponse.json({ success: true, registration: newReg }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
