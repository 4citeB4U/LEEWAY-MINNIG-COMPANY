/*
LEEWAY HEADER — DO NOT REMOVE
REGION: BACKEND.CONTRACTS.RUNTIME
TAG: LEEWAY.WORKFORCE.RUNTIME.CONTRACTS
5WH:
  WHAT: Canonical First-Read audit ledger, OIDC Root of Trust token verification, Runtime Fabric snapshot validation, and tenant-isolated staging persistence
  WHY: Enforce LeeWay Standards fail-closed security contracts, forensic corruption quarantine, and honest unconnected boundaries
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: server/runtimeContracts.ts
  WHEN: 2026-12-12
  HOW: Validates OIDC JWT/introspection tokens, enforces strict v1 snapshot and MCP schemas, and persists atomic SHA-256 checksummed staging stores
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-security-ciso, agent-compliance-veritas
AUTHORITY: Leonard Lee — The Creator / 4citeB4U/LeeWay-Standards
LICENSE: PROPRIETARY
*/

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const VT_ACCESS_COOKIE = 'leeway_vt_access';
export const VT_OIDC_STATE_COOKIE = 'leeway_vt_oidc_state';
export const VT_OIDC_VERIFIER_COOKIE = 'leeway_vt_oidc_verifier';
export const MAX_RESPONSE_BYTES = 65536;
export const MAX_SNAPSHOT_AGE_MS = 15 * 60 * 1000;

export interface CanonicalFirstReadDocument {
  repository: string;
  canonicalPath: string;
  branch: string;
  commitRef: string;
  sourceDigestSha256: string;
  linesRead: number | null;
  readStatus: 'READ_IN_FULL' | 'ACCESS_BLOCKED';
  applicableRequirements: string;
  implementationImplications: string;
  unresolvedRestriction: string | null;
}

export const CANONICAL_FIRST_READ_AUDIT: CanonicalFirstReadDocument[] = [
  {
    repository: 'https://github.com/4citeB4U/LeeWay-Standards',
    canonicalPath: 'Docs/governance/LEEWAY-CANONICAL-ENGINEERING-LAWS.md',
    branch: 'main',
    commitRef: 'e6f6b66c5c0a132fb607f643abe420c2af341174',
    sourceDigestSha256: 'c437ff17decde93c04b2fd7cf0db3db78cd6013e11208130157d1c3226e0e384',
    linesRead: 191,
    readStatus: 'READ_IN_FULL',
    applicableRequirements: 'Gate 0 conduct, Path-Agnostic Gate, Law 13 (non-fabrication), Law 14 (independent proof).',
    implementationImplications: 'Zero hardcoded machine paths, zero simulated telemetry, honest separation of UI vs production proof.',
    unresolvedRestriction: null,
  },
  {
    repository: 'https://github.com/4citeB4U/LeeWay-Standards',
    canonicalPath: 'standards/PERMANENT-ENGINEERING-RULES.md',
    branch: 'main',
    commitRef: 'e6f6b66c5c0a132fb607f643abe420c2af341174',
    sourceDigestSha256: 'eb39e928ab7d0e6b982495c700cc7275a41d91ccbf88abb094d05823176b73c2',
    linesRead: 40,
    readStatus: 'READ_IN_FULL',
    applicableRequirements: 'Permanent Engineering Rules R01-R25 including R11 preservation and R23 LeeWay headers.',
    implementationImplications: 'Preserve workspace assets without destructive deletion; prevent public/aistudio leak into dist/; include R23 headers.',
    unresolvedRestriction: null,
  },
  {
    repository: 'https://github.com/4citeB4U/LeeWay-Standards',
    canonicalPath: 'standards/permanent-engineering-rules.v1.json',
    branch: 'main',
    commitRef: 'e6f6b66c5c0a132fb607f643abe420c2af341174',
    sourceDigestSha256: 'fac57fad23c21680163906886ce1057c2ba25e2a4c290318b3f02e03e3732fc1',
    linesRead: 126,
    readStatus: 'READ_IN_FULL',
    applicableRequirements: 'Machine-readable Permanent Engineering Rules R01-R25 enforcement metadata.',
    implementationImplications: 'Deterministically enforced at employee enrollment, qualification, dispatch, evidence, and revocation gates.',
    unresolvedRestriction: null,
  },
  {
    repository: 'https://github.com/4citeB4U/LeeWay-Standards',
    canonicalPath: 'standards/CANONICAL_RUNTIME_STACK.md',
    branch: 'main',
    commitRef: 'e6f6b66c5c0a132fb607f643abe420c2af341174',
    sourceDigestSha256: '3c8e92d21f4970bf3b7d77a8899a32333a8e2e0fbd292929bc94288ceb06878f',
    linesRead: 181,
    readStatus: 'READ_IN_FULL',
    applicableRequirements: 'Canonical sovereign model inventory and runtime model discovery requirements.',
    implementationImplications: 'Employees discover live sovereign models via LEEWAY_TABLET_MODEL_ENDPOINT and never inject Gemini/OpenAI.',
    unresolvedRestriction: null,
  },
  {
    repository: 'https://github.com/4citeB4U/LeeWay-Agent-Skills',
    canonicalPath: 'AGENTS.md',
    branch: 'main',
    commitRef: '56af70f99a2191291034ff38a4de7c6f295adaa2',
    sourceDigestSha256: '903d1d23a201799dd97d88ae18647e9a55768a1fefb95418efe2c41463541c8d',
    linesRead: 419,
    readStatus: 'READ_IN_FULL',
    applicableRequirements: 'LeeWay Agent Skills entrypoint rules, contributor boundary, and skill invocation contracts.',
    implementationImplications: 'External contributor role preserved; never impersonate Agent Lee, Creator, or Veritas.',
    unresolvedRestriction: null,
  },
  {
    repository: 'https://github.com/4citeB4U/LeeWay-Agent-Skills',
    canonicalPath: 'skills/leeway-agent-operating-loop/SKILL.md',
    branch: 'main',
    commitRef: '56af70f99a2191291034ff38a4de7c6f295adaa2',
    sourceDigestSha256: 'f6949f7b74b2c88024038d66338d7168874f3dcae5ed62f9fca54a124ef8b017',
    linesRead: 359,
    readStatus: 'READ_IN_FULL',
    applicableRequirements: '12-stage engineering lifecycle, evidence discipline, and execution verification boundaries.',
    implementationImplications: 'Embedded employee runs emit explicit 12-stage lifecycle traces and separate draft vs executed vs verified states.',
    unresolvedRestriction: null,
  },
  {
    repository: 'https://github.com/4citeB4U/LeeWay-Agent-Skills',
    canonicalPath: 'skills/leeway-continuity-authority/SKILL.md',
    branch: 'main',
    commitRef: '56af70f99a2191291034ff38a4de7c6f295adaa2',
    sourceDigestSha256: 'fc345dd8ae1950d5e1d880a06975157c225b17b56de68e2b44d11ef69acd0fab',
    linesRead: 130,
    readStatus: 'READ_IN_FULL',
    applicableRequirements: 'Continuum checkpoint custody, corruption detection, and honest recovery readiness verification.',
    implementationImplications: 'Atomic disk persistence with forensic corruption quarantine and Continuum checkpoint forwarding.',
    unresolvedRestriction: null,
  },
  {
    repository: 'https://github.com/4citeB4U/LeeWay-Agent-Skills',
    canonicalPath: 'skills/leeway-og-expressive-identity/SKILL.md',
    branch: 'main',
    commitRef: '56af70f99a2191291034ff38a4de7c6f295adaa2',
    sourceDigestSha256: 'a7f2ec4635f0d9582c894efc1ad8770754bdd4e9cceed3f4f6542d46d68ba9ba',
    linesRead: 293,
    readStatus: 'READ_IN_FULL',
    applicableRequirements: 'Gate 0 executive poise, natural Southern warmth, OG cadence (Level 2), zero hype covering missing proof.',
    implementationImplications: 'Embedded employee communications and Creator reports enforce honest evidence-linked framing.',
    unresolvedRestriction: null,
  },
  {
    repository: 'https://github.com/4citeB4U/LeeWay-Agent-Skills',
    canonicalPath: 'skills/leeway-receipt-authority/SKILL.md',
    branch: 'main',
    commitRef: '56af70f99a2191291034ff38a4de7c6f295adaa2',
    sourceDigestSha256: '2c66b107c588242c13f361101e9fad3cbcec8804e3d30a50faa1a75099ffbbae',
    linesRead: 48,
    readStatus: 'READ_IN_FULL',
    applicableRequirements: 'No receipt fabrication; receipts belong exclusively to canonical Receipt Authority custody.',
    implementationImplications: 'Employee runs compute SHA-256 artifact digests and submit receipt requests while reporting NO_CANONICAL_RECEIPT_ISSUED when offline.',
    unresolvedRestriction: null,
  },
  {
    repository: 'https://github.com/4citeB4U/LeeWay-Agent-Skills',
    canonicalPath: 'skills/leeway-veritas/SKILL.md',
    branch: 'main',
    commitRef: '56af70f99a2191291034ff38a4de7c6f295adaa2',
    sourceDigestSha256: 'cb33f5b5911d74eed779130a75c68652e78e0c632b3f50588b593b290b5c1a83',
    linesRead: 70,
    readStatus: 'READ_IN_FULL',
    applicableRequirements: 'Independent Veritas non-self-certification; VERITAS: NOT_RUN when external verifier has not executed.',
    implementationImplications: 'All 63 checklist items show 0/63 Independently Accepted in Production; compliance employee never acts as Veritas.',
    unresolvedRestriction: null,
  },
  {
    repository: 'https://github.com/4citeB4U/LeeWay-Agent-Skills',
    canonicalPath: 'skills/leeway-formula-governance/SKILL.md',
    branch: 'main',
    commitRef: '56af70f99a2191291034ff38a4de7c6f295adaa2',
    sourceDigestSha256: '6da8afba50dd77fbc9b9b5514b785e607da28e921809608f5aaf6208cf5e2f18',
    linesRead: 138,
    readStatus: 'READ_IN_FULL',
    applicableRequirements: 'FORMULA_EVALUATOR_STATE = UNEXPOSED and FORMULA_EXECUTION_STATE = NOT_EXECUTED when evaluator is unattached.',
    implementationImplications: 'Formula Monitor and employee execution gates block Formula exposure and emit explicit state tags.',
    unresolvedRestriction: null,
  },
  {
    repository: 'https://github.com/4citeB4U/LeeWay-Agent-Virtual-Tablet',
    canonicalPath: 'integration/runtime-fabric/workforce-runtime-mcp.mjs',
    branch: 'main',
    commitRef: 'd69151ebee426a5b27f6732821e34565f7ed0b31',
    sourceDigestSha256: 'deca10780340b629d43e198f340fd57c07aadf1bccb89a6dc14d9c7d7338bc7d',
    linesRead: 294,
    readStatus: 'READ_IN_FULL',
    applicableRequirements: 'Exact boundedLocalSnapshot schema, boundedReport MCP contract, 65536-byte limit, and fail-closed probe semantics.',
    implementationImplications: 'Exact canonical snapshot and MCP response validation ported into runtimeContracts.ts (empty {} rejected).',
    unresolvedRestriction: null,
  },
  {
    repository: 'https://github.com/4citeB4U/LeeWay-Agent-Virtual-Tablet',
    canonicalPath: 'docs/CONNECTIONS.md',
    branch: 'main',
    commitRef: 'd69151ebee426a5b27f6732821e34565f7ed0b31',
    sourceDigestSha256: '4d212cfc9541b9b41557f1e599d600a7421090192b01aa21ed093a2d77da346d',
    linesRead: 41,
    readStatus: 'READ_IN_FULL',
    applicableRequirements: 'ZITADEL OIDC env vars, Continuum API, Workplane token, Formula URL, Tablet Model Endpoint.',
    implementationImplications: 'Synchronized OIDC PKCE cookie session flow and sovereign model gateway discovery.',
    unresolvedRestriction: null,
  },
  {
    repository: 'https://github.com/4citeB4U/LeeWay-Agent-Virtual-Tablet',
    canonicalPath: 'docs/ARCHITECTURE.md',
    branch: 'main',
    commitRef: 'd69151ebee426a5b27f6732821e34565f7ed0b31',
    sourceDigestSha256: 'f15ce003bb8e86742639e5d26ecb6f7a088fa6cfc0f66df485dad8c0a8bdcf7e',
    linesRead: 40,
    readStatus: 'READ_IN_FULL',
    applicableRequirements: 'Master Tablet shell boundaries and app inventory alignment.',
    implementationImplications: 'Reconciled Master Tablet app inventory and reusable department employee runtime contracts.',
    unresolvedRestriction: null,
  },
  {
    repository: 'https://github.com/4citeB4U/LeeWay-Engineering',
    canonicalPath: '(private repository root)',
    branch: 'main',
    commitRef: 'UNAVAILABLE',
    sourceDigestSha256: 'UNAVAILABLE_ACCESS_BLOCKED',
    linesRead: null,
    readStatus: 'ACCESS_BLOCKED',
    applicableRequirements: 'External Support Assistant Operating Contract, Engineering Educational Adoption Contract, Gate P specs, verbatim 63-item & 22-group specs.',
    implementationImplications: 'Governed production admission withheld pending authenticated access to private repository.',
    unresolvedRestriction: "git ls-remote failed (2026-12-11): fatal: could not read Username for 'https://github.com': No such device or address",
  },
  {
    repository: 'https://github.com/4citeB4U/Receipt-Authority',
    canonicalPath: '(private repository root)',
    branch: 'main',
    commitRef: 'UNAVAILABLE',
    sourceDigestSha256: 'UNAVAILABLE_ACCESS_BLOCKED',
    linesRead: null,
    readStatus: 'ACCESS_BLOCKED',
    applicableRequirements: 'Canonical Receipt Authority signing schema, custody store, and verification CLI.',
    implementationImplications: 'Receipt admission withheld; server and employees report receiptAdmitted=false and NO_CANONICAL_RECEIPT_ISSUED.',
    unresolvedRestriction: "git ls-remote failed (2026-12-11): fatal: could not read Username for 'https://github.com': No such device or address",
  },
];

export type EnvSource = Record<string, string | undefined>;

export interface ProbeContractResult {
  mode: 'LOCAL_RUNTIME' | 'CANONICAL_MCP' | 'COMPOSITE_RUNTIME_FABRIC';
  state: 'BLOCKED' | 'AUTHENTICATED_LOCAL_RUNTIME_OBSERVED' | 'AUTHENTICATED_READ_ONLY_OBSERVED';
  reasonCode: string;
  probeExecuted: boolean;
  httpStatus: number | null;
  checkedAtUtc: string;
  configuredTarget: string | null;
  runtimeDiscovery: 'OBSERVED' | 'UNVERIFIED';
  productionExecutionAuthorized: false;
  formulaEvaluatorState: 'UNEXPOSED' | 'CONFIGURED_UNVERIFIED';
  formulaExecutionState: 'NOT_EXECUTED';
  veritasAccepted: false;
  receiptAdmitted: false;
  learningAdmitted: false;
  detail: string;
  snapshotSummary?: Record<string, unknown> | null;
}

const IPV4_RE = /^\d{1,3}(?:\.\d{1,3}){3}$/;

// === COOKIE & BEARER EXTRACTION (MATCHING apps/agent-tablet/server.ts) ===

export function cookieValue(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader || typeof cookieHeader !== 'string') return null;
  const prefix = `${name}=`;
  for (const part of cookieHeader.split(';')) {
    const item = part.trim();
    if (!item.startsWith(prefix)) continue;
    try {
      return decodeURIComponent(item.slice(prefix.length));
    } catch {
      return null;
    }
  }
  return null;
}

export function formatSessionCookie(
  name: string,
  value: string,
  maxAgeSeconds: number,
  env: EnvSource = process.env
): string {
  const secure = env.LEEWAY_AGENT_VT_COOKIE_SECURE === 'true';
  const flags = [
    'Path=/',
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`,
    'SameSite=Lax',
    'HttpOnly',
    secure ? 'Secure' : '',
  ].filter(Boolean);
  return `${name}=${encodeURIComponent(value)}; ${flags.join('; ')}`;
}

export function scopedBearerFromAuthorization(headerValue: string | undefined): string | null {
  if (typeof headerValue !== 'string' || headerValue.length < 10 || headerValue.length > 8200) {
    return null;
  }
  const match = /^Bearer ([A-Za-z0-9._~-]+)$/.exec(headerValue.trim());
  if (!match) return null;
  const token = match[1];
  if (token.length < 12 || token.length > 8192 || /^(?:leonard|creator|approved|true)$/i.test(token)) {
    return null;
  }
  return token;
}

export function callerBearerFromHeaders(headers: {
  authorization?: string;
  cookie?: string;
}): string | null {
  const fromHeader = scopedBearerFromAuthorization(headers.authorization);
  if (fromHeader) return fromHeader;
  const fromCookie = cookieValue(headers.cookie, VT_ACCESS_COOKIE);
  return fromCookie ? scopedBearerFromAuthorization(`Bearer ${fromCookie}`) : null;
}

// === OIDC / ZITADEL DISCOVERY & TOKEN VERIFICATION ===

export function resolveOidcConfig(env: EnvSource = process.env): {
  configured: boolean;
  issuer: string | null;
  clientId: string | null;
  audience: string | null;
  redirectUri: string;
  scope: string;
  introspectionUrl: string | null;
  reasonCode: string;
} {
  const issuerRaw = (env.LEEWAY_MCP_AUTH_ISSUER ?? '').trim().replace(/\/$/, '');
  const clientId = (env.LEEWAY_AGENT_VT_OIDC_CLIENT_ID ?? '').trim() || null;
  const audience = (env.LEEWAY_MCP_AUDIENCE ?? '').trim() || null;
  const port = Number(env.PORT || 3000);
  const redirectUri = (
    env.LEEWAY_AGENT_VT_OIDC_REDIRECT_URI ?? `http://127.0.0.1:${port}/api/auth/callback`
  ).trim();
  const scope = (
    env.LEEWAY_AGENT_VT_OIDC_SCOPE ?? 'openid profile email leeway:workforce:read leeway:workforce:execute'
  ).trim();
  const introspectionUrl = (env.LEEWAY_AUTH_INTROSPECTION_URL ?? '').trim() || null;

  if (!issuerRaw) {
    return {
      configured: false,
      issuer: null,
      clientId,
      audience,
      redirectUri,
      scope,
      introspectionUrl,
      reasonCode: 'ZITADEL_OIDC_ISSUER_NOT_CONFIGURED',
    };
  }

  let parsedIssuer: URL;
  try {
    parsedIssuer = new URL(issuerRaw);
  } catch {
    return {
      configured: false,
      issuer: null,
      clientId,
      audience,
      redirectUri,
      scope,
      introspectionUrl,
      reasonCode: 'ZITADEL_OIDC_ISSUER_INVALID',
    };
  }

  const isLoopback = parsedIssuer.hostname === '127.0.0.1' || parsedIssuer.hostname === '[::1]';
  if (parsedIssuer.protocol !== 'https:' && !(parsedIssuer.protocol === 'http:' && isLoopback)) {
    return {
      configured: false,
      issuer: null,
      clientId,
      audience,
      redirectUri,
      scope,
      introspectionUrl,
      reasonCode: 'ZITADEL_OIDC_ISSUER_UNSAFE_SCHEME',
    };
  }

  if (!clientId) {
    return {
      configured: false,
      issuer: parsedIssuer.toString().replace(/\/$/, ''),
      clientId: null,
      audience,
      redirectUri,
      scope,
      introspectionUrl,
      reasonCode: 'ZITADEL_OIDC_CLIENT_NOT_CONFIGURED',
    };
  }

  return {
    configured: true,
    issuer: parsedIssuer.toString().replace(/\/$/, ''),
    clientId,
    audience,
    redirectUri,
    scope,
    introspectionUrl,
    reasonCode: 'OIDC_CONFIGURED',
  };
}

export interface OidcDiscoveryDoc {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  userinfo_endpoint?: string;
  introspection_endpoint?: string;
}

async function readBoundedJson(response: Response): Promise<Record<string, unknown>> {
  const raw = await response.text();
  if (Buffer.byteLength(raw, 'utf8') > MAX_RESPONSE_BYTES) {
    throw new Error('RESPONSE_OVERSIZE');
  }
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('INVALID_JSON_OBJECT');
  }
  return parsed as Record<string, unknown>;
}

export async function fetchOidcDiscovery(
  issuer: string,
  timeoutMs = 2500
): Promise<OidcDiscoveryDoc> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${issuer}/.well-known/openid-configuration`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      throw new Error(`OIDC_DISCOVERY_HTTP_${res.status}`);
    }
    const body = await readBoundedJson(res);
    if (
      typeof body.authorization_endpoint !== 'string' ||
      typeof body.token_endpoint !== 'string'
    ) {
      throw new Error('ZITADEL_OIDC_DISCOVERY_ENDPOINTS_MISSING');
    }
    return {
      issuer: typeof body.issuer === 'string' ? body.issuer : issuer,
      authorization_endpoint: body.authorization_endpoint,
      token_endpoint: body.token_endpoint,
      userinfo_endpoint:
        typeof body.userinfo_endpoint === 'string' ? body.userinfo_endpoint : undefined,
      introspection_endpoint:
        typeof body.introspection_endpoint === 'string' ? body.introspection_endpoint : undefined,
    };
  } finally {
    clearTimeout(timer);
  }
}

export interface VerifiedPrincipal {
  sub: string;
  tenantId: string;
  scopes: string[];
  roles: string[];
  isCreatorAuthority: boolean;
  issuer: string;
  tokenHashPrefix: string;
}

export async function verifyBearerWithOidcAuthority(
  bearerToken: string,
  env: EnvSource = process.env,
  timeoutMs = 2500
): Promise<
  | { ok: true; principal: VerifiedPrincipal }
  | { ok: false; httpStatus: 401 | 403 | 503; reasonCode: string; detail: string }
> {
  const oidc = resolveOidcConfig(env);
  if (!oidc.configured || !oidc.issuer) {
    return {
      ok: false,
      httpStatus: 503,
      reasonCode: oidc.reasonCode,
      detail: `Root of Trust OIDC authority is not configured (${oidc.reasonCode}); failing closed.`,
    };
  }

  let discovery: OidcDiscoveryDoc;
  try {
    discovery = await fetchOidcDiscovery(oidc.issuer, timeoutMs);
  } catch (err) {
    return {
      ok: false,
      httpStatus: 503,
      reasonCode: 'OIDC_AUTHORITY_UNREACHABLE',
      detail: `Failed to reach configured OIDC discovery endpoint: ${err instanceof Error ? err.message : 'unknown error'}`,
    };
  }

  const verifyEndpoint =
    oidc.introspectionUrl || discovery.introspection_endpoint || discovery.userinfo_endpoint;
  if (!verifyEndpoint) {
    return {
      ok: false,
      httpStatus: 503,
      reasonCode: 'OIDC_VERIFICATION_ENDPOINT_MISSING',
      detail: 'OIDC discovery did not expose introspection_endpoint or userinfo_endpoint.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const isIntrospection = Boolean(
      oidc.introspectionUrl || discovery.introspection_endpoint === verifyEndpoint
    );
    const response = isIntrospection
      ? await fetch(verifyEndpoint, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/x-www-form-urlencoded',
            Authorization: `Bearer ${bearerToken}`,
          },
          body: new URLSearchParams({ token: bearerToken, client_id: oidc.clientId ?? '' }),
          signal: controller.signal,
        })
      : await fetch(verifyEndpoint, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${bearerToken}`,
          },
          signal: controller.signal,
        });
    clearTimeout(timer);

    if (response.status === 401) {
      return {
        ok: false,
        httpStatus: 401,
        reasonCode: 'OIDC_TOKEN_REJECTED',
        detail: 'OIDC authority rejected the supplied bearer token (HTTP 401).',
      };
    }
    if (!response.ok) {
      return {
        ok: false,
        httpStatus: 503,
        reasonCode: 'OIDC_VERIFICATION_HTTP_ERROR',
        detail: `OIDC verification endpoint returned HTTP ${response.status}.`,
      };
    }

    const claims = await readBoundedJson(response);
    if (isIntrospection && claims.active !== true) {
      return {
        ok: false,
        httpStatus: 401,
        reasonCode: 'OIDC_TOKEN_INACTIVE',
        detail: 'OIDC introspection reported token active=false.',
      };
    }

    const sub = typeof claims.sub === 'string' && claims.sub.trim() ? claims.sub.trim() : null;
    if (!sub) {
      return {
        ok: false,
        httpStatus: 401,
        reasonCode: 'OIDC_SUBJECT_MISSING',
        detail: 'OIDC authority response missing mandatory subject (sub).',
      };
    }

    if (oidc.audience) {
      const audClaim = claims.aud;
      const audMatch =
        audClaim === oidc.audience ||
        (Array.isArray(audClaim) && audClaim.includes(oidc.audience));
      if (!audMatch) {
        return {
          ok: false,
          httpStatus: 403,
          reasonCode: 'OIDC_AUDIENCE_MISMATCH',
          detail: 'Token audience does not match LEEWAY_MCP_AUDIENCE.',
        };
      }
    }

    const scopeStr = typeof claims.scope === 'string' ? claims.scope : '';
    const scopes = scopeStr
      .split(/\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const roles = Array.isArray(claims.roles)
      ? claims.roles.filter((r): r is string => typeof r === 'string')
      : [];
    const tenantId =
      typeof claims.tenant_id === 'string' && claims.tenant_id.trim()
        ? claims.tenant_id.trim()
        : typeof claims.org_id === 'string' && claims.org_id.trim()
        ? claims.org_id.trim()
        : 'leeway-sovereign';

    const isCreatorAuthority =
      roles.includes('leeway:creator') ||
      scopes.includes('leeway:creator:approve') ||
      claims.creator_root_of_trust === true;

    const tokenHashPrefix = crypto
      .createHash('sha256')
      .update(bearerToken)
      .digest('hex')
      .slice(0, 12);

    return {
      ok: true,
      principal: {
        sub,
        tenantId,
        scopes,
        roles,
        isCreatorAuthority,
        issuer: discovery.issuer,
        tokenHashPrefix,
      },
    };
  } catch (err) {
    clearTimeout(timer);
    return {
      ok: false,
      httpStatus: 503,
      reasonCode: 'OIDC_VERIFICATION_FAILED',
      detail: `OIDC token verification failed: ${err instanceof Error ? err.message : 'unknown error'}`,
    };
  }
}

// === PORTABLE RUNTIME DISCOVERY & STRICT CANONICAL SCHEMA VALIDATION (ARTICLE IV §2) ===

export function resolveLocalWorkforceRuntimeConfig(env: EnvSource = process.env): {
  ok: boolean;
  url: string | null;
  reasonCode: string;
  detail: string;
} {
  const raw = (env.LEEWAY_WORKFORCE_LOCAL_RUNTIME_URL ?? '').trim();
  if (!raw) {
    return {
      ok: false,
      url: null,
      reasonCode: 'LOCAL_RUNTIME_RESOURCE_UNCONFIGURED',
      detail: 'LEEWAY_WORKFORCE_LOCAL_RUNTIME_URL is not configured in server environment. No network probe was executed.',
    };
  }
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return {
      ok: false,
      url: null,
      reasonCode: 'INVALID_LOCAL_RUNTIME_RESOURCE',
      detail: 'LEEWAY_WORKFORCE_LOCAL_RUNTIME_URL is not a valid URL.',
    };
  }
  const isLoopback = parsed.hostname === '127.0.0.1' || parsed.hostname === '[::1]';
  if (
    parsed.protocol !== 'http:' ||
    !isLoopback ||
    !parsed.port ||
    parsed.pathname !== '/v1/workforce/snapshot' ||
    parsed.search ||
    parsed.hash ||
    parsed.username ||
    parsed.password ||
    parsed.href !== `${parsed.origin}/v1/workforce/snapshot`
  ) {
    return {
      ok: false,
      url: null,
      reasonCode: 'UNSAFE_LOCAL_RUNTIME_RESOURCE',
      detail: 'Local runtime URL must be exact http://127.0.0.1:<port>/v1/workforce/snapshot or http://[::1]:<port>/v1/workforce/snapshot.',
    };
  }
  return {
    ok: true,
    url: parsed.href,
    reasonCode: 'CONFIGURED',
    detail: 'Valid loopback local workforce runtime endpoint configured.',
  };
}

export function resolveWorkforceMcpConfig(env: EnvSource = process.env): {
  ok: boolean;
  url: string | null;
  reasonCode: string;
  detail: string;
} {
  const raw = (env.LEEWAY_WORKFORCE_MCP_RESOURCE_URL ?? '').trim();
  if (!raw) {
    return {
      ok: false,
      url: null,
      reasonCode: 'CANONICAL_MCP_RESOURCE_UNCONFIGURED',
      detail: 'LEEWAY_WORKFORCE_MCP_RESOURCE_URL is not configured in server environment. No remote MCP probe was executed.',
    };
  }
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return {
      ok: false,
      url: null,
      reasonCode: 'INVALID_MCP_RESOURCE',
      detail: 'LEEWAY_WORKFORCE_MCP_RESOURCE_URL is not a valid URL.',
    };
  }
  const host = parsed.hostname.toLowerCase();
  const unsafeHost =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '[::1]' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.startsWith('169.254.') ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    IPV4_RE.test(host) ||
    !host.includes('.') ||
    host.includes(':');

  if (
    parsed.protocol !== 'https:' ||
    unsafeHost ||
    parsed.pathname !== '/mcp' ||
    parsed.search ||
    parsed.hash ||
    parsed.username ||
    parsed.password ||
    parsed.href !== `${parsed.origin}/mcp`
  ) {
    return {
      ok: false,
      url: null,
      reasonCode: 'UNSAFE_MCP_RESOURCE',
      detail: 'Canonical MCP URL must be exact https://<public-domain>/mcp (loopback, private IPs, .local, and .internal are rejected).',
    };
  }
  return {
    ok: true,
    url: parsed.href,
    reasonCode: 'CONFIGURED',
    detail: 'Valid canonical HTTPS MCP resource configured.',
  };
}

export function getFormulaStatus(env: EnvSource = process.env): {
  formulaEvaluatorState: 'UNEXPOSED' | 'CONFIGURED_UNVERIFIED';
  formulaExecutionState: 'NOT_EXECUTED';
  configuredEndpoint: string | null;
} {
  const raw = (env.LEEWAY_FORMULA_BASE_URL ?? '').trim();
  return {
    formulaEvaluatorState: raw ? 'CONFIGURED_UNVERIFIED' : 'UNEXPOSED',
    formulaExecutionState: 'NOT_EXECUTED',
    configuredEndpoint: raw ? 'env://LEEWAY_FORMULA_BASE_URL (configured)' : null,
  };
}

export function validateCanonicalLocalSnapshot(
  data: unknown,
  nowMs = Date.now()
): { ok: true; summary: Record<string, unknown> } | { ok: false; reasonCode: string; detail: string } {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return {
      ok: false,
      reasonCode: 'LOCAL_RUNTIME_SNAPSHOT_CONTRACT_MISMATCH',
      detail: 'Snapshot payload must be a non-null canonical JSON object.',
    };
  }
  const d = data as Record<string, unknown>;
  const boundary =
    d.authorityBoundary && typeof d.authorityBoundary === 'object' && !Array.isArray(d.authorityBoundary)
      ? (d.authorityBoundary as Record<string, unknown>)
      : null;

  if (
    d.schemaVersion !== 'leeway.runtime.codex-workforce-snapshot.v1' ||
    d.state !== 'AUTHENTICATED_LOCAL_RUNTIME_OBSERVED' ||
    d.runtimeDiscovery !== 'OBSERVED' ||
    d.transport !== 'CODEX_LOCAL_THREAD_ADAPTER_LOOPBACK' ||
    d.authentication !== 'EXISTING_ADAPTER_BEARER_VERIFIED' ||
    d.productionExecutionAuthorized !== false ||
    d.formulaExecuted !== false ||
    d.veritasAccepted !== false ||
    d.receiptAdmitted !== false ||
    d.learningAdmitted !== false ||
    !boundary ||
    boundary.canonicalWorkerIdentityVerified !== false ||
    boundary.primeIdentityVerified !== false ||
    !Array.isArray(d.workers) ||
    d.workers.length > 18 ||
    !Array.isArray(d.events) ||
    d.events.length > 150 ||
    !Array.isArray(d.collaborationEvents) ||
    d.collaborationEvents.length > 100 ||
    !Array.isArray(d.primeEvents) ||
    d.primeEvents.length !== 0 ||
    !Array.isArray(d.approvalsEvents) ||
    d.approvalsEvents.length > 100
  ) {
    return {
      ok: false,
      reasonCode: 'LOCAL_RUNTIME_SNAPSHOT_CONTRACT_MISMATCH',
      detail:
        'Response did not satisfy leeway.runtime.codex-workforce-snapshot.v1 contract (empty JSON or unverified fields rejected).',
    };
  }

  if (typeof d.observedAt !== 'string' || Number.isNaN(Date.parse(d.observedAt))) {
    return {
      ok: false,
      reasonCode: 'LOCAL_RUNTIME_SNAPSHOT_MISSING_TIMESTAMP',
      detail: 'Snapshot must include a valid ISO-8601 observedAt timestamp.',
    };
  }

  const ageMs = Math.abs(nowMs - Date.parse(d.observedAt));
  if (ageMs > MAX_SNAPSHOT_AGE_MS) {
    return {
      ok: false,
      reasonCode: 'LOCAL_RUNTIME_SNAPSHOT_STALE',
      detail: `Snapshot observedAt is stale (${Math.round(ageMs / 1000)}s old; max ${MAX_SNAPSHOT_AGE_MS / 1000}s).`,
    };
  }

  return {
    ok: true,
    summary: {
      schemaVersion: d.schemaVersion,
      serviceIdentity: typeof d.serviceIdentity === 'string' ? d.serviceIdentity : 'local-runtime-adapter',
      observedAt: d.observedAt,
      workerCount: d.workers.length,
      eventCount: d.events.length,
      collaborationEventCount: d.collaborationEvents.length,
      approvalsEventCount: d.approvalsEvents.length,
      workers: d.workers,
      events: d.events.slice(0, 25),
    },
  };
}

export function validateCanonicalMcpHealthReport(
  rpcPayload: unknown
): { ok: true; report: Record<string, unknown> } | { ok: false; reasonCode: string; detail: string } {
  if (!rpcPayload || typeof rpcPayload !== 'object' || Array.isArray(rpcPayload)) {
    return { ok: false, reasonCode: 'MCP_INVALID_JSONRPC', detail: 'MCP response is not a JSON object.' };
  }
  const rpc = rpcPayload as Record<string, unknown>;
  if (rpc.jsonrpc !== '2.0' || !rpc.result || typeof rpc.result !== 'object') {
    return { ok: false, reasonCode: 'MCP_HEALTH_CONTRACT_MISMATCH', detail: 'MCP JSON-RPC 2.0 result missing.' };
  }

  const resultObj = rpc.result as Record<string, unknown>;
  const data =
    resultObj.structuredContent && typeof resultObj.structuredContent === 'object'
      ? (resultObj.structuredContent as Record<string, unknown>)
      : resultObj;

  const rf =
    data.runtimeFabric && typeof data.runtimeFabric === 'object' && !Array.isArray(data.runtimeFabric)
      ? (data.runtimeFabric as Record<string, unknown>)
      : null;

  if (
    !rf ||
    rf.status !== 'AVAILABLE' ||
    rf.authentication !== 'OIDC_ACCESS_TOKEN_VERIFIED' ||
    typeof data.providerComposition !== 'object' ||
    data.providerComposition === null ||
    Array.isArray(data.providerComposition) ||
    data.mutation !== 'NOT_ATTEMPTED' ||
    data.authenticatedDeviceCommand !== 'NOT_PROBED'
  ) {
    return {
      ok: false,
      reasonCode: 'MCP_HEALTH_CONTRACT_MISMATCH',
      detail: 'MCP runtime_health response failed canonical contract validation.',
    };
  }

  const pc = data.providerComposition as Record<string, unknown>;
  const known = ['deviceBridge', 'continuum', 'formula', 'independentVeritas', 'receiptAdmission'];
  const providerComposition = Object.fromEntries(
    known.map((key) => [key, pc[key] === 'NOT_PROBED' ? 'NOT_PROBED' : 'UNVERIFIED'])
  );

  return {
    ok: true,
    report: {
      transport: 'MCP_STREAMABLE_HTTP',
      tool: 'runtime_health',
      providerComposition,
    },
  };
}

export async function probeLocalWorkforceRuntime(
  env: EnvSource = process.env,
  callerAuthorization?: string,
  timeoutMs = 2500
): Promise<ProbeContractResult> {
  const checkedAtUtc = new Date().toISOString();
  const formula = getFormulaStatus(env);
  const cfg = resolveLocalWorkforceRuntimeConfig(env);

  if (!cfg.ok || !cfg.url) {
    return {
      mode: 'LOCAL_RUNTIME',
      state: 'BLOCKED',
      reasonCode: cfg.reasonCode,
      probeExecuted: false,
      httpStatus: null,
      checkedAtUtc,
      configuredTarget: null,
      runtimeDiscovery: 'UNVERIFIED',
      productionExecutionAuthorized: false,
      formulaEvaluatorState: formula.formulaEvaluatorState,
      formulaExecutionState: 'NOT_EXECUTED',
      veritasAccepted: false,
      receiptAdmitted: false,
      learningAdmitted: false,
      detail: cfg.detail,
    };
  }

  const bearer = scopedBearerFromAuthorization(callerAuthorization);
  if (!bearer) {
    return {
      mode: 'LOCAL_RUNTIME',
      state: 'BLOCKED',
      reasonCode: 'CALLER_BEARER_UNAVAILABLE',
      probeExecuted: false,
      httpStatus: null,
      checkedAtUtc,
      configuredTarget: cfg.url,
      runtimeDiscovery: 'UNVERIFIED',
      productionExecutionAuthorized: false,
      formulaEvaluatorState: formula.formulaEvaluatorState,
      formulaExecutionState: 'NOT_EXECUTED',
      veritasAccepted: false,
      receiptAdmitted: false,
      learningAdmitted: false,
      detail: 'Valid scoped Bearer token (or authenticated Master Tablet OIDC session cookie) is required before invoking the local workforce runtime snapshot.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(cfg.url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${bearer}`,
      },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!response.ok) {
      return {
        mode: 'LOCAL_RUNTIME',
        state: 'BLOCKED',
        reasonCode: 'LOCAL_RUNTIME_HTTP_REJECTED',
        probeExecuted: true,
        httpStatus: response.status,
        checkedAtUtc,
        configuredTarget: cfg.url,
        runtimeDiscovery: 'UNVERIFIED',
        productionExecutionAuthorized: false,
        formulaEvaluatorState: formula.formulaEvaluatorState,
        formulaExecutionState: 'NOT_EXECUTED',
        veritasAccepted: false,
        receiptAdmitted: false,
        learningAdmitted: false,
        detail: `Local runtime probe returned HTTP ${response.status}; failing closed.`,
      };
    }

    const contentType = String(response.headers.get('content-type') || '');
    if (!contentType.includes('application/json')) {
      return {
        mode: 'LOCAL_RUNTIME',
        state: 'BLOCKED',
        reasonCode: 'LOCAL_RUNTIME_UNSUPPORTED_MEDIA_TYPE',
        probeExecuted: true,
        httpStatus: response.status,
        checkedAtUtc,
        configuredTarget: cfg.url,
        runtimeDiscovery: 'UNVERIFIED',
        productionExecutionAuthorized: false,
        formulaEvaluatorState: formula.formulaEvaluatorState,
        formulaExecutionState: 'NOT_EXECUTED',
        veritasAccepted: false,
        receiptAdmitted: false,
        learningAdmitted: false,
        detail: 'Local runtime snapshot response must be application/json.',
      };
    }

    let payload: Record<string, unknown>;
    try {
      payload = await readBoundedJson(response);
    } catch (err) {
      return {
        mode: 'LOCAL_RUNTIME',
        state: 'BLOCKED',
        reasonCode: err instanceof Error && err.message === 'RESPONSE_OVERSIZE'
          ? 'LOCAL_RUNTIME_RESPONSE_OVERSIZE'
          : 'LOCAL_RUNTIME_INVALID_JSON',
        probeExecuted: true,
        httpStatus: response.status,
        checkedAtUtc,
        configuredTarget: cfg.url,
        runtimeDiscovery: 'UNVERIFIED',
        productionExecutionAuthorized: false,
        formulaEvaluatorState: formula.formulaEvaluatorState,
        formulaExecutionState: 'NOT_EXECUTED',
        veritasAccepted: false,
        receiptAdmitted: false,
        learningAdmitted: false,
        detail: `Bounded snapshot JSON parsing failed: ${err instanceof Error ? err.message : 'invalid JSON'}`,
      };
    }

    const validated = validateCanonicalLocalSnapshot(payload);
    if (!validated.ok) {
      return {
        mode: 'LOCAL_RUNTIME',
        state: 'BLOCKED',
        reasonCode: validated.reasonCode,
        probeExecuted: true,
        httpStatus: response.status,
        checkedAtUtc,
        configuredTarget: cfg.url,
        runtimeDiscovery: 'UNVERIFIED',
        productionExecutionAuthorized: false,
        formulaEvaluatorState: formula.formulaEvaluatorState,
        formulaExecutionState: 'NOT_EXECUTED',
        veritasAccepted: false,
        receiptAdmitted: false,
        learningAdmitted: false,
        detail: validated.detail,
      };
    }

    return {
      mode: 'LOCAL_RUNTIME',
      state: 'AUTHENTICATED_LOCAL_RUNTIME_OBSERVED',
      reasonCode: 'LOCAL_RUNTIME_SNAPSHOT_VERIFIED',
      probeExecuted: true,
      httpStatus: response.status,
      checkedAtUtc,
      configuredTarget: cfg.url,
      runtimeDiscovery: 'OBSERVED',
      productionExecutionAuthorized: false,
      formulaEvaluatorState: formula.formulaEvaluatorState,
      formulaExecutionState: 'NOT_EXECUTED',
      veritasAccepted: false,
      receiptAdmitted: false,
      learningAdmitted: false,
      detail: 'Validated canonical leeway.runtime.codex-workforce-snapshot.v1 snapshot. Production execution remains unauthorized without Independent Veritas and Creator Root of Trust.',
      snapshotSummary: validated.summary,
    };
  } catch (err) {
    clearTimeout(timer);
    const msg = err instanceof Error ? err.message : 'Network error';
    return {
      mode: 'LOCAL_RUNTIME',
      state: 'BLOCKED',
      reasonCode: 'LOCAL_RUNTIME_UNREACHABLE',
      probeExecuted: true,
      httpStatus: null,
      checkedAtUtc,
      configuredTarget: cfg.url,
      runtimeDiscovery: 'UNVERIFIED',
      productionExecutionAuthorized: false,
      formulaEvaluatorState: formula.formulaEvaluatorState,
      formulaExecutionState: 'NOT_EXECUTED',
      veritasAccepted: false,
      receiptAdmitted: false,
      learningAdmitted: false,
      detail: `Attempted real HTTP probe against configured local runtime and failed: ${msg}`,
    };
  }
}

export async function probeWorkforceRuntimeMcp(
  env: EnvSource = process.env,
  callerAuthorization?: string,
  timeoutMs = 2500
): Promise<ProbeContractResult> {
  const checkedAtUtc = new Date().toISOString();
  const formula = getFormulaStatus(env);
  const cfg = resolveWorkforceMcpConfig(env);

  if (!cfg.ok || !cfg.url) {
    return {
      mode: 'CANONICAL_MCP',
      state: 'BLOCKED',
      reasonCode: cfg.reasonCode,
      probeExecuted: false,
      httpStatus: null,
      checkedAtUtc,
      configuredTarget: null,
      runtimeDiscovery: 'UNVERIFIED',
      productionExecutionAuthorized: false,
      formulaEvaluatorState: formula.formulaEvaluatorState,
      formulaExecutionState: 'NOT_EXECUTED',
      veritasAccepted: false,
      receiptAdmitted: false,
      learningAdmitted: false,
      detail: cfg.detail,
    };
  }

  const bearer = scopedBearerFromAuthorization(callerAuthorization);
  if (!bearer) {
    return {
      mode: 'CANONICAL_MCP',
      state: 'BLOCKED',
      reasonCode: 'SCOPED_ACCESS_TOKEN_UNAVAILABLE',
      probeExecuted: false,
      httpStatus: null,
      checkedAtUtc,
      configuredTarget: cfg.url,
      runtimeDiscovery: 'UNVERIFIED',
      productionExecutionAuthorized: false,
      formulaEvaluatorState: formula.formulaEvaluatorState,
      formulaExecutionState: 'NOT_EXECUTED',
      veritasAccepted: false,
      receiptAdmitted: false,
      learningAdmitted: false,
      detail: 'Scoped OIDC access token unavailable. Canonical MCP probe withheld (fail-closed).',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(cfg.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        Authorization: `Bearer ${bearer}`,
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 'wcc-runtime-health',
        method: 'tools/call',
        params: { name: 'runtime_health', arguments: {} },
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!response.ok) {
      return {
        mode: 'CANONICAL_MCP',
        state: 'BLOCKED',
        reasonCode: 'CANONICAL_MCP_HTTP_REJECTED',
        probeExecuted: true,
        httpStatus: response.status,
        checkedAtUtc,
        configuredTarget: cfg.url,
        runtimeDiscovery: 'UNVERIFIED',
        productionExecutionAuthorized: false,
        formulaEvaluatorState: formula.formulaEvaluatorState,
        formulaExecutionState: 'NOT_EXECUTED',
        veritasAccepted: false,
        receiptAdmitted: false,
        learningAdmitted: false,
        detail: `Canonical MCP endpoint rejected probe with HTTP ${response.status}.`,
      };
    }

    const contentType = String(response.headers.get('content-type') || '');
    const raw = await response.text();
    if (Buffer.byteLength(raw, 'utf8') > MAX_RESPONSE_BYTES) {
      return {
        mode: 'CANONICAL_MCP',
        state: 'BLOCKED',
        reasonCode: 'MCP_RESPONSE_OVERSIZE',
        probeExecuted: true,
        httpStatus: response.status,
        checkedAtUtc,
        configuredTarget: cfg.url,
        runtimeDiscovery: 'UNVERIFIED',
        productionExecutionAuthorized: false,
        formulaEvaluatorState: formula.formulaEvaluatorState,
        formulaExecutionState: 'NOT_EXECUTED',
        veritasAccepted: false,
        receiptAdmitted: false,
        learningAdmitted: false,
        detail: `MCP response exceeded ${MAX_RESPONSE_BYTES} byte limit.`,
      };
    }

    let rpcPayload: unknown = null;
    if (contentType.includes('application/json')) {
      try {
        rpcPayload = JSON.parse(raw);
      } catch {
        rpcPayload = null;
      }
    } else if (contentType.includes('text/event-stream')) {
      for (const evt of raw.split(/\r?\n\r?\n/)) {
        const dataLine = evt
          .split(/\r?\n/)
          .filter((l) => l.startsWith('data:'))
          .map((l) => l.slice(5).trim())
          .join('\n');
        if (!dataLine || dataLine === '[DONE]') continue;
        try {
          const parsed = JSON.parse(dataLine);
          if (parsed && parsed.jsonrpc === '2.0') {
            rpcPayload = parsed;
            break;
          }
        } catch {
          // ignore malformed chunk
        }
      }
    }

    const validated = validateCanonicalMcpHealthReport(rpcPayload);
    if (!validated.ok) {
      return {
        mode: 'CANONICAL_MCP',
        state: 'BLOCKED',
        reasonCode: validated.reasonCode,
        probeExecuted: true,
        httpStatus: response.status,
        checkedAtUtc,
        configuredTarget: cfg.url,
        runtimeDiscovery: 'UNVERIFIED',
        productionExecutionAuthorized: false,
        formulaEvaluatorState: formula.formulaEvaluatorState,
        formulaExecutionState: 'NOT_EXECUTED',
        veritasAccepted: false,
        receiptAdmitted: false,
        learningAdmitted: false,
        detail: validated.detail,
      };
    }

    return {
      mode: 'CANONICAL_MCP',
      state: 'AUTHENTICATED_READ_ONLY_OBSERVED',
      reasonCode: 'CANONICAL_MCP_HEALTH_VERIFIED',
      probeExecuted: true,
      httpStatus: response.status,
      checkedAtUtc,
      configuredTarget: cfg.url,
      runtimeDiscovery: 'OBSERVED',
      productionExecutionAuthorized: false,
      formulaEvaluatorState: formula.formulaEvaluatorState,
      formulaExecutionState: 'NOT_EXECUTED',
      veritasAccepted: false,
      receiptAdmitted: false,
      learningAdmitted: false,
      detail: 'Canonical MCP runtime_health contract verified (read-only). Production execution still gated on Veritas.',
      snapshotSummary: validated.report,
    };
  } catch (err) {
    clearTimeout(timer);
    const msg = err instanceof Error ? err.message : 'Network error';
    return {
      mode: 'CANONICAL_MCP',
      state: 'BLOCKED',
      reasonCode: 'CANONICAL_MCP_UNREACHABLE',
      probeExecuted: true,
      httpStatus: null,
      checkedAtUtc,
      configuredTarget: cfg.url,
      runtimeDiscovery: 'UNVERIFIED',
      productionExecutionAuthorized: false,
      formulaEvaluatorState: formula.formulaEvaluatorState,
      formulaExecutionState: 'NOT_EXECUTED',
      veritasAccepted: false,
      receiptAdmitted: false,
      learningAdmitted: false,
      detail: `Attempted real HTTPS probe against canonical MCP and failed: ${msg}`,
    };
  }
}

export async function probeCanonicalRuntimeFabric(
  env: EnvSource = process.env,
  callerAuthorization?: string
) {
  const checkedAtUtc = new Date().toISOString();
  const oidc = resolveOidcConfig(env);
  const formula = getFormulaStatus(env);
  const localProbe = await probeLocalWorkforceRuntime(env, callerAuthorization);
  const mcpProbe = await probeWorkforceRuntimeMcp(env, callerAuthorization);

  const envBindings = {
    LEEWAY_MCP_AUTH_ISSUER: Boolean((env.LEEWAY_MCP_AUTH_ISSUER ?? '').trim()),
    LEEWAY_AGENT_VT_OIDC_CLIENT_ID: Boolean((env.LEEWAY_AGENT_VT_OIDC_CLIENT_ID ?? '').trim()),
    LEEWAY_WORKFORCE_LOCAL_RUNTIME_URL: Boolean((env.LEEWAY_WORKFORCE_LOCAL_RUNTIME_URL ?? '').trim()),
    LEEWAY_WORKFORCE_MCP_RESOURCE_URL: Boolean((env.LEEWAY_WORKFORCE_MCP_RESOURCE_URL ?? '').trim()),
    LEEWAY_CONTINUUM_API: Boolean((env.LEEWAY_CONTINUUM_API ?? '').trim()),
    LEEWAY_WORKPLANE_CONTROL_TOKEN: Boolean((env.LEEWAY_WORKPLANE_CONTROL_TOKEN ?? '').trim()),
    LEEWAY_FORMULA_BASE_URL: Boolean((env.LEEWAY_FORMULA_BASE_URL ?? '').trim()),
    LEEWAY_TABLET_MODEL_ENDPOINT: Boolean((env.LEEWAY_TABLET_MODEL_ENDPOINT ?? '').trim()),
  };

  const localConnected = localProbe.state === 'AUTHENTICATED_LOCAL_RUNTIME_OBSERVED';
  const mcpConnected = mcpProbe.state === 'AUTHENTICATED_READ_ONLY_OBSERVED';
  const anyConnected = localConnected || mcpConnected;

  return {
    checkedAtUtc,
    overallState: anyConnected ? 'AUTHENTICATED_RUNTIME_OBSERVED' : 'BLOCKED',
    anyNetworkProbeExecuted: localProbe.probeExecuted || mcpProbe.probeExecuted,
    connectedServicesCount: (localConnected ? 1 : 0) + (mcpConnected ? 1 : 0),
    totalCanonicalServices: 13,
    oidc,
    formula,
    localRuntimeProbe: localProbe,
    canonicalMcpProbe: mcpProbe,
    envBindings,
    productionExecutionAuthorized: false as const,
    veritasAccepted: false as const,
    receiptAdmitted: false as const,
    summary: anyConnected
      ? 'Validated canonical Runtime Fabric snapshot / health response. Unconfigured services remain NOT_CONNECTED.'
      : localProbe.probeExecuted || mcpProbe.probeExecuted
      ? 'Real server-side HTTP probe executed, but target failed contract or connectivity check; failing closed.'
      : 'Server verified environment configuration: 0 sovereign LeeWay runtime endpoints configured or authenticated. No outbound network probe executed.',
  };
}

// === ROOT OF TRUST AUTHORIZATION EVALUATOR (ARTICLE IV §1 — REAL AUTHORIZED SUCCESS + FAIL-CLOSED DENIAL) ===

export interface AuthEvaluationInput {
  action: string;
  requestId?: string;
  requiredScope?: string;
  requireCreatorAuthority?: boolean;
  authorizationHeader?: string;
  cookieHeader?: string;
  originHeader?: string;
  hostHeader?: string;
  body?: Record<string, unknown>;
}

export interface AuthEvaluationResult {
  allowed: boolean;
  httpStatus: 200 | 401 | 403 | 503;
  reasonCode: string;
  rejectedCallerPayloadDetected: boolean;
  checkedAtUtc: string;
  action: string;
  requestId: string;
  detail: string;
  principal?: VerifiedPrincipal;
}

export async function evaluateRootOfTrustAuthorization(
  input: AuthEvaluationInput,
  env: EnvSource = process.env
): Promise<AuthEvaluationResult> {
  const checkedAtUtc = new Date().toISOString();
  const requestId =
    typeof input.requestId === 'string' && input.requestId.trim()
      ? input.requestId.trim().slice(0, 64)
      : 'UNSPECIFIED';
  const action =
    typeof input.action === 'string' && input.action.trim()
      ? input.action.trim().slice(0, 80)
      : 'PROTECTED_ACTION';
  const body = input.body ?? {};

  // 1. Cross-origin protection on state-changing requests
  const trustedOrigin = (env.LEEWAY_AGENT_VT_TRUSTED_ORIGIN ?? '').trim();
  if (input.originHeader) {
    let originHost = '';
    try {
      originHost = new URL(input.originHeader).host;
    } catch {
      return {
        allowed: false,
        httpStatus: 403,
        reasonCode: 'INVALID_ORIGIN_HEADER',
        rejectedCallerPayloadDetected: false,
        checkedAtUtc,
        action,
        requestId,
        detail: 'Rejected malformed Origin header on protected authorization route.',
      };
    }
    const matchesHost = Boolean(input.hostHeader && originHost === input.hostHeader);
    const matchesTrusted = Boolean(trustedOrigin && input.originHeader === trustedOrigin);
    if (!matchesHost && !matchesTrusted) {
      return {
        allowed: false,
        httpStatus: 403,
        reasonCode: 'UNTRUSTED_CROSS_ORIGIN',
        rejectedCallerPayloadDetected: false,
        checkedAtUtc,
        action,
        requestId,
        detail: `Cross-origin request from "${input.originHeader}" rejected by server origin guard.`,
      };
    }
  }

  // 2. Reject forged caller-supplied authority claims
  const forgedFieldDetected =
    'approved' in body ||
    'isCreator' in body ||
    'creatorName' in body ||
    'callerApprovalString' in body ||
    'spoofPayload' in body ||
    'role' in body ||
    'tenantOverride' in body;

  if (forgedFieldDetected) {
    return {
      allowed: false,
      httpStatus: 403,
      reasonCode: 'FORGED_CALLER_AUTHORITY_REJECTED',
      rejectedCallerPayloadDetected: true,
      checkedAtUtc,
      action,
      requestId,
      detail: `Server Root of Trust guard rejected "${action}" on ${requestId}: caller-supplied names, booleans, role claims, tenant overrides, or approval strings are NEVER accepted as authorization.`,
    };
  }

  // 3. Extract bearer from Authorization header or HttpOnly Master Tablet OIDC session cookie
  const bearer = callerBearerFromHeaders({
    authorization: input.authorizationHeader,
    cookie: input.cookieHeader,
  });
  if (!bearer) {
    return {
      allowed: false,
      httpStatus: 401,
      reasonCode: 'MISSING_OR_INVALID_ROOT_OF_TRUST_BEARER',
      rejectedCallerPayloadDetected: false,
      checkedAtUtc,
      action,
      requestId,
      detail: `HTTP 401 Unauthorized: "${action}" on ${requestId} requires an authenticated ZITADEL / Master Tablet OIDC bearer token or HttpOnly session cookie.`,
    };
  }

  // 4. Verify live against configured OIDC / Root of Trust authority
  const verification = await verifyBearerWithOidcAuthority(bearer, env);
  if (!verification.ok) {
    return {
      allowed: false,
      httpStatus: verification.httpStatus,
      reasonCode: verification.reasonCode,
      rejectedCallerPayloadDetected: false,
      checkedAtUtc,
      action,
      requestId,
      detail: verification.detail,
    };
  }

  const { principal } = verification;

  // 5. Enforce Creator-only Root of Trust boundary when required
  if (input.requireCreatorAuthority && !principal.isCreatorAuthority) {
    return {
      allowed: false,
      httpStatus: 403,
      reasonCode: 'CREATOR_ROOT_OF_TRUST_REQUIRED',
      rejectedCallerPayloadDetected: false,
      checkedAtUtc,
      action,
      requestId,
      detail: `HTTP 403 Forbidden: "${action}" on ${requestId} requires authenticated Creator Root of Trust authority (subject "${principal.sub}" lacks creator authority).`,
      principal,
    };
  }

  // 6. Enforce required scope when specified
  if (
    input.requiredScope &&
    !principal.isCreatorAuthority &&
    !principal.scopes.includes(input.requiredScope)
  ) {
    return {
      allowed: false,
      httpStatus: 403,
      reasonCode: 'INSUFFICIENT_OIDC_SCOPE',
      rejectedCallerPayloadDetected: false,
      checkedAtUtc,
      action,
      requestId,
      detail: `HTTP 403 Forbidden: Subject "${principal.sub}" lacks required scope "${input.requiredScope}".`,
      principal,
    };
  }

  return {
    allowed: true,
    httpStatus: 200,
    reasonCode: 'ROOT_OF_TRUST_VERIFIED',
    rejectedCallerPayloadDetected: false,
    checkedAtUtc,
    action,
    requestId,
    detail: `Authorized via canonical OIDC authority (${principal.issuer}) for subject "${principal.sub}" in tenant "${principal.tenantId}".`,
    principal,
  };
}

// === REPAIRED TREASURY PROPOSAL VALIDATION (ARTICLE IV §6) ===

const BTC_BECH32_RE = /^(?:bc1|tb1)[ac-hj-np-z02-9]{25,87}$/i;
const BTC_BASE58_RE = /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/;
const INSTITUTIONAL_USD_DEST_RE = /^(?:WIRE|ACCT|IBAN):[A-Z0-9._-]{8,64}$/;

export interface TreasuryProposalValidationResult {
  validStructure: boolean;
  broadcastAuthorized: false;
  spendKeysHeld: 0;
  httpStatus: 200 | 400 | 403;
  reasonCode: string;
  checkedAtUtc: string;
  proposalDigestSha256: string | null;
  replayChallengeState: 'UNBOUND_REQUIRES_ROOT_OF_TRUST_NONCE';
  detail: string;
}

export function validateTreasuryProposal(
  body: Record<string, unknown>
): TreasuryProposalValidationResult {
  const checkedAtUtc = new Date().toISOString();
  const attemptSpend = Boolean(body.executeSpend || body.broadcast || body.signTransaction);
  if (attemptSpend) {
    return {
      validStructure: false,
      broadcastAuthorized: false,
      spendKeysHeld: 0,
      httpStatus: 403,
      reasonCode: 'AUTONOMOUS_CRYPTO_SPEND_FORBIDDEN',
      checkedAtUtc,
      proposalDigestSha256: null,
      replayChallengeState: 'UNBOUND_REQUIRES_ROOT_OF_TRUST_NONCE',
      detail: 'HTTP 403 Forbidden: Zero private spending keys exist in Master Tablet or workforce scope. Cryptocurrency transfers/sales require Leonard Lee — The Creator signing on hardware Root of Trust.',
    };
  }

  const destination = typeof body.destination === 'string' ? body.destination.trim() : '';
  const amount = typeof body.amount === 'string' ? body.amount.trim() : '';
  const memo = typeof body.memo === 'string' ? body.memo.trim() : '';

  const amountMatch = /^(\d+(?:\.\d{1,8})?)\s+(BTC|USD|SATS)$/i.exec(amount);
  if (!amountMatch) {
    return {
      validStructure: false,
      broadcastAuthorized: false,
      spendKeysHeld: 0,
      httpStatus: 400,
      reasonCode: 'INVALID_AMOUNT_ASSET_FORMAT',
      checkedAtUtc,
      proposalDigestSha256: null,
      replayChallengeState: 'UNBOUND_REQUIRES_ROOT_OF_TRUST_NONCE',
      detail: 'Exact positive amount and asset required (e.g., "0.05000000 BTC", "50000 SATS", or "1250.00 USD").',
    };
  }

  const numericValue = Number(amountMatch[1]);
  const asset = amountMatch[2].toUpperCase();
  if (!Number.isFinite(numericValue) || numericValue <= 0) {
    return {
      validStructure: false,
      broadcastAuthorized: false,
      spendKeysHeld: 0,
      httpStatus: 400,
      reasonCode: 'ZERO_OR_NEGATIVE_AMOUNT_REJECTED',
      checkedAtUtc,
      proposalDigestSha256: null,
      replayChallengeState: 'UNBOUND_REQUIRES_ROOT_OF_TRUST_NONCE',
      detail: 'Transaction proposal amount must be strictly greater than zero (zero-value transactions rejected).',
    };
  }

  if (asset === 'SATS' && !Number.isInteger(numericValue)) {
    return {
      validStructure: false,
      broadcastAuthorized: false,
      spendKeysHeld: 0,
      httpStatus: 400,
      reasonCode: 'FRACTIONAL_SATOSHI_REJECTED',
      checkedAtUtc,
      proposalDigestSha256: null,
      replayChallengeState: 'UNBOUND_REQUIRES_ROOT_OF_TRUST_NONCE',
      detail: 'SATS amount must be a positive whole integer.',
    };
  }

  const isValidBtc = BTC_BECH32_RE.test(destination) || BTC_BASE58_RE.test(destination);
  const isValidUsd = INSTITUTIONAL_USD_DEST_RE.test(destination);
  if (
    ((asset === 'BTC' || asset === 'SATS') && !isValidBtc) ||
    (asset === 'USD' && !isValidUsd)
  ) {
    return {
      validStructure: false,
      broadcastAuthorized: false,
      spendKeysHeld: 0,
      httpStatus: 400,
      reasonCode: 'INVALID_DESTINATION_FORMAT',
      checkedAtUtc,
      proposalDigestSha256: null,
      replayChallengeState: 'UNBOUND_REQUIRES_ROOT_OF_TRUST_NONCE',
      detail:
        asset === 'USD'
          ? 'USD destination must use structured institutional reference format (WIRE:..., ACCT:..., or IBAN:...).'
          : 'BTC/SATS destination must be a valid Bech32 (bc1.../tb1...) or Base58 (1.../3...) Bitcoin address; arbitrary strings are rejected.',
    };
  }

  const canonicalPayload = JSON.stringify({
    destination,
    amount: `${amountMatch[1]} ${asset}`,
    memo: memo.slice(0, 280),
    walletMode: 'WATCH_ONLY_NO_SPEND_KEY',
  });
  const digest = crypto.createHash('sha256').update(canonicalPayload).digest('hex');

  return {
    validStructure: true,
    broadcastAuthorized: false,
    spendKeysHeld: 0,
    httpStatus: 200,
    reasonCode: 'NON_BROADCAST_PROPOSAL_VALIDATED_UNBOUND',
    checkedAtUtc,
    proposalDigestSha256: digest,
    replayChallengeState: 'UNBOUND_REQUIRES_ROOT_OF_TRUST_NONCE',
    detail: `Non-broadcast proposal schema validated (SHA-256 ${digest.slice(0, 16)}...). Server holds 0 spend keys; replay nonce, fee cap, expiry, and signing belong exclusively to Creator hardware Root of Trust.`,
  };
}

// === ATOMIC CORRUPTION-DETECTING PERSISTENCE (ARTICLE IV §5) ===

export class StorageCorruptionError extends Error {
  readonly code = 'STORAGE_CORRUPTION_DETECTED';
  readonly quarantinePath: string;
  readonly corruptedSha256: string;
  readonly recoveryObligation: string;

  constructor(quarantinePath: string, corruptedSha256: string, causeMessage: string) {
    super(`Persistent store corruption detected (${causeMessage}). Forensic copy quarantined at ${quarantinePath}.`);
    this.quarantinePath = quarantinePath;
    this.corruptedSha256 = corruptedSha256;
    this.recoveryObligation = `Inspect quarantined file (${path.basename(quarantinePath)}, SHA-256 ${corruptedSha256}) and restore from verified Continuum checkpoint before resuming local staging.`;
  }
}

export function atomicWriteJsonFile(filePath: string, payload: unknown): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const serialized = JSON.stringify(payload, null, 2);
  const tmpPath = `${filePath}.tmp.${process.pid}.${crypto.randomBytes(6).toString('hex')}`;
  const fd = fs.openSync(tmpPath, 'w', 0o600);
  try {
    fs.writeSync(fd, serialized, 0, 'utf8');
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tmpPath, filePath);
}

export function readJsonFileOrDetectCorruption<T>(filePath: string, defaultValue: T): T {
  if (!fs.existsSync(filePath)) {
    return structuredClone(defaultValue);
  }
  const raw = fs.readFileSync(filePath, 'utf8');
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Root JSON value is not an object');
    }
    return parsed as T;
  } catch (err) {
    const sha256 = crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const quarantinePath = `${filePath}.corrupt.${stamp}.bak`;
    fs.copyFileSync(filePath, quarantinePath);
    throw new StorageCorruptionError(
      quarantinePath,
      sha256,
      err instanceof Error ? err.message : 'invalid JSON'
    );
  }
}

// === TENANT-SCOPED NON-AUTHORITATIVE LOCAL DRAFT STAGING STORE ===

export interface StagedDraftAssignment {
  id: string;
  tenantId: string;
  createdBySub: string;
  title: string;
  owningMission: string;
  assignedEmployeeId: string;
  assignedEmployeeName: string;
  departmentId: string;
  departmentName: string;
  supervisor: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'backlog';
  createdAtUtc: string;
  authorityMode: 'NON_AUTHORITATIVE_LOCAL_STAGING';
  continuumForwardStatus: 'NOT_CONFIGURED_LOCAL_ONLY' | 'FORWARD_FAILED_LOCAL_STAGED';
}

export interface StagedCommsMessage {
  id: string;
  tenantId: string;
  createdBySub: string;
  channelId: string;
  sender: string;
  timestampUtc: string;
  body: string;
  deliveryState: 'DRAFT' | 'SUBMISSION_BLOCKED' | 'ACCEPTED' | 'DELIVERED' | 'FAILED';
  deliveryDetail: string;
}

export interface StagedBroadcastRecord {
  id: string;
  tenantId: string;
  createdBySub: string;
  timeUtc: string;
  title: string;
  audience: string;
  body: string;
  deliveryState: 'DRAFT' | 'SUBMISSION_BLOCKED';
}

export interface StagingStoreData {
  schemaVersion: 'leeway.local-staging.v2';
  assignments: StagedDraftAssignment[];
  messages: Record<string, StagedCommsMessage[]>;
  broadcasts: StagedBroadcastRecord[];
}

const DEFAULT_STAGING_DATA: StagingStoreData = {
  schemaVersion: 'leeway.local-staging.v2',
  assignments: [],
  messages: {},
  broadcasts: [],
};

export function getStagingFilePath(baseDir = process.cwd()): string {
  const stagingRoot = path.resolve(baseDir, '.leeway-local-staging');
  const filePath = path.resolve(stagingRoot, 'staging-state.json');
  if (!filePath.startsWith(stagingRoot + path.sep)) {
    throw new Error('Staging path confinement violation');
  }
  return filePath;
}

export function readStagingStore(baseDir = process.cwd()): StagingStoreData {
  const filePath = getStagingFilePath(baseDir);
  const parsed = readJsonFileOrDetectCorruption<Partial<StagingStoreData>>(
    filePath,
    DEFAULT_STAGING_DATA
  );
  return {
    schemaVersion: 'leeway.local-staging.v2',
    assignments: Array.isArray(parsed.assignments) ? parsed.assignments : [],
    messages:
      parsed.messages && typeof parsed.messages === 'object' && !Array.isArray(parsed.messages)
        ? parsed.messages
        : {},
    broadcasts: Array.isArray(parsed.broadcasts) ? parsed.broadcasts : [],
  };
}

export function writeStagingStore(data: StagingStoreData, baseDir = process.cwd()): void {
  const filePath = getStagingFilePath(baseDir);
  atomicWriteJsonFile(filePath, data);
}
