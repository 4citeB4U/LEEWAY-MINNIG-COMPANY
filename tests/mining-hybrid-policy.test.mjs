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
  expandMiningLogicalWorkers,
  INITIAL_MINING_LCE_WORKER_IDS,
} from '../server/miningHybridPolicy.ts';

function validAdmission(overrides = {}) {
  return {
    verifiedIdentity: {
      source: 'ZITADEL_ROOT_OF_TRUST',
      tenantId: 'tenant-mining',
      principalSub: 'usr-creator',
      active: true,
    },
    runtimeEvidence: {
      source: 'RUNTIME_FABRIC',
      admitted: true,
      mandateId: 'MANDATE-MINING-001',
    },
    resourceGovernorEvidence: {
      source: 'LEEWAY_RESOURCE_GOVERNOR',
      authorizationId: 'resource-auth-mining-001',
      permissionStatus: 'ACTIVE',
      revocationStatus: 'NOT_REVOKED',
    },
    securityMatrixEvidence: {
      source: 'LEEWAY_SECURITY_MATRIX',
      classification: 'MINING_ISOLATED',
      isolationVerified: true,
    },
    deviceEvidence: {
      source: 'LEEWAY_DEVICE_BRIDGE',
      deviceId: 'physical-gpu-001',
      online: true,
      identityAuthenticated: true,
      healthStatus: 'ACCEPTABLE',
    },
    workloadId: 'work-mining-001',
    ...overrides,
  };
}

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

  const revoked = admitOptionalMiningPhysicalGpu(validAdmission({
    resourceGovernorEvidence: {
      source: 'LEEWAY_RESOURCE_GOVERNOR',
      authorizationId: 'resource-auth-mining-001',
      permissionStatus: 'ACTIVE',
      revocationStatus: 'REVOKED',
    },
  }));
  assert.deepEqual(revoked, {
    admitted: false,
    reasonCode: 'RESOURCE_PERMISSION_REVOKED',
  });
});

test('ordinary departments and forged or isolated-unproven workloads are denied', () => {
  assert.equal(admitOptionalMiningPhysicalGpu(validAdmission()).admitted, true);

  assert.equal(admitOptionalMiningPhysicalGpu(validAdmission({
    resourceGovernorEvidence: {
      source: 'LEEWAY_RESOURCE_GOVERNOR',
      authorizationId: '',
      permissionStatus: 'ACTIVE',
      revocationStatus: 'NOT_REVOKED',
    },
  })).reasonCode, 'RESOURCE_AUTHORIZATION_INVALID');

  assert.equal(admitOptionalMiningPhysicalGpu(validAdmission({
    securityMatrixEvidence: {
      source: 'LEEWAY_SECURITY_MATRIX',
      classification: 'MINING_ISOLATED',
      isolationVerified: false,
    },
  })).reasonCode, 'MINING_ISOLATION_NOT_AUTHORIZED');
});

test('five logical workers are initial and expansion uses authenticated capacity only', () => {
  assert.deepEqual(INITIAL_MINING_LCE_WORKER_IDS, [
    'LCE-001',
    'LCE-002',
    'LCE-003',
    'LCE-004',
    'LCE-005',
  ]);

  assert.equal(expandMiningLogicalWorkers(0).length, 5);
  assert.equal(expandMiningLogicalWorkers(50).length, 50);
  assert.throws(() => expandMiningLogicalWorkers(-1), /safe integer/);
});
