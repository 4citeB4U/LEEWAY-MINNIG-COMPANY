/*
 * LEEWAY HEADER — DO NOT REMOVE
 * REGION: WORKFORCE.UI.TYPES
 * TAG: WORKFORCE.UI.TYPES.CORE
 * 5WH:
 *   WHAT: Shared TypeScript domain models for executive sections, 16 workspaces, 13 Mining subpages,
 *         3-level progressive disclosure, employees, departments, approvals, and evidence records.
 *   WHY:  Ensure compile-time integrity across the Executive Office, Employee Book, and server contracts.
 *   WHO:  Leonard Lee — The Creator / LeeWay Industries (External Engineering Support Contributor — non-authoritative)
 *   WHERE: /src/types/workforce.ts
 *   WHEN: 2026-12-12
 *   HOW:  Exported union types and interfaces shared across frontend workspaces and data registries.
 * OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
 * AGENTS: [ASSESS, ALIGN, TYPECHECK]
 * AUTHORITY: Governed by LeeWay Canonical Engineering Laws & Permanent Rules R01-R25.
 * LICENSE: PROPRIETARY
 */

export type ExecutiveSectionId =
  | 'office'
  | 'employees'
  | 'departments'
  | 'mining'
  | 'treasury'
  | 'technology';

export type DisclosureLevel = 'executive' | 'department' | 'engineering';

export type PageId =
  | 'overview'
  | 'employees'
  | 'departments'
  | 'tasks'
  | 'reports'
  | 'training'
  | 'performance'
  | 'approvals'
  | 'operations'
  | 'communications'
  | 'models'
  | 'treasury'
  | 'recovery'
  | 'security'
  | 'veritas'
  | 'external';

export type MiningSubpageId =
  | 'mining-overview'
  | 'mining-workers'
  | 'pool-manager'
  | 'bitcoin-wallet'
  | 'revenue-ledger'
  | 'lce-diagnostics'
  | 'resource-matrix'
  | 'mining-security'
  | 'mining-recovery'
  | 'agent-workforce'
  | 'formula-monitor'
  | 'telegram-reports'
  | 'veritas-receipts';

export type DataClassification =
  | 'PROPOSED_CONFIG'
  | 'HISTORICAL_EVIDENCE'
  | 'CURRENT_MEASURED'
  | 'AUTHORIZED_EXECUTION'
  | 'ACTUAL_RESULT'
  | 'INDEPENDENT_ACCEPTANCE'
  | 'UNVERIFIED'
  | 'UNAVAILABLE'
  | 'NOT_CONNECTED'
  | 'NOT_QUALIFIED'
  | 'PENDING';

export type DataMode = 'canonical' | 'fixture';

export interface ProvenanceMetadata {
  sourceAuthority: string;
  observationTimestamp: string;
  executionId: string;
  assignmentId: string;
  evidenceRef: string;
  dataFreshness: 'LIVE' | 'HISTORICAL' | 'STALE' | 'UNAVAILABLE' | 'FIXTURE';
  verificationState: DataClassification;
}

export type EmployeeCategory =
  | 'Executive Intelligence'
  | 'Specialist Agent'
  | 'Digital Worker'
  | 'Autonomous Service Worker';

export interface EmployeeRecord {
  id: string;
  canonicalId: string;
  badgeCode: string;
  name: string;
  occupation: string;
  departmentId: string;
  departmentName: string;
  category: EmployeeCategory;
  avatarVariant: 'executive' | 'employee';
  supervisor: string;
  jobDescription: string;
  currentAssignment: string;
  employmentStatus: 'NOT_ENROLLED' | 'PENDING_ENROLLMENT' | 'SUSPENDED' | 'REVOKED' | 'QUALIFIED_PILOT';
  qualificationStatus: 'NOT_QUALIFIED' | 'IN_TRAINING' | 'PENDING_VERITAS' | 'QUALIFIED';
  authorizedTools: string[];
  approvedSkills: string[];
  modelBinding: {
    modelId: string;
    role: 'Routing' | 'Reasoning' | 'Vision' | 'Unbound';
    gatewayStatus: DataClassification;
  };
  operationalAuthority: string;
  operationalLimits: string;
  memoryNamespace: string;
  revocationState: 'ACTIVE_BOUNDARY' | 'NOT_PROVISIONED' | 'REVOKED';
  worldAvatarRef: string;
  isMiningPilot?: boolean;
  educationStep: number; // 0 to 10
  performanceSummary: string;
  learningHistory: {
    date: string;
    module: string;
    result: DataClassification;
    note: string;
  }[];
  evidenceRecords: {
    id: string;
    type: string;
    status: DataClassification;
    summary: string;
    timestamp: string;
  }[];
  provenance: ProvenanceMetadata;
}

export interface DepartmentRecord {
  id: string;
  index: number;
  name: string;
  grouping: 'Executive' | 'Operational' | 'Shared Services' | 'Pilot' | 'Independent Authority';
  proposedRoles: number;
  directorName: string;
  directorCanonicalId: string;
  missionSummary: string;
  keyRoles: string[];
  dependencies: string[];
  linkedApps: string[];
  qualificationStage: DataClassification;
  isIndependentVeritas?: boolean;
  isMiningCommand?: boolean;
  professionalTools: string[];
  financialImpactSummary: string;
  recoveryPriority: 'Tier 0 — Critical' | 'Tier 1 — High' | 'Tier 2 — Standard';
  securityBoundary: string;
}

export type TaskStatus =
  | 'backlog'
  | 'assigned'
  | 'in_progress'
  | 'blocked'
  | 'awaiting_verification'
  | 'completed'
  | 'recovery_required'
  | 'escalated';

export interface AssignmentRecord {
  id: string;
  title: string;
  owningMission: string;
  assignedEmployeeId: string;
  assignedEmployeeName: string;
  departmentId: string;
  departmentName: string;
  supervisor: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: TaskStatus;
  dueDate: string;
  dependencies: string[];
  authorizedScope: string;
  acceptanceCriteria: string[];
  executionEvidence: string;
  recoveryObligation: string;
  verificationStatus: DataClassification;
  completionReceipt: string;
  classification: DataClassification;
  provenance: ProvenanceMetadata;
}

export interface ApprovalRecord {
  id: string;
  requestNumber: string;
  title: string;
  subtitle: string;
  category:
    | 'Personnel Authority'
    | 'Production Release'
    | 'Financial Proposal'
    | 'Restricted Tool'
    | 'External Obligation'
    | 'Security Exception'
    | 'Department Escalation';
  department: string;
  requestor: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  riskLevel: 'Creator-Only' | 'High' | 'Medium-High' | 'Low-Medium';
  status: 'PENDING_CREATOR' | 'PENDING_VERITAS' | 'BLOCKED_UNAUTHENTICATED' | 'APPROVED' | 'REJECTED';
  creatorOnly: boolean;
  description: string;
  impact: string;
  requestedAction: string;
  dependencyChain: string;
  attachedEvidence: string[];
  approvalPath: { step: string; status: 'DONE' | 'PENDING' | 'REQUIRED' | 'BLOCKED' }[];
  financialBinding?: {
    txType: string;
    destination: string;
    amount: string;
    feeEstimate: string;
    expiryUtc: string;
    replayNonce: string;
    walletMode: 'WATCH_ONLY_NO_SPEND_KEY';
  };
  provenance: ProvenanceMetadata;
}

export interface PlatformServiceRecord {
  id: string;
  name: string;
  category: 'Core Runtime' | 'Compute & Models' | 'Continuity & Hosting' | 'Comms & Verification';
  role: string;
  connectionState: DataClassification;
  discoveryEndpoint: string;
  healthDetail: string;
  lastObservation: string;
  dependencies: string[];
}

export interface LceGroupRecord {
  id: string;
  label: string;
  role: string;
  architectureTier: string;
  targetCapacityPhs: number;
  targetAllocation: string;
  achieved: false;
  executionState: DataClassification;
  historicalBenchmarkNote: string;
  managedByEmployeeId: string;
}

export type TrackStatus = 'DONE' | 'IN_PROGRESS' | 'BLOCKED' | 'NOT_STARTED';

export interface ChecklistItem {
  id: number;
  phase: string;
  phaseRoman: string;
  title: string;
  acceptanceCriteria: string;
  interfaceStatus: TrackStatus;
  componentQualStatus: TrackStatus;
  liveIntegrationStatus: TrackStatus;
  operationalExecStatus: TrackStatus;
  productionAcceptanceStatus: TrackStatus;
  evidenceNote: string;
}

export interface VeritasEvidenceRecord {
  id: string;
  receiptRef: string;
  claimTitle: string;
  category:
    | 'Assignment Receipt'
    | 'Source Verification'
    | 'Runtime Execution'
    | 'Test Result'
    | 'Independent Decision'
    | 'Acceptance Failure'
    | 'Checkpoint';
  recordType: 'HISTORICAL_EVIDENCE' | 'CONTRIBUTOR_OBSERVATION' | 'UNVERIFIED_ASSERTION';
  veritasDecision: 'NOT_RUN' | 'PENDING_INDEPENDENT_REVIEW' | 'REJECTED_BY_SOURCE_AUDIT';
  supportingEvidence: string;
  contradictingEvidence: string;
  custodyHash: string;
  observedAt: string;
  sourceAuthority: string;
}

export interface MasterTabletAppRecord {
  id: string;
  name: string;
  repoPath: string;
  mappedDepartment: string;
  reconciliationStatus: 'OBSERVED_IN_MASTER_TABLET_REPO' | 'PROPOSED_EXPANSION';
}

