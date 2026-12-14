/*
LEEWAY HEADER — DO NOT REMOVE
REGION: WORKFORCE.MINING.TRAINING.TESTS
TAG: LEEWAY.MINER001.SYNTHETIC.TRAINING.ENGINE.TESTS
5WH:
  WHAT: Verify Miner-001 synthetic curriculum execution, checkpoint durability, bounded resource use, and recovery.
  WHY: Ensure training evidence is reproducible and cannot qualify or dispatch the employee.
  WHO: LeeWay Mining Company synthetic harness; no production authority.
  WHERE: tests/miner001-training-engine.test.mjs
  WHEN: 2026-12-13
  HOW: Execute each curriculum stage against independent oracles and reopen an atomic file-backed test adapter.
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-director-mining, agent-lce-orchestrator, agent-compliance-veritas
AUTHORITY: Synthetic tests only; original Runtime, Digital Brain, Continuum, Veritas, and Receipt Authority remain unbound.
LICENSE: PROPRIETARY
*/

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import {
  MINER_001_CAMPAIGN_PLAN,
  MINER_001_MAX_ATTEMPTED_SYNTHETIC_EXERCISES,
  MINER_001_SYNTHETIC_EXERCISE_BUDGET,
  executeMiner001CurriculumFixture,
  readMiner001TrainingCheckpoint,
  reconcileMiner001PendingTrainingCampaign,
  requestMiner001ProductionWork,
  runMiner001TrainingCampaign,
  selectMiner001Procedure,
} from '../server/miner001/trainingEngine.ts';
import { MINER_001_CURRICULUM } from '../server/miner001/employee.ts';

function checksum(value) {
  return createHash('sha256').update(JSON.stringify(value), 'utf8').digest('hex');
}

function createFileBackedSyntheticAdapter(directory, options = {}) {
  const filePath = path.join(directory, 'miner001-checkpoint.json');
  let injectedFailureUsed = false;

  async function readSnapshot() {
    let raw;
    try {
      raw = await readFile(filePath, 'utf8');
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return null;
      throw error;
    }
    const envelope = JSON.parse(raw);
    if (checksum(envelope.checkpoint) !== envelope.checkpointSha256) {
      throw new Error('SYNTHETIC_CHECKPOINT_CHECKSUM_MISMATCH');
    }
    return envelope.checkpoint;
  }

  return {
    adapterClassification: 'SYNTHETIC_TEST_ADAPTER',
    filePath,
    async readCheckpoint(employeeId) {
      assert.equal(employeeId, 'LEEWAY-MINER-001');
      return readSnapshot();
    },
    async compareAndSwap(employeeId, expectedRevision, next) {
      assert.equal(employeeId, 'LEEWAY-MINER-001');
      const current = await readSnapshot();
      if (expectedRevision === null) {
        if (current !== null || next.revision !== 0) {
          throw new Error('SYNTHETIC_CHECKPOINT_REVISION_CONFLICT');
        }
      } else if (current?.revision !== expectedRevision || next.revision !== expectedRevision + 1) {
        throw new Error('SYNTHETIC_CHECKPOINT_REVISION_CONFLICT');
      }

      if (options.failNextState === next.state && !injectedFailureUsed) {
        injectedFailureUsed = true;
        throw new Error('SYNTHETIC_PERSISTENCE_INTERRUPTION');
      }

      const envelope = {
        checkpoint: next,
        checkpointSha256: checksum(next),
      };
      const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
      await writeFile(temporaryPath, JSON.stringify(envelope), { encoding: 'utf8', flag: 'wx' });
      await rename(temporaryPath, filePath);
    },
  };
}

async function withTemporaryDirectory(run) {
  const directory = await mkdtemp(path.join(tmpdir(), 'leeway-miner001-test-'));
  try {
    await run(directory);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

test('each of the seven occupational curriculum stages executes bounded independent fixtures', async () => {
  assert.equal(MINER_001_CURRICULUM.length, 7);
  for (const stage of MINER_001_CURRICULUM) {
    const count =
      stage.id === 'SHA256D_SPECIALIZATION'
        ? 9
        : stage.id === 'FAULT_IDENTIFICATION'
          ? 2
          : 2;
    const result = await executeMiner001CurriculumFixture(stage.id, 42, count);
    assert.equal(result.exerciseEvidence.length, count, stage.id);
    assert.ok(result.exerciseEvidence.every((exercise) => exercise.passed), stage.id);
    if (stage.id === 'FAULT_IDENTIFICATION') {
      assert.equal(result.faultsDetected[0], 'INVALID_UINT32');
      assert.equal(result.correctiveExercises, count);
      assert.equal(result.retainedProcedures[0].classification, 'SYNTHETIC_CANDIDATE_NOT_ADMITTED');
    }
  }
});

test('campaign A persists across adapter reopen, is idempotent, and cannot exceed its budget', async () => {
  await withTemporaryDirectory(async (directory) => {
    const request = {
      campaignPlanId: 'A',
      campaignId: 'campaign-a-1000',
      stageId: 'FUNDAMENTAL_OPERATIONS',
      seed: 42,
      requestedExercises: MINER_001_SYNTHETIC_EXERCISE_BUDGET,
    };
    const adapter = createFileBackedSyntheticAdapter(directory);
    const report = await runMiner001TrainingCampaign(request, adapter);
    assert.equal(report.completedExercises, 1_000);
    assert.equal(report.passed, 1_000);
    assert.equal(report.failed, 0);
    assert.equal(report.lifecycleState, 'QUALIFICATION_PENDING');
    assert.equal(report.workforceQualificationState, 'NOT_QUALIFIED');
    assert.equal(report.veritasDecision, 'NOT_SUBMITTED');
    assert.equal(report.learningAdmission, 'NOT_ADMITTED');
    assert.equal(report.productionDispatch, false);
    assert.equal(report.productionHashrateHs, null);

    const reopenedAdapter = createFileBackedSyntheticAdapter(directory);
    const checkpoint = await readMiner001TrainingCheckpoint(reopenedAdapter);
    assert.equal(checkpoint.state, 'QUALIFICATION_PENDING');
    assert.equal(checkpoint.cumulativeSyntheticExercises, 1_000);
    assert.equal(checkpoint.cumulativeAttemptedExercises, 1_000);
    assert.equal(checkpoint.campaigns.length, 1);
    assert.equal(checkpoint.evidenceDigests[0], report.evidenceDigestSha256);

    const replay = await runMiner001TrainingCampaign(request, reopenedAdapter);
    assert.deepEqual(replay, report);
    await assert.rejects(
      runMiner001TrainingCampaign(
        { ...request, campaignId: 'campaign-a-over-budget', requestedExercises: 1 },
        reopenedAdapter
      ),
      /SYNTHETIC_RESOURCE_BUDGET_EXHAUSTED/
    );
    await assert.rejects(
      runMiner001TrainingCampaign(
        {
          campaignPlanId: 'B',
          campaignId: 'campaign-b-unadmitted',
          stageId: 'COMPUTATIONAL_COMPOSITION',
          seed: 42,
          requestedExercises: 1,
        },
        reopenedAdapter
      ),
      /CAMPAIGN_NOT_CURRENTLY_ADMITTED/
    );
    assert.equal(MINER_001_MAX_ATTEMPTED_SYNTHETIC_EXERCISES, 2_000);
    assert.equal(MINER_001_CAMPAIGN_PLAN[0].currentSyntheticExerciseLimit, 1_000);
    assert.equal(MINER_001_CAMPAIGN_PLAN[1].currentSyntheticExerciseLimit, 0);
    assert.equal(MINER_001_CAMPAIGN_PLAN[2].currentSyntheticExerciseLimit, 0);
    assert.equal(MINER_001_CAMPAIGN_PLAN[3].currentSyntheticExerciseLimit, 0);

    const damagedEnvelope = JSON.parse(await readFile(reopenedAdapter.filePath, 'utf8'));
    damagedEnvelope.checkpoint.revision += 1;
    await writeFile(reopenedAdapter.filePath, JSON.stringify(damagedEnvelope), 'utf8');
    await assert.rejects(
      readMiner001TrainingCheckpoint(createFileBackedSyntheticAdapter(directory)),
      /SYNTHETIC_CHECKPOINT_CHECKSUM_MISMATCH/
    );
  });
});

test('interrupted synthetic evidence is reconciled from its durable pending result without duplicate execution', async () => {
  await withTemporaryDirectory(async (directory) => {
    const request = {
      campaignPlanId: 'A',
      campaignId: 'campaign-recovery-1',
      stageId: 'FUNDAMENTAL_OPERATIONS',
      seed: 99,
      requestedExercises: 6,
    };
    const adapter = createFileBackedSyntheticAdapter(directory, { failNextState: 'EVALUATING' });
    await assert.rejects(
      runMiner001TrainingCampaign(request, adapter),
      /SYNTHETIC_PERSISTENCE_INTERRUPTION/
    );

    const reopenedAdapter = createFileBackedSyntheticAdapter(directory);
    const pending = await readMiner001TrainingCheckpoint(reopenedAdapter);
    assert.equal(pending.state, 'TRAINING');
    assert.equal(pending.pendingCampaign?.evaluation?.exerciseEvidence.length, 6);
    assert.equal(pending.cumulativeAttemptedExercises, 6);
    await assert.rejects(
      runMiner001TrainingCampaign(request, reopenedAdapter),
      /UNCERTAIN_SYNTHETIC_EXECUTION_REQUIRES_RECONCILIATION/
    );

    const recovered = await reconcileMiner001PendingTrainingCampaign(
      request.campaignId,
      reopenedAdapter
    );
    assert.equal(recovered.reconciled, true);
    assert.equal(recovered.passed, 6);
    const finalCheckpoint = await readMiner001TrainingCheckpoint(
      createFileBackedSyntheticAdapter(directory)
    );
    assert.equal(finalCheckpoint.state, 'QUALIFICATION_PENDING');
    assert.equal(finalCheckpoint.cumulativeAttemptedExercises, 6);
    assert.ok(finalCheckpoint.eventTrail.some((event) => event.to === 'RECOVERING'));
  });
});

test('production work and unbound Digital Brain adapters fail closed', async () => {
  assert.throws(requestMiner001ProductionWork, /PRODUCTION_WORK_ADMISSION_UNAVAILABLE/);
  assert.equal(
    selectMiner001Procedure({
      productionRequested: true,
      faultObserved: false,
      independentOutputAvailable: true,
    }),
    'BLOCK_PRODUCTION_UNBOUND_AUTHORITY'
  );
  const unboundAdapter = {
    adapterClassification: 'ORIGINAL_DIGITAL_BRAIN',
    async readCheckpoint() {
      throw new Error('Must not read an unqualified production binding.');
    },
    async compareAndSwap() {
      throw new Error('Must not write an unqualified production binding.');
    },
  };
  await assert.rejects(
    runMiner001TrainingCampaign(
      {
        campaignPlanId: 'A',
        campaignId: 'blocked-production-brain',
        stageId: 'FUNDAMENTAL_OPERATIONS',
        seed: 1,
        requestedExercises: 1,
      },
      unboundAdapter
    ),
    /ORIGINAL_DIGITAL_BRAIN_BINDING_NOT_QUALIFIED/
  );
});
