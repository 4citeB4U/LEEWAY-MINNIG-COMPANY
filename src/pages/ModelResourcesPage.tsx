/*
LEEWAY HEADER — DO NOT REMOVE
REGION: UI.TECHNOLOGY.MODELS
TAG: LEEWAY.WORKFORCE.MODELS.PAGE
5WH:
  WHAT: Sovereign AI Model Hub and selective model-routing registry workspace
  WHY: Catalog LeeWay local and cloud intelligence resources clearly and separate LLM compute cores from digital employees
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: src/pages/ModelResourcesPage.tsx
  WHEN: 2026-12-12
  HOW: Renders sovereign model profiles, capability bindings, and compute android visual separation
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-engineering-lead, agent-lee
AUTHORITY: Leonard Lee — The Creator / LeeWay Industries
LICENSE: PROPRIETARY
*/

import React, { useState } from 'react';
import { Cpu, ShieldCheck } from 'lucide-react';
import { DataMode } from '../types/workforce';
import { SOVEREIGN_MODELS } from '../data/canonicalRegistry';
import {
  BoundaryNotice,
  MetricTile,
  SectionPanel,
  StatusLabel,
  SyntheticAvatar,
} from '../components/ui/Primitives';

interface ModelResourcesPageProps {
  dataMode: DataMode;
}

export function ModelResourcesPage({ dataMode }: ModelResourcesPageProps) {
  const [familyFilter, setFamilyFilter] = useState<'ALL' | 'Routing' | 'Reasoning' | 'Vision'>('ALL');
  const filteredModels = SOVEREIGN_MODELS.filter(
    (m) => familyFilter === 'ALL' || m.family === familyFilter
  );

  return (
    <div className="space-y-6">
      <BoundaryNotice
        tone="gold"
        title="Elastic Selective Activation & Sovereign Computational Intelligence Policy (Articles II, V & VI)"
        authority="Unified LeeWay GPU · Universal CPU Matrix · Model Hub & Model Gateway"
        message="Digital employees maintain persistent professional identities while selectively activating compute only for active workloads: deterministic capabilities execute without model inference, and qualified shared reasoning invokes the shared sovereign pool only when needed—releasing resources to idle immediately upon completion. Never one dedicated continuously running model server per employee."
      />

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricTile label="Model Hub Status" value="OFFLINE" classification="NOT_CONNECTED" detail="Sovereign host unbound" accent="amber" />
        <MetricTile label="Model Gateway" value="OFFLINE" classification="NOT_CONNECTED" detail="Zero live inference" accent="amber" />
        <MetricTile label="Canonical Models" value={SOVEREIGN_MODELS.length} classification="PROPOSED_CONFIG" detail="CANONICAL_RUNTIME_STACK" />
        <MetricTile label="Unified LeeWay GPU" value="1 AUTHORITY" classification="PROPOSED_CONFIG" detail="leeway-gpu-unified-v1" accent="emerald" />
        <MetricTile label="Per-Employee Servers" value="0 ALLOWED" classification="SOURCE_AUDIT_ONLY" detail="Shared MoE selective pool" accent="gold" />
        <MetricTile label="External LLM Auto-Inject" value="BLOCKED" classification="SOURCE_AUDIT_ONLY" detail="@google/genai removed" accent="gold" />
      </div>

      {/* Android Visual Distinction Banner */}
      <SectionPanel
        title="Computational Intelligence Core (Android / Hardware Class)"
        subtitle="Visually separated from LeeWay synthetic light-being employees · Selectively activated through One Unified LeeWay GPU & Universal CPU Matrix"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center gap-5">
          <SyntheticAvatar
            variant="android"
            alt="Titanium computational intelligence android core distinct from light-being employees"
            sizeClass="w-24 h-24"
            ringTone="teal"
          />
          <div className="space-y-2 text-xs text-slate-300 leading-relaxed flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-[#ECF6F3]">
                Shared Sovereign Model Pool (Routing · Reasoning · Vision)
              </span>
              <StatusLabel status="NOT_CONNECTED" compact />
            </div>
            <p>
              Model weights and inference runtimes operate strictly as shared computational resources behind Model Hub, Model Gateway, and the unified LeeWay GPU authority. Employees invoke deterministic capabilities directly when model reasoning is unnecessary, activate shared intelligence only when required, and immediately release compute back to the idle CPU Matrix pool.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono-tabular text-slate-400">
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5" /> External Provider Guard: ACTIVE
              </span>
              <span>Mode: {dataMode === 'canonical' ? 'Canonical Unconnected' : 'Isolated Fixture Preview'}</span>
            </div>
          </div>
        </div>
      </SectionPanel>

      {/* Authorized Sovereign Model Inventory */}
      <SectionPanel
        title={`Authorized Sovereign Model Inventory (${filteredModels.length})`}
        subtitle="Shared employee bindings, qualification state, latency, and resource boundaries"
        action={
          <div className="flex items-center gap-1">
            {(['ALL', 'Routing', 'Reasoning', 'Vision'] as const).map((fam) => (
              <button
                key={fam}
                type="button"
                onClick={() => setFamilyFilter(fam)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  familyFilter === fam
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {fam}
              </button>
            ))}
          </div>
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredModels.map((model) => (
            <div
              key={model.id}
              className="p-4 rounded-xl bg-[#08100E] border border-emerald-500/16 space-y-3 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono-tabular text-[11px] text-teal-300 flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5" /> {model.family} · {model.tier}
                  </div>
                  <div className="text-sm font-semibold text-[#ECF6F3] mt-0.5">{model.name}</div>
                  <div className="font-mono-tabular text-[11px] text-slate-500">{model.id}</div>
                </div>
                <StatusLabel status={model.hubStatus} compact />
              </div>

              <dl className="grid grid-cols-2 gap-2 pt-2 border-t border-emerald-500/10">
                <div>
                  <dt className="text-slate-500">Inference Latency</dt>
                  <dd className="font-mono-tabular text-amber-300">{model.latency}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">VRAM / GPU Pool</dt>
                  <dd className="font-mono-tabular text-slate-300">{model.vramAllocation}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-slate-500">Shared Employee Bindings</dt>
                  <dd className="text-slate-200 mt-0.5">{model.boundEmployees.join(' · ')}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-slate-500">Sovereign Boundary</dt>
                  <dd className="text-[#E5B84B] mt-0.5">{model.providerBoundary}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </SectionPanel>
    </div>
  );
}
