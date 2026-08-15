import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { requireStaffOrAdmin, enforceClubAccess, handleApiError } from '@/lib/rbac';
import { logAuditEvent } from '@/lib/audit';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSessionFromRequest(request);
    requireStaffOrAdmin(session);

    if (!session || !session.clubId) {
      return NextResponse.json({ success: false, error: 'Unauthorized club access' }, { status: 403 });
    }

    const clubId = session.clubId;
    const regId = params.id;

    // Check if admin has allowed edit
    const allowEditSetting = await prisma.systemSetting.findUnique({
      where: { key: 'allow_head_edit' },
    });
    if (allowEditSetting?.value === 'false') {
      return NextResponse.json(
        { success: false, error: 'Editing student details is currently locked by Core Administration.' },
        { status: 403 }
      );
    }

    const existingReg = await prisma.registration.findUnique({
      where: { id: regId },
    });

    if (!existingReg || existingReg.clubId !== clubId) {
      return NextResponse.json(
        { success: false, error: 'Registration not found or not in your assigned club.' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const updateData: any = {};
    if (body.studentName !== undefined) updateData.studentName = body.studentName.trim();
    if (body.course !== undefined) updateData.course = body.course.trim();
    if (body.admissionNumber !== undefined) updateData.admissionNumber = body.admissionNumber.trim().toUpperCase();
    if (body.phone !== undefined) updateData.phone = body.phone.trim();
    if (body.customData !== undefined) {
      updateData.customData = typeof body.customData === 'object' ? JSON.stringify(body.customData) : body.customData;
    }

    // Check duplicate admission number within this club
    if (updateData.admissionNumber && updateData.admissionNumber !== existingReg.admissionNumber) {
      const dup = await prisma.registration.findFirst({
        where: {
          admissionNumber: updateData.admissionNumber,
          clubId,
          NOT: { id: regId },
        },
      });

      if (dup) {
        return NextResponse.json(
          { success: false, error: `Admission number "${updateData.admissionNumber}" already exists in your society.` },
          { status: 409 }
        );
      }
    }

    const updated = await prisma.registration.update({
      where: { id: regId },
      data: updateData,
    });

    await logAuditEvent({
      action: 'CLUB_HEAD_STUDENT_UPDATED',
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
    requireStaffOrAdmin(session);

    if (!session || !session.clubId) {
      return NextResponse.json({ success: false, error: 'Unauthorized club access' }, { status: 403 });
    }

    const clubId = session.clubId;
    const regId = params.id;

    // Check if admin has allowed delete
    const allowDeleteSetting = await prisma.systemSetting.findUnique({
      where: { key: 'allow_head_delete' },
    });
    if (allowDeleteSetting?.value === 'false') {
      return NextResponse.json(
        { success: false, error: 'Deleting registrations is currently locked by Core Administration.' },
        { status: 403 }
      );
    }

    const existingReg = await prisma.registration.findUnique({
      where: { id: regId },
    });

    if (!existingReg || existingReg.clubId !== clubId) {
      return NextResponse.json(
        { success: false, error: 'Registration not found or not in your assigned club.' },
        { status: 404 }
      );
    }

    await prisma.registration.delete({
      where: { id: regId },
    });

    await logAuditEvent({
      action: 'CLUB_HEAD_STUDENT_DELETED',
      entityType: 'REGISTRATION',
      entityId: existingReg.registrationId,
      session,
      details: { studentName: existingReg.studentName, admissionNumber: existingReg.admissionNumber },
      request,
    });

    return NextResponse.json({ success: true, message: 'Student registration deleted.' });
  } catch (error) {
    return handleApiError(error);
  }
}
