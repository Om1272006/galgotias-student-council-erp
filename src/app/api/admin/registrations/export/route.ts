import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { requireCoreAdmin, handleApiError } from '@/lib/rbac';
import { formatRegistrationsForExport, generateCsvString, generateExcelBuffer } from '@/lib/export';
import { logAuditEvent } from '@/lib/audit';
import { Prisma } from '@prisma/client';

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const body = await request.json().catch(() => ({}));
    const { format = 'csv', search, clubId, course, paymentStatus, registrationStatus, startDate, endDate } = body;

    const where: Prisma.RegistrationWhereInput = {};

    if (search) {
      where.OR = [
        { studentName: { contains: search } },
        { admissionNumber: { contains: search } },
        { registrationId: { contains: search } },
        { phone: { contains: search } },
      ];
    }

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
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    const registrations = await prisma.registration.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        club: {
          select: { name: true, code: true },
        },
      },
    });

    const exportRows = formatRegistrationsForExport(registrations);

    await logAuditEvent({
      action: 'EXPORT_REGISTRATIONS',
      entityType: 'REGISTRATION',
      entityId: 'BATCH',
      session,
      details: { format, recordCount: exportRows.length, filters: body },
      request,
    });

    const timestamp = new Date().toISOString().slice(0, 10);

    if (format === 'xlsx') {
      const buffer = generateExcelBuffer(exportRows, 'GSC_Registrations');
      return new Response(buffer as any, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="GSC_Registrations_${timestamp}.xlsx"`,
        },
      });
    }

    // Default CSV
    const csvData = generateCsvString(exportRows);
    return new NextResponse(csvData, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="GSC_Registrations_${timestamp}.csv"`,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
