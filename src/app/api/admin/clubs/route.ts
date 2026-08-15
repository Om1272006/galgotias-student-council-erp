import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { requireCoreAdmin, handleApiError } from '@/lib/rbac';
import { logAuditEvent } from '@/lib/audit';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const createClubSchema = z.object({
  code: z.string().min(2).max(20).toUpperCase(),
  name: z.string().min(3).max(100),
  description: z.string().min(10),
  category: z.string().default('General'),
  fee: z.number().min(0).default(0),
  capacity: z.number().nullable().optional(),
  isOpen: z.boolean().default(true),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const clubs = await prisma.club.findMany({
      orderBy: { createdAt: 'asc' },
      include: {
        heads: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
            phone: true,
            isActive: true,
          },
        },
        _count: {
          select: {
            registrations: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, clubs });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const body = await request.json();
    const validation = createClubSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.errors[0]?.message || 'Invalid club data' },
        { status: 400 }
      );
    }

    const { code, name, description, category, fee, capacity, isOpen } = validation.data;

    // Check duplicate code
    const existing = await prisma.club.findUnique({
      where: { code },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: `A club with code "${code}" already exists.` },
        { status: 409 }
      );
    }

    const club = await prisma.club.create({
      data: {
        code,
        name,
        description,
        category,
        fee,
        capacity: capacity ?? null,
        isOpen,
        isActive: true,
      },
    });

    await logAuditEvent({
      action: 'CLUB_CREATED',
      entityType: 'CLUB',
      entityId: club.id,
      session,
      details: { name: club.name, code: club.code },
      request,
    });

    return NextResponse.json({ success: true, club }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
