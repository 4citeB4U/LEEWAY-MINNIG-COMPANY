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
  verifiedIdentity: {
    source: 'ZITADEL_ROOT_OF_TRUST';
    tenantId: string;
    principalSub: string;
    active: true;
  };
  runtimeEvidence: {
    source: 'RUNTIME_FABRIC';
    admitted: true;
    mandateId: string;
  };
  resourceGovernorEvidence: {
    source: 'LEEWAY_RESOURCE_GOVERNOR';
    authorizationId: string;
    permissionStatus: 'ACTIVE';
    revocationStatus: 'NOT_REVOKED' | 'REVOKED';
  };
  securityMatrixEvidence: {
    source: 'LEEWAY_SECURITY_MATRIX';
    classification: 'MINING_ISOLATED';
    isolationVerified: true;
  };
  deviceEvidence: {
    source: 'LEEWAY_DEVICE_BRIDGE';
    deviceId: string;
    online: true;
    identityAuthenticated: true;
    healthStatus: 'ACCEPTABLE';
  };
  workloadId: string;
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
    admission.verifiedIdentity.source !== 'ZITADEL_ROOT_OF_TRUST' ||
    !admission.verifiedIdentity.tenantId ||
    !admission.verifiedIdentity.principalSub ||
    admission.verifiedIdentity.active !== true
  ) {
    return { admitted: false, reasonCode: 'ROOT_OF_TRUST_IDENTITY_UNVERIFIED' };
  }
  if (
    admission.securityMatrixEvidence.source !== 'LEEWAY_SECURITY_MATRIX' ||
    admission.securityMatrixEvidence.classification !== 'MINING_ISOLATED' ||
    admission.securityMatrixEvidence.isolationVerified !== true
  ) {
    return { admitted: false, reasonCode: 'MINING_ISOLATION_NOT_AUTHORIZED' };
  }
  if (
    admission.resourceGovernorEvidence.source !== 'LEEWAY_RESOURCE_GOVERNOR' ||
    !admission.resourceGovernorEvidence.authorizationId ||
    admission.resourceGovernorEvidence.permissionStatus !== 'ACTIVE' ||
    admission.resourceGovernorEvidence.revocationStatus === 'REVOKED'
  ) {
    if (admission.resourceGovernorEvidence.revocationStatus === 'REVOKED') {
      return { admitted: false, reasonCode: 'RESOURCE_PERMISSION_REVOKED' };
    }
    return { admitted: false, reasonCode: 'RESOURCE_AUTHORIZATION_INVALID' };
  }
  if (
    admission.deviceEvidence.source !== 'LEEWAY_DEVICE_BRIDGE' ||
    !admission.deviceEvidence.deviceId ||
    admission.deviceEvidence.online !== true
  ) {
    return { admitted: false, reasonCode: 'PHYSICAL_GPU_OFFLINE' };
  }
  if (admission.deviceEvidence.identityAuthenticated !== true) {
    return { admitted: false, reasonCode: 'PHYSICAL_GPU_IDENTITY_UNVERIFIED' };
  }
  if (admission.deviceEvidence.healthStatus !== 'ACCEPTABLE') {
    return { admitted: false, reasonCode: 'PHYSICAL_GPU_HEALTH_UNACCEPTABLE' };
  }
  if (
    admission.runtimeEvidence.source !== 'RUNTIME_FABRIC' ||
    admission.runtimeEvidence.admitted !== true ||
    !admission.runtimeEvidence.mandateId
  ) {
    return { admitted: false, reasonCode: 'RUNTIME_ADMISSION_REQUIRED' };
  }

  return { admitted: true, target: 'OPTIONAL_PHYSICAL_GPU' };
}

export const INITIAL_MINING_LCE_WORKER_IDS = [
  'LCE-001',
  'LCE-002',
  'LCE-003',
  'LCE-004',
  'LCE-005',
] as const;

export function expandMiningLogicalWorkers(
  authenticatedAvailableWorkerCapacity: number,
  existingWorkerIds: readonly string[] = []
): string[] {
  if (!Number.isSafeInteger(authenticatedAvailableWorkerCapacity) ||
      authenticatedAvailableWorkerCapacity < 0) {
    throw new RangeError('authenticatedAvailableWorkerCapacity must be a non-negative safe integer');
  }

  const existing = new Set(existingWorkerIds);
  for (const id of INITIAL_MINING_LCE_WORKER_IDS) {
    existing.add(id);
  }

  const targetCount = Math.max(
    INITIAL_MINING_LCE_WORKER_IDS.length,
    authenticatedAvailableWorkerCapacity
  );
  for (let index = 1; existing.size < targetCount; index += 1) {
    existing.add(`LCE-${String(index).padStart(3, '0')}`);
  }

  return Array.from(existing);
}
