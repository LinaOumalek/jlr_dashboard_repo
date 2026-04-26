// app/api/build-phase/route.ts
import { NextResponse } from 'next/server';
import { openDB } from '../../../lib/db';

export async function GET() {
  try {
    const db = await openDB();

    const rows = await db.all(
      `SELECT rowid AS point, phase, target, actual FROM build_phase_data ORDER BY rowid ASC`
    );

    const data = rows.map((row: any) => ({
      point: row.point,
      phase: row.phase,
      target: row.target,
      actual: row.actual,
    }));

    if (!data.length) {
      return NextResponse.json({ error: 'No build phase data found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error('Error fetching build phase data:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
