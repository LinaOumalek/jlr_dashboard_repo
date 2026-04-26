// app/api/projects/route.ts
import { NextResponse } from 'next/server';
import { openDB } from '../../../lib/db';

// ─── Helpers ────────────────────────────────────────────

function normalizeReadiness(value: string | null): 'Ready' | 'Partial' | 'Not Ready' {
  if (!value) return 'Not Ready';
  const v = value.toUpperCase();
  if (['READY', 'COMPLETE', 'DONE', 'ACHIEVED'].includes(v)) return 'Ready';
  if (['PARTIAL', 'IN_PROGRESS', 'IN PROGRESS', 'ONGOING'].includes(v)) return 'Partial';
  return 'Not Ready';
}

function computeSupplierRisk(variances: number[]): 'Approved' | 'Pending' | 'At Risk' {
  if (!variances.length) return 'Approved';
  const maxDelay = Math.max(...variances);
  if (maxDelay > 10) return 'At Risk';
  if (maxDelay > 0) return 'Pending';
  return 'Approved';
}

function statusPriority(status: 'Ready' | 'Partial' | 'Not Ready'): number {
  if (status === 'Not Ready') return 2;
  if (status === 'Partial') return 1;
  return 0;
}

function computeOverallReadiness(features: any[]): 'Ready' | 'Partial' | 'Not Ready' {
  if (!features.length) return 'Not Ready';
  const statuses = features.map((f: any) => normalizeReadiness(f.milestone_status));
  if (statuses.every(s => s === 'Ready')) return 'Ready';
  if (statuses.some(s => s === 'Not Ready')) return 'Not Ready';
  return 'Partial';
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '';
  // DB stores as YYYY-MM-DD, convert to DD/MM/YY
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const yy = parts[0].slice(2);
    return `${parts[2]}/${parts[1]}/${yy}`;
  }
  return dateStr;
}

function milestoneStatus(baselineDate: string | null, approvedDate: string | null): 'Complete' | 'Pending' | 'Overdue' {
  if (!baselineDate || !approvedDate) return 'Pending';
  const now = new Date();
  const approved = new Date(approvedDate);
  const baseline = new Date(baselineDate);
  if (approved <= now) return 'Complete';
  if (approved > baseline) return 'Overdue';
  return 'Pending';
}

// ─── Main Handler ────────────────────────────────────────

export async function GET() {
  try {
    const db = await openDB();

    // 1. Get all programmes (deduplicated by Programme_ID — pick first vehicle per programme)
    const allProgrammes = await db.all(`
      SELECT * FROM programmes_timing ORDER BY Programme_ID, Vehicle_Code
    `);

    // 2. Build feature map (programme_name → array of features across ALL vehicles)
    const featureRows = await db.all(`SELECT * FROM feature_readiness`);
    const featuresByProgramme: Record<string, any[]> = {};
    for (const row of featureRows) {
      const prog = row.programme_name; // programme_name in feature_readiness = Programme_ID
      if (!featuresByProgramme[prog]) featuresByProgramme[prog] = [];
      featuresByProgramme[prog].push(row);
    }

    // 3. Build supplier map (programme_id → array of suppliers)
    const supplierRows = await db.all(`SELECT * FROM supplier_readiness`);
    const suppliersByProgramme: Record<string, any[]> = {};
    for (const row of supplierRows) {
      const pid = row.programme_id;
      if (!suppliersByProgramme[pid]) suppliersByProgramme[pid] = [];
      suppliersByProgramme[pid].push(row);
    }

    // 4. Build concerns map (programme_id → array of concerns)
    const wcpaRows = await db.all(`SELECT * FROM quality_wcpa`);
    const concernsByProgramme: Record<string, any[]> = {};
    for (const row of wcpaRows) {
      const pid = row.programme_id;
      if (!concernsByProgramme[pid]) concernsByProgramme[pid] = [];
      concernsByProgramme[pid].push(row);
    }

    // 5. Deduplicate programmes by Programme_ID (group vehicles under one programme)
    const programmeMap: Record<string, any[]> = {};
    for (const row of allProgrammes) {
      if (!programmeMap[row.Programme_ID]) programmeMap[row.Programme_ID] = [];
      programmeMap[row.Programme_ID].push(row);
    }

    // 6. Build result
    const result = [];

    for (const [programmeId, vehicles] of Object.entries(programmeMap)) {
      const primary = vehicles[0]; // Use first vehicle as primary representative
      const vehicleCode = primary.Vehicle_Code;

      // ── Readiness (aggregated across ALL vehicles in this programme) ──
      const allFeatures = featuresByProgramme[programmeId] || [];
      const readiness = computeOverallReadiness(allFeatures);

      // ── Supplier Risk ──
      const supplierList = suppliersByProgramme[programmeId] || [];
      const variances = supplierList.map((s: any) => s.psw_variance_days || 0);
      const supplierRisk = computeSupplierRisk(variances);

      // ── Concerns (exec-level) ──
      const concerns = (concernsByProgramme[programmeId] || []).map((c: any) => ({
        concern: c.concern,
        comment: c.comment,
        score: c.score,
      }));

      // ── Detailed Concerns (manager-level) ──
      const detailedConcerns = (concernsByProgramme[programmeId] || []).map((c: any, i: number) => ({
        id: `TSK-${programmeId}-${i + 1}`,
        component: c.component,
        description: c.concern,
        comment: c.comment,
        score: c.score,
        assignee: c.assignee,
        phase: c.programme_phase,
        processOwner: c.process_owner,
      }));

      // ── Timeline ──
      const timeline = [
        { phase: 'Programme Kickoff', baselineDate: formatDate(primary.Baseline_Programme_Kickoff), status: milestoneStatus(primary.Baseline_Programme_Kickoff, primary.Approved_Programme_Kickoff) },
        { phase: 'Concept Alignment', baselineDate: formatDate(primary.Baseline_Concept_Alignment_Complete), status: milestoneStatus(primary.Baseline_Concept_Alignment_Complete, primary.Approved_Concept_Alignment_Complete) },
        { phase: 'Design Readiness', baselineDate: formatDate(primary.Baseline_Design_Readiness_Achieved), status: milestoneStatus(primary.Baseline_Design_Readiness_Achieved, primary.Approved_Design_Readiness_Achieved) },
        { phase: 'Build Preparation', baselineDate: formatDate(primary.Baseline_Build_Preparation_Complete), status: milestoneStatus(primary.Baseline_Build_Preparation_Complete, primary.Approved_Build_Preparation_Complete) },
        { phase: 'Validation Phase', baselineDate: formatDate(primary.Baseline_Validation_Phase_Complete), status: milestoneStatus(primary.Baseline_Validation_Phase_Complete, primary.Approved_Validation_Phase_Complete) },
        { phase: 'Production Review', baselineDate: formatDate(primary.Baseline_Production_Readiness_Review), status: milestoneStatus(primary.Baseline_Production_Readiness_Review, primary.Approved_Production_Readiness_Review) },
        { phase: 'Programme Completion', baselineDate: formatDate(primary.Baseline_Programme_Completion), status: milestoneStatus(primary.Baseline_Programme_Completion, primary.Approved_Programme_Completion) },
      ];

      // ── Feature Assessments (all vehicles in this programme, deduplicated by domain) ──
      const featureAssessments = allFeatures.map((f: any) => ({
        domain: f.domain,
        baselineStatus: f.milestone_baseline_status,
        currentStatus: normalizeReadiness(f.milestone_status),
        assessmentDate: formatDate(f.assessment_date),
        targetDate: formatDate(f.target_milestone_date),
      }));

      // ── Domains (deduplicated summary — one entry per unique domain) ──
      const domainMap: Record<string, { name: string; status: 'Ready' | 'Partial' | 'Not Ready'; summary: string }> = {};
      for (const f of allFeatures) {
        const domain = f.domain;
        const status = normalizeReadiness(f.milestone_status);
        // Keep the worst status per domain (Not Ready > Partial > Ready)
        if (!domainMap[domain] || statusPriority(status) > statusPriority(domainMap[domain].status)) {
          domainMap[domain] = {
            name: domain,
            status,
            summary: f.readiness_summary || '',
          };
        }
      }
      const domains = Object.values(domainMap);

      // ── Supplier Details ──
      const supplierDetails = supplierList.map((s: any) => ({
        supplierCode: s.supplier_code,
        partNumber: s.part_number,
        pswStatus: s.psw_status as 'Approved' | 'Pending' | 'At Risk',
        targetDate: formatDate(s.psw_target_date),
        actualDate: formatDate(s.psw_actual_date),
        variance: s.psw_variance_days || 0,
        phase: s.programme_phase,
        approverName: s.approver_name,
        approverRole: s.approver_role,
      }));

      // ── Suppliers (summary) ──
      const suppliers = supplierList
        .filter((s: any, i: number, arr: any[]) => arr.findIndex((x: any) => x.supplier_code === s.supplier_code) === i)
        .map((s: any) => ({
          name: `Supplier ${s.supplier_code}`,
          code: s.supplier_code,
          status: s.psw_status as 'Approved' | 'Pending' | 'At Risk',
          approver: s.approver_name,
        }));

      result.push({
        id: programmeId,
        name: `${programmeId.replace('PRG_', '')} ${primary.Platform_Name.replace('PLATFORM_', '')} Programme`,
        vehicleCode,
        platform: primary.Platform_Name,
        pmOwner: primary.PM_Owner,
        readiness,
        supplierRisk,
        projectStatus: primary.Project_Status as 'On Track' | 'At Risk' | 'Delayed',
        milestoneDate: formatDate(primary.Baseline_Programme_Completion),
        concerns,
        detailedConcerns,
        timeline,
        featureAssessments,
        supplierDetails,
        domains,
        suppliers,
      });
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error('Error fetching projects:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
