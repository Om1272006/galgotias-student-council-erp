import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { comparePassword, createSessionToken, setSessionCookie } from '@/lib/auth';
import { logAuditEvent } from '@/lib/audit';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: 'Username and password are required' },
        { status: 400 }
      );
    }

    const trimmedUsername = String(username).trim();

    // Look up user
    const user = await prisma.user.findUnique({
      where: { username: trimmedUsername },
      include: { club: true },
    });

    if (!user) {
      await logAuditEvent({
        action: 'FAILED_LOGIN',
        entityType: 'AUTH',
        entityId: trimmedUsername,
        details: { reason: 'User not found' },
        request,
      });

      return NextResponse.json(
        { success: false, error: 'Invalid username or password' },
        { status: 401 }
      );
    }

    // Check if account is active
    if (!user.isActive) {
      await logAuditEvent({
        action: 'FAILED_LOGIN_DISABLED_ACCOUNT',
        entityType: 'AUTH',
        entityId: user.id,
        session: {
          userId: user.id,
          username: user.username,
          name: user.name,
          role: user.role as any,
        },
        details: { reason: 'Account is disabled' },
        request,
      });

      return NextResponse.json(
        { success: false, error: 'This account has been deactivated. Please contact Core Admin.' },
        { status: 403 }
      );
    }

    // Check account lockout
    if (user.lockoutUntil && user.lockoutUntil > new Date()) {
      const waitMinutes = Math.ceil((user.lockoutUntil.getTime() - Date.now()) / 60000);
      return NextResponse.json(
        { success: false, error: `Account temporarily locked due to failed attempts. Try again in ${waitMinutes} minute(s).` },
        { status: 429 }
      );
    }

    // Verify password
    const isMatch = await comparePassword(password, user.passwordHash);

    if (!isMatch) {
      const newAttempts = user.failedLoginAttempts + 1;
      let lockoutUntil: Date | null = null;

      // Lockout for 15 mins after 5 failed attempts
      if (newAttempts >= 5) {
        lockoutUntil = new Date(Date.now() + 15 * 60 * 1000);
      }

      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: newAttempts,
          lockoutUntil,
        },
      });

      await logAuditEvent({
        action: 'FAILED_LOGIN_WRONG_PASSWORD',
        entityType: 'AUTH',
        entityId: user.id,
        session: {
          userId: user.id,
          username: user.username,
          name: user.name,
          role: user.role as any,
        },
        details: { attempts: newAttempts },
        request,
      });

      return NextResponse.json(
        { success: false, error: 'Invalid username or password' },
        { status: 401 }
      );
    }

    // Successful authentication: Reset failed attempts & update lastLoginAt
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockoutUntil: null,
        lastLoginAt: new Date(),
      },
    });

    const sessionPayload = {
      userId: user.id,
      username: user.username,
      name: user.name,
      role: user.role as 'CORE_ADMIN' | 'CLUB_HEAD' | 'STAFF',
      clubId: user.clubId,
      email: user.email,
      mustChangePassword: user.mustChangePassword,
    };

    const token = await createSessionToken(sessionPayload);

    await logAuditEvent({
      action: 'LOGIN_SUCCESS',
      entityType: 'AUTH',
      entityId: user.id,
      session: sessionPayload,
      details: { role: user.role, clubId: user.clubId },
      request,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        role: user.role,
        clubId: user.clubId,
        clubName: user.club?.name || null,
        email: user.email,
        mustChangePassword: user.mustChangePassword,
      },
    });

    setSessionCookie(response, token);
    return response;
  } catch (error) {
    console.error('Login Error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected authentication error occurred.' },
      { status: 500 }
    );
  }
}
