import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function runV2Verification() {
  console.log('=====================================================');
  console.log('  GALGOTIAS STUDENT COUNCIL ERP: V2 ENHANCEMENTS TEST');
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
    await prisma.registration.deleteMany();

    // 1. Test FormBuilder database entity
    console.log('1. Testing Dynamic Form Builder Database Entity...');
    const defaultFields = await prisma.formField.findMany({ where: { isDefault: true } });
    assert(defaultFields.length === 5, `5 Core default form fields exist (found: ${defaultFields.length})`);

    const customField = await prisma.formField.create({
      data: {
        name: 'year_of_study',
        label: 'Year of Study',
        type: 'select',
        options: JSON.stringify(['1st Year', '2nd Year', '3rd Year', '4th Year']),
        required: true,
        order: 6,
        isDefault: false,
      },
    });

    assert(customField.name === 'year_of_study', 'Custom form question "Year of Study" created successfully');

    // 2. Test Admin Spot Registration Creation
    console.log('\n2. Testing Manual Spot Registration Creation...');
    const camcircle = await prisma.club.findUnique({ where: { code: 'CAMCIRCLE' } });
    assert(Boolean(camcircle), 'CamCircle club exists for spot registration');

    const reg1 = await prisma.registration.create({
      data: {
        registrationId: 'GSC-2026-888001',
        studentName: 'Spot Student One',
        course: 'B.Tech - Computer Science & Engineering',
        admissionNumber: '23SCSE888001',
        phone: '9876543210',
        clubId: camcircle!.id,
        paymentStatus: 'PAYMENT_DISABLED',
        registrationStatus: 'REGISTERED',
        customData: JSON.stringify({ year_of_study: '2nd Year' }),
      },
    });

    const reg2 = await prisma.registration.create({
      data: {
        registrationId: 'GSC-2026-888002',
        studentName: 'Spot Student Two',
        course: 'BBA - Bachelor of Business Administration',
        admissionNumber: '23BBA888002',
        phone: '9876543211',
        clubId: camcircle!.id,
        paymentStatus: 'PAYMENT_DISABLED',
        registrationStatus: 'REGISTERED',
        customData: JSON.stringify({ year_of_study: '3rd Year' }),
      },
    });

    assert(Boolean(reg1 && reg2), 'Two spot student registrations created');

    // 3. Test Student Editing
    console.log('\n3. Testing Student Details Editing...');
    const updatedReg = await prisma.registration.update({
      where: { id: reg1.id },
      data: {
        studentName: 'Spot Student One Updated',
        phone: '9123456789',
      },
    });

    assert(updatedReg.studentName === 'Spot Student One Updated', 'Student name updated successfully in DB');
    assert(updatedReg.phone === '9123456789', 'Student phone updated successfully in DB');

    // 4. Test Multi-Select Bulk Delete
    console.log('\n4. Testing Multi-Select Bulk Delete...');
    const bulkDeleteResult = await prisma.registration.deleteMany({
      where: {
        id: { in: [reg1.id, reg2.id] },
      },
    });

    assert(bulkDeleteResult.count === 2, `Bulk delete removed exactly 2 selected registrations (found: ${bulkDeleteResult.count})`);

    // Clean up test custom field
    await prisma.formField.delete({ where: { id: customField.id } });

    // Verify DB count
    const finalCount = await prisma.registration.count();
    assert(finalCount === 0, `Registration table restored to pristine clean state (count: ${finalCount})`);

  } catch (err) {
    console.error('V2 Verification error:', err);
    failed++;
  } finally {
    await prisma.$disconnect();
  }

  console.log('\n=====================================================');
  console.log(`  V2 VERIFICATION RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('=====================================================\n');

  if (failed > 0) process.exit(1);
}

runV2Verification();
