import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const updated = await db.savedFilter.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.filterData !== undefined && { filterData: typeof body.filterData === 'string' ? body.filterData : JSON.stringify(body.filterData) }),
        ...(body.isPinned !== undefined && { isPinned: body.isPinned }),
      },
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Update saved filter error:', error);
    return NextResponse.json({ error: 'Failed to update saved filter' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.savedFilter.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete saved filter error:', error);
    return NextResponse.json({ error: 'Failed to delete saved filter' }, { status: 500 });
  }
}