import * as XLSX from 'xlsx';

export interface RegistrationExportRow {
  'Registration ID': string;
  'Student Name': string;
  'Admission Number': string;
  'Course': string;
  'Club': string;
  'Phone Number': string;
  'Payment Status': string;
  'Registration Status': string;
  'Amount Paid (INR)': number;
  'Payment ID': string;
  'Registration Date': string;
}

/**
 * Converts registration records into formatted export rows
 */
export function formatRegistrationsForExport(registrations: any[]): RegistrationExportRow[] {
  return registrations.map((r) => ({
    'Registration ID': r.registrationId,
    'Student Name': r.studentName,
    'Admission Number': r.admissionNumber,
    'Course': r.course,
    'Club': r.club?.name || r.clubName || 'N/A',
    'Phone Number': r.phone,
    'Payment Status': r.paymentStatus,
    'Registration Status': r.registrationStatus,
    'Amount Paid (INR)': r.amountPaid || 0,
    'Payment ID': r.paymentId || 'N/A',
    'Registration Date': new Date(r.createdAt).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
  }));
}

/**
 * Generates an Excel XLSX buffer
 */
export function generateExcelBuffer(rows: Record<string, any>[], sheetName = 'Registrations'): Uint8Array {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  return new Uint8Array(buffer);
}

/**
 * Generates a standard CSV string with proper escaping
 */
export function generateCsvString(rows: Record<string, any>[]): string {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const csvLines = [headers.join(',')];

  for (const row of rows) {
    const values = headers.map((header) => {
      const val = row[header] === null || row[header] === undefined ? '' : String(row[header]);
      const escaped = val.replace(/"/g, '""');
      return `"${escaped}"`;
    });
    csvLines.push(values.join(','));
  }

  return csvLines.join('\n');
}
