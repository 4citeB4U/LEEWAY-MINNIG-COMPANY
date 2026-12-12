/*
LEEWAY HEADER — DO NOT REMOVE
REGION: UI.MINING.COMMAND
TAG: LEEWAY.WORKFORCE.MINING.CENTER
5WH:
  WHAT: Executive Mining Department workspace and 13-subpage operational command suite for LeeWay Mining
  WHY: Give the Creator immediate business clarity over Mining operations, employees, software-defined CPU Matrix execution groups, and watch-only payouts while preserving full engineering diagnostics
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: src/pages/MiningCommandCenter.tsx
  WHEN: 2026-12-12
  HOW: Progressive disclosure combining software-defined CPU Matrix visuals, 6 Creator Mining answers, persistent synthetic employee portraits, Creator Standing Mandate controls, and 13 preserved Mining subpages
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-director-mining, agent-lce-orchestrator, agent-pool-telemetry, agent-wallet-custody, agent-diagnostics-recovery, agent-compliance-veritas
AUTHORITY: Leonard Lee — The Creator (Exclusive Root of Trust); Independent Veritas (External)
LICENSE: PROPRIETARY
*/

import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Cpu,
  Lock,
  Pause,
  Pickaxe,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Square,
  Users,
  Wallet,
} from 'lucide-react';
import { DataMode, DisclosureLevel, MiningSubpageId } from '../types/workforce';
import {
  EMPLOYEES,
  LCE_EXECUTION_GROUPS,
  MINING_HARDWARE_STACK,
  MINING_P1000_EXPANSION,
  VERITAS_EVIDENCE_RECORDS,
  VISUAL_ASSETS,
} from '../data/canonicalRegistry';
import {
  BoundaryNotice,
  MetricTile,
  SectionPanel,
  StatusLabel,
  SyntheticAvatar,
} from '../components/ui/Primitives';
import {
  getEmployeeAccentTone,
  getEmployeePortraitUrl,
  toBusinessStatus,
} from '../utils/businessLanguage';

interface MiningCommandCenterProps {
  dataMode: DataMode;
  disclosureLevel?: DisclosureLevel;
  onBackToDepartments: () => void;
  onSelectEmployee: (employeeId: string) => void;
}

interface LiveMiningStatusResponse {
  checkedAtUtc: string;
  authorityClassification?: string;
  hashingStandard?: string;
  mandateFencingEpoch?: number;
  supervisorLoopRunning: boolean;
  masterTabletIndependent: boolean;
  sessionAuth: {
    authenticated: boolean;
    authenticatedAsCreator: boolean;
    principalSub: string | null;
  };
  mandate: {
    mandateId: string;
    state: 'INACTIVE' | 'ACTIVE' | 'SUSPENDED' | 'STOPPED';
    authorizedByCreatorSub: string;
    authorizedAtUtc: string;
    updatedAtUtc: string;
    revokedAtUtc: string | null;
    authorizedInstances: string[];
    firstProductionQualificationComplete: boolean;
    creatorPayoutAddressVerified: string;
    payoutOwnershipMode: string;
    spendKeysHeld: number;
    resourceBudget: {
      maxConcurrentInstances: number;
      maxHashesPerSlice: number;
      maxCpuPercent: number;
      maxPowerWatts: number;
      loopIntervalMs: number;
    };
    autoRecovery: {
      enabled: boolean;
      maxConsecutiveFailures: number;
      backoffMs: number;
    };
    lceRuntimeEndpointSanitized: string;
  } | null;
  telemetry: {
    observedAtUtc: string | null;
    lceHostConnected: boolean;
    lceSubsystemsReported: string[];
    poolOrNetworkState: string;
    activeJobId: string | null;
    staleJobsDetected: number;
    totalCyclesExecuted: number;
    totalHashesComputed: number;
    measuredSustainedHashrateHs: number;
    targetCapacityPhs: number;
    targetAchieved: false;
    acceptedShares: number;
    rejectedShares: number;
    lastValidShareHash: string | null;
    lastValidShareNonce: number | null;
    consecutiveFailures: number;
    recoveriesAttempted: number;
    recoveriesSucceeded: number;
    confirmedWalletRewardsBtc: string;
    confirmedUtxoCount: number | null;
    lastWalletReconciledAtUtc: string | null;
    lastCheckpointAtUtc: string | null;
    continuumCheckpointStatus: string;
    lastError: string | null;
  };
  configuration: {
    lceRuntimeConfigured: boolean;
    lceRuntimeEndpoint: string | null;
    miningJobApiConfigured: boolean;
    miningJobApiEndpoint: string | null;
    watchOnlyWalletFeedConfigured: boolean;
    creatorPayoutConfigured: boolean;
    creatorPayoutAddressWatchOnly: string | null;
    payoutReasonCode: string;
    spendKeysHeld: number;
  };
  governance: {
    formulaEvaluatorState: string;
    formulaExecutionState: string;
    veritasDecision: string;
    receiptAdmitted: boolean;
    receiptRef: string;
  };
  recentAutonomousAuditTrail: Array<{
    timestampUtc: string;
    canonicalId: string;
    role: string;
    action: string;
    outcome: string;
    detail: string;
    evidenceSha256: string;
  }>;
}

const P100_INSTANCE_IDS = ['LCE-001', 'LCE-002', 'LCE-003', 'LCE-004', 'LCE-005'] as const;

const MINING_SUBPAGES: { id: MiningSubpageId; label: string }[] = [
  { id: 'mining-overview', label: 'Mining Overview' },
  { id: 'mining-workers', label: 'Mining Workers (LCE)' },
  { id: 'pool-manager', label: 'Pool Manager' },
  { id: 'bitcoin-wallet', label: 'Bitcoin Wallet' },
  { id: 'revenue-ledger', label: 'Revenue Ledger' },
  { id: 'lce-diagnostics', label: 'LCE Diagnostics' },
  { id: 'resource-matrix', label: 'Resource Matrix' },
  { id: 'mining-security', label: 'Mining Security' },
  { id: 'mining-recovery', label: 'Recovery Center' },
  { id: 'agent-workforce', label: 'Agent Workforce (8)' },
  { id: 'formula-monitor', label: 'Formula Monitor' },
  { id: 'telegram-reports', label: 'Telegram Reports' },
  { id: 'veritas-receipts', label: 'Veritas Receipts' },
];

export function MiningCommandCenter({
  dataMode,
  disclosureLevel = 'executive',
  onBackToDepartments,
  onSelectEmployee,
}: MiningCommandCenterProps) {
  const [subpage, setSubpage] = useState<MiningSubpageId>('mining-overview');
  const [showEngineeringDetails, setShowEngineeringDetails] = useState<boolean>(
    disclosureLevel === 'engineering'
  );
  const [authorityAttemptMessage, setAuthorityAttemptMessage] = useState<{
    tone: 'red' | 'amber';
    title: string;
    message: string;
  } | null>(null);
  const miningAgents = EMPLOYEES.filter((e) => e.isMiningPilot);

  useEffect(() => {
    if (disclosureLevel === 'engineering') {
      setShowEngineeringDetails(true);
    }
  }, [disclosureLevel]);

  // Live Autonomous Mining Operations State (GET /api/mining/status & POST /api/mining/control)
  const [miningStatus, setMiningStatus] = useState<LiveMiningStatusResponse | null>(null);
  const [miningBusy, setMiningBusy] = useState(false);
  const [selectedInstances, setSelectedInstances] = useState<string[]>(['LCE-001']);
  const [maxHashesPerSlice, setMaxHashesPerSlice] = useState<number>(8000);
  const [maxCpuPercent, setMaxCpuPercent] = useState<number>(70);
  const [maxPowerWatts, setMaxPowerWatts] = useState<number>(3500);
  const [autoRecoveryEnabled, setAutoRecoveryEnabled] = useState<boolean>(true);
  const [maxConsecutiveFailures, setMaxConsecutiveFailures] = useState<number>(3);

  const [selectedPilotCanonicalId, setSelectedPilotCanonicalId] = useState<string>('agent-director-mining');
  const [pilotObjective, setPilotObjective] = useState<string>(
    'Inspect P100 LCE-001..005 readiness, Runtime Fabric snapshot state, and tenant assignments for Mining Workforce Pilot Milestone #1'
  );
  const [pilotBusy, setPilotBusy] = useState(false);
  const [pilotFeedback, setPilotFeedback] = useState<string | null>(null);
  const [runtimeEmployeeMap, setRuntimeEmployeeMap] = useState<
    Record<string, { employmentState: string; qualificationState: string; executionCount: number; qualificationScore: number | null }>
  >({});
  const [recentExecutions, setRecentExecutions] = useState<
    Array<{
      executionId: string;
      assignmentId: string;
      canonicalId: string;
      action: string;
      reportType: string;
      completedAtUtc: string;
      evidenceDigestSha256: string;
      veritasDecision: string;
      miningProductionMissionCompleted: boolean;
      continuumCheckpoint?: { continuumForwardStatus: string };
    }>
  >([]);

  const refreshMiningStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/mining/status', { credentials: 'same-origin' });
      if (res.ok) {
        const data = (await res.json()) as LiveMiningStatusResponse;
        setMiningStatus(data);
      }
    } catch {
      // Keep fail-closed unverified display when API is unreachable
    }
  }, []);

  useEffect(() => {
    void refreshMiningStatus();
  }, [refreshMiningStatus]);

  useEffect(() => {
    if (miningStatus?.mandate?.state !== 'ACTIVE') return;
    const id = window.setInterval(() => {
      void refreshMiningStatus();
    }, 4000);
    return () => window.clearInterval(id);
  }, [miningStatus?.mandate?.state, refreshMiningStatus]);

  const refreshEmbeddedRuntime = async () => {
    try {
      const [empRes, execRes] = await Promise.all([
        fetch('/api/workforce/employees', { credentials: 'same-origin' }),
        fetch('/api/workforce/executions', { credentials: 'same-origin' }),
      ]);
      if (empRes.ok) {
        const empData = await empRes.json();
        if (Array.isArray(empData.employees)) {
          const map: Record<string, { employmentState: string; qualificationState: string; executionCount: number; qualificationScore: number | null }> = {};
          for (const e of empData.employees) {
            map[e.canonicalId] = {
              employmentState: e.employmentState,
              qualificationState: e.qualificationState,
              executionCount: e.executionCount ?? 0,
              qualificationScore: e.qualificationScore ?? null,
            };
          }
          setRuntimeEmployeeMap(map);
        }
      }
      if (execRes.ok) {
        const execData = await execRes.json();
        if (Array.isArray(execData.executions)) {
          setRecentExecutions(execData.executions);
        }
      }
    } catch {
      // Unauthenticated or unreachable preview keeps honest empty state
    }
  };

  useEffect(() => {
    if (subpage === 'agent-workforce') {
      void refreshEmbeddedRuntime();
    }
  }, [subpage]);

  const callEmployeeLifecycle = async (action: 'enroll' | 'qualify' | 'execute') => {
    setPilotBusy(true);
    setPilotFeedback(null);
    try {
      const url =
        action === 'execute'
          ? '/api/workforce/execute'
          : `/api/workforce/employees/${encodeURIComponent(selectedPilotCanonicalId)}/${action}`;
      const payload =
        action === 'execute'
          ? { canonicalId: selectedPilotCanonicalId, objective: pilotObjective.trim() }
          : {};
      const res = await fetch(url, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setPilotFeedback(
          `HTTP ${res.status} (${data.reasonCode ?? data.error ?? 'BLOCKED'}): ${data.detail ?? 'Requires authenticated Master Tablet OIDC session.'}`
        );
      } else if (action === 'execute' && data.execution) {
        setPilotFeedback(
          `Executed ${data.execution.canonicalId} (${data.execution.reportType}) · Execution ID ${data.execution.executionId} · SHA-256 ${data.execution.evidenceDigestSha256.slice(0, 16)}... · Veritas: ${data.execution.veritasDecision} · Production Mining Completed: ${String(data.execution.miningProductionMissionCompleted)}`
        );
        await refreshEmbeddedRuntime();
      } else {
        setPilotFeedback(
          `Updated ${selectedPilotCanonicalId} via ${action.toUpperCase()} (state: ${data.employee?.employmentState ?? 'OK'}, qualification: ${data.employee?.qualificationState ?? 'OK'}).`
        );
        await refreshEmbeddedRuntime();
      }
    } catch (err) {
      setPilotFeedback(err instanceof Error ? err.message : 'Unable to reach embedded workforce API');
    } finally {
      setPilotBusy(false);
    }
  };

  const toggleLceInstance = (instanceId: string) => {
    setSelectedInstances((prev) => {
      if (prev.includes(instanceId)) {
        return prev.length > 1 ? prev.filter((id) => id !== instanceId) : prev;
      }
      return [...prev, instanceId];
    });
  };

  const dispatchCreatorMiningControl = async (
    action: 'ACTIVATE_MINING' | 'SUSPEND_MINING' | 'RESUME_MINING' | 'STOP_MINING' | 'SPEND_CRYPTO'
  ) => {
    setMiningBusy(true);
    try {
      const payload =
        action === 'ACTIVATE_MINING'
          ? {
              action,
              instances: selectedInstances,
              resourceBudget: {
                maxHashesPerSlice,
                maxCpuPercent,
                maxPowerWatts,
              },
              autoRecovery: {
                enabled: autoRecoveryEnabled,
                maxConsecutiveFailures,
              },
            }
          : { action };
      const res = await fetch('/api/mining/control', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      setAuthorityAttemptMessage({
        tone: res.ok ? 'amber' : 'red',
        title: res.ok
          ? `Creator Standing Mandate Action Applied (${action})`
          : `Execution Authority Gate Enforced (${action})`,
        message: `HTTP ${res.status} (${data.reasonCode ?? (res.ok ? 'AUTHORIZED' : 'BLOCKED')}): ${data.detail ?? 'Server response recorded.'}`,
      });
      await refreshMiningStatus();
    } catch (err) {
      setAuthorityAttemptMessage({
        tone: 'red',
        title: 'Mining Control Endpoint Error',
        message: err instanceof Error ? err.message : 'Unable to reach /api/mining/control',
      });
    } finally {
      setMiningBusy(false);
    }
  };

  const mandateState = miningStatus?.mandate?.state ?? 'INACTIVE';
  const liveHashrateHs = miningStatus?.telemetry.measuredSustainedHashrateHs ?? 0;
  const lceConnected = Boolean(miningStatus?.telemetry.lceHostConnected);

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToDepartments}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0A1210] border border-emerald-500/20 text-xs font-medium text-emerald-300 hover:bg-[#101D19] whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" /> All 22 Departments
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Pickaxe className="w-4 h-4 text-[#E5B84B]" />
              <h2 className="text-lg font-semibold text-[#F0F9F6]">
                LeeWay Mining Command Center
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Creator-owned permanent occupational Mining department · 8 digital employees · Original LCE-001..005
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void refreshMiningStatus()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0A1210] border border-emerald-500/25 text-xs font-medium text-emerald-300 hover:bg-[#101D19] whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Live Telemetry
          </button>
          <button
            type="button"
            disabled={miningBusy}
            onClick={() => void dispatchCreatorMiningControl('SPEND_CRYPTO')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#161209] border border-[#D4A843]/40 text-xs font-medium text-[#E5B84B] hover:bg-[#221C0D] whitespace-nowrap disabled:opacity-50"
          >
            <Lock className="w-3.5 h-3.5" /> Creator Spend / Transfer (Locked)
          </button>
        </div>
      </div>

      {authorityAttemptMessage && (
        <BoundaryNotice
          tone={authorityAttemptMessage.tone}
          title={authorityAttemptMessage.title}
          authority="Creator Root of Trust + Original LCE Runtime Supervisor"
          message={authorityAttemptMessage.message}
        />
      )}

      {/* 13 Subpage Navigation Strip */}
      <div
        role="tablist"
        aria-label="Mining Command Center Subpages"
        className="flex items-center gap-1 overflow-x-auto pb-2 border-b border-emerald-500/15"
      >
        {MINING_SUBPAGES.map((tab) => {
          const active = subpage === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setSubpage(tab.id)}
              className={`px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-emerald-500/18 text-emerald-300 border border-emerald-400/35'
                  : 'text-slate-400 border border-transparent hover:text-slate-200 hover:bg-emerald-500/[0.06]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* === SUBPAGE 1: MINING OVERVIEW (BUSINESS-FIRST EXECUTIVE SUITE + PROGRESSIVE DISCLOSURE) === */}
      {subpage === 'mining-overview' && (
        <div className="space-y-6">
          {/* Software-Defined CPU Matrix Architectural Hero */}
          <div className="relative rounded-2xl overflow-hidden border border-emerald-500/20 bg-[#070E0C]">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-5 relative min-h-[220px] bg-[#050A09]">
                <img
                  src={VISUAL_ASSETS.miningCpuMatrix}
                  alt="Software-defined LeeWay CPU Matrix and LeeWay GPU optical compute architecture"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070E0C] via-[#070E0C]/35 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#070E0C]" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-[11px]">
                  <span className="px-2.5 py-1 rounded bg-black/75 border border-emerald-500/30 text-emerald-300 font-medium">
                    Software-Defined CPU Matrix &amp; LeeWay GPU
                  </span>
                  <StatusLabel status={lceConnected ? 'LIVE_OBSERVED' : 'NOT_CONNECTED'} compact />
                </div>
              </div>

              <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.16em] text-[#E5B84B] font-semibold">
                    Creator Executive Mining Briefing
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-[#F0F9F6] mt-1">
                    {mandateState === 'ACTIVE' && lceConnected
                      ? 'Mining Operations Are Active Under Your Standing Authorization'
                      : mandateState === 'ACTIVE'
                      ? 'Standing Authorization Active — Waiting for Live Compute Host Connection'
                      : 'Mining Operations Are Standing By for Your Authorization'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                    LeeWay Mining is software-defined across your authorized CPU Matrix and LeeWay Computational Engine (LCE-001 through LCE-005). Eight dedicated digital employees manage operations, diagnostics, and verification while all mining payouts remain strictly locked to your watch-only destination with zero spending keys held.
                  </p>
                </div>

                {/* 6 Direct Creator Questions in Plain Business Language */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#0A1411] border border-emerald-500/18">
                    <div className="text-[11px] text-slate-400">1. Is my operation running?</div>
                    <div className="font-semibold text-[#F0F9F6] mt-1">
                      {mandateState === 'ACTIVE' && lceConnected
                        ? 'Yes — Active & Running'
                        : mandateState === 'SUSPENDED'
                        ? 'Paused by Creator'
                        : mandateState === 'STOPPED'
                        ? 'Stopped & Revoked'
                        : 'No — Standing By'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0A1411] border border-emerald-500/18">
                    <div className="text-[11px] text-slate-400">2. Which workers are active?</div>
                    <div className="font-semibold text-emerald-300 mt-1">
                      {mandateState === 'ACTIVE' && miningStatus?.mandate
                        ? `${miningStatus.mandate.authorizedInstances.join(', ')} (${miningAgents.length} staff assigned)`
                        : `0 Active · ${miningAgents.length} Staff Ready`}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0A1411] border border-emerald-500/18">
                    <div className="text-[11px] text-slate-400">3. What work was performed?</div>
                    <div className="font-semibold text-[#F0F9F6] mt-1 font-mono-tabular">
                      {liveHashrateHs > 0
                        ? `${(miningStatus?.telemetry.totalHashesComputed ?? 0).toLocaleString()} hashes · ${liveHashrateHs.toLocaleString()} H/s`
                        : '0 Verified Hashes Yet'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0A1411] border border-[#D4A843]/25">
                    <div className="text-[11px] text-slate-400">4. Cryptocurrency received?</div>
                    <div className="font-semibold text-[#E5B84B] mt-1">
                      {miningStatus?.configuration.watchOnlyWalletFeedConfigured &&
                      miningStatus.telemetry.lastWalletReconciledAtUtc
                        ? miningStatus.telemetry.confirmedWalletRewardsBtc
                        : 'Unverified — Wallet Feed Offline'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0A1411] border border-emerald-500/18">
                    <div className="text-[11px] text-slate-400">5. Are there any problems?</div>
                    <div className="font-semibold text-amber-300 mt-1 truncate">
                      {miningStatus?.telemetry.lastError
                        ? miningStatus.telemetry.lastError
                        : lceConnected
                        ? 'No active faults observed'
                        : 'Original compute host not connected'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0A1411] border border-[#D4A843]/25">
                    <div className="text-[11px] text-slate-400">6. Do I need to decide anything?</div>
                    <div className="font-semibold text-[#F0F9F6] mt-1">
                      {!miningStatus?.sessionAuth.authenticatedAsCreator
                        ? 'Sign in to authorize operations'
                        : !miningStatus.configuration.lceRuntimeConfigured
                        ? 'Attach LCE host & payout address'
                        : mandateState !== 'ACTIVE'
                        ? 'Ready for Standing Mandate activation'
                        : 'No immediate decision needed'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Distinct Separation: 8 Permanent Mining Employees vs 5 Software-Defined LCE Groups */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <SectionPanel
              title="Your 8 Mining Department Employees"
              subtitle="Persistent synthetic digital staff managing operations — click any employee to open their Employee Book record"
              className="xl:col-span-7"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {miningAgents.map((emp) => (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => onSelectEmployee(emp.id)}
                    className="flex items-center gap-3 p-3 rounded-xl bg-[#08100E] border border-emerald-500/15 hover:border-emerald-400/45 hover:bg-[#0D1A16] text-left transition-colors"
                  >
                    <SyntheticAvatar
                      variant={emp.avatarVariant}
                      alt={`${emp.name} — ${emp.occupation}`}
                      portraitSrc={getEmployeePortraitUrl(emp)}
                      ringTone={getEmployeeAccentTone(emp)}
                      sizeClass="w-12 h-12"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[#F0F9F6] truncate">{emp.name}</div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">{emp.occupation}</div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <StatusLabel status={emp.employmentStatus} compact />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </SectionPanel>

            <SectionPanel
              title="5 Software-Defined Compute Groups (LCE-001..005)"
              subtitle="Execution workers are strictly separate from digital employees · 100 PH/s remains an engineering target, not a live claim"
              accent="gold"
              className="xl:col-span-5"
            >
              <div className="space-y-2.5">
                {LCE_EXECUTION_GROUPS.map((grp) => {
                  const isRunning =
                    mandateState === 'ACTIVE' &&
                    Boolean(miningStatus?.mandate?.authorizedInstances.includes(grp.id)) &&
                    lceConnected;
                  return (
                    <div
                      key={grp.id}
                      className="p-3 rounded-xl bg-[#08100E] border border-emerald-500/14 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Cpu className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="font-mono-tabular text-xs font-semibold text-emerald-300">
                            {grp.id}
                          </span>
                          <span className="text-[11px] text-slate-400 truncate">{grp.label}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                          Target: {grp.targetCapacityPhs} PH/s · {isRunning ? 'Authorized & Active' : 'Standing By'}
                        </div>
                      </div>
                      <StatusLabel status={isRunning ? 'LIVE_OBSERVED' : 'NOT_CONNECTED'} compact />
                    </div>
                  );
                })}
                <div className="pt-2 border-t border-emerald-500/12 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#E5B84B]" />
                    <span>Zero autonomous spending · Watch-only payout enforced</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSubpage('mining-workers')}
                    className="text-emerald-300 hover:text-emerald-200 font-medium"
                  >
                    Inspect Compute Matrix →
                  </button>
                </div>
              </div>
            </SectionPanel>
          </div>

          {/* === CREATOR EXECUTIVE ACTIVATION & STANDING MANDATE CONTROLS === */}
          <SectionPanel
            title="Creator Standing Mining Authorization"
            subtitle="Authorize, pause, resume, or revoke continuous mining under your exclusive Root of Trust · Zero autonomous spending"
            accent="gold"
          >
            <div className="space-y-5 text-xs">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={miningBusy}
                  onClick={() => void dispatchCreatorMiningControl('ACTIVATE_MINING')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-semibold hover:bg-emerald-500/30 disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5" /> Activate Standing Mining Mandate
                </button>
                <button
                  type="button"
                  disabled={miningBusy}
                  onClick={() => void dispatchCreatorMiningControl('SUSPEND_MINING')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#171309] border border-[#D4A843]/40 text-[#E5B84B] font-medium hover:bg-[#241D0D] disabled:opacity-50"
                >
                  <Pause className="w-3.5 h-3.5" /> Pause Operations
                </button>
                <button
                  type="button"
                  disabled={miningBusy}
                  onClick={() => void dispatchCreatorMiningControl('RESUME_MINING')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0D1714] border border-emerald-500/35 text-emerald-300 font-medium hover:bg-[#14241E] disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Resume Operations
                </button>
                <button
                  type="button"
                  disabled={miningBusy}
                  onClick={() => void dispatchCreatorMiningControl('STOP_MINING')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1A0D0E] border border-red-500/40 text-red-300 font-medium hover:bg-[#291315] disabled:opacity-50"
                >
                  <Square className="w-3.5 h-3.5" /> Stop &amp; Revoke Mandate
                </button>
                <span className="ml-auto text-[11px] text-slate-400">
                  Creator Authority:{' '}
                  <span className="font-medium text-slate-200">
                    {miningStatus?.sessionAuth.authenticatedAsCreator
                      ? `Verified (${miningStatus.sessionAuth.principalSub})`
                      : 'Sign in required'}
                  </span>
                </span>
              </div>

              {/* First Production Qualification & Resource Guardrails */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                <div className="xl:col-span-5 p-4 rounded-lg bg-[#08100E] border border-[#D4A843]/25 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#E5B84B]">
                      Selected Compute Groups (First Production Qualification)
                    </span>
                    <span className="font-mono-tabular text-[11px] text-slate-400">
                      {selectedInstances.length} selected
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {P100_INSTANCE_IDS.map((id) => {
                      const checked = selectedInstances.includes(id);
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => toggleLceInstance(id)}
                          className={`px-2.5 py-1.5 rounded-md font-mono-tabular text-[11px] border transition-colors ${
                            checked
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                              : 'bg-[#050A09] border-emerald-500/15 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {id}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Server policy enforces starting with one qualified compute group (<span className="font-mono-tabular text-emerald-300">LCE-001</span>) until first-instance sustained capacity is independently verified.
                  </p>
                </div>

                <div className="xl:col-span-7 p-4 rounded-lg bg-[#08100E] border border-emerald-500/15 space-y-3">
                  <div className="font-semibold text-emerald-300">
                    Safety Limits &amp; Automatic Recovery Boundaries
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-400 block">Hashes / Slice</span>
                      <input
                        type="number"
                        min={500}
                        max={250000}
                        step={500}
                        value={maxHashesPerSlice}
                        onChange={(e) => setMaxHashesPerSlice(Number(e.target.value) || 8000)}
                        className="w-full rounded bg-[#050A09] border border-emerald-500/25 px-2.5 py-1.5 font-mono-tabular text-slate-100"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-400 block">Max CPU %</span>
                      <input
                        type="number"
                        min={10}
                        max={95}
                        value={maxCpuPercent}
                        onChange={(e) => setMaxCpuPercent(Number(e.target.value) || 70)}
                        className="w-full rounded bg-[#050A09] border border-emerald-500/25 px-2.5 py-1.5 font-mono-tabular text-slate-100"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-400 block">Power Ceiling (W)</span>
                      <input
                        type="number"
                        min={50}
                        max={100000}
                        value={maxPowerWatts}
                        onChange={(e) => setMaxPowerWatts(Number(e.target.value) || 3500)}
                        className="w-full rounded bg-[#050A09] border border-emerald-500/25 px-2.5 py-1.5 font-mono-tabular text-slate-100"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-400 block">Max Recovery Retries</span>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={maxConsecutiveFailures}
                        onChange={(e) => setMaxConsecutiveFailures(Number(e.target.value) || 3)}
                        className="w-full rounded bg-[#050A09] border border-emerald-500/25 px-2.5 py-1.5 font-mono-tabular text-slate-100"
                      />
                    </label>
                  </div>
                  <label className="inline-flex items-center gap-2 text-slate-300 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={autoRecoveryEnabled}
                      onChange={(e) => setAutoRecoveryEnabled(e.target.checked)}
                      className="accent-emerald-500"
                    />
                    <span>Enable bounded automatic recovery (pauses and alerts Creator if retry limit is reached)</span>
                  </label>
                </div>
              </div>
            </div>
          </SectionPanel>

          {/* Progressive Disclosure Level 3: Engineering & Cryptographic Details Drawer */}
          <div className="rounded-xl border border-emerald-500/18 bg-[#08100E] overflow-hidden">
            <button
              type="button"
              onClick={() => setShowEngineeringDetails((prev) => !prev)}
              className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-emerald-500/[0.04] transition-colors"
            >
              <div>
                <div className="text-xs font-semibold text-slate-200">
                  Engineering Telemetry, Bitcoin 80-Byte Header Proof &amp; Audit Trail
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Expand for raw telemetry tiles, mandate fencing epoch, SHA-256d block-header verification standard, and autonomous 8-employee logs
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 shrink-0">
                {showEngineeringDetails ? (
                  <>
                    Hide Engineering Details <ChevronUp className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    View Engineering Details <ChevronDown className="w-4 h-4" />
                  </>
                )}
              </span>
            </button>

            {showEngineeringDetails && (
              <div className="p-5 pt-2 border-t border-emerald-500/12 space-y-5 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg bg-[#050A09] border border-emerald-500/15">
                    <div className="text-[11px] text-slate-400">Hashing &amp; Target Standard</div>
                    <div className="font-mono-tabular text-emerald-300 mt-1 break-all">
                      {miningStatus?.hashingStandard ?? 'BITCOIN_80_BYTE_BINARY_BLOCK_HEADER_SHA256D'}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#050A09] border border-emerald-500/15">
                    <div className="text-[11px] text-slate-400">Mandate Fencing Epoch</div>
                    <div className="font-mono-tabular text-[#E5B84B] mt-1">
                      Epoch #{miningStatus?.mandateFencingEpoch ?? 0} · Abort-Fenced Stop/Suspend
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#050A09] border border-[#D4A843]/25">
                    <div className="text-[11px] text-slate-400">Authority Classification</div>
                    <div className="font-mono-tabular text-amber-300 mt-1 break-all">
                      {miningStatus?.authorityClassification ?? 'LOCAL_STAGING_SUBORDINATE_TO_CANONICAL_AUTHORITY'}
                    </div>
                  </div>
                </div>

                {/* 8 Real-Time Observed Operational Inspection Tiles */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-lg bg-[#070E0C] border border-emerald-500/15 space-y-1">
                    <div className="text-[11px] text-slate-400">1. Standing Authorization</div>
                    <div className="font-mono-tabular font-semibold text-emerald-300">{mandateState}</div>
                    <div className="text-[11px] text-slate-400 font-mono-tabular truncate">
                      {miningStatus?.mandate ? miningStatus.mandate.mandateId : 'No active Standing Mandate'}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#070E0C] border border-[#D4A843]/25 space-y-1">
                    <div className="text-[11px] text-slate-400">2. Creator Payout Destination (Watch-Only)</div>
                    <div className="font-mono-tabular font-semibold text-[#E5B84B] truncate">
                      {miningStatus?.configuration.creatorPayoutAddressWatchOnly ??
                        toBusinessStatus(miningStatus?.configuration.payoutReasonCode ?? 'NOT_CONFIGURED')}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Spend Keys Held: 0 · Payout immutable
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#070E0C] border border-emerald-500/15 space-y-1">
                    <div className="text-[11px] text-slate-400">3. Original LCE Host &amp; Supervisor</div>
                    <div className="font-mono-tabular font-semibold text-slate-100">
                      {lceConnected ? 'LCE_HOST_CONNECTED' : 'LCE_HOST_NOT_CONNECTED'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Loop: {miningStatus?.supervisorLoopRunning ? 'RUNNING' : 'IDLE'} · Subsystems:{' '}
                      {miningStatus?.telemetry.lceSubsystemsReported.length ?? 0}/11
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#070E0C] border border-emerald-500/15 space-y-1">
                    <div className="text-[11px] text-slate-400">4. Actual Hash Rate &amp; Cycles</div>
                    <div className="font-mono-tabular font-semibold text-emerald-300">
                      {liveHashrateHs > 0 ? `${liveHashrateHs.toLocaleString()} H/s` : '0 H/s (No Active Work)'}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono-tabular">
                      Cycles: {miningStatus?.telemetry.totalCyclesExecuted ?? 0} · Target:{' '}
                      {miningStatus?.telemetry.targetCapacityPhs ?? 20} PH/s (achieved: false)
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#070E0C] border border-emerald-500/15 space-y-1">
                    <div className="text-[11px] text-slate-400">5. Pool / Network &amp; Stale Jobs</div>
                    <div className="font-mono-tabular font-semibold text-slate-100">
                      {miningStatus?.telemetry.poolOrNetworkState ?? 'NOT_CONNECTED'}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono-tabular">
                      Job: {miningStatus?.telemetry.activeJobId ?? 'NONE'} · Stale:{' '}
                      {miningStatus?.telemetry.staleJobsDetected ?? 0}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#070E0C] border border-emerald-500/15 space-y-1">
                    <div className="text-[11px] text-slate-400">6. Accepted / Rejected Shares</div>
                    <div className="font-mono-tabular font-semibold text-emerald-300">
                      {miningStatus?.telemetry.acceptedShares ?? 0} accepted ·{' '}
                      {miningStatus?.telemetry.rejectedShares ?? 0} rejected
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono-tabular">
                      Recoveries: {miningStatus?.telemetry.recoveriesSucceeded ?? 0}/
                      {miningStatus?.telemetry.recoveriesAttempted ?? 0}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#070E0C] border border-[#D4A843]/25 space-y-1">
                    <div className="text-[11px] text-slate-400">7. Confirmed Wallet Rewards</div>
                    <div className="font-mono-tabular font-semibold text-amber-300 truncate">
                      {miningStatus?.telemetry.confirmedWalletRewardsBtc ?? 'UNVERIFIED'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      UTXOs: {miningStatus?.telemetry.confirmedUtxoCount ?? 'UNAVAILABLE'}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#070E0C] border border-emerald-500/15 space-y-1">
                    <div className="text-[11px] text-slate-400">8. Independent Veritas &amp; Continuum</div>
                    <div className="font-mono-tabular font-semibold text-amber-300 truncate">
                      {miningStatus?.governance.veritasDecision ?? 'PENDING_INDEPENDENT_VERITAS'}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {miningStatus?.telemetry.continuumCheckpointStatus ?? 'NOT_CHECKPOINTED'}
                    </div>
                  </div>
                </div>

                {/* Autonomous 8-Employee Occupational Audit Feed */}
                <div className="pt-3 border-t border-emerald-500/12 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                      <Activity className="w-3.5 h-3.5 text-emerald-400" /> Autonomous 8-Employee Occupational Audit Feed
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono-tabular">
                      Master Tablet Independent: {String(miningStatus?.masterTabletIndependent ?? true)}
                    </span>
                  </div>
                  {miningStatus && miningStatus.recentAutonomousAuditTrail.length > 0 ? (
                    <div className="divide-y divide-emerald-500/10 max-h-56 overflow-y-auto pr-1">
                      {miningStatus.recentAutonomousAuditTrail.slice(0, 12).map((entry) => (
                        <div key={`${entry.timestampUtc}-${entry.evidenceSha256}`} className="py-2 flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-mono-tabular text-[#E5B84B] text-[11px]">
                              {entry.canonicalId} · {entry.action} ({entry.outcome})
                            </div>
                            <div className="text-[11px] text-slate-300 mt-0.5">{entry.detail}</div>
                          </div>
                          <span className="font-mono-tabular text-[10px] text-slate-500 shrink-0">
                            {entry.timestampUtc}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-400">
                      {miningStatus?.sessionAuth.authenticated
                        ? 'No autonomous mining cycles executed yet. Attach LEEWAY_LCE_RUNTIME_URL and LEEWAY_MINING_PAYOUT_ADDRESS and activate via Creator Root of Trust.'
                        : 'Sign in with Creator OIDC authority to view authenticated autonomous audit entries and activate mining.'}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* === SUBPAGE 2: MINING WORKERS (P100 LCE-001..005 + P1000+ EXPANSION) === */}
      {subpage === 'mining-workers' && (
        <div className="space-y-6">
          <SectionPanel
            title="P100 Computational Execution Groups (LCE-001..005 — 5 × 20 PH/s = 100 PH/s Target)"
            subtitle="Computational workers executing hashes — explicitly distinct from digital employees managing mining operations"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-emerald-500/15 text-slate-400">
                    <th className="py-2.5 pr-4">Instance ID</th>
                    <th className="py-2.5 pr-4">Execution Role</th>
                    <th className="py-2.5 pr-4">P100 Target Capacity</th>
                    <th className="py-2.5 pr-4">Live Status</th>
                    <th className="py-2.5">Historical / Evidence Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-500/10">
                  {LCE_EXECUTION_GROUPS.map((grp) => {
                    const authorizedLive =
                      mandateState === 'ACTIVE' &&
                      Boolean(miningStatus?.mandate?.authorizedInstances.includes(grp.id)) &&
                      lceConnected;
                    return (
                      <tr key={grp.id} className="hover:bg-emerald-500/[0.04]">
                        <td className="py-3 pr-4 font-mono-tabular font-semibold text-emerald-300 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <Cpu className="w-3.5 h-3.5" /> {grp.id}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-slate-200 max-w-sm">
                          <div className="font-medium">{grp.label}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">{grp.role}</div>
                        </td>
                        <td className="py-3 pr-4 font-mono-tabular text-[#E5B84B]">
                          {grp.targetCapacityPhs} PH/s Target (NOT achieved)
                        </td>
                        <td className="py-3 pr-4">
                          <StatusLabel status={authorizedLive ? 'LIVE_OBSERVED' : grp.executionState} compact />
                        </td>
                        <td className="py-3 text-[11px] text-slate-400 max-w-md">
                          {authorizedLive
                            ? `Active under Standing Mandate ${miningStatus?.mandate?.mandateId} (${liveHashrateHs.toLocaleString()} H/s measured).`
                            : grp.historicalBenchmarkNote}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </SectionPanel>

          <SectionPanel
            title={MINING_P1000_EXPANSION.title}
            subtitle="Separate expansion mission beyond P100 — architectural target only (achieved: false)"
            accent="gold"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 rounded-lg bg-[#08100E] border border-[#D4A843]/25">
                <div className="text-slate-400">Expansion Scale</div>
                <div className="font-mono-tabular text-base font-semibold text-[#E5B84B] mt-1">
                  {MINING_P1000_EXPANSION.instanceCount} LCE Instances × {MINING_P1000_EXPANSION.perInstanceTargetPhs} PH/s
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#08100E] border border-[#D4A843]/25">
                <div className="text-slate-400">Combined Engineering Target</div>
                <div className="font-mono-tabular text-base font-semibold text-slate-100 mt-1">
                  {MINING_P1000_EXPANSION.combinedTargetLabel}
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#08100E] border border-emerald-500/15">
                <div className="text-slate-400">Demonstration Status</div>
                <div className="mt-1"><StatusLabel status={MINING_P1000_EXPANSION.status} compact /></div>
                <p className="text-[11px] text-slate-400 mt-1">{MINING_P1000_EXPANSION.note}</p>
              </div>
            </div>
          </SectionPanel>
        </div>
      )}

      {/* === SUBPAGE 3: POOL MANAGER === */}
      {subpage === 'pool-manager' && (
        <SectionPanel
          title="Stratum / Mining Job Manager"
          subtitle="Managed by Pool Telemetry Worker (agent-pool-monitor) — real job retrieval, stale detection, and share accounting"
        >
          {!lceConnected ? (
            <BoundaryNotice
              title="Mining Job / Stratum Feed Not Connected"
              authority="Pool Telemetry Collector (agent-pool-monitor)"
              message="No authenticated LCE / Mining Job endpoint is connected. Accepted shares, stale rates, and worker heartbeats remain UNAVAILABLE until LEEWAY_LCE_RUNTIME_URL is configured and activated by the Creator."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/20 space-y-2">
                <div className="font-semibold text-emerald-300">Active Job Stream</div>
                <div className="font-mono-tabular text-slate-200">
                  State: {miningStatus?.telemetry.poolOrNetworkState}
                </div>
                <div className="font-mono-tabular text-slate-400">
                  Active Job ID: {miningStatus?.telemetry.activeJobId ?? 'NONE'}
                </div>
                <div className="font-mono-tabular text-slate-400">
                  Stale Jobs Discarded: {miningStatus?.telemetry.staleJobsDetected ?? 0}
                </div>
              </div>
              <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/20 space-y-2">
                <div className="font-semibold text-emerald-300">Cryptographic Share Accounting</div>
                <div className="font-mono-tabular text-emerald-300">
                  Accepted Shares: {miningStatus?.telemetry.acceptedShares ?? 0}
                </div>
                <div className="font-mono-tabular text-amber-300">
                  Rejected Shares: {miningStatus?.telemetry.rejectedShares ?? 0}
                </div>
                <div className="font-mono-tabular text-slate-400 truncate">
                  Last Share Hash: {miningStatus?.telemetry.lastValidShareHash ?? 'NONE'}
                </div>
              </div>
              <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/20 space-y-2">
                <div className="font-semibold text-slate-200">Configured Endpoints</div>
                <div className="font-mono-tabular text-slate-400 truncate">
                  LCE: {miningStatus?.configuration.lceRuntimeEndpoint ?? 'UNCONFIGURED'}
                </div>
                <div className="font-mono-tabular text-slate-400 truncate">
                  Job API: {miningStatus?.configuration.miningJobApiEndpoint ?? 'LCE_DEFAULT'}
                </div>
                <StatusLabel status="LIVE_OBSERVED" compact />
              </div>
            </div>
          )}
        </SectionPanel>
      )}

      {/* === SUBPAGE 4: BITCOIN WALLET === */}
      {subpage === 'bitcoin-wallet' && (
        <SectionPanel
          title="Watch-Only Bitcoin Wallet Monitor"
          subtitle="Monitored by agent-wallet-ledger & agent-cfo-treasury — ZERO private spending keys in workforce scope"
          accent="gold"
          action={
            <button
              type="button"
              disabled={miningBusy}
              onClick={() => void dispatchCreatorMiningControl('SPEND_CRYPTO')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1A1308] border border-[#D4A843]/40 text-xs font-medium text-[#E5B84B] hover:bg-[#261B0A] disabled:opacity-50"
            >
              <Wallet className="w-3.5 h-3.5" /> Creator-Only Spend (Locked)
            </button>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-lg bg-[#08100E] border border-[#D4A843]/25 space-y-1.5">
              <div className="text-slate-400">Authorized Creator Payout Address</div>
              <div className="font-mono-tabular font-semibold text-[#E5B84B] break-all">
                {miningStatus?.configuration.creatorPayoutAddressWatchOnly ??
                  'CREATOR_PAYOUT_ADDRESS_UNCONFIGURED'}
              </div>
              <p className="text-slate-400">
                WATCH-ONLY (0 spend keys held). No default example address is ever substituted.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/14 space-y-1.5">
              <div className="text-slate-400">Confirmed On-Chain Balance</div>
              <div className="font-mono-tabular font-semibold text-amber-300">
                {miningStatus?.telemetry.confirmedWalletRewardsBtc ?? 'UNVERIFIED'}
              </div>
              <p className="text-slate-400">
                Last reconciled: {miningStatus?.telemetry.lastWalletReconciledAtUtc ?? 'NOT_RECONCILED'}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/14 space-y-1.5">
              <div className="text-slate-400">Confirmed UTXO Count & Custody Lock</div>
              <div className="font-mono-tabular font-semibold text-slate-300">
                {miningStatus?.telemetry.confirmedUtxoCount ?? 'UNAVAILABLE'}
              </div>
              <p className="text-slate-400">
                Selling, transferring, and changing payout destination are permanently locked to Creator hardware authority.
              </p>
            </div>
          </div>
        </SectionPanel>
      )}

      {/* === SUBPAGE 5: REVENUE LEDGER === */}
      {subpage === 'revenue-ledger' && (
        <SectionPanel
          title="Mining Revenue Ledger"
          subtitle="Strict separation between confirmed on-chain payouts and projected engineering estimates"
          accent="gold"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/20 space-y-2">
              <div className="font-semibold text-emerald-300">Confirmed Mining Revenue</div>
              <div className="text-2xl font-mono-tabular text-amber-300">
                {miningStatus?.telemetry.lastWalletReconciledAtUtc
                  ? miningStatus.telemetry.confirmedWalletRewardsBtc
                  : 'UNVERIFIED'}
              </div>
              <p className="text-slate-400">
                Requires authenticated watch-only UTXO verification and Independent Veritas reconciliation receipt.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-[#08100E] border border-[#D4A843]/25 space-y-2">
              <div className="font-semibold text-[#E5B84B]">Projected Target Modeling (Non-Revenue)</div>
              <div className="text-2xl font-mono-tabular text-slate-300">PROPOSED_ONLY</div>
              <p className="text-slate-400">
                Modeling for 100 PH/s and 1 EH/s targets is strictly quarantined from confirmed company revenue.
              </p>
            </div>
          </div>
        </SectionPanel>
      )}

      {/* === SUBPAGE 6: LCE DIAGNOSTICS === */}
      {subpage === 'lce-diagnostics' && (
        <SectionPanel
          title="LCE Diagnostics & Historical Baselines"
          subtitle="Historical diagnostic measurements remain explicitly labeled HISTORICAL_EVIDENCE"
        >
          <div className="divide-y divide-emerald-500/10 text-xs">
            {[
              { id: 'DIAG-HIST-01', scope: 'LCE-001 Architectural Harness', label: 'HISTORICAL_EVIDENCE', detail: 'Historical bench verification archived. Not a live production pool measurement.' },
              { id: 'DIAG-HIST-02', scope: 'LCE-002..004 Thermal & Power Modeling', label: 'HISTORICAL_EVIDENCE', detail: 'Pre-deployment modeling baseline; live sensor feed NOT_CONNECTED.' },
              {
                id: 'DIAG-LIVE-01',
                scope: 'Current Live LCE Probe',
                label: lceConnected ? 'LIVE_OBSERVED' : 'NOT_CONNECTED',
                detail: lceConnected
                  ? `Connected to ${miningStatus?.configuration.lceRuntimeEndpoint} (${miningStatus?.telemetry.lceSubsystemsReported.length ?? 0} subsystems reported, ${liveHashrateHs.toLocaleString()} H/s measured).`
                  : 'Portable runtime discovery found no configured LEEWAY_LCE_RUNTIME_URL in preview container.',
              },
            ].map((row) => (
              <div key={row.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-mono-tabular text-slate-400">{row.id}</div>
                  <div className="font-medium text-slate-200 mt-0.5">{row.scope}</div>
                  <div className="text-slate-400 mt-0.5">{row.detail}</div>
                </div>
                <StatusLabel status={row.label} compact />
              </div>
            ))}
          </div>
        </SectionPanel>
      )}

      {/* === SUBPAGE 7: RESOURCE MATRIX & COMPLETE LEEWAY MINING STACK === */}
      {subpage === 'resource-matrix' && (
        <SectionPanel
          title="LeeWay Mining Hardware & Control Stack Matrix (11 Canonical Subsystems)"
          subtitle="Compute Scheduler (agent-worker-scheduler) visibility across Golden Formula, LCE, LeeWay GPU, PCIe Matrix, LDWMD, VRAM Database, CPU Matrix, Royal Cubit, Guardian, Protection, and Stabilization"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 text-xs">
            {MINING_HARDWARE_STACK.map((item) => {
              const reported = Boolean(
                miningStatus?.telemetry.lceSubsystemsReported.some((s) =>
                  s.toLowerCase().includes(item.name.toLowerCase().split(' ')[0])
                )
              );
              return (
                <div key={item.name} className="p-3.5 rounded-lg bg-[#08100E] border border-emerald-500/15 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-emerald-300">{item.name}</span>
                    <StatusLabel status={reported ? 'LIVE_OBSERVED' : item.status} compact />
                  </div>
                  <p className="text-slate-400 leading-relaxed">{item.role}</p>
                </div>
              );
            })}
          </div>
        </SectionPanel>
      )}

      {/* === SUBPAGE 8: MINING SECURITY === */}
      {subpage === 'mining-security' && (
        <SectionPanel
          title="Mining Operational Security"
          subtitle="Enforced at canonical execution authority — never solely in UI"
          accent="red"
        >
          <div className="space-y-3 text-xs">
            <div className="p-4 rounded-lg bg-[#160B0C] border border-red-500/25 text-red-200 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div>
                <strong>Spend Key Isolation:</strong> No Mining employee or LCE compute group holds private wallet keys, selling/transfer rights, payout override rights, or unsigned firmware push permissions.
              </div>
            </div>
            <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/15 text-slate-300">
              <strong>Standing Mandate Separation:</strong> Authenticated Creator Root of Trust controls Activate, Suspend, Resume, and Stop for Creator-owned mining execution without granting financial spending permissions.
            </div>
          </div>
        </SectionPanel>
      )}

      {/* === SUBPAGE 9: RECOVERY CENTER === */}
      {subpage === 'mining-recovery' && (
        <SectionPanel
          title="Mining Continuity & Recovery Center"
          subtitle="Operated by Diagnostics and Recovery Worker (agent-diagnostics-recovery) via Continuum"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/15 space-y-2">
              <div className="font-semibold text-emerald-300">Continuum Checkpoint & Persistence</div>
              <div className="font-mono-tabular text-slate-200">
                {miningStatus?.telemetry.continuumCheckpointStatus ?? 'NOT_CHECKPOINTED'}
              </div>
              <p className="text-slate-400">
                Standing Mandate persists on disk and auto-resumes across server restarts without requiring the Master Tablet UI to stay open.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/15 space-y-2">
              <div className="font-semibold text-slate-200">Bounded Auto-Recovery Telemetry</div>
              <div className="font-mono-tabular text-emerald-300">
                Attempted: {miningStatus?.telemetry.recoveriesAttempted ?? 0} · Succeeded:{' '}
                {miningStatus?.telemetry.recoveriesSucceeded ?? 0} · Consecutive Failures:{' '}
                {miningStatus?.telemetry.consecutiveFailures ?? 0}
              </div>
              <p className="text-slate-400">
                Auto-recovery restarts stalled LCE sessions within the bounded retry ceiling and cleanly suspends for Creator inspection if exceeded.
              </p>
            </div>
          </div>
        </SectionPanel>
      )}

      {/* === SUBPAGE 10: AGENT WORKFORCE (8 PILOT IDENTITIES + LIVE EMBEDDED EXECUTION CONSOLE) === */}
      {subpage === 'agent-workforce' && (
        <div className="space-y-6">
          <SectionPanel
            title="Mining Workforce Pilot — 8 Canonical Digital Employee Identities"
            subtitle="Distinct from LCE-001..005 hash compute workers · Click any identity to open its 13-tab personnel profile"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {miningAgents.map((emp, idx) => {
                const liveState = runtimeEmployeeMap[emp.canonicalId];
                return (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => onSelectEmployee(emp.id)}
                    className="text-left p-4 rounded-xl bg-[#08100E] border border-emerald-500/16 hover:border-[#D4A843]/45 transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <SyntheticAvatar
                        variant={emp.avatarVariant}
                        alt={emp.name}
                        sizeClass="w-12 h-12"
                        ringTone={emp.avatarVariant === 'executive' ? 'gold' : 'emerald'}
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] font-mono-tabular text-slate-500">Pilot Role 0{idx + 1}</div>
                        <div className="text-sm font-semibold text-[#ECF6F3] leading-snug">{emp.name}</div>
                        <div className="text-[11px] font-mono-tabular text-[#E5B84B] mt-0.5 truncate">
                          {emp.canonicalId}
                        </div>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2">{emp.operationalLimits}</p>
                    <div className="flex items-center justify-between pt-2 border-t border-emerald-500/10">
                      {liveState ? (
                        <span className="font-mono-tabular text-[10px] text-emerald-300">
                          {liveState.employmentState} ({liveState.executionCount} runs)
                        </span>
                      ) : (
                        <StatusLabel status={emp.qualificationStatus} compact />
                      )}
                      <span className="text-[11px] text-emerald-300 font-medium">Profile →</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </SectionPanel>

          <SectionPanel
            title="Callable Embedded Digital Employee Execution Console & Master Tablet Readback"
            subtitle="Authenticated Master Tablet OIDC session required · Enforces 12-boundary Standards gates, 12-stage trace, atomic persistence, and non-self-certifying Veritas boundary"
            accent="gold"
          >
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
                <div className="lg:col-span-4 space-y-1">
                  <label className="text-slate-400 block">Target Mining Pilot Identity</label>
                  <select
                    aria-label="Target Mining Pilot Identity"
                    value={selectedPilotCanonicalId}
                    onChange={(e) => setSelectedPilotCanonicalId(e.target.value)}
                    className="w-full rounded-lg bg-[#060C0A] border border-emerald-500/25 px-3 py-2 text-xs text-slate-100 font-mono-tabular focus:outline-none focus:border-emerald-400"
                  >
                    {miningAgents.map((emp) => (
                      <option key={emp.canonicalId} value={emp.canonicalId}>
                        {emp.canonicalId} — {emp.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="lg:col-span-8 space-y-1">
                  <label className="text-slate-400 block">Operational Assignment Objective</label>
                  <input
                    type="text"
                    value={pilotObjective}
                    onChange={(e) => setPilotObjective(e.target.value)}
                    placeholder="Enter scoped diagnostic or operational assignment objective..."
                    className="w-full rounded-lg bg-[#060C0A] border border-emerald-500/25 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={pilotBusy}
                  onClick={() => void callEmployeeLifecycle('enroll')}
                  className="px-3 py-2 rounded-lg bg-[#0D1714] border border-emerald-500/35 text-emerald-300 font-medium hover:bg-[#14241E] disabled:opacity-50"
                >
                  1. Enroll Identity
                </button>
                <button
                  type="button"
                  disabled={pilotBusy}
                  onClick={() => void callEmployeeLifecycle('qualify')}
                  className="px-3 py-2 rounded-lg bg-[#171309] border border-[#D4A843]/40 text-[#E5B84B] font-medium hover:bg-[#231C0D] disabled:opacity-50"
                >
                  2. Run Standards Qualification Exam
                </button>
                <button
                  type="button"
                  disabled={pilotBusy}
                  onClick={() => void callEmployeeLifecycle('execute')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-semibold hover:bg-emerald-500/30 disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5" /> 3. Dispatch Embedded Employee
                </button>
              </div>

              {pilotFeedback && (
                <div className="p-3 rounded-lg bg-[#08100E] border border-[#D4A843]/35 text-slate-200 font-mono-tabular text-[11px] leading-relaxed">
                  {pilotFeedback}
                </div>
              )}

              <div className="pt-2 border-t border-emerald-500/12 space-y-2">
                <div className="font-semibold text-slate-200">
                  Persisted Execution Readback ({recentExecutions.length})
                </div>
                {recentExecutions.length === 0 ? (
                  <p className="text-slate-400">
                    No persisted tenant executions returned (sign in via Master Tablet OIDC and dispatch a qualified employee to record verifiable evidence).
                  </p>
                ) : (
                  <div className="divide-y divide-emerald-500/10">
                    {recentExecutions.slice(0, 8).map((ex) => (
                      <div key={ex.executionId} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-mono-tabular text-[#E5B84B]">
                            {ex.executionId} · {ex.canonicalId} · {ex.reportType}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono-tabular mt-0.5">
                            SHA-256: {ex.evidenceDigestSha256.slice(0, 20)}... · Completed: {ex.completedAtUtc} · Production Mining: {String(ex.miningProductionMissionCompleted)}
                          </div>
                        </div>
                        <span className="font-mono-tabular text-[11px] text-amber-300">
                          {ex.veritasDecision}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </SectionPanel>
        </div>
      )}

      {/* === SUBPAGE 11: FORMULA MONITOR === */}
      {subpage === 'formula-monitor' && (
        <SectionPanel
          title="Golden Formula Integrity Monitor"
          subtitle="Read-only integrity status — FORMULA_EVALUATOR_STATE: UNEXPOSED | FORMULA_EXECUTION_STATE: NOT_EXECUTED"
          accent="gold"
        >
          <div className="p-4 rounded-lg bg-[#141108] border border-[#D4A843]/35 text-xs space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-semibold text-[#F2D68B]">
                <ShieldCheck className="w-4 h-4" /> One Canonical Golden Formula Boundary (UNEXPOSED)
              </span>
              <StatusLabel status="NOT_CONNECTED" compact />
            </div>
            <p className="text-slate-300 leading-relaxed">
              Canonical evaluator (<span className="font-mono-tabular">env://LEEWAY_FORMULA_BASE_URL</span>) is unconfigured in this preview environment. Formula Evaluator State is strictly <strong>UNEXPOSED</strong> and Formula Execution State is <strong>NOT_EXECUTED</strong>. Zero proprietary formulations or secrets exist in this client.
            </p>
          </div>
        </SectionPanel>
      )}

      {/* === SUBPAGE 12: TELEGRAM REPORTS === */}
      {subpage === 'telegram-reports' && (
        <SectionPanel
          title="Mining Telegram Reports"
          subtitle="Prepared by Receipts and Communications Worker (agent-receipts-comms) — evidence-linked dispatch only"
        >
          <BoundaryNotice
            title="Telegram Relay Not Connected"
            authority="Communications Fabric Telegram Gateway"
            message="Dispatching mining shift briefs to Creator Telegram requires live Communications Fabric authorization. Unverified metrics are automatically redacted from automated briefs."
          />
        </SectionPanel>
      )}

      {/* === SUBPAGE 13: VERITAS RECEIPTS === */}
      {subpage === 'veritas-receipts' && (
        <SectionPanel
          title="Mining Independent Veritas Receipts"
          subtitle="Independent Veritas acceptance records — Runtime and Compliance Officer may submit evidence but cannot issue receipts"
          accent="gold"
        >
          <div className="divide-y divide-emerald-500/10 text-xs">
            {VERITAS_EVIDENCE_RECORDS.map((rec) => (
              <div key={rec.id} className="py-3 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-tabular text-[#E5B84B]">{rec.receiptRef}</span>
                  <StatusLabel status={rec.veritasDecision} compact />
                </div>
                <div className="font-medium text-slate-200">{rec.claimTitle}</div>
                <div className="text-slate-400">
                  Contradicting / Caveat: {rec.contradictingEvidence}
                </div>
              </div>
            ))}
          </div>
        </SectionPanel>
      )}
    </div>
  );
}
