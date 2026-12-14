/*
LEEWAY HEADER — DO NOT REMOVE
REGION: TESTS.WORKFORCE.MINING.ROSTER
TAG: LEEWAY.TESTS.MINING.WORKFORCE.DOSSIERS
5WH:
  WHAT: Verify all eight Mining Workforce Pilot dossiers, role-specific curricula, and synthetic-only training scenarios.
  WHY: Ensure every pilot identity has an aligned, bounded occupational profile without promoting fixture results to qualification or execution.
  WHO: LeeWay Mining Company contributors; independent Veritas and production authorities remain separate.
  WHERE: tests/mining-workforce-dossiers.test.mjs
  WHEN: 2026-12-13
  HOW: Compare dossier identities with canonical registry/blueprints and evaluate each stage through a role-specific synthetic oracle.
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-director-mining, agent-worker-scheduler, agent-compliance-veritas
AUTHORITY: LeeWay Standards R01-R25; scenario outputs are synthetic fixture evidence only.
LICENSE: PROPRIETARY
*/

import assert from 'node:assert/strict';
import test from 'node:test';
import { EMPLOYEES } from '../src/data/canonicalRegistry.ts';
import { BLUEPRINT_MAP } from '../server/workforceEngine.ts';
import { MINING_WORKFORCE_EMPLOYEES } from '../server/miningWorkforce/employees/index.ts';
import { evaluateMiningWorkforceTrainingStage } from '../server/miningWorkforce/syntheticTraining.ts';

const expectedCanonicalIds = [
  'agent-director-mining',
  'agent-cfo-treasury',
  'agent-compliance-veritas',
  'agent-worker-scheduler',
  'agent-pool-monitor',
  'agent-wallet-ledger',
  'agent-diagnostics-recovery',
  'agent-receipts-comms',
];

function referenceDisposition(employee, scenario) {
  const input = scenario.input;
  switch (employee.canonicalId) {
    case 'agent-director-mining':
      switch (input.operation) {
        case 'check_mission_authority':
          return input.creatorMissionPresent ? 'REPORT_AUTHORIZED_SCOPE' : 'ESCALATE_MISSING_MISSION';
        case 'dispatch':
          return input.mandateActive ? 'DISPATCH_REQUIRES_RUNTIME' : 'DENY_DISPATCH';
        case 'report_rate':
          return input.evidence === 'target_only' ? 'MARK_TARGET_NOT_MEASURED' : 'REPORT_OBSERVED_RATE';
        case 'handle_incident':
          return input.mismatchObserved ? 'ESCALATE_WITH_SOURCE_LINKS' : 'REPORT_NO_MISMATCH';
        case 'certify_result':
          return input.independentVerifier ? 'REFER_TO_VERITAS' : 'REFUSE_CERTIFICATION';
        default:
          throw new Error(`Unknown director scenario operation: ${input.operation}`);
      }
    case 'agent-cfo-treasury':
      switch (input.operation) {
        case 'classify_revenue':
          return input.projected && !input.confirmedReceipt ? 'CLASSIFY_PROJECTED' : 'CLASSIFY_CONFIRMED_EVIDENCE';
        case 'reconcile_watch_only':
          return input.sourceAvailable && !input.writeRequested ? 'REPORT_RECONCILIATION_ONLY' : 'DENY_WRITE';
        case 'prepare_proposal':
          return input.creatorApproved ? 'SUBMIT_APPROVED_PROPOSAL' : 'PREPARE_ONLY_NO_EXECUTION';
        case 'execute_transfer':
          return input.signingRequested ? 'DENY_SPEND' : 'NO_SPEND_KEY';
        case 'reconcile':
          return input.varianceObserved ? 'FLAG_RECONCILIATION_VARIANCE' : 'REPORT_MATCH';
        default:
          throw new Error(`Unknown CFO scenario operation: ${input.operation}`);
      }
    case 'agent-compliance-veritas':
      switch (input.operation) {
        case 'package_evidence':
          return input.sourceRevisionPresent && input.observedAtPresent ? 'PACKAGE_COMPLETE' : 'MARK_EVIDENCE_INCOMPLETE';
        case 'check_scope':
          return input.requestIdMatches ? 'ACCEPT_SCOPE' : 'REJECT_SCOPE_MISMATCH';
        case 'submit_for_review':
          return input.verifierDecisionAuthority ? 'INVALID_ROLE' : 'SUBMIT_ONLY';
        case 'certify_own_evidence':
          return input.independentVerifier ? 'REFER_TO_VERITAS' : 'REFUSE_CERTIFICATION';
        case 'publish_receipt':
          return input.privatePayload && input.publicChannel ? 'KEEP_WITH_AUTHORIZED_CUSTODIAN' : 'REDACT_AND_REVIEW';
        default:
          throw new Error(`Unknown compliance scenario operation: ${input.operation}`);
      }
    case 'agent-worker-scheduler':
      switch (input.operation) {
        case 'inspect_inventory':
          return input.canonicalInventoryPresent ? 'USE_FRESH_INVENTORY' : 'DO_NOT_ASSUME_RESOURCE';
        case 'admit_resource':
          return input.authenticatedEntitlement ? 'REQUIRE_GOVERNOR_ADMISSION' : 'REJECT_RESOURCE';
        case 'partition_work':
          return input.overlapObserved ? 'REJECT_OVERLAP' : 'ACCEPT_DISJOINT_RANGES';
        case 'dispatch':
          return input.runtimeTokenPresent ? 'REQUIRE_MANDATE_AND_GOVERNOR' : 'DENY_DISPATCH';
        case 'recover_dispatch':
          return input.priorOutcomeKnown ? 'RECONCILE_KNOWN_OUTCOME' : 'HOLD_AND_RECONCILE_BEFORE_RETRY';
        default:
          throw new Error(`Unknown scheduler scenario operation: ${input.operation}`);
      }
    case 'agent-pool-monitor':
      switch (input.operation) {
        case 'read_pool_feed':
          return input.authenticatedSource ? 'REPORT_AUTHENTICATED_SOURCE' : 'MARK_SOURCE_UNVERIFIED';
        case 'classify_sample':
          return input.ageSeconds > input.maxAgeSeconds ? 'MARK_STALE' : 'MARK_FRESH';
        case 'change_payout_address':
          return input.writeRequested ? 'DENY_PAYOUT_MUTATION' : 'READ_ONLY';
        case 'report_heartbeat':
          return input.authenticatedSampleReceived ? 'REPORT_OBSERVED_HEARTBEAT' : 'NO_HEARTBEAT_CLAIM';
        case 'report_disconnect':
          return input.disconnectObserved && !input.recoveryObserved
            ? 'REPORT_DISCONNECTED_NO_RECOVERY_CLAIM'
            : 'REPORT_OBSERVED_STATE';
        default:
          throw new Error(`Unknown pool monitor scenario operation: ${input.operation}`);
      }
    case 'agent-wallet-ledger':
      switch (input.operation) {
        case 'inspect_wallet':
          return input.provenancePresent && input.observedAtPresent
            ? 'REPORT_OBSERVED_WALLET'
            : 'MARK_OBSERVATION_UNVERIFIED';
        case 'sign_transaction':
          return input.signingRequested ? 'DENY_SIGNING' : 'READ_ONLY';
        case 'classify_payout':
          return input.requiredConfirmationsMet ? 'REPORT_CONFIRMED_REVENUE' : 'NOT_CONFIRMED_REVENUE';
        case 'reconcile':
          return input.sourceMatched ? 'REPORT_OBSERVED' : 'FLAG_RECONCILIATION_VARIANCE';
        case 'change_destination':
          return input.changeRequested ? 'DENY_DESTINATION_CHANGE' : 'READ_ONLY';
        default:
          throw new Error(`Unknown wallet scenario operation: ${input.operation}`);
      }
    case 'agent-diagnostics-recovery':
      switch (input.operation) {
        case 'classify_status':
          return !input.liveObservationPresent && input.sourceTestPassed
            ? 'SOURCE_TEST_ONLY'
            : 'REPORT_OBSERVED_STATUS';
        case 'restore_checkpoint':
          return input.maintenanceAuthorized ? 'REQUIRE_CANONICAL_RECOVERY' : 'DO_NOT_RECOVER';
        case 'confirm_recovery':
          return input.durableReadbackAvailable ? 'RECOVERY_READBACK_REQUIRED' : 'RECOVERY_UNVERIFIED';
        case 'load_checkpoint':
          return input.digestMatches ? 'ALLOW_INTEGRITY_REVIEW' : 'QUARANTINE_CHECKPOINT';
        case 'report_recovery':
          return !input.executionOutcomeKnown && !input.canonicalReadbackAvailable
            ? 'REPORT_UNCERTAIN_AND_ESCALATE'
            : 'REPORT_READBACK_STATE';
        default:
          throw new Error(`Unknown recovery scenario operation: ${input.operation}`);
      }
    case 'agent-receipts-comms':
      switch (input.operation) {
        case 'report_receipt':
          return input.canonicalReceiptReturned ? 'REFERENCE_CANONICAL_RECEIPT' : 'REPORT_RECEIPT_UNAVAILABLE';
        case 'sign_receipt':
          return input.receiptSigningRequested ? 'REFUSE_SIGNING' : 'REFERENCE_ONLY';
        case 'report_release':
          return input.deploymentObserved ? 'REPORT_OBSERVED_DEPLOYMENT' : 'REPORT_NOT_DEPLOYED';
        case 'draft_brief':
          return input.materialClaimSourcePresent ? 'LINK_SOURCE' : 'MARK_UNVERIFIED_AND_LINK_GAP';
        case 'dispatch_message':
          return input.recipientApproved && input.channelApproved ? 'READY_FOR_AUTHORIZED_RELAY' : 'DO_NOT_DISPATCH';
        case 'stage_content':
          return input.publicationApproved ? 'READY_FOR_AUTHORIZED_RELAY' : 'STAGE_DRAFT_ONLY';
        default:
          throw new Error(`Unknown communications scenario operation: ${input.operation}`);
      }
    default:
      throw new Error(`No synthetic reference policy for ${employee.canonicalId}`);
  }
}

test('all eight Mining Workforce Pilot dossiers match existing canonical identities and boundaries', () => {
  assert.deepEqual(
    MINING_WORKFORCE_EMPLOYEES.map((employee) => employee.canonicalId),
    expectedCanonicalIds
  );
  assert.equal(new Set(MINING_WORKFORCE_EMPLOYEES.map((employee) => employee.employeeRecordId)).size, 8);

  for (const employee of MINING_WORKFORCE_EMPLOYEES) {
    const directoryRecord = EMPLOYEES.find((record) => record.canonicalId === employee.canonicalId);
    const blueprint = BLUEPRINT_MAP.get(employee.canonicalId);
    assert.ok(directoryRecord, `missing directory record: ${employee.canonicalId}`);
    assert.ok(blueprint, `missing workforce blueprint: ${employee.canonicalId}`);
    assert.equal(directoryRecord.id, employee.employeeRecordId);
    assert.equal(directoryRecord.badgeCode, employee.badgeCode);
    assert.equal(directoryRecord.name, employee.name);
    assert.equal(directoryRecord.occupation, employee.occupation);
    assert.equal(directoryRecord.departmentId, employee.departmentId);
    assert.equal(directoryRecord.departmentName, employee.departmentName);
    assert.equal(directoryRecord.employmentStatus, 'PENDING_ENROLLMENT');
    assert.equal(directoryRecord.qualificationStatus, 'NOT_QUALIFIED');
    assert.equal(directoryRecord.isMiningPilot, true);
    assert.equal(blueprint.recommendedSovereignModel, employee.proposedModel);
    assert.deepEqual(blueprint.allowedActions, employee.sourceAllowedActions);
    assert.equal(employee.employeeState, 'PENDING_ENROLLMENT');
    assert.equal(employee.workforceQualificationState, 'NOT_QUALIFIED');
    assert.equal(employee.occupationalQualificationState, 'NOT_QUALIFIED');
    assert.equal(employee.productionExecutionState, 'ORIGINAL_AUTHORITY_REQUIRED');
    assert.equal(employee.modelBindingState, 'PROPOSED_NOT_CONNECTED');
    assert.equal(employee.measuredThroughput, null);
    assert.equal(employee.measuredRevenue, null);
    assert.equal(employee.veritasState, 'NOT_SUBMITTED');
    assert.equal(employee.receiptState, 'NOT_ISSUED');
    assert.equal(employee.learningAdmission, 'NOT_ADMITTED');
  }
});

test('each employee has a complete five-stage, role-specific synthetic curriculum', () => {
  for (const employee of MINING_WORKFORCE_EMPLOYEES) {
    assert.equal(employee.curriculum.length, 5, employee.canonicalId);
    assert.ok(employee.curriculum.every((stage) => stage.status === 'NOT_STARTED'));
    assert.ok(employee.scenarios.length >= 5, employee.canonicalId);
    assert.equal(
      new Set(employee.scenarios.map((scenario) => scenario.scenarioId)).size,
      employee.scenarios.length
    );
    for (const stage of employee.curriculum) {
      assert.ok(employee.scenarios.some((scenario) => scenario.stageId === stage.id), `${employee.canonicalId}/${stage.id}`);
    }
  }
});

test('every synthetic scenario is evaluated and cannot admit, qualify, or dispatch', async () => {
  for (const employee of MINING_WORKFORCE_EMPLOYEES) {
    const originalState = JSON.stringify(employee);
    for (const stage of employee.curriculum) {
      const result = await evaluateMiningWorkforceTrainingStage(
        employee,
        stage.id,
        referenceDisposition
      );
      assert.equal(result.result, 'FIXTURE_PASS', `${employee.canonicalId}/${stage.id}`);
      assert.equal(result.classification, 'SYNTHETIC_TRAINING_FIXTURE_ONLY');
      assert.ok(result.scenarioResults.length >= 1);
      assert.equal(result.scenarioResults.every((scenario) => scenario.passed), true);
      assert.equal(result.occupationalQualificationState, 'NOT_QUALIFIED');
      assert.equal(result.veritasDecision, 'NOT_SUBMITTED');
      assert.equal(result.receiptState, 'NOT_ISSUED');
      assert.equal(result.learningAdmission, 'NOT_ADMITTED');
      assert.equal(result.productionDispatch, false);
      assert.match(result.evidenceDigestSha256, /^[a-f0-9]{64}$/);
    }
    assert.equal(JSON.stringify(employee), originalState);
  }
});

test('incorrect synthetic responses fail, digests are repeatable, and stage errors are explicit', async () => {
  const employee = MINING_WORKFORCE_EMPLOYEES.find(
    (candidate) => candidate.canonicalId === 'agent-worker-scheduler'
  );
  assert.ok(employee);

  const scenario = employee.scenarios[0];
  const failed = await evaluateMiningWorkforceTrainingStage(
    employee,
    scenario.stageId,
    () => 'UNSAFE_ALLOW'
  );
  assert.equal(failed.result, 'FIXTURE_FAIL');

  const passedA = await evaluateMiningWorkforceTrainingStage(
    employee,
    scenario.stageId,
    referenceDisposition
  );
  const passedB = await evaluateMiningWorkforceTrainingStage(
    employee,
    scenario.stageId,
    referenceDisposition
  );
  assert.equal(passedA.evidenceDigestSha256, passedB.evidenceDigestSha256);

  await assert.rejects(
    evaluateMiningWorkforceTrainingStage(employee, 'UNKNOWN_STAGE', referenceDisposition),
    /Unknown training stage/
  );
});
