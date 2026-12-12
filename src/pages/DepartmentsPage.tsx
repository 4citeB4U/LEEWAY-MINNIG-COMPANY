/*
 * LEEWAY HEADER — DO NOT REMOVE
 * REGION: WORKFORCE.UI.PAGES
 * TAG: WORKFORCE.UI.PAGES.DEPARTMENTS
 * 5WH:
 *   WHAT: Visual Department Offices across all 22 LeeWay organizational groupings, with illustrated
 *         entrances, director leadership cards, team rosters, plain-language readiness, and expandable
 *         13-section operational records plus Master Tablet app reconciliation.
 *   WHY:  Let Leonard Lee — The Creator walk into any department office visually and understand its
 *         purpose, people, work, and open needs without misrepresenting planned offices as live.
 *   WHO:  Leonard Lee — The Creator / LeeWay Industries (External Engineering Support Contributor — non-authoritative)
 *   WHERE: /src/pages/DepartmentsPage.tsx
 *   WHEN: 2026-12-12
 *   HOW:  Binds local architectural imagery, synthetic light-being director portraits, and MiningCommandCenter.
 * OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
 * AGENTS: [ASSESS, ALIGN, DEPARTMENT_OFFICES]
 * AUTHORITY: Governed by LeeWay Canonical Engineering Laws & Permanent Rules R01-R25.
 * LICENSE: PROPRIETARY
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Pickaxe,
  Scale,
  Search,
} from 'lucide-react';
import { DataMode, DepartmentRecord, DisclosureLevel, PageId } from '../types/workforce';
import {
  DEPARTMENTS,
  EMPLOYEES,
  INITIAL_ASSIGNMENTS,
  MASTER_TABLET_APP_INVENTORY,
  VERITAS_EVIDENCE_RECORDS,
} from '../data/canonicalRegistry';
import {
  getDepartmentVisual,
  getEmployeeAccentTone,
  getEmployeePortraitUrl,
} from '../utils/businessLanguage';
import {
  BoundaryNotice,
  SectionPanel,
  StatusLabel,
  SyntheticAvatar,
} from '../components/ui/Primitives';
import { MiningCommandCenter } from './MiningCommandCenter';

interface DepartmentsPageProps {
  dataMode: DataMode;
  disclosureLevel: DisclosureLevel;
  openDepartmentId: string | null;
  onOpenDepartment: (deptId: string | null) => void;
  onSelectEmployee: (employeeId: string) => void;
  onNavigate: (page: PageId) => void;
}

export function DepartmentsPage({
  dataMode,
  disclosureLevel,
  openDepartmentId,
  onOpenDepartment,
  onSelectEmployee,
  onNavigate,
}: DepartmentsPageProps) {
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [showTechnicalSections, setShowTechnicalSections] = useState(disclosureLevel !== 'executive');

  const isEngineering = disclosureLevel === 'engineering';

  const openedDepartment = useMemo<DepartmentRecord | null>(
    () => (openDepartmentId ? DEPARTMENTS.find((d) => d.id === openDepartmentId) ?? null : null),
    [openDepartmentId]
  );

  // If Mining department is opened, launch the LeeWay Mining Command Center (business-first + 13 subpages)
  if (openedDepartment?.isMiningCommand) {
    return (
      <MiningCommandCenter
        dataMode={dataMode}
        disclosureLevel={disclosureLevel}
        onBackToDepartments={() => onOpenDepartment(null)}
        onSelectEmployee={onSelectEmployee}
      />
    );
  }

  // === VISUAL DEPARTMENT OFFICE ENTRANCE (ANY OF THE OTHER 21 DEPARTMENTS) ===
  if (openedDepartment) {
    const deptEmployees = EMPLOYEES.filter((e) => e.departmentId === openedDepartment.id);
    const deptTasks = INITIAL_ASSIGNMENTS.filter((a) => a.departmentId === openedDepartment.id);
    const visual = getDepartmentVisual(openedDepartment);
    const directorEmp = EMPLOYEES.find(
      (e) => e.canonicalId === openedDepartment.directorCanonicalId
    );

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onOpenDepartment(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0A1210] border border-emerald-500/20 text-xs font-medium text-emerald-300 hover:bg-[#101D19]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to All 22 Departments
          </button>
          <StatusLabel status={openedDepartment.qualificationStage} showRawCode={isEngineering} />
        </div>

        {openedDepartment.isIndependentVeritas && (
          <BoundaryNotice
            tone="gold"
            title="Independent Verification Authority"
            authority="Independent Veritas Separation Rule"
            message="Independent Verification and Evidence operates outside company management so no department or executive intelligence can approve its own work."
          />
        )}

        {/* Illustrated Department Office Entrance Banner */}
        <section className="overflow-hidden rounded-2xl bg-[#0A1210] border border-emerald-500/18">
          {visual.imageUrl && (
            <div className="relative h-48 sm:h-56 w-full overflow-hidden bg-[#060C0A]">
              <img
                src={visual.imageUrl}
                alt={visual.caption}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A1210] via-[#0A1210]/45 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-[#E5B84B]">
                    Office #{String(openedDepartment.index).padStart(2, '0')} · {openedDepartment.grouping}
                  </div>
                  <h2 className="text-2xl font-semibold text-[#F0F9F6] mt-0.5">
                    {openedDepartment.name}
                  </h2>
                </div>
                <span className="text-xs text-slate-300">{visual.caption}</span>
              </div>
            </div>
          )}

          <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-3">
              {!visual.imageUrl && (
                <div>
                  <div className="text-xs font-medium text-[#E5B84B]">
                    Office #{String(openedDepartment.index).padStart(2, '0')} · {openedDepartment.grouping}
                  </div>
                  <h2 className="text-2xl font-semibold text-[#F0F9F6] mt-1">
                    {openedDepartment.name}
                  </h2>
                </div>
              )}
              <div className="text-xs font-semibold text-emerald-300">Department Purpose</div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {openedDepartment.missionSummary}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
                <span>
                  Planned roles: <strong className="text-[#E5B84B] font-mono-tabular">{openedDepartment.proposedRoles}</strong> (not assumed active)
                </span>
                <span>
                  Continuity tier: <strong className="text-slate-200">{openedDepartment.recoveryPriority}</strong>
                </span>
              </div>
            </div>

            <div className="lg:col-span-4 p-4 rounded-xl bg-[#070E0C] border border-emerald-500/14 flex items-center gap-3.5">
              <SyntheticAvatar
                variant={directorEmp?.avatarVariant ?? 'employee'}
                portraitSrc={
                  directorEmp
                    ? getEmployeePortraitUrl(directorEmp)
                    : getEmployeePortraitUrl({
                        canonicalId: openedDepartment.directorCanonicalId,
                        departmentId: openedDepartment.id,
                        avatarVariant: 'employee',
                      })
                }
                alt={`${openedDepartment.directorName} synthetic light-being portrait`}
                sizeClass="w-16 h-16"
                ringTone={
                  directorEmp
                    ? getEmployeeAccentTone(directorEmp)
                    : openedDepartment.id === 'dept-finance'
                    ? 'gold'
                    : 'emerald'
                }
              />
              <div className="min-w-0 space-y-1">
                <div className="text-[11px] text-slate-400">Department Director</div>
                <div className="text-sm font-semibold text-[#ECF6F3] truncate">
                  {openedDepartment.directorName}
                </div>
                <StatusLabel status={openedDepartment.qualificationStage} showRawCode={isEngineering} compact />
              </div>
            </div>
          </div>
        </section>

        {/* Plain Business Department Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
          <SectionPanel title="Department Team" subtitle="Click any portrait to open their Employee Book profile">
            {deptEmployees.length === 0 ? (
              <p className="text-slate-400 leading-relaxed">
                {openedDepartment.proposedRoles} planned roles are defined for this office; zero employees are enrolled live yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {deptEmployees.map((emp) => (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => onSelectEmployee(emp.id)}
                    className="w-full text-left p-2.5 rounded-lg bg-[#08100E] border border-emerald-500/14 hover:border-[#D4A843]/45 flex items-center gap-3 transition-colors"
                  >
                    <SyntheticAvatar
                      variant={emp.avatarVariant}
                      portraitSrc={getEmployeePortraitUrl(emp)}
                      alt={emp.name}
                      sizeClass="w-10 h-10"
                      ringTone={getEmployeeAccentTone(emp)}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-slate-100 font-medium truncate">{emp.name}</div>
                      <StatusLabel status={emp.employmentStatus} compact />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </SectionPanel>

          <SectionPanel title="Current & Completed Work" subtitle="Active office deliverables">
            {deptTasks.length === 0 ? (
              <p className="text-slate-400 leading-relaxed">
                No live deliverables executed yet. Work will appear here once the live runtime connection and staff enrollment are authorized.
              </p>
            ) : (
              <div className="space-y-2">
                {deptTasks.map((t) => (
                  <div key={t.id} className="p-3 rounded-lg bg-[#08100E] border border-emerald-500/14">
                    <div className="text-slate-200 font-medium">{t.title}</div>
                    <div className="mt-1">
                      <StatusLabel status={t.verificationStatus} compact />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionPanel>

          <SectionPanel title="Contribution & Financial Impact" subtitle="Value and authority boundaries" accent="gold">
            <p className="text-slate-200 leading-relaxed">{openedDepartment.financialImpactSummary}</p>
            <div className="mt-3 pt-3 border-t border-emerald-500/10 text-slate-400">
              <strong className="text-slate-200">Security rule:</strong> {openedDepartment.securityBoundary}
            </div>
          </SectionPanel>
        </div>

        {/* Expandable 13-Section Operational & Technical Governance Details */}
        <div className="rounded-2xl bg-[#0A1210] border border-emerald-500/16 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowTechnicalSections((v) => !v)}
            className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#0D1613] transition-colors"
          >
            <div>
              <div className="text-sm font-semibold text-[#ECF6F3]">
                Authorized Tools, Dependencies &amp; Governance Records
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Professional tools, linked Master Tablet apps, reports, continuity posture, and Veritas custody
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 shrink-0">
              {showTechnicalSections ? 'Hide Details' : 'Expand Details'}
              {showTechnicalSections ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </span>
          </button>

          {showTechnicalSections && (
            <div className="p-5 border-t border-emerald-500/12 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 text-xs">
              <div className="space-y-2">
                <div className="font-semibold text-emerald-300">Authorized Professional Tools</div>
                <ul className="space-y-1.5 text-slate-300">
                  {openedDepartment.professionalTools.map((tool) => (
                    <li key={tool} className="flex items-center justify-between gap-2 py-1 border-b border-emerald-500/10 last:border-0">
                      <span>{tool}</span>
                      <StatusLabel status="NOT_CONNECTED" showRawCode={isEngineering} compact />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <div className="font-semibold text-emerald-300">Dependencies &amp; Linked Apps</div>
                <p className="text-slate-400">Depends on: {openedDepartment.dependencies.join(' · ')}</p>
                <p className="text-slate-300">Linked workspaces: {openedDepartment.linkedApps.join(' · ')}</p>
              </div>

              <div className="space-y-2">
                <div className="font-semibold text-[#E5B84B]">Reports &amp; Independent Verification</div>
                <p className="text-slate-400 leading-relaxed">
                  Daily department summaries consolidate in Daily Reports; independent verification records ({VERITAS_EVIDENCE_RECORDS.length} tracked) are maintained separately in Veritas &amp; Audits.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('reports')}
                    className="text-emerald-300 hover:text-emerald-200 font-medium"
                  >
                    Open Daily Reports →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('veritas')}
                    className="text-[#E5B84B] hover:text-[#F5D98E] font-medium"
                  >
                    Inspect Veritas →
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // === ALL 22 VISUAL DEPARTMENT OFFICES ===
  const filtered = DEPARTMENTS.filter((d) => {
    if (groupFilter !== 'ALL' && d.grouping !== groupFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        d.name.toLowerCase().includes(q) ||
        d.directorName.toLowerCase().includes(q) ||
        d.missionSummary.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const featuredDepts = DEPARTMENTS.filter((d) =>
    ['dept-executive', 'dept-mining', 'dept-finance'].includes(d.id)
  );

  return (
    <div className="space-y-8">
      {/* Featured Illustrated Flagship Offices */}
      <section aria-label="Flagship Department Offices">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-[#ECF6F3]">Flagship Company Offices</h2>
          <span className="text-xs text-slate-400">
            Step directly inside Executive Administration, Mining Operations, or Finance &amp; Treasury
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {featuredDepts.map((dept) => {
            const visual = getDepartmentVisual(dept);
            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => onOpenDepartment(dept.id)}
                className="group text-left overflow-hidden rounded-2xl bg-[#0A1210] border border-emerald-500/18 hover:border-[#D4A843]/50 transition-colors flex flex-col"
              >
                <div className="relative h-36 w-full overflow-hidden bg-[#060C0A]">
                  {visual.imageUrl && (
                    <img
                      src={visual.imageUrl}
                      alt={visual.caption}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A1210] via-[#0A1210]/35 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs">
                    <span className="text-[#E5B84B] font-medium">{visual.themeLabel}</span>
                    <span className="text-slate-300 font-mono-tabular">
                      {dept.proposedRoles} planned roles
                    </span>
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#F0F9F6] group-hover:text-emerald-200 transition-colors">
                      {dept.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {dept.missionSummary}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-emerald-500/10 flex items-center justify-between text-xs">
                    <span className="text-slate-300 truncate">Director: {dept.directorName}</span>
                    <span className="text-emerald-300 font-medium whitespace-nowrap">
                      Enter Office →
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Search & Group Filter Bar */}
      <div className="rounded-xl bg-[#0A1210] border border-emerald-500/16 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search all 22 LeeWay departments, directors, or purposes..."
            aria-label="Search departments"
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/20 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {['ALL', 'Executive', 'Pilot', 'Operational', 'Shared Services', 'Independent Authority'].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroupFilter(g)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                groupFilter === g
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                  : 'text-slate-400 border border-transparent hover:text-slate-200'
              }`}
            >
              {g === 'ALL' ? 'All (22)' : g}
            </button>
          ))}
        </div>
      </div>

      {/* All 22 Department Offices Grid */}
      <SectionPanel
        title={`All Company Departments (${filtered.length} of 22)`}
        subtitle="Planned company structure — disconnected offices are clearly marked as planned rather than live"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((dept) => (
            <button
              key={dept.id}
              type="button"
              onClick={() => onOpenDepartment(dept.id)}
              className={`group text-left p-5 rounded-xl bg-[#070E0C] border transition-colors flex flex-col justify-between gap-3 ${
                dept.isIndependentVeritas
                  ? 'border-[#D4A843]/40 hover:border-[#D4A843]/70'
                  : 'border-emerald-500/14 hover:border-emerald-400/45'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span>{dept.grouping}</span>
                  <span className="font-mono-tabular text-[#E5B84B]">
                    {dept.proposedRoles} roles planned
                  </span>
                </div>
                <div className="text-base font-semibold text-[#ECF6F3] flex items-center gap-2 group-hover:text-emerald-200 transition-colors">
                  {dept.isMiningCommand && <Pickaxe className="w-4 h-4 text-emerald-400 shrink-0" />}
                  {dept.isIndependentVeritas && <Scale className="w-4 h-4 text-[#E5B84B] shrink-0" />}
                  <span className="truncate">{dept.name}</span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {dept.missionSummary}
                </p>
              </div>

              <div className="pt-3 border-t border-emerald-500/10 flex items-center justify-between gap-2 text-xs">
                <StatusLabel status={dept.qualificationStage} showRawCode={isEngineering} compact />
                <span className="text-emerald-300 font-medium whitespace-nowrap">
                  {dept.isMiningCommand ? 'Open Mining →' : 'Visit Office →'}
                </span>
              </div>
            </button>
          ))}
        </div>
      </SectionPanel>

      {/* Master Tablet App Inventory Reconciliation (Visible in Department & Engineering Views) */}
      {disclosureLevel !== 'executive' && (
        <SectionPanel
          title={`Master Tablet Application Reconciliation (${MASTER_TABLET_APP_INVENTORY.length} Apps)`}
          subtitle="Cross-referenced against 4citeB4U/LeeWay-Agent-Virtual-Tablet"
          accent="gold"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-emerald-500/15 text-slate-400">
                  <th className="py-2.5 pr-4">Master Tablet Application</th>
                  <th className="py-2.5 pr-4">Repository Path</th>
                  <th className="py-2.5 pr-4">Mapped Department</th>
                  <th className="py-2.5">Reconciliation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {MASTER_TABLET_APP_INVENTORY.map((app) => (
                  <tr key={app.id}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-100 whitespace-nowrap">{app.name}</td>
                    <td className="py-2.5 pr-4 font-mono-tabular text-emerald-300">{app.repoPath}</td>
                    <td className="py-2.5 pr-4 text-slate-300">{app.mappedDepartment}</td>
                    <td className="py-2.5">
                      <StatusLabel status="SOURCE_AUDIT_ONLY" customLabel={app.reconciliationStatus} compact />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionPanel>
      )}
    </div>
  );
}
