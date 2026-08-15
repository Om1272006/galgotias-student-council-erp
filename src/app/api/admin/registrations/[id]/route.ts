import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { requireCoreAdmin, handleApiError } from '@/lib/rbac';
import { logAuditEvent } from '@/lib/audit';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const regId = params.id;
    const body = await request.json();

    const existingReg = await prisma.registration.findUnique({
      where: { id: regId },
    });

    if (!existingReg) {
      return NextResponse.json({ success: false, error: 'Registration record not found' }, { status: 404 });
    }

    const updateData: any = {};
    if (body.studentName !== undefined) updateData.studentName = body.studentName.trim();
    if (body.course !== undefined) updateData.course = body.course.trim();
    if (body.admissionNumber !== undefined) updateData.admissionNumber = body.admissionNumber.trim().toUpperCase();
    if (body.phone !== undefined) updateData.phone = body.phone.trim();
    if (body.clubId !== undefined) updateData.clubId = body.clubId;
    if (body.paymentStatus !== undefined) updateData.paymentStatus = body.paymentStatus;
    if (body.registrationStatus !== undefined) updateData.registrationStatus = body.registrationStatus;
    if (body.customData !== undefined) {
      updateData.customData = typeof body.customData === 'object' ? JSON.stringify(body.customData) : body.customData;
    }

    // Check duplicate if admission number or club changed
    if (
      (updateData.admissionNumber && updateData.admissionNumber !== existingReg.admissionNumber) ||
      (updateData.clubId && updateData.clubId !== existingReg.clubId)
    ) {
      const targetAdmission = updateData.admissionNumber || existingReg.admissionNumber;
      const targetClub = updateData.clubId || existingReg.clubId;

      const dup = await prisma.registration.findFirst({
        where: {
          admissionNumber: targetAdmission,
          clubId: targetClub,
          NOT: { id: regId },
        },
      });

      if (dup) {
        return NextResponse.json(
          { success: false, error: `Admission number "${targetAdmission}" already exists for this club.` },
          { status: 409 }
        );
      }
    }

    const updated = await prisma.registration.update({
      where: { id: regId },
      data: updateData,
      include: {
        club: { select: { id: true, name: true, code: true } },
      },
    });

    await logAuditEvent({
      action: 'ADMIN_STUDENT_UPDATED',
      entityType: 'REGISTRATION',
      entityId: updated.registrationId,
      session,
      details: { previous: existingReg, updated: updateData },
      request,
    });

    return NextResponse.json({ success: true, registration: updated });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const regId = params.id;

    const existingReg = await prisma.registration.findUnique({
      where: { id: regId },
    });

    if (!existingReg) {
      return NextResponse.json({ success: false, error: 'Registration not found' }, { status: 404 });
    }

    await prisma.registration.delete({
      where: { id: regId },
    });

    await logAuditEvent({
      action: 'ADMIN_STUDENT_DELETED',
      entityType: 'REGISTRATION',
      entityId: existingReg.registrationId,
      session,
      details: { studentName: existingReg.studentName, admissionNumber: existingReg.admissionNumber },
      request,
    });

    return NextResponse.json({ success: true, message: 'Registration deleted successfully' });
  } catch (error) {
    return handleApiError(error);
  }
}
