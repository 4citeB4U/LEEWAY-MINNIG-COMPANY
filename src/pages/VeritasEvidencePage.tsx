/*
LEEWAY HEADER — DO NOT REMOVE
REGION: UI.GOVERNANCE.VERITAS
TAG: LEEWAY.WORKFORCE.VERITAS.PAGE
5WH:
  WHAT: Independent Veritas Evidence and Receipt Admission inspection workspace
  WHY: Maintain strict separation between internal compliance packaging and external Independent Veritas receipt acceptance
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: src/pages/VeritasEvidencePage.tsx
  WHEN: 2026-12-12
  HOW: Displays evidence records with honest PENDING_INDEPENDENT_VERITAS states and zero forged RCP identifiers
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-compliance-veritas
AUTHORITY: Independent Veritas (External); Leonard Lee — The Creator
LICENSE: PROPRIETARY
*/

import React, { useEffect, useState } from 'react';
import { Download, FileCheck2, Scale } from 'lucide-react';
import { DataMode } from '../types/workforce';
import { VERITAS_EVIDENCE_RECORDS } from '../data/canonicalRegistry';
import {
  BoundaryNotice,
  MetricTile,
  SectionPanel,
  StatusLabel,
} from '../components/ui/Primitives';

interface VeritasEvidencePageProps {
  dataMode: DataMode;
}

interface FirstReadDocRecord {
  repository: string;
  canonicalPath: string;
  branch: string;
  commitRef: string;
  sourceDigestSha256: string;
  readStatus: 'READ_IN_FULL' | 'ACCESS_BLOCKED';
  applicableRequirements: string;
  unresolvedRestriction: string | null;
}

export function VeritasEvidencePage({ dataMode }: VeritasEvidencePageProps) {
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [exportNote, setExportNote] = useState<string | null>(null);
  const [firstReadDocs, setFirstReadDocs] = useState<FirstReadDocRecord[]>([]);

  useEffect(() => {
    let active = true;
    fetch('/api/standards/first-read', { credentials: 'same-origin' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || !Array.isArray(data.documents)) return;
        setFirstReadDocs(data.documents);
      })
      .catch(() => {
        // Leave empty if server unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = VERITAS_EVIDENCE_RECORDS.filter(
    (r) => typeFilter === 'ALL' || r.recordType === typeFilter
  );

  const readCount = firstReadDocs.filter((d) => d.readStatus === 'READ_IN_FULL').length;
  const blockedReposCount = firstReadDocs.filter((d) => d.readStatus === 'ACCESS_BLOCKED').length;

  const handleExportBundle = () => {
    const bundle = {
      exportedAtUtc: new Date().toISOString(),
      dataMode,
      veritasState: 'NOT_RUN',
      receiptAuthorityState: 'NOT_CONNECTED',
      authorityNotice:
        'Evidence inspection export only. Does not constitute Independent Veritas cryptographic acceptance or canonical receipt admission.',
      firstReadStandardsAudit: firstReadDocs,
      records: filtered,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'leeway-veritas-evidence-bundle.json';
    a.click();
    URL.revokeObjectURL(url);
    setExportNote('Evidence inspection bundle exported (supporting + contradicting claims + First-Read Audit preserved intact).');
  };

  return (
    <div className="space-y-6">
      <BoundaryNotice
        tone="gold"
        title="Structurally Independent Verification Authority (Anti-Self-Certification)"
        authority="Independent Veritas (NOT_RUN) + Receipt Authority (NOT_CONNECTED)"
        message="This workspace inspects evidence supporting AND contradicting consequential claims, distinguishing historical evidence, contributor observations, and unverified assertions. Neither Master Tablet UI, Agent Lee, the Runtime and Compliance Officer, nor an outside contributor may act as Independent Veritas or issue canonical receipts."
      />

      {exportNote && (
        <BoundaryNotice
          title="Evidence Export Complete"
          authority="Evidence Inspection Workspace"
          message={exportNote}
        />
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricTile label="Tracked Claims" value={VERITAS_EVIDENCE_RECORDS.length} classification="SOURCE_AUDIT_ONLY" detail="Audit observations" accent="gold" />
        <MetricTile label="Veritas Accepted" value={0} classification="NOT_RUN" detail="VERITAS: NOT_RUN" accent="amber" />
        <MetricTile label="Awaiting Veritas" value={VERITAS_EVIDENCE_RECORDS.filter((r) => r.veritasDecision === 'NOT_RUN' || r.veritasDecision === 'PENDING_INDEPENDENT_REVIEW').length} classification="NOT_RUN" detail="Not independently run" accent="amber" />
        <MetricTile label="Rejected by Audit" value={VERITAS_EVIDENCE_RECORDS.filter((r) => r.veritasDecision === 'REJECTED_BY_SOURCE_AUDIT').length} classification="REJECTED_BY_SOURCE_AUDIT" detail="Mock claims blocked" accent="red" />
        <MetricTile label="Receipt Custody" value="OFFLINE" classification="NOT_CONNECTED" detail="NO_CANONICAL_RECEIPT" accent="amber" />
        <MetricTile label="Self-Certification" value="BLOCKED" classification="SOURCE_AUDIT_ONLY" detail="Structurally isolated" accent="gold" />
      </div>

      {/* Live Canonical First-Read Standards Ledger from /api/standards/first-read */}
      <SectionPanel
        title="Canonical First-Read Standards Adoption Ledger"
        subtitle={`Live from /api/standards/first-read · ${readCount} documents READ_IN_FULL · ${blockedReposCount} private repos ACCESS_BLOCKED`}
        accent="emerald"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-emerald-500/15 text-slate-400">
                <th className="py-2 pr-4">Repository & Canonical Path</th>
                <th className="py-2 pr-4">Branch / Commit</th>
                <th className="py-2 pr-4">SHA-256 Digest</th>
                <th className="py-2">Read Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/10">
              {firstReadDocs.map((doc) => (
                <tr key={`${doc.repository}:${doc.canonicalPath}`}>
                  <td className="py-2.5 pr-4">
                    <div className="font-mono-tabular text-emerald-300 font-medium flex items-center gap-1.5">
                      <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{doc.repository}</span>
                    </div>
                    <div className="font-mono-tabular text-[11px] text-slate-300 mt-0.5">{doc.canonicalPath}</div>
                    {doc.unresolvedRestriction && (
                      <div className="text-[11px] text-red-300 mt-0.5">{doc.unresolvedRestriction}</div>
                    )}
                  </td>
                  <td className="py-2.5 pr-4 font-mono-tabular text-slate-300 whitespace-nowrap">
                    {doc.branch} · {doc.commitRef.slice(0, 10)}
                  </td>
                  <td className="py-2.5 pr-4 font-mono-tabular text-[11px] text-slate-400">
                    {doc.sourceDigestSha256 === 'UNAVAILABLE_ACCESS_BLOCKED'
                      ? 'UNAVAILABLE'
                      : `${doc.sourceDigestSha256.slice(0, 16)}…`}
                  </td>
                  <td className="py-2.5">
                    <StatusLabel
                      status={doc.readStatus === 'READ_IN_FULL' ? 'DONE' : 'BLOCKED'}
                      customLabel={doc.readStatus}
                      compact
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionPanel>

      <SectionPanel
        title="Independent Evidence Inspection Ledger"
        subtitle="Supporting and contradicting evidence displayed side-by-side — zero placeholder receipts"
        accent="gold"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter evidence by record classification"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#060C0A] border border-emerald-500/20 text-xs text-slate-200"
            >
              <option value="ALL">All Evidence Types</option>
              <option value="CONTRIBUTOR_OBSERVATION">Contributor Observations</option>
              <option value="HISTORICAL_EVIDENCE">Historical Evidence</option>
              <option value="UNVERIFIED_ASSERTION">Unverified Assertions</option>
            </select>
            <button
              type="button"
              onClick={handleExportBundle}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#171309] border border-[#D4A843]/40 text-xs font-medium text-[#E5B84B] hover:bg-[#221B0D] whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" /> Export Bundle
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          {filtered.map((rec) => (
            <div
              key={rec.id}
              className="p-4 rounded-xl bg-[#08100E] border border-emerald-500/16 space-y-3 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-emerald-500/12">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[11px]">
                    <span className="text-[#E5B84B] inline-flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5" /> {rec.receiptRef}
                    </span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className="text-slate-300">{rec.category}</span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className="text-sky-300">{rec.recordType}</span>
                  </div>
                  <div className="text-sm font-semibold text-[#ECF6F3] mt-1">{rec.claimTitle}</div>
                </div>
                <StatusLabel status={rec.veritasDecision} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-[#0A1512] border border-emerald-500/18">
                  <div className="font-semibold text-emerald-300 mb-1">Supporting Evidence</div>
                  <p className="text-slate-300 leading-relaxed">{rec.supportingEvidence}</p>
                </div>
                <div className="p-3 rounded-lg bg-[#160D0D] border border-amber-500/22">
                  <div className="font-semibold text-amber-300 mb-1">Contradicting Evidence & Open Caveats</div>
                  <p className="text-slate-300 leading-relaxed">{rec.contradictingEvidence}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono-tabular text-slate-400">
                <span>Custody Hash: {rec.custodyHash}</span>
                <span>·</span>
                <span>Source: {rec.sourceAuthority}</span>
                <span>·</span>
                <span>Observed: {rec.observedAt}</span>
              </div>
            </div>
          ))}
        </div>
      </SectionPanel>
    </div>
  );
}
