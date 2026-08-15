import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('query')?.trim();

    if (!query) {
      return NextResponse.json(
        { success: false, error: 'Please enter a Registration ID or Admission Number' },
        { status: 400 }
      );
    }

    const formattedQuery = query.toUpperCase();

    // Check by registrationId first
    let registrations = await prisma.registration.findMany({
      where: {
        OR: [
          { registrationId: formattedQuery },
          { admissionNumber: formattedQuery },
        ],
      },
      include: {
        club: {
          select: {
            name: true,
            code: true,
            category: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (registrations.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: `No registration found matching "${query}". Please verify the Registration ID or Admission Number.`,
        },
        { status: 404 }
      );
    }

    const sanitizedResults = registrations.map((reg) => ({
      registrationId: reg.registrationId,
      studentName: reg.studentName,
      admissionNumber: reg.admissionNumber,
      course: reg.course,
      clubName: reg.club.name,
      clubCode: reg.club.code,
      clubCategory: reg.club.category,
      paymentStatus: reg.paymentStatus,
      registrationStatus: reg.registrationStatus,
      amountPaid: reg.amountPaid,
      paymentId: reg.paymentId,
      registrationDate: reg.createdAt,
    }));

    return NextResponse.json({
      success: true,
      count: sanitizedResults.length,
      registrations: sanitizedResults,
    });
  } catch (error) {
    console.error('Status lookup error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to look up registration status' },
      { status: 500 }
    );
  }
}
