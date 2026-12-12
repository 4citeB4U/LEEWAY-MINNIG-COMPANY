/*
 * LEEWAY HEADER — DO NOT REMOVE
 * REGION: WORKFORCE.UI.UTILS
 * TAG: WORKFORCE.UI.UTILS.BUSINESSLANGUAGE
 * 5WH:
 *   WHAT: Plain-business executive status translation, persistent synthetic light-being portrait
 *         mapping, department office visual resolution, and 3-level progressive disclosure helpers.
 *   WHY:  Present honest, plain-English executive clarity for Leonard Lee — The Creator without
 *         weakening authoritative engineering status codes or turning unknown states into false positives.
 *   WHO:  Leonard Lee — The Creator / LeeWay Industries (External Engineering Support Contributor — non-authoritative)
 *   WHERE: /src/utils/businessLanguage.ts
 *   WHEN: 2026-12-12
 *   HOW:  Deterministic lookup tables mapping technical state codes and canonical employee/department IDs.
 * OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
 * AGENTS: [ASSESS, ALIGN, UI_EXECUTIVE]
 * AUTHORITY: Governed by LeeWay Canonical Engineering Laws & Permanent Rules R01-R25.
 * LICENSE: PROPRIETARY
 */

import type { DepartmentRecord, DisclosureLevel, EmployeeRecord } from '../types/workforce';
import { VISUAL_ASSETS } from '../data/canonicalRegistry';

const PLAIN_STATUS_MAP: Record<string, string> = {
  NOT_CONNECTED: 'Connection unavailable',
  PENDING_ENROLLMENT: 'Awaiting enrollment',
  NOT_ENROLLED: 'Not yet enrolled',
  NOT_QUALIFIED: 'Training and qualification required',
  UNVERIFIED: 'Not yet verified',
  UNAVAILABLE: 'Information unavailable',
  RESOURCE_LEASE_UNAVAILABLE: 'Waiting for available computing resources',
  SUSPENDED_SAFE_WAITING: 'Waiting for available computing resources',
  SAFE_WAITING_NO_ELIGIBLE_CAPACITY: 'Waiting for available computing resources',
  PENDING_VERITAS: 'Awaiting independent verification',
  PENDING_INDEPENDENT_REVIEW: 'Awaiting independent verification',
  PENDING_CREATOR: 'Awaiting Creator decision',
  PENDING: 'Pending review',
  PROPOSED_CONFIG: 'Planned company role',
  HISTORICAL_EVIDENCE: 'Historical record',
  NOT_STARTED: 'Not started yet',
  NOT_RUN: 'Not yet reviewed',
  IN_PROGRESS: 'Work underway',
  IN_TRAINING: 'In training',
  DONE: 'Completed',
  APPROVED: 'Approved by Creator',
  ACCEPTED: 'Verified and accepted',
  QUALIFIED: 'Qualified for duty',
  QUALIFIED_PILOT: 'Qualified for pilot duty',
  AUTHORIZED_EXECUTION: 'Operating under authorization',
  ACTIVE: 'Operating now',
  LIVE_OBSERVED: 'Observed live',
  CURRENT_MEASURED: 'Measured directly',
  ACTUAL_RESULT: 'Measured directly',
  INDEPENDENT_ACCEPTANCE: 'Independently verified',
  SOURCE_AUDIT_ONLY: 'Confirmed in company source',
  CONTRIBUTOR_OBSERVATION: 'Recorded observation',
  LOCAL_DRAFT_ONLY: 'Saved as local draft',
  SUBMISSION_BLOCKED: 'Held locally — connection unavailable',
  BLOCKED: 'Action paused — requirements unmet',
  BLOCKED_UNAUTHENTICATED: 'Requires Creator sign-in',
  REJECTED: 'Declined',
  REJECTED_BY_SOURCE_AUDIT: 'Rejected in audit',
  REVOKED: 'Authority revoked',
  SUSPENDED: 'Paused by Creator',
  STOPPED: 'Stopped by Creator',
  INACTIVE: 'Not running',
};

export function toBusinessStatus(code: string | null | undefined): string {
  if (!code) return 'Information unavailable';
  const normalized = code.trim();
  if (PLAIN_STATUS_MAP[normalized]) {
    return PLAIN_STATUS_MAP[normalized];
  }
  return normalized
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/^\w/, (c) => c.toUpperCase());
}

export const DISCLOSURE_LABELS: Record<
  DisclosureLevel,
  { label: string; shortLabel: string; description: string }
> = {
  executive: {
    label: 'Creator Business View',
    shortLabel: 'Business View',
    description: 'Clear executive overview in plain business language.',
  },
  department: {
    label: 'Department Management View',
    shortLabel: 'Department View',
    description: 'Assignments, schedules, staffing progress, and team coordination.',
  },
  engineering: {
    label: 'Engineering & Constitutional View',
    shortLabel: 'Engineering View',
    description: 'Authoritative status codes, telemetry, verification receipts, and constitutional audits.',
  },
};

/**
 * Deterministically resolves a distinct, persistent synthetic light-being portrait
 * bound to each canonical digital employee identity (strictly distinct from LLM compute androids).
 */
export function getEmployeePortraitUrl(emp: Pick<EmployeeRecord, 'canonicalId' | 'departmentId' | 'avatarVariant'>): string {
  if (emp.canonicalId === 'agent-lee-executive' || emp.avatarVariant === 'executive') {
    return VISUAL_ASSETS.portraitAgentLee;
  }
  if (
    emp.canonicalId === 'agent-cfo-treasury' ||
    emp.canonicalId === 'agent-wallet-ledger' ||
    emp.departmentId === 'dept-finance'
  ) {
    return VISUAL_ASSETS.portraitTreasuryCfo;
  }
  if (
    emp.canonicalId === 'agent-director-mining' ||
    emp.canonicalId === 'agent-worker-scheduler' ||
    emp.canonicalId === 'agent-pool-monitor'
  ) {
    return VISUAL_ASSETS.portraitMiningDirector;
  }
  if (
    emp.canonicalId === 'agent-compliance-veritas' ||
    emp.canonicalId === 'agent-diagnostics-recovery' ||
    emp.departmentId === 'dept-engineering' ||
    emp.departmentId === 'dept-security' ||
    emp.departmentId === 'dept-veritas' ||
    emp.departmentId === 'dept-compute'
  ) {
    return VISUAL_ASSETS.portraitEngineeringLead;
  }
  return VISUAL_ASSETS.portraitSpecialist;
}

export function getEmployeeAccentTone(
  emp: Pick<EmployeeRecord, 'canonicalId' | 'departmentId' | 'avatarVariant'>
): 'gold' | 'emerald' | 'teal' {
  if (
    emp.canonicalId === 'agent-lee-executive' ||
    emp.avatarVariant === 'executive' ||
    emp.departmentId === 'dept-finance' ||
    emp.canonicalId === 'agent-cfo-treasury'
  ) {
    return 'gold';
  }
  if (emp.departmentId === 'dept-comms' || emp.canonicalId === 'agent-receipts-comms') {
    return 'teal';
  }
  return 'emerald';
}

export function getDepartmentVisual(dept: Pick<DepartmentRecord, 'id' | 'grouping' | 'isMiningCommand'>): {
  imageUrl?: string;
  caption: string;
  themeLabel: string;
} {
  if (dept.isMiningCommand || dept.id === 'dept-mining' || dept.id === 'dept-compute') {
    return {
      imageUrl: VISUAL_ASSETS.miningCpuMatrix,
      caption: 'Software-defined CPU Matrix & Unified LeeWay GPU computation chamber',
      themeLabel: 'Software-Defined Compute',
    };
  }
  if (dept.id === 'dept-finance') {
    return {
      imageUrl: VISUAL_ASSETS.treasuryVault,
      caption: 'Sovereign company treasury and watch-only financial governance chamber',
      themeLabel: 'Treasury Governance',
    };
  }
  if (dept.id === 'dept-executive' || dept.grouping === 'Executive') {
    return {
      imageUrl: VISUAL_ASSETS.executiveOfficeHero,
      caption: 'Executive leadership headquarters and company command room',
      themeLabel: 'Executive Suite',
    };
  }
  return {
    caption: `${dept.grouping} workspace inside LeeWay Industries`,
    themeLabel: dept.grouping,
  };
}
