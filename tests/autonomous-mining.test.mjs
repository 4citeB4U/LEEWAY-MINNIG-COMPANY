/*
 * LEEWAY HEADER — DO NOT REMOVE
 * REGION: WORKFORCE.TESTS.MINING
 * TAG: WORKFORCE.TESTS.MINING.AUTONOMOUS
 * 5WH:
 *   WHAT: End-to-end automated verification of LeeWay Mining Permanent Occupational Mandate,
 *         Bitcoin-compatible 80-byte binary block-header SHA-256d reference vectors (Genesis Block #0
 *         and Block #1), compact nBits target decoding, removal of caller-supplied qualification bypass,
 *         monotonic Stop/Suspend revocation fencing, continuous supervision, and permanent spending lock.
 *   WHY:  Provide executable evidence across Sections 1-11 of the LeeWay Mining and Executive Directives.
 *   WHO:  Leonard Lee — The Creator / LeeWay Industries (External Engineering Support Contributor — non-authoritative)
 *   WHERE: /tests/autonomous-mining.test.mjs
 *   WHEN: 2026-12-12
 *   HOW:  tsx --test against live Express + loopback OIDC + Original LCE + Mining Job/Share + Watch-Only Wallet.
 * OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
 * AGENTS: [ASSESS, AUDIT, VERIFY]
 * AUTHORITY: Governed by LeeWay Canonical Engineering Laws & Permanent Rules R01-R25.
 * LICENSE: PROPRIETARY
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { createWorkforceServer } from '../server.ts';
import {
  ORIGINAL_LCE_SUBSYSTEMS,
  buildBitcoinBlockHeader80,
  decodeCompactBitsTarget,
  executeSha256dWorkSlice,
  hashBitcoinBlockHeader80Hex,
  hashMeetsTarget256,
  sha256dHex,
} from '../server/miningOperations.ts';

const CREATOR_TEST_PAYOUT_ADDRESS = 'bc1qleewaycr3at0rwatch0nly2222222222222222';

async function sleep(ms) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function startMiningHarness(overrides = {}) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'leeway-mining-auto-'));

  // 1. OIDC Root of Trust Authority (Creator vs Standard Operator)
  let oidcIssuer = '';
  const oidcServer = http.createServer(async (req, res) => {
    if (req.url === '/.well-known/openid-configuration') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          issuer: oidcIssuer,
          authorization_endpoint: `${oidcIssuer}/authorize`,
          token_endpoint: `${oidcIssuer}/token`,
          introspection_endpoint: `${oidcIssuer}/introspect`,
        })
      );
      return;
    }
    if (req.url === '/introspect') {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const token = new URLSearchParams(Buffer.concat(chunks).toString('utf8')).get('token');
      const map = {
        'tok-creator-root-trust-001': {
          active: true,
          sub: 'leonard-lee-creator-root',
          tenant_id: 'tenant-leeway-sovereign',
          scope: 'openid leeway:workforce:read leeway:workforce:execute leeway:creator:root',
          roles: ['leeway:creator', 'leeway:operator'],
        },
        'tok-operator-noncreator-002': {
          active: true,
          sub: 'op-mining-standard',
          tenant_id: 'tenant-leeway-sovereign',
          scope: 'openid leeway:workforce:read leeway:workforce:execute',
          roles: ['leeway:operator'],
        },
      };
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(map[token] ?? { active: false }));
      return;
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise((r) => oidcServer.listen(0, '127.0.0.1', r));
  oidcIssuer = `http://127.0.0.1:${oidcServer.address().port}`;

  // 2. Original LCE Runtime Authority & Mining Job / Proof-of-Work Share Verifier
  const state = {
    activatedInstances: [],
    recoverCalls: 0,
    suspendCalls: 0,
    stopCalls: 0,
    injectStaleNext: false,
    injectJobFailuresRemaining: 0,
    currentJobId: 'job-btc-0001',
    currentHeaderHex: '00000020' + '11'.repeat(72) + '00000000',
    targetLeadingZeroHexChars: 2, // ~1 in 256 hashes finds genuine SHA-256d share rapidly in tests
    submittedShares: [],
    rejectedShares: [],
  };

  const lceAndJobServer = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const rawBody = Buffer.concat(chunks).toString('utf8');
    const jsonBody = rawBody ? JSON.parse(rawBody) : {};

    if (req.url === '/v1/lce/readiness' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          ready: true,
          engine: 'LeeWay Computational Engine (LCE)',
          subsystems: [...ORIGINAL_LCE_SUBSYSTEMS],
        })
      );
      return;
    }

    if (req.url === '/v1/lce/activate' && req.method === 'POST') {
      state.activatedInstances = jsonBody.instances ?? [];
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ activated: true, instances: state.activatedInstances }));
      return;
    }

    if (req.url === '/v1/lce/suspend' && req.method === 'POST') {
      state.suspendCalls += 1;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ suspended: true }));
      return;
    }

    if (req.url === '/v1/lce/stop' && req.method === 'POST') {
      state.stopCalls += 1;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ stopped: true }));
      return;
    }

    if (req.url === '/v1/lce/recover' && req.method === 'POST') {
      state.recoverCalls += 1;
      state.injectJobFailuresRemaining = 0; // Recovery restores LCE job connectivity
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ recovered: true, attempt: jsonBody.attempt }));
      return;
    }

    if (req.url === '/v1/lce/sha256d-batch' && req.method === 'POST') {
      const intervalStartUtc = new Date().toISOString();
      const totalRange = jsonBody.nonceEnd - jsonBody.nonceStart + 1;
      const perWorker = Math.floor(totalRange / jsonBody.workerIds.length);
      const remainder = totalRange % jsonBody.workerIds.length;
      let cursor = jsonBody.nonceStart;
      const workerResults = jsonBody.workerIds.map((workerId, index) => {
        const count = perWorker + (index < remainder ? 1 : 0);
        const nonceStart = cursor;
        cursor += count;
        const validShares = [];
        const requiredPrefix = '0'.repeat(state.targetLeadingZeroHexChars);
        for (let nonce = nonceStart; nonce <= nonceStart + count - 1; nonce += 1) {
          const hashHex = sha256dHex(jsonBody.headerHex.slice(0, 152), nonce);
          if (hashHex.startsWith(requiredPrefix)) validShares.push({ nonce, hashHex });
        }
        return {
          workerId,
          uniqueEvaluations: String(count),
          nonceStart: String(nonceStart),
          nonceEnd: String(nonceStart + count - 1),
          elapsedMs: 1,
          measuredHashrateHs: count * 1000, // Synthetic count per 1 ms expressed in H/s.
          validShares,
        };
      });
      const intervalEndUtc = new Date(Date.now() + 1).toISOString();
      const total = workerResults.reduce((sum, result) => sum + BigInt(result.uniqueEvaluations), 0n);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        schema: 'leeway.mining.lce-sha256d-batch-result.v1',
        status: 'COMPLETED',
        mandateId: jsonBody.mandateId,
        jobId: jsonBody.jobId,
        workId: jsonBody.workId,
        fencingEpoch: jsonBody.fencingEpoch,
        uniqueEvaluations: String(total),
        intervalStartUtc,
        intervalEndUtc,
        workerResults,
        veritas: { status: 'PASS', decisionId: 'TEST_ONLY_NOT_INDEPENDENT_VERITAS' },
        receipt: { status: 'ADMITTED', receiptId: 'TEST_ONLY_NOT_CANONICAL_RECEIPT', sha256: 'd'.repeat(64) },
        continuum: { status: 'CHECKPOINTED', recordId: 'TEST_ONLY_NOT_CONTINUUM', sha256: 'c'.repeat(64) },
      }));
      return;
    }

    if (req.url === '/v1/mining/job' && req.method === 'GET') {
      if (state.injectJobFailuresRemaining > 0) {
        state.injectJobFailuresRemaining -= 1;
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'LCE_TRANSIENT_WORKER_FAULT' }));
        return;
      }
      const stale = state.injectStaleNext;
      state.injectStaleNext = false;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          jobId: state.currentJobId,
          headerHex: state.currentHeaderHex,
          targetLeadingZeroHexChars: state.targetLeadingZeroHexChars,
          stale,
        })
      );
      return;
    }

    if (req.url === '/v1/mining/submit' && req.method === 'POST') {
      // Cryptographically re-verify submitted SHA-256d proof of work!
      const expectedHash = sha256dHex(state.currentHeaderHex.slice(0, 152), Number(jsonBody.nonce));
      const requiredPrefix = '0'.repeat(state.targetLeadingZeroHexChars);
      const valid =
        jsonBody.jobId === state.currentJobId &&
        jsonBody.hashHex === expectedHash &&
        expectedHash.startsWith(requiredPrefix) &&
        jsonBody.payoutAddress === CREATOR_TEST_PAYOUT_ADDRESS;

      if (valid) {
        state.submittedShares.push(jsonBody);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ accepted: true, verifiedHashHex: expectedHash }));
      } else {
        state.rejectedShares.push(jsonBody);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ accepted: false, reason: 'INVALID_PROOF_OF_WORK' }));
      }
      return;
    }

    res.writeHead(404);
    res.end();
  });
  await new Promise((r) => lceAndJobServer.listen(0, '127.0.0.1', r));
  const lceBaseUrl = `http://127.0.0.1:${lceAndJobServer.address().port}`;

  // 3. Watch-Only Creator Wallet Feed Server
  const walletServer = http.createServer((req, res) => {
    if (req.url?.startsWith('/v1/wallet/watch-only')) {
      const parsed = new URL(req.url, 'http://127.0.0.1');
      const addr = parsed.searchParams.get('address');
      if (addr === CREATOR_TEST_PAYOUT_ADDRESS) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            address: addr,
            watchOnly: true,
            confirmedBalanceBtc: '0.00425000 BTC',
            utxoCount: 3,
          })
        );
        return;
      }
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise((r) => walletServer.listen(0, '127.0.0.1', r));
  const walletBaseUrl = `http://127.0.0.1:${walletServer.address().port}`;

  // 4. Continuum Checkpoint Server
  const checkpoints = [];
  const continuumServer = http.createServer(async (req, res) => {
    if (req.url === '/v1/checkpoints' && req.method === 'POST') {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      checkpoints.push(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ accepted: true }));
      return;
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise((r) => continuumServer.listen(0, '127.0.0.1', r));
  const continuumBaseUrl = `http://127.0.0.1:${continuumServer.address().port}`;

  const env = {
    LEEWAY_MCP_AUTH_ISSUER: oidcIssuer,
    LEEWAY_AGENT_VT_OIDC_CLIENT_ID: 'leeway-master-tablet',
    LEEWAY_LCE_RUNTIME_URL: lceBaseUrl,
    LEEWAY_MINING_JOB_API_URL: lceBaseUrl,
    LEEWAY_MINING_PAYOUT_ADDRESS: CREATOR_TEST_PAYOUT_ADDRESS,
    LEEWAY_WALLET_WATCH_ONLY_API_URL: walletBaseUrl,
    LEEWAY_CONTINUUM_API: continuumBaseUrl,
    LEEWAY_WORKPLANE_CONTROL_TOKEN: 'ctrl-token-mining-001',
    ...overrides,
  };

  async function spawnApp(customEnv = env) {
    const app = createWorkforceServer({ stagingBaseDir: tempDir, env: customEnv });
    const httpSrv = http.createServer(app);
    await new Promise((r) => httpSrv.listen(0, '127.0.0.1', r));
    return {
      app,
      baseUrl: `http://127.0.0.1:${httpSrv.address().port}`,
      close: () => {
        app.locals.miningSupervisor?.stopLoop();
        return new Promise((r) => httpSrv.close(r));
      },
    };
  }

  return {
    tempDir,
    env,
    state,
    checkpoints,
    spawnApp,
    closeAll: async () => {
      await Promise.all([
        new Promise((r) => oidcServer.close(r)),
        new Promise((r) => lceAndJobServer.close(r)),
        new Promise((r) => walletServer.close(r)),
        new Promise((r) => continuumServer.close(r)),
      ]);
      fs.rmSync(tempDir, { recursive: true, force: true });
    },
  };
}

test('1. Fail-closed authorization separation: blocks unauthorized mining, missing payout/LCE config, premature multi-instance scaling, and ALL financial spending actions', async () => {
  const harness = await startMiningHarness();
  const appSrv = await harness.spawnApp();
  const creatorAuth = {
    'Content-Type': 'application/json',
    Authorization: 'Bearer tok-creator-root-trust-001',
  };
  const operatorAuth = {
    'Content-Type': 'application/json',
    Authorization: 'Bearer tok-operator-noncreator-002',
  };

  try {
    // 1a. Unauthenticated activation -> 401
    const unauth = await fetch(`${appSrv.baseUrl}/api/mining/control`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'ACTIVATE_MINING', instances: ['LCE-001'] }),
    });
    assert.equal(unauth.status, 401);

    // 1b. Non-Creator operator activation -> 403
    const nonCreator = await fetch(`${appSrv.baseUrl}/api/mining/control`, {
      method: 'POST',
      headers: operatorAuth,
      body: JSON.stringify({ action: 'ACTIVATE_MINING', instances: ['LCE-001'] }),
    });
    assert.equal(nonCreator.status, 403);

    // 1c. Permanent spending/transfer/payout-change prohibitions -> 403 EVEN for authenticated Creator!
    for (const forbidden of [
      'SPEND_CRYPTO',
      'SELL_CRYPTO',
      'TRANSFER_BTC',
      'BROADCAST_TX',
      'CHANGE_PAYOUT_DESTINATION',
    ]) {
      const res = await fetch(`${appSrv.baseUrl}/api/mining/control`, {
        method: 'POST',
        headers: creatorAuth,
        body: JSON.stringify({ action: forbidden }),
      });
      assert.equal(res.status, 403, `${forbidden} must return 403`);
      assert.equal((await res.json()).reasonCode, 'FINANCIAL_CUSTODY_LOCK_CREATOR_HARDWARE_ONLY');
    }

    // 1d. Multi-instance activation before single-instance First Production Qualification -> 403
    // EVEN when an untrusted caller attempts to inject multiInstanceQualified: true!
    const multiRes = await fetch(`${appSrv.baseUrl}/api/mining/control`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        action: 'ACTIVATE_MINING',
        instances: ['LCE-001', 'LCE-002'],
        multiInstanceQualified: true,
      }),
    });
    assert.equal(multiRes.status, 403);
    assert.equal(
      (await multiRes.json()).reasonCode,
      'FIRST_PRODUCTION_QUALIFICATION_SINGLE_INSTANCE_REQUIRED'
    );

    // 1e. Missing LEEWAY_MINING_PAYOUT_ADDRESS fails closed (never substitutes an example wallet!)
    const noPayoutApp = await harness.spawnApp({
      ...harness.env,
      LEEWAY_MINING_PAYOUT_ADDRESS: '',
    });
    try {
      const res = await fetch(`${noPayoutApp.baseUrl}/api/mining/control`, {
        method: 'POST',
        headers: creatorAuth,
        body: JSON.stringify({ action: 'ACTIVATE_MINING', instances: ['LCE-001'] }),
      });
      assert.equal(res.status, 503);
      assert.equal((await res.json()).reasonCode, 'CREATOR_PAYOUT_ADDRESS_UNCONFIGURED');
    } finally {
      await noPayoutApp.close();
    }

    // 1f. Missing LEEWAY_LCE_RUNTIME_URL fails closed (never substitutes a fake replacement miner!)
    const noLceApp = await harness.spawnApp({
      ...harness.env,
      LEEWAY_LCE_RUNTIME_URL: '',
    });
    try {
      const res = await fetch(`${noLceApp.baseUrl}/api/mining/control`, {
        method: 'POST',
        headers: creatorAuth,
        body: JSON.stringify({ action: 'ACTIVATE_MINING', instances: ['LCE-001'] }),
      });
      assert.equal(res.status, 503);
      assert.equal((await res.json()).reasonCode, 'ORIGINAL_LCE_RUNTIME_UNCONFIGURED');
    } finally {
      await noLceApp.close();
    }
  } finally {
    await appSrv.close();
    await harness.closeAll();
  }
});

test('2. Creator activates 1 genuine LCE instance (LCE-001): autonomous background mining runs real SHA-256d, submits cryptographically verified shares, reconciles watch-only wallet, and coordinates occupational employees', async () => {
  const harness = await startMiningHarness();
  const appSrv = await harness.spawnApp();
  const creatorAuth = {
    'Content-Type': 'application/json',
    Authorization: 'Bearer tok-creator-root-trust-001',
  };

  try {
    const actRes = await fetch(`${appSrv.baseUrl}/api/mining/control`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        action: 'ACTIVATE_MINING',
        instances: ['LCE-001'],
        resourceBudget: {
          maxHashesPerSlice: 2000,
          maxCpuPercent: 75,
          maxPowerWatts: 3000,
          loopIntervalMs: 120,
        },
        autoRecovery: { enabled: true, maxConsecutiveFailures: 3, backoffMs: 50 },
      }),
    });
    assert.equal(actRes.status, 200);
    const actData = await actRes.json();
    assert.equal(actData.mandate.state, 'ACTIVE', actData.telemetry?.lastError ?? 'No error detail');
    assert.deepEqual(actData.mandate.authorizedInstances, ['LCE-001']);
    assert.equal(actData.mandate.creatorPayoutAddressVerified, CREATOR_TEST_PAYOUT_ADDRESS);
    assert.equal(actData.mandate.spendKeysHeld, 0);

    // Let the continuous autonomous supervisor run additional background cycles WITHOUT manual API calls
    await sleep(420);

    const statusRes = await fetch(`${appSrv.baseUrl}/api/mining/status`, {
      headers: { Authorization: 'Bearer tok-creator-root-trust-001' },
    });
    assert.equal(statusRes.status, 200);
    const status = await statusRes.json();

    assert.equal(status.supervisorLoopRunning, true);
    assert.equal(status.masterTabletIndependent, true);
    assert.equal(status.telemetry.lceHostConnected, true);
    assert.equal(status.telemetry.lceSubsystemsReported.length, 11);
    assert.ok(status.telemetry.totalCyclesExecuted >= 2, 'Expected autonomous multi-cycle execution');
    assert.ok(status.telemetry.totalHashesComputed >= 4000, 'Expected real SHA-256d hashes across multiple slices');
    assert.ok(status.telemetry.measuredSustainedHashrateHs > 0, 'Expected real measured hash rate > 0 H/s');
    assert.equal(status.telemetry.targetAchieved, false);
    assert.ok(status.telemetry.acceptedShares >= 1, 'Expected cryptographically verified accepted shares');
    assert.equal(status.telemetry.rejectedShares, 0);
    assert.ok(harness.state.submittedShares.length >= 1, 'Job server independently verified SHA-256d proof of work');
    assert.equal(status.telemetry.confirmedWalletRewardsBtc, '0.00425000 BTC');
    assert.equal(status.telemetry.confirmedUtxoCount, 3);
    assert.ok(harness.checkpoints.length >= 2, 'Expected Continuum checkpoints forwarded');

    // Verify non-overlapping nonce slices in audit trail
    const sliceAudits = status.recentAutonomousAuditTrail.filter(
      (a) => a.canonicalId === 'agent-worker-scheduler' && a.action === 'DISPATCH_NONOVERLAPPING_SHA256D_SLICE'
    );
    assert.ok(sliceAudits.length >= 2);
    const ranges = sliceAudits.map((a) => {
      const m = a.detail.match(/nonces=\[(\d+)\.\.(\d+)\]/);
      return m ? [Number(m[1]), Number(m[2])] : null;
    });
    assert.ok(ranges.every(Boolean));
    // Audit trail is newest-first; ensure ranges are strictly disjoint
    for (let i = 0; i < ranges.length - 1; i += 1) {
      assert.ok(ranges[i][0] > ranges[i + 1][1], 'Nonce slices must not overlap');
    }

    // Verify permanent occupational Mining identities participated in autonomous operation
    const activeAgents = new Set(status.recentAutonomousAuditTrail.map((a) => a.canonicalId));
    for (const requiredId of [
      'agent-director-mining',
      'agent-worker-scheduler',
      'agent-pool-monitor',
      'agent-wallet-ledger',
      'agent-cfo-treasury',
      'agent-compliance-veritas',
      'agent-receipts-comms',
    ]) {
      assert.ok(activeAgents.has(requiredId), `Expected autonomous action from ${requiredId}`);
    }
  } finally {
    await appSrv.close();
    await harness.closeAll();
  }
});

test('3. Stale job detection discards stale work cleanly and bounded failure recovery restores autonomous mining', async () => {
  const harness = await startMiningHarness();
  const appSrv = await harness.spawnApp();
  const creatorAuth = {
    'Content-Type': 'application/json',
    Authorization: 'Bearer tok-creator-root-trust-001',
  };

  try {
    const actRes = await fetch(`${appSrv.baseUrl}/api/mining/control`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        action: 'ACTIVATE_MINING',
        instances: ['LCE-001'],
        resourceBudget: { maxHashesPerSlice: 1500, loopIntervalMs: 120 },
        autoRecovery: { enabled: true, maxConsecutiveFailures: 3, backoffMs: 50 },
      }),
    });
    assert.equal(actRes.status, 200);

    // Inject stale job and wait for supervisor cycle
    harness.state.injectStaleNext = true;
    await sleep(220);

    // Inject transient worker/job fault and wait for bounded recovery + subsequent healthy cycle
    harness.state.injectJobFailuresRemaining = 1;
    await sleep(340);

    const statusRes = await fetch(`${appSrv.baseUrl}/api/mining/status`, {
      headers: { Authorization: 'Bearer tok-creator-root-trust-001' },
    });
    const status = await statusRes.json();

    assert.ok(status.telemetry.staleJobsDetected >= 1, 'Expected stale job detection');
    assert.ok(status.telemetry.recoveriesAttempted >= 1, 'Expected bounded recovery attempt');
    assert.ok(status.telemetry.recoveriesSucceeded >= 1, 'Expected bounded recovery success');
    assert.ok(harness.state.recoverCalls >= 1, 'Expected /v1/lce/recover call on Original LCE');
    assert.equal(status.mandate.state, 'ACTIVE');
    assert.ok(
      status.recentAutonomousAuditTrail.some(
        (a) => a.canonicalId === 'agent-diagnostics-recovery' && a.action === 'BOUNDED_WORKER_RECOVERY'
      ),
      'Expected agent-diagnostics-recovery audit record'
    );
  } finally {
    await appSrv.close();
    await harness.closeAll();
  }
});

test('4. Master Tablet independence & server restart persistence: Standing Mandate auto-resumes mining across server restart', async () => {
  const harness = await startMiningHarness();
  let appSrv = await harness.spawnApp();
  const creatorAuth = {
    'Content-Type': 'application/json',
    Authorization: 'Bearer tok-creator-root-trust-001',
  };

  try {
    const actRes = await fetch(`${appSrv.baseUrl}/api/mining/control`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        action: 'ACTIVATE_MINING',
        instances: ['LCE-001'],
        resourceBudget: { maxHashesPerSlice: 1500, loopIntervalMs: 120 },
      }),
    });
    assert.equal(actRes.status, 200);
    const initialStatus = await (
      await fetch(`${appSrv.baseUrl}/api/mining/status`, {
        headers: { Authorization: 'Bearer tok-creator-root-trust-001' },
      })
    ).json();
    const cyclesBeforeRestart = initialStatus.telemetry.totalCyclesExecuted;

    // Shut down Express server #1 completely (simulates restart & zero Master Tablet clients)
    await appSrv.close();

    // Start fresh Express server #2 on same staging directory -> must auto-resume without Creator re-clicking!
    appSrv = await harness.spawnApp();
    await sleep(360);

    const resumedStatus = await (
      await fetch(`${appSrv.baseUrl}/api/mining/status`, {
        headers: { Authorization: 'Bearer tok-creator-root-trust-001' },
      })
    ).json();
    assert.equal(resumedStatus.mandate.state, 'ACTIVE');
    assert.equal(resumedStatus.supervisorLoopRunning, true);
    assert.ok(
      resumedStatus.telemetry.totalCyclesExecuted > cyclesBeforeRestart,
      'Expected autonomous mining cycles to keep advancing after restart'
    );
  } finally {
    await appSrv.close();
    await harness.closeAll();
  }
});

test('5. Suspend, Resume, Stop/Revoke lifecycle and embedded START_HASH_WORKLOAD standing-mandate gate', async () => {
  const harness = await startMiningHarness();
  const appSrv = await harness.spawnApp();
  const creatorAuth = {
    'Content-Type': 'application/json',
    Authorization: 'Bearer tok-creator-root-trust-001',
  };

  try {
    // Enroll & qualify agent-director-mining
    assert.equal(
      (
        await fetch(`${appSrv.baseUrl}/api/workforce/employees/agent-director-mining/enroll`, {
          method: 'POST',
          headers: creatorAuth,
          body: JSON.stringify({}),
        })
      ).status,
      201
    );
    assert.equal(
      (
        await fetch(`${appSrv.baseUrl}/api/workforce/employees/agent-director-mining/qualify`, {
          method: 'POST',
          headers: creatorAuth,
          body: JSON.stringify({}),
        })
      ).status,
      200
    );

    // Activate Standing Mandate
    const act = await fetch(`${appSrv.baseUrl}/api/mining/control`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        action: 'ACTIVATE_MINING',
        instances: ['LCE-001'],
        resourceBudget: { maxHashesPerSlice: 1500, loopIntervalMs: 150 },
      }),
    });
    assert.equal(act.status, 200);

    // While ACTIVE, agent-director-mining IS authorized for START_HASH_WORKLOAD!
    const execMining = await fetch(`${appSrv.baseUrl}/api/workforce/execute`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        canonicalId: 'agent-director-mining',
        action: 'START_HASH_WORKLOAD',
        objective: 'Supervise active LCE-001 hash workload under Creator Standing Mandate',
      }),
    });
    assert.equal(execMining.status, 200);
    const execMiningData = await execMining.json();
    assert.equal(execMiningData.execution.productionExecutionAuthorized, true);

    // Even during ACTIVE mining, SPEND_CRYPTO remains 403!
    const spendWhileActive = await fetch(`${appSrv.baseUrl}/api/mining/control`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({ action: 'SPEND_CRYPTO' }),
    });
    assert.equal(spendWhileActive.status, 403);

    // SUSPEND -> 200, state SUSPENDED, loop stopped
    const susp = await fetch(`${appSrv.baseUrl}/api/mining/control`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({ action: 'SUSPEND_MINING' }),
    });
    assert.equal(susp.status, 200);
    assert.equal((await susp.json()).mandate.state, 'SUSPENDED');

    // RESUME -> 200, state ACTIVE, loop running
    const resu = await fetch(`${appSrv.baseUrl}/api/mining/control`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({ action: 'RESUME_MINING' }),
    });
    assert.equal(resu.status, 200);
    assert.equal((await resu.json()).mandate.state, 'ACTIVE');

    // STOP -> 200, state STOPPED, revokedAtUtc set
    const stop = await fetch(`${appSrv.baseUrl}/api/mining/control`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({ action: 'STOP_MINING' }),
    });
    assert.equal(stop.status, 200);
    const stopData = await stop.json();
    assert.equal(stopData.mandate.state, 'STOPPED');
    assert.ok(stopData.mandate.revokedAtUtc);

    // After STOP, START_HASH_WORKLOAD is blocked again -> 403 STANDING_MINING_MANDATE_REQUIRED
    const blockedAfterStop = await fetch(`${appSrv.baseUrl}/api/workforce/execute`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        canonicalId: 'agent-director-mining',
        action: 'START_HASH_WORKLOAD',
        objective: 'Attempt hash workload after Creator revoked Standing Mandate',
      }),
    });
    assert.equal(blockedAfterStop.status, 403);
    assert.equal((await blockedAfterStop.json()).reasonCode, 'STANDING_MINING_MANDATE_REQUIRED');

    // Verify monotonic fencing epoch incremented cleanly on Stop/Suspend and no cycles continue after STOP
    const statusAfterStop = await (
      await fetch(`${appSrv.baseUrl}/api/mining/status`, {
        headers: { Authorization: 'Bearer tok-creator-root-trust-001' },
      })
    ).json();
    assert.equal(statusAfterStop.mandate.state, 'STOPPED');
    assert.equal(statusAfterStop.supervisorLoopRunning, false);
    assert.ok(statusAfterStop.mandateFencingEpoch >= 3, 'Expected monotonic fencing epoch across Suspend/Resume/Stop');
    const cyclesFrozen = statusAfterStop.telemetry.totalCyclesExecuted;
    await sleep(220);
    const statusLater = await (
      await fetch(`${appSrv.baseUrl}/api/mining/status`, {
        headers: { Authorization: 'Bearer tok-creator-root-trust-001' },
      })
    ).json();
    assert.equal(statusLater.telemetry.totalCyclesExecuted, cyclesFrozen, 'Stopped mandate must never execute additional cycles');
  } finally {
    await appSrv.close();
    await harness.closeAll();
  }
});

test('6. Independent Mathematical Reference Verification: Bitcoin Genesis Block #0, Block #1, and compact nBits 256-bit target comparison', () => {
  // Bitcoin Genesis Block #0 canonical reference vector
  const genesisHeader80 = buildBitcoinBlockHeader80({
    version: 1,
    prevBlockHashHex: '0000000000000000000000000000000000000000000000000000000000000000',
    merkleRootHex: '4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b',
    timestamp: 1231006505,
    bitsHex: '1d00ffff',
    nonce: 2083236893,
  });
  assert.equal(genesisHeader80.length, 80);
  const genesisHash = hashBitcoinBlockHeader80Hex(genesisHeader80);
  assert.equal(
    genesisHash,
    '000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f',
    'Genesis Block #0 double-SHA-256 must match canonical Bitcoin mainnet block hash'
  );

  // Compact nBits target decoding & 256-bit numerical comparison
  const genesisTarget = decodeCompactBitsTarget('1d00ffff');
  assert.equal(
    genesisTarget,
    0x00000000ffff0000000000000000000000000000000000000000000000000000n
  );
  assert.equal(hashMeetsTarget256(genesisHash, genesisTarget), true);
  assert.equal(hashMeetsTarget256('ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff', genesisTarget), false);

  // Execute real 80-byte binary work slice right around the Genesis nonce and confirm exact hit
  const genesisPrefix76Hex = genesisHeader80.subarray(0, 76).toString('hex');
  const slice = executeSha256dWorkSlice({
    jobId: 'ref-bitcoin-genesis-0',
    headerHex: genesisPrefix76Hex,
    bitsHex: '1d00ffff',
    nonceStart: 2083236890,
    maxHashes: 10,
  });
  assert.equal(slice.headerFormat, 'BITCOIN_80_BYTE_BINARY_SHA256D');
  assert.equal(slice.validShares.length, 1);
  assert.equal(slice.validShares[0].nonce, 2083236893);
  assert.equal(
    slice.validShares[0].hashHex,
    '000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f'
  );

  // Bitcoin Block #1 canonical reference vector
  const block1Header80 = buildBitcoinBlockHeader80({
    version: 1,
    prevBlockHashHex: '000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f',
    merkleRootHex: '0e3e2357e806b6cdb1f70b54c3a3a17b6714ee1f0e68bebb44a74b1efd512098',
    timestamp: 1231469665,
    bitsHex: '1d00ffff',
    nonce: 2573394689,
  });
  const block1Hash = hashBitcoinBlockHeader80Hex(block1Header80);
  assert.equal(
    block1Hash,
    '00000000839a8e6886ab5951d76f411475428afc90947ee320161bbf18eb6048',
    'Bitcoin Block #1 double-SHA-256 must match canonical mainnet hash'
  );
  assert.equal(hashMeetsTarget256(block1Hash, genesisTarget), true);
});

