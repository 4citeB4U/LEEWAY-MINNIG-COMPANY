/*
LEEWAY HEADER — DO NOT REMOVE
REGION: UI.TECHNOLOGY.RECOVERY
TAG: LEEWAY.WORKFORCE.RECOVERY.PAGE
5WH:
  WHAT: Incident recovery, quarantine inspection, and fail-closed resilience command center
  WHY: Provide clear visibility into bounded auto-recovery limits, storage corruption quarantine, and escalation paths
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: src/pages/RecoveryCenterPage.tsx
  WHEN: 2026-12-12
  HOW: Presents recovery playbooks, failover rules, and Creator escalation thresholds
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-diagnostics-recovery, agent-security-ciso
AUTHORITY: Leonard Lee — The Creator / LeeWay Industries
LICENSE: PROPRIETARY
*/

import React, { useState } from 'react';
import { ExternalLink, RotateCcw } from 'lucide-react';
import { DataMode } from '../types/workforce';
import { CANONICAL_REPOSITORIES, INITIAL_ASSIGNMENTS } from '../data/canonicalRegistry';
import {
  BoundaryNotice,
  MetricTile,
  SectionPanel,
  StatusLabel,
} from '../components/ui/Primitives';

interface RecoveryCenterPageProps {
  dataMode: DataMode;
}

export function RecoveryCenterPage({ dataMode }: RecoveryCenterPageProps) {
  const [probeLoading, setProbeLoading] = useState(false);
  const [probeResult, setProbeResult] = useState<{
    checkedAtUtc: string;
    continuumConfigured: boolean;
    drillExecuted: boolean;
    recoveryPlaybookVerified: boolean;
    state: string;
    reasonCode: string;
    detail: string;
  } | null>(null);

  const recoveryAssignments = INITIAL_ASSIGNMENTS.filter(
    (a) => a.status === 'recovery_required' || a.status === 'blocked'
  );

  const runRecoveryProbe = async () => {
    setProbeLoading(true);
    try {
      const res = await fetch('/api/recovery/probe', { method: 'POST', credentials: 'same-origin' });
      const data = await res.json();
      setProbeResult(data);
    } catch (err) {
      setProbeResult({
        checkedAtUtc: new Date().toISOString(),
        continuumConfigured: false,
        drillExecuted: false,
        recoveryPlaybookVerified: false,
        state: 'BLOCKED',
        reasonCode: 'PROBE_NETWORK_ERROR',
        detail: err instanceof Error ? err.message : 'Unable to reach /api/recovery/probe',
      });
    } finally {
      setProbeLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <BoundaryNotice
        tone="gold"
        title="Master Tablet Disconnection Independence Architecture"
        authority="Continuum + Sovereign Hosting (/api/recovery/probe)"
        message="Closing the Master Tablet must NEVER terminate independently hosted, authorized LeeWay workforce operations. The Master Tablet is strictly the executive management interface, not the sole execution host."
      />

      {probeResult && (
        <BoundaryNotice
          tone="red"
          title={`Continuum Probe Result — ${probeResult.reasonCode}`}
          authority={`drillExecuted: ${String(probeResult.drillExecuted)} | recoveryPlaybookVerified: ${String(probeResult.recoveryPlaybookVerified)}`}
          message={`${probeResult.detail} (Checked: ${probeResult.checkedAtUtc})`}
        />
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricTile label="Recovery Obligations" value={recoveryAssignments.length} classification="PENDING" detail="Blocked / Continuity" accent="amber" />
        <MetricTile label="Continuum Checkpoints" value="UNAVAILABLE" classification="NOT_CONNECTED" detail="Host offline" accent="amber" />
        <MetricTile label="Backup Integrity" value="UNVERIFIED" classification="UNVERIFIED" detail="Requires digest check" accent="amber" />
        <MetricTile label="Device Recovery" value="UNBOUND" classification="NOT_CONNECTED" detail="Device Bridge offline" />
        <MetricTile label="GitHub Emergency Refs" value={CANONICAL_REPOSITORIES.length} classification="SOURCE_AUDIT_ONLY" detail="4citeB4U canonical" />
        <MetricTile label="Tablet Close Impact" value="ISOLATED" classification="PROPOSED_CONFIG" detail="Host-independent" accent="gold" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Recovery Obligations & Restoration Controls */}
        <SectionPanel
          title="Failed Assignments & Active Recovery Obligations"
          subtitle={`Mode: ${dataMode === 'canonical' ? 'Canonical Boundary' : 'Isolated Fixture Preview'}`}
          className="xl:col-span-7"
          action={
            <button
              type="button"
              disabled={probeLoading}
              onClick={() => void runRecoveryProbe()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D1714] border border-emerald-500/30 text-xs font-medium text-emerald-300 hover:bg-[#13241E] whitespace-nowrap disabled:opacity-50"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${probeLoading ? 'animate-spin' : ''}`} />
              {probeLoading ? 'Probing Continuum...' : 'Request Continuity Drill'}
            </button>
          }
        >
          <div className="space-y-3 text-xs">
            {recoveryAssignments.map((asn) => (
              <div
                key={asn.id}
                className="p-4 rounded-xl bg-[#08100E] border border-amber-500/20 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-tabular text-[#E5B84B]">
                    {asn.id} · {asn.departmentName}
                  </span>
                  <StatusLabel status={asn.verificationStatus} compact />
                </div>
                <div className="text-sm font-medium text-[#ECF6F3]">{asn.title}</div>
                <div className="text-slate-300">
                  <strong>Recovery Obligation:</strong> {asn.recoveryObligation}
                </div>
                <div className="text-[11px] text-slate-400">
                  Dependencies: {asn.dependencies.join(' · ')}
                </div>
              </div>
            ))}
          </div>
        </SectionPanel>

        {/* Canonical GitHub Emergency Recovery References */}
        <SectionPanel
          title="Canonical GitHub Emergency Recovery References"
          subtitle="Authoritative LeeWay repositories for clean restoration and rollback"
          accent="gold"
          className="xl:col-span-5"
        >
          <div className="divide-y divide-emerald-500/10 text-xs">
            {CANONICAL_REPOSITORIES.map((repo) => (
              <div key={repo.name} className="py-3 flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono-tabular font-semibold text-emerald-300">{repo.name}</div>
                  <div className="text-slate-400 mt-0.5">{repo.role}</div>
                </div>
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#E5B84B] hover:text-[#F5D98E] shrink-0"
                >
                  Repo <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </SectionPanel>
      </div>

      {/* Restoration Checklist */}
      <SectionPanel
        title="Service, Device & Dependency Restoration Matrix"
        subtitle="Ordered restoration sequence under LeeWay Continuity Authority"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {[
            { step: '01. Root of Trust & Auth', state: 'NOT_CONNECTED', note: 'Restore cryptographic identity before unlocking any operational worker.' },
            { step: '02. Continuum Checkpoints', state: 'NOT_CONNECTED', note: 'Verify backup digest integrity prior to state replay.' },
            { step: '03. Runtime Fabric & GPU', state: 'NOT_CONNECTED', note: 'Bring up shared Model Hub/Gateway and Resource Governor limits.' },
            { step: '04. Device Bridge & Comms', state: 'NOT_CONNECTED', note: 'Reconnect Master Tablet, Edge RTC, and Telegram executive relay.' },
          ].map((item) => (
            <div key={item.step} className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/14 space-y-2">
              <div className="font-semibold text-[#ECF6F3]">{item.step}</div>
              <StatusLabel status={item.state} compact />
              <p className="text-slate-400 leading-relaxed">{item.note}</p>
            </div>
          ))}
        </div>
      </SectionPanel>
    </div>
  );
}
