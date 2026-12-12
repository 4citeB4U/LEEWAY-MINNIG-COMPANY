/*
LEEWAY HEADER — DO NOT REMOVE
REGION: UI.OPERATIONS.TASKS
TAG: LEEWAY.WORKFORCE.TASKS.PAGE
5WH:
  WHAT: Departmental task board and tenant-scoped work assignment staging workspace
  WHY: Allow authenticated operators and the Creator to stage, review, and track employee assignments cleanly
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: src/pages/TaskBoardPage.tsx
  WHEN: 2026-12-12
  HOW: Reads and writes tenant-isolated assignments via /api/workforce/assignments
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-lee, agent-director-mining
AUTHORITY: Leonard Lee — The Creator / LeeWay Industries
LICENSE: PROPRIETARY
*/

import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { AssignmentRecord, DataMode, TaskStatus } from '../types/workforce';
import { DEPARTMENTS, EMPLOYEES, INITIAL_ASSIGNMENTS } from '../data/canonicalRegistry';
import {
  BoundaryNotice,
  ProvenanceStrip,
  SectionPanel,
  StatusLabel,
} from '../components/ui/Primitives';

interface TaskBoardPageProps {
  dataMode: DataMode;
}

interface StagedApiRecord {
  id: string;
  title: string;
  owningMission: string;
  assignedEmployeeId: string;
  assignedEmployeeName: string;
  departmentId: string;
  departmentName: string;
  supervisor: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'backlog';
  createdAtUtc: string;
  authorityMode: 'NON_AUTHORITATIVE_LOCAL_STAGING';
  continuumForwardStatus: 'NOT_CONFIGURED_LOCAL_ONLY';
}

function mapStagedToAssignment(rec: StagedApiRecord): AssignmentRecord {
  return {
    id: rec.id,
    title: rec.title,
    owningMission: rec.owningMission,
    assignedEmployeeId: rec.assignedEmployeeId,
    assignedEmployeeName: rec.assignedEmployeeName,
    departmentId: rec.departmentId,
    departmentName: rec.departmentName,
    supervisor: rec.supervisor,
    priority: rec.priority,
    status: 'backlog',
    dueDate: 'LOCAL_DRAFT_ONLY — Pending Authoritative Runtime Dispatch',
    dependencies: ['Runtime Fabric Execution Authority', 'Continuum Checkpoint'],
    authorizedScope: 'NON_AUTHORITATIVE_LOCAL_STAGING — Persisted locally on Express server; NOT dispatched to live Runtime Fabric.',
    acceptanceCriteria: [
      'Requires authoritative Runtime Fabric dispatch',
      'Requires Independent Veritas verification & Receipt Authority custody',
    ],
    executionEvidence: `LOCAL_DRAFT_ONLY (${rec.continuumForwardStatus}) — Never marked COMPLETED without live execution and Veritas receipt.`,
    recoveryObligation: 'Continuum checkpoint required before live dispatch.',
    verificationStatus: 'UNVERIFIED',
    completionReceipt: 'NOT_AVAILABLE (Receipt Authority NOT_CONNECTED)',
    classification: 'PROPOSED_CONFIG',
    provenance: {
      sourceAuthority: 'Disk-Backed Local Staging (/api/workforce/assignments — NON_AUTHORITATIVE)',
      observationTimestamp: rec.createdAtUtc,
      executionId: 'NOT_EXECUTED',
      assignmentId: rec.id,
      evidenceRef: 'LOCAL_DRAFT_ONLY',
      dataFreshness: 'UNAVAILABLE',
      verificationState: 'UNVERIFIED',
    },
  };
}

const TASK_STATES: { id: TaskStatus; label: string }[] = [
  { id: 'backlog', label: 'Backlog' },
  { id: 'assigned', label: 'Assigned' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'blocked', label: 'Blocked' },
  { id: 'awaiting_verification', label: 'Awaiting Verification' },
  { id: 'completed', label: 'Completed' },
  { id: 'recovery_required', label: 'Recovery Required' },
  { id: 'escalated', label: 'Escalated' },
];

export function TaskBoardPage({ dataMode }: TaskBoardPageProps) {
  const [stagedRecords, setStagedRecords] = useState<AssignmentRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_ASSIGNMENTS[0].id);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [deptFilter, setDeptFilter] = useState<string>('ALL');
  const [empFilter, setEmpFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [showDraftForm, setShowDraftForm] = useState(false);
  const [stagingNotice, setStagingNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Draft proposal fields (persisted to disk-backed local staging; never authoritative dispatch)
  const [draftTitle, setDraftTitle] = useState('');
  const [draftMission, setDraftMission] = useState('MISSION-MINING-PILOT-Q1');
  const [draftDeptId, setDraftDeptId] = useState('dept-mining');
  const [draftEmpId, setDraftEmpId] = useState('emp-min-dir');
  const [draftPriority, setDraftPriority] = useState<'Critical' | 'High' | 'Medium' | 'Low'>('High');

  useEffect(() => {
    let active = true;
    fetch('/api/workforce/assignments', { credentials: 'same-origin' })
      .then(async (res) => {
        if (!res.ok) {
          if (active && (res.status === 401 || res.status === 403 || res.status === 503)) {
            const errBody = await res.json().catch(() => ({}));
            setStagingNotice(
              `Tenant-scoped assignment storage requires an authenticated Master Tablet OIDC session (HTTP ${res.status}: ${errBody.reasonCode ?? 'UNAUTHORIZED'}).`
            );
          }
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!active || !data || !Array.isArray(data.stagedAssignments)) return;
        setStagedRecords(data.stagedAssignments.map(mapStagedToAssignment));
      })
      .catch(() => {
        // Leave baseline assignments visible if server unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const assignments = useMemo(
    () => [...stagedRecords, ...INITIAL_ASSIGNMENTS],
    [stagedRecords]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignments.filter((a) => {
      if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
      if (deptFilter !== 'ALL' && a.departmentId !== deptFilter) return false;
      if (empFilter !== 'ALL' && a.assignedEmployeeId !== empFilter) return false;
      if (priorityFilter !== 'ALL' && a.priority !== priorityFilter) return false;
      if (
        q &&
        !a.title.toLowerCase().includes(q) &&
        !a.id.toLowerCase().includes(q) &&
        !a.owningMission.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [assignments, search, statusFilter, deptFilter, empFilter, priorityFilter]);

  const selectedTask = useMemo(
    () => assignments.find((a) => a.id === selectedId) ?? assignments[0],
    [assignments, selectedId]
  );

  const handleCreateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim() || submitting) return;
    setSubmitting(true);
    setStagingNotice(null);
    try {
      const emp = EMPLOYEES.find((item) => item.id === draftEmpId) ?? EMPLOYEES[0];
      const dept = DEPARTMENTS.find((item) => item.id === draftDeptId) ?? DEPARTMENTS[0];
      const res = await fetch('/api/workforce/assignments', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: draftTitle.trim(),
          owningMission: draftMission.trim() || 'MISSION-UNASSIGNED',
          assignedEmployeeId: emp.id,
          assignedEmployeeName: `${emp.name} (${emp.canonicalId})`,
          departmentId: dept.id,
          departmentName: dept.name,
          supervisor: emp.supervisor,
          priority: draftPriority,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStagingNotice(`Server rejected draft (HTTP ${res.status}): ${data.detail ?? data.error ?? 'Validation error'}`);
        return;
      }
      const mapped = mapStagedToAssignment(data.record);
      setStagedRecords((prev) => [mapped, ...prev]);
      setSelectedId(mapped.id);
      setDraftTitle('');
      setShowDraftForm(false);
      setStagingNotice(
        `Saved ${mapped.id} to disk-backed LOCAL_DRAFT_ONLY staging (authoritativeRuntimeDispatched: false). Draft persists across reloads without creating a competing execution authority.`
      );
    } catch (err) {
      setStagingNotice(err instanceof Error ? err.message : 'Unable to persist draft to /api/workforce/assignments');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <BoundaryNotice
        title="Authoritative Execution Queue vs Local Draft Staging"
        authority="Runtime Fabric Execution Authority (/api/workforce/assignments)"
        message="Staged assignment drafts persist in disk-backed non-authoritative local staging (LOCAL_DRAFT_ONLY) so they survive reloads while remaining strictly separated from AUTHORITATIVE_RUNTIME_DISPATCH. Unexecuted assignments never display COMPLETED and live Runtime Fabric is currently NOT_CONNECTED."
      />
      {stagingNotice && (
        <BoundaryNotice
          tone="gold"
          title="Local Staging Persistence Notice"
          authority="NON_AUTHORITATIVE_LOCAL_STAGING"
          message={stagingNotice}
        />
      )}

      {/* 8-State Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
        {TASK_STATES.map((st) => {
          const count = assignments.filter((a) => a.status === st.id).length;
          const active = statusFilter === st.id;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(active ? 'ALL' : st.id)}
              className={`p-3 rounded-xl text-left border transition-colors ${
                active
                  ? 'bg-emerald-500/15 border-emerald-400/45'
                  : 'bg-[#0A1210] border-emerald-500/15 hover:border-emerald-400/35'
              }`}
            >
              <div className="text-[11px] text-slate-400 truncate">{st.label}</div>
              <div className="text-xl font-mono-tabular font-semibold text-[#ECF6F3] mt-1">
                {count}
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter Bar + Draft Button */}
      <div className="rounded-xl bg-[#0A1210] border border-emerald-500/16 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by assignment ID, title, or owning mission..."
            aria-label="Filter assignments"
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/20 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
          />
        </div>

        <select
          aria-label="Filter by department"
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/20 text-xs text-slate-200"
        >
          <option value="ALL">Department: All</option>
          {DEPARTMENTS.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>

        <select
          aria-label="Filter by employee"
          value={empFilter}
          onChange={(e) => setEmpFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/20 text-xs text-slate-200"
        >
          <option value="ALL">Employee: All</option>
          {EMPLOYEES.map((emp) => (
            <option key={emp.id} value={emp.id}>{emp.name}</option>
          ))}
        </select>

        <select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/20 text-xs text-slate-200"
        >
          <option value="ALL">Priority: All</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <button
          type="button"
          onClick={() => setShowDraftForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/18 border border-emerald-400/35 text-xs font-medium text-emerald-200 hover:bg-emerald-500/28 whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" /> Draft Assignment Proposal
        </button>
      </div>

      {/* Non-Authoritative Draft Form */}
      {showDraftForm && (
        <SectionPanel
          title="Draft Assignment Proposal (Non-Authoritative)"
          subtitle="Stages a scoped assignment draft for Runtime Fabric submission — never self-executes"
          accent="gold"
        >
          <form onSubmit={handleCreateDraft} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            <input
              type="text"
              required
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder="Assignment title..."
              className="lg:col-span-2 px-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/25 text-slate-100"
            />
            <input
              type="text"
              value={draftMission}
              onChange={(e) => setDraftMission(e.target.value)}
              placeholder="Owning mission ID"
              className="px-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/25 text-slate-100 font-mono-tabular"
            />
            <select
              value={draftEmpId}
              onChange={(e) => setDraftEmpId(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/25 text-slate-100"
            >
              {EMPLOYEES.map((e) => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </select>
            <div className="flex gap-2">
              <select
                value={draftPriority}
                onChange={(e) => setDraftPriority(e.target.value as 'Critical' | 'High' | 'Medium' | 'Low')}
                className="flex-1 px-2.5 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/25 text-slate-100"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-emerald-500/25 border border-emerald-400/40 text-emerald-100 font-medium hover:bg-emerald-500/35 whitespace-nowrap"
              >
                Stage Draft
              </button>
            </div>
          </form>
        </SectionPanel>
      )}

      {/* Split View: Assignment List + Full 11-Field Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <SectionPanel
          title={`Operational Assignments (${filtered.length})`}
          subtitle={dataMode === 'canonical' ? 'Canonical proposed & blocked queue items' : 'Isolated fixture preview'}
          className="xl:col-span-7"
        >
          {filtered.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">
              No assignments match the active filters.
            </p>
          ) : (
            <div className="divide-y divide-emerald-500/12">
              {filtered.map((task) => {
                const isSelected = task.id === selectedTask.id;
                const stateLabel = TASK_STATES.find((s) => s.id === task.status)?.label ?? task.status;
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => setSelectedId(task.id)}
                    className={`w-full text-left py-3.5 px-3 rounded-lg transition-colors flex flex-col gap-1.5 ${
                      isSelected ? 'bg-[#0E1A16] border border-emerald-400/35' : 'hover:bg-emerald-500/[0.04]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono-tabular text-[#E5B84B]">
                        {task.id} · {task.owningMission}
                      </span>
                      <span className="font-mono-tabular text-slate-400">
                        {stateLabel} · {task.priority}
                      </span>
                    </div>
                    <div className="text-sm font-medium text-[#ECF6F3]">{task.title}</div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                      <span>
                        {task.departmentName} · {task.assignedEmployeeName}
                      </span>
                      <StatusLabel status={task.verificationStatus} compact />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </SectionPanel>

        {/* Full 11-Field Assignment Inspector */}
        <SectionPanel
          title="Assignment Inspector"
          subtitle={`${selectedTask.id} — Complete authoritative traceability record`}
          accent="gold"
          className="xl:col-span-5"
        >
          <div className="space-y-4 text-xs">
            <div>
              <div className="text-sm font-semibold text-[#F0F9F6]">{selectedTask.title}</div>
              <div className="font-mono-tabular text-[#E5B84B] mt-0.5">
                Owning Mission: {selectedTask.owningMission}
              </div>
            </div>

            <dl className="space-y-2 border-y border-emerald-500/12 py-3">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-400">Assignment Identity</dt>
                <dd className="font-mono-tabular text-slate-100">{selectedTask.id}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-400">Assigned Employee</dt>
                <dd className="text-slate-100 text-right">{selectedTask.assignedEmployeeName}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-400">Supervisor</dt>
                <dd className="text-slate-200">{selectedTask.supervisor}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-400">Verification Status</dt>
                <dd><StatusLabel status={selectedTask.verificationStatus} compact /></dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-400">Completion Receipt</dt>
                <dd className="font-mono-tabular text-amber-300">{selectedTask.completionReceipt}</dd>
              </div>
            </dl>

            <div>
              <div className="font-semibold text-emerald-300 mb-1">Authorized Scope</div>
              <p className="text-slate-300 leading-relaxed">{selectedTask.authorizedScope}</p>
            </div>

            <div>
              <div className="font-semibold text-slate-200 mb-1">Dependencies</div>
              <p className="text-slate-400">{selectedTask.dependencies.join(' · ')}</p>
            </div>

            <div>
              <div className="font-semibold text-slate-200 mb-1">Acceptance Criteria</div>
              <ul className="space-y-1 text-slate-300">
                {selectedTask.acceptanceCriteria.map((c) => (
                  <li key={c}>· {c}</li>
                ))}
              </ul>
            </div>

            <div>
              <div className="font-semibold text-slate-200 mb-1">Execution Evidence</div>
              <p className="text-amber-200 bg-[#141109] border border-amber-500/20 rounded-lg p-2.5">
                {selectedTask.executionEvidence}
              </p>
            </div>

            <div>
              <div className="font-semibold text-slate-200 mb-1">Recovery Obligation</div>
              <p className="text-slate-300">{selectedTask.recoveryObligation}</p>
            </div>

            <ProvenanceStrip provenance={selectedTask.provenance} />
          </div>
        </SectionPanel>
      </div>
    </div>
  );
}
