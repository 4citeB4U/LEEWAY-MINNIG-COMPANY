/*
LEEWAY HEADER — DO NOT REMOVE
REGION: UI.WORKFORCE.PERFORMANCE
TAG: LEEWAY.WORKFORCE.PERFORMANCE.PAGE
5WH:
  WHAT: Workforce performance, qualification metrics, and operational reliability review page
  WHY: Track verified employee execution counts and qualification scores without inventing synthetic KPIs
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: src/pages/PerformancePage.tsx
  WHEN: 2026-12-12
  HOW: Displays observed employee performance boundaries and department readiness breakdowns
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-lee, agent-compliance-veritas
AUTHORITY: Leonard Lee — The Creator / LeeWay Industries
LICENSE: PROPRIETARY
*/

import React from 'react';
import { DataMode } from '../types/workforce';
import { DEPARTMENTS, EMPLOYEES } from '../data/canonicalRegistry';
import {
  BoundaryNotice,
  MetricTile,
  SectionPanel,
  StatusLabel,
} from '../components/ui/Primitives';

interface PerformancePageProps {
  dataMode: DataMode;
}

const PERFORMANCE_METRICS = [
  { metric: 'Actual Completed Assignments', value: '0 (UNVERIFIED)', source: 'Runtime Fabric + Receipt Authority', observed: 'UNAVAILABLE', status: 'NOT_CONNECTED' },
  { metric: 'Independent Veritas Acceptance Rate', value: 'UNAVAILABLE', source: 'Independent Veritas', observed: 'UNAVAILABLE', status: 'NOT_CONNECTED' },
  { metric: 'Verified Output Volume', value: 'UNVERIFIED', source: 'Receipt Authority Custody', observed: 'UNAVAILABLE', status: 'UNVERIFIED' },
  { metric: 'Median Execution Duration', value: 'UNAVAILABLE', source: 'Runtime Supervisor', observed: 'UNAVAILABLE', status: 'NOT_CONNECTED' },
  { metric: 'GPU / CPU Resource Consumption', value: 'UNAVAILABLE', source: 'Resource Governor', observed: 'UNAVAILABLE', status: 'NOT_CONNECTED' },
  { metric: 'Execution Error & Retry Rate', value: 'UNAVAILABLE', source: 'Runtime Supervisor', observed: 'UNAVAILABLE', status: 'NOT_CONNECTED' },
  { metric: 'Recovery Effectiveness', value: 'UNAVAILABLE', source: 'Continuum Recovery Harness', observed: 'UNAVAILABLE', status: 'NOT_CONNECTED' },
  { metric: 'Customer Service SLA Resolution', value: 'UNAVAILABLE', source: 'External Work Consent Ledger', observed: 'UNAVAILABLE', status: 'NOT_CONNECTED' },
];

export function PerformancePage({ dataMode }: PerformancePageProps) {
  return (
    <div className="space-y-6">
      <BoundaryNotice
        tone="gold"
        title="Evidence-Only Performance Governance (Zero Vanity Scoring)"
        authority="Receipt Authority + Independent Veritas"
        message="LeeWay Performance never rewards an employee for generating text or self-declaring task completion. Every metric identifies its authoritative source and observation time; disconnected sources explicitly display UNAVAILABLE or UNVERIFIED."
      />

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricTile label="Verified Assignments" value={0} classification="UNVERIFIED" detail="0 receipts" accent="amber" />
        <MetricTile label="Acceptance Rate" value="UNAVAILABLE" classification="NOT_CONNECTED" detail="Veritas offline" accent="amber" />
        <MetricTile label="Error Rate" value="UNAVAILABLE" classification="NOT_CONNECTED" detail="Supervisor offline" />
        <MetricTile label="Recovery Success" value="UNAVAILABLE" classification="NOT_CONNECTED" detail="Continuum offline" />
        <MetricTile label="Customer SLA" value="UNAVAILABLE" classification="NOT_CONNECTED" detail="0 external live" />
        <MetricTile label="Primary Bottleneck" value="Live Auth" classification="BLOCKED" detail="Runtime Fabric" accent="red" />
      </div>

      {/* Source-Attributed Metrics Table */}
      <SectionPanel
        title="Source-Attributed Workforce Metrics"
        subtitle={`Observation mode: ${dataMode === 'canonical' ? 'Canonical Unconnected' : 'Isolated Fixture Preview (Non-Production)'}`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-emerald-500/15 text-slate-400">
                <th className="py-2.5 pr-4">Performance Measure</th>
                <th className="py-2.5 pr-4">Current Value</th>
                <th className="py-2.5 pr-4">Source Authority</th>
                <th className="py-2.5 pr-4">Observation Timestamp</th>
                <th className="py-2.5">Verification State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/10">
              {PERFORMANCE_METRICS.map((row) => (
                <tr key={row.metric} className="hover:bg-emerald-500/[0.04]">
                  <td className="py-3 pr-4 font-medium text-slate-200">{row.metric}</td>
                  <td className="py-3 pr-4 font-mono-tabular text-amber-300">{row.value}</td>
                  <td className="py-3 pr-4 text-slate-300">{row.source}</td>
                  <td className="py-3 pr-4 font-mono-tabular text-slate-400">{row.observed}</td>
                  <td className="py-3"><StatusLabel status={row.status} compact /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionPanel>

      {/* Qualification vs Execution & Operational Bottlenecks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionPanel
          title="Qualification versus Execution Matrix"
          subtitle="Comparing proposed cataloged personnel against verified execution authority"
        >
          <div className="divide-y divide-emerald-500/10 text-xs">
            {EMPLOYEES.slice(0, 8).map((emp) => (
              <div key={emp.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-medium text-slate-200 truncate">{emp.name}</div>
                  <div className="font-mono-tabular text-[11px] text-slate-500 truncate">{emp.canonicalId}</div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <StatusLabel status={emp.qualificationStatus} compact />
                  <span className="font-mono-tabular text-slate-400">0 Verified Runs</span>
                </div>
              </div>
            ))}
          </div>
        </SectionPanel>

        <SectionPanel
          title="Department Performance & Bottlenecks"
          subtitle="Observed operational constraints blocking live workforce output"
          accent="amber"
        >
          <div className="space-y-3 text-xs">
            {[
              { title: 'Runtime Fabric Endpoint Unbound', dept: 'Computational Infrastructure', detail: 'No live execution host reachable from preview container; prevents live assignment telemetry.' },
              { title: 'Independent Veritas Offline', dept: 'Independent Verification and Evidence', detail: 'Qualification Step 8 and completion receipt acceptance cannot be certified locally.' },
              { title: 'Watch-Only Bitcoin Feed Unbound', dept: 'Finance and Treasury', detail: 'Confirmed mining payouts remain UNVERIFIED until watch-only observer connects.' },
            ].map((b) => (
              <div key={b.title} className="p-3.5 rounded-lg bg-[#08100E] border border-amber-500/20 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-amber-200">{b.title}</span>
                  <span className="text-[11px] text-slate-400">{b.dept}</span>
                </div>
                <p className="text-slate-400 leading-relaxed">{b.detail}</p>
              </div>
            ))}
            <div className="text-[11px] text-slate-500 pt-2">
              Tracking {DEPARTMENTS.length} organizational groupings · Zero vanity metrics fabricated.
            </div>
          </div>
        </SectionPanel>
      </div>
    </div>
  );
}
