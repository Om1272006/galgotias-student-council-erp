import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { requireStaffOrAdmin, enforceClubAccess, handleApiError } from '@/lib/rbac';
import { generateRegistrationId } from '@/lib/registration-id';
import { logAuditEvent } from '@/lib/audit';

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireStaffOrAdmin(session);

    if (!session || !session.clubId) {
      return NextResponse.json({ success: false, error: 'You are not assigned to any club.' }, { status: 403 });
    }

    const clubId = session.clubId;

    // Check if admin has permitted club head registration creation
    const allowAddSetting = await prisma.systemSetting.findUnique({
      where: { key: 'allow_head_add' },
    });
    if (allowAddSetting?.value === 'false') {
      return NextResponse.json(
        { success: false, error: 'Manual student addition is currently locked by Core Administration.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { studentName, course, admissionNumber, phone, customData } = body;

    if (!studentName?.trim()) {
      return NextResponse.json({ success: false, error: 'Full student name is required.' }, { status: 400 });
    }
    if (!course?.trim()) {
      return NextResponse.json({ success: false, error: 'Academic course program is required.' }, { status: 400 });
    }
    if (!admissionNumber?.trim()) {
      return NextResponse.json({ success: false, error: 'Admission number is required.' }, { status: 400 });
    }
    if (!phone?.trim()) {
      return NextResponse.json({ success: false, error: 'Contact phone number is required.' }, { status: 400 });
    }

    const trimmedAdm = String(admissionNumber).trim().toUpperCase();

    // Duplicate check in this club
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
        { success: false, error: `Admission number "${trimmedAdm}" is already registered in this society.` },
        { status: 409 }
      );
    }

    const club = await prisma.club.findUnique({ where: { id: clubId } });
    if (!club) {
      return NextResponse.json({ success: false, error: 'Club not found.' }, { status: 404 });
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
        paymentStatus: 'PAYMENT_DISABLED',
        registrationStatus: 'REGISTERED',
        amountPaid: 0,
        customData: customData ? JSON.stringify(customData) : null,
      },
      include: {
        club: true,
      },
    });

    await logAuditEvent({
      action: 'CLUB_HEAD_MANUAL_REGISTRATION_CREATED',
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
