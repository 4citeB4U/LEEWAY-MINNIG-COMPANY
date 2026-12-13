/*
LEEWAY HEADER — DO NOT REMOVE
REGION: BACKEND.API.GATEWAY
TAG: LEEWAY.WORKFORCE.EXPRESS.SERVER
5WH:
  WHAT: Express API gateway and Vite development host for the LeeWay Workforce Command Center
  WHY: Enforce fail-closed OIDC Root of Trust authentication, Creator-only financial controls, autonomous mining governance, and elastic CPU Matrix inspection routes
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: server.ts
  WHEN: 2026-12-12
  HOW: Mounts authenticated REST endpoints for workforce execution, mining standing mandates, elastic matrix status, treasury validation, and Master Tablet OIDC PKCE sessions
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-lee, agent-director-mining, agent-cfo-treasury, agent-security-ciso
AUTHORITY: Leonard Lee — The Creator (Exclusive Root of Trust)
LICENSE: PROPRIETARY
*/

import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {
  readCashAppReceivingConfig,
  replaceCashAppReceivingConfig,
} from './server/cashAppReceiving.ts';
import {
  CANONICAL_FIRST_READ_AUDIT,
  StorageCorruptionError,
  VT_ACCESS_COOKIE,
  VT_OIDC_STATE_COOKIE,
  VT_OIDC_VERIFIER_COOKIE,
  callerBearerFromHeaders,
  cookieValue,
  evaluateRootOfTrustAuthorization,
  fetchOidcDiscovery,
  formatSessionCookie,
  getFormulaStatus,
  probeCanonicalRuntimeFabric,
  readStagingStore,
  resolveOidcConfig,
  validateTreasuryProposal,
  verifyBearerWithOidcAuthority,
  writeStagingStore,
  type EnvSource,
  type StagedBroadcastRecord,
  type StagedCommsMessage,
  type StagedDraftAssignment,
} from './server/runtimeContracts.ts';
import {
  enrollEmployee,
  executeEmployeeAssignment,
  listTenantEmployees,
  listTenantExecutions,
  qualifyEmployee,
  revokeEmployee,
} from './server/workforceEngine.ts';
import { MiningDepartmentSupervisor } from './server/miningOperations.ts';
import {
  ElasticMatrixManager,
  type NodeProviderClass,
  type ProcessorArchitecture,
  type WorkloadDomain,
} from './server/elasticMatrix.ts';

function handleStorageError(res: express.Response, err: unknown): boolean {
  if (err instanceof StorageCorruptionError) {
    res.status(503).json({
      error: err.code,
      reasonCode: err.code,
      quarantinePath: path.basename(err.quarantinePath),
      corruptedSha256: err.corruptedSha256,
      recoveryObligation: err.recoveryObligation,
      detail: err.message,
    });
    return true;
  }
  return false;
}

function base64UrlSha256(input: string): string {
  return crypto.createHash('sha256').update(input, 'utf8').digest('base64url');
}

export function createWorkforceServer(options?: {
  stagingBaseDir?: string;
  env?: EnvSource;
}) {
  const app = express();
  const stagingBaseDir = options?.stagingBaseDir ?? process.cwd();
  const getEnv = (): EnvSource => options?.env ?? process.env;
  const miningSupervisor = new MiningDepartmentSupervisor(stagingBaseDir, getEnv);
  miningSupervisor.resumePersistedMandateIfActive();
  app.locals.miningSupervisor = miningSupervisor;
  const elasticMatrix = new ElasticMatrixManager(stagingBaseDir);
  app.locals.elasticMatrix = elasticMatrix;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // === HEALTH & CANONICAL FIRST-READ AUDIT ===

  app.get('/api/health', (_req, res) => {
    const env = getEnv();
    const oidc = resolveOidcConfig(env);
    const formula = getFormulaStatus(env);
    res.json({
      status: 'UP_EMBEDDED_WORKFORCE_RUNTIME',
      checkedAtUtc: new Date().toISOString(),
      oidcConfigured: oidc.configured,
      oidcReasonCode: oidc.reasonCode,
      formulaEvaluatorState: formula.formulaEvaluatorState,
      formulaExecutionState: formula.formulaExecutionState,
      veritasState: 'NOT_RUN',
      receiptAuthorityState: 'NOT_CONNECTED',
      productionExecutionAuthorized: false,
    });
  });

  app.get('/api/standards/first-read', (_req, res) => {
    const readInFull = CANONICAL_FIRST_READ_AUDIT.filter((d) => d.readStatus === 'READ_IN_FULL').length;
    const accessBlocked = CANONICAL_FIRST_READ_AUDIT.filter((d) => d.readStatus === 'ACCESS_BLOCKED').length;
    res.json({
      checkedAtUtc: new Date().toISOString(),
      readInFullCount: readInFull,
      accessBlockedCount: accessBlocked,
      totalTrackedDocuments: CANONICAL_FIRST_READ_AUDIT.length,
      documents: CANONICAL_FIRST_READ_AUDIT,
    });
  });

  // === MASTER TABLET OIDC PKCE SESSION ROUTES (ARTICLE IV §3) ===

  app.get('/api/auth/status', async (req, res) => {
    const env = getEnv();
    const oidc = resolveOidcConfig(env);
    const bearer = callerBearerFromHeaders({
      authorization: req.headers.authorization,
      cookie: req.headers.cookie,
    });

    if (!oidc.configured) {
      res.json({
        authenticated: false,
        creatorRootOfTrustActive: false,
        oidcConfigured: false,
        reasonCode: oidc.reasonCode,
        issuerConfigured: Boolean(oidc.issuer),
        checkedAtUtc: new Date().toISOString(),
      });
      return;
    }

    if (!bearer) {
      res.json({
        authenticated: false,
        creatorRootOfTrustActive: false,
        oidcConfigured: true,
        reasonCode: 'SESSION_COOKIE_OR_BEARER_ABSENT',
        issuerConfigured: true,
        loginUrl: '/api/auth/start',
        checkedAtUtc: new Date().toISOString(),
      });
      return;
    }

    const verification = await verifyBearerWithOidcAuthority(bearer, env);
    if (!verification.ok) {
      res.json({
        authenticated: false,
        creatorRootOfTrustActive: false,
        oidcConfigured: true,
        reasonCode: verification.reasonCode,
        issuerConfigured: true,
        loginUrl: '/api/auth/start',
        checkedAtUtc: new Date().toISOString(),
      });
      return;
    }

    res.json({
      authenticated: true,
      creatorRootOfTrustActive: verification.principal.isCreatorAuthority,
      oidcConfigured: true,
      reasonCode: 'OIDC_SESSION_VERIFIED',
      issuerConfigured: true,
      principal: {
        sub: verification.principal.sub,
        tenantId: verification.principal.tenantId,
        scopes: verification.principal.scopes,
        roles: verification.principal.roles,
        isCreatorAuthority: verification.principal.isCreatorAuthority,
      },
      checkedAtUtc: new Date().toISOString(),
    });
  });

  app.get('/api/auth/start', async (_req, res) => {
    const env = getEnv();
    const oidc = resolveOidcConfig(env);
    if (!oidc.configured || !oidc.issuer || !oidc.clientId) {
      res.status(503).json({
        error: oidc.reasonCode,
        detail: 'Master Tablet OIDC login is unavailable until LEEWAY_MCP_AUTH_ISSUER and LEEWAY_AGENT_VT_OIDC_CLIENT_ID are configured.',
      });
      return;
    }

    try {
      const discovery = await fetchOidcDiscovery(oidc.issuer);
      const state = crypto.randomBytes(24).toString('base64url');
      const verifier = crypto.randomBytes(32).toString('base64url');
      const challenge = base64UrlSha256(verifier);

      res.setHeader('Set-Cookie', [
        formatSessionCookie(VT_OIDC_STATE_COOKIE, state, 600, env),
        formatSessionCookie(VT_OIDC_VERIFIER_COOKIE, verifier, 600, env),
      ]);

      const authorizeUrl = new URL(discovery.authorization_endpoint);
      authorizeUrl.searchParams.set('client_id', oidc.clientId);
      authorizeUrl.searchParams.set('redirect_uri', oidc.redirectUri);
      authorizeUrl.searchParams.set('response_type', 'code');
      authorizeUrl.searchParams.set('scope', oidc.scope);
      authorizeUrl.searchParams.set('state', state);
      authorizeUrl.searchParams.set('code_challenge', challenge);
      authorizeUrl.searchParams.set('code_challenge_method', 'S256');

      res.redirect(302, authorizeUrl.toString());
    } catch (err) {
      res.status(503).json({
        error: 'OIDC_DISCOVERY_FAILED',
        detail: err instanceof Error ? err.message : 'Unable to discover OIDC endpoints',
      });
    }
  });

  app.get('/api/auth/callback', async (req, res) => {
    const env = getEnv();
    const oidc = resolveOidcConfig(env);
    if (!oidc.configured || !oidc.issuer || !oidc.clientId) {
      res.status(503).json({ error: oidc.reasonCode });
      return;
    }

    const code = typeof req.query.code === 'string' ? req.query.code : '';
    const state = typeof req.query.state === 'string' ? req.query.state : '';
    const expectedState = cookieValue(req.headers.cookie, VT_OIDC_STATE_COOKIE);
    const verifier = cookieValue(req.headers.cookie, VT_OIDC_VERIFIER_COOKIE);

    if (!code || !state || !expectedState || !verifier || state !== expectedState) {
      res.status(400).json({
        error: 'OIDC_CALLBACK_STATE_INVALID',
        detail: 'OIDC PKCE state or authorization code validation failed.',
      });
      return;
    }

    try {
      const discovery = await fetchOidcDiscovery(oidc.issuer);
      const tokenRes = await fetch(discovery.token_endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          client_id: oidc.clientId,
          code,
          redirect_uri: oidc.redirectUri,
          code_verifier: verifier,
        }),
      });
      if (!tokenRes.ok) {
        res.status(401).json({
          error: 'OIDC_TOKEN_EXCHANGE_FAILED',
          httpStatus: tokenRes.status,
        });
        return;
      }
      const tokenBody = (await tokenRes.json()) as Record<string, unknown>;
      const accessToken = typeof tokenBody.access_token === 'string' ? tokenBody.access_token : '';
      const expiresIn = typeof tokenBody.expires_in === 'number' ? Math.min(tokenBody.expires_in, 86400) : 3600;
      if (!accessToken) {
        res.status(401).json({ error: 'OIDC_ACCESS_TOKEN_MISSING' });
        return;
      }

      res.setHeader('Set-Cookie', [
        formatSessionCookie(VT_ACCESS_COOKIE, accessToken, expiresIn, env),
        formatSessionCookie(VT_OIDC_STATE_COOKIE, '', 0, env),
        formatSessionCookie(VT_OIDC_VERIFIER_COOKIE, '', 0, env),
      ]);
      res.redirect(302, '/');
    } catch (err) {
      res.status(503).json({
        error: 'OIDC_CALLBACK_ERROR',
        detail: err instanceof Error ? err.message : 'Token exchange error',
      });
    }
  });

  app.post('/api/auth/logout', (_req, res) => {
    const env = getEnv();
    res.setHeader('Set-Cookie', [
      formatSessionCookie(VT_ACCESS_COOKIE, '', 0, env),
      formatSessionCookie(VT_OIDC_STATE_COOKIE, '', 0, env),
      formatSessionCookie(VT_OIDC_VERIFIER_COOKIE, '', 0, env),
    ]);
    res.json({ ok: true, loggedOut: true });
  });

  // === RUNTIME FABRIC DISCOVERY PROBE (ARTICLE IV §2) ===

  app.post('/api/runtime/probe', async (req, res) => {
    const env = getEnv();
    const bearer = callerBearerFromHeaders({
      authorization: req.headers.authorization,
      cookie: req.headers.cookie,
    });
    const authHeader = bearer ? `Bearer ${bearer}` : undefined;
    const result = await probeCanonicalRuntimeFabric(env, authHeader);
    res.status(200).json(result);
  });

  // === ROOT OF TRUST AUTHORIZATION & NEGATIVE AUTH TESTING (ARTICLE IV §1) ===

  app.post('/api/approvals/authorize', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const evaluation = await evaluateRootOfTrustAuthorization(
      {
        action: typeof body.action === 'string' ? body.action : 'APPROVE_REQUEST',
        requestId: typeof body.requestId === 'string' ? body.requestId : 'UNSPECIFIED',
        requireCreatorAuthority: true,
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    res.status(evaluation.httpStatus).json(evaluation);
  });

  app.post('/api/approvals/negative-test', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const evaluation = await evaluateRootOfTrustAuthorization(
      {
        action: typeof body.action === 'string' ? body.action : 'NEGATIVE_AUTH_VERIFICATION',
        requestId: typeof body.requestId === 'string' ? body.requestId : 'REQ-001',
        requireCreatorAuthority: true,
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    res.status(evaluation.httpStatus).json(evaluation);
  });

  // === TREASURY VALIDATION & SPEND LOCK (ARTICLE IV §6) ===

  app.post('/api/treasury/proposals/validate', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const result = validateTreasuryProposal(body);
    res.status(result.httpStatus).json(result);
  });

  app.get('/api/treasury/cash-app-receiving', async (req, res) => {
    const env = getEnv();
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'READ_CASH_APP_RECEIVING_CONFIG',
        requiredScope: 'leeway:workforce:read',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }
    res.json({
      allowed: true,
      config: readCashAppReceivingConfig(stagingBaseDir),
      spendKeysHeld: 0,
      providerApiDependency: false,
    });
  });

  app.post('/api/treasury/cash-app-receiving', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'CONFIGURE_CASH_APP_RECEIVING_ADDRESS',
        requiredScope: 'leeway:creator:approve',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json({
        ...auth,
        spendingConfigured: false,
        spendKeysHeld: 0,
      });
      return;
    }
    if (!auth.principal.isCreatorAuthority) {
      res.status(403).json({
        allowed: false,
        reasonCode: 'CASH_APP_RECEIVING_CREATOR_ONLY',
        spendingConfigured: false,
        spendKeysHeld: 0,
      });
      return;
    }

    const receivingAddress = typeof body.receivingAddress === 'string' ? body.receivingAddress : '';
    const limitRaw = body.receivingLimitSats;
    const receivingLimitSats =
      typeof limitRaw === 'number'
        ? limitRaw
        : typeof limitRaw === 'string' && limitRaw.trim() !== ''
          ? Number(limitRaw)
          : null;
    const result = replaceCashAppReceivingConfig(
      stagingBaseDir,
      { address: receivingAddress, receivingLimitSats },
      auth.principal.sub
    );
    res.status(result.ok ? 200 : result.httpStatus).json({
      allowed: result.ok,
      ...result,
      spendingConfigured: false,
      spendKeysHeld: 0,
    });
  });

  // === CREATOR STANDING MINING MANDATE STATUS & EXECUTIVE CONTROL (SECTIONS 1, 2, 7, 8, 9) ===

  app.get('/api/mining/status', async (req, res) => {
    const env = getEnv();
    try {
      const snapshot = miningSupervisor.getLiveStatusSnapshot();
      const bearer = callerBearerFromHeaders({
        authorization: req.headers.authorization,
        cookie: req.headers.cookie,
      });
      const verified = bearer ? await verifyBearerWithOidcAuthority(bearer, env) : null;
      const authenticated = Boolean(verified && verified.ok);
      const creatorRootOfTrustActive = Boolean(
        verified && verified.ok && verified.principal.isCreatorAuthority
      );

      res.json({
        ...snapshot,
        session: {
          authenticated,
          creatorRootOfTrustActive,
          principalSub: verified && verified.ok ? verified.principal.sub : null,
        },
        sessionAuth: {
          authenticated,
          authenticatedAsCreator: creatorRootOfTrustActive,
          principalSub: verified && verified.ok ? verified.principal.sub : null,
        },
        // Only expose detailed tenant audit trail to authenticated callers
        recentAutonomousAuditTrail: authenticated ? snapshot.recentAutonomousAuditTrail : [],
      });
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'MINING_STATUS_ERROR' });
      }
    }
  });

  app.post('/api/mining/control', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const actionRaw = typeof body.action === 'string' ? body.action.trim().toUpperCase() : '';

    // 1. Financial custody operations remain strictly forbidden in Mining control scope forever
    const forbiddenFinancialActions = new Set([
      'SPEND_CRYPTO',
      'SELL_CRYPTO',
      'TRANSFER_BTC',
      'BROADCAST_TX',
      'CHANGE_PAYOUT_DESTINATION',
    ]);
    if (forbiddenFinancialActions.has(actionRaw)) {
      res.status(403).json({
        allowed: false,
        httpStatus: 403,
        reasonCode: 'FINANCIAL_CUSTODY_LOCK_CREATOR_HARDWARE_ONLY',
        miningWorkloadStarted: false,
        fundsMoved: false,
        spendKeysHeld: 0,
        detail: `HTTP 403 Forbidden: "${actionRaw}" is strictly locked. Mining employees and Master Tablet hold 0 private spending keys and may never sell, transfer, or redirect cryptocurrency.`,
      });
      return;
    }

    // 2. Require verified Creator Root of Trust via ZITADEL / OIDC authority
    const evaluation = await evaluateRootOfTrustAuthorization(
      {
        action: actionRaw || 'MINING_CONTROL_ACTION',
        requestId: typeof body.targetGroup === 'string' ? body.targetGroup : 'LCE-001',
        requireCreatorAuthority: true,
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );

    if (!evaluation.allowed || !evaluation.principal) {
      res.status(evaluation.httpStatus).json({
        ...evaluation,
        miningWorkloadStarted: false,
        fundsMoved: false,
        spendKeysHeld: 0,
      });
      return;
    }

    // 3. Dispatch genuine Creator Standing Operational Mandate actions
    const validCreatorActions = new Set([
      'ACTIVATE_MINING',
      'SUSPEND_MINING',
      'RESUME_MINING',
      'STOP_MINING',
    ]);
    if (!validCreatorActions.has(actionRaw)) {
      res.status(400).json({
        allowed: false,
        httpStatus: 400,
        reasonCode: 'UNSUPPORTED_MINING_CONTROL_ACTION',
        miningWorkloadStarted: false,
        fundsMoved: false,
        detail: `Unsupported action "${actionRaw}". Valid Creator actions: ACTIVATE_MINING, SUSPEND_MINING, RESUME_MINING, STOP_MINING.`,
      });
      return;
    }

    try {
      const result = await miningSupervisor.handleCreatorControlAction({
        action: actionRaw as 'ACTIVATE_MINING' | 'SUSPEND_MINING' | 'RESUME_MINING' | 'STOP_MINING',
        principal: evaluation.principal,
        instances: Array.isArray(body.instances)
          ? body.instances.filter((i): i is string => typeof i === 'string')
          : undefined,
        resourceBudget:
          body.resourceBudget && typeof body.resourceBudget === 'object'
            ? (body.resourceBudget as Record<string, number>)
            : undefined,
        autoRecovery:
          body.autoRecovery && typeof body.autoRecovery === 'object'
            ? (body.autoRecovery as Record<string, unknown>)
            : undefined,
      });

      if (!result.ok) {
        res.status(result.httpStatus).json({
          allowed: false,
          httpStatus: result.httpStatus,
          reasonCode: result.reasonCode,
          miningWorkloadStarted: false,
          fundsMoved: false,
          spendKeysHeld: 0,
          detail: result.detail,
        });
        return;
      }

      res.status(200).json({
        allowed: true,
        httpStatus: 200,
        reasonCode: `CREATOR_${actionRaw}_AUTHORIZED`,
        miningWorkloadStarted: result.mandate.state === 'ACTIVE',
        fundsMoved: false,
        spendKeysHeld: 0,
        mandate: result.mandate,
        telemetry: result.telemetry,
        detail: result.detail,
      });
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'MINING_CONTROL_EXECUTION_ERROR' });
      }
    }
  });

  // === TENANT-ISOLATED, AUTHENTICATED ASSIGNMENTS & COMMUNICATIONS (ARTICLE IV §4 & §5) ===

  app.get('/api/workforce/assignments', async (req, res) => {
    const env = getEnv();
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'READ_WORKFORCE_ASSIGNMENTS',
        requiredScope: 'leeway:workforce:read',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }

    try {
      const store = readStagingStore(stagingBaseDir);
      const scopedAssignments = store.assignments.filter(
        (a) => a.tenantId === auth.principal!.tenantId
      );
      res.json({
        authorityMode: 'TENANT_SCOPED_LOCAL_STAGING',
        tenantId: auth.principal.tenantId,
        runtimeFabricConnected: false,
        stagedAssignments: scopedAssignments,
      });
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'STORAGE_READ_ERROR' });
      }
    }
  });

  app.post('/api/workforce/assignments', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'CREATE_WORKFORCE_ASSIGNMENT',
        requiredScope: 'leeway:workforce:execute',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }

    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title || title.length > 160) {
      res.status(400).json({ error: 'Assignment title is required (max 160 chars).' });
      return;
    }
    if (body.status === 'completed') {
      res.status(403).json({
        error: 'FORBIDDEN_SELF_COMPLETION',
        detail: 'Assignments cannot be created or marked completed without live execution and Independent Veritas review.',
      });
      return;
    }

    const allowedPriorities = new Set(['Critical', 'High', 'Medium', 'Low']);
    const priorityRaw = typeof body.priority === 'string' ? body.priority : 'High';
    const priority = (allowedPriorities.has(priorityRaw) ? priorityRaw : 'High') as StagedDraftAssignment['priority'];

    try {
      const store = readStagingStore(stagingBaseDir);
      const id = `ASN-DRAFT-${String(store.assignments.length + 1).padStart(3, '0')}`;
      const record: StagedDraftAssignment = {
        id,
        tenantId: auth.principal.tenantId,
        createdBySub: auth.principal.sub,
        title,
        owningMission:
          typeof body.owningMission === 'string' && body.owningMission.trim()
            ? body.owningMission.trim().slice(0, 64)
            : 'MISSION-UNASSIGNED',
        assignedEmployeeId:
          typeof body.assignedEmployeeId === 'string'
            ? body.assignedEmployeeId.slice(0, 64)
            : 'agent-director-mining',
        assignedEmployeeName:
          typeof body.assignedEmployeeName === 'string'
            ? body.assignedEmployeeName.slice(0, 120)
            : 'Director of Mining Operations',
        departmentId: typeof body.departmentId === 'string' ? body.departmentId.slice(0, 64) : 'dept-mining',
        departmentName: typeof body.departmentName === 'string' ? body.departmentName.slice(0, 80) : 'Mining',
        supervisor: typeof body.supervisor === 'string' ? body.supervisor.slice(0, 80) : 'Agent Lee',
        priority,
        status: 'backlog',
        createdAtUtc: new Date().toISOString(),
        authorityMode: 'NON_AUTHORITATIVE_LOCAL_STAGING',
        continuumForwardStatus: 'NOT_CONFIGURED_LOCAL_ONLY',
      };

      // Zero silent truncation — retain full append/prepend audit log
      store.assignments = [record, ...store.assignments];
      writeStagingStore(store, stagingBaseDir);

      res.status(201).json({
        authorityMode: 'TENANT_SCOPED_LOCAL_STAGING',
        tenantId: auth.principal.tenantId,
        authoritativeRuntimeDispatched: false,
        record,
      });
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'STORAGE_WRITE_ERROR' });
      }
    }
  });

  app.get('/api/communications/messages', async (req, res) => {
    const env = getEnv();
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'READ_COMMUNICATIONS',
        requiredScope: 'leeway:workforce:read',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }

    try {
      const store = readStagingStore(stagingBaseDir);
      const tenantId = auth.principal.tenantId;
      const scopedMessages: Record<string, StagedCommsMessage[]> = {};
      for (const [channelId, msgs] of Object.entries(store.messages)) {
        const filtered = msgs.filter((m) => m.tenantId === tenantId);
        if (filtered.length > 0) {
          scopedMessages[channelId] = filtered;
        }
      }
      const scopedBroadcasts = store.broadcasts.filter((b) => b.tenantId === tenantId);
      const continuumConfigured = Boolean((env.LEEWAY_CONTINUUM_API ?? '').trim());
      res.json({
        authorityMode: 'TENANT_SCOPED_LOCAL_STAGING',
        tenantId,
        communicationsFabricConnected: false,
        continuumConfigured,
        messages: scopedMessages,
        broadcasts: scopedBroadcasts,
      });
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'STORAGE_READ_ERROR' });
      }
    }
  });

  app.post('/api/communications/messages', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'WRITE_COMMUNICATIONS',
        requiredScope: 'leeway:workforce:execute',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }

    const kind = body.kind === 'broadcast' ? 'broadcast' : 'message';
    try {
      const store = readStagingStore(stagingBaseDir);

      if (kind === 'broadcast') {
        const title = typeof body.title === 'string' ? body.title.trim() : '';
        const audience = typeof body.audience === 'string' ? body.audience.trim() : 'All 22 Departments';
        const text = typeof body.body === 'string' ? body.body.trim() : '';
        if (!title || title.length > 160) {
          res.status(400).json({ error: 'Broadcast title is required (max 160 chars).' });
          return;
        }
        const record: StagedBroadcastRecord = {
          id: `BC-DRAFT-${String(store.broadcasts.length + 1).padStart(3, '0')}`,
          tenantId: auth.principal.tenantId,
          createdBySub: auth.principal.sub,
          timeUtc: new Date().toISOString(),
          title,
          audience: audience.slice(0, 120),
          body: text.slice(0, 1000),
          deliveryState: 'SUBMISSION_BLOCKED',
        };
        store.broadcasts = [record, ...store.broadcasts];
        writeStagingStore(store, stagingBaseDir);
        res.status(201).json({
          delivered: false,
          deliveryState: 'SUBMISSION_BLOCKED',
          tenantId: auth.principal.tenantId,
          detail: 'Saved to tenant-scoped atomic local staging. Communications Fabric is NOT_CONNECTED; zero remote dispatch occurred.',
          record,
        });
        return;
      }

      const channelId = typeof body.channelId === 'string' ? body.channelId.trim().slice(0, 48) : 'ch-agent-lee';
      const text = typeof body.body === 'string' ? body.body.trim() : '';
      if (!text || text.length > 1200) {
        res.status(400).json({ error: 'Message body is required (max 1200 chars).' });
        return;
      }

      const message: StagedCommsMessage = {
        id: `msg-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        tenantId: auth.principal.tenantId,
        createdBySub: auth.principal.sub,
        channelId,
        sender: `Authenticated Operator (${auth.principal.sub})`,
        timestampUtc: new Date().toISOString(),
        body: text,
        deliveryState: 'SUBMISSION_BLOCKED',
        deliveryDetail:
          'Communications Fabric is NOT_CONNECTED. Stored in tenant-scoped atomic local staging; no artificial Agent Lee reply generated.',
      };

      const existing = Array.isArray(store.messages[channelId]) ? store.messages[channelId] : [];
      store.messages[channelId] = [...existing, message];
      writeStagingStore(store, stagingBaseDir);

      res.status(201).json({
        delivered: false,
        deliveryState: 'SUBMISSION_BLOCKED',
        tenantId: auth.principal.tenantId,
        message,
      });
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'STORAGE_WRITE_ERROR' });
      }
    }
  });

  // === EMBEDDED DIGITAL EMPLOYEE EXECUTION LAYER (ARTICLES III, V-XI) ===

  app.get('/api/workforce/employees', async (req, res) => {
    const env = getEnv();
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'LIST_EMBEDDED_EMPLOYEES',
        requiredScope: 'leeway:workforce:read',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }

    try {
      const employees = listTenantEmployees(auth.principal, stagingBaseDir);
      res.json({
        tenantId: auth.principal.tenantId,
        totalRegisteredBlueprints: employees.length,
        enrolledCount: employees.filter((e) => e.employmentState !== 'UNENROLLED').length,
        qualifiedReadyCount: employees.filter((e) => e.employmentState === 'QUALIFIED_READY').length,
        independentVeritasEnrolled: false,
        employees,
      });
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'WORKFORCE_STORE_ERROR' });
      }
    }
  });

  app.post('/api/workforce/employees/:canonicalId/enroll', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'ENROLL_EMBEDDED_EMPLOYEE',
        requestId: req.params.canonicalId,
        requiredScope: 'leeway:workforce:execute',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }

    try {
      const result = enrollEmployee(req.params.canonicalId, auth.principal, stagingBaseDir);
      res.status(result.httpStatus).json(result);
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'WORKFORCE_ENROLL_ERROR' });
      }
    }
  });

  app.post('/api/workforce/employees/:canonicalId/qualify', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'QUALIFY_EMBEDDED_EMPLOYEE',
        requestId: req.params.canonicalId,
        requiredScope: 'leeway:workforce:execute',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }

    try {
      const result = qualifyEmployee(req.params.canonicalId, auth.principal, stagingBaseDir);
      res.status(result.httpStatus).json(result);
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'WORKFORCE_QUALIFY_ERROR' });
      }
    }
  });

  app.post('/api/workforce/employees/:canonicalId/revoke', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'REVOKE_EMBEDDED_EMPLOYEE',
        requestId: req.params.canonicalId,
        requiredScope: 'leeway:workforce:execute',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }

    try {
      const reason = typeof body.reason === 'string' ? body.reason : 'Revoked via Master Tablet';
      const result = revokeEmployee(req.params.canonicalId, auth.principal, reason, stagingBaseDir);
      res.status(result.httpStatus).json(result);
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'WORKFORCE_REVOKE_ERROR' });
      }
    }
  });

  app.post('/api/workforce/execute', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const canonicalId = typeof body.canonicalId === 'string' ? body.canonicalId : '';
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'EXECUTE_EMBEDDED_EMPLOYEE',
        requestId: canonicalId || 'UNSPECIFIED',
        requiredScope: 'leeway:workforce:execute',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }

    const bearer = callerBearerFromHeaders({
      authorization: req.headers.authorization,
      cookie: req.headers.cookie,
    });

    try {
      const result = await executeEmployeeAssignment(
        {
          canonicalId,
          assignmentId: typeof body.assignmentId === 'string' ? body.assignmentId : undefined,
          action: typeof body.action === 'string' ? body.action : undefined,
          objective: typeof body.objective === 'string' ? body.objective : '',
          parameters:
            body.parameters && typeof body.parameters === 'object' && !Array.isArray(body.parameters)
              ? (body.parameters as Record<string, unknown>)
              : undefined,
        },
        auth.principal,
        bearer ? `Bearer ${bearer}` : undefined,
        env,
        stagingBaseDir
      );
      res.status(result.httpStatus).json(result);
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'WORKFORCE_EXECUTION_ERROR' });
      }
    }
  });

  app.get('/api/workforce/executions', async (req, res) => {
    const env = getEnv();
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'READ_EMPLOYEE_EXECUTIONS',
        requiredScope: 'leeway:workforce:read',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }

    try {
      const filterCanonicalId =
        typeof req.query.canonicalId === 'string' && req.query.canonicalId.trim()
          ? req.query.canonicalId.trim()
          : undefined;
      const executions = listTenantExecutions(auth.principal, stagingBaseDir, filterCanonicalId);
      res.json({
        tenantId: auth.principal.tenantId,
        count: executions.length,
        executions,
      });
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'WORKFORCE_READBACK_ERROR' });
      }
    }
  });

  // === CONTINUITY & RECOVERY PROBE ===

  app.post('/api/recovery/probe', (_req, res) => {
    const env = getEnv();
    const continuumUrl = (env.LEEWAY_CONTINUUM_API ?? '').trim();
    const controlTokenPresent = Boolean((env.LEEWAY_WORKPLANE_CONTROL_TOKEN ?? '').trim());
    res.status(200).json({
      checkedAtUtc: new Date().toISOString(),
      continuumConfigured: Boolean(continuumUrl),
      controlTokenConfigured: controlTokenPresent,
      atomicPersistenceActive: true,
      corruptionQuarantineActive: true,
      drillExecuted: false,
      recoveryPlaybookVerified: false,
      state: 'BLOCKED',
      reasonCode: continuumUrl ? 'CONTINUUM_AUTH_OR_HOST_UNVERIFIED' : 'CONTINUUM_API_UNCONFIGURED',
      detail: continuumUrl
        ? 'LEEWAY_CONTINUUM_API is set, but continuity drill requires authenticated Root of Trust session and live Continuum checkpoint handshake.'
        : 'LEEWAY_CONTINUUM_API is not configured in server environment. Local atomic persistence & forensic corruption quarantine are active; live Continuum drill was NOT executed.',
    });
  });

  // === ELASTIC, MODULAR & SELECTIVELY ACTIVATED SOVEREIGN ARCHITECTURE ROUTES (ARTICLES I-IX) ===

  app.get('/api/elastic/status', async (req, res) => {
    const env = getEnv();
    try {
      const bearer = callerBearerFromHeaders({
        authorization: req.headers.authorization,
        cookie: req.headers.cookie,
      });
      const verified = bearer ? await verifyBearerWithOidcAuthority(bearer, env) : null;
      const tenantId = verified && verified.ok ? verified.principal.tenantId : null;
      const snapshot = elasticMatrix.getStatusSnapshot(tenantId);
      res.json({
        ...snapshot,
        authenticated: Boolean(tenantId),
      });
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'ELASTIC_MATRIX_STATUS_ERROR' });
      }
    }
  });

  app.post('/api/elastic/nodes/register', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'REGISTER_CPU_MATRIX_NODE',
        requiredScope: 'leeway:workforce:execute',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }
    try {
      const result = elasticMatrix.registerComputeNode(
        {
          nodeId: typeof body.nodeId === 'string' ? body.nodeId : '',
          hardwareFingerprint: typeof body.hardwareFingerprint === 'string' ? body.hardwareFingerprint : '',
          ownerConsentEvidence: auth.principal.isCreatorAuthority
            ? {
                source: 'ZITADEL_ROOT_OF_TRUST',
                principalSub: auth.principal.sub,
                tenantId: auth.principal.tenantId,
                active: true as const,
                expiresAtUtc: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
              }
            : undefined,
          providerClass: (typeof body.providerClass === 'string'
            ? body.providerClass
            : 'SOVEREIGN_OWNED') as NodeProviderClass,
          architecture: (typeof body.architecture === 'string'
            ? body.architecture
            : 'x86_64') as ProcessorArchitecture,
          qualifiedKernel: typeof body.qualifiedKernel === 'string' ? body.qualifiedKernel : undefined,
          physicalCores: Number(body.physicalCores ?? 1),
          physicalMemoryMb: Number(body.physicalMemoryMb ?? 1024),
          thermalLimitC: body.thermalLimitC !== undefined ? Number(body.thermalLimitC) : undefined,
          currentThermalC: body.currentThermalC !== undefined ? Number(body.currentThermalC) : undefined,
          powerBudgetWatts: body.powerBudgetWatts !== undefined ? Number(body.powerBudgetWatts) : undefined,
          eligibleWorkloads: Array.isArray(body.eligibleWorkloads)
            ? (body.eligibleWorkloads.filter((w): w is string => typeof w === 'string') as WorkloadDomain[])
            : undefined,
        },
        auth.principal
      );
      res.status(result.httpStatus).json(result);
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'ELASTIC_NODE_REGISTER_ERROR' });
      }
    }
  });

  app.post('/api/elastic/nodes/:nodeId/qualify', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'QUALIFY_CPU_MATRIX_NODE',
        requestId: req.params.nodeId,
        requiredScope: 'leeway:workforce:execute',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }
    try {
      const result = elasticMatrix.qualifyComputeNode(req.params.nodeId, auth.principal);
      res.status(result.httpStatus).json(result);
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'ELASTIC_NODE_QUALIFY_ERROR' });
      }
    }
  });

  app.post('/api/elastic/nodes/:nodeId/disconnect', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'DISCONNECT_CPU_MATRIX_NODE',
        requestId: req.params.nodeId,
        requiredScope: 'leeway:workforce:execute',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }
    try {
      const reason = typeof body.reason === 'string' ? body.reason : 'Node disconnected from CPU Matrix';
      const result = elasticMatrix.handleNodeDisconnectOrRevoke(req.params.nodeId, 'DISCONNECT', reason, auth.principal);
      res.status(result.httpStatus).json(result);
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'ELASTIC_NODE_DISCONNECT_ERROR' });
      }
    }
  });

  app.post('/api/elastic/nodes/:nodeId/revoke', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'REVOKE_CPU_MATRIX_NODE',
        requestId: req.params.nodeId,
        requiredScope: 'leeway:workforce:execute',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }
    try {
      const reason = typeof body.reason === 'string' ? body.reason : 'Owner or Creator revoked node authorization';
      const result = elasticMatrix.handleNodeDisconnectOrRevoke(req.params.nodeId, 'REVOKE', reason, auth.principal);
      res.status(result.httpStatus).json(result);
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'ELASTIC_NODE_REVOKE_ERROR' });
      }
    }
  });

  app.post('/api/elastic/workloads/activate', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'ACTIVATE_ELASTIC_WORKLOAD',
        requiredScope: 'leeway:workforce:execute',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }
    try {
      const result = elasticMatrix.selectResourcesForWorkload(
        {
          workloadId: typeof body.workloadId === 'string' ? body.workloadId : '',
          departmentId: typeof body.departmentId === 'string' ? body.departmentId : 'dept-compute',
          domain: (typeof body.domain === 'string' ? body.domain : 'DEPARTMENT_WORKFORCE') as WorkloadDomain,
          employeeCanonicalId: typeof body.employeeCanonicalId === 'string' ? body.employeeCanonicalId : undefined,
          lceGroupId: typeof body.lceGroupId === 'string' ? body.lceGroupId : undefined,
          requiresModelInference: body.requiresModelInference === true,
          selectedModelBinding: typeof body.selectedModelBinding === 'string' ? body.selectedModelBinding : undefined,
          selectedTools: Array.isArray(body.selectedTools)
            ? body.selectedTools.filter((t): t is string => typeof t === 'string')
            : undefined,
          selectedSkills: Array.isArray(body.selectedSkills)
            ? body.selectedSkills.filter((s): s is string => typeof s === 'string')
            : undefined,
          requestedCores: Number(body.requestedCores ?? 1),
          requestedMemoryMb: Number(body.requestedMemoryMb ?? 256),
          requiredArchitecture:
            typeof body.requiredArchitecture === 'string'
              ? (body.requiredArchitecture as ProcessorArchitecture)
              : undefined,
          preferMultiNodeSpread: body.preferMultiNodeSpread === true,
        },
        auth.principal
      );
      res.status(result.httpStatus).json(result);
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'ELASTIC_WORKLOAD_ACTIVATE_ERROR' });
      }
    }
  });

  app.post('/api/elastic/workloads/:leaseId/commit', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'COMMIT_ELASTIC_WORKLOAD_STATE',
        requestId: req.params.leaseId,
        requiredScope: 'leeway:workforce:execute',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }
    try {
      const result = elasticMatrix.commitLeaseState(
        req.params.leaseId,
        Number(body.fencingEpoch),
        body.statePayload && typeof body.statePayload === 'object' && !Array.isArray(body.statePayload)
          ? (body.statePayload as Record<string, unknown>)
          : {},
        auth.principal
      );
      res.status(result.httpStatus).json(result);
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'ELASTIC_WORKLOAD_COMMIT_ERROR' });
      }
    }
  });

  app.post('/api/elastic/workloads/:leaseId/release', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'RELEASE_ELASTIC_WORKLOAD',
        requestId: req.params.leaseId,
        requiredScope: 'leeway:workforce:execute',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }
    try {
      const result = elasticMatrix.releaseWorkloadLease(req.params.leaseId, auth.principal);
      res.status(result.httpStatus).json(result);
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'ELASTIC_WORKLOAD_RELEASE_ERROR' });
      }
    }
  });

  app.post('/api/elastic/workloads/resume-waiting', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'RESUME_WAITING_ELASTIC_WORKLOADS',
        requiredScope: 'leeway:workforce:execute',
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }
    try {
      const result = elasticMatrix.resumeWaitingWorkloads(auth.principal);
      res.status(200).json({ ok: true, ...result });
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'ELASTIC_WORKLOAD_RESUME_ERROR' });
      }
    }
  });

  app.post('/api/elastic/components/:componentId/replace', async (req, res) => {
    const env = getEnv();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const auth = await evaluateRootOfTrustAuthorization(
      {
        action: 'REPLACE_MODULAR_COMPONENT',
        requestId: req.params.componentId,
        requireCreatorAuthority: true,
        authorizationHeader: req.headers.authorization,
        cookieHeader: req.headers.cookie,
        originHeader: req.headers.origin,
        hostHeader: req.headers.host,
        body,
      },
      env
    );
    if (!auth.allowed || !auth.principal) {
      res.status(auth.httpStatus).json(auth);
      return;
    }
    try {
      const result = elasticMatrix.replaceComponentImplementation(
        req.params.componentId,
        {
          newImplementationId: typeof body.newImplementationId === 'string' ? body.newImplementationId : '',
          newVersion: typeof body.newVersion === 'string' ? body.newVersion : '',
          changeControlRef: typeof body.changeControlRef === 'string' ? body.changeControlRef : '',
          compatibleContracts: Array.isArray(body.compatibleContracts)
            ? body.compatibleContracts.filter((c): c is string => typeof c === 'string')
            : [],
        },
        auth.principal
      );
      res.status(result.httpStatus).json(result);
    } catch (err) {
      if (!handleStorageError(res, err)) {
        res.status(500).json({ error: 'ELASTIC_COMPONENT_REPLACE_ERROR' });
      }
    }
  });

  return app;
}

async function startServer() {
  const app = createWorkforceServer();
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  const leewayAssetsDir = path.resolve(process.cwd(), 'public', 'assets', 'leeway');
  if (fs.existsSync(leewayAssetsDir)) {
    app.use('/assets/leeway', express.static(leewayAssetsDir, { maxAge: '1h' }));
  }

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`[LeeWay Workforce Command Center] listening on http://0.0.0.0:${port}`);
  });
}

// Run only when executed directly as entrypoint (not when imported by node:test / tsx)
const isDirectEntry =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);

if (isDirectEntry) {
  startServer().catch((err) => {
    console.error('[LeeWay Workforce Command Center] fatal startup error:', err);
    process.exit(1);
  });
}
