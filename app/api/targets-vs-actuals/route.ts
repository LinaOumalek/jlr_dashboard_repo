// app/api/targets-vs-actuals/route.ts
import { NextResponse } from 'next/server';
import { openDB } from '../../../lib/db';

export async function GET(request: Request) {
  try {
    const db = await openDB();

    const url = new URL(request.url);
    const yearParam = url.searchParams.get('year');
    const year = yearParam ? parseInt(yearParam) : 2024;

    const rows = await db.all(
      `SELECT week, target, actual FROM targets_vs_actuals WHERE year = ? ORDER BY week ASC`,
      [year]
    );

    const data = rows.map((row: any) => ({
      week: `wk${row.week}`,
      target: row.target,
      actual: row.actual,
    }));

    if (!data.length) {
      return NextResponse.json({ error: `No targets vs actuals data for year ${year}` }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error('Error fetching targets vs actuals:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
