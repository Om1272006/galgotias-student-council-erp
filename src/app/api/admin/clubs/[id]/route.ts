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

    const clubId = params.id;
    const body = await request.json();

    const existingClub = await prisma.club.findUnique({
      where: { id: clubId },
    });

    if (!existingClub) {
      return NextResponse.json({ success: false, error: 'Club not found' }, { status: 404 });
    }

    const updateData: any = {};
    if (body.name !== undefined) updateData.name = body.name.trim();
    if (body.description !== undefined) updateData.description = body.description.trim();
    if (body.category !== undefined) updateData.category = body.category.trim();
    if (body.fee !== undefined) updateData.fee = Number(body.fee);
    if (body.capacity !== undefined) {
      updateData.capacity = body.capacity === null || body.capacity === '' ? null : Number(body.capacity);
    }
    if (body.isOpen !== undefined) updateData.isOpen = Boolean(body.isOpen);
    if (body.isActive !== undefined) updateData.isActive = Boolean(body.isActive);

    const updatedClub = await prisma.club.update({
      where: { id: clubId },
      data: updateData,
    });

    await logAuditEvent({
      action: 'CLUB_UPDATED',
      entityType: 'CLUB',
      entityId: clubId,
      session,
      details: { previous: existingClub, updated: updateData },
      request,
    });

    return NextResponse.json({ success: true, club: updatedClub });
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

    const clubId = params.id;

    // Check if club has registrations
    const regCount = await prisma.registration.count({
      where: { clubId },
    });

    if (regCount > 0) {
      // Soft disable instead of breaking foreign keys
      const disabledClub = await prisma.club.update({
        where: { id: clubId },
        data: { isActive: false, isOpen: false },
      });

      await logAuditEvent({
        action: 'CLUB_DEACTIVATED',
        entityType: 'CLUB',
        entityId: clubId,
        session,
        details: { message: 'Deactivated club due to existing student records' },
        request,
      });

      return NextResponse.json({
        success: true,
        message: 'Club has existing registrations and was deactivated instead of deleted.',
        club: disabledClub,
      });
    }

    await prisma.club.delete({
      where: { id: clubId },
    });

    await logAuditEvent({
      action: 'CLUB_DELETED',
      entityType: 'CLUB',
      entityId: clubId,
      session,
      request,
    });

    return NextResponse.json({ success: true, message: 'Club deleted successfully' });
  } catch (error) {
    return handleApiError(error);
  }
}
