/*
LEEWAY HEADER — DO NOT REMOVE
REGION: WORKFORCE.MINING.TRAINING
TAG: LEEWAY.MINING.MINER001.TESTS
5WH:
  WHAT: Test actual reference-node execution and bounded campaigns.
  WHY: Build executable occupational skills without claiming production execution.
  WHO: LeeWay Mining Company; ChatGPT outside engineering contributor.
  WHERE: tests/miner001-mind.test.mjs
  WHEN: 2026-12-13
  HOW: Independent Node crypto comparison, fixed intermediate state and denial cases.
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-director-mining, agent-lce-orchestrator, agent-compliance-veritas
AUTHORITY: LeeWay Standards R01-R25; original Runtime and LCE retain all production authority.
LICENSE: PROPRIETARY
*/

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { executeNode, syntheticDigest, runSyntheticCampaign } from '../server/miner001/executableMind.mjs';
import {
  executeMiner001BlockHeaderGraph,
  executeMiner001Node,
} from '../server/miner001/computationalGraph.ts';
import {
  sha256dReference,
  toLowerHex,
} from '../server/miner001/referenceOracle.ts';

test('Miner-001 executes 1000 generated fundamental exercises against BigInt oracle', () => {
 const report=runSyntheticCampaign({seed:42});
 assert.equal(report.passed,1000);
 assert.equal(report.failed,0);
 assert.equal(Object.keys(report.operationCounts).length,12);
 assert.equal(report.qualificationState,'NOT_QUALIFIED');
 assert.equal(report.productionDispatch,false);
});
test('Miner-001 executes 1000 composed exercises and is reproducible', () => {
 const input={seed:42,stage:'COMPUTATIONAL_COMPOSITION'};
 const a=runSyntheticCampaign(input);
 assert.equal(a.passed,1000);
 assert.deepEqual(a,runSyntheticCampaign(input));
 assert.equal(a.learningAdmission,'NOT_ADMITTED');
});
test('Miner-001 graph matches independent SHA256 and SHA256d for padding boundaries', () => {
 for(const size of [0,1,3,55,56,63,64,65,119,120,128,255,256]){
  const bytes=Uint8Array.from({length:size},(_,i)=>(i*73+size)&255);
  const first=createHash('sha256').update(bytes).digest();
  const second=createHash('sha256').update(first).digest('hex');
  assert.equal(syntheticDigest(bytes).digest,first.toString('hex'));
  assert.equal(syntheticDigest(bytes,true).digest,second);
 }
});
test('Miner-001 abc intermediate schedule and first round are explicit', () => {
 const r=syntheticDigest(Uint8Array.of(97,98,99));
 assert.equal(r.digest,'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
 assert.equal(r.passes[0][0].schedule[0],0x61626380);
 assert.equal(r.passes[0][0].schedule[15],24);
 assert.equal(r.passes[0][0].rounds[0][0],0x5d6aebcd);
 assert.equal(r.passes[0][0].rounds.length,64);
});
test('Miner-001 rejects invalid words, counts, operations, arity and bounds', () => {
 assert.equal(executeNode('SHR32',[0xffffffff,32]),0);
 assert.equal(executeNode('ROTR32',[0x87654321,32]),0x87654321);
 assert.equal(executeNode('ADD32',[0xffffffff,1]),0);
 for(const [op,input] of [['ADD32',[-1,0]],['ADD32',[1.2,0]],['ADD32',[0x100000000,0]],['ROTR32',[1,33]],['constructor',[]],['NOT32',[1,2]]])assert.throws(()=>executeNode(op,input));
 assert.throws(()=>syntheticDigest(new Uint8Array(257)));
 assert.throws(()=>runSyntheticCampaign({exercises:1001}));
 assert.throws(()=>runSyntheticCampaign({stage:'PRODUCTION'}));
});

test('block-header graph verifies the SHA-256d digest and inclusive Bitcoin target independently', () => {
 const header=Buffer.from('0100000000000000000000000000000000000000000000000000000000000000000000003ba3edfd7a7b12b27ac72c3e67768f617fc81bc3888a51323a9fb8aa4b1e5e4a29ab5f49ffff001d1dac2b7c','hex');
 const digestBytes=sha256dReference(header);
 const digestHex=toLowerHex(digestBytes);
 assert.equal(header.length,80);
 assert.equal(digestHex,'6fe28c0ab6f1b372c1a6a246ae63f74f931e8365e15a089c68d6190000000000');
 const target=Array.from(digestBytes).reverse().map(byte=>byte.toString(16).padStart(2,'0')).join('');
 const equalTarget=executeMiner001BlockHeaderGraph(header,target);
 assert.equal(equalTarget.digestHex,digestHex);
 assert.equal(equalTarget.targetSatisfied,true);
 const lowerTarget=(BigInt(`0x${target}`)-1n).toString(16).padStart(64,'0');
 assert.equal(executeMiner001BlockHeaderGraph(header,lowerTarget).targetSatisfied,false);
 assert.ok(equalTarget.nodeEvidence.some((item)=>item.nodeId==='FINAL_DIGEST_VALIDATION'));
});

test('graph trace validation is structural, while nonce partitions remain valid at uint32 max', () => {
 const validation=executeMiner001Node('INTERMEDIATE_STATE_VALIDATION',{
  schedule:[Array(64).fill(0)],
  rounds:[Array.from({length:64},()=>Array(8).fill(0))],
 });
 assert.equal(validation.valid,true);
 assert.equal(validation.validation,'TRACE_STRUCTURE_ONLY_NOT_INDEPENDENT_MATHEMATICAL_VERIFICATION');
 assert.throws(()=>executeMiner001Node('INTERMEDIATE_STATE_VALIDATION',{schedule:[],rounds:[]}),/INVALID_TRACE_STRUCTURE/);

 const header=Buffer.from('0100000000000000000000000000000000000000000000000000000000000000000000003ba3edfd7a7b12b27ac72c3e67768f617fc81bc3888a51323a9fb8aa4b1e5e4a29ab5f49ffff001dffffffff','hex');
 const graph=executeMiner001BlockHeaderGraph(header);
 assert.equal(graph.headerByteLength,80);
 assert.equal(graph.digestHex,toLowerHex(sha256dReference(header)));
 const partitions=executeMiner001Node('NONCE_PARTITIONING',{
  startNonce:0xffffffff,
  endNonce:0xffffffff,
  workerCount:1,
 });
 assert.deepEqual(partitions,[{workerIndex:0,startNonce:'4294967295',endNonce:'4294967295'}]);
});
