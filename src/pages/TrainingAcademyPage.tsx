/*
LEEWAY HEADER — DO NOT REMOVE
REGION: UI.WORKFORCE.ACADEMY
TAG: LEEWAY.WORKFORCE.ACADEMY.PAGE
5WH:
  WHAT: LeeWay Employee Education and 12-Step Qualification Academy workspace
  WHY: Track structured employee onboarding, standards mastery, and supervised qualification honestly
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: src/pages/TrainingAcademyPage.tsx
  WHEN: 2026-12-12
  HOW: Visualizes the 12-step education curriculum and employee readiness milestones
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-lee, agent-compliance-veritas
AUTHORITY: Leonard Lee — The Creator / LeeWay Industries
LICENSE: PROPRIETARY
*/

import React, { useState } from 'react';
import { DataMode } from '../types/workforce';
import { EDUCATION_STEPS, EMPLOYEE_EXECUTION_LIFECYCLE_18, EMPLOYEES } from '../data/canonicalRegistry';
import {
  MINER_001_CAMPAIGN_PLAN,
  MINER_001_CURRICULUM,
  MINER_001_EMPLOYEE_IDENTITY,
  MINER_001_NODE_READINESS,
  MINER_001_OPERATIONAL_READINESS,
} from '../../server/miner001/employee.ts';
import { MINING_WORKFORCE_EMPLOYEES } from '../../server/miningWorkforce/employees/index.ts';
import {
  BoundaryNotice,
  MetricTile,
  SectionPanel,
  StatusLabel,
  SyntheticAvatar,
} from '../components/ui/Primitives';

interface TrainingAcademyPageProps {
  dataMode: DataMode;
  onSelectEmployee: (employeeId: string) => void;
}

const CURRICULA_TRACKS = [
  {
    id: 'trk-mining',
    name: 'Mining Operations',
    summary: 'LCE-001..005 safety, watch-only ledger compliance, pool telemetry discipline, and Continuum recovery.',
    modules: [
      'LeeWay Canonical Engineering Laws & Rules R01–R25',
      'OG Expressive Identity & Executive Conduct',
      'LCE Architectural Separation (Employees vs Hash Workers)',
      'Watch-Only Treasury & Zero-Spend-Key Enforcement',
      'Practical Recovery & Continuum Checkpoint Drill',
    ],
  },
  {
    id: 'trk-miner-001',
    name: MINER_001_EMPLOYEE_IDENTITY.name,
    summary: 'Seven synthetic occupational stages for the deterministic SHA-256d specialist; all stages are unstarted and do not qualify production execution.',
    modules: MINER_001_CURRICULUM.map((stage) => `${stage.stage}. ${stage.title} — ${stage.status}`),
  },
  ...MINING_WORKFORCE_EMPLOYEES.map((employee) => ({
    id: `trk-${employee.canonicalId}`,
    name: employee.name,
    summary: `${employee.occupationalMission} Synthetic scenarios only; occupational qualification remains NOT_QUALIFIED.`,
    modules: employee.curriculum.map(
      (stage) => `${stage.title} — ${stage.status}: ${stage.competency}`
    ),
  })),
  {
    id: 'trk-finance',
    name: 'Finance and Treasury',
    summary: 'Confirmed vs projected accounting, cryptographic proposal binding, and Creator-only approval discipline.',
    modules: [
      'LeeWay Canonical Engineering Laws & Rules R01–R25',
      'Watch-Only Bitcoin UTXO Verification',
      'Replay Protection & Exact Transaction Binding',
      'Audit Evidence Preparation for Independent Veritas',
    ],
  },
  {
    id: 'trk-engineering',
    name: 'Engineering and Development',
    summary: 'Gate 0, Gate P, Formula integrity protection, portable discovery, and automated test qualification.',
    modules: [
      'LeeWay Engineering Lifecycle & Gate 0 / Gate P',
      'Golden Formula IP Boundary Protection',
      'Portable Runtime Discovery & Zero Hardcoding',
      'Regression & Negative Authorization Testing',
    ],
  },
  {
    id: 'trk-security',
    name: 'Security and Governance',
    summary: 'Root of Trust enforcement, tenant isolation, immediate revocation, and unauthorized execution containment.',
    modules: [
      'Root of Trust Authentication Architecture',
      'Tenant Isolation & Portable External Boundaries',
      'Non-Self-Certification Separation from Veritas',
      'Incident Containment & Revocation Protocols',
    ],
  },
  {
    id: 'trk-comms',
    name: 'Communications and Telegram',
    summary: 'Evidence-linked executive briefings, escalation routing, Voice Fabric, and zero-fabrication reporting.',
    modules: [
      'OG Expressive Identity & Brand Discipline',
      'Receipt-Linked Executive Reporting',
      'Telegram Relay & Escalation Thresholds',
    ],
  },
  {
    id: 'trk-support',
    name: 'Customer Support & External Work',
    summary: 'Customer consent verification, Browser Extension / Device Bridge boundaries, and portable delivery.',
    modules: [
      'Customer Consent & Tenant Authorization Verification',
      'Zero Creator Ecosystem Secret Exposure',
      'Deliverable Work Receipt Generation',
    ],
  },
];

export function TrainingAcademyPage({ dataMode, onSelectEmployee }: TrainingAcademyPageProps) {
  const [selectedTrackId, setSelectedTrackId] = useState(CURRICULA_TRACKS[0].id);
  const [selectedStep, setSelectedStep] = useState<number>(8);
  const [focusedEmpId, setFocusedEmpId] = useState(EMPLOYEES[1].id);

  const selectedTrack = CURRICULA_TRACKS.find((t) => t.id === selectedTrackId) ?? CURRICULA_TRACKS[0];
  const focusedEmp = EMPLOYEES.find((e) => e.id === focusedEmpId) ?? EMPLOYEES[1];
  const activeStepObj = EDUCATION_STEPS.find((s) => s.step === selectedStep) ?? EDUCATION_STEPS[7];

  return (
    <div className="space-y-6">
      <BoundaryNotice
        tone="gold"
        title="Training Integrity & Memory-Update Boundary"
        authority="Workforce Development + Independent Veritas"
        message="Ordinary memory updates in an employee's Digital Brain namespace do NOT constitute model-weight retraining. No digital employee may advance from Step 7 (Qualification) to Step 9 (Employment) without passing Step 8 (Independent Verification) by Independent Veritas."
      />

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricTile label="Curriculum Tracks" value={CURRICULA_TRACKS.length} classification="PROPOSED_CONFIG" detail="Occupation-specific" />
        <MetricTile label="Lifecycle Steps" value={10} classification="PROPOSED_CONFIG" detail="Recruitment → Cont. Ed" accent="gold" />
        <MetricTile label="In Training (Live)" value={dataMode === 'fixture' ? '8 (Fixture)' : 0} classification="NOT_CONNECTED" detail="Academy offline" accent="amber" />
        <MetricTile label="Qualified by Veritas" value={0} classification="NOT_QUALIFIED" detail="0 Step-8 receipts" accent="amber" />
        <MetricTile label="Pending Exam Results" value="UNAVAILABLE" classification="UNAVAILABLE" detail="Harness offline" accent="amber" />
        <MetricTile label="Continuing Education" value={0} classification="UNVERIFIED" detail="No live sessions" />
      </div>

      {/* 3-Column Training Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Curriculum Tracks */}
        <SectionPanel
          title="Occupation-Specific Curriculum Tracks"
          subtitle="Select a track to inspect mandatory LeeWay Standards and practical modules"
          className="xl:col-span-4"
        >
          <div className="space-y-2">
            {CURRICULA_TRACKS.map((trk) => {
              const active = trk.id === selectedTrack.id;
              return (
                <button
                  key={trk.id}
                  type="button"
                  onClick={() => setSelectedTrackId(trk.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    active
                      ? 'bg-[#0E1A16] border-[#D4A843]/50'
                      : 'bg-[#08100E] border-emerald-500/14 hover:border-emerald-400/35'
                  }`}
                >
                  <div className="text-xs font-semibold text-[#ECF6F3]">{trk.name}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{trk.summary}</div>
                </button>
              );
            })}
          </div>
        </SectionPanel>

        {/* 10-Step Education & Qualification Pipeline */}
        <SectionPanel
          title="10-Step Employee Education & Qualification Lifecycle"
          subtitle="Click any stage to inspect governance criteria"
          className="xl:col-span-5"
        >
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {EDUCATION_STEPS.map((st) => {
              const isSelected = st.step === selectedStep;
              const isVeritasGate = st.step === 8;
              return (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => setSelectedStep(st.step)}
                  className={`p-3 rounded-lg text-left border transition-colors flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'bg-emerald-500/15 border-emerald-400/50'
                      : isVeritasGate
                      ? 'bg-[#141108] border-[#D4A843]/40 hover:border-[#D4A843]/70'
                      : 'bg-[#08100E] border-emerald-500/14 hover:border-emerald-400/35'
                  }`}
                >
                  <span
                    className={`font-mono-tabular text-xs font-semibold ${
                      isVeritasGate ? 'text-[#E5B84B]' : 'text-emerald-400'
                    }`}
                  >
                    {String(st.step).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] font-medium text-slate-200 leading-snug">
                    {st.title}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 p-4 rounded-lg bg-[#08100E] border border-emerald-500/16 text-xs space-y-1.5">
            <div className="font-semibold text-[#E5B84B]">
              Step {String(activeStepObj.step).padStart(2, '0')}: {activeStepObj.title}
            </div>
            <p className="text-slate-300 leading-relaxed">{activeStepObj.summary}</p>
          </div>

          <div className="mt-4 pt-4 border-t border-emerald-500/12 text-xs">
            <div className="font-semibold text-emerald-300 mb-2">
              Required Modules — {selectedTrack.name}
            </div>
            <ul className="space-y-1.5 text-slate-300">
              {selectedTrack.modules.map((m, idx) => (
                <li key={m} className="flex items-center justify-between gap-2 py-1 border-b border-emerald-500/10 last:border-0">
                  <span>
                    <span className="font-mono-tabular text-slate-500 mr-2">M0{idx + 1}</span>
                    {m}
                  </span>
                  <StatusLabel status="PROPOSED_CONFIG" compact />
                </li>
              ))}
            </ul>
          </div>
        </SectionPanel>

        {/* Employee Training Profile */}
        <SectionPanel
          title="Employee Training Record"
          subtitle="Genuine training and test status — zero fabricated completions"
          accent="gold"
          className="xl:col-span-3"
        >
          <select
            aria-label="Select employee training record"
            value={focusedEmp.id}
            onChange={(e) => setFocusedEmpId(e.target.value)}
            className="w-full mb-4 px-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/20 text-xs text-slate-200"
          >
            {EMPLOYEES.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} ({e.badgeCode})
              </option>
            ))}
          </select>

          <div className="flex items-center gap-3 pb-4 border-b border-emerald-500/12">
            <SyntheticAvatar
              variant={focusedEmp.avatarVariant}
              alt={focusedEmp.name}
              sizeClass="w-12 h-12"
              ringTone={focusedEmp.avatarVariant === 'executive' ? 'gold' : 'emerald'}
            />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#ECF6F3] truncate">{focusedEmp.name}</div>
              <div className="text-[11px] font-mono-tabular text-[#E5B84B] truncate">
                {focusedEmp.canonicalId}
              </div>
            </div>
          </div>

          <dl className="space-y-2.5 text-xs mt-4">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-400">Verified Progress</dt>
              <dd className="font-mono-tabular text-amber-300">
                {focusedEmp.educationStep}/10 Verified
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-400">Training Record</dt>
              <dd className="font-mono-tabular text-slate-400 text-right">
                {focusedEmp.educationStep === 0 ? 'NO_VERIFIED_TRAINING_RECORD' : 'IN_PROGRESS'}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-400">Live Exam Results</dt>
              <dd className="font-mono-tabular text-amber-300">UNAVAILABLE</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-400">Veritas Step 8 Gate</dt>
              <dd><StatusLabel status={focusedEmp.qualificationStatus} compact /></dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => onSelectEmployee(focusedEmp.id)}
            className="w-full mt-4 px-3 py-2 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25"
          >
            Open Full Personnel Profile →
          </button>
        </SectionPanel>
      </div>

      <SectionPanel
        title={`${MINER_001_EMPLOYEE_IDENTITY.name} — Runtime, Training & Node State`}
        subtitle="Source-backed readiness only; live Digital Brain and Runtime readback are not connected"
        accent="gold"
      >
        <div className="mb-4 p-3 rounded-lg bg-[#141108] border border-[#D4A843]/30 text-xs text-amber-100 leading-relaxed">
          The deterministic reference kernel and synthetic harness are source/test capabilities, not a live employee session. No production work, resource lease, Veritas decision, receipt, Learning admission, or hashrate is asserted.
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          {Object.entries(MINER_001_OPERATIONAL_READINESS).map(([authority, state]) => (
            <div key={authority} className="p-3 rounded-lg bg-[#08100E] border border-emerald-500/14">
              <div className="text-slate-400 capitalize">{authority.replace(/([A-Z])/g, ' $1')}</div>
              <div className="mt-1 font-mono-tabular text-amber-300">
                {state === null ? 'NOT_MEASURED' : state}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-6">
          <div>
            <h3 className="text-xs font-semibold text-emerald-300 mb-2">Executable Responsibility Nodes</h3>
            <div className="space-y-2">
              {MINER_001_NODE_READINESS.map((node) => (
                <div key={node.id} className="flex items-start justify-between gap-3 p-2.5 rounded-lg bg-[#08100E] border border-emerald-500/10">
                  <div className="min-w-0">
                    <div className="font-mono-tabular text-[11px] text-slate-200">{node.id}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{node.function}</div>
                  </div>
                  <span className="shrink-0 text-[10px] text-sky-300 text-right">
                    {node.implementationState === 'SYNTHETIC_TRACE_STRUCTURE_CHECK_ONLY'
                      ? 'Trace structure only'
                      : 'Synthetic reference only'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-emerald-300 mb-2">Bounded Synthetic Campaign Plan</h3>
            <div className="space-y-2">
              {MINER_001_CAMPAIGN_PLAN.map((campaign) => (
                <div key={campaign.id} className="p-3 rounded-lg bg-[#08100E] border border-emerald-500/10">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-slate-200">Campaign {campaign.id}</span>
                    <span className="font-mono-tabular text-[10px] text-amber-300">{campaign.state}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">{campaign.stage}</div>
                  <div className="text-[11px] text-slate-300 mt-1">
                    Proposed: {campaign.proposedExercises.toLocaleString()} · Current synthetic limit: {campaign.currentSyntheticExerciseLimit.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SectionPanel>

      {/* 18-Stage Employee Execution Lifecycle */}
      <SectionPanel
        title="18-Stage Autonomous Employee Execution Lifecycle"
        subtitle="Canonical intake-to-custody execution flow required for every operational assignment (all stages currently NOT_EXECUTED in preview)"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5 text-xs">
          {EMPLOYEE_EXECUTION_LIFECYCLE_18.map((stage) => (
            <div
              key={stage}
              className="p-2.5 rounded-lg bg-[#08100E] border border-emerald-500/14 text-slate-300 leading-snug"
            >
              <span className="font-mono-tabular text-[11px] text-[#E5B84B] block">
                {stage.slice(0, 3)}
              </span>
              <span className="text-slate-200">{stage.slice(4)}</span>
            </div>
          ))}
        </div>
      </SectionPanel>
    </div>
  );
}
