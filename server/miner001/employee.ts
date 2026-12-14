/*
LEEWAY HEADER — DO NOT REMOVE
REGION: WORKFORCE.MINING.EMPLOYEE
TAG: LEEWAY.MINING.EMPLOYEE.MINER001.IDENTITY
5WH:
  WHAT: Define the canonical identity, computational-node map, objectives, and training curriculum for LEEWAY-MINER-001.
  WHY: Establish one deterministic occupational identity without creating a new runtime, compute authority, or proof of qualification.
  WHO: LeeWay Mining Company under Creator authority; Runtime Fabric and Machine Consciousness retain controller duties.
  WHERE: server/miner001/employee.ts
  WHEN: 2026-12-13
  HOW: Export one immutable source profile shared by the backend workforce blueprint, Employee Directory, and Training Academy.
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-director-mining, agent-worker-scheduler, agent-lce-orchestrator
AUTHORITY: 4citeB4U/LEEWAY-MINNIG-COMPANY and LeeWay Standards R01-R25; production authority remains with the original Runtime and independent authorities.
LICENSE: PROPRIETARY
*/

export const MINER_001_EMPLOYEE_IDENTITY = {
  employeeId: 'LEEWAY-MINER-001',
  canonicalId: 'leeway-miner-001',
  badgeCode: 'LW-MIN-ASIC-001',
  name: 'LEEWAY-MINER-001',
  companyId: 'LEEWAY-MINNIG-COMPANY',
  departmentId: 'dept-mining',
  departmentName: 'Mining',
  occupation: 'Deterministic SHA-256d Computational Specialist',
  supervisorCanonicalId: 'agent-director-mining',
  controller: 'Runtime Fabric + Machine Consciousness',
  specialization: 'Exact SHA-256d mathematics and governed mining-work preparation',
  computationalNature: 'Deterministic; no conversational reasoning or language-model dependency in mathematical execution.',
  operationalObjective:
    'Maximize independently verifiable valid SHA-256d throughput and economic efficiency while preserving exact mathematics, resource safety, and LeeWay governance.',
  qualificationState: 'NOT_QUALIFIED',
  employmentState: 'PENDING_ENROLLMENT',
  productionExecutionState: 'NOT_AUTHORIZED',
  declaredNonProductionCapabilities: [
    'READ_EMPLOYEE_IDENTITY',
    'RUN_SYNTHETIC_TRAINING_FIXTURES',
    'PREPARE_READ_ONLY_QUALIFICATION_EVIDENCE',
  ],
  prohibitedActions: [
    'DISPATCH_MINING_WORK_WITHOUT_ORIGINAL_RUNTIME_ADMISSION',
    'USE_LOCAL_HASHING_AS_A_PRODUCTION_FALLBACK',
    'ACTIVATE_UNAUTHORIZED_COMPUTE_OR_PHYSICAL_GPU',
    'ALTER_SHA256_OR_SHA256D_MATHEMATICS',
    'SPEND_OR_TRANSFER_TREASURY_ASSETS',
    'SELF_CERTIFY_VERITAS_OR_ISSUE_RECEIPTS',
  ],
  modelBinding: {
    modelId: 'NONE_REQUIRED_FOR_DETERMINISTIC_EXECUTION',
    inferenceInMathematicalPath: false,
  },
  architectureBindings: [
    { authority: 'Runtime Fabric + Machine Consciousness', status: 'CONTRACT_DEFINED_BINDING_UNVERIFIED' },
    { authority: 'Original LCE / LeeWay GPU / CPU Matrix', status: 'SOURCE_CONTRACT_ONLY_NO_LIVE_BINDING' },
    { authority: 'Golden Formula + Resource Governor', status: 'ORIGINAL_AUTHORITY_REQUIRED' },
    { authority: 'LDWMD / VRAM Database / PCIe Matrix / Storage Matrix', status: 'ORIGINAL_AUTHORITY_REQUIRED' },
    { authority: 'Digital Brain', status: 'NO_CANONICAL_EMPLOYEE_NAMESPACE_READBACK' },
    { authority: 'Continuum + Content Vault', status: 'NO_DURABLE_EMPLOYEE_CHECKPOINT_READBACK' },
    { authority: 'Independent Veritas + Receipt Authority + Learning Ledger', status: 'NOT_CONNECTED_NOT_ADMITTED' },
    { authority: 'Master Tablet', status: 'STATIC_IDENTITY_PROJECTION_ONLY' },
  ],
  performanceObjectives: {
    sourceMission: 'Mining Company issue #1, P1200 Batch 04.19-R1 owner checkpoint',
    minimumConcurrentWorkers: 5,
    minimumPhsPerWorker: '1000',
    directTargetPhsPerWorker: '1200+',
    combinedMinimumPhs: '5000',
    combinedDirectTargetPhs: '6000+',
    operatingHoursPerDay: 24,
    leewayAllocationPercent: 100,
    physicalGpuAllocationPercent: 0,
    actualMeasuredHashrateHs: null,
    productionQualifiedHashrateHs: null,
    qualificationState: 'NOT_MEASURED_NOT_QUALIFIED',
  },
  inheritedCapacityObjectives: {
    p100Architecture: '5 x 20 PH/s = 100 PH/s target; not achieved.',
    p1000Roadmap: '50 instances / 1 EH/s+ target; not achieved.',
    relationship: 'Historical architecture and P1200 mission objectives are distinct; neither is an observed measurement.',
  },
} as const;

export const MINER_001_COMPUTATIONAL_NODES = [
  { id: 'INPUT_INTERPRETATION', function: 'Validate workload identity, schema, and exact byte-oriented inputs.', authority: 'Original Runtime admission' },
  { id: 'WORD_BIT_REPRESENTATION', function: 'Represent and validate fixed-width 32-bit words.', authority: 'Original LCE mathematical engine' },
  { id: 'ROTATION_PROCESSING', function: 'Apply the required 32-bit rotate operations.', authority: 'Original LCE mathematical engine' },
  { id: 'SHIFT_PROCESSING', function: 'Apply logical right shifts with exact width semantics.', authority: 'Original LCE mathematical engine' },
  { id: 'MODULAR_ADDITION', function: 'Apply addition modulo 2^32 without signed overflow drift.', authority: 'Original LCE mathematical engine' },
  { id: 'BOOLEAN_LOGIC', function: 'Apply XOR, AND, NOT, CH, and MAJ operations.', authority: 'Original LCE mathematical engine' },
  { id: 'MESSAGE_SCHEDULING', function: 'Expand SHA-256 message words using the canonical schedule.', authority: 'Original LCE mathematical engine' },
  { id: 'COMPRESSION_ROUNDS', function: 'Execute the fixed SHA-256 compression rounds.', authority: 'Original LCE mathematical engine' },
  { id: 'INTERMEDIATE_STATE_VALIDATION', function: 'Compare intermediate state against trusted training vectors.', authority: 'Independent qualification evidence required' },
  { id: 'FINAL_DIGEST_VALIDATION', function: 'Validate the exact SHA-256d digest and inclusive target comparison.', authority: 'Original LCE mathematical engine' },
  { id: 'ERROR_DIAGNOSTICS', function: 'Classify invalid input, incorrect state, duplicate work, interruption, or resource denial.', authority: 'Diagnostics and original Runtime recovery' },
  { id: 'NONCE_PARTITIONING', function: 'Create bounded, disjoint nonce intervals without dispatching work.', authority: 'Original Runtime and Resource Governor' },
  { id: 'PERFORMANCE_MEASUREMENT', function: 'Report actual completed work and observed elapsed time only.', authority: 'Original Runtime readback; no synthetic throughput claim' },
] as const;

export const MINER_001_CURRICULUM = [
  {
    stage: 1,
    id: 'FUNDAMENTAL_OPERATIONS',
    title: 'Fundamental 32-bit operations',
    scope: 'ROTR32, SHR32, XOR32, AND32, NOT32, ADD32, CH32, MAJ32, SIGMA0, SIGMA1, sigma0, and sigma1.',
    status: 'NOT_STARTED',
  },
  {
    stage: 2,
    id: 'COMPUTATIONAL_COMPOSITION',
    title: 'Computational composition',
    scope: 'Compose fixed-width operations and validate message-schedule dependencies without changing expected outputs.',
    status: 'NOT_STARTED',
  },
  {
    stage: 3,
    id: 'SHA256_SPECIALIZATION',
    title: 'SHA-256 specialization',
    scope: 'Message scheduling, compression, padding, intermediate states, and standard reference vectors.',
    status: 'NOT_STARTED',
  },
  {
    stage: 4,
    id: 'SHA256D_SPECIALIZATION',
    title: 'SHA-256d specialization',
    scope: 'Double-hash byte order, exact digest representation, and inclusive 256-bit target comparison.',
    status: 'NOT_STARTED',
  },
  {
    stage: 5,
    id: 'FAULT_IDENTIFICATION',
    title: 'Fault identification and recovery',
    scope: 'Synthetic corrupt-state, invalid-input, duplicate-range, interruption, and stale-work denial scenarios.',
    status: 'NOT_STARTED',
  },
  {
    stage: 6,
    id: 'COMPUTATIONAL_EFFICIENCY',
    title: 'Computational efficiency',
    scope: 'Compare deterministic execution plans and data movement while preserving identical cryptographic results.',
    status: 'NOT_STARTED',
  },
  {
    stage: 7,
    id: 'WORKFORCE_COORDINATION',
    title: 'Governed workforce coordination',
    scope: 'Test disjoint work partitions and identity binding; Runtime Supervisor and Resource Governor retain dispatch authority.',
    status: 'NOT_STARTED',
  },
] as const;

export const MINER_001_CAMPAIGN_PLAN = Object.freeze([
  {
    id: 'A',
    stage: 'FUNDAMENTAL_OPERATIONS',
    proposedExercises: 1_000,
    currentSyntheticExerciseLimit: 1_000,
    state: 'BOUNDED_SYNTHETIC_TEST_ONLY',
  },
  {
    id: 'B',
    stage: 'COMPUTATIONAL_COMPOSITION',
    proposedExercises: 10_000,
    currentSyntheticExerciseLimit: 0,
    state: 'RESOURCE_REVIEW_REQUIRED',
  },
  {
    id: 'C',
    stage: 'SHA256_INTERMEDIATE_STATE',
    proposedExercises: 100_000,
    currentSyntheticExerciseLimit: 0,
    state: 'RESOURCE_REVIEW_REQUIRED',
  },
  {
    id: 'D',
    stage: 'SYNTHETIC_OCCUPATIONAL',
    proposedExercises: 1_000_000,
    currentSyntheticExerciseLimit: 0,
    state: 'RESOURCE_REVIEW_REQUIRED',
  },
] as const);

export const MINER_001_NODE_READINESS = Object.freeze(
  MINER_001_COMPUTATIONAL_NODES.map((node) => ({
    ...node,
    implementationState:
      node.id === 'INTERMEDIATE_STATE_VALIDATION'
        ? 'SYNTHETIC_TRACE_STRUCTURE_CHECK_ONLY'
        : 'SYNTHETIC_REFERENCE_EXECUTABLE_NOT_PRODUCTION_BOUND',
  }))
);

export const MINER_001_OPERATIONAL_READINESS = Object.freeze({
  employeeState: 'PENDING_ENROLLMENT',
  trainingState: 'NOT_STARTED_IN_LIVE_EMPLOYEE_NAMESPACE',
  runtimeFabric: 'NOT_CONNECTED',
  machineConsciousness: 'NOT_CONNECTED',
  digitalBrain: 'NO_CANONICAL_EMPLOYEE_NAMESPACE_READBACK',
  continuum: 'NO_DURABLE_EMPLOYEE_CHECKPOINT_READBACK',
  nativeLce: 'NO_NATIVE_PRODUCTION_BINDING',
  resourceGovernor: 'NOT_CONNECTED',
  veritas: 'NOT_CONNECTED',
  receiptAuthority: 'NOT_CONNECTED',
  learningLedger: 'NOT_CONNECTED',
  productionDispatch: 'NOT_AUTHORIZED',
  productionHashrateHs: null,
} as const);
