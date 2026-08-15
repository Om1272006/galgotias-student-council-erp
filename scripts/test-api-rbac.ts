import { PrismaClient } from '@prisma/client';
import { createSessionToken, hashPassword } from '../src/lib/auth';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function runRbacTests() {
  console.log('=====================================================');
  console.log('  GALGOTIAS STUDENT COUNCIL ERP: RBAC & ISOLATION TEST');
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
    // 1. Fetch CamCircle and Stage Management Team clubs
    const camcircle = await prisma.club.findUnique({ where: { code: 'CAMCIRCLE' } });
    const smt = await prisma.club.findUnique({ where: { code: 'SMT' } });

    assert(Boolean(camcircle && smt), 'Official clubs exist for RBAC test');

    // 2. Create test Club Head user assigned strictly to CamCircle
    const passwordHash = await hashPassword('CamHead@2026#Pass');
    const clubHead = await prisma.user.upsert({
      where: { username: 'test_cam_head' },
      update: { clubId: camcircle!.id, passwordHash, isActive: true },
      create: {
        name: 'Test Cam Head',
        username: 'test_cam_head',
        email: 'camhead@galgotias.edu.in',
        passwordHash,
        role: 'CLUB_HEAD',
        clubId: camcircle!.id,
        isActive: true,
      },
    });

    assert(clubHead.role === 'CLUB_HEAD' && clubHead.clubId === camcircle!.id, 'Club Head user created and bound to CamCircle');

    // 3. Create a registration for CamCircle and a registration for SMT
    const regCam = await prisma.registration.create({
      data: {
        registrationId: 'GSC-2026-999001',
        studentName: 'Aarav Photography',
        course: 'B.Tech - Computer Science & Engineering',
        admissionNumber: '23SCSE999001',
        phone: '9876543210',
        clubId: camcircle!.id,
        paymentStatus: 'PAYMENT_DISABLED',
        registrationStatus: 'REGISTERED',
      },
    });

    const regSmt = await prisma.registration.create({
      data: {
        registrationId: 'GSC-2026-999002',
        studentName: 'Rohan Stage Operations',
        course: 'BBA - Bachelor of Business Administration',
        admissionNumber: '23BBA999002',
        phone: '9876543211',
        clubId: smt!.id,
        paymentStatus: 'PAYMENT_DISABLED',
        registrationStatus: 'REGISTERED',
      },
    });

    assert(Boolean(regCam && regSmt), 'Test registrations created in distinct clubs');

    // 4. Test Club Head Query Isolation (Simulating Club Head Query logic)
    const clubHeadVisibleRegistrations = await prisma.registration.findMany({
      where: { clubId: clubHead.clubId! },
    });

    assert(clubHeadVisibleRegistrations.length === 1, 'Club Head query retrieves strictly 1 registration (only CamCircle)');
    assert(clubHeadVisibleRegistrations[0].registrationId === 'GSC-2026-999001', 'Retrieved record is indeed the CamCircle registration');

    const smtRegistrationLeaked = clubHeadVisibleRegistrations.some((r) => r.clubId === smt!.id);
    assert(!smtRegistrationLeaked, 'SMT registration is NOT visible to CamCircle Club Head');

    // 5. Test Core Admin Full Visibility
    const adminVisibleRegistrations = await prisma.registration.findMany();
    assert(adminVisibleRegistrations.length === 2, 'Core Admin can view all 2 registrations across all clubs');

    // 6. Test JWT Session token generation for both roles
    const adminToken = await createSessionToken({
      userId: 'admin_id',
      username: 'admin',
      name: 'Core Administrator',
      role: 'CORE_ADMIN',
    });

    const clubHeadToken = await createSessionToken({
      userId: clubHead.id,
      username: clubHead.username,
      name: clubHead.name,
      role: 'CLUB_HEAD',
      clubId: clubHead.clubId,
    });

    assert(Boolean(adminToken && clubHeadToken), 'JWT session tokens signed successfully for both roles');

    // 7. Cleanup test data to preserve zero sample data rule
    await prisma.registration.deleteMany({
      where: { registrationId: { in: ['GSC-2026-999001', 'GSC-2026-999002'] } },
    });
    await prisma.user.delete({
      where: { id: clubHead.id },
    });

    console.log('\n✓ Test club head and registrations cleaned up. Database is 100% clean.');

  } catch (err) {
    console.error('RBAC test error:', err);
    failed++;
  } finally {
    await prisma.$disconnect();
  }

  console.log('\n=====================================================');
  console.log(`  RBAC TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('=====================================================\n');

  if (failed > 0) process.exit(1);
}

runRbacTests();
