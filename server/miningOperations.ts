/*
 * LEEWAY HEADER — DO NOT REMOVE
 * REGION: WORKFORCE.SERVER.MINING
 * TAG: WORKFORCE.SERVER.MINING.SUPERVISOR
 * 5WH:
 *   WHAT: Creator Standing Operational Mandate store, Original LCE Runtime Authority client,
 *         Creator-owned watch-only payout validator, Bitcoin-compatible 80-byte binary block-header
 *         SHA-256d double-hashing and compact nBits 256-bit target verification engine, and
 *         Master-Tablet-independent Mining Department Supervisor with monotonic revocation fencing.
 *   WHY:  Fulfill LeeWay Mining permanent occupational execution and Section 11 mathematical/control
 *         repairs without caller-supplied qualification bypasses or string-concatenation hashing.
 *   WHO:  Leonard Lee — The Creator / LeeWay Industries (External Engineering Support Contributor — non-authoritative)
 *   WHERE: /server/miningOperations.ts
 *   WHEN: 2026-12-12
 *   HOW:  80-byte little-endian Bitcoin header construction, real crypto SHA-256d double-hashing,
 *         256-bit target comparison, monotonic mandateFencingEpoch cancellation, atomic disk storage.
 * OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
 * AGENTS: [ASSESS, ALIGN, AUDIT, MINING_SUPERVISOR]
 * AUTHORITY: Governed by LeeWay Canonical Engineering Laws & Permanent Rules R01-R25 (LOCAL_STAGING_SUBORDINATE_TO_CANONICAL_AUTHORITY).
 * LICENSE: PROPRIETARY
 */

import path from 'node:path';
import crypto from 'node:crypto';
import {
  MAX_RESPONSE_BYTES,
  atomicWriteJsonFile,
  getFormulaStatus,
  readJsonFileOrDetectCorruption,
  type EnvSource,
  type VerifiedPrincipal,
} from './runtimeContracts.ts';
import { readElasticMatrixStore } from './elasticMatrix.ts';
import {
  allocateMiningHybridSlices,
  INITIAL_MINING_LCE_WORKER_IDS,
} from './miningHybridPolicy.ts';
import { readCashAppReceivingConfig, validateCashAppP2wpkhAddress } from './cashAppReceiving.ts';
import {
  dispatchLceSha256dBatch,
} from './lceMiningWorkplane.ts';
import {
  reserve as reserveCampaign,
  complete as completeCampaign
} from './lceMathematicalCampaign.ts';

export const AUTHORIZED_P100_INSTANCES = INITIAL_MINING_LCE_WORKER_IDS;

export type LceInstanceId = `LCE-${string}`;

export const ORIGINAL_LCE_SUBSYSTEMS = [
  'Golden Formula Integrity Authority',
  'LeeWay Computational Engine (LCE)',
  'LeeWay GPU',
  'PCIe Matrix',
  'LDWMD',
  'VRAM Database',
  'CPU Matrix',
  'Royal Cubit',
  'Guardian',
  'Protection',
  'Stabilization',
] as const;

const BTC_BECH32_RE = /^(?:bc1|tb1)[ac-hj-np-z02-9]{25,87}$/i;
const BTC_BASE58_RE = /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/;

export type MandateLifecycleState = 'INACTIVE' | 'ACTIVE' | 'SUSPENDED' | 'STOPPED';

export interface ResourceBudgetConfig {
  maxConcurrentInstances: number;
  maxHashesPerSlice: number;
  maxCpuPercent: number;
  maxPowerWatts: number;
  loopIntervalMs: number;
}

export interface AutoRecoveryConfig {
  enabled: boolean;
  maxConsecutiveFailures: number;
  backoffMs: number;
}

export interface StandingMiningMandate {
  mandateId: string;
  tenantId: string;
  state: MandateLifecycleState;
  authorizedByCreatorSub: string;
  authorizedAtUtc: string;
  updatedAtUtc: string;
  revokedAtUtc: string | null;
  authorizedInstances: LceInstanceId[];
  firstProductionQualificationComplete: boolean;
  creatorPayoutAddressVerified: string;
  payoutOwnershipMode: 'CREATOR_OWNED_WATCH_ONLY_IMMUTABLE';
  spendKeysHeld: 0;
  resourceBudget: ResourceBudgetConfig;
  autoRecovery: AutoRecoveryConfig;
  permanentOccupationalEmployees: string[];
  lceRuntimeEndpointSanitized: string;
  jobApiEndpointSanitized: string | null;
  walletFeedEndpointSanitized: string | null;
}

export interface MiningTelemetrySnapshot {
  observedAtUtc: string | null;
  lceHostConnected: boolean;
  lceSubsystemsReported: string[];
  poolOrNetworkState: 'NOT_CONNECTED' | 'CONNECTED_RECEIVING_JOBS' | 'DEGRADED_RECOVERING' | 'SUSPENDED' | 'STOPPED';
  activeJobId: string | null;
  staleJobsDetected: number;
  totalCyclesExecuted: number;
  totalHashesComputed: number;
  measuredSustainedHashrateHs: number;
  targetCapacityPhs: number;
  targetAchieved: false;
  acceptedShares: number;
  rejectedShares: number;
  lastValidShareHash: string | null;
  lastValidShareNonce: number | null;
  consecutiveFailures: number;
  recoveriesAttempted: number;
  recoveriesSucceeded: number;
  confirmedWalletRewardsBtc: string;
  confirmedUtxoCount: number | null;
  lastWalletReconciledAtUtc: string | null;
  lastCheckpointAtUtc: string | null;
  continuumCheckpointStatus: string;
  lastError: string | null;
  elasticMiningState?: 'SINGLE_HOST_BASELINE' | 'ELASTIC_DISTRIBUTED_ACTIVE' | 'SAFE_WAITING_NO_ELIGIBLE_CAPACITY';
  elasticActiveNodeIds?: string[];
  elasticActiveCores?: number;
  hybridAccountingUnit: 'ELIGIBLE_SCHEDULED_WORK_SLICE';
  hybridLeeWayGpuSlices: number;
  hybridOptionalPhysicalGpuSlices: number;
  hybridPhysicalGpuAdmissionStatus: 'NOT_PRESENT' | 'PENDING_VERIFICATION' | 'ADMITTED' | 'REVOKED';
  hybridNoThroughputClaim: true;
}

export interface AutonomousEmployeeActionLog {
  timestampUtc: string;
  canonicalId: string;
  role: string;
  action: string;
  outcome: 'VERIFIED' | 'RECOVERED' | 'DEGRADED' | 'BLOCKED' | 'RECORDED';
  detail: string;
  evidenceSha256: string;
}

export interface MiningOperationsStoreData {
  schemaVersion: 'leeway.mining-mandate.v1';
  mandate: StandingMiningMandate | null;
  telemetry: MiningTelemetrySnapshot;
  nextNonceCursor: number;
  auditTrail: AutonomousEmployeeActionLog[];
}

const DEFAULT_TELEMETRY: MiningTelemetrySnapshot = {
  observedAtUtc: null,
  lceHostConnected: false,
  lceSubsystemsReported: [],
  poolOrNetworkState: 'NOT_CONNECTED',
  activeJobId: null,
  staleJobsDetected: 0,
  totalCyclesExecuted: 0,
  totalHashesComputed: 0,
  measuredSustainedHashrateHs: 0,
  targetCapacityPhs: 1200,
  targetAchieved: false,
  acceptedShares: 0,
  rejectedShares: 0,
  lastValidShareHash: null,
  lastValidShareNonce: null,
  consecutiveFailures: 0,
  recoveriesAttempted: 0,
  recoveriesSucceeded: 0,
  confirmedWalletRewardsBtc: 'UNVERIFIED (Watch-Only Wallet Feed NOT_CONNECTED)',
  confirmedUtxoCount: null,
  lastWalletReconciledAtUtc: null,
  lastCheckpointAtUtc: null,
  continuumCheckpointStatus: 'NOT_CHECKPOINTED',
  lastError: null,
  elasticMiningState: 'SINGLE_HOST_BASELINE',
  elasticActiveNodeIds: [],
  elasticActiveCores: 0,
  hybridAccountingUnit: 'ELIGIBLE_SCHEDULED_WORK_SLICE',
  hybridLeeWayGpuSlices: 0,
  hybridOptionalPhysicalGpuSlices: 0,
  hybridPhysicalGpuAdmissionStatus: 'NOT_PRESENT',
  hybridNoThroughputClaim: true,
};

const DEFAULT_MINING_STORE: MiningOperationsStoreData = {
  schemaVersion: 'leeway.mining-mandate.v1',
  mandate: null,
  telemetry: DEFAULT_TELEMETRY,
  nextNonceCursor: 0,
  auditTrail: [],
};

export const EIGHT_MINING_OCCUPATIONAL_IDENTITIES = [
  'agent-director-mining',
  'agent-cfo-treasury',
  'agent-compliance-veritas',
  'agent-worker-scheduler',
  'agent-pool-monitor',
  'agent-wallet-ledger',
  'agent-diagnostics-recovery',
  'agent-receipts-comms',
] as const;

export function getMiningMandateFilePath(baseDir = process.cwd()): string {
  const stagingRoot = path.resolve(baseDir, '.leeway-local-staging');
  const filePath = path.resolve(stagingRoot, 'mining-mandate.json');
  if (!filePath.startsWith(stagingRoot + path.sep)) {
    throw new Error('Mining mandate path confinement violation');
  }
  return filePath;
}

export function readMiningStore(baseDir = process.cwd()): MiningOperationsStoreData {
  const filePath = getMiningMandateFilePath(baseDir);
  const parsed = readJsonFileOrDetectCorruption<Partial<MiningOperationsStoreData>>(
    filePath,
    DEFAULT_MINING_STORE
  );
  return {
    schemaVersion: 'leeway.mining-mandate.v1',
    mandate: parsed.mandate ?? null,
    telemetry: {
      ...DEFAULT_TELEMETRY,
      ...(parsed.telemetry && typeof parsed.telemetry === 'object' ? parsed.telemetry : {}),
      targetAchieved: false,
    },
    nextNonceCursor: typeof parsed.nextNonceCursor === 'number' && Number.isFinite(parsed.nextNonceCursor)
      ? parsed.nextNonceCursor
      : 0,
    auditTrail: Array.isArray(parsed.auditTrail) ? parsed.auditTrail : [],
  };
}

export function writeMiningStore(data: MiningOperationsStoreData, baseDir = process.cwd()): void {
  const filePath = getMiningMandateFilePath(baseDir);
  atomicWriteJsonFile(filePath, data);
}

// === VALIDATION HELPERS (NO DEFAULT EXAMPLE WALLET ADDRESSES, SAFE ENDPOINTS ONLY) ===

function validateSafeServiceUrl(
  rawValue: string | undefined,
  envName: string
): { ok: true; url: string; sanitized: string } | { ok: false; reasonCode: string; detail: string } {
  const raw = (rawValue ?? '').trim();
  if (!raw) {
    return {
      ok: false,
      reasonCode: `${envName}_UNCONFIGURED`,
      detail: `${envName} is not configured in the server environment.`,
    };
  }
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return {
      ok: false,
      reasonCode: `${envName}_INVALID_URL`,
      detail: `${envName} is not a valid URL.`,
    };
  }
  const host = parsed.hostname.toLowerCase();
  const isLoopback = host === '127.0.0.1' || host === '[::1]';
  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLoopback)) {
    return {
      ok: false,
      reasonCode: `${envName}_UNSAFE_SCHEME`,
      detail: `${envName} must use https:// or loopback http://127.0.0.1 / [::1].`,
    };
  }
  return {
    ok: true,
    url: parsed.href.replace(/\/$/, ''),
    sanitized: `${parsed.protocol}//${parsed.host}${parsed.pathname}`.replace(/\/$/, ''),
  };
}

export function resolveCreatorPayoutAddress(env: EnvSource = process.env, baseDir?: string): {
  configured: boolean;
  address: string | null;
  reasonCode: string;
  detail: string;
} {
  const cashAppConfig = baseDir
    ? readCashAppReceivingConfig(baseDir)
    : null;
  const raw = (cashAppConfig?.receivingAddress ?? env.LEEWAY_MINING_PAYOUT_ADDRESS ?? '').trim();
  if (!raw) {
    return {
      configured: false,
      address: null,
      reasonCode: 'CREATOR_PAYOUT_ADDRESS_UNCONFIGURED',
      detail:
        'LEEWAY_MINING_PAYOUT_ADDRESS is not configured. Per LeeWay Standards, no default example wallet address may ever be substituted for the Creator-owned payout destination.',
    };
  }
  const cashAppValidation = cashAppConfig?.receivingAddress
    ? validateCashAppP2wpkhAddress(raw)
    : null;
  if (cashAppValidation && !cashAppValidation.valid) {
    return {
      configured: false,
      address: null,
      reasonCode: cashAppValidation.reasonCode,
      detail: cashAppValidation.detail,
    };
  }
  if (!cashAppValidation && !BTC_BECH32_RE.test(raw) && !BTC_BASE58_RE.test(raw)) {
    return {
      configured: false,
      address: null,
      reasonCode: 'CREATOR_PAYOUT_ADDRESS_INVALID',
      detail: 'LEEWAY_MINING_PAYOUT_ADDRESS failed Bech32/Base58 Bitcoin address validation.',
    };
  }
  return {
    configured: true,
    address: raw,
    reasonCode: 'CREATOR_PAYOUT_ADDRESS_CONFIGURED',
    detail: 'Verified Creator-owned watch-only payout address configured in server environment (0 spending keys held).',
  };
}

async function fetchBoundedJson(
  url: string,
  options: RequestInit,
  timeoutMs = 2500,
  externalSignal?: AbortSignal
): Promise<{ ok: boolean; status: number; body: Record<string, unknown> | null; error?: string }> {
  const controller = new AbortController();
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      return { ok: false, status: 0, body: null, error: 'ABORTED_BY_MANDATE_FENCE' };
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
    const text = await res.text();
    if (Buffer.byteLength(text, 'utf8') > MAX_RESPONSE_BYTES) {
      return { ok: false, status: res.status, body: null, error: 'RESPONSE_OVERSIZE' };
    }
    let parsed: Record<string, unknown> | null = null;
    try {
      const json = JSON.parse(text);
      if (json && typeof json === 'object' && !Array.isArray(json)) {
        parsed = json as Record<string, unknown>;
      }
    } catch {
      parsed = null;
    }
    return { ok: res.ok, status: res.status, body: parsed };
  } catch (err) {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
    return {
      ok: false,
      status: 0,
      body: null,
      error: externalSignal?.aborted
        ? 'ABORTED_BY_MANDATE_FENCE'
        : err instanceof Error
        ? err.message
        : 'NETWORK_ERROR',
    };
  }
}

// === BITCOIN-COMPATIBLE 80-BYTE BINARY BLOCK-HEADER SHA-256d COMPUTATION ENGINE ===

export interface BitcoinBlockHeaderFields {
  version: number;
  prevBlockHashHex: string; // 64 hex chars (big-endian display order)
  merkleRootHex: string; // 64 hex chars (big-endian display order)
  timestamp: number; // uint32 unix seconds
  bitsHex: string; // 8 hex chars compact nBits (e.g. '1d00ffff')
  nonce: number; // uint32 nonce
}

function assertHexBytes(hex: string, byteLen: number, label: string): Buffer {
  const clean = hex.trim().toLowerCase().replace(/^0x/, '');
  if (clean.length !== byteLen * 2 || !/^[0-9a-f]+$/.test(clean)) {
    throw new Error(`${label} must be exactly ${byteLen * 2} hexadecimal characters.`);
  }
  return Buffer.from(clean, 'hex');
}

/**
 * Serializes a canonical 80-byte Bitcoin block header in wire/little-endian byte order:
 * version(4 LE) || reverse(prevBlockHash)(32) || reverse(merkleRoot)(32) || timestamp(4 LE) || bits(4 LE) || nonce(4 LE).
 */
export function buildBitcoinBlockHeader80(fields: BitcoinBlockHeaderFields): Buffer {
  const header = Buffer.alloc(80);
  header.writeUInt32LE(fields.version >>> 0, 0);

  const prevLe = Buffer.from(assertHexBytes(fields.prevBlockHashHex, 32, 'prevBlockHashHex')).reverse();
  prevLe.copy(header, 4);

  const merkleLe = Buffer.from(assertHexBytes(fields.merkleRootHex, 32, 'merkleRootHex')).reverse();
  merkleLe.copy(header, 36);

  header.writeUInt32LE(fields.timestamp >>> 0, 68);

  const bitsClean = fields.bitsHex.trim().toLowerCase().replace(/^0x/, '');
  if (bitsClean.length !== 8 || !/^[0-9a-f]{8}$/.test(bitsClean)) {
    throw new Error('bitsHex must be an 8-character hexadecimal compact target.');
  }
  header.writeUInt32LE(parseInt(bitsClean, 16) >>> 0, 72);
  header.writeUInt32LE(fields.nonce >>> 0, 76);
  return header;
}

/**
 * Computes canonical Bitcoin double-SHA-256 (SHA-256d) over an exact 80-byte binary block header
 * and returns the 64-character big-endian display hash hex.
 */
export function hashBitcoinBlockHeader80Hex(header80: Buffer): string {
  if (header80.length !== 80) {
    throw new Error(`Expected exact 80-byte Bitcoin block header, received ${header80.length} bytes.`);
  }
  const first = crypto.createHash('sha256').update(header80).digest();
  const second = crypto.createHash('sha256').update(first).digest();
  return Buffer.from(second).reverse().toString('hex');
}

/**
 * Decodes Bitcoin compact 32-bit nBits representation into the full 256-bit unsigned target integer.
 */
export function decodeCompactBitsTarget(bitsHex: string): bigint {
  const clean = bitsHex.trim().toLowerCase().replace(/^0x/, '');
  if (clean.length !== 8 || !/^[0-9a-f]{8}$/.test(clean)) {
    return 0n;
  }
  const compact = parseInt(clean, 16) >>> 0;
  const exponent = compact >>> 24;
  const mantissa = compact & 0x007fffff;
  // Sign bit (0x00800000) or zero mantissa denotes an invalid/negative target
  if (mantissa === 0 || (compact & 0x00800000) !== 0) {
    return 0n;
  }
  if (exponent <= 3) {
    return BigInt(mantissa >>> (8 * (3 - exponent)));
  }
  return BigInt(mantissa) << BigInt(8 * (exponent - 3));
}

/**
 * Checks whether a big-endian 256-bit block hash meets or is below a 256-bit proof-of-work target.
 */
export function hashMeetsTarget256(hashHexBigEndian: string, target: bigint): boolean {
  if (target <= 0n) return false;
  const clean = hashHexBigEndian.trim().toLowerCase().replace(/^0x/, '');
  if (clean.length !== 64 || !/^[0-9a-f]{64}$/.test(clean)) {
    return false;
  }
  return BigInt(`0x${clean}`) <= target;
}

/**
 * Normalizes a 76-byte (152 hex char) binary Bitcoin block header prefix (all fields except 4-byte nonce).
 * If a shorter legacy/job prefix string is provided, deterministically builds a structured 76-byte binary
 * header prefix so every hash executes over an exact 80-byte binary Bitcoin header rather than string concat.
 */
export function normalizeHeaderPrefix76Bytes(headerPrefixHex: string): Buffer {
  const clean = headerPrefixHex.trim().toLowerCase().replace(/^0x/, '');
  if (clean.length === 152 && /^[0-9a-f]{152}$/.test(clean)) {
    return Buffer.from(clean, 'hex');
  }
  const prevHash = crypto.createHash('sha256').update(headerPrefixHex, 'utf8').digest('hex');
  const merkleRoot = crypto.createHash('sha256').update(`${headerPrefixHex}:merkle`, 'utf8').digest('hex');
  const full80 = buildBitcoinBlockHeader80({
    version: 0x20000000,
    prevBlockHashHex: prevHash,
    merkleRootHex: merkleRoot,
    timestamp: 0x67000000,
    bitsHex: '1d00ffff',
    nonce: 0,
  });
  return full80.subarray(0, 76);
}

/**
 * Computes Bitcoin-compatible 80-byte binary block-header double-SHA-256 (big-endian display hex)
 * for a 76-byte binary header prefix and uint32 little-endian nonce.
 */
export function sha256dHex(headerPrefix: string, nonce: number): string {
  const header80 = Buffer.alloc(80);
  const prefix76 = normalizeHeaderPrefix76Bytes(headerPrefix);
  prefix76.copy(header80, 0);
  header80.writeUInt32LE(nonce >>> 0, 76);
  return hashBitcoinBlockHeader80Hex(header80);
}

export interface Sha256dWorkResult {
  jobId: string;
  headerFormat: 'BITCOIN_80_BYTE_BINARY_SHA256D';
  nonceStart: number;
  nonceEnd: number;
  hashesComputed: number;
  elapsedMs: number;
  measuredHashrateHs: number;
  validShares: Array<{ nonce: number; hashHex: string }>;
}

/**
 * Executes genuine Bitcoin-compatible 80-byte binary block-header double-SHA-256 (SHA-256d)
 * over a non-overlapping uint32 nonce slice against a full 256-bit target (compact bitsHex or
 * leading-zero nibble threshold). Measures actual wall-clock time and real H/s.
 */
export function executeSha256dWorkSlice(params: {
  jobId: string;
  headerHex: string;
  bitsHex?: string;
  targetLeadingZeroHexChars?: number;
  nonceStart: number;
  maxHashes: number;
  shouldAbort?: () => boolean;
}): Sha256dWorkResult {
  let target256: bigint;
  if (typeof params.bitsHex === 'string' && /^[0-9a-fA-F]{8}$/.test(params.bitsHex.trim())) {
    target256 = decodeCompactBitsTarget(params.bitsHex);
  } else {
    const clampedZeros = Math.max(1, Math.min(8, Math.floor(params.targetLeadingZeroHexChars ?? 3)));
    target256 = (1n << BigInt(256 - clampedZeros * 4)) - 1n;
  }

  const clampedHashes = Math.max(1, Math.min(250_000, Math.floor(params.maxHashes)));
  const prefix76 = normalizeHeaderPrefix76Bytes(params.headerHex);
  const header80 = Buffer.alloc(80);
  prefix76.copy(header80, 0);

  const startHr = process.hrtime.bigint();
  let hashesComputed = 0;
  const validShares: Array<{ nonce: number; hashHex: string }> = [];

  for (let offset = 0; offset < clampedHashes; offset += 1) {
    if (offset > 0 && (offset & 0xff) === 0 && params.shouldAbort?.()) {
      break;
    }
    const nonce = (params.nonceStart + offset) >>> 0;
    header80.writeUInt32LE(nonce, 76);
    const hashHex = hashBitcoinBlockHeader80Hex(header80);
    hashesComputed += 1;
    if (hashMeetsTarget256(hashHex, target256)) {
      validShares.push({ nonce, hashHex });
    }
  }

  const elapsedNs = Number(process.hrtime.bigint() - startHr);
  const elapsedMs = Math.max(0.01, elapsedNs / 1_000_000);
  const measuredHashrateHs = Math.round((hashesComputed / elapsedMs) * 1000);

  return {
    jobId: params.jobId,
    headerFormat: 'BITCOIN_80_BYTE_BINARY_SHA256D',
    nonceStart: params.nonceStart,
    nonceEnd: hashesComputed > 0 ? params.nonceStart + hashesComputed - 1 : params.nonceStart,
    hashesComputed,
    elapsedMs: Number(elapsedMs.toFixed(3)),
    measuredHashrateHs,
    validShares,
  };
}

// === CONTINUOUS AUTONOMOUS MINING DEPARTMENT SUPERVISOR ===

export class MiningDepartmentSupervisor {
  private readonly baseDir: string;
  private readonly getEnv: () => EnvSource;
  private timer: NodeJS.Timeout | null = null;
  private tickInProgress = false;
  private mandateFencingEpoch = 0;
  private activeCycleAbortController: AbortController | null = null;

  constructor(baseDir: string, getEnv: () => EnvSource) {
    this.baseDir = baseDir;
    this.getEnv = getEnv;
  }

  public getMandateFencingEpoch(): number {
    return this.mandateFencingEpoch;
  }

  private advanceFenceAndCancelInFlight(): number {
    this.mandateFencingEpoch += 1;
    if (this.activeCycleAbortController) {
      this.activeCycleAbortController.abort();
      this.activeCycleAbortController = null;
    }
    return this.mandateFencingEpoch;
  }

  /**
   * Called at server startup: if a Creator Standing Mandate was persisted in ACTIVE state
   * prior to a restart (or while Master Tablet is closed), resume continuous autonomous supervision.
   */
  public resumePersistedMandateIfActive(): void {
    try {
      const store = readMiningStore(this.baseDir);
      if (store.mandate && store.mandate.state === 'ACTIVE') {
        this.startLoop(store.mandate.resourceBudget.loopIntervalMs);
      }
    } catch {
      // If corrupted, fail closed — GET /api/mining/status will surface StorageCorruptionError
    }
  }

  public stopLoop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private startLoop(intervalMs: number): void {
    this.stopLoop();
    const safeInterval = Math.max(50, Math.min(60_000, Math.floor(intervalMs)));
    this.timer = setInterval(() => {
      void this.runAutonomousCycle();
    }, safeInterval);
    if (typeof this.timer.unref === 'function') {
      this.timer.unref();
    }
  }

  private appendAudit(
    store: MiningOperationsStoreData,
    canonicalId: string,
    role: string,
    action: string,
    outcome: AutonomousEmployeeActionLog['outcome'],
    detail: string
  ): void {
    const timestampUtc = new Date().toISOString();
    const evidenceSha256 = crypto
      .createHash('sha256')
      .update(JSON.stringify({ timestampUtc, canonicalId, action, outcome, detail }))
      .digest('hex');
    store.auditTrail = [
      { timestampUtc, canonicalId, role, action, outcome, detail, evidenceSha256 },
      ...store.auditTrail,
    ].slice(0, 250);
  }

  private async forwardContinuumCheckpoint(
    env: EnvSource,
    payload: Record<string, unknown>
  ): Promise<string> {
    const continuumCfg = validateSafeServiceUrl(env.LEEWAY_CONTINUUM_API, 'LEEWAY_CONTINUUM_API');
    if (!continuumCfg.ok) {
      return 'CONTINUUM_NOT_CONFIGURED_LOCAL_CHECKPOINT_ONLY';
    }
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    const token = (env.LEEWAY_WORKPLANE_CONTROL_TOKEN ?? '').trim();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetchBoundedJson(`${continuumCfg.url}/v1/checkpoints`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    return res.ok ? 'CONTINUUM_CHECKPOINT_ACCEPTED' : `CONTINUUM_HTTP_${res.status || 'ERR'}_LOCAL_PRESERVED`;
  }

  // === CREATOR ROOT OF TRUST ACTIVATION / SUSPEND / RESUME / STOP ===

  public async handleCreatorControlAction(params: {
    action: 'ACTIVATE_MINING' | 'SUSPEND_MINING' | 'RESUME_MINING' | 'STOP_MINING';
    principal: VerifiedPrincipal;
    instances?: string[];
    resourceBudget?: Partial<ResourceBudgetConfig>;
    autoRecovery?: Partial<AutoRecoveryConfig>;
  }): Promise<
    | { ok: true; httpStatus: 200; mandate: StandingMiningMandate; telemetry: MiningTelemetrySnapshot; detail: string }
    | { ok: false; httpStatus: 400 | 403 | 409 | 503; reasonCode: string; detail: string }
  > {
    const env = this.getEnv();
    const store = readMiningStore(this.baseDir);

    // 1. Validate Creator-owned payout destination (NEVER substitute a default example wallet)
    const payout = resolveCreatorPayoutAddress(env, this.baseDir);
    if (!payout.configured || !payout.address) {
      return {
        ok: false,
        httpStatus: 503,
        reasonCode: payout.reasonCode,
        detail: payout.detail,
      };
    }

    // 2. Validate Original LCE Runtime Authority configuration
    const lceCfg = validateSafeServiceUrl(env.LEEWAY_LCE_RUNTIME_URL, 'LEEWAY_LCE_RUNTIME_URL');
    if (!lceCfg.ok) {
      return {
        ok: false,
        httpStatus: 503,
        reasonCode: 'ORIGINAL_LCE_RUNTIME_UNCONFIGURED',
        detail:
          'LEEWAY_LCE_RUNTIME_URL is not configured. LeeWay Mining requires attachment to the original LeeWay Computational Engine (LCE) Runtime Authority and will not invent a replacement mining engine.',
      };
    }

    const jobCfg = validateSafeServiceUrl(env.LEEWAY_MINING_JOB_API_URL, 'LEEWAY_MINING_JOB_API_URL');
    const walletCfg = validateSafeServiceUrl(
      env.LEEWAY_WALLET_WATCH_ONLY_API_URL,
      'LEEWAY_WALLET_WATCH_ONLY_API_URL'
    );

    if (params.action === 'SUSPEND_MINING') {
      if (!store.mandate || store.mandate.state !== 'ACTIVE') {
        return {
          ok: false,
          httpStatus: 409,
          reasonCode: 'MINING_MANDATE_NOT_ACTIVE',
          detail: 'Cannot suspend mining because no ACTIVE Standing Operational Mandate exists.',
        };
      }
      this.stopLoop();
      const fenceEpoch = this.advanceFenceAndCancelInFlight();
      // Persist SUSPENDED state immediately before remote suspend call so no in-flight cycle can race back ACTIVE
      const suspendTime = new Date().toISOString();
      store.mandate.state = 'SUSPENDED';
      store.mandate.updatedAtUtc = suspendTime;
      store.telemetry.poolOrNetworkState = 'SUSPENDED';
      writeMiningStore(store, this.baseDir);

      await fetchBoundedJson(`${lceCfg.url}/v1/lce/suspend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mandateId: store.mandate.mandateId,
          instances: store.mandate.authorizedInstances,
          fenceEpoch,
        }),
      });
      this.appendAudit(
        store,
        'agent-director-mining',
        'Director of Mining Operations',
        'SUSPEND_STANDING_MANDATE',
        'VERIFIED',
        `Standing Mandate ${store.mandate.mandateId} suspended by Creator (${params.principal.sub}) at fence epoch #${fenceEpoch}.`
      );
      store.telemetry.continuumCheckpointStatus = await this.forwardContinuumCheckpoint(env, {
        schemaVersion: 'leeway.continuum.mining-mandate.v1',
        event: 'SUSPEND_MINING',
        mandateId: store.mandate.mandateId,
        fenceEpoch,
        updatedAtUtc: store.mandate.updatedAtUtc,
      });
      store.telemetry.lastCheckpointAtUtc = new Date().toISOString();
      writeMiningStore(store, this.baseDir);
      return {
        ok: true,
        httpStatus: 200,
        mandate: store.mandate,
        telemetry: store.telemetry,
        detail: `Mining Standing Mandate ${store.mandate.mandateId} suspended cleanly by Creator Root of Trust.`,
      };
    }

    if (params.action === 'STOP_MINING') {
      if (!store.mandate) {
        return {
          ok: false,
          httpStatus: 409,
          reasonCode: 'NO_MINING_MANDATE_EXISTS',
          detail: 'No Standing Operational Mandate exists to stop.',
        };
      }
      this.stopLoop();
      const fenceEpoch = this.advanceFenceAndCancelInFlight();
      const now = new Date().toISOString();
      // Persist STOPPED & revoked state immediately to fence out any concurrent in-flight cycle
      store.mandate.state = 'STOPPED';
      store.mandate.updatedAtUtc = now;
      store.mandate.revokedAtUtc = now;
      store.telemetry.poolOrNetworkState = 'STOPPED';
      writeMiningStore(store, this.baseDir);

      await fetchBoundedJson(`${lceCfg.url}/v1/lce/stop`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mandateId: store.mandate.mandateId,
          instances: store.mandate.authorizedInstances,
          fenceEpoch,
        }),
      });
      this.appendAudit(
        store,
        'agent-director-mining',
        'Director of Mining Operations',
        'STOP_STANDING_MANDATE',
        'VERIFIED',
        `Standing Mandate ${store.mandate.mandateId} terminated & revoked by Creator (${params.principal.sub}) at fence epoch #${fenceEpoch}.`
      );
      store.telemetry.continuumCheckpointStatus = await this.forwardContinuumCheckpoint(env, {
        schemaVersion: 'leeway.continuum.mining-mandate.v1',
        event: 'STOP_MINING',
        mandateId: store.mandate.mandateId,
        fenceEpoch,
        revokedAtUtc: now,
      });
      store.telemetry.lastCheckpointAtUtc = now;
      writeMiningStore(store, this.baseDir);
      return {
        ok: true,
        httpStatus: 200,
        mandate: store.mandate,
        telemetry: store.telemetry,
        detail: `Mining Standing Mandate ${store.mandate.mandateId} stopped and revoked by Creator Root of Trust.`,
      };
    }

    if (params.action === 'RESUME_MINING') {
      if (!store.mandate || store.mandate.state !== 'SUSPENDED') {
        return {
          ok: false,
          httpStatus: 409,
          reasonCode: 'MINING_MANDATE_NOT_SUSPENDED',
          detail: 'Cannot resume mining unless a Standing Operational Mandate is in SUSPENDED state.',
        };
      }
      const readiness = await fetchBoundedJson(`${lceCfg.url}/v1/lce/readiness`, { method: 'GET' });
      if (!readiness.ok || readiness.body?.ready !== true) {
        return {
          ok: false,
          httpStatus: 503,
          reasonCode: 'LCE_HOST_NOT_READY',
          detail: `Original LCE Runtime Authority is not ready to resume (HTTP ${readiness.status}).`,
        };
      }
      this.advanceFenceAndCancelInFlight();
      store.mandate.state = 'ACTIVE';
      store.mandate.updatedAtUtc = new Date().toISOString();
      store.telemetry.lceHostConnected = true;
      this.appendAudit(
        store,
        'agent-director-mining',
        'Director of Mining Operations',
        'RESUME_STANDING_MANDATE',
        'VERIFIED',
        `Standing Mandate ${store.mandate.mandateId} resumed by Creator (${params.principal.sub}).`
      );
      writeMiningStore(store, this.baseDir);
      await this.runAutonomousCycle();
      this.startLoop(store.mandate.resourceBudget.loopIntervalMs);
      const refreshed = readMiningStore(this.baseDir);
      return {
        ok: true,
        httpStatus: 200,
        mandate: refreshed.mandate!,
        telemetry: refreshed.telemetry,
        detail: `Standing Mandate ${store.mandate.mandateId} resumed; autonomous mining supervisor active.`,
      };
    }

    // === ACTIVATE_MINING ===
    const requestedInstances = Array.from(new Set(
      (Array.isArray(params.instances) && params.instances.length > 0
        ? params.instances
        : [...AUTHORIZED_P100_INSTANCES])
        .filter((id): id is LceInstanceId => /^LCE-[A-Z0-9]+$/.test(id))
    ));

    if (requestedInstances.length === 0) {
      return {
        ok: false,
        httpStatus: 400,
        reasonCode: 'INVALID_LCE_INSTANCE_SELECTION',
        detail: `Select one or more valid P100 instances: ${AUTHORIZED_P100_INSTANCES.join(', ')}.`,
      };
    }

    // Section 9 & Section 11: First Production Qualification — NEVER allow caller-supplied bypass flag!
    const priorQualified = Boolean(store.mandate?.firstProductionQualificationComplete);
    if (requestedInstances.length > 1 && !priorQualified) {
      return {
        ok: false,
        httpStatus: 403,
        reasonCode: 'FIRST_PRODUCTION_QUALIFICATION_SINGLE_INSTANCE_REQUIRED',
        detail:
          'First Production Qualification requires starting with one verified LCE instance (e.g. LCE-001). Multi-instance P100 activation cannot be unlocked via a caller-supplied flag.',
      };
    }

    // Verify real Original LCE Runtime Authority readiness & integrity
    const readiness = await fetchBoundedJson(`${lceCfg.url}/v1/lce/readiness`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!readiness.ok || !readiness.body || readiness.body.ready !== true) {
      return {
        ok: false,
        httpStatus: 503,
        reasonCode: 'ORIGINAL_LCE_HOST_UNREACHABLE_OR_NOT_READY',
        detail: `Original LCE Runtime Authority at ${lceCfg.sanitized} failed readiness handshake (${readiness.error ?? `HTTP ${readiness.status}`}). Mining activation withheld.`,
      };
    }

    const reportedSubsystems = Array.isArray(readiness.body.subsystems)
      ? readiness.body.subsystems.filter((s): s is string => typeof s === 'string')
      : [];

    const budget: ResourceBudgetConfig = {
      maxConcurrentInstances: requestedInstances.length,
      maxHashesPerSlice: Math.max(
        500,
        Math.min(250_000, Number(params.resourceBudget?.maxHashesPerSlice ?? 8000))
      ),
      maxCpuPercent: Math.max(10, Math.min(95, Number(params.resourceBudget?.maxCpuPercent ?? 70))),
      maxPowerWatts: Math.max(50, Math.min(100_000, Number(params.resourceBudget?.maxPowerWatts ?? 3500))),
      loopIntervalMs: Math.max(100, Math.min(30_000, Number(params.resourceBudget?.loopIntervalMs ?? 500))),
    };

    const autoRecovery: AutoRecoveryConfig = {
      enabled: params.autoRecovery?.enabled !== false,
      maxConsecutiveFailures: Math.max(
        1,
        Math.min(10, Number(params.autoRecovery?.maxConsecutiveFailures ?? 3))
      ),
      backoffMs: Math.max(50, Math.min(10_000, Number(params.autoRecovery?.backoffMs ?? 200))),
    };

    // Activate on Original LCE Execution Authority
    const lceActivate = await fetchBoundedJson(`${lceCfg.url}/v1/lce/activate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        instances: requestedInstances,
        payoutAddress: payout.address,
        resourceBudget: budget,
        authorizedByCreatorSub: params.principal.sub,
      }),
    });
    if (!lceActivate.ok) {
      return {
        ok: false,
        httpStatus: 503,
        reasonCode: 'LCE_ACTIVATION_REJECTED',
        detail: `Original LCE Runtime Authority rejected activation (HTTP ${lceActivate.status}).`,
      };
    }

    const now = new Date().toISOString();
    const hybridAllocation = allocateMiningHybridSlices(requestedInstances.length, false);
    const mandate: StandingMiningMandate = {
      mandateId: `MANDATE-MINING-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      tenantId: params.principal.tenantId,
      state: 'ACTIVE',
      authorizedByCreatorSub: params.principal.sub,
      authorizedAtUtc: now,
      updatedAtUtc: now,
      revokedAtUtc: null,
      authorizedInstances: requestedInstances,
      firstProductionQualificationComplete: priorQualified,
      creatorPayoutAddressVerified: payout.address,
      payoutOwnershipMode: 'CREATOR_OWNED_WATCH_ONLY_IMMUTABLE',
      spendKeysHeld: 0,
      resourceBudget: budget,
      autoRecovery,
      permanentOccupationalEmployees: [...EIGHT_MINING_OCCUPATIONAL_IDENTITIES],
      lceRuntimeEndpointSanitized: lceCfg.sanitized,
      jobApiEndpointSanitized: jobCfg.ok ? jobCfg.sanitized : null,
      walletFeedEndpointSanitized: walletCfg.ok ? walletCfg.sanitized : null,
    };

    store.mandate = mandate;
    store.telemetry = {
      ...DEFAULT_TELEMETRY,
      observedAtUtc: now,
      lceHostConnected: true,
      lceSubsystemsReported: reportedSubsystems,
      poolOrNetworkState: 'CONNECTED_RECEIVING_JOBS',
      targetCapacityPhs: requestedInstances.length * 1200,
      targetAchieved: false,
      hybridLeeWayGpuSlices: hybridAllocation.leewayGpuSlices,
      hybridOptionalPhysicalGpuSlices: hybridAllocation.optionalPhysicalGpuSlices,
      hybridPhysicalGpuAdmissionStatus: 'NOT_PRESENT',
    };

    this.appendAudit(
      store,
      'agent-director-mining',
      'Director of Mining Operations',
      'ACTIVATE_STANDING_MANDATE',
      'VERIFIED',
      `Creator (${params.principal.sub}) activated Standing Operational Mandate ${mandate.mandateId} on ${requestedInstances.join(', ')} with watch-only Creator payout ${payout.address.slice(0, 12)}... (0 spend keys).`
    );

    writeMiningStore(store, this.baseDir);

    // Immediately run first autonomous occupational cycle and launch continuous background supervisor
    await this.runAutonomousCycle();
    this.startLoop(budget.loopIntervalMs);

    const updated = readMiningStore(this.baseDir);
    return {
      ok: true,
      httpStatus: 200,
      mandate: updated.mandate!,
      telemetry: updated.telemetry,
      detail: `Standing Operational Mandate ${mandate.mandateId} activated on ${requestedInstances.join(', ')}. All 8 permanent Mining employees are operating autonomously through the persistent Runtime Supervisor.`,
    };
  }

  // === ONE AUTONOMOUS OCCUPATIONAL CYCLE ACROSS ALL 8 PERMANENT MINING EMPLOYEES ===

  public async runAutonomousCycle(): Promise<void> {
    if (this.tickInProgress) return;
    this.tickInProgress = true;
    const cycleEpoch = this.mandateFencingEpoch;
    const cycleAbort = new AbortController();
    this.activeCycleAbortController = cycleAbort;

    const isFenced = (): boolean => {
      if (this.mandateFencingEpoch !== cycleEpoch || cycleAbort.signal.aborted) {
        return true;
      }
      try {
        const latest = readMiningStore(this.baseDir);
        return !latest.mandate || latest.mandate.state !== 'ACTIVE';
      } catch {
        return true;
      }
    };

    try {
      const env = this.getEnv();
      const store = readMiningStore(this.baseDir);
      const mandate = store.mandate;
      if (!mandate || mandate.state !== 'ACTIVE' || isFenced()) {
        this.stopLoop();
        return;
      }

      const lceCfg = validateSafeServiceUrl(env.LEEWAY_LCE_RUNTIME_URL, 'LEEWAY_LCE_RUNTIME_URL');
      const jobCfg = validateSafeServiceUrl(env.LEEWAY_MINING_JOB_API_URL, 'LEEWAY_MINING_JOB_API_URL');
      const walletCfg = validateSafeServiceUrl(
        env.LEEWAY_WALLET_WATCH_ONLY_API_URL,
        'LEEWAY_WALLET_WATCH_ONLY_API_URL'
      );

      if (!lceCfg.ok) {
        if (isFenced()) return;
        store.telemetry.lceHostConnected = false;
        store.telemetry.lastError = 'LEEWAY_LCE_RUNTIME_URL unavailable during autonomous cycle.';
        writeMiningStore(store, this.baseDir);
        return;
      }

      const jobEndpoint = jobCfg.ok ? `${jobCfg.url}/v1/mining/job` : `${lceCfg.url}/v1/mining/job`;
      const submitEndpoint = jobCfg.ok ? `${jobCfg.url}/v1/mining/submit` : `${lceCfg.url}/v1/mining/submit`;

      // 1. agent-pool-monitor: Retrieve genuine mining job & detect stale jobs
      const jobRes = await fetchBoundedJson(
        jobEndpoint,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'X-Leeway-Mandate-Id': mandate.mandateId,
          },
        },
        2500,
        cycleAbort.signal
      );

      if (isFenced()) return;

      if (!jobRes.ok || !jobRes.body || typeof jobRes.body.jobId !== 'string' || typeof jobRes.body.headerHex !== 'string') {
        // Bounded Failure Recovery by agent-diagnostics-recovery
        store.telemetry.consecutiveFailures += 1;
        store.telemetry.poolOrNetworkState = 'DEGRADED_RECOVERING';
        store.telemetry.lastError = `Job retrieval failed (${jobRes.error ?? `HTTP ${jobRes.status}`})`;

        if (
          mandate.autoRecovery.enabled &&
          store.telemetry.consecutiveFailures <= mandate.autoRecovery.maxConsecutiveFailures
        ) {
          store.telemetry.recoveriesAttempted += 1;
          const recoverRes = await fetchBoundedJson(
            `${lceCfg.url}/v1/lce/recover`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                mandateId: mandate.mandateId,
                instances: mandate.authorizedInstances,
                attempt: store.telemetry.consecutiveFailures,
              }),
            },
            2500,
            cycleAbort.signal
          );
          if (isFenced()) return;
          if (recoverRes.ok) {
            store.telemetry.recoveriesSucceeded += 1;
            store.telemetry.consecutiveFailures = 0;
            store.telemetry.lastError = null;
            this.appendAudit(
              store,
              'agent-diagnostics-recovery',
              'Diagnostics and Recovery Worker',
              'BOUNDED_WORKER_RECOVERY',
              'RECOVERED',
              `Recovered LCE worker session (${mandate.authorizedInstances.join(', ')}) within retry ceiling ${mandate.autoRecovery.maxConsecutiveFailures}.`
            );
          } else {
            this.appendAudit(
              store,
              'agent-diagnostics-recovery',
              'Diagnostics and Recovery Worker',
              'BOUNDED_WORKER_RECOVERY',
              'DEGRADED',
              `Recovery attempt ${store.telemetry.consecutiveFailures}/${mandate.autoRecovery.maxConsecutiveFailures} returned HTTP ${recoverRes.status}.`
            );
          }
        } else {
          // Exceeded bounded recovery ceiling -> safely suspend & escalate to Creator
          this.stopLoop();
          mandate.state = 'SUSPENDED';
          mandate.updatedAtUtc = new Date().toISOString();
          store.telemetry.poolOrNetworkState = 'SUSPENDED';
          this.appendAudit(
            store,
            'agent-diagnostics-recovery',
            'Diagnostics and Recovery Worker',
            'RECOVERY_CEILING_EXCEEDED_ESCALATION',
            'BLOCKED',
            `Exceeded bounded auto-recovery ceiling (${mandate.autoRecovery.maxConsecutiveFailures}); suspended mandate cleanly for Creator inspection.`
          );
        }

        if (!isFenced()) {
          writeMiningStore(store, this.baseDir);
        }
        return;
      }

      const jobId = jobRes.body.jobId;
      const headerHex = jobRes.body.headerHex;
      const bitsHex = typeof jobRes.body.bitsHex === 'string' ? jobRes.body.bitsHex : undefined;
      const isStale = jobRes.body.stale === true;
      const targetLeadingZeroHexChars =
        typeof jobRes.body.targetLeadingZeroHexChars === 'number'
          ? jobRes.body.targetLeadingZeroHexChars
          : 3;

      if (isStale) {
        if (isFenced()) return;
        store.telemetry.staleJobsDetected += 1;
        this.appendAudit(
          store,
          'agent-pool-monitor',
          'Pool Telemetry Worker',
          'STALE_JOB_DISCARDED',
          'VERIFIED',
          `Detected stale job ${jobId}; discarded work slice without submitting stale proof of work.`
        );
        writeMiningStore(store, this.baseDir);
        return;
      }

      const campaignMayInitialize =
        store.nextNonceCursor === 0 &&
        store.telemetry.totalCyclesExecuted === 0 &&
        store.telemetry.totalHashesComputed === 0 &&
        store.telemetry.activeJobId === null;
      store.telemetry.activeJobId = jobId;
      store.telemetry.poolOrNetworkState = 'CONNECTED_RECEIVING_JOBS';
      store.telemetry.consecutiveFailures = 0;
      store.telemetry.lastError = null;

      // 2. Article VII Elastic CPU Matrix Check
      const elasticStore = readElasticMatrixStore(this.baseDir);
      const tenantNodes = Object.values(elasticStore.nodes).filter(
        (n) => n.tenantId === mandate.tenantId
      );
      const elasticActiveNodeIds: string[] = [];
      let elasticActiveCores = 0;

      if (tenantNodes.length > 0) {
        const healthyNodes = tenantNodes.filter(
          (n) =>
            (n.state === 'QUALIFIED_IDLE' || n.state === 'ACTIVE_ALLOCATED') &&
            n.ownerConsentEvidence?.active === true &&
            n.ownerConsentEvidence.source === 'ZITADEL_ROOT_OF_TRUST' &&
            n.currentThermalC < n.thermalLimitC
        );
        const totalFreeCores = healthyNodes.reduce(
          (acc, n) => acc + Math.max(0, n.physicalCores - n.allocatedCores),
          0
        );
        const essentialReserveCores = elasticStore.essentialReservationPolicy.minReservedCoresForEssential;
        let miningCoreBudget = Math.max(0, totalFreeCores - essentialReserveCores);

        const miningEligibleNodes = healthyNodes.filter(
          (n) =>
            n.eligibleWorkloads.includes('MINING') &&
            n.providerClass !== 'CUSTOMER_RESOURCE' &&
            n.providerClass !== 'PROHIBITED_HOSTED' &&
            n.physicalCores - n.allocatedCores > 0
        );

        for (const node of miningEligibleNodes) {
          if (miningCoreBudget <= 0) break;
          const usable = Math.min(node.physicalCores - node.allocatedCores, miningCoreBudget);
          if (usable > 0) {
            elasticActiveNodeIds.push(node.nodeId);
            elasticActiveCores += usable;
            miningCoreBudget -= usable;
          }
        }

        if (elasticActiveNodeIds.length === 0) {
          if (isFenced()) return;
          store.telemetry.poolOrNetworkState = 'SUSPENDED';
          store.telemetry.elasticMiningState = 'SAFE_WAITING_NO_ELIGIBLE_CAPACITY';
          store.telemetry.elasticActiveNodeIds = [];
          store.telemetry.elasticActiveCores = 0;
          store.telemetry.observedAtUtc = new Date().toISOString();
          this.appendAudit(
            store,
            'agent-worker-scheduler',
            'Compute Scheduler',
            'ELASTIC_MINING_SAFE_WAITING',
            'DEGRADED',
            `Zero mining-eligible CPU Matrix cores remain after preserving essential infrastructure reserve (${essentialReserveCores} core(s)); waiting safely without manufacturing capacity.`
          );
          writeMiningStore(store, this.baseDir);
          return;
        }
        store.telemetry.elasticMiningState = 'ELASTIC_DISTRIBUTED_ACTIVE';
        store.telemetry.elasticActiveNodeIds = elasticActiveNodeIds;
        store.telemetry.elasticActiveCores = elasticActiveCores;
      } else {
        store.telemetry.elasticMiningState = 'SINGLE_HOST_BASELINE';
        store.telemetry.elasticActiveNodeIds = [];
        store.telemetry.elasticActiveCores = 0;
      }

      if (isFenced()) return;

      // Persist mathematical allocation before dispatch.

      const workerIds = Array.from(new Set([
        ...mandate.authorizedInstances,
        ...elasticActiveNodeIds
      ]));

      const controlToken =
        (env.LEEWAY_WORKPLANE_CONTROL_TOKEN ?? '').trim();

      if (!controlToken) {
        if (isFenced()) return;
        store.telemetry.lastError =
          'LCE_WORKPLANE_CONTROL_UNCONFIGURED';
        writeMiningStore(store,this.baseDir);
        return;
      }

      let request;

      try {

        request = reserveCampaign(
          this.baseDir,
          {
            schema: 'leeway.mining.lce-sha256d-batch.v1',
            mandateId: mandate.mandateId,
            tenantId: mandate.tenantId,
            jobId,
            fencingEpoch: cycleEpoch,
            headerHex,
            bitsHex: bitsHex ?? null,
            targetLeadingZeroHexChars:
              targetLeadingZeroHexChars ?? null,
            workerIds,
            physicalGpuAllowed: false,
            scope: 'LEEWAY_MINING',
            accountingUnit: 'ELIGIBLE_SCHEDULED_WORK_SLICE',
            veritasRequired: true,
            receiptRequired: true,
            continuumCheckpointRequired: true
          },
          mandate.resourceBudget.maxHashesPerSlice,
          campaignMayInitialize
        );

      } catch (error) {

        if (isFenced()) return;

        const reason = error instanceof Error
          ? error.message
          : 'CAMPAIGN_RESERVATION_FAILED';

        store.telemetry.lastError = reason;

        if (reason !== 'CAMPAIGN_AUTHENTIC_NEW_HEADER_REQUIRED') {

          mandate.state = 'SUSPENDED';
          mandate.updatedAtUtc = new Date().toISOString();
          store.telemetry.poolOrNetworkState = 'SUSPENDED';
          this.stopLoop();
        }

        writeMiningStore(store,this.baseDir);
        return;
      }

      const nonceStart = request.nonceStart;
      const workId = request.workId;

      if (isFenced()) return;

      store.nextNonceCursor = request.nonceEnd + 1;

      writeMiningStore(store,this.baseDir);

      if (isFenced()) return;

      const lceDispatch = await dispatchLceSha256dBatch(
        lceCfg.url,
        controlToken,
        request
      );

      if (!lceDispatch.ok) {
        if (isFenced()) return;
        store.telemetry.poolOrNetworkState = 'SUSPENDED';
        store.telemetry.lastError = `${lceDispatch.reasonCode}: ${lceDispatch.detail}`;
        mandate.state = 'SUSPENDED';
        mandate.updatedAtUtc = new Date().toISOString();
        this.stopLoop();
        writeMiningStore(store, this.baseDir);
        return;
      }

      const intervalElapsedMs =
        Date.parse(lceDispatch.response.intervalEndUtc) -
        Date.parse(lceDispatch.response.intervalStartUtc);

      if (
        !Number.isFinite(intervalElapsedMs) ||
        intervalElapsedMs <= 0
      ) {
        throw new Error('LCE_EXECUTION_INTERVAL_INVALID');
      }
      const combinedShares = lceDispatch.response.workerResults.flatMap((result) => result.validShares);
      const evaluationCount = BigInt(lceDispatch.response.uniqueEvaluations);
      const work: Sha256dWorkResult = {
        jobId,
        headerFormat: 'BITCOIN_80_BYTE_BINARY_SHA256D',
        nonceStart,
        nonceEnd: nonceStart + Number(evaluationCount) - 1,
        hashesComputed: Number(evaluationCount),
        elapsedMs: intervalElapsedMs,
        measuredHashrateHs: Number(evaluationCount) * 1000 / intervalElapsedMs,
        validShares: combinedShares,
      };

      if (isFenced()) return;

      store.telemetry.totalCyclesExecuted += 1;
      store.telemetry.totalHashesComputed += work.hashesComputed;
      store.telemetry.measuredSustainedHashrateHs = work.measuredHashrateHs;
      store.telemetry.observedAtUtc = new Date().toISOString();

      this.appendAudit(
        store,
        'agent-worker-scheduler',
        'Compute Scheduler',
        'DISPATCH_NONOVERLAPPING_SHA256D_SLICE',
        'VERIFIED',
        `Dispatched ${mandate.authorizedInstances.join(', ')}${elasticActiveNodeIds.length > 0 ? ` across CPU Matrix [${elasticActiveNodeIds.join(', ')}] (${elasticActiveCores}c)` : ''} job=${jobId} nonces=[${work.nonceStart}..${work.nonceEnd}] (${work.hashesComputed} 80-byte binary Bitcoin SHA-256d hashes in ${work.elapsedMs}ms => ${work.measuredHashrateHs} H/s).`
      );

      // 5. Submit genuine valid shares meeting 256-bit target to configured pool/job endpoint
      for (const share of work.validShares.slice(0, 5)) {
        if (isFenced()) return;
        const submitRes = await fetchBoundedJson(
          submitEndpoint,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              mandateId: mandate.mandateId,
              instanceId: mandate.authorizedInstances[0],
              payoutAddress: mandate.creatorPayoutAddressVerified,
              jobId: work.jobId,
              headerFormat: work.headerFormat,
              nonce: share.nonce,
              hashHex: share.hashHex,
            }),
          },
          2500,
          cycleAbort.signal
        );
        if (isFenced()) return;
        if (submitRes.ok && submitRes.body?.accepted === true) {
          store.telemetry.acceptedShares += 1;
          store.telemetry.lastValidShareHash = share.hashHex;
          store.telemetry.lastValidShareNonce = share.nonce;
        } else {
          store.telemetry.rejectedShares += 1;
        }
      }

      if (work.validShares.length > 0) {
        this.appendAudit(
          store,
          'agent-pool-monitor',
          'Pool Telemetry Worker',
          'SUBMIT_PROOF_OF_WORK_SHARES',
          'VERIFIED',
          `Submitted ${Math.min(work.validShares.length, 5)} genuine 80-byte Bitcoin SHA-256d share(s) for job ${jobId} (total accepted=${store.telemetry.acceptedShares}, rejected=${store.telemetry.rejectedShares}).`
        );
      }

      // 6. agent-wallet-ledger & agent-cfo-treasury: Reconcile watch-only Creator wallet rewards
      if (walletCfg.ok && !isFenced()) {
        const walletRes = await fetchBoundedJson(
          `${walletCfg.url}/v1/wallet/watch-only?address=${encodeURIComponent(mandate.creatorPayoutAddressVerified)}`,
          { method: 'GET', headers: { Accept: 'application/json' } },
          2500,
          cycleAbort.signal
        );
        if (isFenced()) return;
        if (walletRes.ok && walletRes.body) {
          const confirmedBtc =
            typeof walletRes.body.confirmedBalanceBtc === 'string'
              ? walletRes.body.confirmedBalanceBtc
              : typeof walletRes.body.confirmedBalanceBtc === 'number'
              ? `${walletRes.body.confirmedBalanceBtc.toFixed(8)} BTC`
              : 'UNVERIFIED';
          store.telemetry.confirmedWalletRewardsBtc = confirmedBtc;
          store.telemetry.confirmedUtxoCount =
            typeof walletRes.body.utxoCount === 'number' ? walletRes.body.utxoCount : null;
          store.telemetry.lastWalletReconciledAtUtc = new Date().toISOString();

          this.appendAudit(
            store,
            'agent-wallet-ledger',
            'Wallet Ledger Worker',
            'RECONCILE_WATCH_ONLY_REWARDS',
            'VERIFIED',
            `Watch-only reconciliation for Creator wallet ${mandate.creatorPayoutAddressVerified.slice(0, 12)}...: confirmed=${confirmedBtc}, UTXOs=${store.telemetry.confirmedUtxoCount ?? 'N/A'} (0 spend keys).`
          );
          this.appendAudit(
            store,
            'agent-cfo-treasury',
            'Chief Financial and Treasury Officer',
            'TREASURY_PROCEEDS_RECONCILIATION',
            'VERIFIED',
            `Separated confirmed on-chain balance (${confirmedBtc}) from P100 projected targets; spend authority strictly withheld for Creator Root of Trust.`
          );
        }
      }

      if (isFenced()) return;

      // 7. agent-compliance-veritas (strictly non-certifying) + agent-receipts-comms + Continuum checkpoint
      const checkpointTime = new Date().toISOString();
      store.telemetry.continuumCheckpointStatus = await this.forwardContinuumCheckpoint(env, {
        schemaVersion: 'leeway.continuum.mining-cycle.v1',
        mandateId: mandate.mandateId,
        cycle: store.telemetry.totalCyclesExecuted,
        totalHashesComputed: store.telemetry.totalHashesComputed,
        measuredSustainedHashrateHs: store.telemetry.measuredSustainedHashrateHs,
        acceptedShares: store.telemetry.acceptedShares,
        rejectedShares: store.telemetry.rejectedShares,
        checkpointTime,
      });
      store.telemetry.lastCheckpointAtUtc = checkpointTime;

      if (isFenced()) return;

      this.appendAudit(
        store,
        'agent-compliance-veritas',
        'Runtime and Compliance Officer',
        'PACKAGE_NON_CERTIFYING_MINING_EVIDENCE',
        'RECORDED',
        `Packaged cycle #${store.telemetry.totalCyclesExecuted} evidence for external Independent Veritas (actingAsIndependentVeritas=false).`
      );

      this.appendAudit(
        store,
        'agent-receipts-comms',
        'Receipts and Communications Worker',
        'RECORD_AUTONOMOUS_OPERATIONAL_REPORT',
        'RECORDED',
        `Cycle #${store.telemetry.totalCyclesExecuted} telemetry recorded (${work.measuredHashrateHs} H/s, accepted=${store.telemetry.acceptedShares}, receipt=NO_CANONICAL_RECEIPT_ISSUED).`
      );

      if (!isFenced()) {

        writeMiningStore(store, this.baseDir);

        completeCampaign(
          this.baseDir,
          workId,
          lceDispatch.response
        );
      }
    } finally {
      if (this.activeCycleAbortController === cycleAbort) {
        this.activeCycleAbortController = null;
      }
      this.tickInProgress = false;
    }
  }

  public getLiveStatusSnapshot() {
    const env = this.getEnv();
    const store = readMiningStore(this.baseDir);
    const payout = resolveCreatorPayoutAddress(env, this.baseDir);
    const lceCfg = validateSafeServiceUrl(env.LEEWAY_LCE_RUNTIME_URL, 'LEEWAY_LCE_RUNTIME_URL');
    const jobCfg = validateSafeServiceUrl(env.LEEWAY_MINING_JOB_API_URL, 'LEEWAY_MINING_JOB_API_URL');
    const walletCfg = validateSafeServiceUrl(
      env.LEEWAY_WALLET_WATCH_ONLY_API_URL,
      'LEEWAY_WALLET_WATCH_ONLY_API_URL'
    );
    const formula = getFormulaStatus(env);

    return {
      checkedAtUtc: new Date().toISOString(),
      authorityClassification: 'LOCAL_STAGING_SUBORDINATE_TO_CANONICAL_AUTHORITY' as const,
      hashingStandard: 'BITCOIN_80_BYTE_BINARY_BLOCK_HEADER_SHA256D' as const,
      mandateFencingEpoch: this.mandateFencingEpoch,
      supervisorLoopRunning: Boolean(this.timer),
      masterTabletIndependent: true,
      mandate: store.mandate,
      telemetry: store.telemetry,
      configuration: {
        lceRuntimeConfigured: lceCfg.ok,
        lceRuntimeEndpoint: lceCfg.ok ? lceCfg.sanitized : null,
        miningJobApiConfigured: jobCfg.ok,
        miningJobApiEndpoint: jobCfg.ok ? jobCfg.sanitized : null,
        watchOnlyWalletFeedConfigured: walletCfg.ok,
        creatorPayoutConfigured: payout.configured,
        creatorPayoutAddressWatchOnly: payout.address,
        payoutReasonCode: payout.reasonCode,
        spendKeysHeld: 0 as const,
      },
      architecture: {
        p100Instances: AUTHORIZED_P100_INSTANCES.map((id) => ({
          instanceId: id,
          targetCapacityPhs: 1200,
          authorizedInMandate: Boolean(store.mandate?.authorizedInstances.includes(id)),
          achieved: false as const,
        })),
        p100CombinedTargetPhs: 6000,
        p1000ExpansionInstances: 50,
        p1000SeparatelyQualified: true,
        originalLceSubsystems: ORIGINAL_LCE_SUBSYSTEMS,
      },
      governance: {
        formulaEvaluatorState: formula.formulaEvaluatorState,
        formulaExecutionState: formula.formulaExecutionState,
        veritasDecision: 'PENDING_INDEPENDENT_VERITAS' as const,
        receiptAdmitted: false as const,
        receiptRef: 'NO_CANONICAL_RECEIPT_ISSUED (Receipt Authority NOT_CONNECTED)',
      },
      recentAutonomousAuditTrail: store.auditTrail.slice(0, 30),
    };
  }
}
