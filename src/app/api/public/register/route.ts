import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { generateRegistrationId } from '@/lib/registration-id';
import { logAuditEvent } from '@/lib/audit';
import { getRazorpayStatus } from '@/lib/razorpay';
import { z } from 'zod';

const registerSchema = z.object({
  studentName: z.string().min(2, 'Full name must be at least 2 characters').max(100),
  course: z.string().min(2, 'Please select your course'),
  admissionNumber: z.string().min(3, 'Admission number is required').max(50),
  clubId: z.string().min(1, 'Please select a club'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 1. Validate input
    const validation = registerSchema.safeParse({
      studentName: body.studentName?.trim(),
      course: body.course?.trim(),
      admissionNumber: body.admissionNumber?.trim().toUpperCase(),
      clubId: body.clubId?.trim(),
      phone: body.phone?.trim(),
    });

    if (!validation.success) {
      const errorMsg = validation.error.errors[0]?.message || 'Invalid registration data';
      return NextResponse.json({ success: false, error: errorMsg }, { status: 400 });
    }

    const { studentName, course, admissionNumber, clubId, phone } = validation.data;

    // 2. Check Global Registration Open setting
    const globalOpenSetting = await prisma.systemSetting.findUnique({
      where: { key: 'global_registration_open' },
    });
    if (globalOpenSetting?.value === 'false') {
      return NextResponse.json(
        { success: false, error: 'Registration portal is currently closed by the administration.' },
        { status: 403 }
      );
    }

    // 3. Check Club Existence and Status
    const club = await prisma.club.findUnique({
      where: { id: clubId },
      include: {
        _count: {
          select: { registrations: true },
        },
      },
    });

    if (!club || !club.isActive) {
      return NextResponse.json(
        { success: false, error: 'The selected club is currently not available.' },
        { status: 404 }
      );
    }

    if (!club.isOpen) {
      return NextResponse.json(
        { success: false, error: `Registrations for ${club.name} are currently closed.` },
        { status: 400 }
      );
    }

    if (club.capacity !== null && club._count.registrations >= club.capacity) {
      return NextResponse.json(
        { success: false, error: `Registrations for ${club.name} have reached full capacity.` },
        { status: 400 }
      );
    }

    // 4. Duplicate Check (Admission Number + Club)
    const existingReg = await prisma.registration.findUnique({
      where: {
        unique_admission_per_club: {
          admissionNumber,
          clubId,
        },
      },
      include: { club: true },
    });

    if (existingReg) {
      return NextResponse.json(
        {
          success: false,
          error: `Admission number "${admissionNumber}" is already registered for "${club.name}" with Registration ID: ${existingReg.registrationId}. Please check your status.`,
        },
        { status: 409 }
      );
    }

    // 5. Check Registration & Payment Mode
    const regModeSetting = await prisma.systemSetting.findUnique({
      where: { key: 'registration_mode' },
    });
    const registrationMode = regModeSetting?.value || 'PAYMENT_DISABLED';
    const razorpayStatus = await getRazorpayStatus();

    const ipAddress =
      request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      request.headers.get('x-real-ip') ||
      '127.0.0.1';
    const userAgent = request.headers.get('user-agent') || 'Unknown Browser';

    // 6. Handle PAYMENT_DISABLED (Direct instant confirmation)
    if (registrationMode === 'PAYMENT_DISABLED' || !razorpayStatus.isEnabled) {
      const registrationId = await generateRegistrationId();

      const newRegistration = await prisma.registration.create({
        data: {
          registrationId,
          studentName,
          course,
          admissionNumber,
          phone,
          email: body.email ? String(body.email).trim().toLowerCase() : null,
          clubId,
          paymentStatus: 'PAYMENT_DISABLED',
          registrationStatus: 'REGISTERED',
          amountPaid: 0,
          customData: body.customData ? JSON.stringify(body.customData) : null,
          ipAddress,
          userAgent,
        },
        include: {
          club: {
            select: {
              id: true,
              name: true,
              code: true,
              category: true,
            },
          },
        },
      });

      await logAuditEvent({
        action: 'STUDENT_REGISTERED_DIRECT',
        entityType: 'REGISTRATION',
        entityId: newRegistration.registrationId,
        details: {
          admissionNumber,
          club: club.name,
          mode: 'PAYMENT_DISABLED',
        },
        request,
      });

      return NextResponse.json({
        success: true,
        mode: 'PAYMENT_DISABLED',
        registration: {
          id: newRegistration.id,
          registrationId: newRegistration.registrationId,
          studentName: newRegistration.studentName,
          course: newRegistration.course,
          admissionNumber: newRegistration.admissionNumber,
          clubName: newRegistration.club.name,
          clubCode: newRegistration.club.code,
          phone: newRegistration.phone,
          paymentStatus: newRegistration.paymentStatus,
          registrationStatus: newRegistration.registrationStatus,
          amountPaid: 0,
          createdAt: newRegistration.createdAt,
        },
      });
    }

    // 7. Handle PAYMENT_REQUIRED (Razorpay order preparation)
    const registrationFee = club.fee > 0 ? club.fee : 100; // Configured amount in INR
    const registrationId = await generateRegistrationId();

    const newRegistration = await prisma.registration.create({
      data: {
        registrationId,
        studentName,
        course,
        admissionNumber,
        phone,
        clubId,
        paymentStatus: 'PAYMENT_PENDING',
        registrationStatus: 'PAYMENT_PENDING',
        amountPaid: registrationFee,
        ipAddress,
        userAgent,
      },
      include: {
        club: true,
      },
    });

    return NextResponse.json({
      success: true,
      mode: 'PAYMENT_REQUIRED',
      registrationId: newRegistration.registrationId,
      amount: registrationFee,
      keyId: process.env.RAZORPAY_KEY_ID,
      studentDetails: {
        name: studentName,
        admissionNumber,
        course,
        clubName: club.name,
        phone,
      },
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    if (error.code === 'P2002') {
      return NextResponse.json(
        { success: false, error: 'A registration for this admission number and club already exists.' },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Registration failed. Please try again.' },
      { status: 500 }
    );
  }
}
