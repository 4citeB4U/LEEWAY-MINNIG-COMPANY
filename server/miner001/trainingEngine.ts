/*
LEEWAY HEADER — DO NOT REMOVE
REGION: WORKFORCE.MINING.TRAINING
TAG: LEEWAY.MINER001.GOVERNED.SYNTHETIC.TRAINING.ENGINE
5WH:
  WHAT: Execute bounded Miner-001 curriculum campaigns with independent verification, state recovery, and a Digital Brain adapter contract.
  WHY: Build real deterministic occupational practice while separating test learning from production qualification and authority.
  WHO: LeeWay Mining Company under Creator authority; original Runtime, Digital Brain, Continuum, Veritas, and Receipt authorities remain external.
  WHERE: server/miner001/trainingEngine.ts
  WHEN: 2026-12-13
  HOW: Run actual reference nodes, verify against an independent BigInt/Node-crypto oracle, append CAS-protected synthetic checkpoints, and fail closed.
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-lce-orchestrator, agent-director-mining, agent-compliance-veritas
AUTHORITY: Synthetic training only; production dispatch and qualification require original authenticated authorities.
LICENSE: PROPRIETARY
*/

import { createHash } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { executeNode, runSyntheticCampaign, syntheticDigest } from './executableMind.mjs';
import {
  MINER_001_PROTECTED_RULESET_SHA256,
  compareMiner001DigestToTarget,
  evaluateMiner001ReferenceNode,
  sha256dReference,
  sha256Reference,
  toLowerHex,
  validateMiner001BlockHeader,
  type Miner001ReferenceOperation,
} from './referenceOracle.ts';
import {
  executeMiner001Node,
  partitionMiner001NonceRange,
  type Miner001NodeId,
} from './computationalGraph.ts';
import {
  MINER_001_CAMPAIGN_PLAN,
  MINER_001_CURRICULUM,
} from './employee.ts';

export { MINER_001_CAMPAIGN_PLAN };

export type Miner001LifecycleState =
  | 'CREATED'
  | 'INITIALIZING'
  | 'TRAINING'
  | 'EVALUATING'
  | 'QUALIFICATION_PENDING'
  | 'IDLE'
  | 'WORK_RESERVED'
  | 'EXECUTING'
  | 'VALIDATING'
  | 'EVIDENCE_PENDING'
  | 'FAULTED'
  | 'RECOVERING';

export type Miner001TrainingStage = (typeof MINER_001_CURRICULUM)[number]['id'];

export const MINER_001_SYNTHETIC_EXERCISE_BUDGET = 1_000;
export const MINER_001_MAX_EXECUTION_ATTEMPTS_PER_CAMPAIGN = 2;
export const MINER_001_MAX_ATTEMPTED_SYNTHETIC_EXERCISES = 2_000;

export const MINER_001_OPERATIONAL_OBJECTIVES = Object.freeze([
  'MATHEMATICAL_CORRECTNESS',
  'VALID_WORKLOAD_COMPLETION',
  'COMPUTATIONAL_EFFICIENCY',
  'ERROR_DETECTION',
  'RESOURCE_EFFICIENCY',
  'OCCUPATIONAL_IMPROVEMENT',
  'SAFE_RECOVERY',
] as const);

export function selectMiner001Procedure(input: {
  productionRequested: boolean;
  faultObserved: boolean;
  independentOutputAvailable: boolean;
}): string {
  if (input.productionRequested) return 'BLOCK_PRODUCTION_UNBOUND_AUTHORITY';
  if (input.faultObserved) return 'ISOLATE_DIAGNOSE_AND_RETEST';
  if (!input.independentOutputAvailable) return 'ESTABLISH_INDEPENDENT_REFERENCE';
  return 'EXECUTE_BOUNDED_SYNTHETIC_PROCEDURE';
}

export interface Miner001ExerciseEvidence {
  index: number;
  caseId: string;
  passed: boolean;
  inputSha256: string;
  expectedSha256: string;
  actualSha256: string;
  detail: string;
}

export interface Miner001TrainingCampaignReport {
  schema: 'leeway.miner001.synthetic-campaign.v1';
  employeeId: 'LEEWAY-MINER-001';
  campaignPlanId: 'A' | 'B' | 'C' | 'D';
  campaignId: string;
  stageId: Miner001TrainingStage;
  seed: number;
  requestedExercises: number;
  completedExercises: number;
  passed: number;
  failed: number;
  reconciled: boolean;
  durationMilliseconds: number;
  syntheticExercisesPerSecond: number;
  operationCounts: Readonly<Record<string, number>>;
  exerciseEvidence: readonly Miner001ExerciseEvidence[];
  faultsDetected: readonly string[];
  correctiveExercises: number;
  retainedProcedureIds: readonly string[];
  evidenceDigestSha256: string;
  classification: 'SYNTHETIC_TRAINING_ONLY_NOT_EMPLOYEE_QUALIFICATION';
  lifecycleState: 'QUALIFICATION_PENDING' | 'FAULTED';
  workforceQualificationState: 'NOT_QUALIFIED';
  occupationalQualificationState: 'NOT_QUALIFIED';
  veritasDecision: 'NOT_SUBMITTED';
  receiptState: 'NOT_ISSUED';
  learningAdmission: 'NOT_ADMITTED';
  productionDispatch: false;
  productionHashrateHs: null;
}

export interface Miner001StoredProcedure {
  procedureId: string;
  faultCode: string;
  correctiveAction: string;
  retestCount: number;
  resultDigestSha256: string;
  classification: 'SYNTHETIC_CANDIDATE_NOT_ADMITTED';
}

export interface Miner001CampaignCheckpoint {
  campaignPlanId: 'A' | 'B' | 'C' | 'D';
  campaignId: string;
  stageId: Miner001TrainingStage;
  seed: number;
  requestedExercises: number;
  state: 'PENDING' | 'COMPLETE' | 'FAULTED';
  requestDigestSha256: string;
  executionAttempts: number;
  evaluation?: Miner001CampaignEvaluation;
  evaluationDigestSha256?: string;
  evaluationDurationMilliseconds?: number;
  result?: Miner001TrainingCampaignReport;
}

export interface Miner001CampaignEvaluation {
  exerciseEvidence: Miner001ExerciseEvidence[];
  operationCounts: Record<string, number>;
  faultsDetected: string[];
  correctiveExercises: number;
  retainedProcedures: Miner001StoredProcedure[];
}

export interface Miner001TrainingEvent {
  eventId: string;
  from: Miner001LifecycleState;
  to: Miner001LifecycleState;
  reason: string;
  observedAt: string;
}

export interface Miner001DigitalBrainCheckpoint {
  schema: 'leeway.miner001.synthetic-brain-checkpoint.v1';
  employeeId: 'LEEWAY-MINER-001';
  revision: number;
  state: Miner001LifecycleState;
  protectedRulesetSha256: string;
  cumulativeSyntheticExercises: number;
  cumulativeAttemptedExercises: number;
  campaigns: readonly Miner001CampaignCheckpoint[];
  pendingCampaign: Miner001CampaignCheckpoint | null;
  eventTrail: readonly Miner001TrainingEvent[];
  candidateProcedures: readonly Miner001StoredProcedure[];
  evidenceDigests: readonly string[];
}

export interface Miner001DigitalBrainAdapter {
  readCheckpoint(employeeId: 'LEEWAY-MINER-001'): Promise<Miner001DigitalBrainCheckpoint | null>;
  compareAndSwap(
    employeeId: 'LEEWAY-MINER-001',
    expectedRevision: number | null,
    next: Miner001DigitalBrainCheckpoint
  ): Promise<void>;
  readonly adapterClassification: 'SYNTHETIC_TEST_ADAPTER' | 'ORIGINAL_DIGITAL_BRAIN';
}

export interface Miner001TrainingRequest {
  campaignPlanId: 'A' | 'B' | 'C' | 'D';
  campaignId: string;
  stageId: Miner001TrainingStage;
  seed: number;
  requestedExercises: number;
}

export type Miner001CampaignExecutor = (
  request: Miner001TrainingRequest
) => Promise<Miner001CampaignEvaluation>;

const transitions: Readonly<Record<Miner001LifecycleState, readonly Miner001LifecycleState[]>> = {
  CREATED: ['INITIALIZING', 'FAULTED'],
  INITIALIZING: ['TRAINING', 'FAULTED', 'RECOVERING'],
  TRAINING: ['EVALUATING', 'FAULTED', 'RECOVERING'],
  EVALUATING: ['VALIDATING', 'FAULTED', 'RECOVERING'],
  QUALIFICATION_PENDING: ['INITIALIZING', 'IDLE', 'FAULTED'],
  IDLE: ['INITIALIZING', 'WORK_RESERVED', 'FAULTED'],
  WORK_RESERVED: ['EXECUTING', 'RECOVERING', 'FAULTED'],
  EXECUTING: ['VALIDATING', 'RECOVERING', 'FAULTED'],
  VALIDATING: ['EVIDENCE_PENDING', 'FAULTED', 'RECOVERING'],
  EVIDENCE_PENDING: ['QUALIFICATION_PENDING', 'FAULTED', 'RECOVERING'],
  FAULTED: ['RECOVERING'],
  RECOVERING: ['TRAINING', 'EVALUATING', 'IDLE', 'FAULTED'],
};

function digestValue(value: unknown): string {
  return createHash('sha256').update(JSON.stringify(value), 'utf8').digest('hex');
}

function isTrainingStage(value: string): value is Miner001TrainingStage {
  return MINER_001_CURRICULUM.some((stage) => stage.id === value);
}

function makeInitialCheckpoint(): Miner001DigitalBrainCheckpoint {
  return {
    schema: 'leeway.miner001.synthetic-brain-checkpoint.v1',
    employeeId: 'LEEWAY-MINER-001',
    revision: 0,
    state: 'CREATED',
    protectedRulesetSha256: MINER_001_PROTECTED_RULESET_SHA256,
    cumulativeSyntheticExercises: 0,
    cumulativeAttemptedExercises: 0,
    campaigns: [],
    pendingCampaign: null,
    eventTrail: [],
    candidateProcedures: [],
    evidenceDigests: [],
  };
}

async function loadCheckpoint(adapter: Miner001DigitalBrainAdapter): Promise<Miner001DigitalBrainCheckpoint> {
  if (adapter.adapterClassification !== 'SYNTHETIC_TEST_ADAPTER') {
    throw new Error('ORIGINAL_DIGITAL_BRAIN_BINDING_NOT_QUALIFIED');
  }
  const checkpoint = await adapter.readCheckpoint('LEEWAY-MINER-001');
  if (!checkpoint) {
    const initial = makeInitialCheckpoint();
    await adapter.compareAndSwap('LEEWAY-MINER-001', null, initial);
    return initial;
  }
  if (checkpoint.protectedRulesetSha256 !== MINER_001_PROTECTED_RULESET_SHA256) {
    throw new Error('PROTECTED_MATHEMATICAL_RULESET_MISMATCH');
  }
  if (
    checkpoint.employeeId !== 'LEEWAY-MINER-001' ||
    checkpoint.schema !== 'leeway.miner001.synthetic-brain-checkpoint.v1'
  ) {
    throw new Error('INVALID_MINER001_BRAIN_CHECKPOINT');
  }
  return checkpoint;
}

async function persistCheckpoint(
  adapter: Miner001DigitalBrainAdapter,
  current: Miner001DigitalBrainCheckpoint,
  patch: Partial<Miner001DigitalBrainCheckpoint>
): Promise<Miner001DigitalBrainCheckpoint> {
  const next = Object.freeze({
    ...current,
    ...patch,
    revision: current.revision + 1,
  });
  await adapter.compareAndSwap('LEEWAY-MINER-001', current.revision, next);
  return next;
}

async function transition(
  adapter: Miner001DigitalBrainAdapter,
  current: Miner001DigitalBrainCheckpoint,
  nextState: Miner001LifecycleState,
  reason: string
): Promise<Miner001DigitalBrainCheckpoint> {
  if (!transitions[current.state].includes(nextState)) {
    throw new Error(`INVALID_MINER001_STATE_TRANSITION:${current.state}->${nextState}`);
  }
  const event: Miner001TrainingEvent = {
    eventId: `M001-EVENT-${current.revision + 1}`,
    from: current.state,
    to: nextState,
    reason,
    observedAt: new Date().toISOString(),
  };
  return persistCheckpoint(adapter, current, {
    state: nextState,
    eventTrail: [...current.eventTrail, event],
  });
}

function nextRandom(state: number): number {
  return (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
}

function deterministicBytes(seed: number, index: number, size: number): Uint8Array {
  let state = (seed ^ Math.imul(index + 1, 0x9e37_79b9)) >>> 0;
  const bytes = new Uint8Array(size);
  for (let offset = 0; offset < size; offset += 1) {
    state = nextRandom(state);
    bytes[offset] = state & 0xff;
  }
  return bytes;
}

function evidenceFor(
  index: number,
  caseId: string,
  input: unknown,
  expected: unknown,
  actual: unknown,
  passed: boolean,
  detail: string
): Miner001ExerciseEvidence {
  return {
    index,
    caseId,
    passed,
    inputSha256: digestValue(input),
    expectedSha256: digestValue(expected),
    actualSha256: digestValue(actual),
    detail,
  };
}

function isReferenceOperation(value: string): value is Miner001ReferenceOperation {
  return [
    'ROTR32',
    'SHR32',
    'ADD32',
    'XOR32',
    'AND32',
    'NOT32',
    'CH32',
    'MAJ32',
    'SIGMA0',
    'SIGMA1',
    'sigma0',
    'sigma1',
    'ADD32_THEN_XOR32',
  ].includes(value);
}

function runFaultDiagnosticExercise(): {
  evidence: Miner001ExerciseEvidence[];
  detected: string[];
  procedure: Miner001StoredProcedure;
} {
  let faultCode = 'FAULT_NOT_DETECTED';
  try {
    executeNode('ADD32', [-1, 1]);
  } catch (error) {
    if (!(error instanceof Error) || error.message !== 'INVALID_UINT32') throw error;
    faultCode = error.message;
  }
  if (faultCode !== 'INVALID_UINT32') {
    throw new Error('SYNTHETIC_FAULT_INJECTION_NOT_DETECTED');
  }

  const diagnosis = executeMiner001Node('ERROR_DIAGNOSTICS', { faultCode });
  const diagnosisMatches = typeof diagnosis === 'object' && diagnosis !== null &&
    'disposition' in diagnosis && diagnosis.disposition === 'REJECT_INPUT';
  const correctedInput = [0xffff_ffff, 1];
  const correctedExpected = evaluateMiner001ReferenceNode('ADD32', correctedInput);
  const correctedActual = executeNode('ADD32', correctedInput);
  const retestPassed = correctedActual === correctedExpected && correctedActual === 0;
  const resultDigestSha256 = digestValue({
    faultCode,
    diagnosis,
    correctedInput,
    correctedExpected,
    correctedActual,
    retestPassed,
  });
  const procedure: Miner001StoredProcedure = {
    procedureId: 'M001-PROC-VALIDATE-UINT32-BEFORE-ADD',
    faultCode,
    correctiveAction: 'Validate each operand as uint32 before modular addition; reject invalid input.',
    retestCount: 1,
    resultDigestSha256,
    classification: 'SYNTHETIC_CANDIDATE_NOT_ADMITTED',
  };

  return {
    evidence: [
      evidenceFor(0, 'fault-invalid-word-detected', [-1, 1], 'INVALID_UINT32', faultCode, true, 'Controlled invalid-word injection was rejected.'),
      evidenceFor(1, 'fault-diagnosis', { faultCode }, 'REJECT_INPUT', diagnosis, diagnosisMatches, 'Deterministic diagnostic rule selected.'),
      evidenceFor(2, 'fault-corrective-retest', correctedInput, correctedExpected, correctedActual, retestPassed, 'Corrective valid boundary exercise passed the independent oracle.'),
    ],
    detected: [faultCode],
    procedure,
  };
}

async function executeCurriculumExercises(
  request: Miner001TrainingRequest
): Promise<{
  exerciseEvidence: Miner001ExerciseEvidence[];
  operationCounts: Record<string, number>;
  faultsDetected: string[];
  correctiveExercises: number;
  retainedProcedures: Miner001StoredProcedure[];
}> {
  const exerciseEvidence: Miner001ExerciseEvidence[] = [];
  const operationCounts: Record<string, number> = {};
  const faultsDetected: string[] = [];
  const retainedProcedures: Miner001StoredProcedure[] = [];
  let correctiveExercises = 0;

  if (request.stageId === 'FUNDAMENTAL_OPERATIONS' || request.stageId === 'COMPUTATIONAL_COMPOSITION') {
    const stage = request.stageId === 'FUNDAMENTAL_OPERATIONS'
      ? 'FUNDAMENTAL_OPERATIONS'
      : 'COMPUTATIONAL_COMPOSITION';
    const report = runSyntheticCampaign({
      seed: request.seed,
      exercises: request.requestedExercises,
      stage,
    });
    for (const result of report.results) {
      if (!isReferenceOperation(result.operation)) {
        throw new Error(`UNSUPPORTED_TRAINING_OPERATION:${result.operation}`);
      }
      const expected = evaluateMiner001ReferenceNode(result.operation, result.input);
      const actual = result.actual;
      const passed = actual === expected;
      operationCounts[result.operation] = (operationCounts[result.operation] ?? 0) + 1;
      exerciseEvidence.push(
        evidenceFor(
          result.index,
          `node-${result.operation}`,
          result.input,
          expected,
          actual,
          passed,
          passed ? 'Executable node matched the independent BigInt oracle.' : 'Executable node mismatched the independent BigInt oracle.'
        )
      );
    }
  } else if (request.stageId === 'SHA256_SPECIALIZATION' || request.stageId === 'SHA256D_SPECIALIZATION') {
    const sizes = [0, 1, 3, 55, 56, 63, 64, 65, 80, 119, 120, 128, 255, 256];
    for (let index = 0; index < request.requestedExercises; index += 1) {
      const size = sizes[index % sizes.length];
      const bytes = deterministicBytes(request.seed, index, size);
      const isDouble: boolean = request.stageId === 'SHA256D_SPECIALIZATION';
      const actual = syntheticDigest(bytes, isDouble);
      const expected = toLowerHex(isDouble ? sha256dReference(bytes) : sha256Reference(bytes));
      const passed = actual.digest === expected;
      const caseId = `${isDouble ? 'sha256d' : 'sha256'}-reference-${size}-bytes`;
      operationCounts[caseId] = (operationCounts[caseId] ?? 0) + 1;
      exerciseEvidence.push(
        evidenceFor(
          index,
          caseId,
          Array.from(bytes),
          expected,
          actual.digest,
          passed,
          'Final digest compared with independent Node crypto; intermediate trace retained for review.'
        )
      );
      if (size === 80 && isDouble) {
        const header = bytes;
        validateMiner001BlockHeader(header);
        const targetHex = 'f'.repeat(64);
        const targetResult = compareMiner001DigestToTarget(actual.digest, targetHex);
        if (!targetResult) throw new Error('INCLUSIVE_256_BIT_TARGET_COMPARISON_FAILURE');
      }
    }
  } else if (request.stageId === 'FAULT_IDENTIFICATION') {
    let latestProcedure: Miner001StoredProcedure | undefined;
    for (let index = 0; index < request.requestedExercises; index += 1) {
      const fault = runFaultDiagnosticExercise();
      const passed = fault.evidence.every((evidence) => evidence.passed) && retestProcedure(fault.procedure);
      exerciseEvidence.push(
        evidenceFor(
          index,
          'fault-diagnosis-correction-cycle',
          { faultCode: fault.detected[0], correctiveAction: fault.procedure.correctiveAction },
          'FAULT_DETECTED_DIAGNOSED_CORRECTED_AND_RETESTED',
          fault.evidence.map((evidence) => evidence.passed),
          passed,
          'Controlled invalid input was rejected, diagnosed, corrected, and independently retested.'
        )
      );
      faultsDetected.push(...fault.detected);
      latestProcedure = {
        ...fault.procedure,
        retestCount: index + 1,
        resultDigestSha256: digestValue([fault.procedure.resultDigestSha256, index]),
      };
    }
    correctiveExercises = request.requestedExercises;
    if (latestProcedure) retainedProcedures.push(latestProcedure);
    operationCounts.FAULT_DIAGNOSIS = request.requestedExercises;
    operationCounts.CORRECTIVE_RETEST = correctiveExercises;
  } else if (request.stageId === 'COMPUTATIONAL_EFFICIENCY') {
    for (let index = 0; index < request.requestedExercises; index += 1) {
      const input = deterministicBytes(request.seed, index, 80);
      const reference = toLowerHex(sha256dReference(input));
      const actual = syntheticDigest(input, true).digest;
      const passed = actual === reference;
      operationCounts.SHA256D_REFERENCE_EQUIVALENCE =
        (operationCounts.SHA256D_REFERENCE_EQUIVALENCE ?? 0) + 1;
      exerciseEvidence.push(
        evidenceFor(index, 'efficiency-output-equivalence', Array.from(input), reference, actual, passed, 'No optimization is accepted unless exact output remains equal.')
      );
    }
  } else if (request.stageId === 'WORKFORCE_COORDINATION') {
    for (let index = 0; index < request.requestedExercises; index += 1) {
      const start = index * 10;
      const end = start + 9;
      const workerCount = 5;
      const partitions = partitionMiner001NonceRange(start, end, workerCount);
      let next = BigInt(start);
      let passed = partitions.length === workerCount;
      for (const partition of partitions) {
        const partitionStart = BigInt(partition.startNonce);
        const partitionEnd = BigInt(partition.endNonce);
        if (partitionStart !== next || partitionEnd < partitionStart) passed = false;
        next = partitionEnd + 1n;
      }
      if (next !== BigInt(end) + 1n) passed = false;
      operationCounts.NONCE_PARTITIONING = (operationCounts.NONCE_PARTITIONING ?? 0) + 1;
      exerciseEvidence.push(
        evidenceFor(index, 'disjoint-nonce-range-partition', { start, end, workerCount }, { start, end }, partitions, passed, 'Inclusive ranges cover the assigned interval exactly once; no worker dispatch occurred.')
      );
    }
  }

  if (exerciseEvidence.length !== request.requestedExercises) {
    throw new Error(`TRAINING_EXERCISE_COUNT_MISMATCH:${exerciseEvidence.length}/${request.requestedExercises}`);
  }

  return {
    exerciseEvidence,
    operationCounts,
    faultsDetected,
    correctiveExercises,
    retainedProcedures,
  };
}

function retestProcedure(procedure: Miner001StoredProcedure): boolean {
  const input = [0xffff_ffff, 1];
  return (
    procedure.faultCode === 'INVALID_UINT32' &&
    procedure.retestCount === 1 &&
    executeNode('ADD32', input) === evaluateMiner001ReferenceNode('ADD32', input)
  );
}

function requestDigest(request: Miner001TrainingRequest): string {
  return digestValue({
    employeeId: 'LEEWAY-MINER-001',
    campaignPlanId: request.campaignPlanId,
    campaignId: request.campaignId,
    stageId: request.stageId,
    seed: request.seed,
    requestedExercises: request.requestedExercises,
  });
}

function verifyCampaignRequest(request: Miner001TrainingRequest): void {
  if (!/^[A-Za-z0-9._-]{1,100}$/.test(request.campaignId)) {
    throw new RangeError('INVALID_CAMPAIGN_ID');
  }
  if (!isTrainingStage(request.stageId)) throw new RangeError('UNKNOWN_TRAINING_STAGE');
  if (!Number.isInteger(request.seed) || request.seed < 0 || request.seed > 0xffff_ffff) {
    throw new RangeError('INVALID_TRAINING_SEED');
  }
  if (
    !Number.isInteger(request.requestedExercises) ||
    request.requestedExercises < 1 ||
    request.requestedExercises > MINER_001_SYNTHETIC_EXERCISE_BUDGET
  ) {
    throw new RangeError('SYNTHETIC_CAMPAIGN_BOUND');
  }
  const campaign = MINER_001_CAMPAIGN_PLAN.find((entry) => entry.id === request.campaignPlanId);
  if (!campaign || campaign.currentSyntheticExerciseLimit === 0) {
    throw new Error('CAMPAIGN_NOT_CURRENTLY_ADMITTED');
  }
  if (request.stageId !== campaign.stage) {
    throw new Error('CAMPAIGN_STAGE_MISMATCH');
  }
  if (request.requestedExercises > campaign.currentSyntheticExerciseLimit) {
    throw new RangeError('CAMPAIGN_ADMITTED_EXERCISE_LIMIT');
  }
}

async function startCampaign(
  request: Miner001TrainingRequest,
  adapter: Miner001DigitalBrainAdapter
): Promise<Miner001TrainingCampaignReport> {
  verifyCampaignRequest(request);
  let checkpoint = await loadCheckpoint(adapter);
  const existing = checkpoint.campaigns.find((campaign) => campaign.campaignId === request.campaignId);
  if (existing) {
    if (existing.requestDigestSha256 !== requestDigest(request)) {
      throw new Error('CAMPAIGN_ID_REUSE_MISMATCH');
    }
    if (existing.state === 'COMPLETE' && existing.result) return existing.result;
    throw new Error('CAMPAIGN_ALREADY_FAULTED');
  }
  if (checkpoint.pendingCampaign) {
    throw new Error('UNCERTAIN_SYNTHETIC_EXECUTION_REQUIRES_RECONCILIATION');
  }
  if (
    checkpoint.cumulativeSyntheticExercises + request.requestedExercises >
    MINER_001_SYNTHETIC_EXERCISE_BUDGET
  ) {
    throw new Error('SYNTHETIC_RESOURCE_BUDGET_EXHAUSTED');
  }
  if (
    checkpoint.cumulativeAttemptedExercises + request.requestedExercises >
    MINER_001_MAX_ATTEMPTED_SYNTHETIC_EXERCISES
  ) {
    throw new Error('SYNTHETIC_RECOVERY_BUDGET_EXHAUSTED');
  }
  if (checkpoint.state === 'CREATED' || checkpoint.state === 'IDLE' || checkpoint.state === 'QUALIFICATION_PENDING') {
    checkpoint = await transition(adapter, checkpoint, 'INITIALIZING', 'Begin bounded synthetic campaign.');
  } else {
    throw new Error(`CAMPAIGN_UNAVAILABLE_IN_STATE:${checkpoint.state}`);
  }

  const pending: Miner001CampaignCheckpoint = {
    campaignPlanId: request.campaignPlanId,
    campaignId: request.campaignId,
    stageId: request.stageId,
    seed: request.seed,
    requestedExercises: request.requestedExercises,
    state: 'PENDING',
    requestDigestSha256: requestDigest(request),
    executionAttempts: 0,
  };
  checkpoint = await persistCheckpoint(adapter, checkpoint, {
    pendingCampaign: pending,
  });
  checkpoint = await transition(adapter, checkpoint, 'TRAINING', 'Execute isolated deterministic reference nodes.');
  return completePendingCampaign(request, checkpoint, adapter, false);
}

async function completePendingCampaign(
  request: Miner001TrainingRequest,
  checkpoint: Miner001DigitalBrainCheckpoint,
  adapter: Miner001DigitalBrainAdapter,
  reconciled: boolean
): Promise<Miner001TrainingCampaignReport> {
  const pendingAtStart = checkpoint.pendingCampaign;
  if (!pendingAtStart || pendingAtStart.campaignId !== request.campaignId) {
    throw new Error('PENDING_CAMPAIGN_IDENTITY_MISMATCH');
  }
  let evaluation = pendingAtStart.evaluation;
  let durationMilliseconds = pendingAtStart.evaluationDurationMilliseconds ?? 0;
  if (evaluation) {
    if (pendingAtStart.evaluationDigestSha256 !== digestValue(evaluation)) {
      throw new Error('PENDING_EVALUATION_INTEGRITY_FAILURE');
    }
  } else {
    if (pendingAtStart.executionAttempts >= MINER_001_MAX_EXECUTION_ATTEMPTS_PER_CAMPAIGN) {
      throw new Error('SYNTHETIC_REPLAY_ATTEMPT_LIMIT_REACHED');
    }
    const attempt = {
      ...pendingAtStart,
      executionAttempts: pendingAtStart.executionAttempts + 1,
    };
    checkpoint = await persistCheckpoint(adapter, checkpoint, {
      pendingCampaign: attempt,
      cumulativeAttemptedExercises:
        checkpoint.cumulativeAttemptedExercises + request.requestedExercises,
    });
    const startedAt = performance.now();
    evaluation = await executeCurriculumExercises(request);
    durationMilliseconds = Math.max(performance.now() - startedAt, Number.EPSILON);
    checkpoint = await persistCheckpoint(adapter, checkpoint, {
      pendingCampaign: {
        ...attempt,
        evaluation,
        evaluationDigestSha256: digestValue(evaluation),
        evaluationDurationMilliseconds: durationMilliseconds,
      },
    });
  }
  if (evaluation.exerciseEvidence.length !== request.requestedExercises) {
    throw new Error(`TRAINING_EXERCISE_COUNT_MISMATCH:${evaluation.exerciseEvidence.length}/${request.requestedExercises}`);
  }
  checkpoint = await transition(adapter, checkpoint, 'EVALUATING', 'Compare executable nodes with independent oracles.');
  checkpoint = await transition(adapter, checkpoint, 'VALIDATING', 'Validate exercise outputs, fault responses, and campaign bounds.');

  const passed = evaluation.exerciseEvidence.filter((exercise) => exercise.passed).length;
  const failed = evaluation.exerciseEvidence.length - passed;
  const evidenceCore = {
    employeeId: 'LEEWAY-MINER-001',
    campaignPlanId: request.campaignPlanId,
    campaignId: request.campaignId,
    stageId: request.stageId,
    seed: request.seed,
    requestedExercises: request.requestedExercises,
    exerciseEvidence: evaluation.exerciseEvidence,
  };
  const evidenceDigestSha256 = digestValue(evidenceCore);
  const result: Miner001TrainingCampaignReport = {
    schema: 'leeway.miner001.synthetic-campaign.v1',
    employeeId: 'LEEWAY-MINER-001',
    campaignPlanId: request.campaignPlanId,
    campaignId: request.campaignId,
    stageId: request.stageId,
    seed: request.seed,
    requestedExercises: request.requestedExercises,
    completedExercises: evaluation.exerciseEvidence.length,
    passed,
    failed,
    reconciled,
    durationMilliseconds,
    syntheticExercisesPerSecond: (evaluation.exerciseEvidence.length / durationMilliseconds) * 1000,
    operationCounts: Object.freeze({ ...evaluation.operationCounts }),
    exerciseEvidence: Object.freeze([...evaluation.exerciseEvidence]),
    faultsDetected: Object.freeze([...evaluation.faultsDetected]),
    correctiveExercises: evaluation.correctiveExercises,
    retainedProcedureIds: Object.freeze(evaluation.retainedProcedures.map((procedure) => procedure.procedureId)),
    evidenceDigestSha256,
    classification: 'SYNTHETIC_TRAINING_ONLY_NOT_EMPLOYEE_QUALIFICATION',
    lifecycleState: failed === 0 ? 'QUALIFICATION_PENDING' : 'FAULTED',
    workforceQualificationState: 'NOT_QUALIFIED',
    occupationalQualificationState: 'NOT_QUALIFIED',
    veritasDecision: 'NOT_SUBMITTED',
    receiptState: 'NOT_ISSUED',
    learningAdmission: 'NOT_ADMITTED',
    productionDispatch: false,
    productionHashrateHs: null,
  };

  const pending = checkpoint.pendingCampaign;
  if (!pending || pending.campaignId !== request.campaignId) {
    throw new Error('PENDING_CAMPAIGN_IDENTITY_MISMATCH');
  }

  if (failed > 0) {
    checkpoint = await transition(adapter, checkpoint, 'FAULTED', 'One or more independent training checks failed.');
    const failedCampaign: Miner001CampaignCheckpoint = {
      campaignPlanId: pending.campaignPlanId,
      campaignId: pending.campaignId,
      stageId: pending.stageId,
      seed: pending.seed,
      requestedExercises: pending.requestedExercises,
      state: 'FAULTED',
      requestDigestSha256: pending.requestDigestSha256,
      executionAttempts: pending.executionAttempts,
      result,
    };
    await persistCheckpoint(adapter, checkpoint, {
      pendingCampaign: null,
      campaigns: [...checkpoint.campaigns, failedCampaign],
      cumulativeSyntheticExercises:
        checkpoint.cumulativeSyntheticExercises + evaluation.exerciseEvidence.length,
      evidenceDigests: [...checkpoint.evidenceDigests, evidenceDigestSha256],
    });
    throw new Error(`SYNTHETIC_CAMPAIGN_FAILED:${failed}/${evaluation.exerciseEvidence.length}`);
  }

  checkpoint = await transition(adapter, checkpoint, 'EVIDENCE_PENDING', 'Append synthetic evidence digest and test-only procedures.');
  const completedCampaign: Miner001CampaignCheckpoint = {
    campaignPlanId: pending.campaignPlanId,
    campaignId: pending.campaignId,
    stageId: pending.stageId,
    seed: pending.seed,
    requestedExercises: pending.requestedExercises,
    state: 'COMPLETE',
    requestDigestSha256: pending.requestDigestSha256,
    executionAttempts: pending.executionAttempts,
    result,
  };
  checkpoint = await persistCheckpoint(adapter, checkpoint, {
    campaigns: [...checkpoint.campaigns, completedCampaign],
    pendingCampaign: null,
    cumulativeSyntheticExercises:
      checkpoint.cumulativeSyntheticExercises + evaluation.exerciseEvidence.length,
    candidateProcedures: [
      ...checkpoint.candidateProcedures,
      ...evaluation.retainedProcedures.filter(
        (procedure) =>
          !checkpoint.candidateProcedures.some((saved) => saved.procedureId === procedure.procedureId)
      ),
    ],
    evidenceDigests: [...checkpoint.evidenceDigests, evidenceDigestSha256],
  });
  checkpoint = await transition(
    adapter,
    checkpoint,
    'QUALIFICATION_PENDING',
    reconciled
      ? 'Deterministic synthetic execution was explicitly reconciled; independent production qualification remains pending.'
      : 'Synthetic campaign passed; independent occupational qualification remains pending.'
  );
  return result;
}

export async function runMiner001TrainingCampaign(
  request: Miner001TrainingRequest,
  adapter: Miner001DigitalBrainAdapter
): Promise<Miner001TrainingCampaignReport> {
  return startCampaign(request, adapter);
}

export async function reconcileMiner001PendingTrainingCampaign(
  campaignId: string,
  adapter: Miner001DigitalBrainAdapter
): Promise<Miner001TrainingCampaignReport> {
  let checkpoint = await loadCheckpoint(adapter);
  const pending = checkpoint.pendingCampaign;
  if (!pending && checkpoint.state === 'EVIDENCE_PENDING') {
    const completed = checkpoint.campaigns.find(
      (campaign) => campaign.campaignId === campaignId && campaign.state === 'COMPLETE' && campaign.result
    );
    if (!completed?.result) throw new Error('NO_DURABLE_CAMPAIGN_EVIDENCE_TO_FINALIZE');
    checkpoint = await transition(
      adapter,
      checkpoint,
      'QUALIFICATION_PENDING',
      'Finalize a campaign whose durable synthetic evidence was written before interruption.'
    );
    return completed.result;
  }
  if (!pending || pending.campaignId !== campaignId) {
    throw new Error('NO_MATCHING_PENDING_CAMPAIGN');
  }
  const request: Miner001TrainingRequest = {
    campaignPlanId: pending.campaignPlanId,
    campaignId: pending.campaignId,
    stageId: pending.stageId,
    seed: pending.seed,
    requestedExercises: pending.requestedExercises,
  };
  if (pending.requestDigestSha256 !== requestDigest(request)) {
    throw new Error('PENDING_CAMPAIGN_REQUEST_MISMATCH');
  }
  checkpoint = await transition(adapter, checkpoint, 'RECOVERING', 'Reconcile uncertain pure synthetic execution before retry.');
  checkpoint = await transition(adapter, checkpoint, 'TRAINING', 'Replay deterministic synthetic campaign using the same idempotency key.');
  return completePendingCampaign(request, checkpoint, adapter, true);
}

export async function readMiner001TrainingCheckpoint(
  adapter: Miner001DigitalBrainAdapter
): Promise<Miner001DigitalBrainCheckpoint> {
  return loadCheckpoint(adapter);
}

export function requestMiner001ProductionWork(): never {
  throw new Error('PRODUCTION_WORK_ADMISSION_UNAVAILABLE:ORIGINAL_RUNTIME_AND_RESOURCE_AUTHORITY_REQUIRED');
}

export async function executeMiner001CurriculumFixture(
  stageId: Miner001TrainingStage,
  seed = 1,
  requestedExercises = 1
): Promise<{
  stageId: Miner001TrainingStage;
  exerciseEvidence: readonly Miner001ExerciseEvidence[];
  operationCounts: Readonly<Record<string, number>>;
  faultsDetected: readonly string[];
  correctiveExercises: number;
  retainedProcedures: readonly Miner001StoredProcedure[];
}> {
  if (!isTrainingStage(stageId)) throw new RangeError('UNKNOWN_TRAINING_STAGE');
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffff_ffff) throw new RangeError('INVALID_TRAINING_SEED');
  if (!Number.isInteger(requestedExercises) || requestedExercises < 1 || requestedExercises > MINER_001_SYNTHETIC_EXERCISE_BUDGET) {
    throw new RangeError('SYNTHETIC_CAMPAIGN_BOUND');
  }
  const request: Miner001TrainingRequest = {
    campaignPlanId: 'A',
    campaignId: 'curriculum-fixture',
    stageId,
    seed,
    requestedExercises,
  };
  const result = await executeCurriculumExercises(request);
  return {
    stageId,
    exerciseEvidence: Object.freeze(result.exerciseEvidence),
    operationCounts: Object.freeze({ ...result.operationCounts }),
    faultsDetected: Object.freeze(result.faultsDetected),
    correctiveExercises: result.correctiveExercises,
    retainedProcedures: Object.freeze(result.retainedProcedures),
  };
}

export function miner001ExecutableNodeIds(): readonly Miner001NodeId[] {
  return Object.freeze([
    'INPUT_INTERPRETATION',
    'WORD_BIT_REPRESENTATION',
    'ROTATION_PROCESSING',
    'SHIFT_PROCESSING',
    'MODULAR_ADDITION',
    'BOOLEAN_LOGIC',
    'MESSAGE_SCHEDULING',
    'COMPRESSION_ROUNDS',
    'INTERMEDIATE_STATE_VALIDATION',
    'FINAL_DIGEST_VALIDATION',
    'ERROR_DIAGNOSTICS',
    'PERFORMANCE_MEASUREMENT',
    'NONCE_PARTITIONING',
  ]);
}
