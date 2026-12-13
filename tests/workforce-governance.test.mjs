/*
LEEWAY HEADER — DO NOT REMOVE
REGION: TESTS.GOVERNANCE.SUITE
TAG: LEEWAY.TESTS.WORKFORCE.GOVERNANCE
5WH:
  WHAT: Automated governance test suite verifying OIDC Root of Trust, Runtime Fabric snapshot validation, tenant isolation, storage quarantine, treasury controls, header compliance, and package identity
  WHY: Prove real executed contract behavior across positive and negative paths without security bypasses or constitutional header drift
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: tests/workforce-governance.test.mjs
  WHEN: 2026-12-12
  HOW: Runs tsx --test against live ephemeral Express, loopback OIDC authority, snapshot servers, and the automated LeeWay Header validator
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-security-ciso, agent-compliance-veritas
AUTHORITY: Leonard Lee — The Creator / 4citeB4U/LeeWay-Standards
LICENSE: PROPRIETARY
*/

import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runHeaderValidation } from '../scripts/validate-leeway-headers.mjs';

import { createWorkforceServer } from '../server.ts';
import {
  CANONICAL_FIRST_READ_AUDIT,
  VT_ACCESS_COOKIE,
  getStagingFilePath,
  probeLocalWorkforceRuntime,
  resolveWorkforceMcpConfig,
  validateCanonicalMcpHealthReport,
} from '../server/runtimeContracts.ts';
import { ACCEPTANCE_CHECKLIST_63, CHECKLIST_PHASES } from '../src/data/checklist63.ts';
import {
  DEPARTMENTS,
  EMPLOYEES,
  LCE_EXECUTION_GROUPS,
  MINING_HARDWARE_STACK,
  MINING_P1000_EXPANSION,
  SOVEREIGN_MODELS,
  VERITAS_EVIDENCE_RECORDS,
} from '../src/data/canonicalRegistry.ts';

function startMockOidcServer() {
  const tokens = {
    'tok-creator-tenant-a-999999': {
      active: true,
      sub: 'usr-creator-leonard',
      tenant_id: 'tenant-alpha',
      aud: 'leeway-workforce-mcp',
      scope: 'openid profile leeway:workforce:read leeway:workforce:execute leeway:creator:approve',
      roles: ['leeway:creator'],
      creator_root_of_trust: true,
    },
    'tok-operator-tenant-a-888888': {
      active: true,
      sub: 'usr-operator-a',
      tenant_id: 'tenant-alpha',
      aud: 'leeway-workforce-mcp',
      scope: 'openid profile leeway:workforce:read leeway:workforce:execute',
      roles: ['leeway:operator'],
      creator_root_of_trust: false,
    },
    'tok-operator-tenant-b-777777': {
      active: true,
      sub: 'usr-operator-b',
      tenant_id: 'tenant-beta',
      aud: 'leeway-workforce-mcp',
      scope: 'openid profile leeway:workforce:read leeway:workforce:execute',
      roles: ['leeway:operator'],
      creator_root_of_trust: false,
    },
  };

  let issuerUrl = '';
  const server = http.createServer(async (req, res) => {
    if (req.url === '/.well-known/openid-configuration') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          issuer: issuerUrl,
          authorization_endpoint: `${issuerUrl}/oauth/authorize`,
          token_endpoint: `${issuerUrl}/oauth/token`,
          introspection_endpoint: `${issuerUrl}/oauth/introspect`,
          userinfo_endpoint: `${issuerUrl}/oauth/userinfo`,
        })
      );
      return;
    }

    if (req.url === '/oauth/token' && req.method === 'POST') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          access_token: 'tok-operator-tenant-a-888888',
          token_type: 'Bearer',
          expires_in: 3600,
        })
      );
      return;
    }

    if (req.url === '/oauth/introspect' && req.method === 'POST') {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const bodyStr = Buffer.concat(chunks).toString('utf8');
      const params = new URLSearchParams(bodyStr);
      const token = params.get('token') ?? '';
      const record = tokens[token];
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(record ?? { active: false }));
      return;
    }

    res.writeHead(404);
    res.end();
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      issuerUrl = `http://127.0.0.1:${port}`;
      resolve({
        issuerUrl,
        close: () => new Promise((r) => server.close(r)),
      });
    });
  });
}

function startEphemeralExpress(envOverrides = {}, existingTempDir = null) {
  const tempDir = existingTempDir ?? fs.mkdtempSync(path.join(os.tmpdir(), 'leeway-wcc-gov-'));
  const ownsTempDir = !existingTempDir;
  const app = createWorkforceServer({ stagingBaseDir: tempDir, env: envOverrides });
  const server = http.createServer(app);
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}`,
        tempDir,
        close: () =>
          new Promise((res) => {
            server.close(() => {
              if (ownsTempDir) {
                fs.rmSync(tempDir, { recursive: true, force: true });
              }
              res();
            });
          }),
      });
    });
  });
}

test('1. Article II First-Read Audit uses real SHA-256 digests and preserves exact ACCESS_BLOCKED records', () => {
  const laws = CANONICAL_FIRST_READ_AUDIT.find((d) =>
    d.canonicalPath.endsWith('LEEWAY-CANONICAL-ENGINEERING-LAWS.md')
  );
  assert.ok(laws);
  assert.equal(laws.readStatus, 'READ_IN_FULL');
  assert.match(laws.sourceDigestSha256, /^[a-f0-9]{64}$/);
  assert.equal(laws.linesRead, 191);

  for (const doc of CANONICAL_FIRST_READ_AUDIT) {
    assert.notEqual(doc.sourceDigestSha256, 'VERIFIED_MAIN_SNAPSHOT');
    if (doc.readStatus === 'READ_IN_FULL') {
      assert.match(doc.sourceDigestSha256, /^[a-f0-9]{64}$/);
      assert.ok(typeof doc.linesRead === 'number' && doc.linesRead > 0);
    } else {
      assert.equal(doc.readStatus, 'ACCESS_BLOCKED');
      assert.ok(doc.unresolvedRestriction && doc.unresolvedRestriction.includes('git ls-remote'));
    }
  }
});

test('2. Article IV §2 Runtime snapshot strictly rejects empty {} HTTP 200 and validates canonical v1 schema', async () => {
  let responseMode = 'empty';
  const mockLoopback = http.createServer((req, res) => {
    assert.equal(req.headers.authorization, 'Bearer test-scoped-token-1234567890');
    res.writeHead(200, { 'Content-Type': 'application/json' });
    if (responseMode === 'empty') {
      res.end('{}');
      return;
    }
    if (responseMode === 'stale') {
      res.end(
        JSON.stringify({
          schemaVersion: 'leeway.runtime.codex-workforce-snapshot.v1',
          state: 'AUTHENTICATED_LOCAL_RUNTIME_OBSERVED',
          runtimeDiscovery: 'OBSERVED',
          transport: 'CODEX_LOCAL_THREAD_ADAPTER_LOOPBACK',
          authentication: 'EXISTING_ADAPTER_BEARER_VERIFIED',
          observedAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
          productionExecutionAuthorized: false,
          formulaExecuted: false,
          veritasAccepted: false,
          receiptAdmitted: false,
          learningAdmitted: false,
          authorityBoundary: { canonicalWorkerIdentityVerified: false, primeIdentityVerified: false },
          workers: [],
          events: [],
          collaborationEvents: [],
          primeEvents: [],
          approvalsEvents: [],
        })
      );
      return;
    }
    res.end(
      JSON.stringify({
        schemaVersion: 'leeway.runtime.codex-workforce-snapshot.v1',
        state: 'AUTHENTICATED_LOCAL_RUNTIME_OBSERVED',
        runtimeDiscovery: 'OBSERVED',
        transport: 'CODEX_LOCAL_THREAD_ADAPTER_LOOPBACK',
        authentication: 'EXISTING_ADAPTER_BEARER_VERIFIED',
        serviceIdentity: 'codex-local-adapter-test',
        observedAt: new Date().toISOString(),
        productionExecutionAuthorized: false,
        formulaExecuted: false,
        veritasAccepted: false,
        receiptAdmitted: false,
        learningAdmitted: false,
        authorityBoundary: { canonicalWorkerIdentityVerified: false, primeIdentityVerified: false },
        workers: [{ id: 'w-1', state: 'idle' }],
        events: [{ id: 'e-1', type: 'heartbeat' }],
        collaborationEvents: [],
        primeEvents: [],
        approvalsEvents: [],
      })
    );
  });

  await new Promise((resolve) => mockLoopback.listen(0, '127.0.0.1', resolve));
  const loopbackUrl = `http://127.0.0.1:${mockLoopback.address().port}/v1/workforce/snapshot`;

  try {
    // Empty {} HTTP 200 MUST be rejected
    responseMode = 'empty';
    const emptyRes = await probeLocalWorkforceRuntime(
      { LEEWAY_WORKFORCE_LOCAL_RUNTIME_URL: loopbackUrl },
      'Bearer test-scoped-token-1234567890'
    );
    assert.equal(emptyRes.state, 'BLOCKED');
    assert.equal(emptyRes.reasonCode, 'LOCAL_RUNTIME_SNAPSHOT_CONTRACT_MISMATCH');

    // Stale snapshot (> 15m) MUST be rejected
    responseMode = 'stale';
    const staleRes = await probeLocalWorkforceRuntime(
      { LEEWAY_WORKFORCE_LOCAL_RUNTIME_URL: loopbackUrl },
      'Bearer test-scoped-token-1234567890'
    );
    assert.equal(staleRes.state, 'BLOCKED');
    assert.equal(staleRes.reasonCode, 'LOCAL_RUNTIME_SNAPSHOT_STALE');

    // Valid canonical v1 snapshot succeeds as read-only non-production observation
    responseMode = 'valid';
    const validRes = await probeLocalWorkforceRuntime(
      { LEEWAY_WORKFORCE_LOCAL_RUNTIME_URL: loopbackUrl },
      'Bearer test-scoped-token-1234567890'
    );
    assert.equal(validRes.state, 'AUTHENTICATED_LOCAL_RUNTIME_OBSERVED');
    assert.equal(validRes.reasonCode, 'LOCAL_RUNTIME_SNAPSHOT_VERIFIED');
    assert.equal(validRes.productionExecutionAuthorized, false);
    assert.equal(validRes.snapshotSummary.workerCount, 1);

    // MCP runtime_health contract validator rejects empty {} and accepts valid report
    assert.equal(validateCanonicalMcpHealthReport({}).ok, false);
    const validMcp = validateCanonicalMcpHealthReport({
      jsonrpc: '2.0',
      result: {
        structuredContent: {
          runtimeFabric: { status: 'AVAILABLE', authentication: 'OIDC_ACCESS_TOKEN_VERIFIED' },
          providerComposition: {
            deviceBridge: 'NOT_PROBED',
            continuum: 'NOT_PROBED',
            formula: 'NOT_PROBED',
            independentVeritas: 'NOT_PROBED',
            receiptAdmission: 'NOT_PROBED',
          },
          mutation: 'NOT_ATTEMPTED',
          authenticatedDeviceCommand: 'NOT_PROBED',
        },
      },
    });
    assert.equal(validMcp.ok, true);
  } finally {
    await new Promise((resolve) => mockLoopback.close(resolve));
  }
});

test('3. resolveWorkforceMcpConfig rejects unsafe targets and allows exact HTTPS /mcp', () => {
  for (const target of [
    'http://mcp.example.com/mcp',
    'https://localhost:8443/mcp',
    'https://workforce.local/mcp',
    'https://runtime.internal/mcp',
    'https://127.0.0.1:8443/mcp',
    'https://192.168.1.50/mcp',
    'https://mcp.leeway.example/wrong',
  ]) {
    assert.equal(resolveWorkforceMcpConfig({ LEEWAY_WORKFORCE_MCP_RESOURCE_URL: target }).ok, false);
  }
  assert.equal(
    resolveWorkforceMcpConfig({ LEEWAY_WORKFORCE_MCP_RESOURCE_URL: 'https://mcp.leeway.example/mcp' }).ok,
    true
  );
});

test('4. Article IV §1 & §3 OIDC Root of Trust supports genuine authorized success (200), PKCE session cookie, and strict denials', async () => {
  const oidc = await startMockOidcServer();
  const srv = await startEphemeralExpress({
    LEEWAY_MCP_AUTH_ISSUER: oidc.issuerUrl,
    LEEWAY_AGENT_VT_OIDC_CLIENT_ID: 'leeway-master-tablet',
    LEEWAY_MCP_AUDIENCE: 'leeway-workforce-mcp',
  });

  try {
    // Missing bearer -> 401
    const noAuth = await fetch(`${srv.baseUrl}/api/approvals/authorize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'APPROVE_PILOT', requestId: 'REQ-001' }),
    });
    assert.equal(noAuth.status, 401);

    // Forged caller claims -> 403
    const forged = await fetch(`${srv.baseUrl}/api/approvals/authorize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer tok-creator-tenant-a-999999' },
      body: JSON.stringify({ action: 'APPROVE_PILOT', approved: true, callerApprovalString: 'Leonard Lee' }),
    });
    assert.equal(forged.status, 403);

    // Cross-origin -> 403
    const crossOrigin = await fetch(`${srv.baseUrl}/api/approvals/authorize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://evil.example',
        Authorization: 'Bearer tok-creator-tenant-a-999999',
      },
      body: JSON.stringify({ action: 'APPROVE_PILOT', requestId: 'REQ-001' }),
    });
    assert.equal(crossOrigin.status, 403);

    // Authenticated non-Creator operator rejected on Creator-only approval -> 403
    const nonCreator = await fetch(`${srv.baseUrl}/api/approvals/authorize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer tok-operator-tenant-a-888888',
      },
      body: JSON.stringify({ action: 'APPROVE_PILOT', requestId: 'REQ-001' }),
    });
    assert.equal(nonCreator.status, 403);
    assert.equal((await nonCreator.json()).reasonCode, 'CREATOR_ROOT_OF_TRUST_REQUIRED');

    // Real verified Creator token -> HTTP 200 allowed: true!
    const creatorOk = await fetch(`${srv.baseUrl}/api/approvals/authorize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer tok-creator-tenant-a-999999',
      },
      body: JSON.stringify({ action: 'APPROVE_PILOT', requestId: 'REQ-001' }),
    });
    assert.equal(creatorOk.status, 200);
    const creatorData = await creatorOk.json();
    assert.equal(creatorData.allowed, true);
    assert.equal(creatorData.reasonCode, 'ROOT_OF_TRUST_VERIFIED');
    assert.equal(creatorData.principal.sub, 'usr-creator-leonard');

    // Master Tablet OIDC PKCE start -> callback -> HttpOnly leeway_vt_access cookie -> /api/auth/status
    const startRes = await fetch(`${srv.baseUrl}/api/auth/start`, { redirect: 'manual' });
    assert.equal(startRes.status, 302);
    const startLocation = new URL(startRes.headers.get('location'));
    const state = startLocation.searchParams.get('state');
    assert.ok(state);
    const startCookies = startRes.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');

    const cbRes = await fetch(`${srv.baseUrl}/api/auth/callback?code=auth-code-123&state=${state}`, {
      headers: { Cookie: startCookies },
      redirect: 'manual',
    });
    assert.equal(cbRes.status, 302);
    const sessionCookies = cbRes.headers.getSetCookie();
    const accessCookie = sessionCookies.find((c) => c.startsWith(`${VT_ACCESS_COOKIE}=`));
    assert.ok(accessCookie);
    assert.ok(accessCookie.includes('HttpOnly'));

    const statusRes = await fetch(`${srv.baseUrl}/api/auth/status`, {
      headers: { Cookie: accessCookie.split(';')[0] },
    });
    assert.equal(statusRes.status, 200);
    const statusData = await statusRes.json();
    assert.equal(statusData.authenticated, true);
    assert.equal(statusData.principal.tenantId, 'tenant-alpha');
  } finally {
    await srv.close();
    await oidc.close();
  }
});

test('5. Article IV §6 Treasury rejects zero/negative amounts and invalid destinations while preserving 403 spend lock', async () => {
  const srv = await startEphemeralExpress();
  try {
    // Zero amount -> 400
    const zeroRes = await fetch(`${srv.baseUrl}/api/treasury/proposals/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destination: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
        amount: '0 BTC',
      }),
    });
    assert.equal(zeroRes.status, 400);
    assert.equal((await zeroRes.json()).reasonCode, 'ZERO_OR_NEGATIVE_AMOUNT_REJECTED');

    // Arbitrary string destination -> 400
    const badDestRes = await fetch(`${srv.baseUrl}/api/treasury/proposals/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destination: 'not-a-valid-btc-address-at-all',
        amount: '0.05 BTC',
      }),
    });
    assert.equal(badDestRes.status, 400);
    assert.equal((await badDestRes.json()).reasonCode, 'INVALID_DESTINATION_FORMAT');

    // Spend attempt -> 403
    const spendRes = await fetch(`${srv.baseUrl}/api/treasury/proposals/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destination: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
        amount: '0.05 BTC',
        executeSpend: true,
      }),
    });
    assert.equal(spendRes.status, 403);
    assert.equal((await spendRes.json()).spendKeysHeld, 0);

    // Valid Bech32 BTC proposal -> 200
    const validBtc = await fetch(`${srv.baseUrl}/api/treasury/proposals/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destination: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
        amount: '0.00250000 BTC',
      }),
    });
    assert.equal(validBtc.status, 200);
    const btcData = await validBtc.json();
    assert.equal(btcData.spendKeysHeld, 0);
    assert.equal(btcData.broadcastAuthorized, false);
    assert.match(btcData.proposalDigestSha256, /^[a-f0-9]{64}$/);

    // Valid institutional USD destination -> 200
    const validUsd = await fetch(`${srv.baseUrl}/api/treasury/proposals/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destination: 'WIRE:LEEWAY-TREASURY-001',
        amount: '1500.00 USD',
      }),
    });
    assert.equal(validUsd.status, 200);
  } finally {
    await srv.close();
  }
});

test('6. Article IV §4 & §5 Assignments & Comms enforce OIDC auth, strict tenant isolation, and forensic corruption quarantine', async () => {
  const oidc = await startMockOidcServer();
  const srv = await startEphemeralExpress({
    LEEWAY_MCP_AUTH_ISSUER: oidc.issuerUrl,
    LEEWAY_AGENT_VT_OIDC_CLIENT_ID: 'leeway-master-tablet',
    LEEWAY_MCP_AUDIENCE: 'leeway-workforce-mcp',
  });

  try {
    // Unauthenticated reads/writes MUST fail with 401
    assert.equal((await fetch(`${srv.baseUrl}/api/workforce/assignments`)).status, 401);
    assert.equal((await fetch(`${srv.baseUrl}/api/communications/messages`)).status, 401);

    // Tenant A creates assignment & message
    const aAsn = await fetch(`${srv.baseUrl}/api/workforce/assignments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer tok-operator-tenant-a-888888',
      },
      body: JSON.stringify({ title: 'Tenant Alpha Confidential Task' }),
    });
    assert.equal(aAsn.status, 201);

    const aMsg = await fetch(`${srv.baseUrl}/api/communications/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer tok-operator-tenant-a-888888',
      },
      body: JSON.stringify({ channelId: 'ch-agent-lee', body: 'Tenant Alpha private note' }),
    });
    assert.equal(aMsg.status, 201);

    // Tenant B MUST see 0 records from Tenant A
    const bAsnList = await fetch(`${srv.baseUrl}/api/workforce/assignments`, {
      headers: { Authorization: 'Bearer tok-operator-tenant-b-777777' },
    });
    assert.equal(bAsnList.status, 200);
    assert.equal((await bAsnList.json()).stagedAssignments.length, 0);

    const bMsgList = await fetch(`${srv.baseUrl}/api/communications/messages`, {
      headers: { Authorization: 'Bearer tok-operator-tenant-b-777777' },
    });
    assert.equal(bMsgList.status, 200);
    assert.deepEqual((await bMsgList.json()).messages, {});

    // Corrupt staging JSON on disk -> server MUST detect corruption (HTTP 503) & write forensic .corrupt.*.bak quarantine
    const stagingPath = getStagingFilePath(srv.tempDir);
    fs.writeFileSync(stagingPath, '{corrupted_json_bytes', 'utf8');

    const corruptRes = await fetch(`${srv.baseUrl}/api/workforce/assignments`, {
      headers: { Authorization: 'Bearer tok-operator-tenant-a-888888' },
    });
    assert.equal(corruptRes.status, 503);
    const corruptData = await corruptRes.json();
    assert.equal(corruptData.reasonCode, 'STORAGE_CORRUPTION_DETECTED');
    assert.match(corruptData.corruptedSha256, /^[a-f0-9]{64}$/);
    const quarantineFullPath = path.join(path.dirname(stagingPath), corruptData.quarantinePath);
    assert.equal(fs.existsSync(quarantineFullPath), true);
  } finally {
    await srv.close();
    await oidc.close();
  }
});

test('7. Canonical data integrity, 63-item checklist, P100/P1000+ mining spec, and packaging hygiene', () => {
  assert.equal(ACCEPTANCE_CHECKLIST_63.length, 63);
  assert.equal(CHECKLIST_PHASES.length, 9);
  assert.equal(
    ACCEPTANCE_CHECKLIST_63.filter((i) => i.productionAcceptanceStatus === 'DONE').length,
    0
  );
  assert.equal(DEPARTMENTS.length, 22);
  assert.equal(DEPARTMENTS.reduce((sum, d) => sum + d.proposedRoles, 0), 197);
  for (const emp of EMPLOYEES) {
    assert.equal(emp.educationStep, 0);
  }
  assert.equal(LCE_EXECUTION_GROUPS.length, 5);
  assert.equal(LCE_EXECUTION_GROUPS.reduce((sum, g) => sum + g.targetCapacityPhs, 0), 6000);
  assert.equal(MINING_P1000_EXPANSION.instanceCount, 50);
  assert.equal(MINING_HARDWARE_STACK.length, 11);
  assert.equal(SOVEREIGN_MODELS.length, 10);
  for (const rec of VERITAS_EVIDENCE_RECORDS) {
    assert.equal(rec.receiptRef.startsWith('RCP-'), false);
    assert.notEqual(rec.veritasDecision, 'ACCEPTED');
  }
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    assert.equal(fs.existsSync(path.join(distDir, 'assets', 'aistudio')), false);
  }
});

test('8. Constitutional LeeWay Header validator enforces 100% PROPRIETARY compliance and package identity is aligned', () => {
  const pkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8'));
  assert.equal(pkg.name, 'leeway-workforce-command-center');
  assert.equal(pkg.private, true);

  const report = runHeaderValidation();
  assert.ok(report.totalFiles >= 35);
  assert.equal(report.missingCount, 0, `Missing headers: ${JSON.stringify(report.missing)}`);
  assert.equal(report.nonconformingCount, 0, `Nonconforming headers: ${JSON.stringify(report.nonconforming)}`);
  assert.equal(report.conformingCount, report.totalFiles);
});

