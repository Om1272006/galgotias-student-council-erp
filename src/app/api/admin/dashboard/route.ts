import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { requireCoreAdmin, handleApiError } from '@/lib/rbac';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const now = new Date();

    // Start of today (IST / Local)
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Start of this week (Monday)
    const dayOfWeek = now.getDay() === 0 ? 6 : now.getDay() - 1;
    const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);

    // Start of this month
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // 1. Live Database KPI Metrics
    const [
      totalRegistrations,
      todayRegistrations,
      weekRegistrations,
      monthRegistrations,
      activeClubsCount,
      activeClubHeadsCount,
      paymentSuccessCount,
      paymentPendingCount,
      paymentFailedCount,
      collectionAggregate,
      recentRegistrations,
      recentAuditLogs,
    ] = await Promise.all([
      prisma.registration.count(),
      prisma.registration.count({ where: { createdAt: { gte: startOfToday } } }),
      prisma.registration.count({ where: { createdAt: { gte: startOfWeek } } }),
      prisma.registration.count({ where: { createdAt: { gte: startOfMonth } } }),
      prisma.club.count({ where: { isActive: true } }),
      prisma.user.count({ where: { role: 'CLUB_HEAD', isActive: true } }),
      prisma.registration.count({ where: { paymentStatus: 'PAYMENT_SUCCESS' } }),
      prisma.registration.count({ where: { paymentStatus: 'PAYMENT_PENDING' } }),
      prisma.registration.count({ where: { paymentStatus: 'PAYMENT_FAILED' } }),
      prisma.registration.aggregate({
        where: { paymentStatus: 'PAYMENT_SUCCESS' },
        _sum: { amountPaid: true },
      }),
      prisma.registration.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: { club: { select: { name: true, code: true } } },
      }),
      prisma.auditLog.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    // 2. Club-wise distribution
    const clubsWithCounts = await prisma.club.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        code: true,
        capacity: true,
        _count: {
          select: { registrations: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    const clubDistribution = clubsWithCounts.map((c) => ({
      name: c.name,
      code: c.code,
      count: c._count.registrations,
      capacity: c.capacity,
    }));

    // 3. Course-wise distribution
    const registrations = await prisma.registration.findMany({
      select: { course: true },
    });

    const courseMap: Record<string, number> = {};
    for (const r of registrations) {
      // Shorten course name if needed for chart
      const courseKey = r.course.split(' - ')[0] || r.course;
      courseMap[courseKey] = (courseMap[courseKey] || 0) + 1;
    }

    const courseDistribution = Object.entries(courseMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // 4. Daily registrations velocity (last 7 days)
    const dailyRegistrations: { date: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const nextD = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i + 1);
      const count = await prisma.registration.count({
        where: {
          createdAt: {
            gte: d,
            lt: nextD,
          },
        },
      });
      const label = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
      dailyRegistrations.push({ date: label, count });
    }

    return NextResponse.json({
      success: true,
      kpis: {
        totalRegistrations,
        todayRegistrations,
        weekRegistrations,
        monthRegistrations,
        activeClubs: activeClubsCount,
        activeClubHeads: activeClubHeadsCount,
        paymentSuccess: paymentSuccessCount,
        paymentPending: paymentPendingCount,
        paymentFailed: paymentFailedCount,
        totalCollection: collectionAggregate._sum.amountPaid || 0,
      },
      charts: {
        clubDistribution,
        courseDistribution,
        dailyRegistrations,
        paymentStatus: [
          { name: 'Direct / Disabled', count: await prisma.registration.count({ where: { paymentStatus: 'PAYMENT_DISABLED' } }) },
          { name: 'Paid Success', count: paymentSuccessCount },
          { name: 'Pending', count: paymentPendingCount },
          { name: 'Failed', count: paymentFailedCount },
        ],
      },
      recentRegistrations,
      recentAuditLogs,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
