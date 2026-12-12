/*
LEEWAY HEADER — DO NOT REMOVE
REGION: UI.COMMERCIAL.EXTERNAL
TAG: LEEWAY.WORKFORCE.EXTERNAL.PAGE
5WH:
  WHAT: External client work and tenant-isolated digital employment governance suite
  WHY: Separate external client engagements strictly from LeeWay internal Creator-owned operations
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: src/pages/ExternalWorkPage.tsx
  WHEN: 2026-12-12
  HOW: Presents tenant isolation boundaries, commercial onboarding gates, and Creator approval requirements
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-lee, agent-cfo-treasury
AUTHORITY: Leonard Lee — The Creator / LeeWay Industries
LICENSE: PROPRIETARY
*/

import React from 'react';
import { Briefcase, Globe, ShieldCheck } from 'lucide-react';
import { DataMode } from '../types/workforce';
import {
  BoundaryNotice,
  MetricTile,
  SectionPanel,
  StatusLabel,
} from '../components/ui/Primitives';

interface ExternalWorkPageProps {
  dataMode: DataMode;
}

const EXTERNAL_WORKSTREAMS = [
  {
    name: 'Browser Extension Authorized Web Execution',
    scope: 'Authorized customer websites only (allowlisted domains + explicit consent token)',
    capability: 'Browser Extension Bridge',
    status: 'NOT_CONNECTED',
  },
  {
    name: 'Device Bridge Portable Endpoint Work',
    scope: 'Scoped execution across Windows, Linux, Android, and Apple customer environments',
    capability: 'Device Bridge',
    status: 'NOT_CONNECTED',
  },
  {
    name: 'Developer Repository Assignments',
    scope: 'Scoped PRs, automated testing, and code delivery inside authorized external repos',
    capability: 'Developer Services Harness',
    status: 'NOT_CONNECTED',
  },
  {
    name: 'CRM, Marketing & Logistics Operations',
    scope: 'Tenant-scoped customer CRM updates, verified logistics routing, and deliverables',
    capability: 'CRM / Logistics / Marketing Connectors',
    status: 'NOT_CONNECTED',
  },
  {
    name: 'Sovereign Customer Hosting Enclaves',
    scope: 'Isolated customer deployments without exposing Creator sovereign ecosystem assets',
    capability: 'Sovereign Hosting Tenant Guard',
    status: 'NOT_CONNECTED',
  },
];

export function ExternalWorkPage({ dataMode }: ExternalWorkPageProps) {
  return (
    <div className="space-y-6">
      <BoundaryNotice
        tone="gold"
        title="Portable External Employment & Creator Ecosystem Exclusion Guarantee"
        authority="External Work Tenant Authorization + Customer Consent Ledger"
        message="Qualified LeeWay employees execute real professional work outside the ecosystem through Browser Extension, Device Bridge, and authorized APIs. Portable deployment strictly excludes the Creator's protected ecosystem, Golden Formula, private keys, and internal repositories."
      />

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricTile label="Customer Organizations" value={0} classification="NOT_CONNECTED" detail="0 active tenants" accent="amber" />
        <MetricTile label="Authorized Websites" value={0} classification="UNVERIFIED" detail="Allowlist empty" />
        <MetricTile label="Browser Extension" value="UNBOUND" classification="NOT_CONNECTED" detail="Not paired" accent="amber" />
        <MetricTile label="Device Bridge" value="UNBOUND" classification="NOT_CONNECTED" detail="Not paired" accent="amber" />
        <MetricTile label="Verified Consents" value={0} classification="UNVERIFIED" detail="Consent required" accent="gold" />
        <MetricTile label="Work Receipts" value={0} classification="UNVERIFIED" detail="0 external runs" />
      </div>

      {/* External Capabilities Grid */}
      <SectionPanel
        title="Portable External Execution Capabilities"
        subtitle={`Mode: ${dataMode === 'canonical' ? 'Canonical Unconnected' : 'Isolated Fixture Preview'}`}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 text-xs">
          {EXTERNAL_WORKSTREAMS.map((stream) => (
            <div
              key={stream.name}
              className="p-4 rounded-xl bg-[#08100E] border border-emerald-500/15 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-[11px] text-emerald-300 inline-flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5" /> {stream.capability}
                  </span>
                  <StatusLabel status={stream.status} compact />
                </div>
                <div className="text-sm font-semibold text-[#ECF6F3] mt-1.5">{stream.name}</div>
                <p className="text-slate-400 mt-1 leading-relaxed">{stream.scope}</p>
              </div>
              <div className="pt-2.5 border-t border-emerald-500/10 text-[11px] text-slate-500">
                Tenant-specific authorization + customer consent required before activation.
              </div>
            </div>
          ))}
        </div>
      </SectionPanel>

      {/* Portability Exclusion & Consent Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
        <SectionPanel
          title="Portable Deployment Exclusion Manifest"
          subtitle="Protected Creator ecosystem assets strictly excluded from external customer packages"
          accent="gold"
        >
          <ul className="space-y-2.5 text-slate-300">
            {[
              'Golden Formula intellectual property and mathematical internals — EXCLUDED',
              'Creator Root of Trust signing credentials & Bitcoin spending keys — EXCLUDED',
              'Internal LeeWay sovereign hosting infrastructure & private repos — EXCLUDED',
              'Cross-tenant Digital Brain memory namespaces — STRICTLY ISOLATED',
            ].map((rule) => (
              <li key={rule} className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#E5B84B] shrink-0 mt-0.5" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </SectionPanel>

        <SectionPanel
          title="Customer Consent, Deliverables & Work Receipts"
          subtitle="Verifiable trail of external professional work"
        >
          <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/15 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                <Briefcase className="w-4 h-4 text-emerald-400" /> External Assignments Queue
              </span>
              <StatusLabel status="NOT_CONNECTED" compact />
            </div>
            <p className="text-slate-400 leading-relaxed">
              No external customer organizations are currently paired. Once authorized via Creator approval and verified customer consent, external repository, CRM, logistics, marketing, and hosting deliverables with signed work receipts appear here.
            </p>
          </div>
        </SectionPanel>
      </div>
    </div>
  );
}
