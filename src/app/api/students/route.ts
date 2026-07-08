import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import type { FilterGroup } from '@/types';

function buildWhereClause(filterGroup?: FilterGroup, search?: string) {
  const conditions: string[] = [];
  const params: Record<string, unknown> = {};
  let paramIndex = 0;

  if (search) {
    const searchLower = `%${search.toLowerCase()}%`;
    params['p_search'] = searchLower;
    conditions.push(
      `(LOWER(regNo) LIKE $p_search OR LOWER(name) LIKE $p_search OR LOWER(department) LIKE $p_search OR LOWER(collegeMail) LIKE $p_search OR LOWER(personalMail) LIKE $p_search OR LOWER(studentNumber) LIKE $p_search OR LOWER(parentNumber) LIKE $p_search OR LOWER(fatherName) LIKE $p_search OR LOWER(remarks) LIKE $p_search)`
    );
  }

  function processGroup(group: FilterGroup) {
    const groupConditions: string[] = [];

    for (const cond of group.conditions) {
      const pKey = `p_${paramIndex++}`;
      const pKey2 = `p_${paramIndex++}`;
      const field = mapField(cond.field);
      if (!field) continue;

      switch (cond.operator) {
        case 'eq':
          params[pKey] = cond.value;
          groupConditions.push(`${field} = $${pKey}`);
          break;
        case 'neq':
          params[pKey] = cond.value;
          groupConditions.push(`${field} != $${pKey}`);
          break;
        case 'gt':
          params[pKey] = cond.value;
          groupConditions.push(`CAST(${field} AS REAL) > CAST($${pKey} AS REAL)`);
          break;
        case 'gte':
          params[pKey] = cond.value;
          groupConditions.push(`CAST(${field} AS REAL) >= CAST($${pKey} AS REAL)`);
          break;
        case 'lt':
          params[pKey] = cond.value;
          groupConditions.push(`CAST(${field} AS REAL) < CAST($${pKey} AS REAL)`);
          break;
        case 'lte':
          params[pKey] = cond.value;
          groupConditions.push(`CAST(${field} AS REAL) <= CAST($${pKey} AS REAL)`);
          break;
        case 'between':
          if (Array.isArray(cond.value)) {
            params[pKey] = cond.value[0];
            params[pKey2] = cond.value[1];
            groupConditions.push(`CAST(${field} AS REAL) BETWEEN CAST($${pKey} AS REAL) AND CAST($${pKey2} AS REAL)`);
          }
          break;
        case 'contains':
          params[pKey] = `%${String(cond.value).toLowerCase()}%`;
          groupConditions.push(`LOWER(${field}) LIKE $${pKey}`);
          break;
        case 'starts_with':
          params[pKey] = `${String(cond.value).toLowerCase()}%`;
          groupConditions.push(`LOWER(${field}) LIKE $${pKey}`);
          break;
        case 'ends_with':
          params[pKey] = `%${String(cond.value).toLowerCase()}`;
          groupConditions.push(`LOWER(${field}) LIKE $${pKey}`);
          break;
        case 'before':
          params[pKey] = String(cond.value);
          groupConditions.push(`${field} < $${pKey}`);
          break;
        case 'after':
          params[pKey] = String(cond.value);
          groupConditions.push(`${field} > $${pKey}`);
          break;
        case 'today':
          groupConditions.push(`DATE(${field}) = DATE('now')`);
          break;
        case 'this_month':
          groupConditions.push(`strftime('%Y-%m', ${field}) = strftime('%Y-%m', 'now')`);
          break;
        case 'this_year':
          groupConditions.push(`strftime('%Y', ${field}) = strftime('%Y', 'now')`);
          break;
      }
    }

    if (group.groups) {
      for (const subGroup of group.groups) {
        const subConditions = processGroup(subGroup);
        if (subConditions) {
          groupConditions.push(`(${subConditions})`);
        }
      }
    }

    if (groupConditions.length === 0) return null;
    const logic = group.logic || 'AND';
    return groupConditions.join(` ${logic} `);
  }

  if (filterGroup) {
    const filterConditions = processGroup(filterGroup);
    if (filterConditions) {
      conditions.push(`(${filterConditions})`);
    }
  }

  if (conditions.length === 0) return { where: '', params: {} };
  return { where: `WHERE ${conditions.join(' AND ')}`, params };
}

function mapField(field: string): string | null {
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
  return fieldMap[field] || null;
}

export async function GET(request: NextRequest) {
  try {
    const url = request.nextUrl;
    const page = parseInt(url.searchParams.get('page') || '1');
    const pageSize = parseInt(url.searchParams.get('pageSize') || '50');
    const sortField = url.searchParams.get('sortField') || 'createdAt';
    const sortOrder = url.searchParams.get('sortOrder') || 'desc';
    const search = url.searchParams.get('search') || '';
    const filterJson = url.searchParams.get('filter') || '';

    let filterGroup: FilterGroup | undefined;
    if (filterJson) {
      try { filterGroup = JSON.parse(filterJson); } catch { /* ignore */ }
    }

    const validSortFields = [
      'regNo', 'name', 'department', 'gender', 'dateOfBirth', 'age', 'studentNumber',
      'collegeMail', 'personalMail', 'fatherName', 'parentNumber', 'tenPercentage',
      'twelvePercentage', 'sem1Gpa', 'sem2Gpa', 'sem3Gpa', 'sem4Gpa', 'sem5Gpa',
      'sem6Gpa', 'sem7Gpa', 'overallGpa', 'historyOfArrear', 'currentArrear',
      'totalArrear', 'placed', 'createdAt', 'updatedAt',
    ];
    const safeSortField = validSortFields.includes(sortField) ? sortField : 'createdAt';
    const safeSortOrder = sortOrder === 'asc' ? 'ASC' : 'DESC';

    const { where, params } = buildWhereClause(filterGroup, search);

    const countSql = `SELECT COUNT(*) as total FROM StudentRecord ${where}`;
    const countResult: Array<{ total: unknown }> = await db.$queryRawUnsafe(countSql, ...Object.values(params));
    const total = Number(countResult[0]?.total || 0);

    const offset = (page - 1) * pageSize;
    const dataSql = `SELECT * FROM StudentRecord ${where} ORDER BY ${safeSortField} ${safeSortOrder} LIMIT ${pageSize} OFFSET ${offset}`;
    const rawRecords = await db.$queryRawUnsafe(dataSql, ...Object.values(params));

    const processedRecords = (rawRecords as Array<Record<string, unknown>>).map((r) => {
      const record: Record<string, unknown> = { ...r };
      // Ensure all numeric fields are Numbers, not BigInts
      const numericFields = ['tenPercentage', 'twelvePercentage', 'sem1Gpa', 'sem2Gpa', 'sem3Gpa', 'sem4Gpa', 'sem5Gpa', 'sem6Gpa', 'sem7Gpa', 'overallGpa', 'historyOfArrear', 'currentArrear', 'totalArrear', 'age'];
      for (const f of numericFields) {
        if (record[f] !== undefined && record[f] !== null) {
          record[f] = Number(record[f]);
        }
      }
      record.additionalData = JSON.parse(String(r.additionalData || '{}'));
      return record;
    });

    return NextResponse.json({
      data: processedRecords,
      pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
    });
  } catch (error) {
    console.error('Students GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { ids } = await request.json();
    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: 'No IDs provided' }, { status: 400 });
    }

    const result = await db.studentRecord.deleteMany({
      where: { id: { in: ids } },
    });

    await db.auditLog.create({
      data: {
        action: 'BULK_DELETE',
        entity: 'StudentRecord',
        details: JSON.stringify({ count: result.count, ids: ids.length }),
      },
    });

    return NextResponse.json({ success: true, deleted: result.count });
  } catch (error) {
    console.error('Bulk delete error:', error);
    return NextResponse.json({ error: 'Failed to delete records' }, { status: 500 });
  }
}