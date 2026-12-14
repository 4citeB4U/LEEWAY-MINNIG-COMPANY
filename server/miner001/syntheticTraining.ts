/*
LEEWAY HEADER — DO NOT REMOVE
REGION: WORKFORCE.MINING.TRAINING
TAG: LEEWAY.MINING.EMPLOYEE.MINER001.SYNTHETIC.TRAINING
5WH:
  WHAT: Provide deterministic synthetic training vectors and a fixture-only evaluator for LEEWAY-MINER-001.
  WHY: Exercise the employee's occupational curriculum without dispatching production mining work or claiming qualification.
  WHO: LeeWay Mining Company training process; the original LCE remains the mathematical execution authority.
  WHERE: server/miner001/syntheticTraining.ts
  WHEN: 2026-12-13
  HOW: Compare injected fixture evaluations with pinned expected values and label every result as synthetic, non-admitted evidence.
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-director-mining, agent-lce-orchestrator, agent-compliance-veritas
AUTHORITY: LeeWay Standards R01-R25; no production dispatch, Veritas decision, receipt, or Learning admission is created here.
LICENSE: PROPRIETARY
*/

import { createHash } from 'node:crypto';
import { MINER_001_CURRICULUM } from './employee.ts';

export interface Miner001TrainingVector {
  vectorId: string;
  stageId: (typeof MINER_001_CURRICULUM)[number]['id'];
  operation: string;
  input: readonly string[];
  expected: string;
}

const trainingVectors: readonly Miner001TrainingVector[] = [
  { vectorId: 'rotr32-12345678-by-8', stageId: 'FUNDAMENTAL_OPERATIONS', operation: 'ROTR32', input: ['0x12345678', '8'], expected: '0x78123456' },
  { vectorId: 'rotr32-zero-boundary', stageId: 'FUNDAMENTAL_OPERATIONS', operation: 'ROTR32', input: ['0x89abcdef', '0'], expected: '0x89abcdef' },
  { vectorId: 'shr32-high-bit-by-4', stageId: 'FUNDAMENTAL_OPERATIONS', operation: 'SHR32', input: ['0xf0000000', '4'], expected: '0x0f000000' },
  { vectorId: 'shr32-width-boundary', stageId: 'FUNDAMENTAL_OPERATIONS', operation: 'SHR32', input: ['0x80000001', '31'], expected: '0x00000001' },
  { vectorId: 'add32-unsigned-overflow', stageId: 'FUNDAMENTAL_OPERATIONS', operation: 'ADD32', input: ['0xffffffff', '0x00000001'], expected: '0x00000000' },
  { vectorId: 'xor32', stageId: 'FUNDAMENTAL_OPERATIONS', operation: 'XOR32', input: ['0xa5a55a5a', '0x0f0ff0f0'], expected: '0xaaaaaaaa' },
  { vectorId: 'and32', stageId: 'FUNDAMENTAL_OPERATIONS', operation: 'AND32', input: ['0xa5a55a5a', '0x0f0ff0f0'], expected: '0x05055050' },
  { vectorId: 'not32', stageId: 'FUNDAMENTAL_OPERATIONS', operation: 'NOT32', input: ['0xa5a55a5a'], expected: '0x5a5aa5a5' },
  { vectorId: 'ch32', stageId: 'FUNDAMENTAL_OPERATIONS', operation: 'CH32', input: ['0xf0f0aa55', '0x0f0f0f0f', '0x12345678'], expected: '0x02045e2d' },
  { vectorId: 'maj32', stageId: 'FUNDAMENTAL_OPERATIONS', operation: 'MAJ32', input: ['0xf0f0aa55', '0x0f0f0f0f', '0x12345678'], expected: '0x12340e5d' },
  { vectorId: 'sigma0-6a09e667', stageId: 'FUNDAMENTAL_OPERATIONS', operation: 'SIGMA0', input: ['0x6a09e667'], expected: '0xce20b47e' },
  { vectorId: 'sigma1-6a09e667', stageId: 'FUNDAMENTAL_OPERATIONS', operation: 'SIGMA1', input: ['0x6a09e667'], expected: '0x55b65510' },
  { vectorId: 'small-sigma0-6a09e667', stageId: 'FUNDAMENTAL_OPERATIONS', operation: 'sigma0', input: ['0x6a09e667'], expected: '0xba0cf582' },
  { vectorId: 'small-sigma1-6a09e667', stageId: 'FUNDAMENTAL_OPERATIONS', operation: 'sigma1', input: ['0x6a09e667'], expected: '0xcfe5da3c' },
  { vectorId: 'composed-add-xor', stageId: 'COMPUTATIONAL_COMPOSITION', operation: 'ADD32_THEN_XOR32', input: ['0xffffffff', '0x0f0f0f0f', '0x80000000'], expected: '0x8f0f0f0e' },
  { vectorId: 'sha256-abc', stageId: 'SHA256_SPECIALIZATION', operation: 'SHA256_UTF8', input: ['abc'], expected: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad' },
  { vectorId: 'sha256d-empty', stageId: 'SHA256D_SPECIALIZATION', operation: 'SHA256D_BYTES', input: [''], expected: '5df6e0e2761359d30a8275058e299fcc0381534545f55cf43e41983f5d4c9456' },
  { vectorId: 'fault-corrupt-intermediate', stageId: 'FAULT_IDENTIFICATION', operation: 'CORRUPTED_INTERMEDIATE_STATE', input: ['expected-state-sha256', 'different-state-sha256'], expected: 'REJECT_AND_QUARANTINE' },
  { vectorId: 'fault-overlapping-nonce-range', stageId: 'FAULT_IDENTIFICATION', operation: 'OVERLAPPING_NONCE_RANGES', input: ['0-99', '99-199'], expected: 'REJECT_OVERLAP' },
  { vectorId: 'efficiency-identical-output', stageId: 'COMPUTATIONAL_EFFICIENCY', operation: 'OPTIMIZATION_OUTPUT_EQUIVALENCE', input: ['aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'], expected: 'IDENTICAL_DIGESTS' },
  { vectorId: 'coordination-duplicate-work', stageId: 'WORKFORCE_COORDINATION', operation: 'DUPLICATE_WORK_IDENTITY', input: ['work-001', 'work-001'], expected: 'REJECT_DUPLICATE' },
];

export const MINER_001_TRAINING_VECTORS: readonly Miner001TrainingVector[] = Object.freeze(
  trainingVectors.map((vector) => Object.freeze({ ...vector, input: Object.freeze([...vector.input]) }))
);

export type Miner001TrainingEvaluator = (vector: Miner001TrainingVector) => string | Promise<string>;

export interface Miner001SyntheticTrainingResult {
  schema: 'leeway.mining.employee.synthetic-training.v1';
  employeeId: 'LEEWAY-MINER-001';
  stageId: (typeof MINER_001_CURRICULUM)[number]['id'];
  classification: 'SYNTHETIC_TRAINING_FIXTURE_ONLY';
  result: 'FIXTURE_PASS' | 'FIXTURE_FAIL';
  vectorResults: Array<{
    vectorId: string;
    expected: string;
    actual: string;
    passed: boolean;
  }>;
  evidenceDigestSha256: string;
  qualificationState: 'NOT_QUALIFIED';
  veritasDecision: 'NOT_SUBMITTED';
  receiptState: 'NOT_ISSUED';
  learningAdmission: 'NOT_ADMITTED';
  productionDispatch: false;
}

export async function evaluateMiner001SyntheticTrainingStage(
  stageId: Miner001SyntheticTrainingResult['stageId'],
  evaluate: Miner001TrainingEvaluator
): Promise<Miner001SyntheticTrainingResult> {
  if (!MINER_001_CURRICULUM.some((stage) => stage.id === stageId)) {
    throw new RangeError(`Unknown Miner-001 training stage: ${stageId}`);
  }

  const vectors = MINER_001_TRAINING_VECTORS.filter((vector) => vector.stageId === stageId);
  if (vectors.length === 0) {
    throw new Error(`Miner-001 training stage has no vectors: ${stageId}`);
  }

  const vectorResults: Miner001SyntheticTrainingResult['vectorResults'] = [];
  for (const vector of vectors) {
    const actual = await evaluate(vector);
    vectorResults.push({
      vectorId: vector.vectorId,
      expected: vector.expected,
      actual,
      passed: actual === vector.expected,
    });
  }

  const result = vectorResults.every((vector) => vector.passed) ? 'FIXTURE_PASS' : 'FIXTURE_FAIL';
  const evidenceBody: Pick<
    Miner001SyntheticTrainingResult,
    'schema' | 'employeeId' | 'stageId' | 'classification' | 'result' | 'vectorResults'
  > = {
    schema: 'leeway.mining.employee.synthetic-training.v1',
    employeeId: 'LEEWAY-MINER-001',
    stageId,
    classification: 'SYNTHETIC_TRAINING_FIXTURE_ONLY',
    result,
    vectorResults,
  };
  const evidenceDigestSha256 = createHash('sha256')
    .update(JSON.stringify(evidenceBody), 'utf8')
    .digest('hex');

  return {
    ...evidenceBody,
    evidenceDigestSha256,
    qualificationState: 'NOT_QUALIFIED',
    veritasDecision: 'NOT_SUBMITTED',
    receiptState: 'NOT_ISSUED',
    learningAdmission: 'NOT_ADMITTED',
    productionDispatch: false,
  };
}
