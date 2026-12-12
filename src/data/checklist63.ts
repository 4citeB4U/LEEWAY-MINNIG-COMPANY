/*
LEEWAY HEADER — DO NOT REMOVE
REGION: DATA.GOVERNANCE.CHECKLIST
TAG: LEEWAY.WORKFORCE.CHECKLIST.DATA
5WH:
  WHAT: Canonical 63-item, 9-phase implementation acceptance checklist registry
  WHY: Preserve exact constitutional acceptance milestones without inflating production completion before Independent Veritas approval
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: src/data/checklist63.ts
  WHEN: 2026-12-12
  HOW: Exports typed checklist phases and acceptance items referenced by UI views and automated governance tests
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-compliance-veritas
AUTHORITY: Leonard Lee — The Creator; Independent Veritas (External)
LICENSE: PROPRIETARY
*/

import type { ChecklistItem, TrackStatus } from '../types/workforce.ts';

export const CHECKLIST_PHASES = [
  { roman: 'I', name: 'Canonical workforce discovery', count: 6 },
  { roman: 'II', name: 'Employee identity and authority', count: 6 },
  { roman: 'III', name: 'Intelligence and skills', count: 6 },
  { roman: 'IV', name: 'Autonomous employment', count: 7 },
  { roman: 'V', name: 'Employee education', count: 7 },
  { roman: 'VI', name: 'Mining workforce pilot', count: 8 },
  { roman: 'VII', name: 'Master Tablet integration', count: 7 },
  { roman: 'VIII', name: 'Company-wide expansion', count: 8 },
  { roman: 'IX', name: 'External employment and production', count: 8 },
];

function item(
  id: number,
  phaseRoman: string,
  phase: string,
  title: string,
  acceptanceCriteria: string,
  interfaceStatus: TrackStatus,
  componentQualStatus: TrackStatus,
  liveIntegrationStatus: TrackStatus,
  operationalExecStatus: TrackStatus,
  productionAcceptanceStatus: TrackStatus,
  evidenceNote: string
): ChecklistItem {
  return {
    id,
    phaseRoman,
    phase,
    title,
    acceptanceCriteria,
    interfaceStatus,
    componentQualStatus,
    liveIntegrationStatus,
    operationalExecStatus,
    productionAcceptanceStatus,
    evidenceNote,
  };
}

export const ACCEPTANCE_CHECKLIST_63: ChecklistItem[] = [
  // === Phase I — Canonical workforce discovery (6) ===
  item(1, 'I', 'Canonical workforce discovery',
    'Complete mandatory first-read of all canonical LeeWay governance repositories',
    'LeeWay-Standards, LeeWay-Engineering, LeeWay-Agent-Skills, Receipt-Authority, and LeeWay-Agent-Virtual-Tablet read in full with commits and digests logged.',
    'DONE', 'IN_PROGRESS', 'BLOCKED', 'BLOCKED', 'BLOCKED',
    '3 public repos read in full with SHA-256 digests; LeeWay-Engineering and Receipt-Authority private repos ACCESS_BLOCKED without GitHub credentials.'
  ),
  item(2, 'I', 'Canonical workforce discovery',
    'Reconcile existing Master Tablet applications against the 22 department groups and 197 proposed roles',
    'Every real app in LeeWay-Agent-Virtual-Tablet is mapped honestly; proposed 197 roles flagged for Creator review without assuming deployment.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Reconciled against FOUR-APPLICATION-RELEASE-CHECKLIST.json and repo tree; Creator sign-off on 197 role allocations pending.'
  ),
  item(3, 'I', 'Canonical workforce discovery',
    'Verify Master Tablet management boundary vs independent Sovereign Hosting runtime',
    'Closing Master Tablet must never terminate independently hosted digital employees.',
    'DONE', 'IN_PROGRESS', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Boundary codified in UI and server API; live Sovereign Hosting close/reopen continuity test requires external sovereign host.'
  ),
  item(4, 'I', 'Canonical workforce discovery',
    'Discover all 13 canonical LeeWay platform services via portable environment contracts',
    'Zero hardcoded drive letters, usernames, or private IPs; real server-side probe matches workforce-runtime-mcp.mjs.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Server /api/runtime/probe implements exact loopback & HTTPS MCP contract and passes automated tests; live endpoints unconfigured in preview.'
  ),
  item(5, 'I', 'Canonical workforce discovery',
    'Quarantine illustrative reference screenshot figures and prevent fabricated production metrics',
    'Zero synthetic heartbeats, zero simulated telemetry, zero unverified live counts displayed as fact.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Verified in source and automated tests; production acceptance remains gated on Independent Veritas.'
  ),
  item(6, 'I', 'Canonical workforce discovery',
    'Document all missing external authorities and access restrictions fail-closed',
    'Every absent authority (Runtime Fabric, OIDC, Continuum, Veritas, Receipt Authority) fails closed with exact reason codes.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Explicit fail-closed reason codes emitted across /api/* and UI banners; live integration pending.'
  ),

  // === Phase II — Employee identity and authority (6) ===
  item(7, 'II', 'Employee identity and authority',
    'Bind every digital employee to one canonical identity authority with zero shadow registries',
    'Single canonical identity spans directory, execution permissions, memory namespace, and world avatar.',
    'DONE', 'IN_PROGRESS', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'UI references canonical IDs; live Runtime Fabric identity registry not connected.'
  ),
  item(8, 'II', 'Employee identity and authority',
    'Provision full 13-tab Employee Personnel Profile wired to authoritative identity records',
    'Overview, Identity, Job Description, Assignments, Skills, Education, Model Binding, Tools, Comms, Performance, Learning, Security, Evidence.',
    'DONE', 'IN_PROGRESS', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'All 13 tabs implemented with zero fake progress; live personnel feed awaits Runtime Fabric.'
  ),
  item(9, 'II', 'Employee identity and authority',
    'Bind synthetic light-being world avatars separately from computational android LLMs',
    'Each employee holds a canonical world:// light-being URI visually distinct from compute infrastructure.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Visual separation enforced; live 3D world avatar registry mount pending.'
  ),
  item(10, 'II', 'Employee identity and authority',
    'Enforce server-side Root of Trust & ZITADEL OIDC authorization rejecting caller-supplied strings',
    'Server rejects caller names, booleans, role strings, and missing tokens with HTTP 401/403/503.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Server /api/approvals/authorize and negative-test verified by automated tests; live ZITADEL OIDC issuer unconfigured in preview.'
  ),
  item(11, 'II', 'Employee identity and authority',
    'Enforce isolated per-employee Digital Brain memory namespaces across hosts',
    'No cross-employee or cross-tenant memory leakage permitted in Runtime Fabric or Continuum.',
    'DONE', 'NOT_STARTED', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Namespace mappings displayed; live isolation enforcement requires Runtime Fabric & Continuum mount.'
  ),
  item(12, 'II', 'Employee identity and authority',
    'Implement immediate server-enforced token revocation and operational limit containment',
    'Revoking an employee halts tool execution and rejects active tokens within canonical authority.',
    'DONE', 'NOT_STARTED', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Revocation staging exposed in Security workspace; live Root of Trust revocation controller not connected.'
  ),

  // === Phase III — Intelligence and skills (6) ===
  item(13, 'III', 'Intelligence and skills',
    'Bind workforce to shared sovereign Model Hub and Model Gateway pool',
    'Digital employees share sovereign compute pool; zero per-employee dedicated model servers.',
    'DONE', 'IN_PROGRESS', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Shared pool topology modeled; live Model Hub / Gateway not connected.'
  ),
  item(14, 'III', 'Intelligence and skills',
    'Align model inventory strictly to canonical LeeWay sovereign runtime stack',
    'Uses canonical stack (qwen2.5-coder:1.5b/7b/14b, deepseek-coder-v2:16b, llama3.1:8b, llava:7b, phi3:mini, nomic-embed-text, azr, echo).',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Invented model IDs purged and replaced from CANONICAL_RUNTIME_STACK.md; live Ollama/Model Gateway telemetry offline.'
  ),
  item(15, 'III', 'Intelligence and skills',
    'Eliminate unauthorized external commercial LLM dependencies from production workforce',
    'Zero Gemini, OpenAI, or third-party cloud inference calls in production workforce execution.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    '@google/genai removed from package.json and .env.example cleaned; production audit awaits Veritas.'
  ),
  item(16, 'III', 'Intelligence and skills',
    'Verify live model qualification, latency, and LeeWay GPU VRAM allocation telemetry',
    'Model Resources reflects real measured gateway latency and VRAM quotas with zero invented metrics.',
    'DONE', 'NOT_STARTED', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Honest UNAVAILABLE / NOT_CONNECTED labels rendered; live Model Gateway & LeeWay GPU not connected.'
  ),
  item(17, 'III', 'Intelligence and skills',
    'Execute LeeWay Agent Skills Operating Loop against live employee assignments',
    'Approved skills loaded from canonical skill registry and audited per assignment run.',
    'DONE', 'NOT_STARTED', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Skills mapped per profile; live skill harness execution requires Runtime Fabric.'
  ),
  item(18, 'III', 'Intelligence and skills',
    'Enforce scoped tool manifests and device permissions at execution boundary',
    'Employees can invoke only tools explicitly permitted for their role and department.',
    'DONE', 'NOT_STARTED', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Manifests displayed; live execution boundary enforcement requires Runtime Fabric.'
  ),

  // === Phase IV — Autonomous employment (7) ===
  item(19, 'IV', 'Autonomous employment',
    'Operate authoritative 8-state assignment queue synced with Runtime Fabric',
    'Backlog, Assigned, In Progress, Blocked, Awaiting Verification, Completed, Recovery Required, Escalated.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Disk-backed non-authoritative staging implemented with server rejection of unverified COMPLETED state; live Runtime Fabric offline.'
  ),
  item(20, 'IV', 'Autonomous employment',
    'Execute full 18-stage Digital Employee Execution Lifecycle end-to-end',
    'From intake and authority check through scoped execution, evidence packaging, Continuum checkpoint, and Veritas receipt.',
    'DONE', 'NOT_STARTED', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    '18-stage lifecycle modeled across Employee & Task workspaces; live execution requires Runtime Fabric.'
  ),
  item(21, 'IV', 'Autonomous employment',
    'Prevent competing shadow queues by separating LOCAL_DRAFT_ONLY from AUTHORITATIVE_RUNTIME_DISPATCH',
    'Draft staging persists across reloads while explicitly marking zero authoritative dispatch.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Verified via disk-backed /api/workforce/assignments contract and automated tests.'
  ),
  item(22, 'IV', 'Autonomous employment',
    'Record source-attributed Performance metrics backed exclusively by Veritas receipts',
    'Never reward unverified text generation or self-declared task completion.',
    'DONE', 'IN_PROGRESS', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Anti-vanity attribution enforced in Performance view; live receipt stream offline.'
  ),
  item(23, 'IV', 'Autonomous employment',
    'Execute live Continuum checkpoint creation, digest verification, and service restoration drill',
    'Failed assignments recover cleanly from verified Continuum snapshots.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    '/api/recovery/probe honestly reports CONTINUUM_API_UNCONFIGURED and drillExecuted=false until live Continuum attaches.'
  ),
  item(24, 'IV', 'Autonomous employment',
    'Demonstrate Master Tablet disconnection independence on Sovereign Hosting',
    'Workforce execution survives Master Tablet disconnect and reports uninterrupted state hash.',
    'DONE', 'NOT_STARTED', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Requires live Sovereign Hosting and Continuum outside preview container.'
  ),
  item(25, 'IV', 'Autonomous employment',
    'Generate evidence-linked Daily Executive Briefings from real department operational outputs',
    'Agent Lee briefing consolidates verified department updates, exceptions, and confirmed treasury figures.',
    'DONE', 'IN_PROGRESS', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Daily Reports UI & export built; live department report ingestion awaits Runtime Fabric.'
  ),

  // === Phase V — Employee education (7) ===
  item(26, 'V', 'Employee education',
    'Operate 10-step Training Academy lifecycle from Recruitment through Continuing Education',
    'All 10 lifecycle gates enforced before any employee receives live operational authority.',
    'DONE', 'IN_PROGRESS', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    '10-step pipeline modeled; live enrollment and progression harness offline.'
  ),
  item(27, 'V', 'Employee education',
    'Deliver occupation-specific curricula across Mining, Finance, Engineering, Security, Comms, and Support',
    'Each role completes domain-specific safety, governance, and practical competency modules.',
    'DONE', 'IN_PROGRESS', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Curricula mapped in Training Academy; live course runner not connected.'
  ),
  item(28, 'V', 'Employee education',
    'Mandate LeeWay Canonical Standards, Rules R01-R25, and OG Expressive Identity competency',
    'Zero employees advance past Step 3 without verified standards examination.',
    'DONE', 'IN_PROGRESS', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Standards curriculum documented; live exam engine offline.'
  ),
  item(29, 'V', 'Employee education',
    'Expose strictly genuine training records with zero fabricated progress for unenrolled employees',
    'Unenrolled personnel show 0/10 verified progress (NO_VERIFIED_TRAINING_RECORD).',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'All unenrolled employees set to educationStep=0 and verified by automated governance test.'
  ),
  item(30, 'V', 'Employee education',
    'Enforce Step 8 Independent Veritas qualification gate before Step 9 Employment',
    'Workforce Development cannot self-certify or promote employees to operational authority.',
    'DONE', 'IN_PROGRESS', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Structural separation enforced; live Veritas qualification workflow offline.'
  ),
  item(31, 'V', 'Employee education',
    'Preserve strict distinction between memory namespace updates and model-weight retraining',
    'Digital Brain updates never misrepresented as model-weight retraining or admitted learning without receipt.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'learningAdmitted=false enforced in server contracts and explicit notices in Academy & Profiles.'
  ),
  item(32, 'V', 'Employee education',
    'Track Step 10 continuing education and post-incident remediation drills per employee',
    'Remediation records linked to incident IDs and verified by Independent Veritas.',
    'DONE', 'NOT_STARTED', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Schema and UI ready; live remediation event feed offline.'
  ),

  // === Phase VI — Mining workforce pilot (8) ===
  item(33, 'VI', 'Mining workforce pilot',
    'Enroll and qualify all 8 Mining Workforce Pilot digital employee identities',
    'agent-director-mining through agent-receipts-comms enrolled in Runtime Fabric and verified by Veritas.',
    'DONE', 'IN_PROGRESS', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'All 8 identities linked across Employee Directory and Mining Center; 0/8 enrolled live.'
  ),
  item(34, 'VI', 'Mining workforce pilot',
    'Enforce Runtime & Compliance Officer non-Veritas separation of duties',
    'agent-compliance-veritas packages evidence but is technically blocked from issuing Veritas acceptances.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Role constraint codified across UI and governance contracts; production enforcement awaits Veritas.'
  ),
  item(35, 'VI', 'Mining workforce pilot',
    'Preserve P100 LCE-001 through LCE-005 architecture (5 x 20 PH/s = 100 PH/s target) and separate P1000+ mission (50 instances / 1 EH/s+)',
    'All 5 P100 groups target 20 PH/s each (100 PH/s combined, NOT achieved); P1000+ tracked separately (NOT achieved).',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Restored exact P100 5x20 PH/s and P1000+ 50-instance architecture with achieved=false; live LCE hardware offline.'
  ),
  item(36, 'VI', 'Mining workforce pilot',
    'Preserve complete LeeWay mining hardware/control stack across all 13 Mining Command Center subpages',
    'Golden Formula, LCE, LeeWay GPU, PCIe Matrix, LDWMD, VRAM Database, CPU Matrix, Royal Cubit, Guardian, Protection, Stabilization.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'All 13 subpages and full hardware/control stack inventory preserved; live hardware telemetry offline.'
  ),
  item(37, 'VI', 'Mining workforce pilot',
    'Connect live Stratum pool telemetry and watch-only Bitcoin UTXO confirmation feed',
    'Measured live hashrate and confirmed on-chain payouts sourced strictly from authenticated feeds.',
    'DONE', 'NOT_STARTED', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Pool Manager and Bitcoin Wallet fail closed as NOT_CONNECTED / UNVERIFIED.'
  ),
  item(38, 'VI', 'Mining workforce pilot',
    'Quarantine historical LCE laboratory diagnostics as HISTORICAL_EVIDENCE',
    'Historical diagnostic numbers never presented as current live mining output.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Enforced in LCE Diagnostics subpage; live diagnostic daemon offline.'
  ),
  item(39, 'VI', 'Mining workforce pilot',
    'Enforce server-side execution lock blocking unauthorized mining workload start and fund spend',
    'POST /api/mining/control returns HTTP 403 and guarantees miningWorkloadStarted=false, fundsMoved=false.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Verified by automated server tests; live LCE orchestration hardware not attached.'
  ),
  item(40, 'VI', 'Mining workforce pilot',
    'Enforce read-only Golden Formula integrity boundary (FORMULA_EVALUATOR_STATE = UNEXPOSED when unattached)',
    'Zero proprietary mathematical formulas or protected IP exposed to browser client or dist/.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Server and Formula Monitor emit UNEXPOSED / NOT_EXECUTED; live canonical evaluator not attached.'
  ),

  // === Phase VII — Master Tablet integration (7) ===
  item(41, 'VII', 'Master Tablet integration',
    'Preserve cohesive dark obsidian, restrained emerald, and gold LeeWay design system',
    'Consistent typography, spacing, light-being vs compute-android visual separation across all screens.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Visual architecture preserved while repairing backend and data integrity.'
  ),
  item(42, 'VII', 'Master Tablet integration',
    'Integrate all 16 primary governance pages into Master Tablet shell without breaking existing apps',
    '10 core executive pages + 6 infrastructure/governance pages wired to live Express APIs.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'All 16 pages wired; live Master Tablet host integration awaiting upstream merge into LeeWay-Agent-Virtual-Tablet.'
  ),
  item(43, 'VII', 'Master Tablet integration',
    'Keep Executive Overview concise with truthful 5-track checklist and Formula/Veritas footer state',
    'Zero inflated completion numbers; direct drill-downs into all workspaces.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Overview reflects 0/63 production acceptance and explicit Formula/Veritas/Receipt footer.'
  ),
  item(44, 'VII', 'Master Tablet integration',
    'Verify responsive behavior across Desktop, Tablet, and Mobile viewports',
    'Zero horizontal overflow, accessible mobile drawer, keyboard-navigable tabs and modals.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Responsive layout verified; cross-device live tablet QA pending.'
  ),
  item(45, 'VII', 'Master Tablet integration',
    'Enforce packaging hygiene preventing internal directives or reference screenshots from entering dist/',
    'public/assets/aistudio preserved in workspace per R11 but excluded from production dist/ bundle.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'vite.config.ts publicDir=false enforced and verified by automated dist/ leak test.'
  ),
  item(46, 'VII', 'Master Tablet integration',
    'Wire Communications Fabric staging with honest delivery states and zero artificial Agent Lee replies',
    'Messages persist across reloads with DRAFT / SUBMISSION_BLOCKED / ACCEPTED / DELIVERED / FAILED states.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Wired to /api/communications/messages; live Communications Fabric, Edge RTC, and Telegram relay offline.'
  ),
  item(47, 'VII', 'Master Tablet integration',
    'Pass TypeScript strict lint, Vite production build, and automated Node governance test suite',
    'Zero build/lint errors and 100% passing server + data integrity tests.',
    'DONE', 'IN_PROGRESS', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Automated governance test suite added under tests/workforce-governance.test.mjs; production sign-off awaits Veritas.'
  ),

  // === Phase VIII — Company-wide expansion (8) ===
  item(48, 'VIII', 'Company-wide expansion',
    'Maintain all 22 organizational groups reconciled with Master Tablet apps and flagged for Creator review',
    'All 22 groups searchable, filterable, and cleanly labeled as PROPOSED_CONFIG until deployed.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Reconciliation panel embedded in Departments workspace.'
  ),
  item(49, 'VIII', 'Company-wide expansion',
    'Provide standardized 13-section Department Workspace for all non-Mining departments',
    'Consistent operational, tools, financial, security, recovery, and evidence layout across 21 departments.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'All 21 workspaces navigable; live department feeds offline.'
  ),
  item(50, 'VIII', 'Company-wide expansion',
    'Maintain structural isolation of Department 10 (Independent Verification and Evidence)',
    'Visibly and architecturally isolated from Agent Lee and department self-approval chains.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Isolated across Overview, Departments, Training Academy, and Veritas Evidence.'
  ),
  item(51, 'VIII', 'Company-wide expansion',
    'Enforce Company Treasury strict separation between Confirmed Revenue and Projected Modeling',
    'Zero projected estimates merged into confirmed balances.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Enforced in Treasury UI and server validation; live accounting/UTXO feeds offline.'
  ),
  item(52, 'VIII', 'Company-wide expansion',
    'Validate Creator-only financial proposals on server with zero spend keys and zero fake timestamp nonces',
    'POST /api/treasury/proposals/validate rejects spend attempts (403) and marks replay nonce UNBOUND pending hardware Root of Trust.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Verified by automated server tests; hardware Root of Trust signing authority offline.'
  ),
  item(53, 'VIII', 'Company-wide expansion',
    'Expose supporting and contradicting evidence in Veritas Evidence with zero placeholder RCP-* receipt IDs',
    'Every unissued receipt explicitly shows NO_CANONICAL_RECEIPT_ISSUED and VERITAS: NOT_RUN.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'All RCP-* placeholders removed; live Receipt Authority private repo & endpoint unavailable.'
  ),
  item(54, 'VIII', 'Company-wide expansion',
    'Eliminate unsupported CURRENT_MEASURED security claims when observation window is unbound',
    'Security workspace distinguishes static source audit checks from UNAVAILABLE live telemetry.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Unsupported 0-breach/PROTECTED live claims replaced with OBSERVATION_WINDOW_UNBOUND / SOURCE_AUDIT_ONLY.'
  ),
  item(55, 'VIII', 'Company-wide expansion',
    'Keep Isolated Test Fixture mode disabled by default and clearly quarantined from Canonical mode',
    'Default mode is Canonical Unconnected; fixture toggle renders persistent amber warning banner.',
    'DONE', 'DONE', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Verified in CommandShell and page components.'
  ),

  // === Phase IX — External employment and production (8) ===
  item(56, 'IX', 'External employment and production',
    'Operate External Work streams across customer web, CRM, logistics, marketing, dev repos, and hosting',
    'Customer assignments execute under verified tenant boundaries with real deliverables.',
    'DONE', 'NOT_STARTED', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Workspace modeled; live external customer execution requires qualified workforce and Runtime Fabric.'
  ),
  item(57, 'IX', 'External employment and production',
    'Bind Browser Extension and Device Bridge with mutual authentication across Windows, Linux, Android, Apple',
    'Cross-platform authorized execution verified on physical/hosted endpoints.',
    'DONE', 'NOT_STARTED', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Capability boundaries displayed; live Device Bridge pairing offline.'
  ),
  item(58, 'IX', 'External employment and production',
    'Enforce cryptographic customer consent ledger prior to external tenant execution',
    'Expired or revoked customer consent immediately suspends external worker actions.',
    'DONE', 'NOT_STARTED', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Consent ledger UI built; live enforcement requires Runtime Fabric.'
  ),
  item(59, 'IX', 'External employment and production',
    'Package portable tenant-isolated deployments strictly excluding Creator protected ecosystem',
    'Golden Formula, Creator secrets, private keys, and internal repos excluded from customer packages.',
    'DONE', 'IN_PROGRESS', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Exclusion manifest modeled and dist/ hygiene enforced; live customer bundle audit pending.'
  ),
  item(60, 'IX', 'External employment and production',
    'Issue Receipt Authority work receipts for every external customer deliverable',
    'Deliverables linked to cryptographic receipts and customer acceptance status.',
    'DONE', 'NOT_STARTED', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'Receipt Authority private repo and signing service not connected.'
  ),
  item(61, 'IX', 'External employment and production',
    'Complete end-to-end live Runtime Fabric, OIDC, Model Gateway, and Continuum qualification',
    'All live integration tests pass against real LeeWay sovereign infrastructure.',
    'NOT_STARTED', 'NOT_STARTED', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'BLOCKED: Sovereign LeeWay infrastructure is external to the preview sandbox.'
  ),
  item(62, 'IX', 'External employment and production',
    'Obtain Independent Veritas production sign-off and canonical Receipt Authority custody receipts',
    'Independent Veritas independently audits code, tests, live runs, and issues signed acceptance.',
    'NOT_STARTED', 'NOT_STARTED', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'BLOCKED: Outside contributor cannot act as Independent Veritas (0/63 independently accepted).'
  ),
  item(63, 'IX', 'External employment and production',
    'Obtain Leonard Lee — The Creator final production release authorization via Root of Trust',
    'Non-delegable Creator hardware Root of Trust authorization before production deployment.',
    'NOT_STARTED', 'NOT_STARTED', 'BLOCKED', 'NOT_STARTED', 'BLOCKED',
    'BLOCKED: Reserved exclusively for Leonard Lee — The Creator.'
  ),
];
