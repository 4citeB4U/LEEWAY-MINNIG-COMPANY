/*
LEEWAY HEADER — DO NOT REMOVE
REGION: TESTS.ELASTIC.MATRIX
TAG: LEEWAY.TESTS.ELASTIC.MATRIX
5WH:
  WHAT: Automated tests verifying elastic CPU Matrix scaling posture, selective activation, and honest telemetry contracts
  WHY: Confirm elastic architecture behaves deterministically from single-host staging to multi-node specifications without fake claims
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: tests/elastic-architecture.test.mjs
  WHEN: 2026-12-12
  HOW: Executes node:test assertions against server/elasticMatrix.ts and live Express /api/elastic/* endpoints
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-lce-orchestrator, agent-compliance-veritas
AUTHORITY: Leonard Lee — The Creator / LeeWay Industries
LICENSE: PROPRIETARY
*/

import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { createWorkforceServer } from '../server.ts';
import { ORIGINAL_LCE_SUBSYSTEMS, sha256dHex } from '../server/miningOperations.ts';

const CREATOR_TEST_PAYOUT = 'bc1qleewaycr3at0rwatch0nly2222222222222222';

async function sleep(ms) {
  await new Promise((r) => setTimeout(r, ms));
}

async function startElasticHarness() {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'leeway-elastic-'));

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
        'tok-creator-alpha-001': {
          active: true,
          sub: 'leonard-lee-creator',
          tenant_id: 'tenant-alpha',
          scope: 'openid leeway:workforce:read leeway:workforce:execute leeway:creator:root',
          roles: ['leeway:creator', 'leeway:operator'],
        },
        'tok-operator-beta-002': {
          active: true,
          sub: 'op-tenant-beta',
          tenant_id: 'tenant-beta',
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

  // Loopback Sovereign Model Gateway (to count exact invocations: deterministic=0 vs reasoning=1)
  let modelCalls = 0;
  const modelServer = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    modelCalls += 1;
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        model: parsed.model,
        response: `Shared sovereign reasoning advisory for ${parsed.employeeCanonicalId}`,
      })
    );
  });
  await new Promise((r) => modelServer.listen(0, '127.0.0.1', r));
  const modelUrl = `http://127.0.0.1:${modelServer.address().port}/api/generate`;

  // Loopback Original LCE & Job API for distributed elastic LCE test
  const headerHex = '00000020' + '22'.repeat(72) + '00000000';
  const acceptedShares = [];
  const lceServer = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const raw = Buffer.concat(chunks).toString('utf8');
    const body = raw ? JSON.parse(raw) : {};
    if (req.url === '/v1/lce/readiness') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ready: true, subsystems: [...ORIGINAL_LCE_SUBSYSTEMS] }));
      return;
    }
    if (req.url === '/v1/lce/activate' || req.url === '/v1/lce/stop' || req.url === '/v1/lce/suspend') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }
    if (req.url === '/v1/lce/sha256d-batch' && req.method === 'POST') {
      const intervalStartUtc = new Date().toISOString();
      const totalRange = body.nonceEnd - body.nonceStart + 1;
      const perWorker = Math.floor(totalRange / body.workerIds.length);
      const remainder = totalRange % body.workerIds.length;
      let cursor = body.nonceStart;
      const workerResults = body.workerIds.map((workerId, index) => {
        const count = perWorker + (index < remainder ? 1 : 0);
        const nonceStart = cursor;
        cursor += count;
        const validShares = [];
        for (let nonce = nonceStart; nonce <= nonceStart + count - 1; nonce += 1) {
          const hashHex = sha256dHex(body.headerHex.slice(0, 152), nonce);
          if (hashHex.startsWith('00')) validShares.push({ nonce, hashHex });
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
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        schema: 'leeway.mining.lce-sha256d-batch-result.v1',
        status: 'COMPLETED',
        mandateId: body.mandateId,
        jobId: body.jobId,
        workId: body.workId,
        fencingEpoch: body.fencingEpoch,
        uniqueEvaluations: String(workerResults.reduce((sum, result) => sum + BigInt(result.uniqueEvaluations), 0n)),
        intervalStartUtc,
        intervalEndUtc,
        workerResults,
        veritas: { status: 'PASS', decisionId: 'TEST_ONLY_NOT_INDEPENDENT_VERITAS' },
        receipt: { status: 'ADMITTED', receiptId: 'TEST_ONLY_NOT_CANONICAL_RECEIPT', sha256: 'd'.repeat(64) },
        continuum: { status: 'CHECKPOINTED', recordId: 'TEST_ONLY_NOT_CONTINUUM', sha256: 'c'.repeat(64) },
      }));
      return;
    }
    if (req.url === '/v1/mining/job') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          jobId: 'job-elastic-01',
          headerHex,
          targetLeadingZeroHexChars: 2,
          stale: false,
        })
      );
      return;
    }
    if (req.url === '/v1/mining/submit') {
      const expected = sha256dHex(headerHex.slice(0, 152), Number(body.nonce));
      const ok = body.hashHex === expected && expected.startsWith('00');
      if (ok) acceptedShares.push(body);
      res.writeHead(ok ? 200 : 400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ accepted: ok }));
      return;
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise((r) => lceServer.listen(0, '127.0.0.1', r));
  const lceUrl = `http://127.0.0.1:${lceServer.address().port}`;

  const env = {
    LEEWAY_MCP_AUTH_ISSUER: oidcIssuer,
    LEEWAY_AGENT_VT_OIDC_CLIENT_ID: 'leeway-master-tablet',
    LEEWAY_TABLET_MODEL_ENDPOINT: modelUrl,
    LEEWAY_LCE_RUNTIME_URL: lceUrl,
    LEEWAY_MINING_JOB_API_URL: lceUrl,
    LEEWAY_MINING_PAYOUT_ADDRESS: CREATOR_TEST_PAYOUT,
    LEEWAY_WORKPLANE_CONTROL_TOKEN: 'test-control-token-mining',
  };

  const app = createWorkforceServer({ stagingBaseDir: tempDir, env });
  const httpSrv = http.createServer(app);
  await new Promise((r) => httpSrv.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${httpSrv.address().port}`;

  return {
    baseUrl,
    getModelCalls: () => modelCalls,
    acceptedShares,
    closeAll: async () => {
      app.locals.miningSupervisor?.stopLoop();
      await Promise.all([
        new Promise((r) => httpSrv.close(r)),
        new Promise((r) => oidcServer.close(r)),
        new Promise((r) => modelServer.close(r)),
        new Promise((r) => lceServer.close(r)),
      ]);
      fs.rmSync(tempDir, { recursive: true, force: true });
    },
  };
}

test('1. Qualification #1-#6 & #11: Single-CPU, Multi-Core, Multi-Node heterogeneous scaling, Selective Activation, Essential Reservations, Owner Consent & Provider Guards', async () => {
  const h = await startElasticHarness();
  const creatorAuth = {
    'Content-Type': 'application/json',
    Authorization: 'Bearer tok-creator-alpha-001',
  };

  try {
    // Reject missing owner consent (403)
    const noConsent = await fetch(`${h.baseUrl}/api/elastic/nodes/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer tok-operator-beta-002',
      },
      body: JSON.stringify({
        nodeId: 'node-unconsented',
        hardwareFingerprint: 'hw-fp-unconsented-01',
        ownerConsentVerified: false,
        providerClass: 'SOVEREIGN_OWNED',
        architecture: 'x86_64',
        physicalCores: 4,
        physicalMemoryMb: 4096,
      }),
    });
    assert.equal(noConsent.status, 403);
    assert.equal((await noConsent.json()).reasonCode, 'OWNER_CONSENT_REQUIRED');

    // Reject mining on prohibited hosted / customer device (Article VII -> 403)
    const badMining = await fetch(`${h.baseUrl}/api/elastic/nodes/register`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        nodeId: 'node-customer-01',
        hardwareFingerprint: 'hw-fp-customer-01',
        ownerConsentVerified: true,
        providerClass: 'CUSTOMER_RESOURCE',
        architecture: 'arm64',
        physicalCores: 4,
        physicalMemoryMb: 4096,
        eligibleWorkloads: ['MINING'],
      }),
    });
    assert.equal(badMining.status, 403);
    assert.equal((await badMining.json()).reasonCode, 'PROHIBITED_MINING_ENVIRONMENT');

    // Qualification #1: Minimum eligible 1-core single-processor node
    const reg1 = await fetch(`${h.baseUrl}/api/elastic/nodes/register`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        nodeId: 'cpu-single-01',
        hardwareFingerprint: 'hw-fp-single-01',
        ownerConsentVerified: true,
        providerClass: 'SOVEREIGN_OWNED',
        architecture: 'x86_64',
        physicalCores: 1,
        physicalMemoryMb: 1024,
        eligibleWorkloads: ['HOSTING', 'SECURITY', 'CONTINUITY', 'COMMUNICATIONS', 'EXECUTIVE_INTELLIGENCE', 'DEPARTMENT_WORKFORCE', 'MINING'],
      }),
    });
    assert.equal(reg1.status, 201);

    // Duplicate hardwareFingerprint prevented (409)
    const dupFp = await fetch(`${h.baseUrl}/api/elastic/nodes/register`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        nodeId: 'cpu-single-clone',
        hardwareFingerprint: 'hw-fp-single-01',
        ownerConsentVerified: true,
        providerClass: 'SOVEREIGN_OWNED',
        architecture: 'x86_64',
        physicalCores: 1,
        physicalMemoryMb: 1024,
      }),
    });
    assert.equal(dupFp.status, 409);
    assert.equal((await dupFp.json()).reasonCode, 'DUPLICATE_RESOURCE_ACCOUNTING_PREVENTED');

    // Qualify single-core node (real measured benchmark > 0 H/s)
    const qual1 = await fetch(`${h.baseUrl}/api/elastic/nodes/cpu-single-01/qualify`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({}),
    });
    assert.equal(qual1.status, 200);
    const qual1Data = await qual1.json();
    assert.ok(qual1Data.node.measuredMetrics.measuredSha256dHs > 0);

    // Qualification #11: Cross-department prioritization — Mining CANNOT eat the 1-core Essential Reserve,
    // whereas an Essential SECURITY workload CAN execute on that 1-core node!
    const miningBlockedByEssential = await fetch(`${h.baseUrl}/api/elastic/workloads/activate`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        workloadId: 'wl-mining-blocked-essential',
        departmentId: 'dept-mining',
        domain: 'MINING',
        requestedCores: 1,
        requestedMemoryMb: 256,
      }),
    });
    assert.equal(miningBlockedByEssential.status, 503);
    assert.equal((await miningBlockedByEssential.json()).lease.state, 'SUSPENDED_SAFE_WAITING');

    const essentialSec = await fetch(`${h.baseUrl}/api/elastic/workloads/activate`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        workloadId: 'wl-essential-security-01',
        departmentId: 'dept-security',
        domain: 'SECURITY',
        requestedCores: 1,
        requestedMemoryMb: 512,
      }),
    });
    assert.equal(essentialSec.status, 200);
    const secLease = (await essentialSec.json()).lease;
    assert.equal(secLease.unifiedGpuAuthority, 'leeway-gpu-unified-v1');
    await fetch(`${h.baseUrl}/api/elastic/workloads/${secLease.leaseId}/release`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({}),
    });

    // Qualification #2 & #5: Resource expansion — add multi-core heterogeneous arm64 + riscv64 nodes
    for (const spec of [
      { nodeId: 'cpu-arm-02', fp: 'hw-fp-arm-02', arch: 'arm64', cores: 4, mem: 8192 },
      { nodeId: 'cpu-riscv-03', fp: 'hw-fp-riscv-03', arch: 'riscv64', cores: 4, mem: 8192 },
    ]) {
      const r = await fetch(`${h.baseUrl}/api/elastic/nodes/register`, {
        method: 'POST',
        headers: creatorAuth,
        body: JSON.stringify({
          nodeId: spec.nodeId,
          hardwareFingerprint: spec.fp,
          ownerConsentVerified: true,
          providerClass: 'SOVEREIGN_OWNED',
          architecture: spec.arch,
          physicalCores: spec.cores,
          physicalMemoryMb: spec.mem,
          eligibleWorkloads: ['HOSTING', 'SECURITY', 'DEPARTMENT_WORKFORCE', 'MINING'],
        }),
      });
      assert.equal(r.status, 201);
      const q = await fetch(`${h.baseUrl}/api/elastic/nodes/${spec.nodeId}/qualify`, {
        method: 'POST',
        headers: creatorAuth,
        body: JSON.stringify({}),
      });
      assert.equal(q.status, 200);
    }

    // Qualification #4: Selective Resource Activation — 1-core workload activates ONLY 1 node, keeping 2 nodes IDLE!
    const selRes = await fetch(`${h.baseUrl}/api/elastic/workloads/activate`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        workloadId: 'wl-selective-1c',
        departmentId: 'dept-engineering',
        domain: 'DEPARTMENT_WORKFORCE',
        requestedCores: 1,
        requestedMemoryMb: 512,
      }),
    });
    assert.equal(selRes.status, 200);
    const selLease = (await selRes.json()).lease;
    assert.equal(selLease.activatedNodes.length, 1);
    assert.equal(selLease.idleNodesPreservedCount, 2, 'Two qualified nodes must remain IDLE');

    // Qualification #3: Simultaneous multi-node execution across multiple heterogeneous nodes under ONE LeeWay GPU
    const multiRes = await fetch(`${h.baseUrl}/api/elastic/workloads/activate`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        workloadId: 'wl-multinode-spread',
        departmentId: 'dept-mining',
        domain: 'MINING',
        lceGroupId: 'LCE-001',
        requestedCores: 4,
        requestedMemoryMb: 1024,
        preferMultiNodeSpread: true,
      }),
    });
    assert.equal(multiRes.status, 200);
    const multiLease = (await multiRes.json()).lease;
    assert.ok(multiLease.activatedNodes.length >= 2, 'Expected simultaneous multi-node allocation');
    assert.equal(multiLease.unifiedGpuAuthority, 'leeway-gpu-unified-v1');

    // Scale honesty check: million-processor NEVER claimed!
    const status = await (
      await fetch(`${h.baseUrl}/api/elastic/status`, {
        headers: { Authorization: 'Bearer tok-creator-alpha-001' },
      })
    ).json();
    assert.equal(status.scaleHonesty.millionProcessorDemonstrated, false);
    assert.equal(status.scaleHonesty.linearScalingAssumed, false);
    assert.equal(status.scaleHonesty.unlimitedMemoryAssumed, false);
    assert.equal(status.veritasDecision, 'PENDING_INDEPENDENT_VERITAS');
    assert.equal(status.receiptStatus, 'NO_CANONICAL_RECEIPT_ISSUED');
  } finally {
    await h.closeAll();
  }
});

test('2. Qualification #6-#10, #14 & #15: Controlled Component Replacement, Disconnect/Failover, Stale Fencing-Epoch Rejection, Safe Waiting -> Resumption, Tenant Isolation & Revocation', async () => {
  const h = await startElasticHarness();
  const creatorAuth = {
    'Content-Type': 'application/json',
    Authorization: 'Bearer tok-creator-alpha-001',
  };
  const betaAuth = {
    'Content-Type': 'application/json',
    Authorization: 'Bearer tok-operator-beta-002',
  };

  try {
    // Register & qualify 2 sovereign nodes for tenant-alpha
    for (const [id, fp] of [
      ['node-a1', 'hw-fp-a1-999'],
      ['node-a2', 'hw-fp-a2-999'],
    ]) {
      await fetch(`${h.baseUrl}/api/elastic/nodes/register`, {
        method: 'POST',
        headers: creatorAuth,
        body: JSON.stringify({
          nodeId: id,
          hardwareFingerprint: fp,
          ownerConsentVerified: true,
          providerClass: 'SOVEREIGN_OWNED',
          architecture: 'x86_64',
          physicalCores: 4,
          physicalMemoryMb: 4096,
          eligibleWorkloads: ['HOSTING', 'DEPARTMENT_WORKFORCE', 'MINING'],
        }),
      });
      await fetch(`${h.baseUrl}/api/elastic/nodes/${id}/qualify`, {
        method: 'POST',
        headers: creatorAuth,
        body: JSON.stringify({}),
      });
    }

    // Qualification #14: Tenant isolation — Tenant Beta sees 0 nodes from Tenant Alpha & cannot revoke node-a1
    const betaStatus = await (
      await fetch(`${h.baseUrl}/api/elastic/status`, {
        headers: { Authorization: 'Bearer tok-operator-beta-002' },
      })
    ).json();
    assert.equal(betaStatus.nodes.length, 0);
    const betaRevoke = await fetch(`${h.baseUrl}/api/elastic/nodes/node-a1/revoke`, {
      method: 'POST',
      headers: betaAuth,
      body: JSON.stringify({ reason: 'Cross-tenant hijack attempt' }),
    });
    assert.equal(betaRevoke.status, 404);

    // Activate a workload on 1 node
    const wlRes = await fetch(`${h.baseUrl}/api/elastic/workloads/activate`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        workloadId: 'wl-continuity-test',
        departmentId: 'dept-engineering',
        domain: 'DEPARTMENT_WORKFORCE',
        requestedCores: 2,
        requestedMemoryMb: 1024,
      }),
    });
    assert.equal(wlRes.status, 200);
    const origLease = (await wlRes.json()).lease;
    const assignedNodeId = origLease.activatedNodes[0].nodeId;
    const oldEpoch = origLease.fencingEpoch;

    // Qualification #7: Controlled component replacement preserves leases & blocks Golden Formula replacement
    const blockFormulaSwap = await fetch(
      `${h.baseUrl}/api/elastic/components/golden-formula-authority/replace`,
      {
        method: 'POST',
        headers: creatorAuth,
        body: JSON.stringify({
          newImplementationId: 'unauthorized-formula-v2',
          newVersion: '2.0.0',
          changeControlRef: 'CHG-ILLEGAL-001',
          compatibleContracts: ['FORMULA_EVALUATOR_ISOLATED'],
        }),
      }
    );
    assert.equal(blockFormulaSwap.status, 403);
    assert.equal((await blockFormulaSwap.json()).reasonCode, 'PROTECTED_CONSTITUTIONAL_COMPONENT');

    const validSwap = await fetch(
      `${h.baseUrl}/api/elastic/components/cpu-matrix-scheduler/replace`,
      {
        method: 'POST',
        headers: creatorAuth,
        body: JSON.stringify({
          newImplementationId: 'leeway-cpu-matrix-elastic-v2',
          newVersion: '2.0.0',
          changeControlRef: 'CHG-ELASTIC-2026-001',
          compatibleContracts: ['leeway.cpu-matrix.scheduler.v1'],
        }),
      }
    );
    assert.equal(validSwap.status, 200);
    const swapData = await validSwap.json();
    assert.equal(swapData.stateCustodyPreserved, true);
    assert.equal(swapData.component.version, '2.0.0');

    // Qualification #8: Disconnect assigned node -> workload fails over to healthy sibling & fencingEpoch increments!
    const disc = await fetch(`${h.baseUrl}/api/elastic/nodes/${assignedNodeId}/disconnect`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({ reason: 'Simulated power drop' }),
    });
    assert.equal(disc.status, 200);
    const discData = await disc.json();
    assert.ok(discData.recoveredLeases.includes(origLease.leaseId));

    // Stale worker presenting old fencingEpoch MUST be rejected (409)!
    const staleWrite = await fetch(`${h.baseUrl}/api/elastic/workloads/${origLease.leaseId}/commit`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        fencingEpoch: oldEpoch,
        statePayload: { stale: true },
      }),
    });
    assert.equal(staleWrite.status, 409);
    assert.equal((await staleWrite.json()).reasonCode, 'STALE_WORKER_FENCING_EPOCH_REJECTED');

    // Qualification #6, #9 & #15: Revoke remaining sibling node -> lease enters SUSPENDED_SAFE_WAITING,
    // and unauthorized reactivation of the revoked node is strictly blocked (403)!
    const otherNodeId = assignedNodeId === 'node-a1' ? 'node-a2' : 'node-a1';
    const rev = await fetch(`${h.baseUrl}/api/elastic/nodes/${otherNodeId}/revoke`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({ reason: 'Creator revoked node authorization' }),
    });
    assert.equal(rev.status, 200);
    const revData = await rev.json();
    assert.ok(revData.suspendedLeases.includes(origLease.leaseId));

    const reactivateRevoked = await fetch(`${h.baseUrl}/api/elastic/nodes/${otherNodeId}/qualify`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({}),
    });
    assert.equal(reactivateRevoked.status, 403);
    assert.equal((await reactivateRevoked.json()).reasonCode, 'UNAUTHORIZED_REACTIVATION_OF_REVOKED_NODE');

    // Qualification #10: Add replacement node -> resume-waiting restores workload cleanly!
    await fetch(`${h.baseUrl}/api/elastic/nodes/register`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        nodeId: 'node-a3-replacement',
        hardwareFingerprint: 'hw-fp-a3-999',
        ownerConsentVerified: true,
        providerClass: 'SOVEREIGN_OWNED',
        architecture: 'x86_64',
        physicalCores: 4,
        physicalMemoryMb: 4096,
        eligibleWorkloads: ['HOSTING', 'DEPARTMENT_WORKFORCE', 'MINING'],
      }),
    });
    await fetch(`${h.baseUrl}/api/elastic/nodes/node-a3-replacement/qualify`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({}),
    });
    const resume = await fetch(`${h.baseUrl}/api/elastic/workloads/resume-waiting`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({}),
    });
    assert.equal(resume.status, 200);
    const resumeData = await resume.json();
    assert.equal(resumeData.resumedLeases.length, 1);
    assert.equal(resumeData.resumedLeases[0].state, 'ACTIVE');
    assert.equal(resumeData.stillWaitingCount, 0);
  } finally {
    await h.closeAll();
  }
});

test('3. Qualification #12, #13 & #16: Distributed Elastic LCE Mining + Persistent Employee Continuity (Deterministic vs Shared Model & Resource Release)', async () => {
  const h = await startElasticHarness();
  const creatorAuth = {
    'Content-Type': 'application/json',
    Authorization: 'Bearer tok-creator-alpha-001',
  };

  try {
    // Register & qualify 2 mining-eligible sovereign nodes (total 8 cores)
    for (const [id, fp, arch] of [
      ['lce-cpu-x86-01', 'hw-fp-lce-x86-01', 'x86_64'],
      ['lce-cpu-arm-02', 'hw-fp-lce-arm-02', 'arm64'],
    ]) {
      await fetch(`${h.baseUrl}/api/elastic/nodes/register`, {
        method: 'POST',
        headers: creatorAuth,
        body: JSON.stringify({
          nodeId: id,
          hardwareFingerprint: fp,
          ownerConsentVerified: true,
          providerClass: 'SOVEREIGN_OWNED',
          architecture: arch,
          physicalCores: 4,
          physicalMemoryMb: 4096,
          eligibleWorkloads: ['HOSTING', 'SECURITY', 'DEPARTMENT_WORKFORCE', 'MINING'],
        }),
      });
      await fetch(`${h.baseUrl}/api/elastic/nodes/${id}/qualify`, {
        method: 'POST',
        headers: creatorAuth,
        body: JSON.stringify({}),
      });
    }

    // Qualification #13: Elastic Digital Employment — deterministic capability skips Model Gateway (0 calls),
    // reasoning execution invokes shared Sovereign Model Gateway (1 call), and compute releases to IDLE immediately!
    await fetch(`${h.baseUrl}/api/workforce/employees/agent-director-mining/enroll`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({}),
    });
    await fetch(`${h.baseUrl}/api/workforce/employees/agent-director-mining/qualify`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({}),
    });

    const detRes = await fetch(`${h.baseUrl}/api/workforce/execute`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        canonicalId: 'agent-director-mining',
        objective: 'Deterministic status check without model inference',
        parameters: { deterministicOnly: true },
      }),
    });
    assert.equal(detRes.status, 200);
    const detExec = (await detRes.json()).execution;
    assert.equal(detExec.elasticActivation.intelligenceMode, 'DETERMINISTIC_CAPABILITY_ONLY');
    assert.equal(detExec.elasticActivation.dedicatedModelServerPerEmployee, false);
    assert.equal(h.getModelCalls(), 0, 'Deterministic capability must NOT invoke Model Gateway');

    const reasonRes = await fetch(`${h.baseUrl}/api/workforce/execute`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        canonicalId: 'agent-director-mining',
        objective: 'Executive reasoning review requiring shared sovereign model',
        parameters: { deterministicOnly: false },
      }),
    });
    assert.equal(reasonRes.status, 200);
    const reasonExec = (await reasonRes.json()).execution;
    assert.equal(reasonExec.elasticActivation.intelligenceMode, 'SOVEREIGN_MODEL_INFERENCE_ACTIVATED');
    assert.equal(h.getModelCalls(), 1, 'Reasoning invocation should use shared Sovereign Model Gateway');

    // Both nodes must be back in QUALIFIED_IDLE after employee execution released transient resources!
    const postEmpMatrix = await (
      await fetch(`${h.baseUrl}/api/elastic/status`, {
        headers: { Authorization: 'Bearer tok-creator-alpha-001' },
      })
    ).json();
    assert.equal(postEmpMatrix.summary.qualifiedIdleNodes, 2);
    assert.equal(postEmpMatrix.scaleHonesty.allocatedCores, 0);

    // Qualification #12: Distributed Elastic LCE Mining consumes both qualified CPU Matrix nodes
    const actMining = await fetch(`${h.baseUrl}/api/mining/control`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({
        action: 'ACTIVATE_MINING',
        instances: ['LCE-001'],
        resourceBudget: { maxHashesPerSlice: 2400, loopIntervalMs: 120 },
      }),
    });
    assert.equal(actMining.status, 200);
    await sleep(300);

    const miningStatus = await (
      await fetch(`${h.baseUrl}/api/mining/status`, {
        headers: { Authorization: 'Bearer tok-creator-alpha-001' },
      })
    ).json();
    assert.equal(miningStatus.telemetry.elasticMiningState, 'ELASTIC_DISTRIBUTED_ACTIVE');
    assert.deepEqual(miningStatus.telemetry.elasticActiveNodeIds.sort(), [
      'lce-cpu-arm-02',
      'lce-cpu-x86-01',
    ]);
    // 8 total cores minus 1 essential reserve core = 7 elastic mining cores!
    assert.equal(miningStatus.telemetry.elasticActiveCores, 7);
    assert.ok(miningStatus.telemetry.acceptedShares >= 1, miningStatus.telemetry.lastError ?? 'No accepted synthetic shares');
    assert.ok(h.acceptedShares.length >= 1);

    // Revoke both mining nodes -> autonomous mining enters SAFE_WAITING cleanly (never manufactures capacity!)
    await fetch(`${h.baseUrl}/api/elastic/nodes/lce-cpu-x86-01/revoke`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({ reason: 'Drain mining node 1' }),
    });
    await fetch(`${h.baseUrl}/api/elastic/nodes/lce-cpu-arm-02/revoke`, {
      method: 'POST',
      headers: creatorAuth,
      body: JSON.stringify({ reason: 'Drain mining node 2' }),
    });
    await sleep(260);

    const drainedStatus = await (
      await fetch(`${h.baseUrl}/api/mining/status`, {
        headers: { Authorization: 'Bearer tok-creator-alpha-001' },
      })
    ).json();
    assert.equal(drainedStatus.telemetry.elasticMiningState, 'SAFE_WAITING_NO_ELIGIBLE_CAPACITY');
    assert.equal(drainedStatus.telemetry.elasticActiveCores, 0);
    // Qualification #16: Independent Verification strictly withheld
    assert.equal(drainedStatus.governance.veritasDecision, 'PENDING_INDEPENDENT_VERITAS');
    assert.equal(drainedStatus.governance.receiptAdmitted, false);
  } finally {
    await h.closeAll();
  }
});
