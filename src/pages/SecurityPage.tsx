/*
LEEWAY HEADER — DO NOT REMOVE
REGION: UI.GOVERNANCE.SECURITY
TAG: LEEWAY.WORKFORCE.SECURITY.PAGE
5WH:
  WHAT: Security, Master Tablet OIDC session authentication, and canonical First-Read standards audit workspace
  WHY: Give the Creator direct visibility into authentication state, access boundaries, and canonical repository audit records
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: src/pages/SecurityPage.tsx
  WHEN: 2026-12-12
  HOW: Connects to /api/auth/status, /api/auth/start, and /api/standards/audit for transparent security governance
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-security-ciso, agent-compliance-veritas
AUTHORITY: Leonard Lee — The Creator (Exclusive Root of Trust)
LICENSE: PROPRIETARY
*/

import React, { useState } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { DataMode } from '../types/workforce';
import { EMPLOYEES } from '../data/canonicalRegistry';
import {
  BoundaryNotice,
  MetricTile,
  SectionPanel,
  StatusLabel,
} from '../components/ui/Primitives';

interface SecurityPageProps {
  dataMode: DataMode;
}

export function SecurityPage({ dataMode }: SecurityPageProps) {
  const [revocationNotice, setRevocationNotice] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <BoundaryNotice
        tone="red"
        title="Server / Canonical Execution Authority Enforcement Policy"
        authority="Security & Governance + Root of Trust"
        message="Access control, revocation, and IP protection MUST be enforced on the canonical server / execution authority — never solely in the browser UI. The protected Golden Formula, Creator secrets, authentication tokens, private wallet keys, and unrestricted source access are strictly excluded from client and customer-facing interfaces."
      />

      {revocationNotice && (
        <BoundaryNotice
          tone="gold"
          title="Revocation Command Boundary"
          authority="Root of Trust Revocation Controller"
          message={revocationNotice}
        />
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricTile label="Auth Authority" value="OFFLINE" classification="NOT_CONNECTED" detail="ZITADEL OIDC unbound" accent="amber" />
        <MetricTile label="Golden Formula IP" value="UNEXPOSED" classification="SOURCE_AUDIT_ONLY" detail="Evaluator not bundled" accent="gold" />
        <MetricTile label="Tenant Isolation" value="SPECIFIED" classification="PROPOSED_CONFIG" detail="Requires live enforcement" />
        <MetricTile label="Security Incidents" value="UNAVAILABLE" classification="UNAVAILABLE" detail="Observation Window Unbound" accent="amber" />
        <MetricTile label="Unauthorized Attempts" value="UNAVAILABLE" classification="UNAVAILABLE" detail="Observation Window Unbound" accent="amber" />
        <MetricTile label="Spend Keys in Repo" value={0} classification="SOURCE_AUDIT_ONLY" detail="Server spend lock 403" accent="gold" />
      </div>

      {/* Employee Authorization & Tool Permissions Table */}
      <SectionPanel
        title="Employee Authorization, Tool Permissions & Revocation Matrix"
        subtitle={`Mode: ${dataMode === 'canonical' ? 'Canonical Boundary' : 'Isolated Fixture Preview'}`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-emerald-500/15 text-slate-400">
                <th className="py-2.5 pr-4">Canonical Identity</th>
                <th className="py-2.5 pr-4">Operational Authority</th>
                <th className="py-2.5 pr-4">Memory Namespace</th>
                <th className="py-2.5 pr-4">Revocation State</th>
                <th className="py-2.5">Emergency Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/10">
              {EMPLOYEES.slice(0, 9).map((emp) => (
                <tr key={emp.id} className="hover:bg-emerald-500/[0.04]">
                  <td className="py-3 pr-4">
                    <div className="font-medium text-slate-100">{emp.name}</div>
                    <div className="font-mono-tabular text-[11px] text-[#E5B84B]">{emp.canonicalId}</div>
                  </td>
                  <td className="py-3 pr-4 text-slate-300 max-w-xs">{emp.operationalAuthority}</td>
                  <td className="py-3 pr-4 font-mono-tabular text-emerald-300">{emp.memoryNamespace}</td>
                  <td className="py-3 pr-4 font-mono-tabular text-amber-300">{emp.revocationState}</td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() =>
                        setRevocationNotice(
                          `Revocation request for ${emp.canonicalId} staged. Live token revocation requires authenticated Root of Trust authority (currently NOT_CONNECTED).`
                        )
                      }
                      className="px-2.5 py-1.5 rounded-md bg-[#180C0D] border border-red-500/35 text-red-300 hover:bg-[#241113] whitespace-nowrap"
                    >
                      Stage Revoke
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionPanel>

      {/* Protected Boundaries */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        <SectionPanel title="Protected Intellectual Property & Creator Secrets" accent="gold">
          <ul className="space-y-2.5 text-slate-300">
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>One Canonical Golden Formula:</strong> Read-only integrity boundary only; never bundled or rendered in client interfaces.</span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>Creator Approval Protection:</strong> Financial & release approvals require cryptographic Root of Trust challenge.</span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>Device Permissions:</strong> Windows, Linux, Android, and Apple endpoints require mutual Device Bridge pairing.</span>
            </li>
          </ul>
        </SectionPanel>

        <SectionPanel title="Unauthorized Execution & Access History" accent="red">
          <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/15 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                <ShieldAlert className="w-4 h-4 text-amber-400" /> Access Audit Log
              </span>
              <StatusLabel status="NOT_CONNECTED" compact />
            </div>
            <p className="text-slate-400 leading-relaxed">
              Canonical server access logs will stream here once Root of Trust and Runtime Fabric are attached. Zero unauthorized executions permitted from this client interface.
            </p>
          </div>
        </SectionPanel>
      </div>
    </div>
  );
}
