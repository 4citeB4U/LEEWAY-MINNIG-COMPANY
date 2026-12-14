/*
LEEWAY HEADER — DO NOT REMOVE
REGION: TESTS.MINING.LCE
TAG: LEEWAY.TESTS.MINING.LCE.WORKPLANE.V1
5WH:
  WHAT: Tests for authenticated LCE SHA-256d workplane batch binding
  WHY: Prevent direct workstation hashing and reject incomplete or duplicate workplane results
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: tests/lce-mining-workplane.test.mjs
  WHEN: 2026-12-12
  HOW: Validates exact batch identity, worker partition, evidence and rejection behavior
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-worker-scheduler, agent-lce-orchestrator
AUTHORITY: Leonard Lee — The Creator / 4citeB4U/LEEWAY-MINNIG-COMPANY
LICENSE: PROPRIETARY
*/

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createLceWorkIdentity,
  dispatchLceSha256dBatch,
  validateLceSha256dBatchResponse,
} from '../server/lceMiningWorkplane.ts';

function request() {
  return {
    schema: 'leeway.mining.lce-sha256d-batch.v1',
    mandateId: 'MANDATE-001',
    tenantId: 'tenant-alpha',
    jobId: 'JOB-001',
    workId: 'WORK-JOB-001',
    fencingEpoch: 7,
    headerHex: '00'.repeat(80),
    bitsHex: '1d00ffff',
    targetLeadingZeroHexChars: null,
    nonceStart: 0,
    nonceEnd: 7999,
    workerIds: ['LCE-001', 'LCE-002', 'LCE-003', 'LCE-004', 'LCE-005'],
    physicalGpuAllowed: false,
    scope: 'LEEWAY_MINING',
    accountingUnit: 'ELIGIBLE_SCHEDULED_WORK_SLICE',
    veritasRequired: true,
    receiptRequired: true,
    continuumCheckpointRequired: true,
  };
}

function response() {
  const workerResults = request().workerIds.map((workerId, index) => ({
    workerId,
    uniqueEvaluations: '1600',
    nonceStart: String(index * 1600),
    nonceEnd: String(index * 1600 + 1599),
    elapsedMs: 1000,
    measuredHashrateHs: 1600,
    validShares: [],
  }));
  return {
    schema: 'leeway.mining.lce-sha256d-batch-result.v1',
    status: 'COMPLETED',
    mandateId: 'MANDATE-001',
    jobId: 'JOB-001',
    workId: 'WORK-JOB-001',
    fencingEpoch: 7,
    uniqueEvaluations: '8000',
    intervalStartUtc: '2026-12-12T18:00:00.000Z',
    intervalEndUtc: '2026-12-12T18:00:01.000Z',
    workerResults,
    veritas: { status: 'PASS', decisionId: 'VERITAS-001' },
    receipt: { status: 'ADMITTED', receiptId: 'RECEIPT-001', sha256: 'a'.repeat(64) },
    continuum: { status: 'CHECKPOINTED', recordId: 'CONTINUUM-001', sha256: 'b'.repeat(64) },
  };
}

test('validates exact authenticated LCE batch identity and five unique worker partitions', () => {
  const result = validateLceSha256dBatchResponse(response(), request());
  assert.equal(result.ok, true);
});

test('rejects stale fencing, duplicate workers and incomplete evidence', () => {
  assert.equal(
    validateLceSha256dBatchResponse({ ...response(), fencingEpoch: 6 }, request()).reasonCode,
    'LCE_BATCH_RESPONSE_BINDING_MISMATCH'
  );

  const duplicate = response();
  duplicate.workerResults[1].workerId = duplicate.workerResults[0].workerId;
  assert.equal(
    validateLceSha256dBatchResponse(duplicate, request()).reasonCode,
    'LCE_BATCH_WORKER_RESULT_INVALID'
  );

  assert.equal(
    validateLceSha256dBatchResponse({ ...response(), veritas: { status: 'PENDING', decisionId: 'x' } }, request()).reasonCode,
    'LCE_BATCH_EVIDENCE_INCOMPLETE'
  );
});

test('dispatches through the workplane and rejects missing control token', async () => {
  const missing = await dispatchLceSha256dBatch('http://127.0.0.1:9999', '', request());
  assert.equal(missing.reasonCode, 'LCE_WORKPLANE_CONTROL_UNCONFIGURED');

  const dispatched = await dispatchLceSha256dBatch(
    'http://127.0.0.1:9999',
    'authenticated-control-token',
    request(),
    1000,
    async (url, init) => {
      assert.equal(url, 'http://127.0.0.1:9999/v1/lce/sha256d-batch');
      assert.equal(init?.headers?.Authorization, 'Bearer authenticated-control-token');
      assert.equal(init?.headers?.['X-Leeway-Mining-Scope'], 'LEEWAY_MINING');
      return new Response(JSON.stringify(response()), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  );
  assert.equal(dispatched.ok, true);
});

test('successive nonce ranges have distinct stable work identities', () => {

  const r = request();

  const identity = (start, end, header = r.headerHex) =>
    createLceWorkIdentity(
      r.mandateId,
      r.tenantId,
      r.jobId,
      header,
      start,
      end
    );

  assert.equal(
    identity(0, 7999),
    identity(0, 7999)
  );

  assert.notEqual(
    identity(0, 7999),
    identity(8000, 15999)
  );

  assert.notEqual(
    identity(0, 7999),
    identity(0, 7999, '01' + '00'.repeat(79))
  );

  assert.equal(
    identity(0, 7999),
    identity(0, 7999, '00'.repeat(76) + '01'.repeat(4))
  );
});

test('nonce overflow cannot create a work identity', () => {
  const r = request();

  assert.throws(() => createLceWorkIdentity(
    r.mandateId,
    r.tenantId,
    r.jobId,
    r.headerHex,
    0xffffffff,
    0x100000000
  ));
});

test('overlapping worker partitions are rejected', () => {

  const body = response();

  body.workerResults[1].nonceStart = '0';
  body.workerResults[1].nonceEnd = '1599';

  assert.equal(
    validateLceSha256dBatchResponse(
      body, request()
    ).reasonCode,
    'LCE_WORKER_PARTITION_MISMATCH'
  );
});

test('inflated unique evaluation counts are rejected', () => {

  const body = response();

  body.workerResults[0].uniqueEvaluations = '1601';
  body.uniqueEvaluations = '8001';

  assert.equal(
    validateLceSha256dBatchResponse(
      body, request()
    ).reasonCode,
    'LCE_WORKER_PARTITION_MISMATCH'
  );
});

test('one thousandfold hashrate inflation is rejected', () => {

  const body = response();

  body.workerResults[0].measuredHashrateHs = 1600000;

  assert.equal(
    validateLceSha256dBatchResponse(
      body, request()
    ).reasonCode,
    'LCE_WORKER_HASHRATE_MISMATCH'
  );
});

test('zero worker duration cannot generate throughput', () => {

  const body = response();

  body.workerResults[0].elapsedMs = 0;

  assert.equal(
    validateLceSha256dBatchResponse(
      body, request()
    ).reasonCode,
    'LCE_BATCH_WORKER_RESULT_INVALID'
  );
});

test('invalid or nonpositive combined intervals are rejected', () => {

  const invalid = response();
  invalid.intervalEndUtc = 'invalid-date';

  assert.equal(
    validateLceSha256dBatchResponse(
      invalid, request()
    ).reasonCode,
    'LCE_BATCH_EVIDENCE_INCOMPLETE'
  );

  const zero = response();
  zero.intervalEndUtc = zero.intervalStartUtc;

  assert.equal(
    validateLceSha256dBatchResponse(
      zero, request()
    ).reasonCode,
    'LCE_BATCH_EVIDENCE_INCOMPLETE'
  );
});

test('shares cannot be assigned to the wrong worker', () => {

  const body = response();

  body.workerResults[0].validShares = [
    { nonce: 1600, hashHex: 'a'.repeat(64) }
  ];

  assert.equal(
    validateLceSha256dBatchResponse(
      body, request()
    ).reasonCode,
    'LCE_WORKER_SHARE_IDENTITY_INVALID'
  );
});

test('fractional worker intervals retain accurate throughput', () => {

  const body = response();

  body.workerResults[0].elapsedMs = 2.5;

  body.workerResults[0].measuredHashrateHs =
    1600 * 1000 / 2.5;

  assert.equal(
    validateLceSha256dBatchResponse(
      body, request()
    ).ok,
    true
  );
});

test('uneven nonce allocation preserves every unique evaluation', () => {

  const r = request();
  r.nonceEnd = 8000;

  const body = response();

  body.uniqueEvaluations = '8001';

  let cursor = 0;

  body.workerResults = r.workerIds.map(
    (workerId, index) => {

      const count = index === 0 ? 1601 : 1600;
      const start = cursor;

      cursor += count;

      return {
        workerId,
        uniqueEvaluations: String(count),
        nonceStart: String(start),
        nonceEnd: String(cursor - 1),
        elapsedMs: 1000,
        measuredHashrateHs: count,
        validShares: []
      };
    }
  );

  assert.equal(cursor, 8001);

  assert.equal(
    validateLceSha256dBatchResponse(body,r).ok,
    true
  );
});
