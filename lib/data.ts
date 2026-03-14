
import { ProjectHealthData, WaitingListData } from './types';

export const PROJECTS: ProjectHealthData[] = [
  {
    id: 'PRG_ATLAS',
    name: 'Atlas NEXUS Programme',
    vehicleCode: 'L460-NX',
    platform: 'ATFORM_NEXUS',
    pmOwner: 'Jamie Taylor',
    readiness: 'Partial',
    supplierRisk: 'Pending',
    projectStatus: 'At Risk',
    milestoneDate: '30/09/26',
    concerns: ['Semiconductor supply constraints', 'Software integration delay in Build 4'],
    detailedConcerns: [
      { id: 'TSK-101', component: 'ECU-77', description: 'Silicon shortage for primary controller', comment: 'Evaluating secondary source in EU', score: 8, assignee: 'Engineering Team', phase: 'Prototype', processOwner: 'Hardware Engineering' },
      { id: 'TSK-102', component: 'Infotainment OS', description: 'Kernel panic in cold weather testing', comment: 'Patch expected by W22', score: 6, assignee: 'Engineering Team', phase: 'Alpha', processOwner: 'Software QA' }
    ],
    timeline: [
      { phase: 'Programme Kickoff', baselineDate: '12/01/24', status: 'Complete' },
      { phase: 'Concept Alignment', baselineDate: '15/06/24', status: 'Complete' },
      { phase: 'Design Readiness', baselineDate: '20/12/24', status: 'Complete' },
      { phase: 'Build Preparation', baselineDate: '30/05/25', status: 'Pending' },
      { phase: 'Validation Phase', baselineDate: '15/01/26', status: 'Pending' },
      { phase: 'Production Review', baselineDate: '10/06/26', status: 'Pending' },
      { phase: 'Programme Completion', baselineDate: '30/09/26', status: 'Pending' }
    ],
    featureAssessments: [
      { domain: 'Infotainment', baselineStatus: 'Alpha', currentStatus: 'Partial', assessmentDate: '01/05/24', targetDate: '30/09/24' },
      { domain: 'Powertrain', baselineStatus: 'Production', currentStatus: 'Ready', assessmentDate: '10/04/24', targetDate: '15/05/24' },
      { domain: 'Body Control', baselineStatus: 'Prototype', currentStatus: 'Not Ready', assessmentDate: '12/05/24', targetDate: '01/12/24' }
    ],
    supplierDetails: [
      { supplierCode: 'A9F3Q', partNumber: 'JLR-99812-A', pswStatus: 'Pending', targetDate: '15/06/24', variance: 12, phase: 'Build 1', approverName: 'Alex Morgan', approverRole: 'Lead Logistics Manager' },
      { supplierCode: 'K2M7A', partNumber: 'JLR-11234-B', pswStatus: 'Approved', targetDate: '01/04/24', actualDate: '28/03/24', variance: -4, phase: 'Build 1', approverName: 'Sarah Jenkins', approverRole: 'Senior SQA' }
    ],
    domains: [
      { name: 'Infotainment', status: 'Partial', summary: 'Core functions validated; integration ongoing' },
      { name: 'Powertrain', status: 'Ready', summary: 'All ML3 requirements satisfied' },
      { name: 'Body', status: 'Not Ready', summary: 'Structural validation still pending' }
    ],
    suppliers: [
      { name: 'Supplier A9F3Q', code: 'A9F3Q', status: 'Pending', approver: 'Alex Morgan' },
      { name: 'Supplier K2M7A', code: 'K2M7A', status: 'Approved', approver: 'Sarah Jenkins' }
    ]
  },
  {
    id: 'PRG_ORION',
    name: 'Orion AXIS Series',
    vehicleCode: 'L461-AX',
    platform: 'LATFORM_AXIS',
    pmOwner: 'Jordan Lee',
    readiness: 'Ready',
    supplierRisk: 'At Risk',
    projectStatus: 'Delayed',
    milestoneDate: '25/09/26',
    concerns: ['Critical path item from Supplier Z9Q2M', 'Late-stage testing capacity'],
    detailedConcerns: [
      { id: 'TSK-201', component: 'Wiring Harness', description: 'Weight variance over target', comment: 'Re-designing connector pins', score: 7, assignee: 'Engineering Team', phase: 'Pre-Production', processOwner: 'Electrical Systems' },
      { id: 'TSK-202', component: 'Brake Actuator', description: 'Thermal runaway in high-cycle testing', comment: 'Materials review scheduled', score: 9, assignee: 'Engineering Team', phase: 'Prototype', processOwner: 'Chassis Engineering' }
    ],
    timeline: [
      { phase: 'Programme Kickoff', baselineDate: '01/01/24', status: 'Complete' },
      { phase: 'Concept Alignment', baselineDate: '01/03/24', status: 'Complete' },
      { phase: 'Design Readiness', baselineDate: '01/06/24', status: 'Pending' },
      { phase: 'Build Preparation', baselineDate: '01/12/24', status: 'Pending' },
      { phase: 'Validation Phase', baselineDate: '01/05/25', status: 'Pending' },
      { phase: 'Production Review', baselineDate: '01/12/25', status: 'Pending' },
      { phase: 'Programme Completion', baselineDate: '25/09/26', status: 'Pending' }
    ],
    featureAssessments: [
      { domain: 'Electrical', baselineStatus: 'Beta', currentStatus: 'Ready', assessmentDate: '15/05/24', targetDate: '20/05/24' },
      { domain: 'ADAS', baselineStatus: 'Alpha', currentStatus: 'Ready', assessmentDate: '10/05/24', targetDate: '25/05/24' }
    ],
    supplierDetails: [
      { supplierCode: 'Z9Q2M', partNumber: 'JLR-AD-001', pswStatus: 'At Risk', targetDate: '01/05/24', variance: 45, phase: 'Beta Test', approverName: 'Michael Ford', approverRole: 'Sourcing Director' }
    ],
    domains: [
      { name: 'Electrical', status: 'Ready', summary: 'Minor gaps identified during review' },
      { name: 'ADAS', status: 'Ready', summary: 'Performance within expected limits' }
    ],
    suppliers: [
      { name: 'Global Tech Z9Q2M', code: 'Z9Q2M', status: 'At Risk', approver: 'Michael Ford' }
    ]
  },
  {
    id: 'PRG_PHOENIX',
    name: 'Phoenix VEGA Evolution',
    vehicleCode: 'L462-VG',
    platform: 'LATFORM_VEGA',
    pmOwner: 'Chris Adams',
    readiness: 'Not Ready',
    supplierRisk: 'Pending',
    projectStatus: 'At Risk',
    milestoneDate: '18/09/26',
    concerns: ['Tooling readiness behind schedule', 'Regulatory certification documentation'],
    detailedConcerns: [
      { id: 'TSK-301', component: 'Door Latches', description: 'Sealing test failure', comment: 'Supplier re-tooling gasket', score: 9, assignee: 'Engineering Team', phase: 'Pre-Production', processOwner: 'Body Engineering' }
    ],
    timeline: [
      { phase: 'Programme Kickoff', baselineDate: '15/02/24', status: 'Complete' },
      { phase: 'Concept Alignment', baselineDate: '15/05/24', status: 'Complete' },
      { phase: 'Design Readiness', baselineDate: '15/09/24', status: 'Pending' },
      { phase: 'Build Preparation', baselineDate: '15/03/25', status: 'Pending' },
      { phase: 'Validation Phase', baselineDate: '15/09/25', status: 'Pending' },
      { phase: 'Production Review', baselineDate: '15/03/26', status: 'Pending' },
      { phase: 'Programme Completion', baselineDate: '18/09/26', status: 'Pending' }
    ],
    featureAssessments: [
      { domain: 'HVAC', baselineStatus: 'Concept', currentStatus: 'Partial', assessmentDate: '20/05/24', targetDate: '01/01/25' },
      { domain: 'Steering', baselineStatus: 'Prototype', currentStatus: 'Ready', assessmentDate: '05/05/24', targetDate: '10/05/24' }
    ],
    supplierDetails: [
      { supplierCode: 'Q9A2M', partNumber: 'JLR-ST-99', pswStatus: 'Pending', targetDate: '30/05/24', variance: 5, phase: 'Initial Build', approverName: 'Linda Thompson', approverRole: 'Engineering Lead' }
    ],
    domains: [
      { name: 'HVAC', status: 'Partial', summary: 'Early development phase ongoing' },
      { name: 'Steering', status: 'Ready', summary: 'Steering functions validated' }
    ],
    suppliers: [
      { name: 'Precision Q9A2M', code: 'Q9A2M', status: 'Pending', approver: 'Linda Thompson' }
    ]
  },
  {
    id: 'PRG_TITAN',
    name: 'Titan DELTA Platform',
    vehicleCode: 'L463-DL',
    platform: 'ATFORM_DELTA',
    pmOwner: 'Robin Scott',
    readiness: 'Ready',
    supplierRisk: 'Approved',
    projectStatus: 'On Track',
    milestoneDate: '30/10/26',
    concerns: ['Logistics cost variance', 'None'],
    detailedConcerns: [
      { id: 'TSK-401', component: 'Chassis Castings', description: 'Logistics delay from China', comment: 'Rerouted via rail', score: 3, assignee: 'Engineering Team', phase: 'Concept', processOwner: 'Supply Chain' }
    ],
    timeline: [
      { phase: 'Programme Kickoff', baselineDate: '01/03/24', status: 'Complete' },
      { phase: 'Concept Alignment', baselineDate: '01/07/24', status: 'Pending' },
      { phase: 'Design Readiness', baselineDate: '01/11/24', status: 'Pending' },
      { phase: 'Build Preparation', baselineDate: '01/03/25', status: 'Pending' },
      { phase: 'Validation Phase', baselineDate: '01/09/25', status: 'Pending' },
      { phase: 'Production Review', baselineDate: '01/03/26', status: 'Pending' },
      { phase: 'Programme Completion', baselineDate: '30/10/26', status: 'Pending' }
    ],
    featureAssessments: [
      { domain: 'Chassis', baselineStatus: 'Prototype', currentStatus: 'Not Ready', assessmentDate: '12/05/24', targetDate: '15/12/24' },
      { domain: 'Lighting', baselineStatus: 'Production', currentStatus: 'Ready', assessmentDate: '01/05/24', targetDate: '05/05/24' }
    ],
    supplierDetails: [
      { supplierCode: '9A7QF', partNumber: 'JLR-CH-X', pswStatus: 'Approved', targetDate: '25/04/24', actualDate: '24/04/24', variance: -1, phase: 'Proto 1', approverName: 'James Riley', approverRole: 'Procurement Specialist' }
    ],
    domains: [
      { name: 'Chassis', status: 'Not Ready', summary: 'Concept validation not complete' },
      { name: 'Lighting', status: 'Ready', summary: 'Alignment targets achieved' }
    ],
    suppliers: [
      { name: 'Titan Core 9A7QF', code: '9A7QF', status: 'Approved', approver: 'James Riley' }
    ]
  }
];

export const WAITING_LISTS: WaitingListData[] = [
  {
    year: 2023,
    totalTarget: 87000,
    regions: [
      { region: 'UK', data: [980, 910, 1050, 1120, 1010, 1080, 1030, 1060, 1090, 1040, 1070, 1110], total: 12550 },
      { region: 'NA', data: [1210, 1180, 1260, 1290, 1310, 1270, 1300, 1280, 1295, 1260, 1275, 1300], total: 15230 },
      { region: 'ASIA', data: [1450, 1420, 1480, 1510, 1530, 1500, 1520, 1540, 1515, 1495, 1525, 1550], total: 18535 },
      { region: 'Europe', data: [1090, 1060, 1120, 1150, 1170, 1140, 1160, 1180, 1155, 1135, 1165, 1190], total: 13715 },
      { region: 'Overseas', data: [890, 860, 910, 940, 960, 930, 950, 970, 945, 925, 955, 980], total: 11867 }
    ],
    weeklyStats: [
      { week: 1, customers: 1102, totalWaitingList: 1102 },
      { week: 2, customers: 1245, totalWaitingList: 2347 },
      { week: 3, customers: 1318, totalWaitingList: 3665 },
      { week: 4, customers: 1401, totalWaitingList: 5066 },
      { week: 5, customers: 1512, totalWaitingList: 6578 },
      { week: 6, customers: 1289, totalWaitingList: 7867 },
      { week: 7, customers: 1366, totalWaitingList: 9233 },
      { week: 8, customers: 1421, totalWaitingList: 10654 },
      { week: 9, customers: 1508, totalWaitingList: 12162 },
      { week: 10, customers: 1332, totalWaitingList: 13494 },
      { week: 11, customers: 1419, totalWaitingList: 14913 },
      { week: 12, customers: 1475, totalWaitingList: 16388 },
      { week: 13, customers: 1286, totalWaitingList: 17674 },
      { week: 14, customers: 1398, totalWaitingList: 19072 },
      { week: 15, customers: 1456, totalWaitingList: 20528 },
      { week: 16, customers: 1512, totalWaitingList: 22040 },
      { week: 17, customers: 1344, totalWaitingList: 23384 },
      { week: 18, customers: 1478, totalWaitingList: 24862 },
      { week: 19, customers: 1536, totalWaitingList: 26398 },
      { week: 20, customers: 1421, totalWaitingList: 27819 },
      { week: 21, customers: 1502, totalWaitingList: 29321 },
      { week: 22, customers: 1287, totalWaitingList: 30608 },
      { week: 23, customers: 1399, totalWaitingList: 32007 },
      { week: 24, customers: 1445, totalWaitingList: 33452 }
    ]
  }
];
