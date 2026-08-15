import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getRazorpayStatus } from '@/lib/razorpay';
import { logAuditEvent } from '@/lib/audit';

export async function POST(request: NextRequest) {
  try {
    const razorpayStatus = await getRazorpayStatus();

    if (!razorpayStatus.isEnabled) {
      return NextResponse.json(
        {
          success: false,
          error: 'Online payment is currently disabled by Galgotias Student Council administration.',
        },
        { status: 400 }
      );
    }

    const { registrationId } = await request.json();

    if (!registrationId) {
      return NextResponse.json({ success: false, error: 'Registration ID is required' }, { status: 400 });
    }

    const registration = await prisma.registration.findUnique({
      where: { registrationId },
      include: { club: true },
    });

    if (!registration) {
      return NextResponse.json({ success: false, error: 'Registration record not found' }, { status: 404 });
    }

    if (registration.paymentStatus === 'PAYMENT_SUCCESS') {
      return NextResponse.json(
        { success: false, error: 'Payment for this registration has already been completed.' },
        { status: 400 }
      );
    }

    const amountInRupees = registration.amountPaid > 0 ? registration.amountPaid : registration.club.fee || 100;
    const amountInPaise = Math.round(amountInRupees * 100);

    // Call Razorpay API to create official order
    const authHeader = Buffer.from(
      `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
    ).toString('base64');

    const razorpayResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${authHeader}`,
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: 'INR',
        receipt: registration.registrationId,
        notes: {
          studentName: registration.studentName,
          admissionNumber: registration.admissionNumber,
          clubName: registration.club.name,
        },
      }),
    });

    if (!razorpayResponse.ok) {
      const errorData = await razorpayResponse.json();
      console.error('Razorpay Order Creation Failed:', errorData);
      return NextResponse.json(
        { success: false, error: 'Failed to create payment order with payment gateway' },
        { status: 502 }
      );
    }

    const orderData = await razorpayResponse.json();

    // Create / Update pending Payment record
    await prisma.payment.upsert({
      where: { orderId: orderData.id },
      update: {
        amount: amountInRupees,
        status: 'PENDING',
      },
      create: {
        registrationId: registration.id,
        orderId: orderData.id,
        amount: amountInRupees,
        currency: 'INR',
        status: 'PENDING',
      },
    });

    await prisma.registration.update({
      where: { id: registration.id },
      data: { orderId: orderData.id },
    });

    await logAuditEvent({
      action: 'PAYMENT_ORDER_CREATED',
      entityType: 'PAYMENT',
      entityId: orderData.id,
      details: {
        registrationId: registration.registrationId,
        amount: amountInRupees,
      },
      request,
    });

    return NextResponse.json({
      success: true,
      orderId: orderData.id,
      amount: amountInPaise,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID,
      studentDetails: {
        name: registration.studentName,
        admissionNumber: registration.admissionNumber,
        course: registration.course,
        phone: registration.phone,
        clubName: registration.club.name,
      },
    });
  } catch (error) {
    console.error('Payment order creation error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred while initiating payment' },
      { status: 500 }
    );
  }
}
