import { NextResponse } from 'next/server';
import { AuthSessionPayload } from './auth';

export class UnauthorizedError extends Error {
  constructor(message = 'Unauthorized: Authentication required') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends Error {
  constructor(message = 'Forbidden: You do not have permission to access this resource') {
    super(message);
    this.name = 'ForbiddenError';
  }
}

/**
 * Ensures user is authenticated and has CORE_ADMIN role
 */
export function requireCoreAdmin(session: AuthSessionPayload | null): AuthSessionPayload {
  if (!session) {
    throw new UnauthorizedError();
  }
  if (session.role !== 'CORE_ADMIN') {
    throw new ForbiddenError('Requires Core Administrator privileges');
  }
  return session;
}

/**
 * Ensures user is authenticated as either CORE_ADMIN or CLUB_HEAD
 */
export function requireStaffOrAdmin(session: AuthSessionPayload | null): AuthSessionPayload {
  if (!session) {
    throw new UnauthorizedError();
  }
  if (session.role !== 'CORE_ADMIN' && session.role !== 'CLUB_HEAD' && session.role !== 'STAFF') {
    throw new ForbiddenError('Requires authorized staff or administrator access');
  }
  return session;
}

/**
 * Ensures a Club Head can only access their assigned club.
 * Core Admin can access any club.
 */
export function enforceClubAccess(session: AuthSessionPayload, requestedClubId: string): void {
  if (session.role === 'CORE_ADMIN') {
    return; // Core Admin has global access
  }

  if (session.role === 'CLUB_HEAD') {
    if (!session.clubId || session.clubId !== requestedClubId) {
      throw new ForbiddenError('Club Heads are restricted strictly to their assigned club');
    }
    return;
  }

  throw new ForbiddenError('Unauthorized role access');
}

/**
 * Standard error response helper for API route handlers
 */
export function handleApiError(error: unknown) {
  console.error('API Error:', error);

  if (error instanceof UnauthorizedError) {
    return NextResponse.json({ success: false, error: error.message }, { status: 401 });
  }

  if (error instanceof ForbiddenError) {
    return NextResponse.json({ success: false, error: error.message }, { status: 403 });
  }

  const message = error instanceof Error ? error.message : 'Internal Server Error';
  return NextResponse.json({ success: false, error: message }, { status: 500 });
}
