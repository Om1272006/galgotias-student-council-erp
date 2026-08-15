import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest, hashPassword } from '@/lib/auth';
import { requireCoreAdmin, handleApiError } from '@/lib/rbac';
import { logAuditEvent } from '@/lib/audit';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const createUserSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  username: z.string().min(3, 'Username must be at least 3 characters').regex(/^[a-zA-Z0-9._-]+$/, 'Username can only contain letters, numbers, dots, dashes and underscores'),
  email: z.string().email('Invalid email address').optional().nullable(),
  phone: z.string().optional().nullable(),
  role: z.enum(['CORE_ADMIN', 'CLUB_HEAD', 'STAFF']).default('CLUB_HEAD'),
  clubId: z.string().optional().nullable(),
  password: z.string().min(8, 'Temporary password must be at least 8 characters'),
  mustChangePassword: z.boolean().default(true),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        phone: true,
        role: true,
        clubId: true,
        isActive: true,
        mustChangePassword: true,
        lastLoginAt: true,
        createdAt: true,
        club: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, users });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const body = await request.json();
    const validation = createUserSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.errors[0]?.message || 'Invalid user data' },
        { status: 400 }
      );
    }

    const { name, username, email, phone, role, clubId, password, mustChangePassword } = validation.data;

    // Check duplicate username
    const existing = await prisma.user.findUnique({
      where: { username: username.toLowerCase() },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: `A user with username "${username}" already exists.` },
        { status: 409 }
      );
    }

    // If clubId is provided, verify club exists
    if (clubId) {
      const club = await prisma.club.findUnique({ where: { id: clubId } });
      if (!club) {
        return NextResponse.json({ success: false, error: 'Assigned club not found.' }, { status: 404 });
      }
    }

    const passwordHash = await hashPassword(password);

    const newUser = await prisma.user.create({
      data: {
        name,
        username: username.toLowerCase(),
        email: email || null,
        phone: phone || null,
        passwordHash,
        role,
        clubId: role === 'CLUB_HEAD' ? clubId : null,
        isActive: true,
        mustChangePassword,
      },
      include: {
        club: {
          select: { id: true, name: true, code: true },
        },
      },
    });

    await logAuditEvent({
      action: 'USER_CREATED',
      entityType: 'USER',
      entityId: newUser.id,
      session,
      details: { username: newUser.username, role: newUser.role, clubId: newUser.clubId },
      request,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        username: newUser.username,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        clubId: newUser.clubId,
        club: newUser.club,
        isActive: newUser.isActive,
        mustChangePassword: newUser.mustChangePassword,
      },
    }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
