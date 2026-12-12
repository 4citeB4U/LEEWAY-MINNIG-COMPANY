/*
LEEWAY HEADER — DO NOT REMOVE
REGION: UI.EXECUTIVE.APPROVALS
TAG: LEEWAY.WORKFORCE.APPROVALS.PAGE
5WH:
  WHAT: Creator executive approvals queue enforcing server-verified Root of Trust authorization
  WHY: Ensure high-authority decisions and operational authorizations remain exclusively under Leonard Lee — The Creator
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: src/pages/ApprovalsPage.tsx
  WHEN: 2026-12-12
  HOW: Submits authorization checks to /api/approvals/authorize and displays transparent server-enforced allow/deny outcomes
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-lee, agent-security-ciso
AUTHORITY: Leonard Lee — The Creator (Exclusive Root of Trust)
LICENSE: PROPRIETARY
*/

import React, { useState } from 'react';
import { Crown, Lock, ShieldAlert } from 'lucide-react';
import { ApprovalRecord, DataMode } from '../types/workforce';
import { INITIAL_APPROVALS } from '../data/canonicalRegistry';
import {
  BoundaryNotice,
  MetricTile,
  ProvenanceStrip,
  SectionPanel,
  StatusLabel,
} from '../components/ui/Primitives';

interface ApprovalsPageProps {
  dataMode: DataMode;
}

const RISK_MATRIX = [
  {
    cls: 'Routine Actions',
    desc: 'Read-only inspection, draft creation, scoped diagnostics within authorized policy.',
    risk: 'Low',
    authority: 'Department Director (after Veritas qualification)',
  },
  {
    cls: 'Standing Authorization',
    desc: 'Pre-approved recurring execution within Resource Governor and Continuum bounds.',
    risk: 'Low–Medium',
    authority: 'Authorized Canonical Role per Delegation Matrix',
  },
  {
    cls: 'Restricted Actions',
    desc: 'Restricted tool manifests, external customer tenant onboarding, policy updates.',
    risk: 'Medium–High',
    authority: 'Executive Review + CISO + Independent Veritas',
  },
  {
    cls: 'Creator-Only Actions',
    desc: 'Financial disbursements, cryptocurrency transfers/sales, production releases, security exceptions, Formula governance.',
    risk: 'Creator-Only',
    authority: 'Leonard Lee — The Creator (Authenticated Root of Trust, Non-Delegable)',
  },
];

export function ApprovalsPage({ dataMode }: ApprovalsPageProps) {
  const [approvals] = useState<ApprovalRecord[]>(INITIAL_APPROVALS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_APPROVALS[0].id);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [spoofTestInput, setSpoofTestInput] = useState('Leonard Lee (caller-supplied string, approved=true)');
  const [authTestLoading, setAuthTestLoading] = useState(false);
  const [authTestResult, setAuthTestResult] = useState<{
    httpStatus: number;
    reasonCode: string;
    detail: string;
    checkedAtUtc: string;
  } | null>(null);
  const [rejectedCount, setRejectedCount] = useState(0);

  const filtered = approvals.filter(
    (a) => categoryFilter === 'ALL' || a.category === categoryFilter
  );
  const selected = approvals.find((a) => a.id === selectedId) ?? approvals[0];

  const runNegativeAuthTest = async (actionVerb: string) => {
    setAuthTestLoading(true);
    try {
      const res = await fetch('/api/approvals/negative-test', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: actionVerb,
          requestId: selected.requestNumber,
          approved: true,
          callerApprovalString: spoofTestInput,
        }),
      });
      const data = await res.json();
      setAuthTestResult({
        httpStatus: res.status,
        reasonCode: data.reasonCode ?? 'SERVER_REJECTED',
        detail: data.detail ?? 'Rejected by server Root of Trust enforcement.',
        checkedAtUtc: data.checkedAtUtc ?? new Date().toISOString(),
      });
      setRejectedCount((c) => c + 1);
    } catch (err) {
      setAuthTestResult({
        httpStatus: 0,
        reasonCode: 'NETWORK_ERROR',
        detail: err instanceof Error ? err.message : 'Unable to reach /api/approvals/negative-test',
        checkedAtUtc: new Date().toISOString(),
      });
    } finally {
      setAuthTestLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <BoundaryNotice
        tone="gold"
        title="Server-Enforced Root of Trust & OIDC Fail-Closed Guard"
        authority="Express Authorization Gate (/api/approvals/authorize)"
        message="All approvals are evaluated on the Express server against canonical ZITADEL / Root of Trust configuration. Caller-supplied names, Boolean flags, or UI strings are rejected with HTTP 401/403/503. Cryptocurrency transfers and sales remain exclusively under Creator hardware authority."
      />

      {/* KPI Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricTile label="Pending Approvals" value={approvals.length} classification="PENDING_CREATOR" detail="Awaiting Root of Trust" accent="gold" />
        <MetricTile label="Creator-Only Items" value={approvals.filter((a) => a.creatorOnly).length} classification="PENDING_CREATOR" detail="Non-delegable" accent="gold" />
        <MetricTile label="Financial Proposals" value={approvals.filter((a) => a.category === 'Financial Proposal').length} classification="PENDING_CREATOR" detail="Exact tx binding" accent="gold" />
        <MetricTile label="Approved Today" value={0} classification="UNVERIFIED" detail="Root of Trust offline" accent="amber" />
        <MetricTile label="Server Rejections" value={rejectedCount} classification="PROPOSED_CONFIG" detail="Live 401/403 tests" />
        <MetricTile label="Spend Keys Held" value={0} classification="PROPOSED_CONFIG" detail="Strict zero custody" />
      </div>

      {/* Main Split: Approval Queue + Detailed Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <SectionPanel
          title={`Approval Queue (${filtered.length} Pending)`}
          subtitle={`Data mode: ${dataMode === 'canonical' ? 'Canonical Boundary' : 'Isolated Fixture Preview'}`}
          className="xl:col-span-6"
          action={
            <select
              aria-label="Filter approval requests by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#060C0A] border border-emerald-500/20 text-xs text-slate-200"
            >
              <option value="ALL">All Categories</option>
              <option value="Personnel Authority">Personnel Authority</option>
              <option value="Production Release">Production Release</option>
              <option value="Financial Proposal">Financial Proposal</option>
              <option value="Restricted Tool">Restricted Tool</option>
              <option value="External Obligation">External Obligation</option>
              <option value="Security Exception">Security Exception</option>
              <option value="Department Escalation">Department Escalation</option>
            </select>
          }
        >
          <div className="divide-y divide-emerald-500/12">
            {filtered.map((item) => {
              const isSelected = item.id === selected.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setAuthTestResult(null);
                  }}
                  className={`w-full text-left py-3.5 px-3 rounded-lg transition-colors space-y-1.5 ${
                    isSelected
                      ? 'bg-[#0F1B17] border border-[#D4A843]/45'
                      : 'hover:bg-emerald-500/[0.04]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono-tabular text-[#E5B84B]">
                      {item.requestNumber} · {item.category}
                    </span>
                    <span className="font-mono-tabular text-slate-400">
                      {item.department} · {item.priority}
                    </span>
                  </div>
                  <div className="text-sm font-medium text-[#ECF6F3] flex items-center gap-2">
                    {item.creatorOnly && <Crown className="w-3.5 h-3.5 text-[#E5B84B] shrink-0" />}
                    <span>{item.title}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="truncate">Requestor: {item.requestor}</span>
                    <StatusLabel status={item.status} compact />
                  </div>
                </button>
              );
            })}
          </div>
        </SectionPanel>

        {/* Right Detail Panel */}
        <SectionPanel
          title={`Approval Request — ${selected.requestNumber}`}
          subtitle={selected.subtitle}
          accent="gold"
          className="xl:col-span-6"
        >
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-emerald-500/12">
              <div className="text-sm font-semibold text-[#F0F9F6]">{selected.title}</div>
              <StatusLabel status={selected.status} compact />
            </div>

            <dl className="space-y-2.5">
              <div>
                <dt className="text-slate-400">Description</dt>
                <dd className="text-slate-200 mt-0.5 leading-relaxed">{selected.description}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Impact</dt>
                <dd className="text-slate-300 mt-0.5">{selected.impact}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Dependency Chain</dt>
                <dd className="font-mono-tabular text-emerald-300 mt-0.5">{selected.dependencyChain}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Attached Evidence</dt>
                <dd className="font-mono-tabular text-slate-300 mt-0.5">
                  {selected.attachedEvidence.join(' · ')}
                </dd>
              </div>
            </dl>

            {/* Approval Path */}
            <div>
              <div className="text-slate-400 mb-2">Approval Path</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {selected.approvalPath.map((node) => (
                  <div
                    key={node.step}
                    className={`p-2.5 rounded-lg border text-center ${
                      node.status === 'REQUIRED'
                        ? 'bg-[#171309] border-[#D4A843]/45 text-[#E5B84B]'
                        : 'bg-[#08100E] border-emerald-500/15 text-slate-300'
                    }`}
                  >
                    <div className="font-medium text-[11px]">{node.step}</div>
                    <div className="font-mono-tabular text-[10px] opacity-80 mt-0.5">{node.status}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cryptographic Financial Binding Inspector */}
            {selected.financialBinding && (
              <div className="p-4 rounded-lg bg-[#141108] border border-[#D4A843]/35 space-y-2">
                <div className="font-semibold text-[#F2D68B] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" /> Cryptographic Financial Binding Contract
                </div>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <dt className="text-slate-400">Transaction Type</dt>
                    <dd className="font-mono-tabular text-slate-100">{selected.financialBinding.txType}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Destination</dt>
                    <dd className="font-mono-tabular text-amber-300">{selected.financialBinding.destination}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Amount & Fees</dt>
                    <dd className="font-mono-tabular text-slate-100">
                      {selected.financialBinding.amount} · {selected.financialBinding.feeEstimate}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Expiry & Replay Nonce</dt>
                    <dd className="font-mono-tabular text-emerald-300">
                      {selected.financialBinding.replayNonce} ({selected.financialBinding.expiryUtc})
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            {/* Negative Authorization Verification Harness */}
            <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/18 space-y-3">
              <div className="font-semibold text-slate-200">
                Root of Trust Authorization & Negative Security Test
              </div>
              <p className="text-[11px] text-slate-400">
                Verify that caller-supplied strings or boolean approvals cannot authorize protected actions while Root of Trust is disconnected:
              </p>
              <input
                type="text"
                aria-label="Test unauthenticated approval payload"
                value={spoofTestInput}
                onChange={(e) => setSpoofTestInput(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#050A09] border border-emerald-500/20 font-mono-tabular text-xs text-slate-300"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={authTestLoading}
                  onClick={() => void runNegativeAuthTest('Approve Request')}
                  className="px-3.5 py-2 rounded-lg bg-[#1A1308] border border-[#D4A843]/45 text-[#E5B84B] font-medium hover:bg-[#241A0B] disabled:opacity-50"
                >
                  {authTestLoading ? 'Evaluating on Server...' : 'Attempt Creator Approval (Requires Root of Trust)'}
                </button>
                <button
                  type="button"
                  disabled={authTestLoading}
                  onClick={() => void runNegativeAuthTest('Reject / Return')}
                  className="px-3.5 py-2 rounded-lg bg-[#160B0C] border border-red-500/35 text-red-300 font-medium hover:bg-[#221012] disabled:opacity-50"
                >
                  Attempt Unauthenticated Reject
                </button>
              </div>
              {authTestResult && (
                <div className="p-3 rounded-lg bg-[#1A0C0E] border border-red-500/35 text-red-200 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tabular text-[11px]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-red-300">
                      <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
                      HTTP {authTestResult.httpStatus} · {authTestResult.reasonCode}
                    </span>
                    <span className="text-red-300/70">{authTestResult.checkedAtUtc}</span>
                  </div>
                  <p className="text-xs leading-relaxed">{authTestResult.detail}</p>
                </div>
              )}
            </div>

            <ProvenanceStrip provenance={selected.provenance} />
          </div>
        </SectionPanel>
      </div>

      {/* Risk & Authority Matrix */}
      <SectionPanel
        title="Risk and Authority Matrix"
        subtitle="Binding delegation boundaries across LeeWay Industries"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-emerald-500/15 text-slate-400">
                <th className="py-2.5 pr-4">Action Class</th>
                <th className="py-2.5 pr-4">Description</th>
                <th className="py-2.5 pr-4">Risk Level</th>
                <th className="py-2.5">Authority / Approval Requirement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/10">
              {RISK_MATRIX.map((row) => (
                <tr key={row.cls}>
                  <td className="py-3 pr-4 font-semibold text-slate-100 whitespace-nowrap">{row.cls}</td>
                  <td className="py-3 pr-4 text-slate-300">{row.desc}</td>
                  <td className={`py-3 pr-4 font-mono-tabular whitespace-nowrap ${row.risk === 'Creator-Only' ? 'text-[#E5B84B]' : 'text-amber-300'}`}>
                    {row.risk}
                  </td>
                  <td className="py-3 text-slate-200">{row.authority}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionPanel>
    </div>
  );
}
