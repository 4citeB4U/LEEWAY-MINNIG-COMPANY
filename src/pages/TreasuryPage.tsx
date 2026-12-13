/*
LEEWAY HEADER — DO NOT REMOVE
REGION: UI.TREASURY.VAULT
TAG: LEEWAY.WORKFORCE.TREASURY.PAGE
5WH:
  WHAT: Executive Finance & Treasury suite separating confirmed revenue from projections with server-enforced zero autonomous spend
  WHY: Protect Creator-only financial custody while providing clear watch-only wallet and revenue oversight
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: src/pages/TreasuryPage.tsx
  WHEN: 2026-12-12
  HOW: Architectural vault hero, confirmed-vs-projected ledger separation, and server-validated Creator-only transaction proposal staging
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-cfo-treasury, agent-wallet-custody
AUTHORITY: Leonard Lee — The Creator (Exclusive Financial Root of Trust)
LICENSE: PROPRIETARY
*/

import React, { useEffect, useState } from 'react';
import { Crown, Lock, ShieldAlert } from 'lucide-react';
import { DataMode } from '../types/workforce';
import { DEPARTMENTS, VISUAL_ASSETS } from '../data/canonicalRegistry';
import {
  BoundaryNotice,
  MetricTile,
  SectionPanel,
  StatusLabel,
} from '../components/ui/Primitives';

interface TreasuryPageProps {
  dataMode: DataMode;
}

export function TreasuryPage({ dataMode }: TreasuryPageProps) {
  const [receivingAddress, setReceivingAddress] = useState('');
  const [receivingLimitSats, setReceivingLimitSats] = useState('');
  const [receivingEpoch, setReceivingEpoch] = useState(0);
  const [receivingFeedback, setReceivingFeedback] = useState<{
    httpStatus: number;
    reasonCode: string;
    detail: string;
  } | null>(null);
  const [receivingLoading, setReceivingLoading] = useState(false);
  const [proposalDestination, setProposalDestination] = useState('');
  const [proposalAmount, setProposalAmount] = useState('');
  const [proposalMemo, setProposalMemo] = useState('');
  const [proposalLoading, setProposalLoading] = useState(false);
  const [proposalFeedback, setProposalFeedback] = useState<{
    httpStatus: number;
    reasonCode: string;
    detail: string;
    digest?: string | null;
  } | null>(null);

  useEffect(() => {
    void fetch('/api/treasury/cash-app-receiving', { credentials: 'same-origin' })
      .then(async (response) => {
        if (!response.ok) return;
        const data = await response.json();
        const config = data.config;
        if (config?.receivingAddress) setReceivingAddress(config.receivingAddress);
        if (config?.receivingLimit?.sats) setReceivingLimitSats(String(config.receivingLimit.sats));
        setReceivingEpoch(Number(config?.destinationApprovalEpoch ?? 0));
      })
      .catch(() => undefined);
  }, []);

  const saveCashAppReceiving = async (event: React.FormEvent) => {
    event.preventDefault();
    setReceivingLoading(true);
    try {
      const limit = receivingLimitSats.trim() === '' ? null : Number(receivingLimitSats);
      const response = await fetch('/api/treasury/cash-app-receiving', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receivingAddress,
          receivingLimitSats: limit,
        }),
      });
      const data = await response.json();
      setReceivingFeedback({
        httpStatus: response.status,
        reasonCode: data.reasonCode ?? (response.ok ? 'CASH_APP_RECEIVING_CONFIGURED' : 'CONFIGURATION_REJECTED'),
        detail: data.detail ?? (response.ok ? 'Cash App receiving destination configuration saved.' : 'Configuration rejected.'),
      });
      if (response.ok && data.config) {
        setReceivingAddress(data.config.receivingAddress ?? '');
        setReceivingEpoch(Number(data.config.destinationApprovalEpoch ?? 0));
      }
    } catch (err) {
      setReceivingFeedback({
        httpStatus: 0,
        reasonCode: 'NETWORK_ERROR',
        detail: err instanceof Error ? err.message : 'Unable to reach receiving configuration.',
      });
    } finally {
      setReceivingLoading(false);
    }
  };

  const submitTreasuryCheck = async (executeSpend: boolean) => {
    setProposalLoading(true);
    try {
      const res = await fetch('/api/treasury/proposals/validate', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination: proposalDestination,
          amount: proposalAmount,
          memo: proposalMemo,
          executeSpend,
        }),
      });
      const data = await res.json();
      setProposalFeedback({
        httpStatus: res.status,
        reasonCode: data.reasonCode ?? 'UNKNOWN',
        detail: data.detail ?? 'Server validation response received.',
        digest: data.proposalDigestSha256 ?? null,
      });
    } catch (err) {
      setProposalFeedback({
        httpStatus: 0,
        reasonCode: 'NETWORK_ERROR',
        detail: err instanceof Error ? err.message : 'Unable to reach /api/treasury/proposals/validate',
      });
    } finally {
      setProposalLoading(false);
    }
  };

  const handleStageProposal = (e: React.FormEvent) => {
    e.preventDefault();
    void submitTreasuryCheck(false);
  };

  return (
    <div className="space-y-6">
      {/* Architectural Treasury Vault Hero */}
      <div className="relative rounded-2xl overflow-hidden border border-[#D4A843]/25 bg-[#070E0C]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-4 relative min-h-[175px] bg-[#050A09]">
            <img
              src={VISUAL_ASSETS.treasuryVault}
              alt="LeeWay Finance and Treasury architectural vault chamber"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070E0C] via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#070E0C]" />
          </div>
          <div className="lg:col-span-8 p-5 sm:p-6 flex flex-col justify-center">
            <div className="text-[11px] uppercase tracking-[0.16em] text-[#E5B84B] font-semibold">
              Creator-Only Financial Custody
            </div>
            <h2 className="text-lg sm:text-xl font-semibold text-[#F0F9F6] mt-1">
              LeeWay Finance &amp; Treasury Vault
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
              Confirmed received revenue is strictly separated from projected models. Bitcoin wallets operate strictly in watch-only mode with zero spending keys held; all transfers and payouts require direct signing by Leonard Lee — The Creator.
            </p>
          </div>
        </div>
      </div>

      {/* Strict Confirmed vs Projected KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricTile label="Confirmed Revenue" value="UNVERIFIED" classification="UNVERIFIED" detail="Authorized feed offline" accent="gold" />
        <MetricTile label="Projected Modeling" value="QUARANTINED" classification="PROPOSED_CONFIG" detail="Not confirmed revenue" accent="amber" />
        <MetricTile label="Mining Payouts (Confirmed)" value="UNVERIFIED" classification="NOT_CONNECTED" detail="Watch-only offline" accent="gold" />
        <MetricTile label="Customer Revenue" value="UNVERIFIED" classification="NOT_CONNECTED" detail="Ledger offline" accent="amber" />
        <MetricTile label="Operating Expenses" value="UNAVAILABLE" classification="UNAVAILABLE" detail="Reconciliation pending" />
        <MetricTile label="Watch-Only BTC Wallet" value="0 Keys Held" classification="PROPOSED_CONFIG" detail="Server spend lock 403" accent="gold" />
      </div>

      <SectionPanel
        title="Cash App Personal — Bitcoin Receiving"
        subtitle={`Mainnet native SegWit P2WPKH · destination approval epoch ${receivingEpoch}`}
        accent="gold"
      >
        <form onSubmit={saveCashAppReceiving} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-400 mb-1" htmlFor="cashapp-provider">Provider</label>
              <input id="cashapp-provider" value="Cash App Personal" disabled className="w-full px-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/20 text-slate-400" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1" htmlFor="cashapp-address">Native SegWit Receiving Address</label>
              <input
                id="cashapp-address"
                value={receivingAddress}
                onChange={(event) => setReceivingAddress(event.target.value)}
                placeholder="bc1q..."
                className="w-full px-3 py-2 rounded-lg bg-[#060C0A] border border-[#D4A843]/30 font-mono-tabular text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1" htmlFor="cashapp-limit">Account Receiving Limit (Sats)</label>
              <input
                id="cashapp-limit"
                type="number"
                min="1"
                value={receivingLimitSats}
                onChange={(event) => setReceivingLimitSats(event.target.value)}
                placeholder="Creator-configurable"
                className="w-full px-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/20 text-slate-100"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-slate-400">
              Default disposition: Hold Bitcoin until the Creator decides to sell. Bank settlement remains in the existing Cash App linked-bank settings.
            </span>
            <button type="submit" disabled={receivingLoading} className="px-4 py-2 rounded-lg bg-[#1A1308] border border-[#D4A843]/45 text-[#E5B84B] font-semibold disabled:opacity-50">
              {receivingLoading ? 'Validating...' : 'Replace Receiving Destination'}
            </button>
          </div>
          {receivingFeedback && (
            <div className="p-3 rounded-lg border border-[#D4A843]/30 bg-[#080D0C]">
              <div className="font-mono-tabular text-[11px] text-[#E5B84B]">
                HTTP {receivingFeedback.httpStatus} · {receivingFeedback.reasonCode}
              </div>
              <p className="mt-1 text-slate-300">{receivingFeedback.detail}</p>
            </div>
          )}
        </form>
      </SectionPanel>

      {/* Confirmed vs Projected Two-Column Separation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionPanel
          title="Confirmed Treasury Ledger (Authoritative Receipts Only)"
          subtitle={`Mode: ${dataMode === 'canonical' ? 'Canonical Unconnected' : 'Isolated Fixture Preview'}`}
          accent="gold"
        >
          <div className="space-y-3 text-xs">
            <div className="p-4 rounded-lg bg-[#08100E] border border-[#D4A843]/25 flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-[#ECF6F3]">Confirmed On-Chain Bitcoin Balance</div>
                <div className="text-slate-400 mt-0.5">Watch-only observer required — never estimated</div>
              </div>
              <StatusLabel status="UNVERIFIED" />
            </div>
            <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/14 flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-[#ECF6F3]">Confirmed External Customer Settlements</div>
                <div className="text-slate-400 mt-0.5">Requires bank / settlement reconciliation receipt</div>
              </div>
              <StatusLabel status="NOT_CONNECTED" />
            </div>
            <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/14 flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-[#ECF6F3]">Pending Unconfirmed Transactions</div>
                <div className="text-slate-400 mt-0.5">Tracked separately; excluded from confirmed balance</div>
              </div>
              <span className="font-mono-tabular text-slate-400">0 Observed</span>
            </div>
          </div>
        </SectionPanel>

        <SectionPanel
          title="Creator-Only Transaction Proposal Builder"
          subtitle="Binds exact destination, amount, fees, expiry, and replay nonce — zero autonomous broadcast"
          accent="gold"
        >
          <form onSubmit={handleStageProposal} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1" htmlFor="tx-dest">Destination Address / Account</label>
                <input
                  id="tx-dest"
                  type="text"
                  value={proposalDestination}
                  onChange={(e) => setProposalDestination(e.target.value)}
                  placeholder="Exact verified recipient..."
                  className="w-full px-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/20 font-mono-tabular text-slate-100"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1" htmlFor="tx-amt">Exact Amount & Asset</label>
                <input
                  id="tx-amt"
                  type="text"
                  value={proposalAmount}
                  onChange={(e) => setProposalAmount(e.target.value)}
                  placeholder="e.g. 0.00000000 BTC or USD"
                  className="w-full px-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/20 font-mono-tabular text-slate-100"
                />
              </div>
            </div>
            <div>
              <label className="block text-slate-400 mb-1" htmlFor="tx-memo">Business Justification & Evidence Reference</label>
              <input
                id="tx-memo"
                type="text"
                value={proposalMemo}
                onChange={(e) => setProposalMemo(e.target.value)}
                placeholder="Attach canonical invoice or approval reference..."
                className="w-full px-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/20 text-slate-100"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[#E5B84B]">
                <Crown className="w-3.5 h-3.5" /> Non-delegable Creator signature required
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={proposalLoading}
                  onClick={() => void submitTreasuryCheck(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#180B0C] border border-red-500/35 text-red-300 font-medium hover:bg-[#241012] disabled:opacity-50"
                >
                  <ShieldAlert className="w-3.5 h-3.5" /> Test Autonomous Spend Lock (403)
                </button>
                <button
                  type="submit"
                  disabled={proposalLoading}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1A1308] border border-[#D4A843]/45 text-[#E5B84B] font-semibold hover:bg-[#261B0A] disabled:opacity-50"
                >
                  <Lock className="w-3.5 h-3.5" /> {proposalLoading ? 'Validating...' : 'Stage & Validate Proposal (No Spend)'}
                </button>
              </div>
            </div>
            {proposalFeedback && (
              <div
                className={`p-3 rounded-lg border space-y-1.5 ${
                  proposalFeedback.httpStatus === 403
                    ? 'bg-[#1A0C0E] border-red-500/35 text-red-200'
                    : 'bg-[#180E0B] border-amber-500/35 text-amber-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tabular text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    HTTP {proposalFeedback.httpStatus} · {proposalFeedback.reasonCode}
                  </span>
                  <span className="text-[10px] opacity-80">UNBOUND_REQUIRES_ROOT_OF_TRUST_NONCE</span>
                </div>
                <p className="text-xs leading-relaxed">{proposalFeedback.detail}</p>
                {proposalFeedback.digest && (
                  <div className="font-mono-tabular text-[10px] text-emerald-300 break-all pt-1 border-t border-white/10">
                    Proposal SHA-256 Digest: {proposalFeedback.digest}
                  </div>
                )}
              </div>
            )}
          </form>
        </SectionPanel>
      </div>

      {/* Department Financial Impact Summary */}
      <SectionPanel
        title="Department Financial Governance Matrix"
        subtitle="Audit posture across primary cost and revenue centers"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-emerald-500/15 text-slate-400">
                <th className="py-2.5 pr-4">Department</th>
                <th className="py-2.5 pr-4">Confirmed Revenue</th>
                <th className="py-2.5 pr-4">Operating Expense</th>
                <th className="py-2.5">Financial Governance Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/10">
              {DEPARTMENTS.slice(0, 8).map((dept) => (
                <tr key={dept.id}>
                  <td className="py-2.5 pr-4 font-medium text-slate-200 whitespace-nowrap">{dept.name}</td>
                  <td className="py-2.5 pr-4 font-mono-tabular text-amber-300">UNVERIFIED</td>
                  <td className="py-2.5 pr-4 font-mono-tabular text-slate-400">UNAVAILABLE</td>
                  <td className="py-2.5 text-slate-400">{dept.financialImpactSummary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionPanel>
    </div>
  );
}
