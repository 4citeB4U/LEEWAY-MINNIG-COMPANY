/*
LEEWAY HEADER — DO NOT REMOVE
REGION: UI.TECHNOLOGY.LIVEOPS
TAG: LEEWAY.WORKFORCE.LIVEOPS.PAGE
5WH:
  WHAT: Live Operations and Elastic CPU Matrix inspection workspace
  WHY: Expose real-time local staging compute telemetry, Runtime Fabric status, and selective resource activation honestly
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: src/pages/LiveOperationsPage.tsx
  WHEN: 2026-12-12
  HOW: Queries /api/elastic/status and /api/runtime/probe to display observed host metrics and selective routing policies
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-lce-orchestrator, agent-engineering-lead
AUTHORITY: Leonard Lee — The Creator / LeeWay Industries
LICENSE: PROPRIETARY
*/

import React, { useEffect, useState } from 'react';
import { RefreshCw, ShieldCheck, LogIn, LogOut } from 'lucide-react';
import { DataMode } from '../types/workforce';
import { INITIAL_ASSIGNMENTS, PLATFORM_SERVICES } from '../data/canonicalRegistry';
import {
  BoundaryNotice,
  MetricTile,
  SectionPanel,
  StatusLabel,
} from '../components/ui/Primitives';

interface LiveOperationsPageProps {
  dataMode: DataMode;
}

interface ServerAuthStatus {
  authenticated: boolean;
  creatorRootOfTrustActive: boolean;
  oidcConfigured: boolean;
  reasonCode: string;
  loginUrl?: string;
  principal?: {
    sub: string;
    tenantId: string;
    scopes: string[];
    roles: string[];
    isCreatorAuthority: boolean;
  };
  checkedAtUtc: string;
}

interface ServerRuntimeProbeResponse {
  checkedAtUtc: string;
  overallState: string;
  anyNetworkProbeExecuted: boolean;
  connectedServicesCount: number;
  totalCanonicalServices: number;
  oidc: { configured: boolean; reasonCode: string };
  formula: { formulaEvaluatorState: string; formulaExecutionState: string };
  localRuntimeProbe: { state: string; reasonCode: string; probeExecuted: boolean; httpStatus: number | null; detail: string };
  canonicalMcpProbe: { state: string; reasonCode: string; probeExecuted: boolean; httpStatus: number | null; detail: string };
  envBindings: Record<string, boolean>;
  summary: string;
}

interface ElasticArchitectureStatusResponse {
  checkedAtUtc: string;
  authenticated: boolean;
  authorities: {
    ecosystemId: string;
    goldenFormulaAuthority: string;
    executiveAuthority: string;
    unifiedGpuAuthority: string;
    universalCpuMatrixAuthority: string;
    futureArchitecturalTargetProcessors: number;
    minEligibleProcessors: number;
  };
  scaleHonesty: {
    demonstratedParticipatingNodes: number;
    demonstratedCores: number;
    allocatedCores: number;
    totalPhysicalMemoryMb: number;
    allocatedMemoryMb: number;
    futureArchitecturalTargetProcessors: number;
    millionProcessorDemonstrated: false;
    linearScalingAssumed: false;
    unlimitedMemoryAssumed: false;
  };
  essentialReservationPolicy: {
    minReservedCoresForEssential: number;
    minReservedMemoryMbForEssential: number;
  };
  nextFencingEpoch: number;
  summary: {
    totalNodes: number;
    qualifiedIdleNodes: number;
    activeAllocatedNodes: number;
    disconnectedNodes: number;
    revokedNodes: number;
    activeLeases: number;
    safeWaitingLeases: number;
    releasedLeases: number;
  };
  components: Array<{
    componentId: string;
    displayName: string;
    version: string;
    implementationId: string;
    protectedConstitutional: boolean;
    integrationContract: string;
  }>;
  veritasDecision: string;
}

export function LiveOperationsPage({ dataMode }: LiveOperationsPageProps) {
  const [selectedServiceId, setSelectedServiceId] = useState(PLATFORM_SERVICES[0].id);
  const [probeLoading, setProbeLoading] = useState(false);
  const [probeResponse, setProbeResponse] = useState<ServerRuntimeProbeResponse | null>(null);
  const [probeError, setProbeError] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<ServerAuthStatus | null>(null);
  const [elasticStatus, setElasticStatus] = useState<ElasticArchitectureStatusResponse | null>(null);

  const loadAuthStatus = async () => {
    try {
      const [authRes, elasticRes] = await Promise.all([
        fetch('/api/auth/status', { credentials: 'same-origin' }),
        fetch('/api/elastic/status', { credentials: 'same-origin' }),
      ]);
      if (authRes.ok) {
        setAuthStatus((await authRes.json()) as ServerAuthStatus);
      }
      if (elasticRes.ok) {
        setElasticStatus((await elasticRes.json()) as ElasticArchitectureStatusResponse);
      }
    } catch {
      // Keep unauthenticated state when server unreachable
    }
  };

  useEffect(() => {
    void loadAuthStatus();
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    await loadAuthStatus();
  };

  const selectedService =
    PLATFORM_SERVICES.find((s) => s.id === selectedServiceId) ?? PLATFORM_SERVICES[0];

  const handlePortableDiscoveryProbe = async () => {
    setProbeLoading(true);
    setProbeError(null);
    try {
      const res = await fetch('/api/runtime/probe', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }
      const data = (await res.json()) as ServerRuntimeProbeResponse;
      setProbeResponse(data);
    } catch (err) {
      setProbeError(err instanceof Error ? err.message : 'Unable to reach /api/runtime/probe');
    } finally {
      setProbeLoading(false);
    }
  };

  const connectedCount = probeResponse?.connectedServicesCount ?? 0;

  return (
    <div className="space-y-6">
      <BoundaryNotice
        title="Server-Enforced Portable Discovery & Master Tablet OIDC Session"
        authority="Express Runtime Fabric & OIDC Contract (/api/auth/status, /api/runtime/probe)"
        message="Discovery runs strictly on the server matching 4citeB4U/LeeWay-Agent-Virtual-Tablet/integration/runtime-fabric/workforce-runtime-mcp.mjs and uses HttpOnly OIDC PKCE session cookies (leeway_vt_access) with zero secrets in browser code."
      />

      {authStatus && (
        <SectionPanel
          title="Master Tablet OIDC Root of Trust Session"
          subtitle={`Checked at ${authStatus.checkedAtUtc} · Zero client secrets stored in browser`}
          accent={authStatus.authenticated ? 'emerald' : 'gold'}
          action={
            authStatus.authenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1A0E10] border border-red-500/35 text-xs font-medium text-red-200 hover:bg-[#261215]"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out Session
              </button>
            ) : authStatus.oidcConfigured ? (
              <a
                href="/api/auth/start"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/18 border border-emerald-400/40 text-xs font-medium text-emerald-200 hover:bg-emerald-500/28"
              >
                <LogIn className="w-3.5 h-3.5" /> Sign In via Master Tablet OIDC
              </a>
            ) : (
              <span className="text-[11px] font-mono-tabular text-amber-300">
                OIDC Unconfigured (Fail-Closed)
              </span>
            )
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#08100E] border border-emerald-500/15 space-y-1">
              <div className="text-slate-400">Session State</div>
              <div className="font-mono-tabular text-emerald-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                {authStatus.authenticated ? 'AUTHENTICATED_OIDC_SESSION' : authStatus.reasonCode}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#08100E] border border-emerald-500/15 space-y-1">
              <div className="text-slate-400">Verified Principal & Tenant</div>
              <div className="font-mono-tabular text-slate-200">
                {authStatus.principal
                  ? `${authStatus.principal.sub} @ ${authStatus.principal.tenantId}`
                  : 'NONE (Unauthenticated)'}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#08100E] border border-emerald-500/15 space-y-1">
              <div className="text-slate-400">Creator Root of Trust</div>
              <div className="font-mono-tabular text-[#E5B84B]">
                {authStatus.creatorRootOfTrustActive ? 'CREATOR_SESSION_ACTIVE' : 'NOT_ACTIVE'}
              </div>
            </div>
          </div>
        </SectionPanel>
      )}

      {probeError && (
        <BoundaryNotice
          tone="red"
          title="Runtime Discovery Request Failed"
          authority="POST /api/runtime/probe"
          message={probeError}
        />
      )}

      {probeResponse && (
        <SectionPanel
          title="Server Portable Discovery Probe Result (POST /api/runtime/probe)"
          subtitle={`Checked at ${probeResponse.checkedAtUtc} · Network Probe Executed: ${probeResponse.anyNetworkProbeExecuted ? 'YES' : 'NO (Unconfigured Fail-Closed)'}`}
          accent="gold"
        >
          <div className="space-y-3 text-xs">
            <p className="text-slate-200">{probeResponse.summary}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3 rounded-lg bg-[#08100E] border border-emerald-500/15 space-y-1">
                <div className="text-slate-400">Local Runtime Contract</div>
                <div className="font-mono-tabular text-amber-300">{probeResponse.localRuntimeProbe.reasonCode}</div>
                <div className="text-[11px] text-slate-400">
                  HTTP Sent: {probeResponse.localRuntimeProbe.probeExecuted ? `YES (${probeResponse.localRuntimeProbe.httpStatus ?? 'ERR'})` : 'NO'}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#08100E] border border-emerald-500/15 space-y-1">
                <div className="text-slate-400">Canonical MCP Contract</div>
                <div className="font-mono-tabular text-amber-300">{probeResponse.canonicalMcpProbe.reasonCode}</div>
                <div className="text-[11px] text-slate-400">
                  HTTPS Sent: {probeResponse.canonicalMcpProbe.probeExecuted ? `YES (${probeResponse.canonicalMcpProbe.httpStatus ?? 'ERR'})` : 'NO'}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#08100E] border border-emerald-500/15 space-y-1">
                <div className="text-slate-400">OIDC & Formula Evaluator</div>
                <div className="font-mono-tabular text-amber-300">{probeResponse.oidc.reasonCode}</div>
                <div className="text-[11px] text-slate-400">
                  Formula: {probeResponse.formula.formulaEvaluatorState} / {probeResponse.formula.formulaExecutionState}
                </div>
              </div>
            </div>
          </div>
        </SectionPanel>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricTile label="Authorized Services" value={PLATFORM_SERVICES.length} classification="PROPOSED_CONFIG" detail="Canonical services" />
        <MetricTile label="Services Connected" value={connectedCount} classification="NOT_CONNECTED" detail={`${connectedCount}/${PLATFORM_SERVICES.length} reachable`} accent="amber" />
        <MetricTile label="Live Assignments" value={dataMode === 'fixture' ? '7 (Fixture)' : 'UNAVAILABLE'} classification="NOT_CONNECTED" detail="Queue offline" accent="amber" />
        <MetricTile label="Runtime Health" value="UNAVAILABLE" classification="UNAVAILABLE" detail="No fake uptime %" accent="amber" />
        <MetricTile label="Resource Contention" value="UNAVAILABLE" classification="UNAVAILABLE" detail="Governor offline" />
        <MetricTile label="Active Escalations" value={1} classification="PENDING" detail="Host connection" accent="gold" />
      </div>

      {/* 13 Platform Services Matrix + Service Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <SectionPanel
          title={`Authorized LeeWay Services (${PLATFORM_SERVICES.length})`}
          subtitle="All 13 required runtime, compute, continuity, communications, and verification services"
          className="xl:col-span-8"
          action={
            <button
              type="button"
              disabled={probeLoading}
              onClick={handlePortableDiscoveryProbe}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D1714] border border-emerald-500/30 text-xs font-medium text-emerald-300 hover:bg-[#13241E] disabled:opacity-50 whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${probeLoading ? 'animate-spin' : ''}`} />
              {probeLoading ? 'Probing Server...' : 'Run Server Discovery Check'}
            </button>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PLATFORM_SERVICES.map((svc) => {
              const active = svc.id === selectedService.id;
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => setSelectedServiceId(svc.id)}
                  className={`text-left p-3.5 rounded-xl border transition-colors flex flex-col justify-between gap-2 ${
                    active
                      ? 'bg-[#0F1B17] border-emerald-400/45'
                      : 'bg-[#08100E] border-emerald-500/14 hover:border-emerald-400/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#ECF6F3]">{svc.name}</span>
                    <StatusLabel status={svc.connectionState} compact />
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2">{svc.role}</p>
                  <div className="text-[11px] font-mono-tabular text-slate-500 truncate">
                    {svc.discoveryEndpoint}
                  </div>
                </button>
              );
            })}
          </div>
        </SectionPanel>

        {/* Service Details + Execution Topology */}
        <div className="xl:col-span-4 space-y-6">
          <SectionPanel
            title={`Service Inspector: ${selectedService.name}`}
            subtitle={selectedService.category}
            accent="amber"
          >
            <dl className="space-y-3 text-xs">
              <div>
                <dt className="text-slate-400">Connection State</dt>
                <dd className="mt-1"><StatusLabel status={selectedService.connectionState} /></dd>
              </div>
              <div>
                <dt className="text-slate-400">Canonical Env Contract</dt>
                <dd className="font-mono-tabular text-emerald-300 mt-0.5 break-all">
                  {selectedService.discoveryEndpoint}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Observed Health Detail</dt>
                <dd className="text-slate-200 mt-0.5 leading-relaxed">{selectedService.healthDetail}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Dependencies</dt>
                <dd className="text-slate-300 mt-0.5">
                  {selectedService.dependencies.length > 0
                    ? selectedService.dependencies.join(' · ')
                    : 'Root Infrastructure Layer'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Last Observation</dt>
                <dd className="font-mono-tabular text-amber-300 mt-0.5">
                  {probeResponse ? probeResponse.checkedAtUtc : selectedService.lastObservation}
                </dd>
              </div>
            </dl>
          </SectionPanel>

          <SectionPanel
            title="Canonical Integration Chain"
            subtitle="Authoritative execution flow (Section 9)"
          >
            <ol className="space-y-1.5 text-xs text-slate-300 font-mono-tabular">
              {[
                '01. Creator (Leonard Lee)',
                '02. Master Tablet Interface',
                '03. Agent Lee Executive Intelligence',
                '04. Workforce Identity & Authority',
                '05. Agent Lee Harness → Runtime Fabric',
                '06. Qualified Skills & Authorized Tools',
                '07. LeeWay GPU / Model Hub / Gateway',
                '08. Actual Execution → Continuum',
                '09. Receipt Authority → Independent Veritas',
              ].map((step) => (
                <li key={step} className="py-1 border-b border-emerald-500/10 last:border-0">
                  {step}
                </li>
              ))}
            </ol>
          </SectionPanel>
        </div>
      </div>

      {/* Elastic Sovereign Architecture Panel (Articles I-IX) */}
      {elasticStatus && (
        <SectionPanel
          title="Elastic CPU Matrix, Unified LeeWay GPU & Modular Sovereign Components"
          subtitle={`One Ecosystem (${elasticStatus.authorities.ecosystemId}) · One LeeWay GPU (${elasticStatus.authorities.unifiedGpuAuthority}) · One CPU Matrix (${elasticStatus.authorities.universalCpuMatrixAuthority}) · Fencing Epoch #${elasticStatus.nextFencingEpoch}`}
          accent="gold"
          action={
            <button
              type="button"
              onClick={() => void loadAuthStatus()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D1714] border border-emerald-500/30 text-xs font-medium text-emerald-300 hover:bg-[#13241E]"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Elastic Matrix
            </button>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-lg bg-[#070E0C] border border-emerald-500/15 space-y-1">
                <div className="text-[11px] text-slate-400">Demonstrated Scale vs Target</div>
                <div className="font-mono-tabular font-semibold text-emerald-300">
                  {elasticStatus.scaleHonesty.demonstratedParticipatingNodes} node(s) ·{' '}
                  {elasticStatus.scaleHonesty.demonstratedCores} core(s)
                </div>
                <div className="text-[11px] text-slate-400">
                  Target: 1 → 1,000,000 CPUs (million demonstrated: false)
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#070E0C] border border-emerald-500/15 space-y-1">
                <div className="text-[11px] text-slate-400">Selective Activation Pool</div>
                <div className="font-mono-tabular font-semibold text-slate-100">
                  {elasticStatus.summary.activeAllocatedNodes} active ·{' '}
                  {elasticStatus.summary.qualifiedIdleNodes} idle preserved
                </div>
                <div className="text-[11px] text-slate-400">
                  Allocated: {elasticStatus.scaleHonesty.allocatedCores}c /{' '}
                  {elasticStatus.scaleHonesty.allocatedMemoryMb} MB
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#070E0C] border border-[#D4A843]/25 space-y-1">
                <div className="text-[11px] text-slate-400">Essential Infrastructure Reserve</div>
                <div className="font-mono-tabular font-semibold text-[#E5B84B]">
                  {elasticStatus.essentialReservationPolicy.minReservedCoresForEssential} core(s) ·{' '}
                  {elasticStatus.essentialReservationPolicy.minReservedMemoryMbForEssential} MB
                </div>
                <div className="text-[11px] text-slate-400">
                  Protected for Hosting, Security, Continuity, Comms &amp; Agent Lee
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#070E0C] border border-emerald-500/15 space-y-1">
                <div className="text-[11px] text-slate-400">Workload Leases &amp; Safe Waiting</div>
                <div className="font-mono-tabular font-semibold text-amber-300">
                  {elasticStatus.summary.activeLeases} active · {elasticStatus.summary.safeWaitingLeases} safe-waiting
                </div>
                <div className="text-[11px] text-slate-400">
                  Released: {elasticStatus.summary.releasedLeases} · Veritas: {elasticStatus.veritasDecision}
                </div>
              </div>
            </div>

            <div>
              <div className="font-semibold text-slate-200 mb-2">
                Modular Replaceable &amp; Protected Constitutional Component Contracts ({elasticStatus.components.length})
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                {elasticStatus.components.map((comp) => (
                  <div
                    key={comp.componentId}
                    className={`p-3 rounded-lg bg-[#08100E] border space-y-1 ${
                      comp.protectedConstitutional ? 'border-[#D4A843]/30' : 'border-emerald-500/15'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-200 truncate">{comp.displayName}</span>
                      <span
                        className={`font-mono-tabular text-[10px] shrink-0 ${
                          comp.protectedConstitutional ? 'text-[#E5B84B]' : 'text-emerald-300'
                        }`}
                      >
                        {comp.protectedConstitutional ? 'PROTECTED' : 'REPLACEABLE'}
                      </span>
                    </div>
                    <div className="font-mono-tabular text-[11px] text-slate-400 truncate">
                      {comp.implementationId} · v{comp.version}
                    </div>
                    <div className="font-mono-tabular text-[10px] text-slate-500 truncate">
                      Contract: {comp.integrationContract}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionPanel>
      )}

      {/* Event Timeline */}
      <SectionPanel
        title="Operational Event Timeline & Active Assignments"
        subtitle="Showing documented session observations only — zero manufactured process events"
      >
        <div className="divide-y divide-emerald-500/10 text-xs">
          {INITIAL_ASSIGNMENTS.slice(0, 4).map((asn) => (
            <div key={asn.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono-tabular text-[#E5B84B] mr-2">{asn.id}</span>
                <span className="text-slate-200 font-medium">{asn.title}</span>
              </div>
              <StatusLabel status={asn.verificationStatus} compact />
            </div>
          ))}
        </div>
      </SectionPanel>
    </div>
  );
}
