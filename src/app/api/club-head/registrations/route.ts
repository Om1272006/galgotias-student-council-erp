import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { requireStaffOrAdmin, enforceClubAccess, handleApiError } from '@/lib/rbac';
import { Prisma } from '@prisma/client';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireStaffOrAdmin(session);

    if (!session || !session.clubId) {
      return NextResponse.json(
        { success: false, error: 'You are not assigned to any club.' },
        { status: 403 }
      );
    }

    const clubId = session.clubId;
    enforceClubAccess(session, clubId);

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(10, parseInt(searchParams.get('limit') || '25', 10)));
    const search = searchParams.get('search')?.trim();
    const course = searchParams.get('course')?.trim();
    const paymentStatus = searchParams.get('paymentStatus')?.trim();
    const registrationStatus = searchParams.get('registrationStatus')?.trim();

    // STRICT ISOLATION: clubId is hard-coded to session's clubId
    const where: Prisma.RegistrationWhereInput = {
      clubId,
    };

    if (search) {
      where.OR = [
        { studentName: { contains: search } },
        { admissionNumber: { contains: search } },
        { registrationId: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    if (course && course !== 'ALL') {
      where.course = { contains: course };
    }

    if (paymentStatus && paymentStatus !== 'ALL') {
      where.paymentStatus = paymentStatus;
    }

    if (registrationStatus && registrationStatus !== 'ALL') {
      where.registrationStatus = registrationStatus;
    }

    const [total, registrations] = await Promise.all([
      prisma.registration.count({ where }),
      prisma.registration.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return NextResponse.json({
      success: true,
      registrations,
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
