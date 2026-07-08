import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const totalRecords = await db.studentRecord.count();

    const agg = await db.studentRecord.aggregate({
      _avg: { overallGpa: true, tenPercentage: true, twelvePercentage: true },
      _max: { overallGpa: true },
      _min: { overallGpa: true },
    });

    const placedCount = await db.studentRecord.count({ where: { placed: { not: '' } } });
    const unplacedCount = totalRecords - placedCount;

    const deptResult = await db.$queryRawUnsafe(
      `SELECT department as name, COUNT(*) as count FROM StudentRecord WHERE department != '' GROUP BY department ORDER BY count DESC`
    ) as Array<{ name: string; count: number }>;

    const genderResult = await db.$queryRawUnsafe(
      `SELECT gender as name, COUNT(*) as count FROM StudentRecord WHERE gender != '' GROUP BY gender ORDER BY count DESC`
    ) as Array<{ name: string; count: number }>;

    const placementResult = await db.$queryRawUnsafe(
      `SELECT CASE WHEN placed != '' THEN 'Placed' ELSE 'Not Placed' END as name, COUNT(*) as count FROM StudentRecord GROUP BY CASE WHEN placed != '' THEN 'Placed' ELSE 'Not Placed' END`
    ) as Array<{ name: string; count: number }>;

    const arrearResult = await db.$queryRawUnsafe(
      `SELECT CASE WHEN currentArrear > 0 AND historyOfArrear > 0 THEN 'Both' WHEN currentArrear > 0 THEN 'Current Only' WHEN historyOfArrear > 0 THEN 'History Only' ELSE 'No Arrears' END as name, COUNT(*) as count FROM StudentRecord GROUP BY CASE WHEN currentArrear > 0 AND historyOfArrear > 0 THEN 'Both' WHEN currentArrear > 0 THEN 'Current Only' WHEN historyOfArrear > 0 THEN 'History Only' ELSE 'No Arrears' END ORDER BY count DESC`
    ) as Array<{ name: string; count: number }>;

    const gpaResult = await db.$queryRawUnsafe(
      `SELECT CASE WHEN overallGpa >= 9 THEN '9.0+' WHEN overallGpa >= 8 THEN '8.0-8.99' WHEN overallGpa >= 7 THEN '7.0-7.99' WHEN overallGpa >= 6 THEN '6.0-6.99' WHEN overallGpa > 0 THEN 'Below 6.0' ELSE 'N/A' END as range, COUNT(*) as count FROM StudentRecord GROUP BY CASE WHEN overallGpa >= 9 THEN '9.0+' WHEN overallGpa >= 8 THEN '8.0-8.99' WHEN overallGpa >= 7 THEN '7.0-7.99' WHEN overallGpa >= 6 THEN '6.0-6.99' WHEN overallGpa > 0 THEN 'Below 6.0' ELSE 'N/A' END ORDER BY MIN(overallGpa) DESC`
    ) as Array<{ range: string; count: number }>;

    const maleCount = await db.studentRecord.count({ where: { gender: { in: ['Male', 'M', 'male', 'm'] } } });
    const femaleCount = await db.studentRecord.count({ where: { gender: { in: ['Female', 'F', 'female', 'f'] } } });
    const currentArrearCount = await db.studentRecord.count({ where: { currentArrear: { gt: 0 } } });
    const historyArrearCount = await db.studentRecord.count({ where: { historyOfArrear: { gt: 0 } } });

    const result = {
      totalRecords: Number(totalRecords),
      avgGpa: Math.round((agg._avg.overallGpa || 0) * 100) / 100,
      highestGpa: Math.round((agg._max.overallGpa || 0) * 100) / 100,
      lowestGpa: Math.round((agg._min.overallGpa || 0) * 100) / 100,
      placedCount: Number(placedCount),
      unplacedCount: Number(unplacedCount),
      departmentCount: deptResult.length,
      maleCount: Number(maleCount),
      femaleCount: Number(femaleCount),
      currentArrearCount: Number(currentArrearCount),
      historyArrearCount: Number(historyArrearCount),
      departmentDistribution: deptResult.map(d => ({ name: d.name, count: Number(d.count) })),
      placementDistribution: placementResult.map(d => ({ name: d.name, count: Number(d.count) })),
      genderDistribution: genderResult.map(d => ({ name: d.name, count: Number(d.count) })),
      arrearDistribution: arrearResult.map(d => ({ name: d.name, count: Number(d.count) })),
      gpaDistribution: gpaResult.map(d => ({ range: d.range, count: Number(d.count) })),
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('Dashboard error:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard stats' }, { status: 500 });
  }
}