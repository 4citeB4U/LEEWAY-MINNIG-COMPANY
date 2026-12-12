/*
 * LEEWAY HEADER — DO NOT REMOVE
 * REGION: WORKFORCE.UI.COMPONENTS
 * TAG: WORKFORCE.UI.COMPONENTS.PRIMITIVES
 * 5WH:
 *   WHAT: Core visual primitives for LeeWay Executive Office, Employee Book, Department Offices,
 *         plain-business StatusLabel, persistent SyntheticAvatar, MetricTile, and SectionPanel.
 *   WHY:  Maintain consistent dark-charcoal/emerald/gold visual discipline, WCAG contrast,
 *         zero-broken-image fallbacks, and honest plain-language status presentation.
 *   WHO:  Leonard Lee — The Creator / LeeWay Industries (External Engineering Support Contributor — non-authoritative)
 *   WHERE: /src/components/ui/Primitives.tsx
 *   WHEN: 2026-12-12
 *   HOW:  Reusable functional React + Tailwind components backed by canonicalRegistry and businessLanguage.
 * OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
 * AGENTS: [ASSESS, ALIGN, UI_SYSTEM]
 * AUTHORITY: Governed by LeeWay Canonical Engineering Laws & Permanent Rules R01-R25.
 * LICENSE: PROPRIETARY
 */

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Unplug,
} from 'lucide-react';
import { DataClassification, ProvenanceMetadata } from '../../types/workforce';
import { VISUAL_ASSETS } from '../../data/canonicalRegistry';
import { toBusinessStatus } from '../../utils/businessLanguage';

export function LeeWayLogo({
  size = 44,
  sizeClass,
}: {
  size?: number;
  sizeClass?: string;
}) {
  const dimensionClass =
    sizeClass ??
    (size >= 56
      ? 'w-14 h-14'
      : size >= 44
      ? 'w-11 h-11'
      : size >= 36
      ? 'w-9 h-9'
      : 'w-8 h-8');

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-[#040B12] ring-1 ring-[#D4A843]/50 shadow-[0_0_18px_rgba(56,189,248,0.28)] ${dimensionClass}`}
    >
      <img
        src={VISUAL_ASSETS.officialLogo}
        alt="LeeWay Industries Official Emblem"
        className="w-full h-full object-cover scale-[1.03]"
      />
    </div>
  );
}

export function WireframePeaksMotif({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <defs>
        <linearGradient id="lwPeakStroke" x1="0" y1="0" x2="260" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.1" />
          <stop offset="50%" stopColor="#34D399" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#14B8A6" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="lwPeakFill" x1="130" y1="14" x2="130" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#050908" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M0 84L44 58L82 70L132 18L174 52L210 38L260 82V96H0V84Z"
        fill="url(#lwPeakFill)"
      />
      <path
        d="M0 84L44 58L82 70L132 18L174 52L210 38L260 82"
        stroke="url(#lwPeakStroke)"
        strokeWidth="1.2"
      />
      <path
        d="M44 58L66 96M82 70L132 18L128 96M132 18L174 52L168 96M174 52L210 38L204 96M18 96L82 70L174 52L242 96"
        stroke="#10B981"
        strokeOpacity="0.22"
        strokeWidth="0.8"
      />
      <line x1="0" y1="88" x2="260" y2="88" stroke="#10B981" strokeOpacity="0.18" strokeWidth="0.7" />
      <circle cx="132" cy="18" r="2.2" fill="#34D399" fillOpacity="0.8" />
      <circle cx="210" cy="38" r="1.8" fill="#D4A843" fillOpacity="0.75" />
      <circle cx="44" cy="58" r="1.6" fill="#34D399" fillOpacity="0.6" />
    </svg>
  );
}

const STATUS_META: Record<
  string,
  { text: string; colorClass: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  INDEPENDENT_ACCEPTANCE: { text: 'Verified by Veritas', colorClass: 'text-emerald-400', Icon: ShieldCheck },
  AUTHORIZED_EXECUTION: { text: 'Authorized', colorClass: 'text-emerald-400', Icon: CheckCircle2 },
  ACTUAL_RESULT: { text: 'Measured', colorClass: 'text-emerald-400', Icon: CheckCircle2 },
  LIVE_OBSERVED: { text: 'Live Observed', colorClass: 'text-emerald-400', Icon: CheckCircle2 },
  CURRENT_MEASURED: { text: 'Observed', colorClass: 'text-teal-300', Icon: CheckCircle2 },
  DONE: { text: 'Done', colorClass: 'text-emerald-400', Icon: CheckCircle2 },
  APPROVED: { text: 'Approved', colorClass: 'text-emerald-400', Icon: CheckCircle2 },
  ACCEPTED: { text: 'Accepted', colorClass: 'text-emerald-400', Icon: ShieldCheck },
  QUALIFIED: { text: 'Qualified', colorClass: 'text-emerald-400', Icon: ShieldCheck },
  PROPOSED_CONFIG: { text: 'Proposed Config', colorClass: 'text-slate-300', Icon: Clock },
  HISTORICAL_EVIDENCE: { text: 'Historical Evidence', colorClass: 'text-sky-300', Icon: Clock },
  PENDING: { text: 'Pending', colorClass: 'text-amber-400', Icon: Clock },
  PENDING_ENROLLMENT: { text: 'Pending Enrollment', colorClass: 'text-amber-400', Icon: Clock },
  PENDING_VERITAS: { text: 'Pending Veritas', colorClass: 'text-amber-400', Icon: Clock },
  PENDING_CREATOR: { text: 'Creator Approval Required', colorClass: 'text-[#E5B84B]', Icon: Lock },
  PENDING_INDEPENDENT_REVIEW: { text: 'Pending Veritas Review', colorClass: 'text-amber-400', Icon: Clock },
  IN_PROGRESS: { text: 'In Progress', colorClass: 'text-amber-300', Icon: Clock },
  IN_TRAINING: { text: 'In Training', colorClass: 'text-amber-300', Icon: Clock },
  UNVERIFIED: { text: 'Unverified', colorClass: 'text-amber-400', Icon: AlertTriangle },
  UNAVAILABLE: { text: 'Unavailable', colorClass: 'text-amber-400', Icon: Unplug },
  NOT_CONNECTED: { text: 'Not Connected', colorClass: 'text-amber-400', Icon: Unplug },
  NOT_QUALIFIED: { text: 'Not Qualified', colorClass: 'text-amber-400', Icon: AlertTriangle },
  NOT_ENROLLED: { text: 'Not Enrolled', colorClass: 'text-slate-400', Icon: Clock },
  NOT_STARTED: { text: 'Not Started', colorClass: 'text-slate-400', Icon: Clock },
  NOT_RUN: { text: 'Not Run', colorClass: 'text-amber-400', Icon: Clock },
  SOURCE_AUDIT_ONLY: { text: 'Source Audit Only', colorClass: 'text-sky-300', Icon: ShieldCheck },
  CONTRIBUTOR_OBSERVATION: { text: 'Contributor Observation', colorClass: 'text-sky-300', Icon: Clock },
  LOCAL_DRAFT_ONLY: { text: 'Local Draft Only', colorClass: 'text-amber-300', Icon: Clock },
  SUBMISSION_BLOCKED: { text: 'Submission Blocked', colorClass: 'text-red-400', Icon: ShieldAlert },
  BLOCKED: { text: 'Blocked', colorClass: 'text-red-400', Icon: ShieldAlert },
  BLOCKED_UNAUTHENTICATED: { text: 'Blocked — Unauthenticated', colorClass: 'text-red-400', Icon: ShieldAlert },
  REJECTED: { text: 'Rejected', colorClass: 'text-red-400', Icon: ShieldAlert },
  REJECTED_BY_SOURCE_AUDIT: { text: 'Rejected (Source Audit)', colorClass: 'text-red-400', Icon: ShieldAlert },
  REVOKED: { text: 'Revoked', colorClass: 'text-red-400', Icon: ShieldAlert },
  SUSPENDED: { text: 'Suspended', colorClass: 'text-red-400', Icon: ShieldAlert },
};

export function StatusLabel({
  status,
  customLabel,
  compact = false,
  showRawCode = false,
}: {
  status: string;
  customLabel?: string;
  compact?: boolean;
  showRawCode?: boolean;
}) {
  const meta = STATUS_META[status] ?? {
    text: toBusinessStatus(status),
    colorClass: 'text-slate-300',
    Icon: AlertTriangle,
  };
  const Icon = meta.Icon;
  const plainText = customLabel ?? toBusinessStatus(status);
  return (
    <span
      title={`Authoritative code: ${status}`}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
        compact ? 'text-[11px]' : 'text-xs'
      } font-medium ${meta.colorClass}`}
    >
      <Icon className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
      <span>{plainText}</span>
      {showRawCode && (
        <span className="font-mono-tabular text-[10px] opacity-70">({status})</span>
      )}
    </span>
  );
}

export function SyntheticAvatar({
  variant,
  portraitSrc,
  alt,
  sizeClass = 'w-14 h-14',
  ringTone = 'emerald',
}: {
  variant: 'executive' | 'employee' | 'android';
  portraitSrc?: string;
  alt: string;
  sizeClass?: string;
  ringTone?: 'emerald' | 'gold' | 'teal';
}) {
  const [failed, setFailed] = useState(false);
  const src =
    portraitSrc ??
    (variant === 'executive'
      ? VISUAL_ASSETS.portraitAgentLee
      : variant === 'android'
      ? VISUAL_ASSETS.computeAndroid
      : VISUAL_ASSETS.portraitSpecialist);

  const borderClass =
    ringTone === 'gold'
      ? 'border-[#D4A843]/45'
      : ringTone === 'teal'
      ? 'border-teal-500/35'
      : 'border-emerald-500/30';

  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-[#07100E] border ${borderClass} shrink-0 ${sizeClass}`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-950/70 to-[#060B0A] text-emerald-400">
          {variant === 'android' ? <Cpu className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
        </div>
      )}
    </div>
  );
}

export function SectionPanel({
  title,
  subtitle,
  action,
  accent = 'emerald',
  children,
  className = '',
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  accent?: 'emerald' | 'gold' | 'amber' | 'red';
  children: React.ReactNode;
  className?: string;
}) {
  const borderClass =
    accent === 'gold'
      ? 'border-[#D4A843]/28'
      : accent === 'amber'
      ? 'border-amber-500/25'
      : accent === 'red'
      ? 'border-red-500/30'
      : 'border-emerald-500/16';

  return (
    <section
      className={`rounded-xl bg-[#0A1210] border ${borderClass} p-5 ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 mb-4 border-b border-emerald-500/12">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-[#ECF6F3]">{title}</h2>
          {subtitle && (
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">{subtitle}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children}
    </section>
  );
}

export function MetricTile({
  label,
  value,
  classification,
  detail,
  accent = 'emerald',
  onClick,
}: {
  label: string;
  value: string | number;
  classification: DataClassification | string;
  detail?: string;
  accent?: 'emerald' | 'gold' | 'amber' | 'red';
  onClick?: () => void;
}) {
  const valueTone =
    accent === 'gold'
      ? 'text-[#E5B84B]'
      : accent === 'amber'
      ? 'text-amber-300'
      : accent === 'red'
      ? 'text-red-400'
      : 'text-[#ECF6F3]';

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`text-left rounded-xl bg-[#0A1210] border border-emerald-500/16 p-4 flex flex-col justify-between gap-2 transition-colors ${
        onClick
          ? 'hover:border-emerald-400/40 hover:bg-[#0D1714] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60'
          : ''
      }`}
    >
      <span className="text-xs font-medium text-slate-400">{label}</span>
      <div className={`text-2xl font-semibold font-mono-tabular tracking-tight ${valueTone}`}>
        {value}
      </div>
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-emerald-500/10">
        <StatusLabel status={classification} compact />
        {detail && <span className="text-[11px] text-slate-500 truncate">{detail}</span>}
      </div>
    </Tag>
  );
}

export function ProvenanceStrip({ provenance }: { provenance: ProvenanceMetadata }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400 pt-3 mt-3 border-t border-emerald-500/10">
      <span>
        Source: <strong className="text-slate-200 font-medium">{provenance.sourceAuthority}</strong>
      </span>
      <span aria-hidden="true" className="text-slate-600">·</span>
      <span className="font-mono-tabular">Observed: {provenance.observationTimestamp}</span>
      <span aria-hidden="true" className="text-slate-600">·</span>
      <span className="font-mono-tabular">Freshness: {provenance.dataFreshness}</span>
      <span aria-hidden="true" className="text-slate-600">·</span>
      <span className="font-mono-tabular">Ref: {provenance.evidenceRef}</span>
    </div>
  );
}

export function BoundaryNotice({
  title,
  message,
  authority,
  tone = 'amber',
}: {
  title: string;
  message: string;
  authority: string;
  tone?: 'amber' | 'gold' | 'red';
}) {
  const toneClasses =
    tone === 'gold'
      ? 'bg-[#171309] border-[#D4A843]/30 text-[#F1D58D]'
      : tone === 'red'
      ? 'bg-[#180B0C] border-red-500/30 text-red-200'
      : 'bg-[#141109] border-amber-500/25 text-amber-200';

  return (
    <div className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${toneClasses}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
        <span className="font-semibold">{title}</span>
        <span className="font-mono-tabular text-[11px] opacity-80">Boundary: {authority}</span>
      </div>
      <p className="opacity-90">{message}</p>
    </div>
  );
}
