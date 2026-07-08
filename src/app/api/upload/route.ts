import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { validateRow, calculateAge, calculateOverallGpa, normalizeFieldName } from '@/lib/validation';
import type { ImportResult, ValidationError } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv',
      'application/csv',
    ];
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!validTypes.includes(file.type) && !['xlsx', 'xls', 'csv'].includes(ext || '')) {
      return NextResponse.json({ error: 'Invalid file type. Only .xlsx, .xls, .csv files are allowed.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let rows: Record<string, unknown>[] = [];

    if (ext === 'csv') {
      const text = buffer.toString('utf-8');
      const result = Papa.parse(text, { header: true, skipEmptyLines: true });
      rows = result.data as Record<string, unknown>[];
    } else {
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
    }

    const knownFields = new Set([
      'regno', 'reg no', 'register number', 'register no', 'reg_no',
      'name', 'student name',
      'department', 'dept',
      'gender',
      'date of birth', 'dob', 'date_of_birth', 'dateofbirth',
      'age',
      'student number', 'student no', 'student_no', 'studentnumber',
      'college mail', 'college email', 'college_email', 'collegemail',
      'personal mail', 'personal email', 'personal_email', 'personalmail',
      'father name', 'father_name', 'fathername',
      'parent number', 'parent no', 'parent_number', 'parentnumber', 'parent phone',
      '10 percentage', '10th percentage', '10_percentage', 'tenth percentage', 'sslc',
      '12 percentage', '12th percentage', '12_percentage', 'twelfth percentage', 'hsc',
      'semester 1 gpa', 'sem1 gpa', 'sem1', 'sem1gpa', 'semester 1', 's1 gpa',
      'semester 2 gpa', 'sem2 gpa', 'sem2', 'sem2gpa', 'semester 2', 's2 gpa',
      'semester 3 gpa', 'sem3 gpa', 'sem3', 'sem3gpa', 'semester 3', 's3 gpa',
      'semester 4 gpa', 'sem4 gpa', 'sem4', 'sem4gpa', 'semester 4', 's4 gpa',
      'semester 5 gpa', 'sem5 gpa', 'sem5', 'sem5gpa', 'semester 5', 's5 gpa',
      'semester 6 gpa', 'sem6 gpa', 'sem6', 'sem6gpa', 'semester 6', 's6 gpa',
      'semester 7 gpa', 'sem7 gpa', 'sem7', 'sem7gpa', 'semester 7', 's7 gpa',
      'overall gpa', 'overall_gpa', 'overallgpa', 'cgpa', 'gpa',
      'history of arrear', 'history_of_arrear', 'historyofarrear', 'history arrear', 'past arrear',
      'current arrear', 'current_arrear', 'currentarrear',
      'total arrear', 'total_arrear', 'totalarrear',
      'placed', 'placement status',
      'remarks', 'comment', 'comments', 'note', 'notes',
    ]);

    const standardFields: Record<string, string> = {
      'regno': 'regNo', 'reg no': 'regNo', 'register number': 'regNo', 'register no': 'regNo', 'reg_no': 'regNo',
      'name': 'name', 'student name': 'name',
      'department': 'department', 'dept': 'department',
      'gender': 'gender',
      'date of birth': 'dateOfBirth', 'dob': 'dateOfBirth', 'date_of_birth': 'dateOfBirth', 'dateofbirth': 'dateOfBirth',
      'age': 'age',
      'student number': 'studentNumber', 'student no': 'studentNumber', 'student_no': 'studentNumber', 'studentnumber': 'studentNumber',
      'college mail': 'collegeMail', 'college email': 'collegeMail', 'college_email': 'collegeMail', 'collegemail': 'collegeMail',
      'personal mail': 'personalMail', 'personal email': 'personalMail', 'personal_email': 'personalMail', 'personalmail': 'personalMail',
      'father name': 'fatherName', 'father_name': 'fatherName', 'fathername': 'fatherName',
      'parent number': 'parentNumber', 'parent no': 'parentNumber', 'parent_number': 'parentNumber', 'parentnumber': 'parentNumber', 'parent phone': 'parentNumber',
      '10 percentage': 'tenPercentage', '10th percentage': 'tenPercentage', '10_percentage': 'tenPercentage', 'tenth percentage': 'tenPercentage', 'sslc': 'tenPercentage',
      '12 percentage': 'twelvePercentage', '12th percentage': 'twelvePercentage', '12_percentage': 'twelvePercentage', 'twelfth percentage': 'twelvePercentage', 'hsc': 'twelvePercentage',
      'semester 1 gpa': 'sem1Gpa', 'sem1 gpa': 'sem1Gpa', 'sem1': 'sem1Gpa', 'sem1gpa': 'sem1Gpa', 'semester 1': 'sem1Gpa', 's1 gpa': 'sem1Gpa',
      'semester 2 gpa': 'sem2Gpa', 'sem2 gpa': 'sem2Gpa', 'sem2': 'sem2Gpa', 'sem2gpa': 'sem2Gpa', 'semester 2': 'sem2Gpa', 's2 gpa': 'sem2Gpa',
      'semester 3 gpa': 'sem3Gpa', 'sem3 gpa': 'sem3Gpa', 'sem3': 'sem3Gpa', 'sem3gpa': 'sem3Gpa', 'semester 3': 'sem3Gpa', 's3 gpa': 'sem3Gpa',
      'semester 4 gpa': 'sem4Gpa', 'sem4 gpa': 'sem4Gpa', 'sem4': 'sem4Gpa', 'sem4gpa': 'sem4Gpa', 'semester 4': 'sem4Gpa', 's4 gpa': 'sem4Gpa',
      'semester 5 gpa': 'sem5Gpa', 'sem5 gpa': 'sem5Gpa', 'sem5': 'sem5Gpa', 'sem5gpa': 'sem5Gpa', 'semester 5': 'sem5Gpa', 's5 gpa': 'sem5Gpa',
      'semester 6 gpa': 'sem6Gpa', 'sem6 gpa': 'sem6Gpa', 'sem6': 'sem6Gpa', 'sem6gpa': 'sem6Gpa', 'semester 6': 'sem6Gpa', 's6 gpa': 'sem6Gpa',
      'semester 7 gpa': 'sem7Gpa', 'sem7 gpa': 'sem7Gpa', 'sem7': 'sem7Gpa', 'sem7gpa': 'sem7Gpa', 'semester 7': 'sem7Gpa', 's7 gpa': 'sem7Gpa',
      'overall gpa': 'overallGpa', 'overall_gpa': 'overallGpa', 'overallgpa': 'overallGpa', 'cgpa': 'overallGpa', 'gpa': 'overallGpa',
      'history of arrear': 'historyOfArrear', 'history_of_arrear': 'historyOfArrear', 'historyofarrear': 'historyOfArrear', 'history arrear': 'historyOfArrear', 'past arrear': 'historyOfArrear',
      'current arrear': 'currentArrear', 'current_arrear': 'currentArrear', 'currentarrear': 'currentArrear',
      'total arrear': 'totalArrear', 'total_arrear': 'totalArrear', 'totalarrear': 'totalArrear',
      'placed': 'placed', 'placement status': 'placed',
      'remarks': 'remarks', 'comment': 'remarks', 'comments': 'remarks', 'note': 'remarks', 'notes': 'remarks',
    };

    const semFields = ['sem1Gpa', 'sem2Gpa', 'sem3Gpa', 'sem4Gpa', 'sem5Gpa', 'sem6Gpa', 'sem7Gpa'];

    const errors: ValidationError[] = [];
    let insertedCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;
    let failedCount = 0;
    const regNosSeen = new Map<string, number>();

    const importRecord = await db.importHistory.create({
      data: {
        fileName: file.name,
        fileSize: file.size,
        totalRecords: rows.length,
      },
    });

    for (let i = 0; i < rows.length; i++) {
      const rawRow = rows[i];
      const normalizedRow: Record<string, unknown> = {};
      const additionalData: Record<string, string> = {};

      for (const [key, value] of Object.entries(rawRow)) {
        const normalizedKey = normalizeFieldName(key);
        if (standardFields[normalizedKey]) {
          normalizedRow[standardFields[normalizedKey]] = value;
        } else if (!knownFields.has(normalizedKey)) {
          additionalData[key] = String(value ?? '');
        }
      }

      const validationErrors = validateRow(normalizedRow, i + 1);
      if (validationErrors.length > 0) {
        failedCount++;
        errors.push(...validationErrors);
        continue;
      }

      const regNo = String(normalizedRow.regNo || '').trim();
      if (!regNo) {
        failedCount++;
        errors.push({
          row: i + 1,
          regNo: '',
          field: 'regNo',
          message: 'Register Number is required',
          value: '',
        });
        continue;
      }

      if (regNosSeen.has(regNo)) {
        skippedCount++;
        errors.push({
          row: i + 1,
          regNo,
          field: 'regNo',
          message: `Duplicate register number within file (first seen at row ${regNosSeen.get(regNo)})`,
          value: regNo,
        });
        continue;
      }
      regNosSeen.set(regNo, i + 1);

      const dobStr = String(normalizedRow.dateOfBirth || '');
      const age = calculateAge(dobStr);

      const semGpas = semFields.map((f) => {
        const v = parseFloat(String(normalizedRow[f] || '0'));
        return isNaN(v) ? 0 : v;
      });
      const overallGpa = calculateOverallGpa(semGpas);

      const tenPct = parseFloat(String(normalizedRow.tenPercentage || '0')) || 0;
      const twelvePct = parseFloat(String(normalizedRow.twelvePercentage || '0')) || 0;
      const histArrear = parseInt(String(normalizedRow.historyOfArrear || '0')) || 0;
      const curArrear = parseInt(String(normalizedRow.currentArrear || '0')) || 0;
      const totArrear = parseInt(String(normalizedRow.totalArrear || '0')) || (histArrear + curArrear);

      const data = {
        regNo,
        name: String(normalizedRow.name || '').trim(),
        department: String(normalizedRow.department || '').trim(),
        gender: String(normalizedRow.gender || '').trim(),
        dateOfBirth: dobStr,
        age,
        studentNumber: String(normalizedRow.studentNumber || '').trim(),
        collegeMail: String(normalizedRow.collegeMail || '').trim(),
        personalMail: String(normalizedRow.personalMail || '').trim(),
        fatherName: String(normalizedRow.fatherName || '').trim(),
        parentNumber: String(normalizedRow.parentNumber || '').trim(),
        tenPercentage: tenPct,
        twelvePercentage: twelvePct,
        sem1Gpa: semGpas[0],
        sem2Gpa: semGpas[1],
        sem3Gpa: semGpas[2],
        sem4Gpa: semGpas[3],
        sem5Gpa: semGpas[4],
        sem6Gpa: semGpas[5],
        sem7Gpa: semGpas[6],
        overallGpa,
        historyOfArrear: histArrear,
        currentArrear: curArrear,
        totalArrear: totArrear,
        placed: String(normalizedRow.placed || '').trim(),
        remarks: String(normalizedRow.remarks || '').trim(),
        additionalData: JSON.stringify(additionalData),
        importId: importRecord.id,
      };

      const existing = await db.studentRecord.findUnique({ where: { regNo } });
      if (existing) {
        await db.studentRecord.update({ where: { regNo }, data });
        updatedCount++;
      } else {
        await db.studentRecord.create({ data });
        insertedCount++;
      }
    }

    await db.importHistory.update({
      where: { id: importRecord.id },
      data: {
        insertedCount,
        updatedCount,
        skippedCount,
        failedCount,
        errorReport: JSON.stringify(errors),
        status: 'completed',
      },
    });

    await db.auditLog.create({
      data: {
        action: 'IMPORT',
        entity: 'StudentRecord',
        entityId: importRecord.id,
        details: JSON.stringify({
          fileName: file.name,
          totalRecords: rows.length,
          inserted: insertedCount,
          updated: updatedCount,
          skipped: skippedCount,
          failed: failedCount,
        }),
      },
    });

    const result: ImportResult = {
      totalRecords: rows.length,
      insertedCount,
      updatedCount,
      skippedCount,
      failedCount,
      errors,
      importId: importRecord.id,
    };

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Failed to process file: ' + (error instanceof Error ? error.message : 'Unknown error') }, { status: 500 });
  }
}