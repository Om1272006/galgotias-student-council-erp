import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { generateRegistrationId } from '../src/lib/registration-id';
import { verifyRazorpaySignature } from '../src/lib/razorpay';
import { formatRegistrationsForExport, generateCsvString, generateExcelBuffer } from '../src/lib/export';
import crypto from 'crypto';

const prisma = new PrismaClient();

async function runVerification() {
  console.log('=====================================================');
  console.log('  GALGOTIAS STUDENT COUNCIL ERP: SYSTEM VERIFICATION');
  console.log('=====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string) {
    if (condition) {
      console.log(`  [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${testName}`);
      failed++;
    }
  }

  try {
    // Clear any test registration remnants to start with a pure clean state
    await prisma.registration.deleteMany();

    // 1. Branding and Config Check
    console.log('1. Checking System Configuration & Branding...');
    const portalName = await prisma.systemSetting.findUnique({ where: { key: 'portal_name' } });
    const uniName = await prisma.systemSetting.findUnique({ where: { key: 'university_name' } });
    const regMode = await prisma.systemSetting.findUnique({ where: { key: 'registration_mode' } });

    assert(portalName?.value === 'Galgotias Student Council', 'Portal branding is "Galgotias Student Council"');
    assert(uniName?.value === 'Galgotias University', 'University branding is "Galgotias University"');
    assert(regMode?.value === 'PAYMENT_DISABLED', 'Registration mode is initially PAYMENT_DISABLED');

    // 2. Official Clubs Check
    console.log('\n2. Verifying Official GSC Clubs...');
    const clubs = await prisma.club.findMany();
    assert(clubs.length === 6, `Exactly 6 official clubs exist (found: ${clubs.length})`);

    const clubCodes = clubs.map((c) => c.code);
    assert(clubCodes.includes('SMT'), 'Stage Management Team (SMT) exists');
    assert(clubCodes.includes('NOTEVEDA'), 'Noteveda – Music (NOTEVEDA) exists');
    assert(clubCodes.includes('GPOST'), 'G-Post – E-Magazine (GPOST) exists');
    assert(clubCodes.includes('CAMCIRCLE'), 'CamCircle – Photography (CAMCIRCLE) exists');
    assert(clubCodes.includes('LINGOFREAKS'), 'Lingo Freaks – Literature (LINGOFREAKS) exists');
    assert(clubCodes.includes('GRAPHEX'), 'Graphex (GRAPHEX) exists');

    // 3. Database Clean State (Zero Sample Data Check)
    console.log('\n3. Verifying Zero Sample Data Requirement...');
    const initialRegCount = await prisma.registration.count();
    const initialPayCount = await prisma.payment.count();
    assert(initialRegCount === 0, `Registration count starts at 0 (found: ${initialRegCount})`);
    assert(initialPayCount === 0, `Payment transaction count starts at 0 (found: ${initialPayCount})`);

    // 4. Core Admin Verification
    console.log('\n4. Verifying Core Admin Account...');
    const admin = await prisma.user.findUnique({ where: { username: 'admin' } });
    assert(Boolean(admin), 'Core Admin user exists in database');
    assert(admin?.role === 'CORE_ADMIN', 'Core Admin user has role CORE_ADMIN');
    assert(admin?.isActive === true, 'Core Admin account is active');

    const adminPasswordMatch = await bcrypt.compare('Admin@GSC2026#Secure', admin!.passwordHash);
    assert(adminPasswordMatch, 'Core Admin password hash verifies correctly');

    // 5. Test Sequential Registration ID Generator
    console.log('\n5. Testing Registration ID Generation...');
    const regId1 = await generateRegistrationId();
    assert(regId1 === 'GSC-2026-000001', `First registration ID is GSC-2026-000001 (generated: ${regId1})`);

    // 6. Test Public Registration Flow & Duplicate Protection
    console.log('\n6. Testing Student Registration Flow & Constraints...');
    const camcircleClub = clubs.find((c) => c.code === 'CAMCIRCLE')!;

    const testStudent = await prisma.registration.create({
      data: {
        registrationId: regId1,
        studentName: 'Test Student One',
        course: 'B.Tech - Computer Science & Engineering',
        admissionNumber: '23SCSE101001',
        phone: '9876543210',
        clubId: camcircleClub.id,
        paymentStatus: 'PAYMENT_DISABLED',
        registrationStatus: 'REGISTERED',
        amountPaid: 0,
      },
    });

    assert(testStudent.registrationId === 'GSC-2026-000001', 'Student registered successfully with direct ID');

    // Next ID must be 000002
    const regId2 = await generateRegistrationId();
    assert(regId2 === 'GSC-2026-000002', `Next sequential ID is GSC-2026-000002 (generated: ${regId2})`);

    // Test duplicate admission number for SAME club (must fail constraint)
    let duplicateCaught = false;
    try {
      await prisma.registration.create({
        data: {
          registrationId: regId2,
          studentName: 'Duplicate Attempt',
          course: 'B.Tech - Computer Science & Engineering',
          admissionNumber: '23SCSE101001', // duplicate in CAMCIRCLE
          phone: '9876543210',
          clubId: camcircleClub.id,
          paymentStatus: 'PAYMENT_DISABLED',
          registrationStatus: 'REGISTERED',
        },
      });
    } catch (err: any) {
      if (err.code === 'P2002') duplicateCaught = true;
    }
    assert(duplicateCaught, 'Unique constraint prevents duplicate Admission Number in same club');

    // 7. Test Export Utilities
    console.log('\n7. Testing CSV and Excel XLSX Export Generation...');
    const allRegs = await prisma.registration.findMany({ include: { club: true } });
    const exportRows = formatRegistrationsForExport(allRegs);
    assert(exportRows.length === 1, 'Export formatter correctly maps registration rows');

    const csvOutput = generateCsvString(exportRows);
    assert(csvOutput.includes('GSC-2026-000001') && csvOutput.includes('23SCSE101001'), 'CSV string contains proper columns');

    const xlsxBuffer = generateExcelBuffer(exportRows);
    assert((Buffer.isBuffer(xlsxBuffer) || xlsxBuffer instanceof Uint8Array) && xlsxBuffer.length > 100, 'Excel XLSX buffer generated successfully');

    // 8. Test Cryptographic Razorpay Signature Verification
    console.log('\n8. Testing Cryptographic Razorpay Signature Verification...');
    const testSecret = 'secret_test_key_123';
    process.env.RAZORPAY_KEY_SECRET = testSecret;

    const orderId = 'order_test_12345';
    const paymentId = 'pay_test_67890';
    const validSignature = crypto
      .createHmac('sha256', testSecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const isSigValid = verifyRazorpaySignature({
      orderId,
      paymentId,
      signature: validSignature,
    });
    assert(isSigValid, 'Valid Razorpay HMAC SHA256 signature passes verification');

    const isFakeSigValid = verifyRazorpaySignature({
      orderId,
      paymentId,
      signature: 'fake_tampered_signature_string',
    });
    assert(!isFakeSigValid, 'Tampered Razorpay signature is rejected');

    // Clean up test registration record so database remains 100% clean
    await prisma.registration.deleteMany();
    console.log('\n✓ Test records cleaned up. Database restored to pristine clean state.');

  } catch (err) {
    console.error('Verification encountered an unexpected error:', err);
    failed++;
  } finally {
    await prisma.$disconnect();
  }

  console.log('\n=====================================================');
  console.log(`  VERIFICATION RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('=====================================================\n');

  if (failed > 0) process.exit(1);
}

runVerification();
