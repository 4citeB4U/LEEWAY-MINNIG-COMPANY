/*
LEEWAY HEADER — DO NOT REMOVE
REGION: WORKFORCE.MINING.TRAINING
TAG: LEEWAY.MINING.MINER001.CURRICULUM.TESTS
5WH:
  WHAT: Verify actual curriculum execution and invalid input rejection.
  WHY: Exercise actual reference nodes through the existing curriculum without production admission.
  WHO: LeeWay Mining Company; ChatGPT outside engineering contributor.
  WHERE: tests/miner001-curriculum-execution.test.mjs
  WHEN: 2026-12-13
  HOW: Run all existing pinned vectors through the reference nodes and test negative cases.
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-director-mining, agent-lce-orchestrator, agent-compliance-veritas
AUTHORITY: LeeWay Standards R01-R25; original Runtime and LCE retain production authority.
LICENSE: PROPRIETARY
*/
import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateMiner001NodeVector, runMiner001Curriculum } from '../server/miner001/curriculumExecution.mjs';
import { MINER_001_TRAINING_VECTORS } from '../server/miner001/syntheticTraining.ts';
test('all seven stages execute the real reference nodes', async()=>{
 const result=await runMiner001Curriculum();
 assert.equal(result.result,'SYNTHETIC_CURRICULUM_PASS');
 assert.equal(result.stages.length,7);
 assert.equal(result.stages.flatMap(s=>s.vectorResults).length,MINER_001_TRAINING_VECTORS.length);
 assert.equal(result.productionDispatch,false);
 assert.equal(result.qualificationState,'NOT_QUALIFIED');
 assert.equal(result.learningAdmission,'NOT_ADMITTED');
});
test('expected answer cannot steer execution',()=>{
 const v=MINER_001_TRAINING_VECTORS[0];
 assert.equal(evaluateMiner001NodeVector({...v,expected:'invented'}),v.expected);
});
test('scenario parser denies malformed inputs and overlapping ranges',()=>{
 const call=(operation,input)=>evaluateMiner001NodeVector({operation,input});
 assert.equal(call('OVERLAPPING_NONCE_RANGES',['0-99','99-200']),'REJECT_OVERLAP');
 assert.equal(call('OVERLAPPING_NONCE_RANGES',['0-99','100-200']),'ACCEPT_DISJOINT');
 for(const [op,args] of [['ROTR32',['0x1','8']],['ROTR32',['0x12345678','33']],['SHA256D_BYTES',['0']],['OVERLAPPING_NONCE_RANGES',['99-0','100-200']],['OVERLAPPING_NONCE_RANGES',['0-4294967296','100-200']],['constructor',['a','b']]])assert.throws(()=>call(op,args));
});
