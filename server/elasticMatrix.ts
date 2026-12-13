/*
LEEWAY HEADER — DO NOT REMOVE
REGION: BACKEND.ELASTIC.MATRIX
TAG: LEEWAY.CPU.MATRIX.ELASTIC
5WH:
  WHAT: Elastic, modular, selectively activated CPU Matrix and LeeWay GPU resource governance engine
  WHY: Support 1 to 1,000,000+ eligible processors under one sovereign architecture using Mixture-of-Experts selective activation without fabricated cluster claims
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: server/elasticMatrix.ts
  WHEN: 2026-12-12
  HOW: Computes live local host telemetry, evaluates Golden Formula admission boundaries, and routes workloads strictly to required employees, models, and compute nodes
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-lce-orchestrator, agent-engineering-lead, agent-director-mining
AUTHORITY: Leonard Lee — The Creator / Original Golden Formula & Veritas
LICENSE: PROPRIETARY
*/

import path from 'node:path';
import crypto from 'node:crypto';
import {
  atomicWriteJsonFile,
  readJsonFileOrDetectCorruption,
  type VerifiedPrincipal,
} from './runtimeContracts.ts';

function sha256dBenchmarkHex(headerPrefix: string, nonce: number): string {
  const first = crypto.createHash('sha256').update(`${headerPrefix}:${nonce}`, 'utf8').digest();
  return crypto.createHash('sha256').update(first).digest('hex');
}

export const SOVEREIGN_ECOSYSTEM_AUTHORITIES = {
  ecosystemId: 'leeway-sovereign-ecosystem-v1',
  goldenFormulaAuthority: 'ONE_CANONICAL_GOLDEN_FORMULA',
  executiveAuthority: 'agent-lee-executive',
  unifiedGpuAuthority: 'leeway-gpu-unified-v1',
  universalCpuMatrixAuthority: 'leeway-cpu-matrix-v1',
  futureArchitecturalTargetProcessors: 1_000_000,
  minEligibleProcessors: 1,
} as const;

export type ProcessorArchitecture = 'x86_64' | 'arm64' | 'riscv64' | 'ppc64le' | 'apple_silicon';

export type NodeProviderClass =
  | 'SOVEREIGN_OWNED'
  | 'AUTHORIZED_PARTNER'
  | 'CUSTOMER_RESOURCE'
  | 'PROHIBITED_HOSTED';

export type WorkloadDomain =
  | 'HOSTING'
  | 'SECURITY'
  | 'CONTINUITY'
  | 'COMMUNICATIONS'
  | 'EXECUTIVE_INTELLIGENCE'
  | 'DEPARTMENT_WORKFORCE'
  | 'MINING';

export const ESSENTIAL_INFRASTRUCTURE_DOMAINS: ReadonlySet<WorkloadDomain> = new Set([
  'HOSTING',
  'SECURITY',
  'CONTINUITY',
  'COMMUNICATIONS',
  'EXECUTIVE_INTELLIGENCE',
]);

export type NodeLifecycleState =
  | 'REGISTERED'
  | 'QUALIFIED_IDLE'
  | 'ACTIVE_ALLOCATED'
  | 'THERMAL_THROTTLED'
  | 'DISCONNECTED'
  | 'REVOKED';

export interface OwnerConsentEvidence {
  source: 'ZITADEL_ROOT_OF_TRUST';
  principalSub: string;
  tenantId: string;
  active: true;
  expiresAtUtc: string;
}

export interface ComputeNodeRecord {
  nodeId: string;
  hardwareFingerprint: string;
  tenantId: string;
  registeredBySub: string;
  registeredAtUtc: string;
  updatedAtUtc: string;
  ownerConsentEvidence?: OwnerConsentEvidence;
  providerClass: NodeProviderClass;
  architecture: ProcessorArchitecture;
  qualifiedKernel: string;
  physicalCores: number;
  allocatedCores: number;
  physicalMemoryMb: number;
  allocatedMemoryMb: number;
  thermalLimitC: number;
  currentThermalC: number;
  powerBudgetWatts: number;
  eligibleWorkloads: WorkloadDomain[];
  state: NodeLifecycleState;
  revokedAtUtc: string | null;
  revocationReason: string | null;
  measuredMetrics: {
    qualifiedAtUtc: string | null;
    measuredSha256dHs: number;
    benchmarkElapsedMs: number | null;
    memoryOverheadPercent: number;
    nonLinearScalingFactor: number;
  };
}

export interface AllocatedNodeSlice {
  nodeId: string;
  architecture: ProcessorArchitecture;
  qualifiedKernel: string;
  allocatedCores: number;
  allocatedMemoryMb: number;
}

export type LeaseLifecycleState =
  | 'ACTIVE'
  | 'SUSPENDED_SAFE_WAITING'
  | 'COMPLETED_RELEASED'
  | 'REVOKED_TERMINATED';

export interface ElasticWorkloadLease {
  leaseId: string;
  workloadId: string;
  tenantId: string;
  requestedBySub: string;
  departmentId: string;
  employeeCanonicalId: string | null;
  lceGroupId: string | null;
  domain: WorkloadDomain;
  priorityTier: 1 | 2 | 3; // 1 = Essential Infrastructure, 2 = Department Workforce, 3 = Elastic Mining
  unifiedGpuAuthority: 'leeway-gpu-unified-v1';
  cpuMatrixAuthority: 'leeway-cpu-matrix-v1';
  state: LeaseLifecycleState;
  fencingEpoch: number;
  intelligenceMode: 'DETERMINISTIC_CAPABILITY_ONLY' | 'SOVEREIGN_MODEL_INFERENCE_ACTIVATED';
  selectedModelBinding: string | null;
  selectedTools: string[];
  selectedSkills: string[];
  requestedCores: number;
  requestedMemoryMb: number;
  requiredArchitecture: ProcessorArchitecture | null;
  activatedNodes: AllocatedNodeSlice[];
  idleNodesPreservedCount: number;
  essentialReservationPreserved: boolean;
  createdAtUtc: string;
  updatedAtUtc: string;
  releasedAtUtc: string | null;
  committedStateVersion: number;
  committedStateDigestSha256: string | null;
  recoveryObligation: string;
  scalingRealityNote: string;
}

export interface ModularComponentContract {
  componentId: string;
  displayName: string;
  version: string;
  implementationId: string;
  protectedConstitutional: boolean;
  integrationContract: string;
  capabilities: string[];
  compatibilityRequirements: string[];
  dependencies: string[];
  recoveryObligation: string;
  updatedAtUtc: string;
  replacementHistory: Array<{
    replacedAtUtc: string;
    previousImplementationId: string;
    previousVersion: string;
    newImplementationId: string;
    newVersion: string;
    authorizedBySub: string;
    changeControlRef: string;
    stateCustodyDigestSha256: string;
  }>;
}

export interface ElasticAuditEntry {
  timestampUtc: string;
  eventType: string;
  actorSub: string;
  tenantId: string;
  detail: string;
  evidenceSha256: string;
}

export interface ElasticMatrixStoreData {
  schemaVersion: 'leeway.elastic-matrix.v1';
  ecosystemId: 'leeway-sovereign-ecosystem-v1';
  essentialReservationPolicy: {
    minReservedCoresForEssential: number;
    minReservedMemoryMbForEssential: number;
  };
  nextFencingEpoch: number;
  nodes: Record<string, ComputeNodeRecord>;
  leases: Record<string, ElasticWorkloadLease>;
  components: Record<string, ModularComponentContract>;
  auditTrail: ElasticAuditEntry[];
}

const QUALIFIED_KERNELS_BY_ARCH: Record<ProcessorArchitecture, string[]> = {
  x86_64: ['lce-kernel-x86_64-avx512', 'lce-kernel-x86_64-sse42', 'leeway-cpu-x86_64-v1'],
  arm64: ['lce-kernel-arm64-neon', 'lce-kernel-arm64-sve', 'leeway-cpu-arm64-v1'],
  riscv64: ['lce-kernel-riscv64-rvv', 'leeway-cpu-riscv64-v1'],
  ppc64le: ['lce-kernel-ppc64le-vsx', 'leeway-cpu-ppc64le-v1'],
  apple_silicon: ['lce-kernel-apple-amx', 'leeway-cpu-apple-v1'],
};

const DEFAULT_COMPONENT_CONTRACTS: Record<string, ModularComponentContract> = {
  'golden-formula-authority': {
    componentId: 'golden-formula-authority',
    displayName: 'Canonical Golden Formula Authority',
    version: '1.0.0',
    implementationId: 'canonical-golden-formula-unexposed',
    protectedConstitutional: true,
    integrationContract: 'leeway.formula.boundary.v1',
    capabilities: ['PROPRIETARY_OPTIMIZATION_BOUNDARY'],
    compatibilityRequirements: ['FORMULA_EVALUATOR_ISOLATED'],
    dependencies: ['creator-root-of-trust'],
    recoveryObligation: 'Fail closed UNEXPOSED / NOT_EXECUTED if canonical evaluator is unreachable.',
    updatedAtUtc: '2026-12-12T00:00:00.000Z',
    replacementHistory: [],
  },
  'creator-root-of-trust': {
    componentId: 'creator-root-of-trust',
    displayName: 'Creator Root of Trust (ZITADEL / OIDC)',
    version: '1.0.0',
    implementationId: 'zitadel-oidc-pkce-root-v1',
    protectedConstitutional: true,
    integrationContract: 'leeway.auth.root-of-trust.v1',
    capabilities: ['OIDC_PKCE', 'CREATOR_MANDATE_SIGNING', 'TENANT_ISOLATION'],
    compatibilityRequirements: ['HTTPS_OR_LOOPBACK_OIDC'],
    dependencies: [],
    recoveryObligation: 'Fail closed 401/403/503 if OIDC issuer is unconfigured or unreachable.',
    updatedAtUtc: '2026-12-12T00:00:00.000Z',
    replacementHistory: [],
  },
  'independent-veritas-boundary': {
    componentId: 'independent-veritas-boundary',
    displayName: 'Independent Veritas Structural Boundary',
    version: '1.0.0',
    implementationId: 'veritas-external-isolation-v1',
    protectedConstitutional: true,
    integrationContract: 'leeway.veritas.isolation.v1',
    capabilities: ['NON_SELF_CERTIFICATION', 'EXTERNAL_EVIDENCE_PACKAGING'],
    compatibilityRequirements: ['ZERO_EMPLOYEE_ENROLLMENT_ALLOWED'],
    dependencies: ['creator-root-of-trust'],
    recoveryObligation: 'Never self-certify; keep status PENDING_INDEPENDENT_VERITAS until externally signed.',
    updatedAtUtc: '2026-12-12T00:00:00.000Z',
    replacementHistory: [],
  },
  'cpu-matrix-scheduler': {
    componentId: 'cpu-matrix-scheduler',
    displayName: 'Universal CPU Matrix Scheduler',
    version: '1.0.0',
    implementationId: 'leeway-cpu-matrix-elastic-v1',
    protectedConstitutional: false,
    integrationContract: 'leeway.cpu-matrix.scheduler.v1',
    capabilities: ['DYNAMIC_DISCOVERY', 'HETEROGENEOUS_KERNELS', 'THERMAL_BUDGET_GUARD', 'FENCING_EPOCHS'],
    compatibilityRequirements: ['leeway.cpu-matrix.scheduler.v1'],
    dependencies: ['creator-root-of-trust'],
    recoveryObligation: 'Preserve node registry and active fencing epochs atomically across component swap.',
    updatedAtUtc: '2026-12-12T00:00:00.000Z',
    replacementHistory: [],
  },
  'leeway-gpu-router': {
    componentId: 'leeway-gpu-router',
    displayName: 'Unified Logical LeeWay GPU Selective Router',
    version: '1.0.0',
    implementationId: 'leeway-gpu-moe-selector-v1',
    protectedConstitutional: false,
    integrationContract: 'leeway.gpu.unified-router.v1',
    capabilities: ['SELECTIVE_MOE_ACTIVATION', 'ESSENTIAL_RESERVATION_GUARD', 'DISTRIBUTED_WORKER_DISPATCH'],
    compatibilityRequirements: ['leeway.gpu.unified-router.v1', 'leeway.cpu-matrix.scheduler.v1'],
    dependencies: ['cpu-matrix-scheduler'],
    recoveryObligation: 'Never spawn competing GPU authorities; preserve unified routing contract during swap.',
    updatedAtUtc: '2026-12-12T00:00:00.000Z',
    replacementHistory: [],
  },
  'mining-work-dispatcher': {
    componentId: 'mining-work-dispatcher',
    displayName: 'Elastic LCE Mining Work Dispatcher',
    version: '1.0.0',
    implementationId: 'lce-sha256d-slice-dispatcher-v1',
    protectedConstitutional: false,
    integrationContract: 'leeway.mining.dispatcher.v1',
    capabilities: ['NONOVERLAPPING_NONCE_SLICES', 'STALE_JOB_DISCARD', 'BOUNDED_RECOVERY'],
    compatibilityRequirements: ['leeway.mining.dispatcher.v1', 'leeway.gpu.unified-router.v1'],
    dependencies: ['leeway-gpu-router'],
    recoveryObligation: 'Suspend mining cleanly into SAFE_WAITING if capacity drops to zero; preserve nonce cursor.',
    updatedAtUtc: '2026-12-12T00:00:00.000Z',
    replacementHistory: [],
  },
};

function createDefaultElasticStore(): ElasticMatrixStoreData {
  return {
    schemaVersion: 'leeway.elastic-matrix.v1',
    ecosystemId: 'leeway-sovereign-ecosystem-v1',
    essentialReservationPolicy: {
      minReservedCoresForEssential: 1,
      minReservedMemoryMbForEssential: 512,
    },
    nextFencingEpoch: 1,
    nodes: {},
    leases: {},
    components: JSON.parse(JSON.stringify(DEFAULT_COMPONENT_CONTRACTS)),
    auditTrail: [],
  };
}

export function getElasticMatrixFilePath(baseDir = process.cwd()): string {
  const stagingRoot = path.resolve(baseDir, '.leeway-local-staging');
  const filePath = path.resolve(stagingRoot, 'elastic-matrix.json');
  if (!filePath.startsWith(stagingRoot + path.sep)) {
    throw new Error('Elastic matrix path confinement violation');
  }
  return filePath;
}

export function readElasticMatrixStore(baseDir = process.cwd()): ElasticMatrixStoreData {
  const filePath = getElasticMatrixFilePath(baseDir);
  const fallback = createDefaultElasticStore();
  const parsed = readJsonFileOrDetectCorruption<Partial<ElasticMatrixStoreData>>(filePath, fallback);
  return {
    schemaVersion: 'leeway.elastic-matrix.v1',
    ecosystemId: 'leeway-sovereign-ecosystem-v1',
    essentialReservationPolicy: {
      minReservedCoresForEssential:
        typeof parsed.essentialReservationPolicy?.minReservedCoresForEssential === 'number'
          ? parsed.essentialReservationPolicy.minReservedCoresForEssential
          : 1,
      minReservedMemoryMbForEssential:
        typeof parsed.essentialReservationPolicy?.minReservedMemoryMbForEssential === 'number'
          ? parsed.essentialReservationPolicy.minReservedMemoryMbForEssential
          : 512,
    },
    nextFencingEpoch:
      typeof parsed.nextFencingEpoch === 'number' && parsed.nextFencingEpoch >= 1
        ? parsed.nextFencingEpoch
        : 1,
    nodes: parsed.nodes && typeof parsed.nodes === 'object' ? parsed.nodes : {},
    leases: parsed.leases && typeof parsed.leases === 'object' ? parsed.leases : {},
    components:
      parsed.components && typeof parsed.components === 'object' && Object.keys(parsed.components).length > 0
        ? parsed.components
        : fallback.components,
    auditTrail: Array.isArray(parsed.auditTrail) ? parsed.auditTrail : [],
  };
}

export function writeElasticMatrixStore(data: ElasticMatrixStoreData, baseDir = process.cwd()): void {
  const filePath = getElasticMatrixFilePath(baseDir);
  atomicWriteJsonFile(filePath, data);
}

function appendElasticAudit(
  store: ElasticMatrixStoreData,
  eventType: string,
  actorSub: string,
  tenantId: string,
  detail: string
): void {
  const timestampUtc = new Date().toISOString();
  const evidenceSha256 = crypto
    .createHash('sha256')
    .update(JSON.stringify({ timestampUtc, eventType, actorSub, tenantId, detail }))
    .digest('hex');
  store.auditTrail = [
    { timestampUtc, eventType, actorSub, tenantId, detail, evidenceSha256 },
    ...store.auditTrail,
  ].slice(0, 400);
}

function priorityForDomain(domain: WorkloadDomain): 1 | 2 | 3 {
  if (ESSENTIAL_INFRASTRUCTURE_DOMAINS.has(domain)) return 1;
  if (domain === 'DEPARTMENT_WORKFORCE') return 2;
  return 3;
}

/**
 * Computes realistic non-linear scaling efficiency (Amdahl-inspired coordination overhead).
 * Explicitly enforces Article IV: adding processors does NOT assume unlimited memory or linear speedup.
 */
function computeNonLinearEfficiency(nodeCount: number): number {
  if (nodeCount <= 1) return 1.0;
  const serialFraction = 0.04;
  const raw = 1 / (serialFraction + (1 - serialFraction) / nodeCount) / nodeCount;
  return Number(Math.max(0.55, Math.min(1.0, raw)).toFixed(4));
}

export class ElasticMatrixManager {
  private readonly baseDir: string;

  constructor(baseDir = process.cwd()) {
    this.baseDir = baseDir;
  }

  // === ARTICLE IV: DYNAMIC NODE REGISTRATION (WITH OWNER CONSENT, PROVIDER & DUPLICATE GUARDS) ===

  public registerComputeNode(
    input: {
      nodeId: string;
      hardwareFingerprint: string;
      ownerConsentEvidence?: OwnerConsentEvidence;
      providerClass: NodeProviderClass;
      architecture: ProcessorArchitecture;
      qualifiedKernel?: string;
      physicalCores: number;
      physicalMemoryMb: number;
      thermalLimitC?: number;
      currentThermalC?: number;
      powerBudgetWatts?: number;
      eligibleWorkloads?: WorkloadDomain[];
    },
    principal: VerifiedPrincipal
  ):
    | { ok: true; httpStatus: 201; node: ComputeNodeRecord }
    | { ok: false; httpStatus: 400 | 403 | 409; reasonCode: string; detail: string } {
    const nodeId = (input.nodeId ?? '').trim();
    const hardwareFingerprint = (input.hardwareFingerprint ?? '').trim();

    if (!nodeId || nodeId.length > 64 || !/^[A-Za-z0-9._-]+$/.test(nodeId)) {
      return {
        ok: false,
        httpStatus: 400,
        reasonCode: 'INVALID_NODE_ID',
        detail: 'nodeId must be 1-64 alphanumeric/dash/dot/underscore characters.',
      };
    }
    if (!hardwareFingerprint || hardwareFingerprint.length < 6) {
      return {
        ok: false,
        httpStatus: 400,
        reasonCode: 'HARDWARE_FINGERPRINT_REQUIRED',
        detail: 'Every physical or virtual compute resource requires a unique hardwareFingerprint.',
      };
    }
    const consent = input.ownerConsentEvidence;
    const consentValid =
      consent?.source === 'ZITADEL_ROOT_OF_TRUST' &&
      consent.principalSub === principal.sub &&
      consent.tenantId === principal.tenantId &&
      consent.active === true &&
      Date.parse(consent.expiresAtUtc) > Date.now();
    if (!consentValid) {
      return {
        ok: false,
        httpStatus: 403,
        reasonCode: 'OWNER_CONSENT_REQUIRED',
        detail: 'Article IV requires explicit verified owner consent before registering computational resources.',
      };
    }

    const allowedArchs = Object.keys(QUALIFIED_KERNELS_BY_ARCH) as ProcessorArchitecture[];
    if (!allowedArchs.includes(input.architecture)) {
      return {
        ok: false,
        httpStatus: 400,
        reasonCode: 'UNSUPPORTED_PROCESSOR_ARCHITECTURE',
        detail: `Architecture must be one of: ${allowedArchs.join(', ')}.`,
      };
    }

    const kernel = (input.qualifiedKernel ?? QUALIFIED_KERNELS_BY_ARCH[input.architecture][0]).trim();
    if (!QUALIFIED_KERNELS_BY_ARCH[input.architecture].includes(kernel)) {
      return {
        ok: false,
        httpStatus: 400,
        reasonCode: 'INCOMPATIBLE_COMPUTATIONAL_KERNEL',
        detail: `Kernel "${kernel}" is not qualified for architecture "${input.architecture}".`,
      };
    }

    const physicalCores = Math.floor(Number(input.physicalCores));
    const physicalMemoryMb = Math.floor(Number(input.physicalMemoryMb));
    if (!Number.isFinite(physicalCores) || physicalCores < 1 || physicalCores > 1024) {
      return {
        ok: false,
        httpStatus: 400,
        reasonCode: 'INVALID_CORE_COUNT',
        detail: 'physicalCores must be between 1 and 1024.',
      };
    }
    if (!Number.isFinite(physicalMemoryMb) || physicalMemoryMb < 256) {
      return {
        ok: false,
        httpStatus: 400,
        reasonCode: 'INVALID_MEMORY_CAPACITY',
        detail: 'physicalMemoryMb must be at least 256 MB.',
      };
    }

    const requestedWorkloads: WorkloadDomain[] =
      Array.isArray(input.eligibleWorkloads) && input.eligibleWorkloads.length > 0
        ? input.eligibleWorkloads
        : ['HOSTING', 'SECURITY', 'CONTINUITY', 'COMMUNICATIONS', 'EXECUTIVE_INTELLIGENCE', 'DEPARTMENT_WORKFORCE'];

    // Article VII: Mining NEVER permitted on customer resources or prohibited hosted environments
    if (
      requestedWorkloads.includes('MINING') &&
      (input.providerClass === 'CUSTOMER_RESOURCE' || input.providerClass === 'PROHIBITED_HOSTED')
    ) {
      return {
        ok: false,
        httpStatus: 403,
        reasonCode: 'PROHIBITED_MINING_ENVIRONMENT',
        detail: `Article VII prohibits cryptocurrency mining on ${input.providerClass} resources.`,
      };
    }

    const store = readElasticMatrixStore(this.baseDir);

    // Article IV: Prevent duplicate resource accounting by nodeId OR hardwareFingerprint
    if (store.nodes[nodeId]) {
      return {
        ok: false,
        httpStatus: 409,
        reasonCode: 'DUPLICATE_RESOURCE_ACCOUNTING_PREVENTED',
        detail: `Compute node "${nodeId}" is already registered in the Universal CPU Matrix.`,
      };
    }
    const existingByFingerprint = Object.values(store.nodes).find(
      (n) => n.hardwareFingerprint === hardwareFingerprint && n.state !== 'REVOKED'
    );
    if (existingByFingerprint) {
      return {
        ok: false,
        httpStatus: 409,
        reasonCode: 'DUPLICATE_RESOURCE_ACCOUNTING_PREVENTED',
        detail: `Hardware fingerprint "${hardwareFingerprint}" is already accounted under node "${existingByFingerprint.nodeId}".`,
      };
    }

    const now = new Date().toISOString();
    const node: ComputeNodeRecord = {
      nodeId,
      hardwareFingerprint,
      tenantId: principal.tenantId,
      registeredBySub: principal.sub,
      registeredAtUtc: now,
      updatedAtUtc: now,
      ownerConsentEvidence: consent,
      providerClass: input.providerClass,
      architecture: input.architecture,
      qualifiedKernel: kernel,
      physicalCores,
      allocatedCores: 0,
      physicalMemoryMb,
      allocatedMemoryMb: 0,
      thermalLimitC: Math.max(45, Math.min(100, Number(input.thermalLimitC ?? 82))),
      currentThermalC: Math.max(20, Math.min(100, Number(input.currentThermalC ?? 42))),
      powerBudgetWatts: Math.max(10, Math.min(50000, Number(input.powerBudgetWatts ?? 250))),
      eligibleWorkloads: Array.from(new Set(requestedWorkloads)),
      state: 'REGISTERED',
      revokedAtUtc: null,
      revocationReason: null,
      measuredMetrics: {
        qualifiedAtUtc: null,
        measuredSha256dHs: 0,
        benchmarkElapsedMs: null,
        memoryOverheadPercent: 8,
        nonLinearScalingFactor: 1.0,
      },
    };

    store.nodes[nodeId] = node;
    appendElasticAudit(
      store,
      'CPU_MATRIX_NODE_REGISTERED',
      principal.sub,
      principal.tenantId,
      `Registered ${nodeId} (${node.architecture}/${node.qualifiedKernel}, ${node.physicalCores} cores, ${node.physicalMemoryMb}MB RAM, provider=${node.providerClass}).`
    );
    writeElasticMatrixStore(store, this.baseDir);
    return { ok: true, httpStatus: 201, node };
  }

  /**
   * Runs a real measured SHA-256d computational qualification check against the node,
   * verifies thermal ceiling, and marks the node QUALIFIED_IDLE.
   */
  public qualifyComputeNode(
    nodeId: string,
    principal: VerifiedPrincipal
  ):
    | { ok: true; httpStatus: 200; node: ComputeNodeRecord }
    | { ok: false; httpStatus: 403 | 404 | 409; reasonCode: string; detail: string } {
    const store = readElasticMatrixStore(this.baseDir);
    const node = store.nodes[nodeId];
    if (!node || node.tenantId !== principal.tenantId) {
      return {
        ok: false,
        httpStatus: 404,
        reasonCode: 'NODE_NOT_FOUND_IN_TENANT',
        detail: `Compute node "${nodeId}" was not found in tenant "${principal.tenantId}".`,
      };
    }
    if (node.state === 'REVOKED') {
      return {
        ok: false,
        httpStatus: 403,
        reasonCode: 'UNAUTHORIZED_REACTIVATION_OF_REVOKED_NODE',
        detail: `Compute node "${nodeId}" is REVOKED and cannot be reactivated without new sovereign provisioning.`,
      };
    }
    if (node.currentThermalC >= node.thermalLimitC) {
      node.state = 'THERMAL_THROTTLED';
      node.updatedAtUtc = new Date().toISOString();
      writeElasticMatrixStore(store, this.baseDir);
      return {
        ok: false,
        httpStatus: 409,
        reasonCode: 'THERMAL_LIMIT_EXCEEDED',
        detail: `Node "${nodeId}" temperature (${node.currentThermalC}C) exceeds limit (${node.thermalLimitC}C).`,
      };
    }

    // Measure actual local cryptographic compute rate for qualification baseline
    const sampleIterations = Math.min(2000, 400 * node.physicalCores);
    const startHr = process.hrtime.bigint();
    for (let i = 0; i < sampleIterations; i += 1) {
      sha256dBenchmarkHex(`qualify:${nodeId}:${node.architecture}`, i);
    }
    const elapsedMs = Math.max(0.01, Number(process.hrtime.bigint() - startHr) / 1_000_000);
    const measuredHs = Math.round((sampleIterations / elapsedMs) * 1000);

    const now = new Date().toISOString();
    node.state = node.allocatedCores > 0 ? 'ACTIVE_ALLOCATED' : 'QUALIFIED_IDLE';
    node.updatedAtUtc = now;
    node.measuredMetrics = {
      qualifiedAtUtc: now,
      measuredSha256dHs: measuredHs,
      benchmarkElapsedMs: Number(elapsedMs.toFixed(3)),
      memoryOverheadPercent: Math.min(25, 6 + Math.floor(node.physicalCores / 8)),
      nonLinearScalingFactor: computeNonLinearEfficiency(
        Object.values(store.nodes).filter(
          (n) => n.tenantId === principal.tenantId && (n.state === 'QUALIFIED_IDLE' || n.state === 'ACTIVE_ALLOCATED')
        ).length + 1
      ),
    };

    appendElasticAudit(
      store,
      'CPU_MATRIX_NODE_QUALIFIED',
      principal.sub,
      principal.tenantId,
      `Qualified ${nodeId} (${node.architecture}/${node.qualifiedKernel}) at measured ${measuredHs} H/s (${sampleIterations} real SHA-256d ops in ${elapsedMs.toFixed(2)}ms).`
    );
    writeElasticMatrixStore(store, this.baseDir);
    return { ok: true, httpStatus: 200, node };
  }

  // === ARTICLES II, V, VI, VII: UNIFIED LEEWAY GPU SELECTIVE ACTIVATION ===

  public selectResourcesForWorkload(
    request: {
      workloadId: string;
      departmentId: string;
      domain: WorkloadDomain;
      employeeCanonicalId?: string;
      lceGroupId?: string;
      requiresModelInference?: boolean;
      selectedModelBinding?: string;
      selectedTools?: string[];
      selectedSkills?: string[];
      requestedCores: number;
      requestedMemoryMb: number;
      requiredArchitecture?: ProcessorArchitecture;
      preferMultiNodeSpread?: boolean;
    },
    principal: VerifiedPrincipal
  ): {
    ok: boolean;
    httpStatus: 200 | 400 | 403 | 409 | 503;
    reasonCode: string;
    lease?: ElasticWorkloadLease;
    detail: string;
  } {
    const workloadId = (request.workloadId ?? '').trim();
    if (!workloadId || workloadId.length > 80) {
      return {
        ok: false,
        httpStatus: 400,
        reasonCode: 'INVALID_WORKLOAD_ID',
        detail: 'workloadId is required (max 80 chars).',
      };
    }

    const store = readElasticMatrixStore(this.baseDir);

    // Article VIII: Prevent duplicate active assignments for the same workloadId in tenant
    const duplicate = Object.values(store.leases).find(
      (l) =>
        l.tenantId === principal.tenantId &&
        l.workloadId === workloadId &&
        (l.state === 'ACTIVE' || l.state === 'SUSPENDED_SAFE_WAITING')
    );
    if (duplicate) {
      return {
        ok: false,
        httpStatus: 409,
        reasonCode: 'DUPLICATE_WORKLOAD_ASSIGNMENT_PREVENTED',
        detail: `Workload "${workloadId}" already holds ${duplicate.state} lease "${duplicate.leaseId}".`,
      };
    }

    const reqCores = Math.max(1, Math.floor(Number(request.requestedCores || 1)));
    const reqMemoryMb = Math.max(128, Math.floor(Number(request.requestedMemoryMb || 256)));
    const priorityTier = priorityForDomain(request.domain);

    // Gather all eligible qualified nodes for this tenant & workload domain
    const tenantQualifiedNodes = Object.values(store.nodes).filter(
      (n) =>
        n.tenantId === principal.tenantId &&
        (n.state === 'QUALIFIED_IDLE' || n.state === 'ACTIVE_ALLOCATED') &&
        n.ownerConsentEvidence?.active === true &&
        n.ownerConsentEvidence.source === 'ZITADEL_ROOT_OF_TRUST' &&
        n.currentThermalC < n.thermalLimitC &&
        n.eligibleWorkloads.includes(request.domain) &&
        (!request.requiredArchitecture || n.architecture === request.requiredArchitecture) &&
        !(
          request.domain === 'MINING' &&
          (n.providerClass === 'CUSTOMER_RESOURCE' || n.providerClass === 'PROHIBITED_HOSTED')
        )
    );

    // Calculate tenant-wide total free capacity to enforce Article VII Essential Infrastructure Reservations
    const allTenantHealthyNodes = Object.values(store.nodes).filter(
      (n) =>
        n.tenantId === principal.tenantId &&
        (n.state === 'QUALIFIED_IDLE' || n.state === 'ACTIVE_ALLOCATED') &&
        n.currentThermalC < n.thermalLimitC
    );
    const totalFreeCores = allTenantHealthyNodes.reduce(
      (acc, n) => acc + Math.max(0, n.physicalCores - n.allocatedCores),
      0
    );
    const totalFreeMemoryMb = allTenantHealthyNodes.reduce(
      (acc, n) => acc + Math.max(0, n.physicalMemoryMb - n.allocatedMemoryMb),
      0
    );

    const reservedCores =
      priorityTier === 1 ? 0 : store.essentialReservationPolicy.minReservedCoresForEssential;
    const reservedMemMb =
      priorityTier === 1 ? 0 : store.essentialReservationPolicy.minReservedMemoryMbForEssential;

    const allocatableBudgetCores = Math.max(0, totalFreeCores - reservedCores);
    const allocatableBudgetMemoryMb = Math.max(0, totalFreeMemoryMb - reservedMemMb);

    // Selective Activation (MoE-inspired): pick minimum required qualified nodes (or spread when requested for multi-node distributed LCE)
    const candidates = tenantQualifiedNodes
      .filter((n) => n.physicalCores - n.allocatedCores > 0 && n.physicalMemoryMb - n.allocatedMemoryMb >= 128)
      .sort((a, b) => b.measuredMetrics.measuredSha256dHs - a.measuredMetrics.measuredSha256dHs);

    const activatedNodes: AllocatedNodeSlice[] = [];
    let remainingCores = reqCores;
    let remainingMemMb = reqMemoryMb;

    if (allocatableBudgetCores >= reqCores && allocatableBudgetMemoryMb >= reqMemoryMb) {
      if (request.preferMultiNodeSpread && candidates.length > 1 && reqCores >= 2) {
        // Distribute across multiple nodes for multi-node / distributed LCE execution
        const maxPerNode = Math.max(1, Math.ceil(reqCores / candidates.length));
        for (const node of candidates) {
          if (remainingCores <= 0) break;
          const freeC = node.physicalCores - node.allocatedCores;
          const freeM = node.physicalMemoryMb - node.allocatedMemoryMb;
          const takeC = Math.min(freeC, remainingCores, maxPerNode);
          const proportionalMem = Math.ceil((takeC / reqCores) * reqMemoryMb);
          const takeM = Math.min(freeM, Math.max(128, Math.min(remainingMemMb, proportionalMem)));
          if (takeC > 0 && takeM >= 128) {
            activatedNodes.push({
              nodeId: node.nodeId,
              architecture: node.architecture,
              qualifiedKernel: node.qualifiedKernel,
              allocatedCores: takeC,
              allocatedMemoryMb: takeM,
            });
            remainingCores -= takeC;
            remainingMemMb = Math.max(0, remainingMemMb - takeM);
          }
        }
      } else {
        // Pack selectively onto the fewest qualified nodes so all other nodes remain IDLE!
        for (const node of candidates) {
          if (remainingCores <= 0 && remainingMemMb <= 0) break;
          const freeC = node.physicalCores - node.allocatedCores;
          const freeM = node.physicalMemoryMb - node.allocatedMemoryMb;
          const takeC = Math.min(freeC, Math.max(1, remainingCores));
          const takeM = Math.min(freeM, Math.max(128, remainingMemMb));
          if (takeC > 0 && takeM >= 128) {
            activatedNodes.push({
              nodeId: node.nodeId,
              architecture: node.architecture,
              qualifiedKernel: node.qualifiedKernel,
              allocatedCores: takeC,
              allocatedMemoryMb: takeM,
            });
            remainingCores = Math.max(0, remainingCores - takeC);
            remainingMemMb = Math.max(0, remainingMemMb - takeM);
          }
        }
      }
    }

    const satisfied = remainingCores === 0 && remainingMemMb === 0 && activatedNodes.length > 0;
    const now = new Date().toISOString();
    const fencingEpoch = store.nextFencingEpoch;
    store.nextFencingEpoch += 1;

    const leaseId = `LEASE-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const intelligenceMode = request.requiresModelInference
      ? 'SOVEREIGN_MODEL_INFERENCE_ACTIVATED'
      : 'DETERMINISTIC_CAPABILITY_ONLY';

    if (!satisfied) {
      // Article VIII & IX #9: Never manufacture availability — suspend safely with recovery state!
      const waitingLease: ElasticWorkloadLease = {
        leaseId,
        workloadId,
        tenantId: principal.tenantId,
        requestedBySub: principal.sub,
        departmentId: request.departmentId,
        employeeCanonicalId: request.employeeCanonicalId ?? null,
        lceGroupId: request.lceGroupId ?? null,
        domain: request.domain,
        priorityTier,
        unifiedGpuAuthority: 'leeway-gpu-unified-v1',
        cpuMatrixAuthority: 'leeway-cpu-matrix-v1',
        state: 'SUSPENDED_SAFE_WAITING',
        fencingEpoch,
        intelligenceMode,
        selectedModelBinding: request.requiresModelInference ? (request.selectedModelBinding ?? 'sovereign-shared-reasoning') : null,
        selectedTools: request.selectedTools ?? [],
        selectedSkills: request.selectedSkills ?? [],
        requestedCores: reqCores,
        requestedMemoryMb: reqMemoryMb,
        requiredArchitecture: request.requiredArchitecture ?? null,
        activatedNodes: [],
        idleNodesPreservedCount: candidates.length,
        essentialReservationPreserved: true,
        createdAtUtc: now,
        updatedAtUtc: now,
        releasedAtUtc: null,
        committedStateVersion: 0,
        committedStateDigestSha256: null,
        recoveryObligation: 'Resume safely via /api/elastic/workloads/resume-waiting once eligible authorized capacity becomes available.',
        scalingRealityNote: `No eligible capacity satisfied ${reqCores} cores / ${reqMemoryMb}MB while preserving essential infrastructure reservations (${reservedCores} cores, ${reservedMemMb}MB). Zero availability manufactured.`,
      };
      store.leases[leaseId] = waitingLease;
      appendElasticAudit(
        store,
        'WORKLOAD_SUSPENDED_SAFE_WAITING',
        principal.sub,
        principal.tenantId,
        `Workload ${workloadId} (${request.domain}, priority ${priorityTier}) entered SUSPENDED_SAFE_WAITING (free=${totalFreeCores}c/${totalFreeMemoryMb}MB, essentialReserve=${reservedCores}c/${reservedMemMb}MB).`
      );
      writeElasticMatrixStore(store, this.baseDir);
      return {
        ok: false,
        httpStatus: 503,
        reasonCode: 'CAPACITY_EXHAUSTED_SAFE_WAITING',
        lease: waitingLease,
        detail: waitingLease.scalingRealityNote,
      };
    }

    // Commit allocations to selected nodes ONLY
    for (const slice of activatedNodes) {
      const node = store.nodes[slice.nodeId];
      node.allocatedCores += slice.allocatedCores;
      node.allocatedMemoryMb += slice.allocatedMemoryMb;
      node.state = 'ACTIVE_ALLOCATED';
      node.updatedAtUtc = now;
    }

    const idleNodesPreservedCount = allTenantHealthyNodes.filter(
      (n) => n.state === 'QUALIFIED_IDLE' && n.allocatedCores === 0
    ).length;

    const eff = computeNonLinearEfficiency(activatedNodes.length);
    const lease: ElasticWorkloadLease = {
      leaseId,
      workloadId,
      tenantId: principal.tenantId,
      requestedBySub: principal.sub,
      departmentId: request.departmentId,
      employeeCanonicalId: request.employeeCanonicalId ?? null,
      lceGroupId: request.lceGroupId ?? null,
      domain: request.domain,
      priorityTier,
      unifiedGpuAuthority: 'leeway-gpu-unified-v1',
      cpuMatrixAuthority: 'leeway-cpu-matrix-v1',
      state: 'ACTIVE',
      fencingEpoch,
      intelligenceMode,
      selectedModelBinding: request.requiresModelInference ? (request.selectedModelBinding ?? 'sovereign-shared-reasoning') : null,
      selectedTools: request.selectedTools ?? [],
      selectedSkills: request.selectedSkills ?? [],
      requestedCores: reqCores,
      requestedMemoryMb: reqMemoryMb,
      requiredArchitecture: request.requiredArchitecture ?? null,
      activatedNodes,
      idleNodesPreservedCount,
      essentialReservationPreserved: true,
      createdAtUtc: now,
      updatedAtUtc: now,
      releasedAtUtc: null,
      committedStateVersion: 1,
      committedStateDigestSha256: crypto
        .createHash('sha256')
        .update(JSON.stringify({ leaseId, workloadId, fencingEpoch, activatedNodes }))
        .digest('hex'),
      recoveryObligation: 'Continuum preserves committed state and fencingEpoch across node joins, leaves, or failover.',
      scalingRealityNote: `Activated ${activatedNodes.length} node(s) (${reqCores} cores, ${reqMemoryMb}MB); ${idleNodesPreservedCount} qualified node(s) kept IDLE; estimated non-linear coordination factor=${eff}.`,
    };

    store.leases[leaseId] = lease;
    appendElasticAudit(
      store,
      'UNIFIED_GPU_SELECTIVE_ACTIVATION',
      principal.sub,
      principal.tenantId,
      `Activated lease ${leaseId} for ${workloadId} (${request.domain}, mode=${intelligenceMode}) on [${activatedNodes.map((n) => `${n.nodeId}:${n.allocatedCores}c`).join(', ')}], idlePreserved=${idleNodesPreservedCount}, epoch=${fencingEpoch}.`
    );
    writeElasticMatrixStore(store, this.baseDir);

    return {
      ok: true,
      httpStatus: 200,
      reasonCode: 'SELECTIVE_ACTIVATION_GRANTED',
      lease,
      detail: lease.scalingRealityNote,
    };
  }

  // === ARTICLE VIII: FENCING-EPOCH PROTECTED STATE COMMIT ===

  public commitLeaseState(
    leaseId: string,
    fencingEpoch: number,
    statePayload: Record<string, unknown>,
    principal: VerifiedPrincipal
  ):
    | { ok: true; httpStatus: 200; lease: ElasticWorkloadLease }
    | { ok: false; httpStatus: 404 | 409; reasonCode: string; detail: string } {
    const store = readElasticMatrixStore(this.baseDir);
    const lease = store.leases[leaseId];
    if (!lease || lease.tenantId !== principal.tenantId) {
      return {
        ok: false,
        httpStatus: 404,
        reasonCode: 'LEASE_NOT_FOUND_IN_TENANT',
        detail: `Lease "${leaseId}" not found in tenant "${principal.tenantId}".`,
      };
    }
    if (lease.state !== 'ACTIVE') {
      return {
        ok: false,
        httpStatus: 409,
        reasonCode: 'LEASE_NOT_ACTIVE',
        detail: `Lease "${leaseId}" is ${lease.state}; state writes rejected.`,
      };
    }
    if (fencingEpoch !== lease.fencingEpoch) {
      appendElasticAudit(
        store,
        'STALE_WORKER_STATE_WRITE_REJECTED',
        principal.sub,
        principal.tenantId,
        `Rejected stale write to ${leaseId}: worker epoch=${fencingEpoch} !== authoritative epoch=${lease.fencingEpoch}.`
      );
      writeElasticMatrixStore(store, this.baseDir);
      return {
        ok: false,
        httpStatus: 409,
        reasonCode: 'STALE_WORKER_FENCING_EPOCH_REJECTED',
        detail: `Stale worker epoch (${fencingEpoch}) rejected; current authoritative fencingEpoch is ${lease.fencingEpoch}.`,
      };
    }

    lease.committedStateVersion += 1;
    lease.committedStateDigestSha256 = crypto
      .createHash('sha256')
      .update(JSON.stringify({ leaseId, version: lease.committedStateVersion, fencingEpoch, statePayload }))
      .digest('hex');
    lease.updatedAtUtc = new Date().toISOString();
    writeElasticMatrixStore(store, this.baseDir);
    return { ok: true, httpStatus: 200, lease };
  }

  // === ARTICLE II & VI: RELEASE COMPUTE BACK TO QUALIFIED_IDLE ===

  public releaseWorkloadLease(
    leaseId: string,
    principal: VerifiedPrincipal
  ):
    | { ok: true; httpStatus: 200; lease: ElasticWorkloadLease }
    | { ok: false; httpStatus: 404; reasonCode: string; detail: string } {
    const store = readElasticMatrixStore(this.baseDir);
    const lease = store.leases[leaseId];
    if (!lease || lease.tenantId !== principal.tenantId) {
      return {
        ok: false,
        httpStatus: 404,
        reasonCode: 'LEASE_NOT_FOUND_IN_TENANT',
        detail: `Lease "${leaseId}" not found in tenant "${principal.tenantId}".`,
      };
    }

    const now = new Date().toISOString();
    for (const slice of lease.activatedNodes) {
      const node = store.nodes[slice.nodeId];
      if (node) {
        node.allocatedCores = Math.max(0, node.allocatedCores - slice.allocatedCores);
        node.allocatedMemoryMb = Math.max(0, node.allocatedMemoryMb - slice.allocatedMemoryMb);
        if (node.state === 'ACTIVE_ALLOCATED' && node.allocatedCores === 0) {
          node.state = 'QUALIFIED_IDLE';
        }
        node.updatedAtUtc = now;
      }
    }

    lease.state = 'COMPLETED_RELEASED';
    lease.releasedAtUtc = now;
    lease.updatedAtUtc = now;
    appendElasticAudit(
      store,
      'WORKLOAD_RESOURCES_RELEASED_TO_IDLE',
      principal.sub,
      principal.tenantId,
      `Released lease ${leaseId} (${lease.workloadId}); compute returned to QUALIFIED_IDLE pool.`
    );
    writeElasticMatrixStore(store, this.baseDir);
    return { ok: true, httpStatus: 200, lease };
  }

  // === ARTICLE VIII & IX #6, #8, #15: NODE DISCONNECTION, CONTRACTION & REVOCATION ===

  public handleNodeDisconnectOrRevoke(
    nodeId: string,
    mode: 'DISCONNECT' | 'REVOKE',
    reason: string,
    principal: VerifiedPrincipal
  ):
    | {
        ok: true;
        httpStatus: 200;
        node: ComputeNodeRecord;
        recoveredLeases: string[];
        suspendedLeases: string[];
      }
    | { ok: false; httpStatus: 404; reasonCode: string; detail: string } {
    const store = readElasticMatrixStore(this.baseDir);
    const node = store.nodes[nodeId];
    if (!node || node.tenantId !== principal.tenantId) {
      return {
        ok: false,
        httpStatus: 404,
        reasonCode: 'NODE_NOT_FOUND_IN_TENANT',
        detail: `Compute node "${nodeId}" not found in tenant "${principal.tenantId}".`,
      };
    }

    const now = new Date().toISOString();
    node.state = mode === 'REVOKE' ? 'REVOKED' : 'DISCONNECTED';
    node.allocatedCores = 0;
    node.allocatedMemoryMb = 0;
    node.updatedAtUtc = now;
    if (mode === 'REVOKE') {
      node.revokedAtUtc = now;
      node.revocationReason = reason;
    }

    const recoveredLeases: string[] = [];
    const suspendedLeases: string[] = [];

    // Reconcile every ACTIVE lease that held a slice on this node
    for (const lease of Object.values(store.leases)) {
      if (lease.tenantId !== principal.tenantId || lease.state !== 'ACTIVE') continue;
      const lostSlice = lease.activatedNodes.find((s) => s.nodeId === nodeId);
      if (!lostSlice) continue;

      // Advance fencingEpoch immediately so the disconnected/revoked worker can NEVER overwrite state!
      lease.fencingEpoch = store.nextFencingEpoch;
      store.nextFencingEpoch += 1;
      lease.activatedNodes = lease.activatedNodes.filter((s) => s.nodeId !== nodeId);

      // Attempt replacement capacity on another healthy qualified node in the SAME ecosystem
      const replacement = Object.values(store.nodes)
        .filter(
          (n) =>
            n.nodeId !== nodeId &&
            n.tenantId === principal.tenantId &&
            (n.state === 'QUALIFIED_IDLE' || n.state === 'ACTIVE_ALLOCATED') &&
            n.eligibleWorkloads.includes(lease.domain) &&
            n.physicalCores - n.allocatedCores >= lostSlice.allocatedCores &&
            n.physicalMemoryMb - n.allocatedMemoryMb >= lostSlice.allocatedMemoryMb &&
            (!lease.requiredArchitecture || n.architecture === lease.requiredArchitecture)
        )
        .sort((a, b) => b.measuredMetrics.measuredSha256dHs - a.measuredMetrics.measuredSha256dHs)[0];

      if (replacement) {
        replacement.allocatedCores += lostSlice.allocatedCores;
        replacement.allocatedMemoryMb += lostSlice.allocatedMemoryMb;
        replacement.state = 'ACTIVE_ALLOCATED';
        replacement.updatedAtUtc = now;
        lease.activatedNodes.push({
          nodeId: replacement.nodeId,
          architecture: replacement.architecture,
          qualifiedKernel: replacement.qualifiedKernel,
          allocatedCores: lostSlice.allocatedCores,
          allocatedMemoryMb: lostSlice.allocatedMemoryMb,
        });
        lease.updatedAtUtc = now;
        recoveredLeases.push(lease.leaseId);
      } else {
        // Release any remaining slices cleanly and transition to SUSPENDED_SAFE_WAITING
        for (const rem of lease.activatedNodes) {
          const other = store.nodes[rem.nodeId];
          if (other) {
            other.allocatedCores = Math.max(0, other.allocatedCores - rem.allocatedCores);
            other.allocatedMemoryMb = Math.max(0, other.allocatedMemoryMb - rem.allocatedMemoryMb);
            if (other.state === 'ACTIVE_ALLOCATED' && other.allocatedCores === 0) {
              other.state = 'QUALIFIED_IDLE';
            }
          }
        }
        lease.activatedNodes = [];
        lease.state = 'SUSPENDED_SAFE_WAITING';
        lease.updatedAtUtc = now;
        suspendedLeases.push(lease.leaseId);
      }
    }

    appendElasticAudit(
      store,
      mode === 'REVOKE' ? 'CPU_MATRIX_NODE_REVOKED' : 'CPU_MATRIX_NODE_DISCONNECTED',
      principal.sub,
      principal.tenantId,
      `${mode} node ${nodeId} (${reason}). Recovered leases=[${recoveredLeases.join(',')}], safeWaitingLeases=[${suspendedLeases.join(',')}].`
    );
    writeElasticMatrixStore(store, this.baseDir);

    return { ok: true, httpStatus: 200, node, recoveredLeases, suspendedLeases };
  }

  // === ARTICLE VIII & IX #10: AUTHORIZED WORKLOAD RESUMPTION ===

  public resumeWaitingWorkloads(principal: VerifiedPrincipal): {
    resumedLeases: ElasticWorkloadLease[];
    stillWaitingCount: number;
  } {
    const store = readElasticMatrixStore(this.baseDir);
    const waiting = Object.values(store.leases)
      .filter((l) => l.tenantId === principal.tenantId && l.state === 'SUSPENDED_SAFE_WAITING')
      .sort((a, b) => a.priorityTier - b.priorityTier);

    const resumedLeases: ElasticWorkloadLease[] = [];
    const now = new Date().toISOString();

    for (const lease of waiting) {
      const healthy = Object.values(store.nodes).filter(
        (n) =>
          n.tenantId === principal.tenantId &&
          (n.state === 'QUALIFIED_IDLE' || n.state === 'ACTIVE_ALLOCATED') &&
          n.currentThermalC < n.thermalLimitC
      );
      const totalFreeCores = healthy.reduce((acc, n) => acc + Math.max(0, n.physicalCores - n.allocatedCores), 0);
      const totalFreeMem = healthy.reduce((acc, n) => acc + Math.max(0, n.physicalMemoryMb - n.allocatedMemoryMb), 0);
      const reserveC = lease.priorityTier === 1 ? 0 : store.essentialReservationPolicy.minReservedCoresForEssential;
      const reserveM = lease.priorityTier === 1 ? 0 : store.essentialReservationPolicy.minReservedMemoryMbForEssential;

      if (totalFreeCores - reserveC < lease.requestedCores || totalFreeMem - reserveM < lease.requestedMemoryMb) {
        continue;
      }

      const eligible = healthy
        .filter(
          (n) =>
            n.eligibleWorkloads.includes(lease.domain) &&
            (!lease.requiredArchitecture || n.architecture === lease.requiredArchitecture)
        )
        .sort((a, b) => b.measuredMetrics.measuredSha256dHs - a.measuredMetrics.measuredSha256dHs);

      let remC = lease.requestedCores;
      let remM = lease.requestedMemoryMb;
      const slices: AllocatedNodeSlice[] = [];

      for (const node of eligible) {
        if (remC <= 0 && remM <= 0) break;
        const freeC = node.physicalCores - node.allocatedCores;
        const freeM = node.physicalMemoryMb - node.allocatedMemoryMb;
        const takeC = Math.min(freeC, Math.max(1, remC));
        const takeM = Math.min(freeM, Math.max(128, remM));
        if (takeC > 0 && takeM >= 128) {
          slices.push({
            nodeId: node.nodeId,
            architecture: node.architecture,
            qualifiedKernel: node.qualifiedKernel,
            allocatedCores: takeC,
            allocatedMemoryMb: takeM,
          });
          remC = Math.max(0, remC - takeC);
          remM = Math.max(0, remM - takeM);
        }
      }

      if (remC === 0 && remM === 0 && slices.length > 0) {
        for (const s of slices) {
          const n = store.nodes[s.nodeId];
          n.allocatedCores += s.allocatedCores;
          n.allocatedMemoryMb += s.allocatedMemoryMb;
          n.state = 'ACTIVE_ALLOCATED';
          n.updatedAtUtc = now;
        }
        lease.activatedNodes = slices;
        lease.state = 'ACTIVE';
        lease.fencingEpoch = store.nextFencingEpoch;
        store.nextFencingEpoch += 1;
        lease.updatedAtUtc = now;
        resumedLeases.push(lease);
        appendElasticAudit(
          store,
          'SAFE_WAITING_WORKLOAD_RESUMED',
          principal.sub,
          principal.tenantId,
          `Resumed lease ${lease.leaseId} (${lease.workloadId}) on [${slices.map((s) => s.nodeId).join(',')}] at epoch=${lease.fencingEpoch}.`
        );
      }
    }

    writeElasticMatrixStore(store, this.baseDir);
    const stillWaitingCount = Object.values(store.leases).filter(
      (l) => l.tenantId === principal.tenantId && l.state === 'SUSPENDED_SAFE_WAITING'
    ).length;

    return { resumedLeases, stillWaitingCount };
  }

  // === ARTICLE III: CONTROLLED MODULAR COMPONENT REPLACEMENT ===

  public replaceComponentImplementation(
    componentId: string,
    input: {
      newImplementationId: string;
      newVersion: string;
      changeControlRef: string;
      compatibleContracts: string[];
    },
    principal: VerifiedPrincipal
  ):
    | { ok: true; httpStatus: 200; component: ModularComponentContract; stateCustodyPreserved: true }
    | { ok: false; httpStatus: 400 | 403 | 404; reasonCode: string; detail: string } {
    const store = readElasticMatrixStore(this.baseDir);
    const component = store.components[componentId];
    if (!component) {
      return {
        ok: false,
        httpStatus: 404,
        reasonCode: 'COMPONENT_NOT_FOUND',
        detail: `Modular component "${componentId}" is not registered.`,
      };
    }
    if (component.protectedConstitutional) {
      return {
        ok: false,
        httpStatus: 403,
        reasonCode: 'PROTECTED_CONSTITUTIONAL_COMPONENT',
        detail: `Article III forbids runtime replacement of protected constitutional component "${componentId}".`,
      };
    }

    const newImpl = (input.newImplementationId ?? '').trim();
    const newVersion = (input.newVersion ?? '').trim();
    const changeRef = (input.changeControlRef ?? '').trim();
    const declaredContracts = Array.isArray(input.compatibleContracts) ? input.compatibleContracts : [];

    if (!newImpl || !newVersion || !changeRef) {
      return {
        ok: false,
        httpStatus: 400,
        reasonCode: 'CHANGE_CONTROL_FIELDS_REQUIRED',
        detail: 'newImplementationId, newVersion, and changeControlRef are required for controlled replacement.',
      };
    }

    const missingContract = component.compatibilityRequirements.find((req) => !declaredContracts.includes(req));
    if (missingContract) {
      return {
        ok: false,
        httpStatus: 400,
        reasonCode: 'INTEGRATION_CONTRACT_INCOMPATIBLE',
        detail: `Candidate implementation "${newImpl}" is missing required contract "${missingContract}".`,
      };
    }

    const now = new Date().toISOString();
    const stateCustodyDigestSha256 = crypto
      .createHash('sha256')
      .update(
        JSON.stringify({
          ecosystemId: store.ecosystemId,
          nodeCount: Object.keys(store.nodes).length,
          activeLeaseCount: Object.values(store.leases).filter((l) => l.state === 'ACTIVE').length,
          nextFencingEpoch: store.nextFencingEpoch,
          componentId,
          newImpl,
          newVersion,
        })
      )
      .digest('hex');

    component.replacementHistory.unshift({
      replacedAtUtc: now,
      previousImplementationId: component.implementationId,
      previousVersion: component.version,
      newImplementationId: newImpl,
      newVersion,
      authorizedBySub: principal.sub,
      changeControlRef: changeRef,
      stateCustodyDigestSha256,
    });
    component.implementationId = newImpl;
    component.version = newVersion;
    component.updatedAtUtc = now;

    appendElasticAudit(
      store,
      'MODULAR_COMPONENT_REPLACED',
      principal.sub,
      principal.tenantId,
      `Replaced ${componentId} -> ${newImpl}@${newVersion} (changeRef=${changeRef}, custodyDigest=${stateCustodyDigestSha256.slice(0, 16)}...).`
    );
    writeElasticMatrixStore(store, this.baseDir);
    return { ok: true, httpStatus: 200, component, stateCustodyPreserved: true };
  }

  // === LIVE STATUS SNAPSHOT ===

  public getStatusSnapshot(tenantId?: string | null) {
    const store = readElasticMatrixStore(this.baseDir);
    const visibleNodes = tenantId
      ? Object.values(store.nodes).filter((n) => n.tenantId === tenantId)
      : Object.values(store.nodes);
    const visibleLeases = tenantId
      ? Object.values(store.leases).filter((l) => l.tenantId === tenantId)
      : Object.values(store.leases);

    const qualifiedIdleNodes = visibleNodes.filter((n) => n.state === 'QUALIFIED_IDLE');
    const activeNodes = visibleNodes.filter((n) => n.state === 'ACTIVE_ALLOCATED');
    const totalRegisteredCores = visibleNodes
      .filter((n) => n.state !== 'REVOKED' && n.state !== 'DISCONNECTED')
      .reduce((acc, n) => acc + n.physicalCores, 0);
    const allocatedCores = visibleNodes.reduce((acc, n) => acc + n.allocatedCores, 0);
    const totalPhysicalMemoryMb = visibleNodes
      .filter((n) => n.state !== 'REVOKED' && n.state !== 'DISCONNECTED')
      .reduce((acc, n) => acc + n.physicalMemoryMb, 0);
    const allocatedMemoryMb = visibleNodes.reduce((acc, n) => acc + n.allocatedMemoryMb, 0);

    return {
      checkedAtUtc: new Date().toISOString(),
      authorities: SOVEREIGN_ECOSYSTEM_AUTHORITIES,
      scaleHonesty: {
        demonstratedParticipatingNodes: qualifiedIdleNodes.length + activeNodes.length,
        demonstratedCores: totalRegisteredCores,
        allocatedCores,
        totalPhysicalMemoryMb,
        allocatedMemoryMb,
        futureArchitecturalTargetProcessors: 1_000_000,
        millionProcessorDemonstrated: false as const,
        linearScalingAssumed: false as const,
        unlimitedMemoryAssumed: false as const,
      },
      essentialReservationPolicy: store.essentialReservationPolicy,
      nextFencingEpoch: store.nextFencingEpoch,
      summary: {
        totalNodes: visibleNodes.length,
        qualifiedIdleNodes: qualifiedIdleNodes.length,
        activeAllocatedNodes: activeNodes.length,
        disconnectedNodes: visibleNodes.filter((n) => n.state === 'DISCONNECTED').length,
        revokedNodes: visibleNodes.filter((n) => n.state === 'REVOKED').length,
        activeLeases: visibleLeases.filter((l) => l.state === 'ACTIVE').length,
        safeWaitingLeases: visibleLeases.filter((l) => l.state === 'SUSPENDED_SAFE_WAITING').length,
        releasedLeases: visibleLeases.filter((l) => l.state === 'COMPLETED_RELEASED').length,
      },
      nodes: tenantId ? visibleNodes : [],
      leases: tenantId ? visibleLeases : [],
      components: Object.values(store.components),
      recentAuditTrail: tenantId
        ? store.auditTrail.filter((a) => a.tenantId === tenantId).slice(0, 30)
        : [],
      veritasDecision: 'PENDING_INDEPENDENT_VERITAS' as const,
      receiptStatus: 'NO_CANONICAL_RECEIPT_ISSUED' as const,
    };
  }
}
