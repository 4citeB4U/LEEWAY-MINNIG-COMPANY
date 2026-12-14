/*
LEEWAY HEADER — DO NOT REMOVE
REGION: WORKFORCE.MINING.TRAINING
TAG: LEEWAY.MINING.MINER001.MIND
5WH:
  WHAT: Implement bounded executable reference computational nodes and synthetic campaigns.
  WHY: Build executable occupational skills without claiming production execution.
  WHO: LeeWay Mining Company; ChatGPT outside engineering contributor.
  WHERE: server/miner001/executableMind.mjs
  WHEN: 2026-12-13
  HOW: Fixed-width arithmetic, composed SHA reference graph, independent BigInt arithmetic oracle and explicit non-admission.
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-director-mining, agent-lce-orchestrator, agent-compliance-veritas
AUTHORITY: LeeWay Standards R01-R25; original Runtime and LCE retain all production authority.
LICENSE: PROPRIETARY
*/

// Development-only reference implementation. Not a native LCE, pool client, runtime or fallback.
const K = Object.freeze([1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298]);
const IV = Object.freeze([1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225]);
function word(x){if(!Number.isInteger(x)||x<0||x>0xffffffff)throw new RangeError("INVALID_UINT32");return x;}

function count(n){if(!Number.isInteger(n)||n<0||n>32)throw new RangeError("INVALID_BIT_COUNT");return n;}

function rotr(x,n){word(x);count(n);return n===0||n===32?x:((x>>>n)|(x<<(32-n)))>>>0;}

function shr(x,n){word(x);count(n);return n===32?0:x>>>n;}

function add(...xs){if(xs.length<2||xs.length>5)throw new RangeError("INVALID_ADD_ARITY");return xs.reduce((s,x)=>(s+word(x))>>>0,0);}

function xor(...xs){if(xs.length<2||xs.length>3)throw new RangeError("INVALID_XOR_ARITY");return xs.reduce((s,x)=>(s^word(x))>>>0,0);}

function and(x,y){return (word(x)&word(y))>>>0;}

function not(x){return (~word(x))>>>0;}

function choose(x,y,z){return xor(and(x,y),and(not(x),z));}

function majority(x,y,z){return xor(and(x,y),and(x,z),and(y,z));}

function big0(x){return xor(rotr(x,2),rotr(x,13),rotr(x,22));}

function big1(x){return xor(rotr(x,6),rotr(x,11),rotr(x,25));}

function small0(x){return xor(rotr(x,7),rotr(x,18),shr(x,3));}

function small1(x){return xor(rotr(x,17),rotr(x,19),shr(x,10));}

function executeNode(operation,input){
 if(!Array.isArray(input))throw new TypeError("INVALID_NODE_INPUT");
 const operations={ROTR32:[2,rotr],SHR32:[2,shr],ADD32:[2,add],XOR32:[2,xor],AND32:[2,and],NOT32:[1,not],CH32:[3,choose],MAJ32:[3,majority],SIGMA0:[1,big0],SIGMA1:[1,big1],sigma0:[1,small0],sigma1:[1,small1],ADD32_THEN_XOR32:[3,(a,b,c)=>xor(add(a,b),c)]};
 if(!Object.hasOwn(operations,operation))throw new RangeError("UNKNOWN_NODE_OPERATION");
 const [arity,fn]=operations[operation];if(input.length!==arity)throw new RangeError("INVALID_NODE_ARITY");return fn(...input);
}

function schedule(block){
 if(!(block instanceof Uint8Array)||block.length!==64)throw new RangeError("INVALID_BLOCK");
 const w=Array(64);for(let i=0;i<16;i++){const j=i*4;w[i]=((block[j]<<24)|(block[j+1]<<16)|(block[j+2]<<8)|block[j+3])>>>0;}
 for(let i=16;i<64;i++)w[i]=add(small1(w[i-2]),w[i-7],small0(w[i-15]),w[i-16]);return w;
}

function round(state,w,k){
 if(!Array.isArray(state)||state.length!==8)throw new RangeError("INVALID_STATE");
 const [a,b,c,d,e,f,g,h]=state.map(word);
 const t1=add(h,big1(e),choose(e,f,g),k,w),t2=add(big0(a),majority(a,b,c));
 return [add(t1,t2),a,b,c,add(d,t1),e,f,g];
}

function digestBytes(bytes){
 // Bounded single-message reference only; never a production work or nonce-search API.
 if(!(bytes instanceof Uint8Array)||bytes.length>256)throw new RangeError("SYNTHETIC_MESSAGE_BOUND");
 const n=Math.ceil((bytes.length+9)/64)*64,padded=new Uint8Array(n);padded.set(bytes);padded[bytes.length]=128;
 new DataView(padded.buffer).setUint32(n-4,bytes.length*8,false);
 let state=IV.slice();const trace=[];
 for(let offset=0;offset<n;offset+=64){
  const w=schedule(padded.subarray(offset,offset+64));let s=state.slice();const rounds=[];
  for(let i=0;i<64;i++){s=round(s,w[i],K[i]);rounds.push(s.slice());}
  state=state.map((v,i)=>add(v,s[i]));trace.push({schedule:w,rounds,feedForward:state.slice()});
 }
 const output=new Uint8Array(32),view=new DataView(output.buffer);state.forEach((v,i)=>view.setUint32(i*4,v,false));
 return {output,trace};
}

function hex(bytes){return Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");}

function syntheticDigest(bytes,double=false){
 if(typeof double!=="boolean")throw new TypeError("INVALID_DIGEST_MODE");
 const first=digestBytes(bytes);const second=double?digestBytes(first.output):null;
 return {digest:hex(second?second.output:first.output),passes:second?[first.trace,second.trace]:[first.trace],classification:"SYNTHETIC_REFERENCE_ONLY",productionDispatch:false,qualificationState:"NOT_QUALIFIED"};
}

function oracle(operation,inputs){
 const mask=0xffffffffn;const [a,b,c]=inputs.map(BigInt);
 const r=(x,n)=>((x>>n)|(x<<(32n-n)))&mask;
 const f={
 ROTR32:()=>r(a,b),SHR32:()=>a>>b,ADD32:()=>a+b,XOR32:()=>a^b,AND32:()=>a&b,NOT32:()=>mask^a,
 CH32:()=>((a&b)|((mask^a)&c)),MAJ32:()=>((a&b)|(a&c)|(b&c)),
 SIGMA0:()=>r(a,2n)^r(a,13n)^r(a,22n),SIGMA1:()=>r(a,6n)^r(a,11n)^r(a,25n),
 sigma0:()=>r(a,7n)^r(a,18n)^(a>>3n),sigma1:()=>r(a,17n)^r(a,19n)^(a>>10n),
 ADD32_THEN_XOR32:()=>((a+b)&mask)^c};
 return Number(f[operation]()&mask);
}

function runSyntheticCampaign({seed=1,exercises=1000,stage="FUNDAMENTAL_OPERATIONS"}={}){
 word(seed);if(!Number.isInteger(exercises)||exercises<1||exercises>1000)throw new RangeError("CAMPAIGN_BOUND");
 if(!["FUNDAMENTAL_OPERATIONS","COMPUTATIONAL_COMPOSITION"].includes(stage))throw new RangeError("CAMPAIGN_STAGE_UNSUPPORTED");
 const ops=["ROTR32","SHR32","ADD32","XOR32","AND32","NOT32","CH32","MAJ32","SIGMA0","SIGMA1","sigma0","sigma1"];
 let state=seed;const next=()=>state=(Math.imul(state,1664525)+1013904223)>>>0;
 const results=[];const operationCounts={};let passed=0;
 for(let i=0;i<exercises;i++){
  const op=stage==="COMPUTATIONAL_COMPOSITION"?"ADD32_THEN_XOR32":ops[i%ops.length];
  const a=next(),b=next(),c=next();
  const input=["ROTR32","SHR32"].includes(op)?[a,Math.floor(i/ops.length)%33]:["NOT32","SIGMA0","SIGMA1","sigma0","sigma1"].includes(op)?[a]:["CH32","MAJ32","ADD32_THEN_XOR32"].includes(op)?[a,b,c]:[a,b];
  const expected=oracle(op,input),actual=executeNode(op,input),ok=actual===expected;if(ok)passed++;
  operationCounts[op]=(operationCounts[op]??0)+1;
  results.push({index:i,operation:op,input,expected,actual,passed:ok});
 }
 return {employeeId:"LEEWAY-MINER-001",stage,seed,exercises,passed,failed:exercises-passed,operationCounts,results,classification:"SYNTHETIC_REFERENCE_ONLY",nextState:passed===exercises?"EVALUATION_COMPLETE":"FAULTED",qualificationState:"NOT_QUALIFIED",learningAdmission:"NOT_ADMITTED",productionDispatch:false};
}

export { executeNode, syntheticDigest, runSyntheticCampaign };
