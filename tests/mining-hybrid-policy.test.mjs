/*
LEEWAY HEADER — DO NOT REMOVE
REGION: TESTS.MINING.HYBRID.POLICY
TAG: LEEWAY.TESTS.MINING.HYBRID.POLICY.V1
5WH:
  WHAT: Positive and negative tests for the Mining-only 80/20 hybrid policy
  WHY: Verify scoped admission and integer workload allocation
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: tests/mining-hybrid-policy.test.mjs
  WHEN: 2026-12-12
  HOW: Executes pure policy functions with valid, forged and revoked admissions
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-worker-scheduler, agent-security-ciso
AUTHORITY: Leonard Lee — The Creator / 4citeB4U/LEEWAY-MINNIG-COMPANY
LICENSE: PROPRIETARY
*/

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  allocateMiningHybridSlices,
  admitOptionalMiningPhysicalGpu,
} from '../server/miningHybridPolicy.ts';

const validAdmission = {
  companyId: 'LEEWAY_MINING_COMPANY',
  tenantId: 'tenant-mining',
  workloadId: 'work-mining-001',
  scope: 'LEEWAY_MINING',
  securityClassification: 'MINING_ISOLATED',
  resourceAuthorizationId: 'resource-auth-mining-001',
  resourcePermissionValid: true,
  forgedAuthorizationDetected: false,
  revoked: false,
  deviceOnline: true,
  identityAuthenticated: true,
  healthAcceptable: true,
  miningIsolationDemonstrated: true,
  runtimeAdmitted: true,
};

test('80/20 allocation uses eligible scheduled work slices', () => {
  assert.deepEqual(allocateMiningHybridSlices(100, true), {
    accountingUnit: 'ELIGIBLE_SCHEDULED_WORK_SLICE',
    totalEligibleSlices: 100,
    leewayGpuSlices: 80,
    optionalPhysicalGpuSlices: 20,
    maxPhysicalGpuPercent: 20,
    minLeewayGpuPercent: 80,
    noThroughputClaim: true,
  });

  assert.deepEqual(allocateMiningHybridSlices(5, true), {
    accountingUnit: 'ELIGIBLE_SCHEDULED_WORK_SLICE',
    totalEligibleSlices: 5,
    leewayGpuSlices: 4,
    optionalPhysicalGpuSlices: 1,
    maxPhysicalGpuPercent: 20,
    minLeewayGpuPercent: 80,
    noThroughputClaim: true,
  });
});

test('physical GPU loss or revocation returns work to LeeWay GPU', () => {
  assert.equal(allocateMiningHybridSlices(100, false).optionalPhysicalGpuSlices, 0);
  assert.equal(allocateMiningHybridSlices(100, false).leewayGpuSlices, 100);

  const revoked = admitOptionalMiningPhysicalGpu({
    ...validAdmission,
    revoked: true,
  });
  assert.deepEqual(revoked, {
    admitted: false,
    reasonCode: 'RESOURCE_PERMISSION_REVOKED',
  });
});

test('ordinary departments and forged or isolated-unproven workloads are denied', () => {
  assert.equal(
    admitOptionalMiningPhysicalGpu({
      ...validAdmission,
      companyId: 'LEEWAY_INDUSTRIES',
    }).reasonCode,
    'PHYSICAL_GPU_MINING_SCOPE_DENIED'
  );

  assert.equal(
    admitOptionalMiningPhysicalGpu({
      ...validAdmission,
      forgedAuthorizationDetected: true,
    }).reasonCode,
    'RESOURCE_AUTHORIZATION_INVALID'
  );

  assert.equal(
    admitOptionalMiningPhysicalGpu({
      ...validAdmission,
      miningIsolationDemonstrated: false,
    }).reasonCode,
    'PHYSICAL_GPU_ISOLATION_UNPROVEN'
  );
});
