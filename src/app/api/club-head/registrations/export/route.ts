import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { requireStaffOrAdmin, enforceClubAccess, handleApiError } from '@/lib/rbac';
import { formatRegistrationsForExport, generateCsvString, generateExcelBuffer } from '@/lib/export';
import { logAuditEvent } from '@/lib/audit';
import { Prisma } from '@prisma/client';

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireStaffOrAdmin(session);

    if (!session || !session.clubId) {
      return NextResponse.json({ success: false, error: 'Unauthorized club access' }, { status: 403 });
    }

    const clubId = session.clubId;
    enforceClubAccess(session, clubId);

    const club = await prisma.club.findUnique({ where: { id: clubId } });
    if (!club) {
      return NextResponse.json({ success: false, error: 'Club not found' }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const { format = 'csv', search, course, paymentStatus, registrationStatus } = body;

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
    if (course && course !== 'ALL') where.course = { contains: course };
    if (paymentStatus && paymentStatus !== 'ALL') where.paymentStatus = paymentStatus;
    if (registrationStatus && registrationStatus !== 'ALL') where.registrationStatus = registrationStatus;

    const registrations = await prisma.registration.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        club: { select: { name: true, code: true } },
      },
    });

    const exportRows = formatRegistrationsForExport(registrations);

    await logAuditEvent({
      action: 'CLUB_HEAD_EXPORT_REGISTRATIONS',
      entityType: 'REGISTRATION',
      entityId: clubId,
      session,
      details: { club: club.name, format, recordCount: exportRows.length },
      request,
    });

    const timestamp = new Date().toISOString().slice(0, 10);
    const sanitizedClubName = club.code || 'Club';

    if (format === 'xlsx') {
      const buffer = generateExcelBuffer(exportRows, `${sanitizedClubName}_Students`);
      return new Response(buffer as any, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="GSC_${sanitizedClubName}_Registrations_${timestamp}.xlsx"`,
        },
      });
    }

    // Default CSV
    const csvData = generateCsvString(exportRows);
    return new NextResponse(csvData, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="GSC_${sanitizedClubName}_Registrations_${timestamp}.csv"`,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
