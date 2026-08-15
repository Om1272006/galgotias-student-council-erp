// Galgotias University Academic Courses & System Constants

export const GALGOTIAS_COURSES = [
  'B.Tech - Computer Science & Engineering',
  'B.Tech - CSE (Artificial Intelligence & Machine Learning)',
  'B.Tech - CSE (Data Science)',
  'B.Tech - CSE (Cyber Security)',
  'B.Tech - CSE (Cloud Computing)',
  'B.Tech - Electronics & Communication Engineering',
  'B.Tech - Mechanical Engineering',
  'B.Tech - Electrical Engineering',
  'B.Tech - Civil Engineering',
  'B.Tech - Biotechnology',
  'BCA - Bachelor of Computer Applications',
  'MCA - Master of Computer Applications',
  'B.Sc. - Computer Science',
  'B.Sc. - Information Technology',
  'BBA - Bachelor of Business Administration',
  'MBA - Master of Business Administration',
  'B.Com. (Hons.) - Bachelor of Commerce',
  'B.A. LL.B. (Hons.)',
  'BBA LL.B. (Hons.)',
  'LL.B. (Hons.)',
  'LL.M. - Master of Laws',
  'B.A. (Hons.) - Applied Psychology',
  'B.A. (Hons.) - Journalism & Mass Communication',
  'B.Des. - Fashion Design',
  'B.Des. - Interior Design',
  'B.Arch - Bachelor of Architecture',
  'B.Pharm - Bachelor of Pharmacy',
  'D.Pharm - Diploma in Pharmacy',
  'B.Sc. - Nursing',
  'B.Sc. - Medical Laboratory Technology',
  'B.Sc. - Physiotherapy (BPT)',
  'Diploma in Computer Science & Engineering',
  'Diploma in Mechanical Engineering',
  'Diploma in Electrical Engineering',
  'Diploma in Civil Engineering',
  'Ph.D. - Research Program',
  'Other / Interdisciplinary Program',
] as const;

export const ROLES = {
  CORE_ADMIN: 'CORE_ADMIN',
  CLUB_HEAD: 'CLUB_HEAD',
  STAFF: 'STAFF',
} as const;

export const PAYMENT_STATUS = {
  DISABLED: 'PAYMENT_DISABLED',
  PENDING: 'PAYMENT_PENDING',
  SUCCESS: 'PAYMENT_SUCCESS',
  FAILED: 'PAYMENT_FAILED',
  REFUNDED: 'PAYMENT_REFUNDED',
} as const;

export const REGISTRATION_STATUS = {
  REGISTERED: 'REGISTERED',
  PAYMENT_PENDING: 'PAYMENT_PENDING',
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  PAYMENT_DISABLED: 'PAYMENT_DISABLED',
} as const;

export const SYSTEM_BRANDING = {
  NAME: 'Galgotias Student Council',
  SHORT_NAME: 'GSC',
  INSTITUTION: 'Galgotias University',
  TAGLINE: 'Official Student Registration & Club Management ERP Portal',
  SESSION: '2026-2027',
  FOOTER_TEXT: '© 2026 Galgotias Student Council. Galgotias University. All Rights Reserved.',
};
