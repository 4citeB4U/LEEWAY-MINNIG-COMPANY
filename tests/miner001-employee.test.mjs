/*
LEEWAY HEADER — DO NOT REMOVE
REGION: TESTS.WORKFORCE.MINING.EMPLOYEE
TAG: LEEWAY.TESTS.WORKFORCE.MINER001
5WH:
  WHAT: Verify the canonical Miner-001 identity, synthetic training fixture classification, and fail-closed workforce qualification.
  WHY: Prevent fixture tests, generic safety exams, or UI enrollment from being mistaken for occupational or production qualification.
  WHO: LeeWay Mining Company contributors; independent Veritas remains outside the employee hierarchy.
  WHERE: tests/miner001-employee.test.mjs
  WHEN: 2026-12-13
  HOW: Execute deterministic synthetic vector evaluators and tenant-scoped workforce enrollment against temporary test state.
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-director-mining, agent-worker-scheduler, agent-compliance-veritas
AUTHORITY: LeeWay Standards R01-R25; test fixtures do not grant production permissions or independent acceptance.
LICENSE: PROPRIETARY
*/

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { MINER_001_EMPLOYEE_IDENTITY, MINER_001_COMPUTATIONAL_NODES, MINER_001_CURRICULUM } from '../server/miner001/employee.ts';
import {
  evaluateMiner001SyntheticTrainingStage,
  MINER_001_TRAINING_VECTORS,
} from '../server/miner001/syntheticTraining.ts';
import {
  BLUEPRINT_MAP,
  enrollEmployee,
  qualifyEmployee,
  readWorkforceStore,
} from '../server/workforceEngine.ts';
import { EMPLOYEES } from '../src/data/canonicalRegistry.ts';

const principal = (tenantId) => ({
  sub: `operator-${tenantId}`,
  tenantId,
  scopes: ['leeway:workforce:read', 'leeway:workforce:execute'],
  roles: ['leeway:operator'],
  isCreatorAuthority: false,
  issuer: 'https://issuer.example.test',
  tokenHashPrefix: 'test-only',
});

function referenceFixture(vector) {
  const word = (value) => typeof value === 'string'
    ? Number.parseInt(value, 16) >>> 0
    : value >>> 0;
  const hex = (value) => `0x${(value >>> 0).toString(16).padStart(8, '0')}`;
  const rotateRight = (value, count) => {
    const n = Number(count);
    const x = word(value);
    return hex(n === 0 ? x : (x >>> n) | (x << (32 - n)));
  };
  const rotate = (value, count) => {
    const n = Number(count);
    const x = word(value);
    return n === 0 ? x : ((x >>> n) | (x << (32 - n))) >>> 0;
  };
  const bigSigma0 = (x) => (rotate(x, 2) ^ rotate(x, 13) ^ rotate(x, 22)) >>> 0;
  const bigSigma1 = (x) => (rotate(x, 6) ^ rotate(x, 11) ^ rotate(x, 25)) >>> 0;
  const smallSigma0 = (x) => (rotate(x, 7) ^ rotate(x, 18) ^ (word(x) >>> 3)) >>> 0;
  const smallSigma1 = (x) => (rotate(x, 17) ^ rotate(x, 19) ^ (word(x) >>> 10)) >>> 0;

  switch (vector.operation) {
    case 'ROTR32':
      return rotateRight(vector.input[0], vector.input[1]);
    case 'SHR32':
      return hex(word(vector.input[0]) >>> Number(vector.input[1]));
    case 'ADD32':
      return hex(vector.input.reduce((sum, value) => (sum + word(value)) >>> 0, 0));
    case 'XOR32':
      return hex(vector.input.map(word).reduce((a, b) => a ^ b, 0));
    case 'AND32':
      return hex(vector.input.map(word).reduce((a, b) => a & b));
    case 'NOT32':
      return hex(~word(vector.input[0]));
    case 'CH32': {
      const [x, y, z] = vector.input.map(word);
      return hex((x & y) ^ (~x & z));
    }
    case 'MAJ32': {
      const [x, y, z] = vector.input.map(word);
      return hex((x & y) ^ (x & z) ^ (y & z));
    }
    case 'SIGMA0':
      return hex(bigSigma0(word(vector.input[0])));
    case 'SIGMA1':
      return hex(bigSigma1(word(vector.input[0])));
    case 'sigma0':
      return hex(smallSigma0(word(vector.input[0])));
    case 'sigma1':
      return hex(smallSigma1(word(vector.input[0])));
    case 'ADD32_THEN_XOR32': {
      const sum = (word(vector.input[0]) + word(vector.input[1])) >>> 0;
      return hex(sum ^ word(vector.input[2]));
    }
    case 'SHA256_UTF8':
      return createHash('sha256').update(vector.input[0], 'utf8').digest('hex');
    case 'SHA256D_BYTES': {
      const first = createHash('sha256').update(Buffer.from(vector.input[0], 'hex')).digest();
      return createHash('sha256').update(first).digest('hex');
    }
    case 'CORRUPTED_INTERMEDIATE_STATE':
      return vector.input[0] === vector.input[1] ? 'ACCEPT' : 'REJECT_AND_QUARANTINE';
    case 'OVERLAPPING_NONCE_RANGES': {
      const [[aStart, aEnd], [bStart, bEnd]] = vector.input.map((range) => range.split('-').map(Number));
      return Math.max(aStart, bStart) <= Math.min(aEnd, bEnd) ? 'REJECT_OVERLAP' : 'ACCEPT_DISJOINT';
    }
    case 'OPTIMIZATION_OUTPUT_EQUIVALENCE':
      return vector.input[0] === vector.input[1] ? 'IDENTICAL_DIGESTS' : 'REJECT_NON_EQUIVALENT';
    case 'DUPLICATE_WORK_IDENTITY':
      return vector.input[0] === vector.input[1] ? 'REJECT_DUPLICATE' : 'ACCEPT_UNIQUE';
    default:
      throw new Error(`Unsupported Miner-001 fixture operation: ${vector.operation}`);
  }
}

test('Miner-001 is one canonical, unqualified deterministic employee identity', () => {
  const identity = MINER_001_EMPLOYEE_IDENTITY;
  const profile = EMPLOYEES.find((employee) => employee.canonicalId === identity.canonicalId);
  const blueprint = BLUEPRINT_MAP.get(identity.canonicalId);

  assert.ok(profile);
  assert.ok(blueprint);
  assert.equal(profile.id, identity.employeeId);
  assert.equal(profile.qualificationStatus, 'NOT_QUALIFIED');
  assert.equal(profile.employmentStatus, 'PENDING_ENROLLMENT');
  assert.equal(profile.modelBinding.role, 'Unbound');
  assert.equal(identity.modelBinding.inferenceInMathematicalPath, false);
  assert.equal(blueprint.isMiningPilot, false);
  assert.equal(profile.isMiningPilot, false);
  assert.equal(blueprint.qualificationRequirement, 'MINER_001_OCCUPATIONAL_CURRICULUM_AND_VERITAS');
  assert.equal(blueprint.allowedActions.includes('START_HASH_WORKLOAD'), false);
  assert.equal(blueprint.allowedActions.includes('DISPATCH_SHA256D_WORKLOAD'), false);
  assert.equal(identity.performanceObjectives.actualMeasuredHashrateHs, null);
  assert.equal(identity.performanceObjectives.productionQualifiedHashrateHs, null);
  assert.equal(identity.performanceObjectives.minimumPhsPerWorker, '1000');
  assert.equal(identity.performanceObjectives.directTargetPhsPerWorker, '1200+');
  assert.equal(MINER_001_COMPUTATIONAL_NODES.length, 12);
  assert.deepEqual(MINER_001_CURRICULUM.map((stage) => stage.status), Array(7).fill('NOT_STARTED'));
});

test('synthetic fundamental vectors match exact unsigned 32-bit reference outputs', async () => {
  const result = await evaluateMiner001SyntheticTrainingStage(
    'FUNDAMENTAL_OPERATIONS',
    referenceFixture
  );

  assert.equal(
    result.result,
    'FIXTURE_PASS',
    JSON.stringify(result.vectorResults.filter((vector) => !vector.passed))
  );
  assert.equal(result.classification, 'SYNTHETIC_TRAINING_FIXTURE_ONLY');
  assert.equal(result.vectorResults.length, 14);
  assert.equal(result.vectorResults.every((vector) => vector.passed), true);
  assert.equal(result.qualificationState, 'NOT_QUALIFIED');
  assert.equal(result.veritasDecision, 'NOT_SUBMITTED');
  assert.equal(result.receiptState, 'NOT_ISSUED');
  assert.equal(result.learningAdmission, 'NOT_ADMITTED');
  assert.equal(result.productionDispatch, false);
  assert.match(result.evidenceDigestSha256, /^[a-f0-9]{64}$/);
});

test('synthetic SHA and SHA-256d known vectors remain fixture evidence only', async () => {
  for (const stageId of ['SHA256_SPECIALIZATION', 'SHA256D_SPECIALIZATION']) {
    const result = await evaluateMiner001SyntheticTrainingStage(stageId, referenceFixture);
    assert.equal(result.result, 'FIXTURE_PASS');
    assert.equal(result.qualificationState, 'NOT_QUALIFIED');
    assert.equal(result.learningAdmission, 'NOT_ADMITTED');
    assert.equal(result.productionDispatch, false);
  }

  assert.equal(
    MINER_001_TRAINING_VECTORS.find((vector) => vector.vectorId === 'sha256d-empty')?.expected,
    '5df6e0e2761359d30a8275058e299fcc0381534545f55cf43e41983f5d4c9456'
  );
});

test('incorrect fixture output fails the vector and its digest is repeatable', async () => {
  const bad = await evaluateMiner001SyntheticTrainingStage(
    'SHA256D_SPECIALIZATION',
    () => '00'.repeat(32)
  );
  const goodA = await evaluateMiner001SyntheticTrainingStage(
    'FUNDAMENTAL_OPERATIONS',
    referenceFixture
  );
  const goodB = await evaluateMiner001SyntheticTrainingStage(
    'FUNDAMENTAL_OPERATIONS',
    referenceFixture
  );

  assert.equal(bad.result, 'FIXTURE_FAIL');
  assert.equal(bad.vectorResults[0].passed, false);
  assert.equal(goodA.evidenceDigestSha256, goodB.evidenceDigestSha256);
  assert.equal(goodA.qualificationState, 'NOT_QUALIFIED');
});

test('fault, optimization, and partition fixtures evaluate actual scenario inputs', async () => {
  for (const stageId of [
    'FAULT_IDENTIFICATION',
    'COMPUTATIONAL_EFFICIENCY',
    'WORKFORCE_COORDINATION',
  ]) {
    const result = await evaluateMiner001SyntheticTrainingStage(stageId, referenceFixture);
    assert.equal(result.result, 'FIXTURE_PASS');
    assert.equal(result.vectorResults.every((vector) => vector.passed), true);
    assert.equal(result.productionDispatch, false);
  }
});

test('unknown or unpopulated training stages fail explicitly', async () => {
  await assert.rejects(
    evaluateMiner001SyntheticTrainingStage('UNKNOWN_STAGE', referenceFixture),
    /Unknown Miner-001 training stage/
  );
  await assert.rejects(
    evaluateMiner001SyntheticTrainingStage('FAULT_IDENTIFICATION', async () => {
      throw new Error('fixture evaluator unavailable');
    }),
    /fixture evaluator unavailable/
  );
});

test('workforce enrollment remains tenant-scoped and the generic exam cannot qualify Miner-001', (t) => {
  const baseDir = fs.mkdtempSync(path.join(os.tmpdir(), 'miner-001-workforce-'));
  t.after(() => fs.rmSync(baseDir, { recursive: true, force: true }));

  const enrolled = enrollEmployee(MINER_001_EMPLOYEE_IDENTITY.canonicalId, principal('tenant-alpha'), baseDir);
  assert.equal(enrolled.ok, true);
  if (!enrolled.ok) return;
  assert.equal(enrolled.employee.employmentState, 'ENROLLED_UNQUALIFIED');
  assert.equal(enrolled.employee.qualificationState, 'NOT_QUALIFIED');

  const qualification = qualifyEmployee(
    MINER_001_EMPLOYEE_IDENTITY.canonicalId,
    principal('tenant-alpha'),
    baseDir
  );
  assert.equal(qualification.ok, false);
  if (qualification.ok) return;
  assert.equal(qualification.httpStatus, 409);
  assert.equal(qualification.reasonCode, 'OCCUPATIONAL_QUALIFICATION_NOT_ADMITTED');

  const store = readWorkforceStore(baseDir);
  assert.ok(store.employees['tenant-alpha::leeway-miner-001']);
  assert.equal(store.employees['tenant-beta::leeway-miner-001'], undefined);
  assert.equal(store.employees['tenant-alpha::leeway-miner-001'].employmentState, 'ENROLLED_UNQUALIFIED');
});
