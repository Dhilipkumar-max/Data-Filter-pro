import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { calculateAge, calculateOverallGpa } from '@/lib/validation';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await db.studentRecord.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 });
    }

    const semFields = ['sem1Gpa', 'sem2Gpa', 'sem3Gpa', 'sem4Gpa', 'sem5Gpa', 'sem6Gpa', 'sem7Gpa'] as const;
    const updateData: Record<string, unknown> = {};

    const textFields = ['name', 'department', 'gender', 'studentNumber', 'collegeMail', 'personalMail', 'fatherName', 'parentNumber', 'placed', 'remarks'];
    for (const f of textFields) {
      if (body[f] !== undefined) updateData[f] = String(body[f]);
    }

    if (body.dateOfBirth !== undefined) {
      updateData.dateOfBirth = String(body.dateOfBirth);
      updateData.age = calculateAge(String(body.dateOfBirth));
    }

    for (const f of semFields) {
      if (body[f] !== undefined) {
        updateData[f] = parseFloat(body[f]) || 0;
      }
    }

    if (body.tenPercentage !== undefined) updateData.tenPercentage = parseFloat(body.tenPercentage) || 0;
    if (body.twelvePercentage !== undefined) updateData.twelvePercentage = parseFloat(body.twelvePercentage) || 0;
    if (body.historyOfArrear !== undefined) updateData.historyOfArrear = parseInt(body.historyOfArrear) || 0;
    if (body.currentArrear !== undefined) updateData.currentArrear = parseInt(body.currentArrear) || 0;
    if (body.totalArrear !== undefined) updateData.totalArrear = parseInt(body.totalArrear) || 0;

    const hasSemChange = semFields.some((f) => body[f] !== undefined);
    if (hasSemChange) {
      const gpas = semFields.map((f) => {
        if (updateData[f] !== undefined) return updateData[f] as number;
        return (existing as unknown as Record<string, number>)[f] || 0;
      });
      updateData.overallGpa = calculateOverallGpa(gpas);
    }

    if (body.additionalData !== undefined) {
      updateData.additionalData = JSON.stringify(body.additionalData);
    }

    const updated = await db.studentRecord.update({
      where: { id },
      data: updateData,
    });

    await db.auditLog.create({
      data: {
        action: 'EDIT',
        entity: 'StudentRecord',
        entityId: id,
        details: JSON.stringify({ changedFields: Object.keys(updateData) }),
      },
    });

    return NextResponse.json({
      success: true,
      data: { ...updated, additionalData: JSON.parse(updated.additionalData || '{}') },
    });
  } catch (error) {
    console.error('Update error:', error);
    return NextResponse.json({ error: 'Failed to update record' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const existing = await db.studentRecord.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 });
    }

    await db.studentRecord.delete({ where: { id } });

    await db.auditLog.create({
      data: {
        action: 'DELETE',
        entity: 'StudentRecord',
        entityId: id,
        details: JSON.stringify({ regNo: existing.regNo }),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json({ error: 'Failed to delete record' }, { status: 500 });
  }
}