import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { importId } = await request.json();
    if (!importId) {
      return NextResponse.json({ error: 'Import ID is required' }, { status: 400 });
    }

    const importRecord = await db.importHistory.findUnique({ where: { id: importId } });
    if (!importRecord) {
      return NextResponse.json({ error: 'Import record not found' }, { status: 404 });
    }

    const deleted = await db.studentRecord.deleteMany({ where: { importId } });

    await db.importHistory.update({
      where: { id: importId },
      data: { status: 'rolled_back' },
    });

    await db.auditLog.create({
      data: {
        action: 'ROLLBACK_IMPORT',
        entity: 'ImportHistory',
        entityId: importId,
        details: JSON.stringify({ fileName: importRecord.fileName, deletedCount: deleted.count }),
      },
    });

    return NextResponse.json({ success: true, deleted: deleted.count });
  } catch (error) {
    console.error('Rollback error:', error);
    return NextResponse.json({ error: 'Failed to rollback import' }, { status: 500 });
  }
}