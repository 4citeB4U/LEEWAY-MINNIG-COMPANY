/*
LEEWAY HEADER — DO NOT REMOVE
REGION: UI.EXECUTIVE.REPORTS
TAG: LEEWAY.WORKFORCE.REPORTS.PAGE
5WH:
  WHAT: Executive daily reports workspace summarizing verified department updates and operational exceptions
  WHY: Keep the Creator informed in plain business language without disguising unconnected feeds as live output
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: src/pages/DailyReportsPage.tsx
  WHEN: 2026-12-12
  HOW: Displays structured department briefings alongside live runtime status verification
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-lee, agent-director-mining
AUTHORITY: Leonard Lee — The Creator / LeeWay Industries
LICENSE: PROPRIETARY
*/

import React, { useState } from 'react';
import { Download, Send } from 'lucide-react';
import { DataMode } from '../types/workforce';
import { DEPARTMENTS, INITIAL_APPROVALS, INITIAL_ASSIGNMENTS } from '../data/canonicalRegistry';
import {
  BoundaryNotice,
  MetricTile,
  SectionPanel,
  StatusLabel,
  SyntheticAvatar,
} from '../components/ui/Primitives';

interface DailyReportsPageProps {
  dataMode: DataMode;
}

const REPORT_ARCHIVE = [
  {
    id: 'RPT-CURRENT',
    date: 'Current Session',
    status: 'UNVERIFIED',
    summary:
      'Master Tablet Workforce Command Center interface build active across all 16 primary pages, 22 department groups, and 13 Mining subpages. Live Runtime Fabric, Sovereign Hosting, Watch-Only Treasury, and Independent Veritas remain NOT_CONNECTED.',
  },
  {
    id: 'RPT-SPEC-BASELINE',
    date: 'Canonical Specification Baseline',
    status: 'HISTORICAL_EVIDENCE',
    summary:
      'Quarantined illustrative reference screenshots from production telemetry; reconciled 197 proposed roles across 22 organizational groups and 8 Mining Workforce Pilot identities.',
  },
];

export function DailyReportsPage({ dataMode }: DailyReportsPageProps) {
  const [selectedReportId, setSelectedReportId] = useState(REPORT_ARCHIVE[0].id);
  const [dispatchNotice, setDispatchNotice] = useState<string | null>(null);

  const selectedReport =
    REPORT_ARCHIVE.find((r) => r.id === selectedReportId) ?? REPORT_ARCHIVE[0];

  const handleExportJson = () => {
    const payload = {
      reportId: selectedReport.id,
      exportedAtUtc: new Date().toISOString(),
      dataMode,
      authorityNotice: 'Non-authoritative Master Tablet report export — unverified live telemetry excluded.',
      summary: selectedReport.summary,
      departmentsCataloged: DEPARTMENTS.length,
      pendingCreatorApprovals: INITIAL_APPROVALS.length,
      trackedAssignments: INITIAL_ASSIGNMENTS.length,
      confirmedRevenue: 'UNVERIFIED',
      liveRuntimeFabric: 'NOT_CONNECTED',
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leeway-daily-report-${selectedReport.id.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setDispatchNotice('Evidence-linked JSON report exported locally with explicit UNVERIFIED / NOT_CONNECTED markers.');
  };

  return (
    <div className="space-y-6">
      {dispatchNotice && (
        <BoundaryNotice
          tone="gold"
          title="Executive Reporting Action"
          authority="Daily Reports Export / Telegram Boundary"
          message={dispatchNotice}
        />
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricTile label="Verified Reports" value={0} classification="NOT_CONNECTED" detail="Runtime offline" accent="amber" />
        <MetricTile label="Completed Assignments" value={0} classification="UNVERIFIED" detail="0 Veritas receipts" accent="amber" />
        <MetricTile label="Blocked / Exceptions" value="UNAVAILABLE" classification="UNAVAILABLE" detail="Live feeds offline" accent="amber" />
        <MetricTile label="Security Incidents" value="UNAVAILABLE" classification="UNAVAILABLE" detail="Observation Window Unbound" accent="amber" />
        <MetricTile label="Revenue Reconciled" value="UNVERIFIED" classification="UNVERIFIED" detail="Watch-only offline" accent="gold" />
        <MetricTile label="Creator Decisions" value={INITIAL_APPROVALS.length} classification="PENDING_CREATOR" detail="In Approvals queue" accent="gold" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Agent Lee Daily Briefing */}
        <SectionPanel
          title="Agent Lee Daily Executive Briefing"
          subtitle="Every claim traces strictly to observed operational evidence — zero fabricated production counts"
          accent="gold"
          className="xl:col-span-5"
          action={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D1714] border border-emerald-500/25 text-xs font-medium text-emerald-300 hover:bg-[#14241F] whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" /> Export JSON
              </button>
              <button
                type="button"
                onClick={() =>
                  setDispatchNotice(
                    'Telegram report dispatch requires live Communications Fabric authorization. Report staged in draft buffer without sending unverified metrics.'
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#171309] border border-[#D4A843]/35 text-xs font-medium text-[#E5B84B] hover:bg-[#221B0D] whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" /> Telegram Relay
              </button>
            </div>
          }
        >
          <div className="flex items-start gap-4 mb-4">
            <SyntheticAvatar
              variant="executive"
              alt="Agent Lee executive briefing"
              sizeClass="w-14 h-14"
              ringTone="gold"
            />
            <div className="text-xs space-y-1.5">
              <div className="font-semibold text-sm text-[#ECF6F3]">{selectedReport.date}</div>
              <StatusLabel status={selectedReport.status} compact />
              <p className="text-slate-300 leading-relaxed pt-1">{selectedReport.summary}</p>
            </div>
          </div>

          <ul className="space-y-2 text-xs text-slate-300 pt-3 border-t border-emerald-500/12">
            <li>· Completed assignments with Veritas receipts: <strong className="font-mono-tabular text-amber-300">0 (UNVERIFIED)</strong></li>
            <li>· Failed / recovery-required assignments: <strong className="font-mono-tabular text-amber-300">1 (Continuity drill awaiting Sovereign Host)</strong></li>
            <li>· Revenue reconciliation: <strong className="font-mono-tabular text-[#E5B84B]">UNVERIFIED — Watch-only BTC feed offline</strong></li>
            <li>· Customer obligations: <strong className="font-mono-tabular text-slate-200">0 active external contracts connected</strong></li>
            <li>· Required Creator decisions: <strong className="font-mono-tabular text-[#E5B84B]">{INITIAL_APPROVALS.length} items pending Root of Trust</strong></li>
          </ul>
        </SectionPanel>

        {/* Department Reports */}
        <SectionPanel
          title="Department Report Rollup"
          subtitle="Live submission status across primary operational groupings"
          className="xl:col-span-4"
        >
          <div className="divide-y divide-emerald-500/10 text-xs">
            {DEPARTMENTS.slice(0, 7).map((dept) => (
              <div key={dept.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-medium text-slate-200 truncate">{dept.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">
                    Director: {dept.directorName} · Awaiting live runtime report
                  </div>
                </div>
                <StatusLabel status="NOT_CONNECTED" compact />
              </div>
            ))}
          </div>
        </SectionPanel>

        {/* Historical Report Archive */}
        <SectionPanel
          title="Historical Report Archive"
          subtitle="Select any archived executive record to inspect"
          className="xl:col-span-3"
        >
          <div className="space-y-2.5 text-xs">
            {REPORT_ARCHIVE.map((r) => {
              const active = r.id === selectedReport.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedReportId(r.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    active
                      ? 'bg-[#0E1A16] border-emerald-400/40'
                      : 'bg-[#08100E] border-emerald-500/14 hover:border-emerald-400/30'
                  }`}
                >
                  <div className="font-mono-tabular text-[11px] text-[#E5B84B]">{r.id}</div>
                  <div className="font-medium text-slate-200 mt-0.5">{r.date}</div>
                  <div className="mt-1.5">
                    <StatusLabel status={r.status} compact />
                  </div>
                </button>
              );
            })}
          </div>
        </SectionPanel>
      </div>
    </div>
  );
}
