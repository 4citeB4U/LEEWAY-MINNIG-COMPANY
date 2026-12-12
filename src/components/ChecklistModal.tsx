/*
LEEWAY HEADER — DO NOT REMOVE
REGION: UI.GOVERNANCE.CHECKLIST
TAG: LEEWAY.WORKFORCE.CHECKLIST.MODAL
5WH:
  WHAT: Interactive 63-item acceptance checklist modal tracking constitutional completion across nine implementation phases
  WHY: Give the Creator transparent, uninflated visibility into verified progress versus pending independent Veritas acceptance
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: src/components/ChecklistModal.tsx
  WHEN: 2026-12-12
  HOW: Renders phase-grouped acceptance items with status filtering and strict zero-fabricated-completion semantics
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-lee, agent-compliance-veritas
AUTHORITY: Leonard Lee — The Creator; Independent Veritas (External)
LICENSE: PROPRIETARY
*/

import React, { useEffect, useMemo, useState } from 'react';
import { X, CheckCircle2, Clock, ShieldAlert, Circle, BookOpen } from 'lucide-react';
import { ACCEPTANCE_CHECKLIST_63, CHECKLIST_PHASES } from '../data/checklist63';
import { TrackStatus } from '../types/workforce';

interface ChecklistModalProps {
  open: boolean;
  onClose: () => void;
}

interface FirstReadDoc {
  repository: string;
  canonicalPath: string;
  branch: string;
  commitRef: string;
  sourceDigestSha256: string;
  linesRead: number | null;
  readStatus: 'READ_IN_FULL' | 'ACCESS_BLOCKED';
  applicableRequirements: string;
  implementationImplications: string;
  unresolvedRestriction: string | null;
}

export function ChecklistModal({ open, onClose }: ChecklistModalProps) {
  const [activeView, setActiveView] = useState<'checklist' | 'first-read'>('checklist');
  const [selectedPhase, setSelectedPhase] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [firstReadDocs, setFirstReadDocs] = useState<FirstReadDoc[]>([]);
  const [firstReadError, setFirstReadError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetch('/api/standards/first-read', { credentials: 'same-origin' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data) => {
        if (active && Array.isArray(data.documents)) {
          setFirstReadDocs(data.documents);
          setFirstReadError(null);
        }
      })
      .catch((err) => {
        if (active) setFirstReadError(err instanceof Error ? err.message : 'Unable to load First-Read Audit');
      });
    return () => {
      active = false;
    };
  }, [open]);

  const stats = useMemo(() => {
    const total = ACCEPTANCE_CHECKLIST_63.length;
    return {
      total,
      interfaceDone: ACCEPTANCE_CHECKLIST_63.filter((i) => i.interfaceStatus === 'DONE').length,
      componentDone: ACCEPTANCE_CHECKLIST_63.filter((i) => i.componentQualStatus === 'DONE').length,
      liveIntegrationDone: ACCEPTANCE_CHECKLIST_63.filter((i) => i.liveIntegrationStatus === 'DONE').length,
      operationalExecDone: ACCEPTANCE_CHECKLIST_63.filter((i) => i.operationalExecStatus === 'DONE').length,
      prodAcceptedDone: ACCEPTANCE_CHECKLIST_63.filter((i) => i.productionAcceptanceStatus === 'DONE').length,
    };
  }, []);

  const filtered = useMemo(() => {
    return ACCEPTANCE_CHECKLIST_63.filter((item) => {
      if (selectedPhase !== 'ALL' && item.phaseRoman !== selectedPhase) return false;
      if (
        statusFilter !== 'ALL' &&
        item.productionAcceptanceStatus !== statusFilter &&
        item.componentQualStatus !== statusFilter &&
        item.interfaceStatus !== statusFilter
      ) {
        return false;
      }
      return true;
    });
  }, [selectedPhase, statusFilter]);

  if (!open) return null;

  const renderStatus = (st: TrackStatus) => {
    if (st === 'DONE') {
      return (
        <span className="inline-flex items-center gap-1 text-emerald-400 font-mono-tabular text-[11px] whitespace-nowrap">
          <CheckCircle2 className="w-3 h-3" /> DONE
        </span>
      );
    }
    if (st === 'IN_PROGRESS') {
      return (
        <span className="inline-flex items-center gap-1 text-amber-300 font-mono-tabular text-[11px] whitespace-nowrap">
          <Clock className="w-3 h-3" /> IN_PROG
        </span>
      );
    }
    if (st === 'BLOCKED') {
      return (
        <span className="inline-flex items-center gap-1 text-red-400 font-mono-tabular text-[11px] whitespace-nowrap">
          <ShieldAlert className="w-3 h-3" /> BLOCKED
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-slate-400 font-mono-tabular text-[11px] whitespace-nowrap">
        <Circle className="w-3 h-3" /> NOT_RUN
      </span>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="63-Item Workforce Implementation Acceptance Checklist"
    >
      <div className="w-full max-w-7xl max-h-[90vh] flex flex-col rounded-xl bg-[#070E0C] border border-emerald-500/25 shadow-2xl overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-4 px-6 py-4 border-b border-emerald-500/15 bg-[#0A1310]">
          <div>
            <h2 className="text-lg font-semibold text-[#ECF6F3]">
              Mandatory 63-Item Workforce Acceptance Checklist & First-Read Audit
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Five separate completion tracks prevent UI work from ever masquerading as Independent Veritas production acceptance.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveView('checklist')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                activeView === 'checklist'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                  : 'text-slate-400 border-transparent hover:text-slate-200'
              }`}
            >
              63-Item 5-Track Matrix
            </button>
            <button
              type="button"
              onClick={() => setActiveView('first-read')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                activeView === 'first-read'
                  ? 'bg-[#1A1409] text-[#E5B84B] border-[#D4A843]/45'
                  : 'text-slate-400 border-transparent hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" /> Canonical First-Read Audit
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close acceptance checklist"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-emerald-500/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 5-Track Summary Strip */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 px-6 py-4 border-b border-emerald-500/12 bg-[#08100E]">
          <div>
            <div className="text-[11px] text-slate-400">1. Interface Implementation</div>
            <div className="text-lg font-semibold font-mono-tabular text-emerald-400 mt-0.5">
              {stats.interfaceDone} / {stats.total}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">2. Component Qualification</div>
            <div className="text-lg font-semibold font-mono-tabular text-teal-300 mt-0.5">
              {stats.componentDone} / {stats.total}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">3. Live Integration</div>
            <div className="text-lg font-semibold font-mono-tabular text-amber-300 mt-0.5">
              {stats.liveIntegrationDone} / {stats.total}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">4. Operational Execution</div>
            <div className="text-lg font-semibold font-mono-tabular text-amber-300 mt-0.5">
              {stats.operationalExecDone} / {stats.total}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">5. Independent Production Acceptance</div>
            <div className="text-lg font-semibold font-mono-tabular text-red-400 mt-0.5">
              {stats.prodAcceptedDone} / {stats.total}
            </div>
          </div>
        </div>

        {activeView === 'checklist' ? (
          <>
            {/* Filters */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 border-b border-emerald-500/12">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedPhase('ALL')}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selectedPhase === 'ALL'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  All Phases (63)
                </button>
                {CHECKLIST_PHASES.map((p) => (
                  <button
                    key={p.roman}
                    type="button"
                    onClick={() => setSelectedPhase(p.roman)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-mono-tabular whitespace-nowrap shrink-0 transition-colors ${
                      selectedPhase === p.roman
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {p.roman} ({p.count})
                  </button>
                ))}
              </div>

              <select
                aria-label="Filter checklist by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg bg-[#0D1614] border border-emerald-500/20 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-400"
              >
                <option value="ALL">All Statuses</option>
                <option value="DONE">Done</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="BLOCKED">Blocked</option>
                <option value="NOT_STARTED">Not Started</option>
              </select>
            </div>

            {/* 5-Column Table */}
            <div className="flex-1 overflow-auto px-6 py-4">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-emerald-500/15 text-[11px] text-slate-400 font-medium">
                    <th className="py-2.5 pr-2 w-10">#</th>
                    <th className="py-2.5 pr-2 w-14">Phase</th>
                    <th className="py-2.5 pr-3">Workforce Production Objective & Acceptance Criteria</th>
                    <th className="py-2.5 pr-2">Interface</th>
                    <th className="py-2.5 pr-2">Comp. Qual</th>
                    <th className="py-2.5 pr-2">Live Int.</th>
                    <th className="py-2.5 pr-2">Op. Exec</th>
                    <th className="py-2.5 pr-3">Veritas Prod</th>
                    <th className="py-2.5">Evidence / Blocker</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-500/10 text-xs">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-emerald-500/[0.04]">
                      <td className="py-3 pr-2 font-mono-tabular text-slate-500">{String(item.id).padStart(2, '0')}</td>
                      <td className="py-3 pr-2 font-mono-tabular text-[#E5B84B]">{item.phaseRoman}</td>
                      <td className="py-3 pr-3">
                        <div className="font-medium text-slate-100">{item.title}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{item.acceptanceCriteria}</div>
                      </td>
                      <td className="py-3 pr-2">{renderStatus(item.interfaceStatus)}</td>
                      <td className="py-3 pr-2">{renderStatus(item.componentQualStatus)}</td>
                      <td className="py-3 pr-2">{renderStatus(item.liveIntegrationStatus)}</td>
                      <td className="py-3 pr-2">{renderStatus(item.operationalExecStatus)}</td>
                      <td className="py-3 pr-3">{renderStatus(item.productionAcceptanceStatus)}</td>
                      <td className="py-3 text-[11px] text-slate-400 max-w-xs">{item.evidenceNote}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="flex-1 overflow-auto px-6 py-4 space-y-4 text-xs">
            <p className="text-slate-300">
              Served live from <span className="font-mono-tabular text-emerald-300">GET /api/standards/first-read</span>. Records actual retrieved commits, SHA-256 digests, and observed private repository access failures without fabrication.
            </p>
            {firstReadError && (
              <div className="p-3 rounded-lg bg-[#1A0C0E] border border-red-500/30 text-red-200">
                Unable to load First-Read Audit from server: {firstReadError}
              </div>
            )}
            <div className="space-y-3">
              {firstReadDocs.map((doc) => (
                <div
                  key={`${doc.repository}-${doc.canonicalPath}`}
                  className={`p-3.5 rounded-lg border ${
                    doc.readStatus === 'ACCESS_BLOCKED'
                      ? 'bg-[#170C0D] border-red-500/30'
                      : 'bg-[#09120F] border-emerald-500/18'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono-tabular font-semibold text-emerald-300">
                      {doc.repository.replace('https://github.com/', '')} / {doc.canonicalPath}
                    </div>
                    <span
                      className={`font-mono-tabular text-[11px] font-semibold ${
                        doc.readStatus === 'READ_IN_FULL' ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {doc.readStatus}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 font-mono-tabular text-[11px] text-slate-400">
                    <span>Branch: {doc.branch}</span>
                    <span>Commit: {doc.commitRef.slice(0, 12)}</span>
                    <span>SHA-256: {doc.sourceDigestSha256.slice(0, 20)}...</span>
                    {doc.linesRead !== null && <span>Lines: {doc.linesRead}</span>}
                  </div>
                  <div className="text-slate-300 mt-1.5">
                    <strong>Requirements:</strong> {doc.applicableRequirements}
                  </div>
                  <div className="text-slate-400 mt-0.5">
                    <strong>Implications:</strong> {doc.implementationImplications}
                  </div>
                  {doc.unresolvedRestriction && (
                    <div className="text-red-300 mt-1 font-mono-tabular text-[11px]">
                      Observed Access Failure: {doc.unresolvedRestriction}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
