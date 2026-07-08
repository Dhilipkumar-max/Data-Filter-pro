import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const filters = await db.savedFilter.findMany({
      orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
    });
    return NextResponse.json({ data: filters });
  } catch (error) {
    console.error('Saved filters error:', error);
    return NextResponse.json({ error: 'Failed to fetch saved filters' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, description, filterData, isPinned } = await request.json();
    if (!name || !filterData) {
      return NextResponse.json({ error: 'Name and filter data are required' }, { status: 400 });
    }

    const filter = await db.savedFilter.create({
      data: {
        name,
        description: description || '',
        filterData: typeof filterData === 'string' ? filterData : JSON.stringify(filterData),
        isPinned: isPinned || false,
      },
    });

    return NextResponse.json({ success: true, data: filter });
  } catch (error) {
    console.error('Create saved filter error:', error);
    return NextResponse.json({ error: 'Failed to create saved filter' }, { status: 500 });
  }
}