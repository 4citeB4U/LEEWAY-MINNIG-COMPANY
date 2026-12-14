/*
LEEWAY HEADER — DO NOT REMOVE
REGION: WORKFORCE.MINING.TRAINING
TAG: LEEWAY.MINING.WORKFORCE.SYNTHETIC.TRAINING
5WH:
  WHAT: Evaluate synthetic occupational scenarios for the eight Mining Workforce Pilot employee profiles.
  WHY: Exercise role-specific decision fixtures without claiming employee training, qualification, authority, or live work.
  WHO: LeeWay Mining Company training fixtures; production and independent authorities remain separate.
  WHERE: server/miningWorkforce/syntheticTraining.ts
  WHEN: 2026-12-13
  HOW: Accept an injected scenario evaluator, compare exact dispositions, hash a stable result, and hard-code non-admission states.
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-director-mining, agent-worker-scheduler, agent-compliance-veritas
AUTHORITY: LeeWay Standards R01-R25; no production dispatch, Veritas decision, receipt, or Learning admission is created here.
LICENSE: PROPRIETARY
*/

import { createHash } from 'node:crypto';
import type { MiningWorkforceEmployee, MiningWorkforceScenario } from './types.ts';

export type MiningWorkforceScenarioEvaluator = (
  employee: MiningWorkforceEmployee,
  scenario: MiningWorkforceScenario
) => string | Promise<string>;

export interface MiningWorkforceTrainingResult {
  schema: 'leeway.mining.workforce.synthetic-training.v1';
  employeeId: string;
  canonicalId: string;
  stageId: string;
  classification: 'SYNTHETIC_TRAINING_FIXTURE_ONLY';
  result: 'FIXTURE_PASS' | 'FIXTURE_FAIL';
  scenarioResults: Array<{
    scenarioId: string;
    expected: string;
    actual: string;
    passed: boolean;
  }>;
  evidenceDigestSha256: string;
  occupationalQualificationState: 'NOT_QUALIFIED';
  veritasDecision: 'NOT_SUBMITTED';
  receiptState: 'NOT_ISSUED';
  learningAdmission: 'NOT_ADMITTED';
  productionDispatch: false;
}

export async function evaluateMiningWorkforceTrainingStage(
  employee: MiningWorkforceEmployee,
  stageId: string,
  evaluate: MiningWorkforceScenarioEvaluator
): Promise<MiningWorkforceTrainingResult> {
  const stage = employee.curriculum.find((candidate) => candidate.id === stageId);
  if (!stage) {
    throw new RangeError(`Unknown training stage "${stageId}" for ${employee.canonicalId}`);
  }
  const scenarios = employee.scenarios.filter((scenario) => scenario.stageId === stageId);
  if (scenarios.length === 0) {
    throw new Error(`No synthetic scenarios for "${stageId}" on ${employee.canonicalId}`);
  }

  const scenarioResults: MiningWorkforceTrainingResult['scenarioResults'] = [];
  for (const scenario of scenarios) {
    const actual = await evaluate(employee, scenario);
    scenarioResults.push({
      scenarioId: scenario.scenarioId,
      expected: scenario.expectedDisposition,
      actual,
      passed: actual === scenario.expectedDisposition,
    });
  }

  const result = scenarioResults.every((scenario) => scenario.passed)
    ? 'FIXTURE_PASS'
    : 'FIXTURE_FAIL';
  const evidenceBody: Pick<
    MiningWorkforceTrainingResult,
    'schema' | 'employeeId' | 'canonicalId' | 'stageId' | 'classification' | 'result' | 'scenarioResults'
  > = {
    schema: 'leeway.mining.workforce.synthetic-training.v1' as const,
    employeeId: employee.employeeRecordId,
    canonicalId: employee.canonicalId,
    stageId,
    classification: 'SYNTHETIC_TRAINING_FIXTURE_ONLY',
    result,
    scenarioResults,
  };
  const evidenceDigestSha256 = createHash('sha256')
    .update(JSON.stringify(evidenceBody), 'utf8')
    .digest('hex');

  return {
    ...evidenceBody,
    evidenceDigestSha256,
    occupationalQualificationState: 'NOT_QUALIFIED',
    veritasDecision: 'NOT_SUBMITTED',
    receiptState: 'NOT_ISSUED',
    learningAdmission: 'NOT_ADMITTED',
    productionDispatch: false,
  };
}
