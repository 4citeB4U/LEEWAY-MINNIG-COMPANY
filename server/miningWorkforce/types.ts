/*
LEEWAY HEADER — DO NOT REMOVE
REGION: WORKFORCE.MINING.ROSTER
TAG: LEEWAY.MINING.WORKFORCE.DOSSIER.TYPES
5WH:
  WHAT: Define shared source-only dossier, curriculum, and synthetic scenario types for the eight Mining Workforce Pilot employees.
  WHY: Preserve one consistent status and evidence boundary while keeping each employee's mission and training role-specific.
  WHO: LeeWay Mining Company under Creator authority; original Runtime and independent authorities retain execution and qualification.
  WHERE: server/miningWorkforce/types.ts
  WHEN: 2026-12-13
  HOW: Validate dossier stage/scenario references and freeze fixture inputs before consumers render or evaluate them.
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-director-mining, agent-worker-scheduler, agent-compliance-veritas
AUTHORITY: LeeWay Standards R01-R25; fixture evidence cannot authorize, qualify, certify, or dispatch.
LICENSE: PROPRIETARY
*/

export interface MiningWorkforceCurriculumStage {
  id: string;
  title: string;
  competency: string;
  status: 'NOT_STARTED';
}

export interface MiningWorkforceScenario {
  scenarioId: string;
  stageId: string;
  description: string;
  input: Readonly<Record<string, string | number | boolean>>;
  expectedDisposition: string;
}

export interface MiningWorkforceEmployeeInput {
  employeeRecordId: string;
  canonicalId: string;
  badgeCode: string;
  name: string;
  occupation: string;
  departmentId: string;
  departmentName: string;
  supervisor: string;
  sourceMissionId: string;
  proposedModel: string;
  occupationalMission: string;
  sourceAllowedActions: readonly string[];
  proposedTools: readonly string[];
  authorityBoundary: string;
  nonNegotiableBoundaries: readonly string[];
  architecture: readonly {
    component: string;
    responsibility: string;
    authorityState: string;
  }[];
  curriculum: readonly MiningWorkforceCurriculumStage[];
  scenarios: readonly MiningWorkforceScenario[];
}

export interface MiningWorkforceEmployee extends MiningWorkforceEmployeeInput {
  schema: 'leeway.mining.workforce.employee-dossier.v1';
  employeeState: 'PENDING_ENROLLMENT';
  workforceQualificationState: 'NOT_QUALIFIED';
  occupationalQualificationState: 'NOT_QUALIFIED';
  productionExecutionState: 'ORIGINAL_AUTHORITY_REQUIRED';
  modelBindingState: 'PROPOSED_NOT_CONNECTED';
  digitalBrainState: 'NO_CANONICAL_EMPLOYEE_NAMESPACE_READBACK';
  continuumState: 'NO_DURABLE_EMPLOYEE_CHECKPOINT_READBACK';
  veritasState: 'NOT_SUBMITTED';
  receiptState: 'NOT_ISSUED';
  learningAdmission: 'NOT_ADMITTED';
  measuredThroughput: null;
  measuredRevenue: null;
}

export function defineMiningWorkforceEmployee(
  input: MiningWorkforceEmployeeInput
): MiningWorkforceEmployee {
  const stageIds = new Set(input.curriculum.map((stage) => stage.id));
  if (stageIds.size !== input.curriculum.length || stageIds.size === 0) {
    throw new Error(`Mining workforce curriculum stage IDs must be unique and non-empty: ${input.canonicalId}`);
  }
  if (
    input.scenarios.length === 0 ||
    input.scenarios.some((scenario) => !stageIds.has(scenario.stageId))
  ) {
    throw new Error(`Mining workforce scenarios must reference existing stages: ${input.canonicalId}`);
  }

  return Object.freeze({
    schema: 'leeway.mining.workforce.employee-dossier.v1' as const,
    ...input,
    sourceAllowedActions: Object.freeze([...input.sourceAllowedActions]),
    proposedTools: Object.freeze([...input.proposedTools]),
    nonNegotiableBoundaries: Object.freeze([...input.nonNegotiableBoundaries]),
    architecture: Object.freeze(input.architecture.map((item) => Object.freeze({ ...item }))),
    curriculum: Object.freeze(input.curriculum.map((stage) => Object.freeze({ ...stage }))),
    scenarios: Object.freeze(
      input.scenarios.map((scenario) =>
        Object.freeze({ ...scenario, input: Object.freeze({ ...scenario.input }) })
      )
    ),
    employeeState: 'PENDING_ENROLLMENT' as const,
    workforceQualificationState: 'NOT_QUALIFIED' as const,
    occupationalQualificationState: 'NOT_QUALIFIED' as const,
    productionExecutionState: 'ORIGINAL_AUTHORITY_REQUIRED' as const,
    modelBindingState: 'PROPOSED_NOT_CONNECTED' as const,
    digitalBrainState: 'NO_CANONICAL_EMPLOYEE_NAMESPACE_READBACK' as const,
    continuumState: 'NO_DURABLE_EMPLOYEE_CHECKPOINT_READBACK' as const,
    veritasState: 'NOT_SUBMITTED' as const,
    receiptState: 'NOT_ISSUED' as const,
    learningAdmission: 'NOT_ADMITTED' as const,
    measuredThroughput: null,
    measuredRevenue: null,
  });
}
