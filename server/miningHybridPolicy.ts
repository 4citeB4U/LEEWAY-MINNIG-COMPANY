/*
LEEWAY HEADER — DO NOT REMOVE
REGION: WORKFORCE.SERVER.MINING.POLICY
TAG: LEEWAY.MINING.HYBRID.POLICY.V1
5WH:
  WHAT: Mining-only 80/20 workload allocation and physical accelerator admission policy
  WHY: Enforce LeeWay GPU primacy while keeping physical acceleration isolated and revocable
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: server/miningHybridPolicy.ts
  WHEN: 2026-12-12
  HOW: Uses eligible scheduled work slices as the measurable accounting unit and denies
        admission unless department, tenant, authorization, health, isolation and revocation gates pass
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-worker-scheduler, agent-security-ciso, agent-compliance-veritas
AUTHORITY: Leonard Lee — The Creator / 4citeB4U/LEEWAY-MINNIG-COMPANY
LICENSE: PROPRIETARY
*/

export type MiningHybridExecutionTarget = 'LEEWAY_GPU' | 'OPTIONAL_PHYSICAL_GPU';

export interface MiningHybridAllocation {
  accountingUnit: 'ELIGIBLE_SCHEDULED_WORK_SLICE';
  totalEligibleSlices: number;
  leewayGpuSlices: number;
  optionalPhysicalGpuSlices: number;
  maxPhysicalGpuPercent: 20;
  minLeewayGpuPercent: 80;
  noThroughputClaim: true;
}

export interface MiningHybridAdmission {
  companyId: string;
  tenantId: string;
  workloadId: string;
  scope: 'LEEWAY_MINING';
  securityClassification: 'MINING_ISOLATED';
  resourceAuthorizationId: string;
  resourcePermissionValid: boolean;
  forgedAuthorizationDetected: boolean;
  revoked: boolean;
  deviceOnline: boolean;
  identityAuthenticated: boolean;
  healthAcceptable: boolean;
  miningIsolationDemonstrated: boolean;
  runtimeAdmitted: boolean;
}

export function allocateMiningHybridSlices(
  totalEligibleSlices: number,
  physicalGpuAvailable: boolean
): MiningHybridAllocation {
  if (!Number.isSafeInteger(totalEligibleSlices) || totalEligibleSlices < 0) {
    throw new RangeError('totalEligibleSlices must be a non-negative safe integer');
  }

  const leewayGpuSlices = Math.ceil(totalEligibleSlices * 0.8);
  const optionalPhysicalGpuSlices = physicalGpuAvailable
    ? Math.min(totalEligibleSlices - leewayGpuSlices, Math.floor(totalEligibleSlices * 0.2))
    : 0;

  return {
    accountingUnit: 'ELIGIBLE_SCHEDULED_WORK_SLICE',
    totalEligibleSlices,
    leewayGpuSlices: totalEligibleSlices - optionalPhysicalGpuSlices,
    optionalPhysicalGpuSlices,
    maxPhysicalGpuPercent: 20,
    minLeewayGpuPercent: 80,
    noThroughputClaim: true,
  };
}

export function admitOptionalMiningPhysicalGpu(
  admission: MiningHybridAdmission
): { admitted: true; target: 'OPTIONAL_PHYSICAL_GPU' } | { admitted: false; reasonCode: string } {
  if (
    admission.companyId !== 'LEEWAY_MINING_COMPANY'
  ) {
    return { admitted: false, reasonCode: 'PHYSICAL_GPU_MINING_SCOPE_DENIED' };
  }
  if (admission.tenantId.length === 0 || admission.scope !== 'LEEWAY_MINING') {
    return { admitted: false, reasonCode: 'MINING_TENANT_SCOPE_MISSING' };
  }
  if (admission.securityClassification !== 'MINING_ISOLATED') {
    return { admitted: false, reasonCode: 'MINING_ISOLATION_NOT_AUTHORIZED' };
  }
  if (
    !admission.resourceAuthorizationId ||
    !admission.resourcePermissionValid ||
    admission.forgedAuthorizationDetected
  ) {
    return { admitted: false, reasonCode: 'RESOURCE_AUTHORIZATION_INVALID' };
  }
  if (admission.revoked) {
    return { admitted: false, reasonCode: 'RESOURCE_PERMISSION_REVOKED' };
  }
  if (!admission.deviceOnline) {
    return { admitted: false, reasonCode: 'PHYSICAL_GPU_OFFLINE' };
  }
  if (!admission.identityAuthenticated) {
    return { admitted: false, reasonCode: 'PHYSICAL_GPU_IDENTITY_UNVERIFIED' };
  }
  if (!admission.healthAcceptable) {
    return { admitted: false, reasonCode: 'PHYSICAL_GPU_HEALTH_UNACCEPTABLE' };
  }
  if (!admission.miningIsolationDemonstrated) {
    return { admitted: false, reasonCode: 'PHYSICAL_GPU_ISOLATION_UNPROVEN' };
  }
  if (!admission.runtimeAdmitted) {
    return { admitted: false, reasonCode: 'RUNTIME_ADMISSION_REQUIRED' };
  }

  return { admitted: true, target: 'OPTIONAL_PHYSICAL_GPU' };
}
