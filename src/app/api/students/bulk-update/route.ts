import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { ids, updates } = await request.json();
    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: 'No IDs provided' }, { status: 400 });
    }

    const allowedFields = ['department', 'placed', 'historyOfArrear', 'currentArrear', 'totalArrear', 'remarks'];
    const data: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(updates || {})) {
      if (allowedFields.includes(key)) {
        data[key] = value;
      }
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 });
    }

    let count = 0;
    for (const id of ids) {
      try {
        await db.studentRecord.update({ where: { id }, data });
        count++;
      } catch { /* skip invalid IDs */ }
    }

    await db.auditLog.create({
      data: {
        action: 'BULK_UPDATE',
        entity: 'StudentRecord',
        details: JSON.stringify({ count, fields: Object.keys(data) }),
      },
    });

    return NextResponse.json({ success: true, updated: count });
  } catch (error) {
    console.error('Bulk update error:', error);
    return NextResponse.json({ error: 'Failed to update records' }, { status: 500 });
  }
}