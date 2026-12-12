/*
 * LEEWAY HEADER — DO NOT REMOVE
 * REGION: WORKFORCE.UI.PAGES
 * TAG: WORKFORCE.UI.PAGES.OVERVIEW
 * 5WH:
 *   WHAT: My Executive Office — visual headquarters greeting Leonard Lee — The Creator with
 *         Agent Lee's live executive briefing, the 5 core business questions, interactive
 *         suite cards, and progressive disclosure to department & engineering governance views.
 *   WHY:  Replace the dense engineering control panel default with an uncluttered, visually
 *         engaging executive office grounded strictly in real runtime and repository facts.
 *   WHO:  Leonard Lee — The Creator / LeeWay Industries (External Engineering Support Contributor — non-authoritative)
 *   WHERE: /src/pages/OverviewPage.tsx
 *   WHEN: 2026-12-12
 *   HOW:  Fetches live /api/mining/status and /api/elastic/status, formats plain business answers,
 *         and reveals technical implementation tracks only in Department/Engineering views.
 * OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
 * AGENTS: [ASSESS, ALIGN, AGENT_LEE_BRIEFING]
 * AUTHORITY: Governed by LeeWay Canonical Engineering Laws & Permanent Rules R01-R25.
 * LICENSE: PROPRIETARY
 */

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Cpu,
  Crown,
  Landmark,
  Pickaxe,
  Scale,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { DataMode, DisclosureLevel, PageId } from '../types/workforce';
import {
  DEPARTMENTS,
  EMPLOYEES,
  INITIAL_APPROVALS,
  PLATFORM_SERVICES,
  VISUAL_ASSETS,
} from '../data/canonicalRegistry';
import { ACCEPTANCE_CHECKLIST_63, CHECKLIST_PHASES } from '../data/checklist63';
import {
  getEmployeeAccentTone,
  getEmployeePortraitUrl,
  toBusinessStatus,
} from '../utils/businessLanguage';
import {
  LeeWayLogo,
  SectionPanel,
  StatusLabel,
  SyntheticAvatar,
} from '../components/ui/Primitives';

interface OverviewPageProps {
  dataMode: DataMode;
  disclosureLevel: DisclosureLevel;
  onNavigate: (page: PageId) => void;
  onSelectEmployee: (employeeId: string) => void;
  onOpenMining: () => void;
  onOpenChecklist: () => void;
}

interface LiveCompanyPulse {
  miningState: string;
  miningCycles: number;
  miningHashes: number;
  confirmedRewards: string;
  elasticNodesCount: number;
  elasticQualifiedCount: number;
  loaded: boolean;
}

const ENGINEERING_STAGES = [
  { label: 'Investigate', status: 'DONE' },
  { label: 'Diagnose & Spec', status: 'DONE' },
  { label: 'Architecture', status: 'DONE' },
  { label: 'Executive & Server Build', status: 'IN_PROGRESS' },
  { label: 'Live Runtime Integration', status: 'BLOCKED' },
  { label: 'Independent Veritas', status: 'NOT_RUN' },
  { label: 'Production Release', status: 'NOT_STARTED' },
];

export function OverviewPage({
  dataMode,
  disclosureLevel,
  onNavigate,
  onSelectEmployee,
  onOpenMining,
  onOpenChecklist,
}: OverviewPageProps) {
  const [pulse, setPulse] = useState<LiveCompanyPulse>({
    miningState: 'INACTIVE',
    miningCycles: 0,
    miningHashes: 0,
    confirmedRewards: 'Not yet verified',
    elasticNodesCount: 0,
    elasticQualifiedCount: 0,
    loaded: false,
  });

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/mining/status', { credentials: 'same-origin' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch('/api/elastic/status', { credentials: 'same-origin' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([mining, elastic]) => {
      if (!active) return;
      setPulse({
        miningState: mining?.mandate?.state ?? 'INACTIVE',
        miningCycles: mining?.telemetry?.totalCyclesExecuted ?? 0,
        miningHashes: mining?.telemetry?.totalHashesComputed ?? 0,
        confirmedRewards:
          mining?.telemetry?.confirmedWalletRewardsBtc &&
          !String(mining.telemetry.confirmedWalletRewardsBtc).startsWith('UNVERIFIED')
            ? mining.telemetry.confirmedWalletRewardsBtc
            : 'Not yet verified',
        elasticNodesCount: elastic?.summary?.totalRegisteredNodes ?? 0,
        elasticQualifiedCount: elastic?.summary?.qualifiedNodes ?? 0,
        loaded: true,
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const miningPilotEmployees = EMPLOYEES.filter((e) => e.isMiningPilot);
  const pendingApprovalsCount = INITIAL_APPROVALS.filter((a) =>
    a.status.startsWith('PENDING')
  ).length;
  const connectedServicesCount = PLATFORM_SERVICES.filter(
    (s) => s.connectionState === 'AUTHORIZED_EXECUTION'
  ).length;
  const prodDoneCount = ACCEPTANCE_CHECKLIST_63.filter(
    (item) => item.productionAcceptanceStatus === 'DONE'
  ).length;
  const uiDoneCount = ACCEPTANCE_CHECKLIST_63.filter(
    (item) => item.interfaceStatus === 'DONE'
  ).length;

  const isEngineering = disclosureLevel === 'engineering';
  const isDepartmentOrDeeper = disclosureLevel !== 'executive';

  const companyActivitySummary =
    pulse.miningState === 'ACTIVE'
      ? `Mining operations are running under your standing authorization (${pulse.miningCycles.toLocaleString()} cycles completed).`
      : 'Your company structure, 22 department charters, and 8 Mining pilot roles are organized and ready for live connection and Creator activation.';

  return (
    <div className="space-y-8">
      {/* === ARCHITECTURAL EXECUTIVE OFFICE HERO + AGENT LEE BRIEFING === */}
      <section className="relative overflow-hidden rounded-2xl border border-emerald-500/18 bg-[#08100E]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left: Architectural Executive Office Visual with Measured Scrim */}
          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-[320px] bg-[#060C0A]">
            <img
              src={VISUAL_ASSETS.executiveOfficeHero}
              alt="LeeWay Industries Executive Office Suite"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050908]/95 via-[#050908]/45 to-transparent" />
            <div className="absolute top-4 left-4 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#050908]/80 backdrop-blur-sm border border-[#D4A843]/30">
              <LeeWayLogo size={44} />
              <div className="leading-tight">
                <div className="text-[10px] uppercase tracking-[0.2em] text-[#E5B84B] font-semibold">
                  Official Seal
                </div>
                <div className="text-xs font-semibold text-[#F4FBF8]">
                  LeeWay Industries
                </div>
              </div>
            </div>
            <div className="absolute bottom-5 left-5 right-5 space-y-1">
              <div className="text-xs font-medium text-[#E5B84B]">
                LeeWay Industries Headquarters
              </div>
              <div className="text-lg font-semibold text-[#F4FBF8] tracking-tight">
                Office of Leonard Lee — The Creator
              </div>
              <div className="text-xs text-slate-300">
                22 Departments · 8 Mining Pilot Leaders · Creator Root of Trust
              </div>
            </div>
          </div>

          {/* Right: Agent Lee Primary Executive Briefing */}
          <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <SyntheticAvatar
                    variant="executive"
                    portraitSrc={VISUAL_ASSETS.portraitAgentLee}
                    alt="Agent Lee — Chief Executive Intelligence"
                    sizeClass="w-16 h-16"
                    ringTone="gold"
                  />
                  <div>
                    <div className="text-xs font-medium text-[#E5B84B]">
                      Executive Briefing from Agent Lee
                    </div>
                    <h2 className="text-lg font-semibold text-[#F0F9F6] mt-0.5">
                      Good to have you in the office, Creator.
                    </h2>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Chief Executive Intelligence ·{' '}
                      <StatusLabel
                        status="PENDING_VERITAS"
                        showRawCode={isEngineering}
                        compact
                      />
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('reports')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0E1916] border border-emerald-500/25 text-xs font-medium text-emerald-300 hover:bg-[#142420] transition-colors whitespace-nowrap"
                >
                  Open Daily Reports <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-sm text-slate-200 leading-relaxed max-w-2xl">
                {companyActivitySummary}
              </p>

              <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
                To keep every report straight with you: external live company connections (Runtime Fabric, Watch-Only Treasury feed, Sovereign Hosting, and Independent Veritas) are currently unavailable in this workspace, so unverified figures are shown honestly rather than filled in with guesses.
              </p>
            </div>

            {/* Direct Creator Entry Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-emerald-500/12">
              <button
                type="button"
                onClick={onOpenMining}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-500/18 border border-emerald-400/40 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/28 transition-colors whitespace-nowrap"
              >
                <Pickaxe className="w-4 h-4" /> Visit My Mining
              </button>
              <button
                type="button"
                onClick={() => onNavigate('employees')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0E1815] border border-emerald-500/20 text-xs font-medium text-slate-200 hover:border-emerald-400/40 transition-colors whitespace-nowrap"
              >
                <Users className="w-4 h-4 text-emerald-400" /> Open Employee Book
              </button>
              <button
                type="button"
                onClick={() => onNavigate('approvals')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#161209] border border-[#D4A843]/35 text-xs font-medium text-[#E5B84B] hover:bg-[#211A0C] transition-colors whitespace-nowrap"
              >
                <ShieldCheck className="w-4 h-4" /> Review {pendingApprovalsCount} Creator Decisions
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* === THE 5 PLAIN BUSINESS ANSWERS FOR THE CREATOR === */}
      <section aria-label="Company Executive Summary">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-[#ECF6F3]">
            Your Company at a Glance
          </h2>
          <span className="text-xs text-slate-400">
            Plain business answers grounded strictly in verified records
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          <button
            type="button"
            onClick={onOpenMining}
            className="text-left rounded-xl bg-[#0A1210] border border-emerald-500/16 hover:border-emerald-400/40 p-5 flex flex-col justify-between gap-3 transition-colors"
          >
            <span className="text-xs text-slate-400">1. What the company is doing</span>
            <div className="text-base font-semibold text-[#ECF6F3]">
              {pulse.miningState === 'ACTIVE'
                ? 'Mining under standing mandate'
                : 'Ready for live connection'}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Mining is currently {toBusinessStatus(pulse.miningState).toLowerCase()}.{' '}
              {connectedServicesCount} of {PLATFORM_SERVICES.length} live platform links connected.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('employees')}
            className="text-left rounded-xl bg-[#0A1210] border border-emerald-500/16 hover:border-emerald-400/40 p-5 flex flex-col justify-between gap-3 transition-colors"
          >
            <span className="text-xs text-slate-400">2. What employees are working on</span>
            <div className="text-base font-semibold text-[#ECF6F3]">
              {dataMode === 'fixture' ? '12 sample profiles active' : 'Awaiting enrollment'}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {EMPLOYEES.length} leadership &amp; Mining roles are defined; live staff enrollment awaits Creator sign-in.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('veritas')}
            className="text-left rounded-xl bg-[#0A1210] border border-emerald-500/16 hover:border-emerald-400/40 p-5 flex flex-col justify-between gap-3 transition-colors"
          >
            <span className="text-xs text-slate-400">3. What has been accomplished</span>
            <div className="text-base font-semibold text-[#ECF6F3]">
              {pulse.miningCycles > 0
                ? `${pulse.miningCycles.toLocaleString()} verified work cycles`
                : 'Executive office & controls built'}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {pulse.miningHashes > 0
                ? `${pulse.miningHashes.toLocaleString()} cryptographic hashes measured.`
                : 'Independent Veritas review has not yet been run on live production operations.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('treasury')}
            className="text-left rounded-xl bg-[#0A1210] border border-[#D4A843]/25 hover:border-[#D4A843]/50 p-5 flex flex-col justify-between gap-3 transition-colors"
          >
            <span className="text-xs text-slate-400">4. Actual revenue received</span>
            <div className="text-base font-semibold text-[#E5B84B] font-mono-tabular">
              {pulse.confirmedRewards}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Watch-only treasury feed is not connected. Spending stays locked exclusively to the Creator.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('approvals')}
            className="text-left rounded-xl bg-[#0A1210] border border-[#D4A843]/25 hover:border-[#D4A843]/50 p-5 flex flex-col justify-between gap-3 transition-colors"
          >
            <span className="text-xs text-slate-400">5. What requires your attention</span>
            <div className="text-base font-semibold text-[#E5B84B] font-mono-tabular">
              {pendingApprovalsCount} pending decisions
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Connect live company endpoints and review pending enrollment, mining, and treasury decisions.
            </p>
          </button>
        </div>
      </section>

      {/* === VISIT YOUR COMPANY SUITES (VISUAL ENTRY CARDS) === */}
      <section aria-label="Company Suites">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-[#ECF6F3]">
            Step Inside Your Company
          </h2>
          <span className="text-xs text-slate-400">
            Visit any department, meet your leadership team, or inspect your computing engine
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Mining Suite Card */}
          <button
            type="button"
            onClick={onOpenMining}
            className="group text-left overflow-hidden rounded-2xl bg-[#0A1210] border border-emerald-500/18 hover:border-emerald-400/45 transition-colors flex flex-col"
          >
            <div className="relative h-40 w-full overflow-hidden bg-[#060C0A]">
              <img
                src={VISUAL_ASSETS.miningCpuMatrix}
                alt="Software-defined CPU Matrix and LeeWay GPU mining chamber"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A1210] via-[#0A1210]/30 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs">
                <span className="font-medium text-emerald-300">My Mining</span>
                <span className="text-slate-300">Software-Defined CPU</span>
              </div>
            </div>
            <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#ECF6F3]">
                  LeeWay Mining Operations
                </h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  8 permanent Mining specialists and 5 software-defined CPU computation groups operating exclusively under your standing mandate.
                </p>
              </div>
              <div className="pt-3 mt-3 border-t border-emerald-500/10 flex items-center justify-between text-xs">
                <StatusLabel status={pulse.miningState} compact />
                <span className="text-emerald-300 font-medium inline-flex items-center gap-1">
                  Enter Mining <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </button>

          {/* Treasury Suite Card */}
          <button
            type="button"
            onClick={() => onNavigate('treasury')}
            className="group text-left overflow-hidden rounded-2xl bg-[#0A1210] border border-[#D4A843]/24 hover:border-[#D4A843]/50 transition-colors flex flex-col"
          >
            <div className="relative h-40 w-full overflow-hidden bg-[#060C0A]">
              <img
                src={VISUAL_ASSETS.treasuryVault}
                alt="LeeWay Company Treasury Vault and Financial Governance Room"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A1210] via-[#0A1210]/30 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs">
                <span className="font-medium text-[#E5B84B]">My Treasury</span>
                <span className="text-slate-300">Watch-Only Custody</span>
              </div>
            </div>
            <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#ECF6F3]">
                  Company Treasury &amp; Revenue
                </h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  Confirmed payouts received, department expense discipline, and watch-only Bitcoin tracking. Employees hold zero spending keys.
                </p>
              </div>
              <div className="pt-3 mt-3 border-t border-emerald-500/10 flex items-center justify-between text-xs">
                <span className="font-mono-tabular text-[#E5B84B]">{pulse.confirmedRewards}</span>
                <span className="text-[#E5B84B] font-medium inline-flex items-center gap-1">
                  Enter Treasury <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </button>

          {/* Departments & Technology Card */}
          <div className="rounded-2xl bg-[#0A1210] border border-emerald-500/18 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-emerald-300">Company Structure</span>
                <span className="text-slate-400 font-mono-tabular">22 Offices</span>
              </div>
              <h3 className="text-base font-semibold text-[#ECF6F3]">
                Departments &amp; Sovereign Technology
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Explore all 22 organizational departments or inspect your Elastic CPU Matrix, Unified LeeWay GPU, and Independent Veritas protections.
              </p>

              <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs">
                <div className="p-3 rounded-lg bg-[#070E0C] border border-emerald-500/12">
                  <div className="text-slate-400">Departments</div>
                  <div className="font-mono-tabular font-semibold text-[#ECF6F3] text-base mt-0.5">
                    {DEPARTMENTS.length}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#070E0C] border border-emerald-500/12">
                  <div className="text-slate-400">Compute Nodes</div>
                  <div className="font-mono-tabular font-semibold text-emerald-300 text-base mt-0.5">
                    {pulse.elasticQualifiedCount}/{pulse.elasticNodesCount}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-emerald-500/10">
              <button
                type="button"
                onClick={() => onNavigate('departments')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0E1815] border border-emerald-500/20 text-xs font-medium text-slate-200 hover:border-emerald-400/40 transition-colors"
              >
                <Building2 className="w-3.5 h-3.5 text-emerald-400" /> Departments
              </button>
              <button
                type="button"
                onClick={() => onNavigate('operations')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0E1815] border border-emerald-500/20 text-xs font-medium text-slate-200 hover:border-emerald-400/40 transition-colors"
              >
                <Cpu className="w-3.5 h-3.5 text-[#E5B84B]" /> Technology
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* === MEET YOUR LEADERSHIP & MINING TEAM (PORTRAIT PREVIEW STRIP) === */}
      <SectionPanel
        title="Leadership & Mining Pilot Team"
        subtitle="Select any digital employee portrait to open their interactive Employee Book profile"
        action={
          <button
            type="button"
            onClick={() => onNavigate('employees')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 hover:text-emerald-200 whitespace-nowrap"
          >
            View Full Employee Book ({EMPLOYEES.length}) <ArrowRight className="w-3.5 h-3.5" />
          </button>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {miningPilotEmployees.slice(0, 8).map((emp) => (
            <button
              key={emp.id}
              type="button"
              onClick={() => onSelectEmployee(emp.id)}
              className="text-left p-4 rounded-xl bg-[#070E0C] border border-emerald-500/14 hover:border-[#D4A843]/45 transition-colors flex items-start gap-3.5"
            >
              <SyntheticAvatar
                variant={emp.avatarVariant}
                portraitSrc={getEmployeePortraitUrl(emp)}
                alt={`${emp.name} synthetic light-being portrait`}
                sizeClass="w-12 h-12"
                ringTone={getEmployeeAccentTone(emp)}
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-sm font-semibold text-[#ECF6F3] truncate">
                  {emp.name}
                </div>
                <div className="text-xs text-slate-400 truncate">{emp.departmentName}</div>
                <div className="pt-1">
                  <StatusLabel
                    status={emp.employmentStatus}
                    showRawCode={isEngineering}
                    compact
                  />
                </div>
              </div>
            </button>
          ))}
        </div>
      </SectionPanel>

      {/* === LEVEL 2: DEPARTMENT & COMPANY LEADERSHIP STRUCTURE === */}
      {isDepartmentOrDeeper && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <SectionPanel
            title="Company Leadership Structure"
            subtitle="Clear authority flow from the Creator through Agent Lee and department directors"
            className="lg:col-span-7"
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
              <div className="sm:col-span-8 space-y-2.5">
                <div className="p-3.5 rounded-lg bg-[#141108] border border-[#D4A843]/35 flex items-center gap-3">
                  <Crown className="w-5 h-5 text-[#E5B84B] shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-[#F5D98E]">
                      Leonard Lee — The Creator
                    </div>
                    <div className="text-xs text-slate-400">
                      Owner · Executive Authority · Final Financial Approval
                    </div>
                  </div>
                </div>
                <div className="pl-5 space-y-2">
                  <div className="p-3 rounded-lg bg-[#0D1714] border border-emerald-500/25 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-emerald-300">Agent Lee</div>
                      <div className="text-[11px] text-slate-400">Chief Executive Intelligence</div>
                    </div>
                    <span className="text-[11px] text-slate-400">Company Briefing Lead</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#08100E] border border-emerald-500/14 text-xs text-slate-300">
                    22 Department Directors → Specialist Agents → Digital &amp; Service Workers
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('veritas')}
                className="sm:col-span-4 p-4 rounded-lg bg-[#12100A] border border-[#D4A843]/35 hover:border-[#D4A843]/60 flex flex-col justify-center items-center text-center gap-2 transition-colors"
              >
                <Scale className="w-6 h-6 text-[#E5B84B]" />
                <div className="text-xs font-semibold text-[#F3D78B]">Independent Veritas</div>
                <div className="text-[11px] text-slate-400 leading-relaxed">
                  Independent verification outside management approval
                </div>
                <StatusLabel status="NOT_CONNECTED" showRawCode={isEngineering} compact />
              </button>
            </div>
          </SectionPanel>

          <SectionPanel
            title="Readiness Progress"
            subtitle="Separates interface completion from independent production verification"
            className="lg:col-span-5"
            action={
              <button
                type="button"
                onClick={onOpenChecklist}
                className="text-xs font-medium text-[#E5B84B] hover:text-[#F5D98E] whitespace-nowrap"
              >
                Open 63-Item Audit →
              </button>
            }
          >
            <div className="grid grid-cols-2 gap-3 pb-3 mb-3 border-b border-emerald-500/12 text-xs">
              <div>
                <div className="text-slate-400">Executive Surface</div>
                <div className="font-mono-tabular font-semibold text-emerald-400 text-base mt-0.5">
                  {uiDoneCount} / 63
                </div>
              </div>
              <div>
                <div className="text-slate-400">Production Accepted</div>
                <div className="font-mono-tabular font-semibold text-amber-300 text-base mt-0.5">
                  {prodDoneCount} / 63
                </div>
              </div>
            </div>
            <div className="space-y-2">
              {CHECKLIST_PHASES.slice(0, 5).map((phase) => {
                const phaseItems = ACCEPTANCE_CHECKLIST_63.filter(
                  (i) => i.phaseRoman === phase.roman
                );
                const uiComplete = phaseItems.filter((i) => i.interfaceStatus === 'DONE').length;
                const uiPct = Math.round((uiComplete / phase.count) * 100);
                return (
                  <div key={phase.roman} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="text-slate-300 truncate">{phase.name}</span>
                      <span className="font-mono-tabular text-[11px] text-slate-400 shrink-0">
                        {uiComplete}/{phase.count}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#13201C] overflow-hidden">
                      <div
                        className="h-full bg-emerald-500/75 rounded-full"
                        style={{ width: `${uiPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionPanel>
        </div>
      )}

      {/* === LEVEL 3: ENGINEERING & CONSTITUTIONAL VIEW (EXPANDED ON DEMAND) === */}
      {isEngineering && (
        <div className="space-y-5">
          <SectionPanel
            title="Engineering Lifecycle & Constitutional Controls"
            subtitle="Authoritative engineering stage tracking and canonical status codes"
            accent="gold"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {ENGINEERING_STAGES.map((stage, idx) => (
                <div
                  key={stage.label}
                  className="p-3 rounded-lg bg-[#08100E] border border-emerald-500/14 flex flex-col justify-between gap-2"
                >
                  <div className="text-[11px] font-mono-tabular text-slate-500">
                    Stage 0{idx + 1}
                  </div>
                  <div className="text-xs font-semibold text-slate-200">{stage.label}</div>
                  <StatusLabel status={stage.status} showRawCode compact />
                </div>
              ))}
            </div>
          </SectionPanel>

          <div className="rounded-xl bg-[#08100E] border border-[#D4A843]/25 px-4 py-3 flex flex-wrap items-center justify-between gap-2 font-mono-tabular text-[11px] text-slate-300">
            <span className="text-[#E5B84B] font-semibold">CANONICAL EVIDENCE BOUNDARY</span>
            <span>
              FORMULA_EVALUATOR: UNEXPOSED | FORMULA: NOT_EXECUTED | RUNTIME: NOT_EXECUTED | VERITAS: NOT_RUN | RECEIPT: NOT_AVAILABLE
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
