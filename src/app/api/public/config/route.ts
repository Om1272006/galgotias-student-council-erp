import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { GALGOTIAS_COURSES } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [settings, formFields, clubs] = await Promise.all([
      prisma.systemSetting.findMany({
        where: { isPublic: true },
      }),
      prisma.formField.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' },
      }),
      prisma.club.findMany({
        where: { isActive: true },
        select: {
          id: true,
          code: true,
          name: true,
          description: true,
          category: true,
          fee: true,
          capacity: true,
          isOpen: true,
          _count: {
            select: { registrations: true },
          },
        },
        orderBy: { name: 'asc' },
      }),
    ]);

    const settingsMap: Record<string, string> = {};
    for (const s of settings) {
      settingsMap[s.key] = s.value;
    }

    const isGlobalOpen = settingsMap.global_registration_open !== 'false';

    const formattedClubs = clubs.map((club) => {
      const registeredCount = club._count.registrations;
      const isFull = club.capacity !== null && registeredCount >= club.capacity;
      const isRegistrationAvailable = isGlobalOpen && club.isOpen && !isFull;

      return {
        id: club.id,
        code: club.code,
        name: club.name,
        description: club.description,
        category: club.category,
        fee: club.fee,
        capacity: club.capacity,
        registeredCount,
        isOpen: club.isOpen,
        isFull,
        isRegistrationAvailable,
      };
    });

    return NextResponse.json({
      success: true,
      settings: settingsMap,
      formFields,
      courses: GALGOTIAS_COURSES,
      clubs: formattedClubs,
    }, {
      headers: {
        'Cache-Control': 'public, s-maxage=5, stale-while-revalidate=15',
      },
    });
  } catch (error) {
    console.error('Error loading public config:', error);
    return NextResponse.json({ success: false, error: 'Failed to load portal configuration' }, { status: 500 });
  }
}
