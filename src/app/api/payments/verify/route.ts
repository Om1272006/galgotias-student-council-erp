import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyRazorpaySignature } from '@/lib/razorpay';
import { logAuditEvent } from '@/lib/audit';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { success: false, error: 'Missing required payment verification parameters' },
        { status: 400 }
      );
    }

    // Verify cryptographic signature
    const isValid = verifyRazorpaySignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!isValid) {
      // Record failed verification
      await prisma.payment.updateMany({
        where: { orderId: razorpay_order_id },
        data: {
          status: 'FAILED',
          errorReason: 'Signature verification mismatch',
        },
      });

      await logAuditEvent({
        action: 'PAYMENT_SIGNATURE_FAILED',
        entityType: 'PAYMENT',
        entityId: razorpay_payment_id,
        details: { orderId: razorpay_order_id },
        request,
      });

      return NextResponse.json(
        { success: false, error: 'Payment signature verification failed. Untrusted payment.' },
        { status: 400 }
      );
    }

    // Update payment & registration atomically
    const payment = await prisma.payment.findUnique({
      where: { orderId: razorpay_order_id },
      include: { registration: { include: { club: true } } },
    });

    if (!payment) {
      return NextResponse.json({ success: false, error: 'Order record not found' }, { status: 404 });
    }

    await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: {
          paymentId: razorpay_payment_id,
          signature: razorpay_signature,
          status: 'SUCCESS',
        },
      }),
      prisma.registration.update({
        where: { id: payment.registrationId },
        data: {
          paymentStatus: 'PAYMENT_SUCCESS',
          registrationStatus: 'REGISTERED',
          paymentId: razorpay_payment_id,
          amountPaid: payment.amount,
        },
      }),
    ]);

    await logAuditEvent({
      action: 'PAYMENT_VERIFIED_SUCCESS',
      entityType: 'PAYMENT',
      entityId: razorpay_payment_id,
      details: {
        registrationId: payment.registration.registrationId,
        amount: payment.amount,
        orderId: razorpay_order_id,
      },
      request,
    });

    return NextResponse.json({
      success: true,
      message: 'Payment verified successfully',
      registration: {
        registrationId: payment.registration.registrationId,
        studentName: payment.registration.studentName,
        admissionNumber: payment.registration.admissionNumber,
        course: payment.registration.course,
        clubName: payment.registration.club.name,
        paymentId: razorpay_payment_id,
        amountPaid: payment.amount,
        registrationDate: payment.registration.createdAt,
      },
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal error during payment verification' },
      { status: 500 }
    );
  }
}
