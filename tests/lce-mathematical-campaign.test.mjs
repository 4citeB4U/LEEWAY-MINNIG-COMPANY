/*
LEEWAY HEADER — DO NOT REMOVE
REGION: TESTS.MINING.MATHEMATICAL.CAMPAIGN
TAG: LEEWAY.P1200.CAMPAIGN.TESTS
5WH:
  WHAT: Validate existing mathematical campaign serialization and reservation behavior.
  WHY: Detect replay, corruption and accounting errors without dispatching mining.
  WHO: LeeWay Mining Company contributors.
  WHERE: tests/lce-mathematical-campaign.test.mjs
  WHEN: 2026-12-13 header repair; original test body preserved.
  HOW: Existing deterministic synthetic test fixtures.
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-worker-scheduler, agent-lce-orchestrator
AUTHORITY: LeeWay Standards R23; no production execution grant.
LICENSE: PROPRIETARY
*/

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  reserve,
  encode,
  decode,
  complete,
  campaignFile,
  mathematicalPolicy
} from '../server/lceMathematicalCampaign.ts';

import {
  createLceWorkIdentity
} from '../server/lceMiningWorkplane.ts';

// Synthetic serialization fixture only.
// Never dispatched. No proof-of-work evaluations.

function fixture() {
  return {
    schema: 'leeway.mining.lce-sha256d-batch.v1',
    mandateId: 'FIXTURE-MANDATE',
    tenantId: 'FIXTURE-TENANT',
    jobId: 'FIXTURE-JOB',
    fencingEpoch: 1,
    headerHex: '00'.repeat(80),
    bitsHex: null,
    targetLeadingZeroHexChars: null,
    workerIds: ['F1','F2','F3','F4','F5'],
    physicalGpuAllowed: false,
    scope: 'LEEWAY_MINING',
    accountingUnit: 'ELIGIBLE_SCHEDULED_WORK_SLICE',
    veritasRequired: true,
    receiptRequired: true,
    continuumCheckpointRequired: true
  };
}

function directory(t) {

  const dir = fs.mkdtempSync(
    path.join(os.tmpdir(),'leeway-campaign-test-')
  );

  t.after(() =>
    fs.rmSync(dir,{recursive:true,force:true})
  );

  return dir;
}

function request() {

  const base = fixture();

  return {
    ...base,
    nonceStart: 0,
    nonceEnd: 20479,
    workId: createLceWorkIdentity(
      base.mandateId,
      base.tenantId,
      base.jobId,
      base.headerHex,
      0,
      20479
    )
  };
}

test('Exact reversible representation', () => {

  const original = request();

  assert.deepEqual(
    decode(encode(original)),
    original
  );
});

test('Adaptive encoding preserves smallest envelope', () => {

  const original = request();
  const selected = encode(original);

  const rawEnvelope = {
    codec: 'RAW',
    data: JSON.stringify(original),
    sha256: selected.sha256
  };

  assert.ok(
    Buffer.byteLength(JSON.stringify(selected)) <=
    Buffer.byteLength(JSON.stringify(rawEnvelope))
  );
});

test('Corrupted digest rejected', () => {

  const envelope = encode(request());

  envelope.sha256 = '0'.repeat(64);

  assert.throws(() => decode(envelope));
});

test('Physical GPU authorization rejected', () => {

  const original = request();
  original.physicalGpuAllowed = true;

  assert.throws(() => encode(original));
});

test('Duplicate workers rejected', () => {

  const original = request();
  original.workerIds = ['F1','F1','F3','F4','F5'];

  assert.throws(() => encode(original));
});

test('Persistent reservation survives reopening', t => {

  const dir = directory(t);

  const allocation = reserve(
    dir,fixture(),20480,true
  );

  assert.equal(allocation.nonceStart,0);
  assert.equal(allocation.nonceEnd,20479);

  const journal = JSON.parse(
    fs.readFileSync(campaignFile(dir),'utf8')
  );

  assert.deepEqual(
    decode(journal.pending),
    allocation
  );

  assert.throws(
    () => reserve(dir,fixture(),20480,false),
    /PENDING_RECONCILIATION/
  );
});

test('Changed job ID cannot replay pending work', t => {

  const dir = directory(t);

  reserve(dir,fixture(),20480,true);

  const changed = fixture();
  changed.jobId = 'FIXTURE-SECOND-JOB';

  assert.throws(
    () => reserve(dir,changed,20480,false),
    /PENDING_RECONCILIATION/
  );
});

test('Unknown migration state fails closed', t => {

  const dir = directory(t);

  assert.throws(
    () => reserve(dir,fixture(),20480,false),
    /MIGRATION_REQUIRED/
  );
});

test('Invalid completion preserves reservation', t => {

  const dir = directory(t);

  const allocation = reserve(
    dir,fixture(),20480,true
  );

  assert.throws(
    () => complete(dir,allocation.workId,{}),
    /COMPLETION_EVIDENCE_INVALID/
  );

  const journal = JSON.parse(
    fs.readFileSync(campaignFile(dir),'utf8')
  );

  assert.equal(
    decode(journal.pending).workId,
    allocation.workId
  );
});

test('Wrong completion identity rejected', t => {

  const dir = directory(t);

  reserve(dir,fixture(),20480,true);

  assert.throws(
    () => complete(dir,'WRONG-ID',{}),
    /COMPLETION_IDENTITY_INVALID/
  );
});

test('Nonce exhaustion rejected', t => {

  const dir = directory(t);

  const file = campaignFile(dir);

  fs.mkdirSync(path.dirname(file),{recursive:true});

  fs.writeFileSync(file,JSON.stringify({
    schema: 'leeway.lce.campaign.v1',
    cursors: {
      ['00'.repeat(76)]: 4294967296
    },
    pending: null,
    completed: '0'
  }));

  assert.throws(
    () => reserve(dir,fixture(),20480,false),
    /AUTHENTIC_NEW_HEADER_REQUIRED/
  );
});

test('Existing lock cannot be bypassed', t => {

  const dir = directory(t);

  const file = campaignFile(dir);

  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file + '.lock','fixture');

  assert.throws(
    () => reserve(dir,fixture(),20480,true)
  );

  assert.ok(fs.existsSync(file + '.lock'));
});

test('All performance targets preserved', () => {

  assert.equal(mathematicalPolicy.minimumPHsPerWorker,1000);
  assert.equal(mathematicalPolicy.directPHsPerWorker,1200);
  assert.equal(mathematicalPolicy.expandedPHsPerWorker,10000);
  assert.equal(mathematicalPolicy.advancedPHsPerWorker,20000);
  assert.equal(mathematicalPolicy.maximumPHsPerWorker,null);
  assert.equal(mathematicalPolicy.minimumWorkers,5);
  assert.equal(mathematicalPolicy.requiredOperatingHours,24);
  assert.equal(mathematicalPolicy.hashTrialsEliminated,0);
  assert.equal(mathematicalPolicy.waveSchedulingEnabled,false);
});
// Single-worker development qualification precedes the five-worker mission target.
test('campaign accepts a single worker without reducing the production target', t => {
  const dir = directory(t);
  const base = { ...fixture(), workerIds: ['F1'] };
  const request = reserve(dir, base, 16, true);
  assert.deepEqual(request.workerIds, ['F1']);
  assert.equal(request.nonceStart, 0);
  assert.equal(request.nonceEnd, 15);
  assert.deepEqual(decode(encode(request)), request);
  assert.equal(mathematicalPolicy.minimumWorkers, 5);
});
