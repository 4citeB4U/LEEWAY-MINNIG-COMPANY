/*
 * LEEWAY HEADER — DO NOT REMOVE
 * REGION: WORKFORCE.UI.APP
 * TAG: WORKFORCE.UI.APP.ROOT
 * 5WH:
 *   WHAT: Root React application connecting the 6 Executive Suites (My Office, My Employees,
 *         My Departments, My Mining, My Treasury, My Technology), 3-level progressive disclosure,
 *         all 16 existing workspaces, and the 13-subpage LeeWay Mining Command Center.
 *   WHY:  Give Leonard Lee — The Creator an understandable executive company experience while
 *         preserving every operational, governance, and engineering capability underneath.
 *   WHO:  Leonard Lee — The Creator / LeeWay Industries (External Engineering Support Contributor — non-authoritative)
 *   WHERE: /src/App.tsx
 *   WHEN: 2026-12-12
 *   HOW:  Stateful SPA routing over CommandShell with clean section-to-page coordination.
 * OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
 * AGENTS: [ASSESS, ALIGN, UI_ROOT]
 * AUTHORITY: Governed by LeeWay Canonical Engineering Laws & Permanent Rules R01-R25.
 * LICENSE: PROPRIETARY
 */

import React, { useState } from 'react';
import { DataMode, DisclosureLevel, ExecutiveSectionId, PageId } from './types/workforce';
import { DEPARTMENTS, EMPLOYEES } from './data/canonicalRegistry';
import { CommandShell, EXECUTIVE_SECTIONS } from './components/layout/CommandShell';
import { ChecklistModal } from './components/ChecklistModal';
import { OverviewPage } from './pages/OverviewPage';
import { EmployeeDirectoryPage } from './pages/EmployeeDirectoryPage';
import { DepartmentsPage } from './pages/DepartmentsPage';
import { TaskBoardPage } from './pages/TaskBoardPage';
import { DailyReportsPage } from './pages/DailyReportsPage';
import { TrainingAcademyPage } from './pages/TrainingAcademyPage';
import { PerformancePage } from './pages/PerformancePage';
import { ApprovalsPage } from './pages/ApprovalsPage';
import { LiveOperationsPage } from './pages/LiveOperationsPage';
import { CommunicationsPage } from './pages/CommunicationsPage';
import { ModelResourcesPage } from './pages/ModelResourcesPage';
import { TreasuryPage } from './pages/TreasuryPage';
import { RecoveryCenterPage } from './pages/RecoveryCenterPage';
import { SecurityPage } from './pages/SecurityPage';
import { VeritasEvidencePage } from './pages/VeritasEvidencePage';
import { ExternalWorkPage } from './pages/ExternalWorkPage';

function sectionForPage(page: PageId, openDepartmentId: string | null): ExecutiveSectionId {
  if (page === 'departments' && openDepartmentId === 'dept-mining') return 'mining';
  if (page === 'overview' || page === 'reports') return 'office';
  if (
    page === 'employees' ||
    page === 'tasks' ||
    page === 'communications' ||
    page === 'training' ||
    page === 'performance'
  ) {
    return 'employees';
  }
  if (page === 'departments') return 'departments';
  if (page === 'treasury' || page === 'external') return 'treasury';
  if (page === 'approvals') return 'office';
  return 'technology';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('overview');
  const [activeSection, setActiveSection] = useState<ExecutiveSectionId>('office');
  const [disclosureLevel, setDisclosureLevel] = useState<DisclosureLevel>('executive');
  const [dataMode, setDataMode] = useState<DataMode>('canonical');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [openDepartmentId, setOpenDepartmentId] = useState<string | null>(null);
  const [checklistOpen, setChecklistOpen] = useState(false);

  const handleSelectSection = (sectionId: ExecutiveSectionId) => {
    setActiveSection(sectionId);
    if (sectionId === 'mining') {
      setSelectedEmployeeId(null);
      setOpenDepartmentId('dept-mining');
      setActivePage('departments');
    } else {
      const cfg = EXECUTIVE_SECTIONS.find((s) => s.id === sectionId);
      const nextPage = cfg?.defaultPage ?? 'overview';
      setActivePage(nextPage);
      if (nextPage !== 'employees') setSelectedEmployeeId(null);
      if (nextPage !== 'departments') setOpenDepartmentId(null);
      if (sectionId === 'departments') setOpenDepartmentId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    if (page !== 'employees') setSelectedEmployeeId(null);
    if (page !== 'departments') setOpenDepartmentId(null);
    setActiveSection(sectionForPage(page, page === 'departments' ? openDepartmentId : null));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectEmployeeFromAnywhere = (employeeId: string) => {
    setSelectedEmployeeId(employeeId);
    setActivePage('employees');
    setActiveSection('employees');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMiningCommandCenter = () => {
    setOpenDepartmentId('dept-mining');
    setActivePage('departments');
    setActiveSection('mining');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDepartment = (deptId: string | null) => {
    setOpenDepartmentId(deptId);
    if (deptId === 'dept-mining') {
      setActiveSection('mining');
    } else {
      setActiveSection('departments');
    }
  };

  const isMiningActive = activePage === 'departments' && openDepartmentId === 'dept-mining';

  let breadcrumbSuffix: string | undefined;
  if (activePage === 'employees' && selectedEmployeeId) {
    breadcrumbSuffix = EMPLOYEES.find((e) => e.id === selectedEmployeeId)?.name;
  } else if (activePage === 'departments' && openDepartmentId && !isMiningActive) {
    breadcrumbSuffix = DEPARTMENTS.find((d) => d.id === openDepartmentId)?.name;
  }

  return (
    <>
      <CommandShell
        activeSection={activeSection}
        activePage={activePage}
        isMiningActive={isMiningActive}
        disclosureLevel={disclosureLevel}
        onSelectSection={handleSelectSection}
        onNavigate={handleNavigate}
        onChangeDisclosure={setDisclosureLevel}
        dataMode={dataMode}
        onToggleDataMode={setDataMode}
        onOpenChecklist={() => setChecklistOpen(true)}
        breadcrumbSuffix={breadcrumbSuffix}
      >
        {activePage === 'overview' && (
          <OverviewPage
            dataMode={dataMode}
            disclosureLevel={disclosureLevel}
            onNavigate={handleNavigate}
            onSelectEmployee={handleSelectEmployeeFromAnywhere}
            onOpenMining={handleOpenMiningCommandCenter}
            onOpenChecklist={() => setChecklistOpen(true)}
          />
        )}

        {activePage === 'employees' && (
          <EmployeeDirectoryPage
            dataMode={dataMode}
            disclosureLevel={disclosureLevel}
            selectedEmployeeId={selectedEmployeeId}
            onSelectEmployee={setSelectedEmployeeId}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'departments' && (
          <DepartmentsPage
            dataMode={dataMode}
            disclosureLevel={disclosureLevel}
            openDepartmentId={openDepartmentId}
            onOpenDepartment={handleOpenDepartment}
            onSelectEmployee={handleSelectEmployeeFromAnywhere}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'tasks' && <TaskBoardPage dataMode={dataMode} />}
        {activePage === 'reports' && <DailyReportsPage dataMode={dataMode} />}

        {activePage === 'training' && (
          <TrainingAcademyPage
            dataMode={dataMode}
            onSelectEmployee={handleSelectEmployeeFromAnywhere}
          />
        )}

        {activePage === 'performance' && <PerformancePage dataMode={dataMode} />}
        {activePage === 'approvals' && <ApprovalsPage dataMode={dataMode} />}
        {activePage === 'operations' && <LiveOperationsPage dataMode={dataMode} />}
        {activePage === 'communications' && <CommunicationsPage dataMode={dataMode} />}
        {activePage === 'models' && <ModelResourcesPage dataMode={dataMode} />}
        {activePage === 'treasury' && <TreasuryPage dataMode={dataMode} />}
        {activePage === 'recovery' && <RecoveryCenterPage dataMode={dataMode} />}
        {activePage === 'security' && <SecurityPage dataMode={dataMode} />}
        {activePage === 'veritas' && <VeritasEvidencePage dataMode={dataMode} />}
        {activePage === 'external' && <ExternalWorkPage dataMode={dataMode} />}
      </CommandShell>

      <ChecklistModal open={checklistOpen} onClose={() => setChecklistOpen(false)} />
    </>
  );
}
