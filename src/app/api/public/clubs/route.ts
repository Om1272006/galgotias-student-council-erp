import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const clubs = await prisma.club.findMany({
      where: {
        isActive: true,
      },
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
          select: {
            registrations: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });

    const globalOpenSetting = await prisma.systemSetting.findUnique({
      where: { key: 'global_registration_open' },
    });
    const isGlobalOpen = globalOpenSetting?.value !== 'false';

    const regModeSetting = await prisma.systemSetting.findUnique({
      where: { key: 'registration_mode' },
    });
    const registrationMode = regModeSetting?.value || 'PAYMENT_DISABLED';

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
      globalRegistrationOpen: isGlobalOpen,
      registrationMode,
      clubs: formattedClubs,
    });
  } catch (error) {
    console.error('Error fetching public clubs:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load clubs list' },
      { status: 500 }
    );
  }
}
