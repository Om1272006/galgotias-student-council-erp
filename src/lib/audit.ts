import { prisma } from './db';
import { NextRequest } from 'next/server';
import { AuthSessionPayload } from './auth';

export interface AuditLogOptions {
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown> | string;
  session?: AuthSessionPayload | null;
  request?: NextRequest | null;
}

/**
 * Records an immutable audit log entry in the database
 */
export async function logAuditEvent({
  action,
  entityType,
  entityId = null,
  details,
  session = null,
  request = null,
}: AuditLogOptions) {
  try {
    let ipAddress: string | null = null;
    let userAgent: string | null = null;

    if (request) {
      ipAddress =
        request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
        request.headers.get('x-real-ip') ||
        '127.0.0.1';
      userAgent = request.headers.get('user-agent') || 'Unknown Agent';
    }

    const detailsString =
      typeof details === 'object' ? JSON.stringify(details) : details || null;

    await prisma.auditLog.create({
      data: {
        userId: session?.userId || null,
        userName: session?.name || (session?.username ? `@${session.username}` : 'Public / System'),
        role: session?.role || 'SYSTEM',
        action,
        entityType,
        entityId: entityId ? String(entityId) : null,
        details: detailsString,
        ipAddress,
        userAgent,
      },
    });
  } catch (err) {
    // Non-blocking error logging
    console.error('Failed to write audit log entry:', err);
  }
}
