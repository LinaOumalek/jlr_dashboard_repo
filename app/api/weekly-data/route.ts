// app/api/weekly-data/route.ts
import { NextResponse } from 'next/server';
import { openDB } from '../../../lib/db';

export async function GET(request: Request) {
  try {
    const db = await openDB();

    const url = new URL(request.url);
    const yearParam = url.searchParams.get('year');
    const year = yearParam ? parseInt(yearParam) : 2024;

    const rows = await db.all(
      `SELECT week, actual, forecast FROM weekly_data WHERE year = ? ORDER BY rowid ASC`,
      [year]
    );

    // Strip the '%' sign and convert to numbers
    const data = rows.map((row: any) => ({
      week: row.week,
      actual: parseFloat(String(row.actual).replace('%', '')),
      forecast: parseFloat(String(row.forecast).replace('%', '')),
    }));

    if (!data.length) {
      return NextResponse.json({ error: `No weekly data found for year ${year}` }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error('Error fetching weekly data:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
