import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyWebhookSignature } from '@/lib/razorpay';
import { logAuditEvent } from '@/lib/audit';

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature');

    if (!signature) {
      return NextResponse.json({ success: false, error: 'Missing webhook signature' }, { status: 400 });
    }

    const isValid = verifyWebhookSignature({ rawBody, signature });
    if (!isValid) {
      await logAuditEvent({
        action: 'WEBHOOK_SIGNATURE_FAILED',
        entityType: 'PAYMENT_WEBHOOK',
        details: { signatureProvided: signature.slice(0, 10) + '...' },
        request,
      });
      return NextResponse.json({ success: false, error: 'Invalid webhook signature' }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const eventId = event.id || `evt_${Date.now()}`;
    const eventType = event.event;

    // Idempotency check: Don't re-process an already received event
    const existingEvent = await prisma.paymentEvent.findUnique({
      where: { eventId },
    });

    if (existingEvent) {
      return NextResponse.json({ success: true, message: 'Event already processed' });
    }

    // Save event record
    await prisma.paymentEvent.create({
      data: {
        eventId,
        eventType,
        payload: rawBody,
        verified: true,
        processedAt: new Date(),
      },
    });

    // Process event types
    if (eventType === 'payment.captured' || eventType === 'order.paid') {
      const paymentEntity = event.payload?.payment?.entity;
      const orderId = paymentEntity?.order_id || event.payload?.order?.entity?.id;
      const paymentId = paymentEntity?.id;
      const amountInRupees = paymentEntity?.amount ? paymentEntity.amount / 100 : 0;

      if (orderId) {
        const payment = await prisma.payment.findUnique({
          where: { orderId },
        });

        if (payment) {
          await prisma.$transaction([
            prisma.payment.update({
              where: { id: payment.id },
              data: {
                paymentId: paymentId || payment.paymentId,
                status: 'SUCCESS',
                method: paymentEntity?.method || 'online',
              },
            }),
            prisma.registration.update({
              where: { id: payment.registrationId },
              data: {
                paymentStatus: 'PAYMENT_SUCCESS',
                registrationStatus: 'REGISTERED',
                paymentId: paymentId || undefined,
                amountPaid: amountInRupees || payment.amount,
              },
            }),
          ]);

          await logAuditEvent({
            action: 'WEBHOOK_PAYMENT_SUCCESS',
            entityType: 'PAYMENT',
            entityId: paymentId,
            details: { orderId, eventType },
            request,
          });
        }
      }
    } else if (eventType === 'payment.failed') {
      const paymentEntity = event.payload?.payment?.entity;
      const orderId = paymentEntity?.order_id;
      const errorDescription = paymentEntity?.error_description || 'Payment transaction failed';

      if (orderId) {
        await prisma.payment.updateMany({
          where: { orderId },
          data: {
            status: 'FAILED',
            errorReason: errorDescription,
          },
        });

        await logAuditEvent({
          action: 'WEBHOOK_PAYMENT_FAILED',
          entityType: 'PAYMENT',
          entityId: orderId,
          details: { errorDescription },
          request,
        });
      }
    }

    return NextResponse.json({ success: true, received: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json({ success: false, error: 'Webhook processing error' }, { status: 500 });
  }
}
