import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Initializing Galgotias Student Council ERP Data ---');

  // 1. Initial System Configuration Settings
  const defaultSettings = [
    { key: 'portal_name', value: 'Galgotias Student Council', description: 'Official Portal Branding', isPublic: true },
    { key: 'short_name', value: 'GSC', description: 'Short Acronym', isPublic: true },
    { key: 'university_name', value: 'Galgotias University', description: 'Institutional Parent Entity', isPublic: true },
    { key: 'registration_mode', value: 'PAYMENT_DISABLED', description: 'Registration Mode: PAYMENT_DISABLED or PAYMENT_REQUIRED', isPublic: true },
    { key: 'global_registration_open', value: 'true', description: 'Global master switch for public registrations', isPublic: true },
    { key: 'registration_fee', value: '0', description: 'Default registration fee in INR', isPublic: true },
    { key: 'razorpay_enabled', value: 'false', description: 'Razorpay Gateway Activation Status', isPublic: true },
    { key: 'reg_id_prefix', value: 'GSC-2026-', description: 'Prefix for generated registration IDs', isPublic: false },
    { key: 'academic_year', value: '2026-2027', description: 'Active Academic Session', isPublic: true },
    { key: 'announcement_banner', value: 'Official Galgotias Student Council Registrations for Session 2026-2027 are Live!', description: 'Public Banner Announcement', isPublic: true },
    { key: 'hero_headline', value: 'Galgotias Student Council', description: 'Hero Headline', isPublic: true },
    { key: 'hero_subtitle', value: 'Official Student Registration & Club Management Portal. Join official university societies, lead flagship initiatives, and develop leadership excellence.', description: 'Hero Subtitle Description', isPublic: true },
    { key: 'allow_head_edit', value: 'true', description: 'Permit Club Heads to edit member details for their club', isPublic: false },
    { key: 'allow_head_delete', value: 'true', description: 'Permit Club Heads to delete registrations for their club', isPublic: false },
    { key: 'allow_head_add', value: 'true', description: 'Permit Club Heads to manually add registrations for their club', isPublic: false },
  ];

  for (const s of defaultSettings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: { description: s.description, isPublic: s.isPublic },
      create: s,
    });
  }
  console.log('✓ System settings initialized.');

  // 2. Default Core Form Fields Configuration
  const defaultFields = [
    {
      name: 'studentName',
      label: 'Full Name',
      type: 'text',
      placeholder: 'e.g. Aarav Sharma',
      required: true,
      order: 1,
      isActive: true,
      isDefault: true,
    },
    {
      name: 'course',
      label: 'Academic Course / Program',
      type: 'select',
      placeholder: '-- Select Your Degree Program --',
      required: true,
      order: 2,
      isActive: true,
      isDefault: true,
    },
    {
      name: 'admissionNumber',
      label: 'Admission Number',
      type: 'text',
      placeholder: 'e.g. 23SCSE101001',
      required: true,
      order: 3,
      isActive: true,
      isDefault: true,
    },
    {
      name: 'clubId',
      label: 'GSC Club / Team Preference',
      type: 'select',
      placeholder: '-- Choose Official GSC Club --',
      required: true,
      order: 4,
      isActive: true,
      isDefault: true,
    },
    {
      name: 'phone',
      label: 'Contact Mobile Number',
      type: 'tel',
      placeholder: '9876543210',
      required: true,
      order: 5,
      isActive: true,
      isDefault: true,
    },
  ];

  for (const f of defaultFields) {
    await prisma.formField.upsert({
      where: { name: f.name },
      update: {
        label: f.label,
        type: f.type,
        placeholder: f.placeholder,
        required: f.required,
        order: f.order,
        isActive: f.isActive,
        isDefault: f.isDefault,
      },
      create: f,
    });
  }
  console.log('✓ Default dynamic form fields initialized.');

  // 3. Official Galgotias Student Council Clubs / Teams
  const officialClubs = [
    {
      code: 'SMT',
      name: 'Stage Management Team',
      description: 'Core event execution, backstage operations, hospitality, logistics, and crowd coordination for all Galgotias University flagship events.',
      category: 'Operations & Event Management',
      fee: 0,
      capacity: null,
      isOpen: true,
      isActive: true,
    },
    {
      code: 'NOTEVEDA',
      name: 'Noteveda – Music',
      description: 'The official musical society of Galgotias University nurturing vocalists, instrumentalists, classical ensembles, bands, and sound engineers.',
      category: 'Performing Arts & Music',
      fee: 0,
      capacity: null,
      isOpen: true,
      isActive: true,
    },
    {
      code: 'GPOST',
      name: 'G-Post – E-Magazine',
      description: 'Official editorial and digital publishing wing curating university chronicles, journalism, creative writing, and student council spotlights.',
      category: 'Media & Journalism',
      fee: 0,
      capacity: null,
      isOpen: true,
      isActive: true,
    },
    {
      code: 'CAMCIRCLE',
      name: 'CamCircle – Photography',
      description: 'Visual storytelling, high-speed event coverage, cinematography, digital archiving, and documentary media for Galgotias Student Council.',
      category: 'Visual Arts & Photography',
      fee: 0,
      capacity: null,
      isOpen: true,
      isActive: true,
    },
    {
      code: 'LINGOFREAKS',
      name: 'Lingo Freaks – Literature',
      description: 'Premier literary and debating society promoting parliamentary debating, public speaking, poetry slams, MUNs, and intellectual discourse.',
      category: 'Literary & Debating',
      fee: 0,
      capacity: null,
      isOpen: true,
      isActive: true,
    },
    {
      code: 'GRAPHEX',
      name: 'Graphex',
      description: 'Graphic design, digital branding, visual arts, UI/UX aesthetics, 3D motion graphics, and creative marketing powerhouse of GSC.',
      category: 'Creative Design & Digital Media',
      fee: 0,
      capacity: null,
      isOpen: true,
      isActive: true,
    },
  ];

  for (const club of officialClubs) {
    await prisma.club.upsert({
      where: { code: club.code },
      update: {
        name: club.name,
        description: club.description,
        category: club.category,
      },
      create: club,
    });
  }
  console.log('✓ 6 Official GSC Clubs initialized.');

  // 4. Seed Initial Core Admin Account Securely
  const adminUsername = process.env.ADMIN_USERNAME || 'admin';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@GSC2026#Secure';
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@galgotias.edu.in';

  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const adminUser = await prisma.user.upsert({
    where: { username: adminUsername },
    update: {
      name: 'Core Administrator',
      email: adminEmail,
      role: 'CORE_ADMIN',
      isActive: true,
    },
    create: {
      name: 'Core Administrator',
      username: adminUsername,
      email: adminEmail,
      passwordHash: passwordHash,
      role: 'CORE_ADMIN',
      isActive: true,
      mustChangePassword: false,
    },
  });

  // Initial audit log for system initialization
  await prisma.auditLog.create({
    data: {
      action: 'SYSTEM_INITIALIZATION',
      entityType: 'SYSTEM',
      entityId: 'ROOT',
      userName: adminUser.name,
      userId: adminUser.id,
      role: 'CORE_ADMIN',
      details: JSON.stringify({
        message: 'Galgotias Student Council ERP system initialized with official club configuration.',
        timestamp: new Date().toISOString(),
      }),
    },
  });

  console.log(`✓ Core Admin account ready: username="${adminUsername}".`);
  console.log('✓ Zero sample student/payment records created. Database is in production-ready clean state.');
  console.log('--- Initialization Complete ---');
}

main()
  .catch((e) => {
    console.error('Error during database seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
