// app/api/admin/upload/route.ts
import { NextResponse } from 'next/server';
import path from 'path';
import { open } from 'sqlite';
import sqlite3 from 'sqlite3';
import fs from 'fs/promises';

async function getDB() {
  return open({
    filename: path.join(process.cwd(), 'backend', 'db', 'data.db'),
    driver: sqlite3.Database,
  });
}

// Valid table names and their CSV column mappings
const TABLE_CONFIG: Record<string, { columns: string[]; csvHeaders: string[] }> = {
  programmes_timing: {
    columns: [
      'Programme_ID', 'Vehicle_Code', 'Platform_Name', 'PM_Owner', 'Project_Status',
      'Baseline_Start_Date', 'Baseline_Programme_Kickoff', 'Baseline_Concept_Alignment_Complete',
      'Baseline_Design_Readiness_Achieved', 'Baseline_Build_Preparation_Complete',
      'Baseline_Validation_Phase_Complete', 'Baseline_Production_Readiness_Review',
      'Baseline_Programme_Completion', 'Approved_Programme_Kickoff',
      'Approved_Concept_Alignment_Complete', 'Approved_Design_Readiness_Achieved',
      'Approved_Build_Preparation_Complete', 'Approved_Validation_Phase_Complete',
      'Approved_Production_Readiness_Review', 'Approved_Programme_Completion'
    ],
    csvHeaders: [
      'Programme_ID', 'Vehicle_Code', 'Platform_Name', 'PM_Owner', 'Project_Status',
      'Baseline_Start_Date', 'Baseline_Programme_Kickoff', 'Baseline_Concept_Alignment_Complete',
      'Baseline_Design_Readiness_Achieved', 'Baseline_Build_Preparation_Complete',
      'Baseline_Validation_Phase_Complete', 'Baseline_Production_Readiness_Review',
      'Baseline_Programme_Completion', 'Approved_Programme_Kickoff',
      'Approved_Concept_Alignment_Complete', 'Approved_Design_Readiness_Achieved',
      'Approved_Build_Preparation_Complete', 'Approved_Validation_Phase_Complete',
      'Approved_Production_Readiness_Review', 'Approved_Programme_Completion'
    ],
  },
  feature_readiness: {
    columns: [
      'programme_name', 'vehicle_code', 'platform_name', 'domain',
      'milestone_baseline_status', 'milestone_status', 'assessment_date',
      'target_milestone_date', 'readiness_summary'
    ],
    csvHeaders: [
      'Programme_Name', 'Vehicle_Code', 'Platform_Name', 'Domain',
      'Milestone_Baseline_Status', 'Milestone_Status', 'Assessment_Date',
      'Target_Milestone_Date', 'Readiness_Summary'
    ],
  },
  supplier_readiness: {
    columns: [
      'programme_id', 'vehicle_code', 'platform_name', 'supplier_code',
      'part_number', 'approver_name', 'approver_role', 'psw_status',
      'psw_target_date', 'psw_actual_date', 'psw_variance_days', 'programme_phase'
    ],
    csvHeaders: [
      'Programme_ID', 'Vehicle_Code', 'Platform_Name', 'Supplier_Code',
      'Part_Number', 'Approver_Name', 'Approver_Role', 'PSW_Status',
      'PSW_Target_Date', 'PSW_Actual_Date', 'PSW_Variance_Days', 'Programme_Phase'
    ],
  },
  quality_wcpa: {
    columns: [
      'programme_id', 'vehicle_code', 'platform_name', 'programme_phase',
      'assignee', 'process_owner', 'component', 'concern', 'comment', 'score'
    ],
    csvHeaders: [
      'Programme_ID', 'Vehicle_Code', 'Platform_Name', 'Programme_Phase',
      'Assignee', 'Process_Owner', 'Component', 'Concern', 'Comment', 'Score'
    ],
  },
  waiting_list: {
    columns: ['year', 'month', 'region', 'customers'],
    csvHeaders: ['year', 'month', 'region', 'customers'],
  },
  weekly_waiting_list: {
    columns: ['year', 'week', 'customers_per_week', 'cumulative_total'],
    csvHeaders: ['year', 'week', 'customers_per_week', 'cumulative_total'],
  },
  weekly_data: {
    columns: ['year', 'week', 'actual', 'forecast'],
    csvHeaders: ['Year', 'Week', 'Actual', 'Forecast'],
  },
  build_phase_data: {
    columns: ['phase', 'target', 'actual'],
    csvHeaders: ['Build phase', 'Target', 'Actual'],
  },
  targets_vs_actuals: {
    columns: ['year', 'week', 'target', 'actual'],
    csvHeaders: ['year', 'week', 'target', 'actual'],
  },
};

function parseCSV(text: string): { headers: string[]; rows: string[][] } {
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter(l => l.trim());
  if (lines.length === 0) return { headers: [], rows: [] };

  const headers = lines[0].split(',').map(h => h.trim());
  const rows = lines.slice(1).map(line => {
    // Simple CSV parse (handles basic cases)
    return line.split(',').map(cell => cell.trim());
  });

  return { headers, rows };
}

function parseDateValue(dateStr: string): string {
  if (!dateStr || dateStr.trim() === '') return '';
  // Try DD/MM/YY format
  const match = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (match) {
    const day = match[1].padStart(2, '0');
    const month = match[2].padStart(2, '0');
    let year = match[3];
    if (year.length === 2) year = '20' + year;
    return `${year}-${month}-${day}`;
  }
  return dateStr; // Return as-is if already in YYYY-MM-DD or other format
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const tableName = formData.get('table') as string | null;

    if (!file || !tableName) {
      return NextResponse.json({ error: 'File and table name required' }, { status: 400 });
    }

    if (!TABLE_CONFIG[tableName]) {
      return NextResponse.json({
        error: `Invalid table: ${tableName}`,
        validTables: Object.keys(TABLE_CONFIG),
      }, { status: 400 });
    }

    const config = TABLE_CONFIG[tableName];
    const csvText = await file.text();
    const { headers, rows } = parseCSV(csvText);

    if (rows.length === 0) {
      return NextResponse.json({ error: 'CSV file is empty' }, { status: 400 });
    }

    // Map CSV headers to expected headers (case-insensitive match)
    const headerMap: number[] = [];
    for (const expected of config.csvHeaders) {
      const idx = headers.findIndex(h => h.toLowerCase().replace(/\s+/g, '_') === expected.toLowerCase().replace(/\s+/g, '_'));
      if (idx === -1) {
        return NextResponse.json({
          error: `Missing column: "${expected}"`,
          found: headers,
          expected: config.csvHeaders,
        }, { status: 400 });
      }
      headerMap.push(idx);
    }

    const db = await getDB();

    // Clear existing data
    await db.run(`DELETE FROM ${tableName}`);

    // Insert new data
    const placeholders = config.columns.map(() => '?').join(', ');
    const sql = `INSERT INTO ${tableName} (${config.columns.join(', ')}) VALUES (${placeholders})`;

    let inserted = 0;
    const dateColumns = config.columns.filter(c =>
      c.toLowerCase().includes('date') ||
      c.toLowerCase().includes('baseline_') ||
      c.toLowerCase().includes('approved_')
    );

    for (const row of rows) {
      // Skip rows that are mostly empty
      const values = headerMap.map((csvIdx, colIdx) => {
        const val = row[csvIdx] || '';
        const colName = config.columns[colIdx];

        // Parse dates
        if (dateColumns.includes(colName) && val) {
          return parseDateValue(val);
        }

        // Parse numbers for specific columns
        if (['score', 'psw_variance_days', 'year', 'week', 'month', 'customers',
          'customers_per_week', 'cumulative_total', 'target', 'actual'].includes(colName.toLowerCase())) {
          const num = parseFloat(val);
          if (!isNaN(num)) return num;
        }

        return val;
      });

      // Skip if first column is empty
      if (!values[0] && values[0] !== 0) continue;

      try {
        await db.run(sql, values);
        inserted++;
      } catch (rowErr: any) {
        console.error(`Row insert error: ${rowErr.message}`, values);
      }
    }

    return NextResponse.json({
      success: true,
      table: tableName,
      rowsInserted: inserted,
      rowsInFile: rows.length,
    });
  } catch (err: any) {
    console.error('Upload error:', err?.message, err?.stack);
    return NextResponse.json({ error: err?.message || 'Upload failed' }, { status: 500 });
  }
}
