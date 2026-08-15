import { NextRequest, NextResponse } from 'next/server';
import { clearSessionCookie, getSessionFromRequest } from '@/lib/auth';
import { logAuditEvent } from '@/lib/audit';

export async function POST(request: NextRequest) {
  const session = await getSessionFromRequest(request);

  if (session) {
    await logAuditEvent({
      action: 'LOGOUT',
      entityType: 'AUTH',
      entityId: session.userId,
      session,
      request,
    });
  }

  const response = NextResponse.json({
    success: true,
    message: 'Logged out successfully',
  });

  clearSessionCookie(response);
  return response;
}
