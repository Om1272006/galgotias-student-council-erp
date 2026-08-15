import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { requireCoreAdmin, handleApiError } from '@/lib/rbac';
import { logAuditEvent } from '@/lib/audit';

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const body = await request.json();
    const { ids } = body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ success: false, error: 'Please provide an array of IDs to delete.' }, { status: 400 });
    }

    const deleteResult = await prisma.registration.deleteMany({
      where: {
        id: { in: ids },
      },
    });

    await logAuditEvent({
      action: 'ADMIN_BULK_DELETE_REGISTRATIONS',
      entityType: 'REGISTRATION',
      entityId: 'BULK',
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
