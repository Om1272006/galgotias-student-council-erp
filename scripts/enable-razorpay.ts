import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function enableRazorpay() {
  await prisma.systemSetting.upsert({
    where: { key: 'razorpay_enabled' },
    update: { value: 'true' },
    create: {
      key: 'razorpay_enabled',
      value: 'true',
      description: 'Razorpay Gateway Activation Status',
      isPublic: true,
    },
  });

  console.log('✓ SystemSetting "razorpay_enabled" set to true in database.');
  await prisma.$disconnect();
}

enableRazorpay();
