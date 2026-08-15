import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { requireCoreAdmin, handleApiError } from '@/lib/rbac';
import { logAuditEvent } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const settings = await prisma.systemSetting.findMany({
      orderBy: { key: 'asc' },
    });

    const settingsMap: Record<string, string> = {};
    for (const s of settings) {
      settingsMap[s.key] = s.value;
    }

    return NextResponse.json({
      success: true,
      settings: settingsMap,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const body = await request.json();

    const allowedKeys = [
      'portal_name',
      'short_name',
      'university_name',
      'registration_mode',
      'global_registration_open',
      'registration_fee',
      'razorpay_enabled',
      'reg_id_prefix',
      'academic_year',
    ];

    const updates: Promise<any>[] = [];

    for (const [key, value] of Object.entries(body)) {
      if (allowedKeys.includes(key) && typeof value === 'string') {
        updates.push(
          prisma.systemSetting.upsert({
            where: { key },
            update: { value: String(value) },
            create: { key, value: String(value), isPublic: true },
          })
        );
      }
    }

    await Promise.all(updates);

    await logAuditEvent({
      action: 'SYSTEM_SETTINGS_UPDATED',
      entityType: 'SETTINGS',
      entityId: 'SYSTEM',
      session,
      details: body,
      request,
    });

    return NextResponse.json({ success: true, message: 'Settings saved successfully' });
  } catch (error) {
    return handleApiError(error);
  }
}
