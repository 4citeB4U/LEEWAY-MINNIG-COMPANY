/*
 * LEEWAY HEADER — DO NOT REMOVE
 * REGION: WORKFORCE.UI.PAGES
 * TAG: WORKFORCE.UI.PAGES.EMPLOYEEDIRECTORY
 * 5WH:
 *   WHAT: Interactive Company Employee Book presenting large portrait cards for every cataloged
 *         digital employee, a business-first profile answering the 6 Creator questions, plain-language
 *         report execution, and expandable 13-tab personnel & engineering records.
 *   WHY:  Make every digital employee easy for Leonard Lee — The Creator to recognize, understand,
 *         review, and communicate with while preserving full technical governance underneath.
 *   WHO:  Leonard Lee — The Creator / LeeWay Industries (External Engineering Support Contributor — non-authoritative)
 *   WHERE: /src/pages/EmployeeDirectoryPage.tsx
 *   WHEN: 2026-12-12
 *   HOW:  React functional component binding persistent synthetic light-being portraits, live
 *         /api/workforce/executions readback, /api/workforce/execute calls, and 3-level disclosure.
 * OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
 * AGENTS: [ASSESS, ALIGN, WORKFORCE_BOOK]
 * AUTHORITY: Governed by LeeWay Canonical Engineering Laws & Permanent Rules R01-R25.
 * LICENSE: PROPRIETARY
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  FileText,
  MessageSquare,
  Search,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { DataMode, DisclosureLevel, EmployeeRecord, PageId } from '../types/workforce';
import {
  DEPARTMENTS,
  EMPLOYEE_EXECUTION_LIFECYCLE_18,
  EMPLOYEES,
  INITIAL_ASSIGNMENTS,
} from '../data/canonicalRegistry';
import {
  getEmployeeAccentTone,
  getEmployeePortraitUrl,
  toBusinessStatus,
} from '../utils/businessLanguage';
import {
  BoundaryNotice,
  ProvenanceStrip,
  SectionPanel,
  StatusLabel,
  SyntheticAvatar,
} from '../components/ui/Primitives';

interface EmployeeDirectoryPageProps {
  dataMode: DataMode;
  disclosureLevel: DisclosureLevel;
  selectedEmployeeId: string | null;
  onSelectEmployee: (id: string | null) => void;
  onNavigate: (page: PageId) => void;
}

const PROFILE_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'identity', label: 'Identity' },
  { id: 'job', label: 'Job Description' },
  { id: 'assignments', label: 'Assignments' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'model', label: 'Model Binding' },
  { id: 'tools', label: 'Authorized Tools' },
  { id: 'communication', label: 'Communication' },
  { id: 'performance', label: 'Performance' },
  { id: 'learning', label: 'Learning' },
  { id: 'security', label: 'Security' },
  { id: 'evidence', label: 'Evidence' },
] as const;

type ProfileTabId = (typeof PROFILE_TABS)[number]['id'];

export function EmployeeDirectoryPage({
  dataMode,
  disclosureLevel,
  selectedEmployeeId,
  onSelectEmployee,
  onNavigate,
}: EmployeeDirectoryPageProps) {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [activeTab, setActiveTab] = useState<ProfileTabId>('overview');
  const [technicalOpen, setTechnicalOpen] = useState(false);
  const [reportBusy, setReportBusy] = useState(false);
  const [reportFeedback, setReportFeedback] = useState<{
    summary: string;
    workCompleted: string;
    currentStatus: string;
    blockers: string;
    decisionsNeeded: string;
  } | null>(null);
  const [liveExecutions, setLiveExecutions] = useState<
    Array<{
      executionId: string;
      assignmentId: string;
      canonicalId: string;
      action: string;
      reportType: string;
      completedAtUtc: string;
      evidenceDigestSha256: string;
      veritasDecision: string;
    }>
  >([]);

  const isEngineering = disclosureLevel === 'engineering';
  const showTechnicalByDefault = disclosureLevel !== 'executive';

  const activeProfile = useMemo<EmployeeRecord | null>(
    () => (selectedEmployeeId ? EMPLOYEES.find((e) => e.id === selectedEmployeeId) ?? null : null),
    [selectedEmployeeId]
  );

  useEffect(() => {
    setReportFeedback(null);
    setTechnicalOpen(showTechnicalByDefault);
  }, [selectedEmployeeId, showTechnicalByDefault]);

  useEffect(() => {
    if (!activeProfile) return;
    let active = true;
    fetch(`/api/workforce/executions?canonicalId=${encodeURIComponent(activeProfile.canonicalId)}`, {
      credentials: 'same-origin',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.executions)) {
          setLiveExecutions(data.executions);
        } else if (active) {
          setLiveExecutions([]);
        }
      })
      .catch(() => {
        if (active) setLiveExecutions([]);
      });
    return () => {
      active = false;
    };
  }, [activeProfile]);

  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EMPLOYEES.filter((emp) => {
      if (deptFilter !== 'ALL' && emp.departmentId !== deptFilter) return false;
      if (statusFilter === 'MINING_PILOT' && !emp.isMiningPilot) return false;
      if (statusFilter === 'PENDING_ENROLLMENT' && emp.employmentStatus !== 'PENDING_ENROLLMENT') {
        return false;
      }
      if (
        q &&
        !emp.name.toLowerCase().includes(q) &&
        !emp.canonicalId.toLowerCase().includes(q) &&
        !emp.occupation.toLowerCase().includes(q) &&
        !emp.departmentName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [search, deptFilter, statusFilter]);

  const requestPlainBusinessReport = async (emp: EmployeeRecord) => {
    setReportBusy(true);
    setReportFeedback(null);
    try {
      const res = await fetch('/api/workforce/execute', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          canonicalId: emp.canonicalId,
          objective: `Prepare a plain-language executive status briefing for ${emp.name} (${emp.departmentName}).`,
        }),
      });
      const data = await res.json();
      if (res.ok && data.execution) {
        setReportFeedback({
          summary: `${emp.name} completed a verified live status report (${data.execution.reportType}).`,
          workCompleted: `Recorded execution ${data.execution.executionId} at ${data.execution.completedAtUtc}.`,
          currentStatus: toBusinessStatus(data.execution.veritasDecision),
          blockers:
            data.execution.miningProductionMissionCompleted === false
              ? 'Full production mission still requires live runtime host qualification.'
              : 'No active blockers reported.',
          decisionsNeeded:
            'Review the report in Evidence and authorize live runtime connection when ready.',
        });
      } else {
        setReportFeedback({
          summary: `${emp.name} could not execute a live report right now.`,
          workCompleted:
            liveExecutions.length > 0
              ? `${liveExecutions.length} prior report(s) recorded on file.`
              : 'No live verified assignments completed yet.',
          currentStatus: toBusinessStatus(data.reasonCode ?? data.error ?? 'BLOCKED_UNAUTHENTICATED'),
          blockers:
            data.detail ??
            'Creator sign-in and employee enrollment/qualification are required before live execution.',
          decisionsNeeded:
            'Sign in with Creator authority, then enroll and qualify this employee to run live work.',
        });
      }
    } catch {
      setReportFeedback({
        summary: `Unable to reach ${emp.name}'s work service right now.`,
        workCompleted: 'No live report generated during this request.',
        currentStatus: 'Connection unavailable',
        blockers: 'The local workforce server did not respond.',
        decisionsNeeded: 'Retry once the workspace service is reachable.',
      });
    } finally {
      setReportBusy(false);
    }
  };

  // === FULL INTERACTIVE EMPLOYEE BOOK PROFILE ===
  if (activeProfile) {
    const empAssignments = INITIAL_ASSIGNMENTS.filter(
      (a) => a.assignedEmployeeId === activeProfile.id
    );
    const portraitUrl = getEmployeePortraitUrl(activeProfile);
    const ringTone = getEmployeeAccentTone(activeProfile);

    const creatorNeedSummary =
      activeProfile.employmentStatus === 'PENDING_ENROLLMENT' ||
      activeProfile.employmentStatus === 'NOT_ENROLLED'
        ? 'Requires Creator sign-in to approve enrollment, complete training qualification, and connect live company tools.'
        : 'Ready for scoped instructions under Creator authorization.';

    return (
      <div className="space-y-6">
        {/* Back & Quick Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectEmployee(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0A1210] border border-emerald-500/20 text-xs font-medium text-emerald-300 hover:bg-[#101D19] whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Employee Book
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={reportBusy}
              onClick={() => void requestPlainBusinessReport(activeProfile)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/18 border border-emerald-400/35 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/28 disabled:opacity-60 whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              {reportBusy ? 'Requesting Report...' : 'Request Status Report'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('communications')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0A1210] border border-emerald-500/25 text-xs font-medium text-slate-200 hover:border-emerald-400/50 whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5 text-emerald-400" /> Message Employee
            </button>
          </div>
        </div>

        {/* Plain-Language Report Response Card (Section 15 format) */}
        {reportFeedback && (
          <SectionPanel
            title={`Status Report from ${activeProfile.name}`}
            subtitle="Plain business report format — honest status without fabricated work"
            accent="gold"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
              <div className="space-y-1">
                <div className="font-semibold text-[#E5B84B]">Summary</div>
                <p className="text-slate-200 leading-relaxed">{reportFeedback.summary}</p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-emerald-300">Work Completed</div>
                <p className="text-slate-300 leading-relaxed">{reportFeedback.workCompleted}</p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-slate-200">Current Status</div>
                <p className="text-amber-300 leading-relaxed">{reportFeedback.currentStatus}</p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-slate-200">Problems or Blockers</div>
                <p className="text-slate-300 leading-relaxed">{reportFeedback.blockers}</p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-[#E5B84B]">Decisions Needed</div>
                <p className="text-slate-200 leading-relaxed">{reportFeedback.decisionsNeeded}</p>
              </div>
            </div>
          </SectionPanel>
        )}

        {/* Executive Employee Portrait Header */}
        <div className="rounded-2xl bg-[#0A1210] border border-emerald-500/20 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <SyntheticAvatar
              variant={activeProfile.avatarVariant}
              portraitSrc={portraitUrl}
              alt={`${activeProfile.name} persistent synthetic light-being portrait`}
              sizeClass="w-24 h-24 sm:w-28 sm:h-28"
              ringTone={ringTone}
            />
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-[#E5B84B]">
                {activeProfile.departmentName} · {activeProfile.category}
              </div>
              <h2 className="text-2xl font-semibold text-[#F0F9F6] tracking-tight">
                {activeProfile.name}
              </h2>
              <p className="text-sm text-slate-300">{activeProfile.occupation}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-slate-400">
                <span>Reports to: <strong className="text-slate-200 font-medium">{activeProfile.supervisor}</strong></span>
                <span aria-hidden="true">·</span>
                <StatusLabel status={activeProfile.employmentStatus} showRawCode={isEngineering} compact />
                <span aria-hidden="true">·</span>
                <StatusLabel status={activeProfile.qualificationStatus} showRawCode={isEngineering} compact />
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-400 space-y-1 md:text-right shrink-0">
            <div>Employee Record</div>
            <div className="font-mono-tabular text-[#E5B84B] text-sm font-medium">
              {activeProfile.badgeCode}
            </div>
            {isEngineering && (
              <div className="font-mono-tabular text-[11px] text-slate-500">
                {activeProfile.canonicalId}
              </div>
            )}
          </div>
        </div>

        {/* === THE 6 MANDATORY CREATOR QUESTIONS (PLAIN BUSINESS LANGUAGE) === */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div className="rounded-xl bg-[#0A1210] border border-emerald-500/16 p-5 space-y-2">
            <div className="text-xs font-semibold text-[#E5B84B]">1. Who am I?</div>
            <p className="text-sm text-slate-200 leading-relaxed">
              I am <strong className="text-white">{activeProfile.name}</strong>, serving as{' '}
              {activeProfile.occupation} in {activeProfile.departmentName}, reporting to{' '}
              {activeProfile.supervisor}.
            </p>
          </div>

          <div className="rounded-xl bg-[#0A1210] border border-emerald-500/16 p-5 space-y-2">
            <div className="text-xs font-semibold text-[#E5B84B]">2. What is my responsibility?</div>
            <p className="text-sm text-slate-200 leading-relaxed">
              {activeProfile.jobDescription}
            </p>
            <p className="text-xs text-amber-300/90 pt-1">
              Boundary: {activeProfile.operationalLimits}
            </p>
          </div>

          <div className="rounded-xl bg-[#0A1210] border border-emerald-500/16 p-5 space-y-2">
            <div className="text-xs font-semibold text-[#E5B84B]">3. What am I working on?</div>
            <p className="text-sm text-slate-200 leading-relaxed">
              {activeProfile.currentAssignment}
            </p>
            <div className="pt-1">
              <StatusLabel status={activeProfile.employmentStatus} showRawCode={isEngineering} compact />
            </div>
          </div>

          <div className="rounded-xl bg-[#0A1210] border border-emerald-500/16 p-5 space-y-2">
            <div className="text-xs font-semibold text-[#E5B84B]">4. What have I accomplished?</div>
            <p className="text-sm text-slate-200 leading-relaxed">
              {liveExecutions.length > 0
                ? `Completed ${liveExecutions.length} recorded report(s) in this workspace; awaiting independent Veritas verification.`
                : activeProfile.performanceSummary}
            </p>
          </div>

          <div className="rounded-xl bg-[#0A1210] border border-[#D4A843]/25 p-5 space-y-2">
            <div className="text-xs font-semibold text-[#E5B84B]">5. What do I need from the Creator?</div>
            <p className="text-sm text-slate-200 leading-relaxed">{creatorNeedSummary}</p>
            <div className="text-xs text-slate-400 pt-1">
              Training progress: {activeProfile.educationStep} of 10 stages completed.
            </div>
          </div>

          <div className="rounded-xl bg-[#0A1210] border border-emerald-500/16 p-5 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#E5B84B]">
                6. How can the Creator communicate with me?
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                Send instructions through Company Communications or request a live status report directly from this file.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('communications')}
                className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs font-medium text-emerald-300 hover:bg-emerald-500/25"
              >
                Open Direct Channel
              </button>
              <button
                type="button"
                disabled={reportBusy}
                onClick={() => void requestPlainBusinessReport(activeProfile)}
                className="px-3 py-1.5 rounded-lg bg-[#161209] border border-[#D4A843]/35 text-xs font-medium text-[#E5B84B] hover:bg-[#201A0C]"
              >
                Ask for Update
              </button>
            </div>
          </div>
        </div>

        {/* === EXPANDABLE LEVEL 2 / LEVEL 3 TECHNICAL & 13-TAB PERSONNEL FILE === */}
        <div className="rounded-2xl bg-[#0A1210] border border-emerald-500/16 overflow-hidden">
          <button
            type="button"
            onClick={() => setTechnicalOpen((v) => !v)}
            className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#0D1613] transition-colors"
          >
            <div>
              <div className="text-sm font-semibold text-[#ECF6F3]">
                Full Personnel File &amp; Technical Records (13 Sections)
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Qualifications, work history, skills, tools, shared model bindings, security limits, learning, and evidence receipts
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 shrink-0">
              {technicalOpen ? 'Hide Details' : 'Expand Details'}
              {technicalOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </span>
          </button>

          {technicalOpen && (
            <div className="px-5 pb-5 pt-2 border-t border-emerald-500/12 space-y-5">
              {/* 13 Separate Profile Tabs */}
              <div
                role="tablist"
                aria-label="Employee Personnel Profile Sections"
                className="flex items-center gap-1 overflow-x-auto pb-2 border-b border-emerald-500/12"
              >
                {PROFILE_TABS.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-emerald-500/18 text-emerald-300 border border-emerald-400/35'
                          : 'text-slate-400 border border-transparent hover:text-slate-200 hover:bg-emerald-500/[0.06]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="text-xs space-y-4">
                {activeTab === 'overview' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <dl className="space-y-3">
                      <div className="flex justify-between gap-4 pb-2 border-b border-emerald-500/10">
                        <dt className="text-slate-400">Canonical ID</dt>
                        <dd className="font-mono-tabular text-slate-100">{activeProfile.canonicalId}</dd>
                      </div>
                      <div className="flex justify-between gap-4 pb-2 border-b border-emerald-500/10">
                        <dt className="text-slate-400">Department</dt>
                        <dd className="text-slate-100">{activeProfile.departmentName}</dd>
                      </div>
                      <div className="flex justify-between gap-4 pb-2 border-b border-emerald-500/10">
                        <dt className="text-slate-400">Supervisor</dt>
                        <dd className="text-slate-100">{activeProfile.supervisor}</dd>
                      </div>
                      <div className="flex justify-between gap-4 pb-2 border-b border-emerald-500/10">
                        <dt className="text-slate-400">Current Assignment</dt>
                        <dd className="text-amber-300 text-right">{activeProfile.currentAssignment}</dd>
                      </div>
                    </dl>
                    <dl className="space-y-3">
                      <div className="flex justify-between gap-4 pb-2 border-b border-emerald-500/10">
                        <dt className="text-slate-400">Operational Authority</dt>
                        <dd className="text-slate-100 text-right">{activeProfile.operationalAuthority}</dd>
                      </div>
                      <div className="flex justify-between gap-4 pb-2 border-b border-emerald-500/10">
                        <dt className="text-slate-400">Memory Namespace</dt>
                        <dd className="font-mono-tabular text-emerald-300">{activeProfile.memoryNamespace}</dd>
                      </div>
                      <div className="flex justify-between gap-4 pb-2 border-b border-emerald-500/10">
                        <dt className="text-slate-400">Shared Model Binding</dt>
                        <dd className="font-mono-tabular text-slate-200">{activeProfile.modelBinding.modelId}</dd>
                      </div>
                      <div className="flex justify-between gap-4 pb-2 border-b border-emerald-500/10">
                        <dt className="text-slate-400">Education Stage</dt>
                        <dd className="font-mono-tabular text-amber-300 text-right">
                          {activeProfile.educationStep}/10 Verified
                        </dd>
                      </div>
                    </dl>
                  </div>
                )}

                {activeTab === 'identity' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/15 space-y-2">
                      <div className="font-semibold text-emerald-300">Single Canonical Identity Binding</div>
                      <p className="text-slate-300 leading-relaxed">
                        Permanent ID <span className="font-mono-tabular text-white">{activeProfile.canonicalId}</span> links this Employee Book card, execution permissions, memory namespace, and synthetic light-being appearance to one authority.
                      </p>
                    </div>
                    <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/15 space-y-2">
                      <div className="font-semibold text-[#E5B84B]">LeeWay Worlds Light-Being Link</div>
                      <div className="font-mono-tabular text-slate-200 break-all">{activeProfile.worldAvatarRef}</div>
                      <p className="text-slate-400">
                        Distinct from shared computational intelligence androids shown in My Technology.
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === 'job' && (
                  <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
                    <p>{activeProfile.jobDescription}</p>
                    <div className="p-4 rounded-lg bg-[#141009] border border-amber-500/25 text-xs text-amber-200">
                      <strong>Hard Operational Limits:</strong> {activeProfile.operationalLimits}
                    </div>
                  </div>
                )}

                {activeTab === 'assignments' && (
                  <div className="space-y-4">
                    {empAssignments.length === 0 ? (
                      <p className="text-slate-400">
                        No live assignments executed yet. Live company assignment queue is currently unavailable.
                      </p>
                    ) : (
                      empAssignments.map((asn) => (
                        <div
                          key={asn.id}
                          className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/15 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div>
                            <div className="font-mono-tabular text-slate-400">
                              {asn.id} · {asn.owningMission}
                            </div>
                            <div className="text-sm font-medium text-slate-100 mt-0.5">{asn.title}</div>
                            <div className="text-slate-400 mt-1">{asn.executionEvidence}</div>
                          </div>
                          <StatusLabel status={asn.verificationStatus} showRawCode={isEngineering} />
                        </div>
                      ))
                    )}
                    <div className="pt-3 border-t border-emerald-500/12 space-y-2">
                      <div className="font-semibold text-[#E5B84B]">
                        18-Stage Execution Lifecycle Gate
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {EMPLOYEE_EXECUTION_LIFECYCLE_18.map((stage) => (
                          <div
                            key={stage}
                            className="px-2.5 py-2 rounded-lg bg-[#08100E] border border-emerald-500/12 text-slate-300 font-mono-tabular text-[11px]"
                          >
                            {stage}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'skills' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {activeProfile.approvedSkills.map((skill) => (
                      <div
                        key={skill}
                        className="p-3 rounded-lg bg-[#08100E] border border-emerald-500/15 flex items-center justify-between gap-2"
                      >
                        <span className="font-medium text-slate-200">{skill}</span>
                        <StatusLabel status="PROPOSED_CONFIG" showRawCode={isEngineering} compact />
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'education' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-slate-300 font-mono-tabular">
                        Training Academy Progress: {activeProfile.educationStep}/10 Verified
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate('training')}
                        className="text-emerald-300 hover:text-emerald-200 font-medium"
                      >
                        Open Training Academy →
                      </button>
                    </div>
                    <p className="text-slate-400">
                      Zero training stages have been independently certified yet; progress remains honestly at {activeProfile.educationStep}/10 until verification receipts are recorded.
                    </p>
                  </div>
                )}

                {activeTab === 'model' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/15 space-y-2">
                      <div className="text-slate-400">Assigned Shared Sovereign Model</div>
                      <div className="text-sm font-mono-tabular font-semibold text-emerald-300">
                        {activeProfile.modelBinding.modelId}
                      </div>
                      <div className="text-slate-400">
                        Role Tier: {activeProfile.modelBinding.role} ·{' '}
                        <StatusLabel status={activeProfile.modelBinding.gatewayStatus} showRawCode={isEngineering} compact />
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/15 space-y-2">
                      <div className="text-slate-400">Shared Compute Discipline</div>
                      <p className="text-slate-300 leading-relaxed">
                        Draws on LeeWay’s shared sovereign model pool only when actively assigned work.
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === 'tools' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeProfile.authorizedTools.map((tool) => (
                      <div
                        key={tool}
                        className="p-3 rounded-lg bg-[#08100E] border border-emerald-500/15 flex items-center justify-between gap-2"
                      >
                        <span className="inline-flex items-center gap-2 text-slate-200 font-medium">
                          <Wrench className="w-3.5 h-3.5 text-emerald-400" /> {tool}
                        </span>
                        <StatusLabel status="NOT_CONNECTED" showRawCode={isEngineering} compact />
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'communication' && (
                  <div className="space-y-3">
                    <p className="text-slate-300">
                      All company messages route through Agent Lee supervision and the LeeWay Communications Fabric.
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('communications')}
                      className="px-4 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-medium hover:bg-emerald-500/25"
                    >
                      Open Company Communications
                    </button>
                  </div>
                )}

                {activeTab === 'performance' && (
                  <div className="p-4 rounded-lg bg-[#08100E] border border-amber-500/20 text-amber-200">
                    <strong>Measured Performance:</strong> {activeProfile.performanceSummary}
                  </div>
                )}

                {activeTab === 'learning' && (
                  <div className="space-y-3">
                    <div className="p-3 rounded-lg bg-[#08100E] border border-emerald-500/15 text-slate-300">
                      Scoped memory namespace:{' '}
                      <span className="font-mono-tabular text-emerald-300">{activeProfile.memoryNamespace}</span>
                    </div>
                    {activeProfile.learningHistory.length === 0 ? (
                      <p className="text-slate-400">No verified training exams recorded yet.</p>
                    ) : (
                      activeProfile.learningHistory.map((item, idx) => (
                        <div key={idx} className="py-2 flex items-center justify-between gap-2 border-b border-emerald-500/10">
                          <div>
                            <div className="font-medium text-slate-200">{item.module}</div>
                            <div className="text-slate-400">{item.note}</div>
                          </div>
                          <StatusLabel status={item.result} showRawCode={isEngineering} compact />
                        </div>
                      ))
                    )}
                  </div>
                )}

                {activeTab === 'security' && (
                  <div className="space-y-3">
                    <div className="p-4 rounded-lg bg-[#160B0C] border border-red-500/25 text-red-200 flex items-start gap-2.5">
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                      <div>
                        <strong>Enforced Authority Limits:</strong> {activeProfile.operationalLimits}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'evidence' && (
                  <div className="space-y-3">
                    {liveExecutions.length > 0 && (
                      <div className="space-y-2 pb-3 border-b border-emerald-500/15">
                        <div className="font-semibold text-emerald-300">
                          Recorded Reports &amp; Executions ({liveExecutions.length})
                        </div>
                        {liveExecutions.map((ex) => (
                          <div
                            key={ex.executionId}
                            className="p-3 rounded-lg bg-[#08100E] border border-emerald-500/25 flex flex-wrap items-center justify-between gap-2"
                          >
                            <div>
                              <div className="font-mono-tabular text-[#E5B84B]">
                                {ex.executionId} · {ex.reportType}
                              </div>
                              <div className="text-slate-400 font-mono-tabular text-[11px]">
                                {ex.completedAtUtc} · Digest: {ex.evidenceDigestSha256.slice(0, 16)}...
                              </div>
                            </div>
                            <StatusLabel status={ex.veritasDecision} showRawCode={isEngineering} compact />
                          </div>
                        ))}
                      </div>
                    )}
                    {activeProfile.evidenceRecords.length === 0 ? (
                      <p className="text-slate-400">
                        No Independent Veritas verification receipts recorded yet for {activeProfile.name}.
                      </p>
                    ) : (
                      activeProfile.evidenceRecords.map((ev) => (
                        <div
                          key={ev.id}
                          className="p-3 rounded-lg bg-[#08100E] border border-emerald-500/15 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div>
                            <div className="font-mono-tabular text-slate-400">
                              {ev.id} · {ev.type}
                            </div>
                            <div className="text-slate-200 mt-0.5">{ev.summary}</div>
                          </div>
                          <StatusLabel status={ev.status} showRawCode={isEngineering} compact />
                        </div>
                      ))
                    )}
                  </div>
                )}

                <ProvenanceStrip provenance={activeProfile.provenance} />
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // === INTERACTIVE EMPLOYEE BOOK DIRECTORY (LARGE PORTRAIT CARDS) ===
  return (
    <div className="space-y-6">
      {dataMode === 'fixture' && (
        <BoundaryNotice
          tone="amber"
          title="Sample Preview Active"
          authority="Isolated Preview Boundary"
          message="Live enrollment remains unverified until connected to your authenticated company runtime."
        />
      )}

      {/* Clean Search & Filter Row */}
      <div className="rounded-xl bg-[#0A1210] border border-emerald-500/16 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find an employee by name, role, or department..."
            aria-label="Search company employee book"
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/20 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
          />
        </div>

        <select
          aria-label="Filter by department"
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/20 text-xs text-slate-200 focus:outline-none focus:border-emerald-400"
        >
          <option value="ALL">All Departments (22)</option>
          {DEPARTMENTS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#060C0A] border border-emerald-500/16">
          {[
            { id: 'ALL', label: `All (${EMPLOYEES.length})` },
            { id: 'MINING_PILOT', label: 'Mining Team (8)' },
            { id: 'PENDING_ENROLLMENT', label: 'Awaiting Enrollment' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setStatusFilter(opt.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                statusFilter === opt.id
                  ? 'bg-emerald-500/18 text-emerald-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Large Portrait Cards Grid */}
      {filteredEmployees.length === 0 ? (
        <div className="rounded-xl bg-[#0A1210] border border-emerald-500/16 p-10 text-center text-sm text-slate-400">
          No digital employees match that search.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredEmployees.map((emp) => {
            const portraitUrl = getEmployeePortraitUrl(emp);
            const ringTone = getEmployeeAccentTone(emp);
            return (
              <button
                key={emp.id}
                type="button"
                onClick={() => {
                  setActiveTab('overview');
                  onSelectEmployee(emp.id);
                }}
                className="group text-left rounded-2xl bg-[#0A1210] border border-emerald-500/16 hover:border-[#D4A843]/50 p-5 flex flex-col justify-between gap-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <div className="flex items-start gap-4">
                  <SyntheticAvatar
                    variant={emp.avatarVariant}
                    portraitSrc={portraitUrl}
                    alt={`${emp.name} synthetic light-being portrait`}
                    sizeClass="w-20 h-20"
                    ringTone={ringTone}
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-xs text-[#E5B84B] truncate">{emp.departmentName}</div>
                    <h3 className="text-base font-semibold text-[#F0F9F6] truncate group-hover:text-emerald-200 transition-colors">
                      {emp.name}
                    </h3>
                    <div className="text-xs text-slate-300 truncate">{emp.occupation}</div>
                    <div className="text-[11px] text-slate-500 pt-0.5">
                      Reports to {emp.supervisor}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {emp.jobDescription}
                </p>

                <div className="pt-3 border-t border-emerald-500/12 flex items-center justify-between gap-2 text-xs">
                  <StatusLabel status={emp.employmentStatus} showRawCode={isEngineering} compact />
                  <span className="font-medium text-emerald-300 group-hover:text-emerald-200 whitespace-nowrap">
                    Open Profile →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
