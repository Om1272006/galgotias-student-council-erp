import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { requireCoreAdmin, handleApiError } from '@/lib/rbac';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    // 1. Club breakdown
    const clubs = await prisma.club.findMany({
      select: {
        id: true,
        code: true,
        name: true,
        category: true,
        capacity: true,
        _count: {
          select: { registrations: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    const clubAnalytics = clubs.map((c) => ({
      name: c.name,
      code: c.code,
      category: c.category,
      count: c._count.registrations,
      capacity: c.capacity,
      occupancy: c.capacity ? Math.round((c._count.registrations / c.capacity) * 100) : null,
    }));

    // 2. Course distribution
    const registrations = await prisma.registration.findMany({
      select: { course: true },
    });

    const courseMap: Record<string, number> = {};
    for (const r of registrations) {
      courseMap[r.course] = (courseMap[r.course] || 0) + 1;
    }

    const courseAnalytics = Object.entries(courseMap)
      .map(([course, count]) => ({ course, count }))
      .sort((a, b) => b.count - a.count);

    // 3. Monthly velocity (last 6 months)
    const monthlyAnalytics: { month: string; count: number }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999);

      const count = await prisma.registration.count({
        where: {
          createdAt: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
      });

      const label = startOfMonth.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
      monthlyAnalytics.push({ month: label, count });
    }

    // 4. Payment Breakdown
    const paymentBreakdown = [
      { status: 'PAYMENT_DISABLED', label: 'Payment Disabled / Direct', count: await prisma.registration.count({ where: { paymentStatus: 'PAYMENT_DISABLED' } }) },
      { status: 'PAYMENT_SUCCESS', label: 'Payment Success', count: await prisma.registration.count({ where: { paymentStatus: 'PAYMENT_SUCCESS' } }) },
      { status: 'PAYMENT_PENDING', label: 'Payment Pending', count: await prisma.registration.count({ where: { paymentStatus: 'PAYMENT_PENDING' } }) },
      { status: 'PAYMENT_FAILED', label: 'Payment Failed', count: await prisma.registration.count({ where: { paymentStatus: 'PAYMENT_FAILED' } }) },
    ];

    return NextResponse.json({
      success: true,
      clubAnalytics,
      courseAnalytics,
      monthlyAnalytics,
      paymentBreakdown,
      totalRegistrations: registrations.length,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
