import { prisma } from './db';

/**
 * Generates the next sequential unique Registration ID.
 * Format: GSC-2026-000001
 */
export async function generateRegistrationId(): Promise<string> {
  const setting = await prisma.systemSetting.findUnique({
    where: { key: 'reg_id_prefix' },
  });

  const prefix = setting?.value || 'GSC-2026-';

  // Count existing registrations to generate next sequential index
  const totalCount = await prisma.registration.count();
  const nextNumber = totalCount + 1;
  const padded = String(nextNumber).padStart(6, '0');

  let candidateId = `${prefix}${padded}`;

  // Double check uniqueness defensively
  let exists = await prisma.registration.findUnique({
    where: { registrationId: candidateId },
  });

  let counter = nextNumber;
  while (exists) {
    counter++;
    candidateId = `${prefix}${String(counter).padStart(6, '0')}`;
    exists = await prisma.registration.findUnique({
      where: { registrationId: candidateId },
    });
  }

  return candidateId;
}
