import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { requireStaffOrAdmin, handleApiError } from '@/lib/rbac';
import { logAuditEvent } from '@/lib/audit';

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireStaffOrAdmin(session);

    if (!session || !session.clubId) {
      return NextResponse.json({ success: false, error: 'Unauthorized club access' }, { status: 403 });
    }

    const clubId = session.clubId;

    const allowDeleteSetting = await prisma.systemSetting.findUnique({
      where: { key: 'allow_head_delete' },
    });
    if (allowDeleteSetting?.value === 'false') {
      return NextResponse.json(
        { success: false, error: 'Bulk deletion is currently locked by Core Administration.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { ids } = body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ success: false, error: 'Please provide an array of IDs to delete.' }, { status: 400 });
    }

    // Strictly delete only records belonging to this club
    const deleteResult = await prisma.registration.deleteMany({
      where: {
        id: { in: ids },
        clubId,
      },
    });

    await logAuditEvent({
      action: 'CLUB_HEAD_BULK_DELETE_REGISTRATIONS',
      entityType: 'REGISTRATION',
      entityId: clubId,
      session,
      details: { deletedCount: deleteResult.count, ids },
      request,
    });

    return NextResponse.json({
      success: true,
      message: `Successfully deleted ${deleteResult.count} registration(s).`,
      count: deleteResult.count,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
