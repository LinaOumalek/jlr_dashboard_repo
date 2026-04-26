// app/api/customer-goals/route.ts
import { NextResponse } from 'next/server';
import { openDB } from '../../../lib/db';

export async function GET(request: Request) {
    try {
        const db = await openDB();

        // 1. Get year from query params (default to 2026)
        const url = new URL(request.url);
        const yearParam = url.searchParams.get('year');
        const year = yearParam ? parseInt(yearParam) : 2025;

        // 2. Query weekly_waiting_list table for the "Weekly Search" view
        const weeklyStats = await db.all(`
      SELECT 
        week, 
        customers_per_week AS customers, 
        cumulative_total AS totalWaitingList
      FROM weekly_waiting_list
      WHERE year = ?
      ORDER BY week ASC
    `, [year]);

        // 3. Query waiting_list table for the "Monthly Analysis" view
        const regionalRaw = await db.all(`
      SELECT 
        region, 
        month, 
        customers
      FROM waiting_list
      WHERE year = ?
    `, [year]);
        console.log('DEBUG year:', year);
        console.log('DEBUG regionalRaw:', JSON.stringify(regionalRaw));
        // 4. Transform Regional Data into the required structure (RegionalData[])
        // We need to group the flat SQL rows into an array of 12 months per region
        const regionsMap: Record<string, { region: string; data: number[]; total: number }> = {};

        regionalRaw.forEach((row: any) => {
            if (!regionsMap[row.region]) {
                regionsMap[row.region] = {
                    region: row.region,
                    data: Array(12).fill(0), // Initialize Jan-Dec with 0
                    total: 0
                };
            }

            // month is 1-indexed in your table (1=Jan, 12=Dec)
            // data array is 0-indexed (0=Jan, 11=Dec)
            const monthIdx = Number(row.month) - 1;
            if (monthIdx >= 0 && monthIdx < 12) {
                regionsMap[row.region].data[monthIdx] = Number(row.customers);
                regionsMap[row.region].total += Number(row.customers);
            }
        });

        const regions = Object.values(regionsMap);

        // 5. Basic Validation
        if (!weeklyStats.length && !regions.length) {
            return NextResponse.json({ error: `No data found for year ${year}` }, { status: 404 });
        }

        // 6. Fixed target for % progress KPI (as requested)
        const totalTarget = 87000;

        // 7. Return the data in the WaitingListData format
        return NextResponse.json({
            year,
            totalTarget,
            regions,
            weeklyStats
        });

    } catch (err) {
        console.error("Error fetching customer goals:", err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

