/*
 * LEEWAY HEADER — DO NOT REMOVE
 * REGION: WORKFORCE.UI.LAYOUT
 * TAG: WORKFORCE.UI.LAYOUT.COMMANDSHELL
 * 5WH:
 *   WHAT: Executive 6-section navigation shell (My Office, My Employees, My Departments, My Mining,
 *         My Treasury, My Technology) with contextual workspace tabs and 3-level progressive disclosure.
 *   WHY:  Transform the dense 16-link engineering console into a calm, authoritative Creator Executive
 *         Office while preserving 100% of existing 16 primary workspaces and 13 Mining subpages.
 *   WHO:  Leonard Lee — The Creator / LeeWay Industries (External Engineering Support Contributor — non-authoritative)
 *   WHERE: /src/components/layout/CommandShell.tsx
 *   WHEN: 2026-12-12
 *   HOW:  Responsive sidebar + mobile drawer + 3-zone top bar + contextual sub-workspace bar + disclosure selector.
 * OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
 * AGENTS: [ASSESS, ALIGN, UI_LAYOUT]
 * AUTHORITY: Governed by LeeWay Canonical Engineering Laws & Permanent Rules R01-R25.
 * LICENSE: PROPRIETARY
 */

import React, { useEffect, useState } from 'react';
import {
  Building2,
  ClipboardCheck,
  Cpu,
  Home,
  Landmark,
  Menu,
  Pickaxe,
  Users,
  X,
} from 'lucide-react';
import { DataMode, DisclosureLevel, ExecutiveSectionId, PageId } from '../../types/workforce';
import { DISCLOSURE_LABELS } from '../../utils/businessLanguage';
import { LeeWayLogo, WireframePeaksMotif } from '../ui/Primitives';

export interface ExecutiveSectionConfig {
  id: ExecutiveSectionId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  defaultPage: PageId;
  subPages: { id: PageId; label: string }[];
}

export const EXECUTIVE_SECTIONS: ExecutiveSectionConfig[] = [
  {
    id: 'office',
    label: 'My Office',
    subtitle: 'Executive briefing, company pulse, daily reports, and decisions for the Creator',
    icon: Home,
    defaultPage: 'overview',
    subPages: [
      { id: 'overview', label: 'Executive Office' },
      { id: 'reports', label: 'Daily Reports' },
      { id: 'approvals', label: 'Decisions & Approvals' },
    ],
  },
  {
    id: 'employees',
    label: 'My Employees',
    subtitle: 'Interactive company employee book, active duties, training, and direct communication',
    icon: Users,
    defaultPage: 'employees',
    subPages: [
      { id: 'employees', label: 'Employee Book' },
      { id: 'tasks', label: 'Work Board' },
      { id: 'communications', label: 'Communications' },
      { id: 'training', label: 'Training Academy' },
      { id: 'performance', label: 'Performance' },
    ],
  },
  {
    id: 'departments',
    label: 'My Departments',
    subtitle: 'Visual offices across all 22 LeeWay organizational groups and charters',
    icon: Building2,
    defaultPage: 'departments',
    subPages: [{ id: 'departments', label: 'Department Offices (22)' }],
  },
  {
    id: 'mining',
    label: 'My Mining',
    subtitle: 'Software-defined CPU mining operations, standing authorization, and confirmed proceeds',
    icon: Pickaxe,
    defaultPage: 'departments',
    subPages: [],
  },
  {
    id: 'treasury',
    label: 'My Treasury',
    subtitle: 'Actual revenue received, watch-only Bitcoin treasury, expenses, and Creator-only approvals',
    icon: Landmark,
    defaultPage: 'treasury',
    subPages: [
      { id: 'treasury', label: 'Company Treasury' },
      { id: 'approvals', label: 'Financial Approvals' },
      { id: 'external', label: 'External Client Work' },
    ],
  },
  {
    id: 'technology',
    label: 'My Technology',
    subtitle: 'Elastic CPU Matrix, Unified LeeWay GPU, shared models, security, recovery, and audits',
    icon: Cpu,
    defaultPage: 'operations',
    subPages: [
      { id: 'operations', label: 'CPU Matrix & Services' },
      { id: 'models', label: 'Shared Models & GPU' },
      { id: 'security', label: 'Security & Boundaries' },
      { id: 'recovery', label: 'Continuity & Recovery' },
      { id: 'veritas', label: 'Veritas & Audits' },
    ],
  },
];

export const PAGE_METADATA: Record<PageId, { title: string; subtitle: string }> = {
  overview: {
    title: 'My Executive Office',
    subtitle: 'Welcome back, Leonard Lee — direct executive overview of your company, workforce, and decisions',
  },
  employees: {
    title: 'Company Employee Book',
    subtitle: 'Meet your digital employees, see their responsibilities and progress, and open any personnel file',
  },
  departments: {
    title: 'Company Departments',
    subtitle: 'Visit all 22 LeeWay organizational offices, leadership charters, and operational readiness',
  },
  tasks: {
    title: 'Work Board',
    subtitle: 'Current assignments, ownership, dependencies, and verified completion status',
  },
  reports: {
    title: 'Daily Reports',
    subtitle: 'Agent Lee executive briefings, department summaries, and open items requiring review',
  },
  training: {
    title: 'Training Academy',
    subtitle: 'Digital employee education, qualification stages, and independent verification progress',
  },
  performance: {
    title: 'Workforce Performance',
    subtitle: 'Measured outputs, acceptance quality, and operational bottlenecks across departments',
  },
  approvals: {
    title: 'Creator Approvals',
    subtitle: 'Decisions requiring Leonard Lee — The Creator authorization under Root of Trust',
  },
  operations: {
    title: 'Elastic CPU Matrix & Platform Services',
    subtitle: 'Selective compute orchestration, Unified LeeWay GPU, and live platform service connectivity',
  },
  communications: {
    title: 'Company Communications',
    subtitle: 'Direct channels with Agent Lee, department directors, and company-wide broadcasts',
  },
  models: {
    title: 'Shared Models & LeeWay GPU',
    subtitle: 'Shared sovereign intelligence cores powering the company without per-employee silos',
  },
  treasury: {
    title: 'Company Treasury',
    subtitle: 'Confirmed proceeds received, watch-only Bitcoin treasury monitoring, and Creator financial controls',
  },
  recovery: {
    title: 'Continuity & Recovery Center',
    subtitle: 'Checkpoint durability, service recovery posture, and sovereign restoration readiness',
  },
  security: {
    title: 'Security & Protection',
    subtitle: 'Creator authority boundaries, tool permissions, tenant isolation, and Golden Formula protection',
  },
  veritas: {
    title: 'Independent Veritas & Audits',
    subtitle: 'Structurally independent verification evidence, constitutional compliance, and receipt custody',
  },
  external: {
    title: 'External Client Work',
    subtitle: 'Authorized client assignments, consent boundaries, and portable workstation bridges',
  },
};

interface CommandShellProps {
  activeSection: ExecutiveSectionId;
  activePage: PageId;
  isMiningActive: boolean;
  disclosureLevel: DisclosureLevel;
  onSelectSection: (section: ExecutiveSectionId) => void;
  onNavigate: (page: PageId) => void;
  onChangeDisclosure: (level: DisclosureLevel) => void;
  dataMode: DataMode;
  onToggleDataMode: (mode: DataMode) => void;
  onOpenChecklist: () => void;
  breadcrumbSuffix?: string;
  children: React.ReactNode;
}

export function CommandShell({
  activeSection,
  activePage,
  isMiningActive,
  disclosureLevel,
  onSelectSection,
  onNavigate,
  onChangeDisclosure,
  dataMode,
  onToggleDataMode,
  onOpenChecklist,
  breadcrumbSuffix,
  children,
}: CommandShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [utcTime, setUtcTime] = useState<string>(() =>
    new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setUtcTime(new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC');
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const currentSection =
    EXECUTIVE_SECTIONS.find((s) => s.id === activeSection) ?? EXECUTIVE_SECTIONS[0];
  const meta = isMiningActive
    ? {
        title: 'My Mining Operations',
        subtitle:
          'Software-defined CPU mining department, standing Creator authorization, and confirmed proceeds',
      }
    : PAGE_METADATA[activePage];

  const handleSectionClick = (sectionId: ExecutiveSectionId) => {
    onSelectSection(sectionId);
    setMobileNavOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#070D0B] border-r border-emerald-500/14">
      {/* Brand Lockup */}
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-emerald-500/12">
        <button
          type="button"
          onClick={() => handleSectionClick('office')}
          className="flex items-center gap-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-md"
        >
          <LeeWayLogo size={44} />
          <div className="leading-none">
            <div className="font-display font-bold tracking-[0.14em] text-sm text-[#ECF6F3] whitespace-nowrap">
              LEEWAY
            </div>
            <div className="text-[10px] tracking-[0.22em] text-[#D4A843] mt-1 whitespace-nowrap">
              INDUSTRIES
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-emerald-500/10"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* 6 Primary Executive Sections */}
      <nav
        aria-label="LeeWay Executive Navigation"
        className="flex-1 overflow-y-auto px-3 py-5 space-y-1.5"
      >
        <div className="px-3 pb-2 text-[11px] font-medium text-slate-500">
          Executive Suites
        </div>
        {EXECUTIVE_SECTIONS.map((sec) => {
          const Icon = sec.icon;
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => handleSectionClick(sec.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 ${
                isActive
                  ? 'bg-emerald-500/14 text-[#ECF6F3] border border-emerald-400/35'
                  : 'text-slate-300 border border-transparent hover:bg-emerald-500/[0.06] hover:text-white'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-[#E5B84B]' : 'text-emerald-500/75'
                }`}
              />
              <span className="truncate">{sec.label}</span>
            </button>
          );
        })}

        {/* Quick Reference to Active Section Sub-Rooms */}
        {currentSection.subPages.length > 1 && (
          <div className="pt-5 mt-5 border-t border-emerald-500/12">
            <div className="px-3 pb-2 text-[11px] font-medium text-slate-500">
              Inside {currentSection.label}
            </div>
            <div className="space-y-0.5">
              {currentSection.subPages.map((sub) => {
                const subActive = !isMiningActive && activePage === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      onNavigate(sub.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap truncate ${
                      subActive
                        ? 'text-emerald-300 bg-emerald-500/10'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-emerald-500/[0.04]'
                    }`}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      {/* Bottom Creator Authority & Audit Anchor */}
      <div className="relative border-t border-emerald-500/12 px-4 pt-3.5 pb-4 overflow-hidden">
        <button
          type="button"
          onClick={() => {
            setMobileNavOpen(false);
            onOpenChecklist();
          }}
          className="relative z-10 w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-[#0C1613] border border-[#D4A843]/30 text-xs font-medium text-[#E5B84B] hover:bg-[#13201C] transition-colors whitespace-nowrap"
        >
          <span className="inline-flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 shrink-0" />
            <span>Company Readiness Audit</span>
          </span>
          <span className="font-mono-tabular text-[11px] text-slate-300">63</span>
        </button>
        <div className="relative z-10 mt-2.5 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Leonard Lee</span>
          <span className="text-[#D4A843] font-medium">The Creator</span>
        </div>
        <WireframePeaksMotif className="absolute inset-x-0 bottom-0 w-full h-20 opacity-40" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#050908] text-[#E6F1EE] leeway-circuit-bg">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Slide-Over Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean 3-Zone Top Bar */}
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 flex items-center justify-between gap-6 bg-[#060C0A]/95 backdrop-blur-md border-b border-emerald-500/14">
          {/* Zone 1: Menu trigger + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-300 hover:text-white hover:bg-emerald-500/10"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap shrink-0">
                {currentSection.label}
              </span>
              <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-display font-semibold text-[#ECF6F3] truncate">
                {meta.title}
              </span>
              {breadcrumbSuffix && (
                <>
                  <span className="text-slate-600" aria-hidden="true">
                    /
                  </span>
                  <span className="text-[#E5B84B] truncate">{breadcrumbSuffix}</span>
                </>
              )}
            </div>
          </div>

          {/* Zone 2: Quiet Creator Authority & Time */}
          <div className="hidden md:flex items-center gap-3 text-xs text-slate-400 whitespace-nowrap shrink-0">
            <span className="text-[#E5B84B] font-medium">Leonard Lee — The Creator</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="font-mono-tabular text-slate-400">{utcTime}</span>
          </div>

          {/* Zone 3: Single Primary Action (Data Boundary Switch) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() =>
                onToggleDataMode(dataMode === 'canonical' ? 'fixture' : 'canonical')
              }
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                dataMode === 'canonical'
                  ? 'bg-[#0C1613] border-emerald-500/30 text-emerald-300 hover:bg-[#12221D]'
                  : 'bg-[#211808] border-amber-500/45 text-amber-300 hover:bg-[#2A1E0A]'
              }`}
            >
              {dataMode === 'canonical' ? 'Live Company Record' : 'Preview Sample Data'}
            </button>
          </div>
        </header>

        {/* Explicit Isolated Fixture Warning Banner (only when user switches to sample preview) */}
        {dataMode === 'fixture' && (
          <div className="px-4 sm:px-6 py-2.5 bg-[#1D1508] border-b border-amber-500/35 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Sample Preview Mode (Non-Production):</strong> Showing isolated sample data for layout review only. Switch back for live verified company records.
            </span>
            <button
              type="button"
              onClick={() => onToggleDataMode('canonical')}
              className="underline font-medium text-amber-300 hover:text-amber-100 whitespace-nowrap"
            >
              Return to Live Company Record
            </button>
          </div>
        )}

        {/* Workspace Viewport Body */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* Calm Header Row + Secondary Room Tabs + 3-Level Disclosure Switcher */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-emerald-500/12">
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[#F0F9F6] text-balance">
                {meta.title}
              </h1>
              <p className="text-sm text-slate-400 mt-1.5 max-w-3xl leading-relaxed">
                {meta.subtitle}
              </p>
            </div>

            {/* 3-Level Progressive Disclosure Control (In Workspace Toolbar, not Top Bar) */}
            <div className="flex flex-col items-start lg:items-end gap-1.5 shrink-0">
              <div
                role="group"
                aria-label="Detail level"
                className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0A1210] border border-emerald-500/16"
              >
                {(['executive', 'department', 'engineering'] as DisclosureLevel[]).map((lvl) => {
                  const active = disclosureLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onChangeDisclosure(lvl)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-emerald-500/18 text-[#ECF6F3] border border-emerald-400/35'
                          : 'text-slate-400 border border-transparent hover:text-slate-200'
                      }`}
                    >
                      {DISCLOSURE_LABELS[lvl].shortLabel}
                    </button>
                  );
                })}
              </div>
              <span className="text-[11px] text-slate-500">
                {DISCLOSURE_LABELS[disclosureLevel].description}
              </span>
            </div>
          </div>

          {/* Contextual Sub-Workspace Tabs when a Section Contains Multiple Rooms */}
          {currentSection.subPages.length > 1 && !isMiningActive && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {currentSection.subPages.map((sub) => {
                const active = activePage === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => onNavigate(sub.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#101C18] text-[#E5B84B] border border-[#D4A843]/35'
                        : 'text-slate-400 border border-transparent hover:text-slate-200 hover:bg-[#0A1210]'
                    }`}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}
