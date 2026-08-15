import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { requireStaffOrAdmin, enforceClubAccess, handleApiError } from '@/lib/rbac';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireStaffOrAdmin(session);

    if (!session || !session.clubId) {
      return NextResponse.json(
        { success: false, error: 'You are not assigned to any specific club.' },
        { status: 403 }
      );
    }

    const clubId = session.clubId;
    enforceClubAccess(session, clubId);

    // Retrieve Club Information
    const club = await prisma.club.findUnique({
      where: { id: clubId },
    });

    if (!club) {
      return NextResponse.json({ success: false, error: 'Assigned club not found.' }, { status: 404 });
    }

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Live club metrics
    const [totalRegistrations, todayRegistrations, monthRegistrations, recentRegistrations] =
      await Promise.all([
        prisma.registration.count({ where: { clubId } }),
        prisma.registration.count({ where: { clubId, createdAt: { gte: startOfToday } } }),
        prisma.registration.count({ where: { clubId, createdAt: { gte: startOfMonth } } }),
        prisma.registration.findMany({
          where: { clubId },
          take: 6,
          orderBy: { createdAt: 'desc' },
        }),
      ]);

    // Course distribution for this club
    const clubRegs = await prisma.registration.findMany({
      where: { clubId },
      select: { course: true },
    });

    const courseMap: Record<string, number> = {};
    for (const r of clubRegs) {
      const short = r.course.split(' - ')[0] || r.course;
      courseMap[short] = (courseMap[short] || 0) + 1;
    }

    const courseDistribution = Object.entries(courseMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    // Daily registrations for this club (last 7 days)
    const dailyRegistrations: { date: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const nextD = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i + 1);
      const count = await prisma.registration.count({
        where: {
          clubId,
          createdAt: {
            gte: d,
            lt: nextD,
          },
        },
      });
      const label = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });
      dailyRegistrations.push({ date: label, count });
    }

    return NextResponse.json({
      success: true,
      club: {
        id: club.id,
        code: club.code,
        name: club.name,
        description: club.description,
        category: club.category,
        capacity: club.capacity,
        isOpen: club.isOpen,
        fee: club.fee,
      },
      kpis: {
        totalRegistrations,
        todayRegistrations,
        monthRegistrations,
        capacity: club.capacity,
        occupancyPercent: club.capacity ? Math.round((totalRegistrations / club.capacity) * 100) : null,
      },
      charts: {
        courseDistribution,
        dailyRegistrations,
      },
      recentRegistrations,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
