import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { requireCoreAdmin, handleApiError } from '@/lib/rbac';
import { Prisma } from '@prisma/client';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(10, parseInt(searchParams.get('limit') || '25', 10)));
    const search = searchParams.get('search')?.trim();
    const clubId = searchParams.get('clubId')?.trim();
    const course = searchParams.get('course')?.trim();
    const paymentStatus = searchParams.get('paymentStatus')?.trim();
    const registrationStatus = searchParams.get('registrationStatus')?.trim();
    const startDate = searchParams.get('startDate')?.trim();
    const endDate = searchParams.get('endDate')?.trim();

    const where: Prisma.RegistrationWhereInput = {};

    // Search filter across multiple fields
    if (search) {
      where.OR = [
        { studentName: { contains: search } },
        { admissionNumber: { contains: search } },
        { registrationId: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    // Specific filters
    if (clubId && clubId !== 'ALL') {
      where.clubId = clubId;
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

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    const [total, registrations] = await Promise.all([
      prisma.registration.count({ where }),
      prisma.registration.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          club: {
            select: {
              id: true,
              name: true,
              code: true,
              category: true,
            },
          },
        },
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
