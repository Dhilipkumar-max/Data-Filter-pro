import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import type { FilterGroup } from '@/types';

function buildWhereClause(filterGroup?: FilterGroup, search?: string, ids?: string[]) {
  const conditions: string[] = [];
  const params: Record<string, unknown> = {};
  let paramIndex = 0;

  if (ids && ids.length > 0) {
    conditions.push(`id IN (${ids.map(() => {
      const p = `p_${paramIndex++}`;
      params[p] = '';
      return `$${p}`;
    }).join(',')})`);
    // Replace with actual values
    ids.forEach((id, i) => { params[`p_${i}`] = id; });
  }

  if (search) {
    const searchLower = `%${search.toLowerCase()}%`;
    params['p_search'] = searchLower;
    conditions.push(
      `(LOWER(regNo) LIKE $p_search OR LOWER(name) LIKE $p_search OR LOWER(department) LIKE $p_search OR LOWER(collegeMail) LIKE $p_search OR LOWER(studentNumber) LIKE $p_search OR LOWER(parentNumber) LIKE $p_search OR LOWER(fatherName) LIKE $p_search OR LOWER(remarks) LIKE $p_search)`
    );
  }

  function processGroup(group: FilterGroup): string | null {
    const groupConditions: string[] = [];
    for (const cond of group.conditions) {
      const pKey = `p_f_${paramIndex++}`;
      const pKey2 = `p_f_${paramIndex++}`;
      const fieldMap: Record<string, string> = {
        regNo: 'regNo', name: 'name', department: 'department', gender: 'gender',
        dateOfBirth: 'dateOfBirth', age: 'age', studentNumber: 'studentNumber',
        collegeMail: 'collegeMail', personalMail: 'personalMail', fatherName: 'fatherName',
        parentNumber: 'parentNumber', tenPercentage: 'tenPercentage', twelvePercentage: 'twelvePercentage',
        sem1Gpa: 'sem1Gpa', sem2Gpa: 'sem2Gpa', sem3Gpa: 'sem3Gpa', sem4Gpa: 'sem4Gpa',
        sem5Gpa: 'sem5Gpa', sem6Gpa: 'sem6Gpa', sem7Gpa: 'sem7Gpa', overallGpa: 'overallGpa',
        historyOfArrear: 'historyOfArrear', currentArrear: 'currentArrear', totalArrear: 'totalArrear',
        placed: 'placed', remarks: 'remarks',
      };
      const field = fieldMap[cond.field];
      if (!field) continue;

      switch (cond.operator) {
        case 'eq': params[pKey] = cond.value; groupConditions.push(`${field} = $${pKey}`); break;
        case 'neq': params[pKey] = cond.value; groupConditions.push(`${field} != $${pKey}`); break;
        case 'gt': params[pKey] = cond.value; groupConditions.push(`CAST(${field} AS REAL) > CAST($${pKey} AS REAL)`); break;
        case 'gte': params[pKey] = cond.value; groupConditions.push(`CAST(${field} AS REAL) >= CAST($${pKey} AS REAL)`); break;
        case 'lt': params[pKey] = cond.value; groupConditions.push(`CAST(${field} AS REAL) < CAST($${pKey} AS REAL)`); break;
        case 'lte': params[pKey] = cond.value; groupConditions.push(`CAST(${field} AS REAL) <= CAST($${pKey} AS REAL)`); break;
        case 'between':
          if (Array.isArray(cond.value)) {
            params[pKey] = cond.value[0]; params[pKey2] = cond.value[1];
            groupConditions.push(`CAST(${field} AS REAL) BETWEEN CAST($${pKey} AS REAL) AND CAST($${pKey2} AS REAL)`);
          }
          break;
        case 'contains': params[pKey] = `%${String(cond.value).toLowerCase()}%`; groupConditions.push(`LOWER(${field}) LIKE $${pKey}`); break;
        case 'starts_with': params[pKey] = `${String(cond.value).toLowerCase()}%`; groupConditions.push(`LOWER(${field}) LIKE $${pKey}`); break;
        case 'ends_with': params[pKey] = `%${String(cond.value).toLowerCase()}`; groupConditions.push(`LOWER(${field}) LIKE $${pKey}`); break;
      }
    }
    if (group.groups) {
      for (const sub of group.groups) {
        const subCond = processGroup(sub);
        if (subCond) groupConditions.push(`(${subCond})`);
      }
    }
    if (groupConditions.length === 0) return null;
    return groupConditions.join(` ${group.logic || 'AND'} `);
  }

  if (filterGroup) {
    const filterCond = processGroup(filterGroup);
    if (filterCond) conditions.push(`(${filterCond})`);
  }

  if (conditions.length === 0) return { where: '', params: {} };
  return { where: `WHERE ${conditions.join(' AND ')}`, params };
}

export async function GET(request: NextRequest) {
  try {
    const url = request.nextUrl;
    const format = url.searchParams.get('format') || 'xlsx';
    const scope = url.searchParams.get('scope') || 'all';
    const search = url.searchParams.get('search') || '';
    const filterJson = url.searchParams.get('filter') || '';
    const visibleColumns = url.searchParams.get('columns') || '';
    const idsJson = url.searchParams.get('ids') || '';

    let filterGroup: FilterGroup | undefined;
    if (filterJson) { try { filterGroup = JSON.parse(filterJson); } catch { /* */ } }

    let ids: string[] | undefined;
    if (idsJson) { try { ids = JSON.parse(idsJson); } catch { /* */ } }

    const { where, params } = buildWhereClause(filterGroup, search, ids);

    let sql = `SELECT * FROM StudentRecord ${where} ORDER BY regNo ASC`;
    const records = await db.$queryRawUnsafe(sql, ...Object.values(params)) as Array<Record<string, unknown>>;

    const processedRecords = records.map((r) => ({
      ...r,
      additionalData: JSON.parse(String(r.additionalData || '{}')),
    }));

    if (format === 'csv') {
      const { default: Papa } = await import('papaparse');
      const columns = getExportColumns(visibleColumns, processedRecords);
      const csvData = processedRecords.map((r) => {
        const row: Record<string, unknown> = {};
        for (const col of columns) {
          row[col.label] = r[col.key] ?? '';
        }
        return row;
      });
      const csv = Papa.unparse(csvData);
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="export.csv"',
        },
      });
    }

    if (format === 'xlsx') {
      const ExcelJS = (await import('exceljs')).default;
      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'Excel Data Platform';
      workbook.created = new Date();

      const sheet = workbook.addWorksheet('Data', {
        views: [{ state: 'frozen', ySplit: 1 }],
      });

      const columns = getExportColumns(visibleColumns, processedRecords);
      sheet.columns = columns.map((c) => ({
        header: c.label,
        key: c.key,
        width: Math.max(c.label.length + 2, 15),
      }));

      const headerRow = sheet.getRow(1);
      headerRow.font = { bold: true };
      headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0E0E0' } };

      for (const record of processedRecords) {
        const row: Record<string, unknown> = {};
        for (const col of columns) {
          row[col.key] = record[col.key] ?? '';
        }
        sheet.addRow(row);
      }

      sheet.autoFilter = { from: 'A1', to: `${String.fromCharCode(65 + columns.length - 1)}${processedRecords.length + 1}` };

      const buffer = await workbook.xlsx.writeBuffer();

      await db.auditLog.create({
        data: {
          action: 'EXPORT',
          entity: 'StudentRecord',
          details: JSON.stringify({ format, scope, count: processedRecords.length }),
        },
      });

      return new NextResponse(buffer, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': 'attachment; filename="export.xlsx"',
        },
      });
    }

    return NextResponse.json({ error: 'Unsupported format' }, { status: 400 });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ error: 'Failed to export data' }, { status: 500 });
  }
}

function getExportColumns(visibleColumns: string, records: Array<Record<string, unknown>>) {
  const allColumns = [
    { key: 'regNo', label: 'Reg No', type: 'text' as const },
    { key: 'name', label: 'Name', type: 'text' as const },
    { key: 'department', label: 'Department', type: 'text' as const },
    { key: 'gender', label: 'Gender', type: 'text' as const },
    { key: 'dateOfBirth', label: 'Date Of Birth', type: 'text' as const },
    { key: 'age', label: 'Age', type: 'number' as const },
    { key: 'studentNumber', label: 'Student Number', type: 'text' as const },
    { key: 'collegeMail', label: 'College Mail', type: 'text' as const },
    { key: 'personalMail', label: 'Personal Mail', type: 'text' as const },
    { key: 'fatherName', label: 'Father Name', type: 'text' as const },
    { key: 'parentNumber', label: 'Parent Number', type: 'text' as const },
    { key: 'tenPercentage', label: '10 Percentage', type: 'number' as const },
    { key: 'twelvePercentage', label: '12 Percentage', type: 'number' as const },
    { key: 'sem1Gpa', label: 'Semester 1 GPA', type: 'number' as const },
    { key: 'sem2Gpa', label: 'Semester 2 GPA', type: 'number' as const },
    { key: 'sem3Gpa', label: 'Semester 3 GPA', type: 'number' as const },
    { key: 'sem4Gpa', label: 'Semester 4 GPA', type: 'number' as const },
    { key: 'sem5Gpa', label: 'Semester 5 GPA', type: 'number' as const },
    { key: 'sem6Gpa', label: 'Semester 6 GPA', type: 'number' as const },
    { key: 'sem7Gpa', label: 'Semester 7 GPA', type: 'number' as const },
    { key: 'overallGpa', label: 'Overall GPA', type: 'number' as const },
    { key: 'historyOfArrear', label: 'History Of Arrear', type: 'number' as const },
    { key: 'currentArrear', label: 'Current Arrear', type: 'number' as const },
    { key: 'totalArrear', label: 'Total Arrear', type: 'number' as const },
    { key: 'placed', label: 'Placed', type: 'text' as const },
    { key: 'remarks', label: 'Remarks', type: 'text' as const },
  ];

  // Add dynamic columns from additional data
  const additionalKeys = new Set<string>();
  for (const r of records) {
    const ad = r.additionalData as Record<string, string>;
    if (ad) Object.keys(ad).forEach((k) => additionalKeys.add(k));
  }
  for (const k of additionalKeys) {
    allColumns.push({ key: `add_${k}`, label: k, type: 'text' as const });
  }
  if (visibleColumns) {
    try {
      const visible = JSON.parse(visibleColumns) as string[];
      return allColumns.filter((c) => visible.includes(c.key));
    } catch {
      // fall through
    }
  }

  return allColumns;
}