/*
LEEWAY HEADER — DO NOT REMOVE
REGION: WORKFORCE.MINING.TRAINING
TAG: LEEWAY.MINING.MINER001.CURRICULUM.EXECUTION
5WH:
  WHAT: Bind actual reference nodes to the existing synthetic curriculum.
  WHY: Exercise actual reference nodes through the existing curriculum without production admission.
  WHO: LeeWay Mining Company; ChatGPT outside engineering contributor.
  WHERE: server/miner001/curriculumExecution.mjs
  WHEN: 2026-12-13
  HOW: Strict input parsing, deterministic scenario evaluation and non-admitted stage reports.
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-director-mining, agent-lce-orchestrator, agent-compliance-veritas
AUTHORITY: LeeWay Standards R01-R25; original Runtime and LCE retain production authority.
LICENSE: PROPRIETARY
*/
import { executeNode, syntheticDigest } from './executableMind.mjs';
import { MINER_001_CURRICULUM, MINER_001_EMPLOYEE_IDENTITY } from './employee.ts';
import { evaluateMiner001SyntheticTrainingStage } from './syntheticTraining.ts';

function makeEvaluator(executeNode,syntheticDigest){
 const wordOps=new Set(["ROTR32","SHR32","ADD32","XOR32","AND32","NOT32","CH32","MAJ32","SIGMA0","SIGMA1","sigma0","sigma1","ADD32_THEN_XOR32"]);
 const parseWord=x=>{if(typeof x!=="string"||!/^0x[0-9a-fA-F]{8}$/.test(x))throw new RangeError("INVALID_FIXTURE_WORD");return Number.parseInt(x.slice(2),16);};
 const parseCount=x=>{if(typeof x!=="string"||!/^(0|[1-9][0-9]?)$/.test(x)||Number(x)>32)throw new RangeError("INVALID_FIXTURE_COUNT");return Number(x);};
 const parseRange=x=>{const m=/^(0|[1-9][0-9]{0,9})-(0|[1-9][0-9]{0,9})$/.exec(x);if(!m)throw new RangeError("INVALID_RANGE");const a=BigInt(m[1]),b=BigInt(m[2]);if(a>b||b>0xffffffffn)throw new RangeError("INVALID_RANGE");return [a,b];};
 const digest=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
 return function evaluate({operation,input}){
  if(!Array.isArray(input)||input.some(x=>typeof x!=="string"||x.length>512))throw new RangeError("INVALID_FIXTURE_INPUT");
  if(wordOps.has(operation)){
   const args=input.map((x,i)=>i===1&&["ROTR32","SHR32"].includes(operation)?parseCount(x):parseWord(x));
   return "0x"+executeNode(operation,args).toString(16).padStart(8,"0");
  }
  if(operation==="SHA256_UTF8"||operation==="SHA256D_BYTES"){
   if(input.length!==1)throw new RangeError("INVALID_FIXTURE_ARITY");
   if(operation==="SHA256_UTF8")return syntheticDigest(new TextEncoder().encode(input[0])).digest;
   if(!/^(?:[0-9a-fA-F]{2})*$/.test(input[0]))throw new RangeError("INVALID_FIXTURE_HEX");
   const bytes=Uint8Array.from(input[0].match(/../g)??[],x=>Number.parseInt(x,16));
   return syntheticDigest(bytes,true).digest;
  }
  if(input.length!==2)throw new RangeError("INVALID_FIXTURE_ARITY");
  switch(operation){
   case "CORRUPTED_INTERMEDIATE_STATE":
    if(input.some(x=>!x.length))throw new RangeError("INVALID_STATE");
    return input[0]===input[1]?"ACCEPT":"REJECT_AND_QUARANTINE";
   case "OVERLAPPING_NONCE_RANGES":{
    const [a,b]=parseRange(input[0]),[c,d]=parseRange(input[1]);
    return a<=d&&c<=b?"REJECT_OVERLAP":"ACCEPT_DISJOINT";
   }
   case "OPTIMIZATION_OUTPUT_EQUIVALENCE":
    if(!input.every(digest))throw new RangeError("INVALID_DIGEST");
    return input[0]===input[1]?"IDENTICAL_DIGESTS":"REJECT_NON_EQUIVALENT";
   case "DUPLICATE_WORK_IDENTITY":
    if(input.some(x=>!x.trim()||x!==x.trim()))throw new RangeError("INVALID_WORK_IDENTITY");
    return input[0]===input[1]?"REJECT_DUPLICATE":"ACCEPT_UNIQUE";
   default:throw new RangeError("UNKNOWN_FIXTURE_OPERATION");
  }
 };
}

// Expected fixture answers are intentionally not consumed by the evaluator.
export const evaluateMiner001NodeVector = makeEvaluator(executeNode, syntheticDigest);

export async function runMiner001Curriculum() {
 const stages=[];
 for(const stage of MINER_001_CURRICULUM){
  const report=await evaluateMiner001SyntheticTrainingStage(stage.id,evaluateMiner001NodeVector);
  stages.push(report);
  if(report.result!=='FIXTURE_PASS')break;
 }
 const complete=stages.length===MINER_001_CURRICULUM.length&&stages.every(s=>s.result==='FIXTURE_PASS');
 return {employeeId:MINER_001_EMPLOYEE_IDENTITY.employeeId,stages,
  result:complete?'SYNTHETIC_CURRICULUM_PASS':'SYNTHETIC_CURRICULUM_FAIL',
  qualificationState:'NOT_QUALIFIED',productionDispatch:false,
  learningAdmission:'NOT_ADMITTED',receiptState:'NOT_ISSUED',veritasDecision:'NOT_SUBMITTED'};
}
