import { z } from 'zod';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^[\+]?[\d\s\-()]{7,15}$/;
const dateRegex = /^(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}|\d{4}[\/\-\.]\d{1,2}[\/\-\.]\d{1,2})$/;

export function normalizeFieldName(name: string): string {
  return name.toLowerCase().replace(/[_\-\s]+/g, ' ').trim();
}

export function validateRow(row: Record<string, unknown>, rowNum: number) {
  const errors: { row: number; regNo: string; field: string; message: string; value: string }[] = [];
  const regNo = String(row.regNo || '');

  if (!regNo.trim()) {
    errors.push({ row: rowNum, regNo, field: 'regNo', message: 'Register Number is required', value: '' });
  }

  const name = String(row.name || '');
  if (!name.trim()) {
    errors.push({ row: rowNum, regNo, field: 'name', message: 'Name is required', value: name });
  }

  const collegeMail = String(row.collegeMail || '');
  if (collegeMail && !emailRegex.test(collegeMail)) {
    errors.push({ row: rowNum, regNo, field: 'collegeMail', message: 'Invalid college email format', value: collegeMail });
  }

  const personalMail = String(row.personalMail || '');
  if (personalMail && !emailRegex.test(personalMail)) {
    errors.push({ row: rowNum, regNo, field: 'personalMail', message: 'Invalid personal email format', value: personalMail });
  }

  const phone = String(row.parentNumber || '');
  if (phone && !phoneRegex.test(phone)) {
    errors.push({ row: rowNum, regNo, field: 'parentNumber', message: 'Invalid phone number format', value: phone });
  }

  const gpaFields = ['sem1Gpa', 'sem2Gpa', 'sem3Gpa', 'sem4Gpa', 'sem5Gpa', 'sem6Gpa', 'sem7Gpa'];
  for (const field of gpaFields) {
    const val = parseFloat(String(row[field] || ''));
    if (String(row[field] || '').trim() !== '' && (isNaN(val) || val < 0 || val > 10)) {
      errors.push({ row: rowNum, regNo, field, message: 'GPA must be between 0 and 10', value: String(row[field]) });
    }
  }

  const tenPct = parseFloat(String(row.tenPercentage || ''));
  if (String(row.tenPercentage || '').trim() !== '' && (isNaN(tenPct) || tenPct < 0 || tenPct > 100)) {
    errors.push({ row: rowNum, regNo, field: 'tenPercentage', message: 'Percentage must be between 0 and 100', value: String(row.tenPercentage) });
  }

  const twelvePct = parseFloat(String(row.twelvePercentage || ''));
  if (String(row.twelvePercentage || '').trim() !== '' && (isNaN(twelvePct) || twelvePct < 0 || twelvePct > 100)) {
    errors.push({ row: rowNum, regNo, field: 'twelvePercentage', message: 'Percentage must be between 0 and 100', value: String(row.twelvePercentage) });
  }

  const histArrear = parseInt(String(row.historyOfArrear || ''));
  if (String(row.historyOfArrear || '').trim() !== '' && (isNaN(histArrear) || histArrear < 0)) {
    errors.push({ row: rowNum, regNo, field: 'historyOfArrear', message: 'Arrear count cannot be negative', value: String(row.historyOfArrear) });
  }

  const curArrear = parseInt(String(row.currentArrear || ''));
  if (String(row.currentArrear || '').trim() !== '' && (isNaN(curArrear) || curArrear < 0)) {
    errors.push({ row: rowNum, regNo, field: 'currentArrear', message: 'Arrear count cannot be negative', value: String(row.currentArrear) });
  }

  const dobStr = String(row.dateOfBirth || '');
  if (dobStr && !dateRegex.test(dobStr) && isNaN(Date.parse(dobStr))) {
    errors.push({ row: rowNum, regNo, field: 'dateOfBirth', message: 'Invalid date format', value: dobStr });
  }

  return errors;
}

export function calculateAge(dobStr: string): number {
  if (!dobStr) return 0;
  try {
    let date: Date;
    const parts = dobStr.split(/[\/\-\.]/);
    if (parts.length === 3) {
      const allNumeric = parts.every((p) => /^\d+$/.test(p));
      if (allNumeric) {
        if (parts[0].length === 4) {
          date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        } else if (parts[2].length === 4) {
          date = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
        } else {
          date = new Date(dobStr);
        }
      } else {
        date = new Date(dobStr);
      }
    } else {
      date = new Date(dobStr);
    }

    if (isNaN(date.getTime())) return 0;

    const today = new Date();
    let age = today.getFullYear() - date.getFullYear();
    const monthDiff = today.getMonth() - date.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < date.getDate())) {
      age--;
    }
    return Math.max(0, age);
  } catch {
    return 0;
  }
}

export function calculateOverallGpa(semesterGpas: number[]): number {
  const validGpas = semesterGpas.filter((gpa) => gpa > 0);
  if (validGpas.length === 0) return 0;
  const sum = validGpas.reduce((a, b) => a + b, 0);
  return Math.round((sum / validGpas.length) * 100) / 100;
}