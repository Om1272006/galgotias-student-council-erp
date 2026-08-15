import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { requireCoreAdmin, handleApiError } from '@/lib/rbac';
import { getRazorpayStatus } from '@/lib/razorpay';
import { logAuditEvent } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(10, parseInt(searchParams.get('limit') || '25', 10)));
    const status = searchParams.get('status')?.trim();

    const razorpayStatus = await getRazorpayStatus();

    const regMode = await prisma.systemSetting.findUnique({
      where: { key: 'registration_mode' },
    });

    const feeSetting = await prisma.systemSetting.findUnique({
      where: { key: 'registration_fee' },
    });

    const where: any = {};
    if (status && status !== 'ALL') {
      where.status = status;
    }

    const [totalPayments, payments, webhookEvents, totalCollection] = await Promise.all([
      prisma.payment.count({ where }),
      prisma.payment.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          registration: {
            select: {
              registrationId: true,
              studentName: true,
              admissionNumber: true,
              course: true,
              club: { select: { name: true } },
            },
          },
        },
      }),
      prisma.paymentEvent.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.payment.aggregate({
        where: { status: 'SUCCESS' },
        _sum: { amount: true },
      }),
    ]);

    return NextResponse.json({
      success: true,
      config: {
        registrationMode: regMode?.value || 'PAYMENT_DISABLED',
        defaultFee: Number(feeSetting?.value || 0),
        razorpay: {
          isActive: razorpayStatus.isEnabled,
          isConfigured: razorpayStatus.isConfigured,
          keyIdConfigured: razorpayStatus.keyIdPresent,
          secretConfigured: razorpayStatus.secretPresent,
          webhookSecretConfigured: razorpayStatus.webhookSecretPresent,
          statusText: razorpayStatus.isEnabled
            ? 'ACTIVE & PROCESSING'
            : razorpayStatus.isConfigured
            ? 'CONFIGURED (CURRENTLY DISABLED BY ADMIN)'
            : 'DISABLED (CREDENTIALS NOT CONFIGURED)',
        },
      },
      stats: {
        totalPayments,
        totalCollection: totalCollection._sum.amount || 0,
        successCount: await prisma.payment.count({ where: { status: 'SUCCESS' } }),
        pendingCount: await prisma.payment.count({ where: { status: 'PENDING' } }),
        failedCount: await prisma.payment.count({ where: { status: 'FAILED' } }),
      },
      payments,
      webhookEvents,
      pagination: {
        total: totalPayments,
        page,
        limit,
        totalPages: Math.ceil(totalPayments / limit) || 1,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const body = await request.json();
    const { registrationMode, defaultFee, razorpayEnabled } = body;

    if (registrationMode) {
      if (!['PAYMENT_DISABLED', 'PAYMENT_REQUIRED'].includes(registrationMode)) {
        return NextResponse.json({ success: false, error: 'Invalid registration mode' }, { status: 400 });
      }
      await prisma.systemSetting.upsert({
        where: { key: 'registration_mode' },
        update: { value: registrationMode },
        create: {
          key: 'registration_mode',
          value: registrationMode,
          description: 'Registration Mode',
          isPublic: true,
        },
      });
    }

    if (defaultFee !== undefined) {
      await prisma.systemSetting.upsert({
        where: { key: 'registration_fee' },
        update: { value: String(Math.max(0, Number(defaultFee))) },
        create: {
          key: 'registration_fee',
          value: String(Math.max(0, Number(defaultFee))),
          description: 'Default Registration Fee',
          isPublic: true,
        },
      });
    }

    if (razorpayEnabled !== undefined) {
      await prisma.systemSetting.upsert({
        where: { key: 'razorpay_enabled' },
        update: { value: String(Boolean(razorpayEnabled)) },
        create: {
          key: 'razorpay_enabled',
          value: String(Boolean(razorpayEnabled)),
          description: 'Razorpay Gateway Activation Status',
          isPublic: true,
        },
      });
    }

    await logAuditEvent({
      action: 'PAYMENT_SETTINGS_UPDATED',
      entityType: 'SETTINGS',
      entityId: 'PAYMENT',
      session,
      details: body,
      request,
    });

    return NextResponse.json({ success: true, message: 'Payment settings updated successfully' });
  } catch (error) {
    return handleApiError(error);
  }
}
