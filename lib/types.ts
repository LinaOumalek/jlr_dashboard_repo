
export enum UserRole {
  EXECUTIVE = 'EXECUTIVE',
  MANAGER = 'MANAGER',
  ENGINEER = 'ENGINEER',
  ADMIN = 'ADMIN'
}

export interface LoginFormData {
  email: string;
  password: string;
  role: UserRole | '';
}

export interface ValidationErrors {
  email?: string;
  password?: string;
  role?: string;
}

export type ReadinessStatus = 'Ready' | 'Partial' | 'Not Ready';
export type SupplierStatus = 'Approved' | 'Pending' | 'At Risk';
export type ProjectStatus = 'On Track' | 'At Risk' | 'Delayed';

export interface TimelineMilestone {
  phase: string;
  baselineDate: string;
  actualDate?: string;
  status: 'Complete' | 'Pending' | 'Overdue';
}

export interface FeatureAssessment {
  domain: string;
  baselineStatus: string;
  currentStatus: ReadinessStatus;
  assessmentDate: string;
  targetDate: string;
}

export interface SupplierReadinessDetail {
  supplierCode: string;
  partNumber: string;
  pswStatus: SupplierStatus;
  targetDate: string;
  actualDate?: string;
  variance: number; // days
  phase: string;
  approverName: string;
  approverRole: string;
}

export interface ProjectConcern {
  id: string;
  component: string;
  description: string;
  comment: string;
  score: number; // 1-10
  assignee: string;
  phase: string;
  processOwner: string;
}

export interface ProjectHealthData {
  id: string;
  name: string;
  vehicleCode: string;
  platform: string;
  pmOwner: string;
  readiness: ReadinessStatus;
  supplierRisk: SupplierStatus;
  projectStatus: ProjectStatus;
  milestoneDate: string;
  concerns: {
  concern: string;
  comment: string;
  score: number;
}[]; // for exec brief
  detailedConcerns: ProjectConcern[]; // for manager brief
  timeline: TimelineMilestone[];
  featureAssessments: FeatureAssessment[];
  supplierDetails: SupplierReadinessDetail[];
  domains: {
    name: string;
    status: ReadinessStatus;
    summary: string;
  }[];
  suppliers: {
    name: string;
    code: string;
    status: SupplierStatus;
    approver: string;
  }[];
}

export interface WeeklyData {
  week: number;
  customers: number;
  totalWaitingList: number;
}

export interface RegionalData {
  region: string;
  data: number[]; // Jan to Dec
  total: number;
}

export interface WaitingListData {
  year: number;
  regions: RegionalData[];
  weeklyStats: WeeklyData[];
  totalTarget: number;
}
