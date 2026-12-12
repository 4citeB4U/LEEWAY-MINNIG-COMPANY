/*
LEEWAY HEADER — DO NOT REMOVE
REGION: UI.EXECUTIVE.COMMS
TAG: LEEWAY.WORKFORCE.COMMS.PAGE
5WH:
  WHAT: Executive communications hub connecting the Creator with Agent Lee, department directors, and Telegram notification relays
  WHY: Provide clean, tenant-isolated messaging without fabricated employee conversations
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: src/pages/CommunicationsPage.tsx
  WHEN: 2026-12-12
  HOW: Loads and submits authenticated executive messages through /api/communications/messages
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-lee, agent-comms-telegram
AUTHORITY: Leonard Lee — The Creator / LeeWay Industries
LICENSE: PROPRIETARY
*/

import React, { useEffect, useState } from 'react';
import { Mic, Send, Video } from 'lucide-react';
import { DataMode } from '../types/workforce';
import {
  BoundaryNotice,
  MetricTile,
  SectionPanel,
  StatusLabel,
} from '../components/ui/Primitives';

interface CommunicationsPageProps {
  dataMode: DataMode;
}

interface StagedMessageRecord {
  id: string;
  channelId: string;
  sender: string;
  timestampUtc: string;
  body: string;
  deliveryState: 'DRAFT' | 'SUBMISSION_BLOCKED' | 'ACCEPTED' | 'DELIVERED' | 'FAILED';
  deliveryDetail: string;
}

interface StagedBroadcastItem {
  id: string;
  timeUtc: string;
  title: string;
  audience: string;
  body: string;
  deliveryState: 'DRAFT' | 'SUBMISSION_BLOCKED' | 'ACCEPTED' | 'DELIVERED' | 'FAILED';
}

const CHANNELS = [
  { id: 'ch-agent-lee', name: 'Agent Lee Direct', desc: 'Direct executive command channel (unconnected)' },
  { id: 'ch-executive', name: 'Executive Leadership', desc: 'C-Suite & Department Directors' },
  { id: 'ch-mining', name: 'Mining Pilot Channel', desc: '8 Mining Workforce Pilot roles' },
  { id: 'ch-engineering', name: 'Engineering & Dev', desc: 'Master Tablet & Runtime integration' },
  { id: 'ch-finance', name: 'Finance & Treasury', desc: 'Reconciliation & Creator proposals' },
  { id: 'ch-security', name: 'Security & Governance', desc: 'Root of Trust & incident escalations' },
  { id: 'ch-support', name: 'Customer Support', desc: 'Authorized external tenant channels' },
  { id: 'ch-telegram', name: 'Telegram Relay', desc: 'Executive reporting dispatch boundary' },
];

export function CommunicationsPage({ dataMode }: CommunicationsPageProps) {
  const [activeChannelId, setActiveChannelId] = useState(CHANNELS[0].id);
  const [threads, setThreads] = useState<Record<string, StagedMessageRecord[]>>({});
  const [draftInput, setDraftInput] = useState('');
  const [sending, setSending] = useState(false);
  const [broadcastTitle, setBroadcastTitle] = useState('Workforce Command Center Governance Notice');
  const [broadcastAudience, setBroadcastAudience] = useState('All 22 Departments');
  const [broadcastBody, setBroadcastBody] = useState(
    'Master Tablet Workforce Command Center operational boundaries active. Live dispatch requires Communications Fabric and Root of Trust connection.'
  );
  const [broadcasts, setBroadcasts] = useState<StagedBroadcastItem[]>([]);
  const [commsNotice, setCommsNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/communications/messages', { credentials: 'same-origin' })
      .then(async (res) => {
        if (!res.ok) {
          if (active && (res.status === 401 || res.status === 403 || res.status === 503)) {
            const errBody = await res.json().catch(() => ({}));
            setCommsNotice(
              `Tenant-scoped communications staging requires an authenticated Master Tablet OIDC session (HTTP ${res.status}: ${errBody.reasonCode ?? 'UNAUTHORIZED'}).`
            );
          }
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!active || !data) return;
        if (data.messages && typeof data.messages === 'object') {
          setThreads(data.messages);
        }
        if (Array.isArray(data.broadcasts)) {
          setBroadcasts(data.broadcasts);
        }
      })
      .catch(() => {
        // Keep empty unconnected state if server unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const activeChannel = CHANNELS.find((c) => c.id === activeChannelId) ?? CHANNELS[0];
  const messages = threads[activeChannel.id] ?? [];

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftInput.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch('/api/communications/messages', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'message',
          channelId: activeChannel.id,
          body: draftInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCommsNotice(`Message staging failed (HTTP ${res.status}): ${data.error ?? 'Unknown error'}`);
        return;
      }
      const saved: StagedMessageRecord = data.message;
      setThreads((prev) => ({
        ...prev,
        [activeChannel.id]: [...(prev[activeChannel.id] ?? []), saved],
      }));
      setDraftInput('');
      setCommsNotice(
        `Saved to disk-backed local staging with state ${saved.deliveryState}. Communications Fabric is NOT_CONNECTED; zero artificial Agent Lee reply generated.`
      );
    } catch (err) {
      setCommsNotice(err instanceof Error ? err.message : 'Unable to reach /api/communications/messages');
    } finally {
      setSending(false);
    }
  };

  const handleStageBroadcast = async () => {
    if (!broadcastTitle.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch('/api/communications/messages', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'broadcast',
          title: broadcastTitle.trim(),
          audience: broadcastAudience,
          body: broadcastBody.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCommsNotice(`Broadcast staging failed (HTTP ${res.status}): ${data.error ?? 'Unknown error'}`);
        return;
      }
      setBroadcasts((prev) => [data.record, ...prev]);
      setCommsNotice(
        `Broadcast "${data.record.title}" saved to local staging (${data.deliveryState}). ${data.detail}`
      );
    } catch (err) {
      setCommsNotice(err instanceof Error ? err.message : 'Unable to reach /api/communications/messages');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <BoundaryNotice
        tone="gold"
        title="Communications Fabric Boundary — Zero Synthetic Replies"
        authority="LeeWay Communications Fabric (/api/communications/messages)"
        message="Messages and broadcasts staged here are persisted in disk-backed non-authoritative local staging and explicitly labeled SUBMISSION_BLOCKED while Communications Fabric is NOT_CONNECTED. No simulated Agent Lee replies or artificial chat transcripts are generated."
      />

      {commsNotice && (
        <BoundaryNotice
          title="Staging & Delivery State Update"
          authority="NON_AUTHORITATIVE_LOCAL_STAGING"
          message={commsNotice}
        />
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricTile label="Configured Channels" value={CHANNELS.length} classification="PROPOSED_CONFIG" detail="Executive & Depts" />
        <MetricTile label="Fabric Connection" value="OFFLINE" classification="NOT_CONNECTED" detail="SUBMISSION_BLOCKED" accent="amber" />
        <MetricTile label="Staged Broadcasts" value={broadcasts.length} classification="LOCAL_DRAFT_ONLY" detail="Disk-backed staging" accent="gold" />
        <MetricTile label="Telegram Relay" value="UNBOUND" classification="NOT_CONNECTED" detail="Requires auth" accent="amber" />
        <MetricTile label="Voice Fabric / Live" value="UNBOUND" classification="NOT_CONNECTED" detail="Edge RTC offline" accent="amber" />
        <MetricTile label="Open Escalations" value={2} classification="PENDING" detail="Infrastructure feeds" accent="gold" />
      </div>

      {/* 3-Column Communications Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Channels Sidebar */}
        <SectionPanel
          title="Channels & Inbox"
          subtitle={`Mode: ${dataMode === 'canonical' ? 'Canonical Boundary' : 'Fixture Preview'}`}
          className="xl:col-span-3"
        >
          <div className="space-y-1.5">
            {CHANNELS.map((ch) => {
              const active = ch.id === activeChannel.id;
              const count = (threads[ch.id] ?? []).length;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveChannelId(ch.id)}
                  className={`w-full text-left p-2.5 rounded-lg border transition-colors ${
                    active
                      ? 'bg-emerald-500/15 border-emerald-400/40'
                      : 'bg-[#08100E] border-transparent hover:border-emerald-500/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#ECF6F3]">{ch.name}</span>
                    {count > 0 && (
                      <span className="font-mono-tabular text-[10px] text-amber-300">{count} staged</span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">{ch.desc}</div>
                </button>
              );
            })}
          </div>
        </SectionPanel>

        {/* Active Conversation Thread */}
        <SectionPanel
          title={`Channel Queue — ${activeChannel.name}`}
          subtitle="Delivery states: DRAFT · SUBMISSION_BLOCKED · ACCEPTED · DELIVERED · FAILED"
          className="xl:col-span-5"
          action={
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setCommsNotice('Voice Fabric session requires live LeeWay Edge RTC signaling connection (currently NOT_CONNECTED).')
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#08100E] border border-emerald-500/20 text-[11px] text-slate-300 hover:text-white"
              >
                <Mic className="w-3.5 h-3.5 text-emerald-400" /> Voice
              </button>
              <button
                type="button"
                onClick={() =>
                  setCommsNotice('LeeWay Live visual channel requires live Edge RTC connection (currently NOT_CONNECTED).')
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#08100E] border border-emerald-500/20 text-[11px] text-slate-300 hover:text-white"
              >
                <Video className="w-3.5 h-3.5 text-teal-400" /> LeeWay Live
              </button>
            </div>
          }
        >
          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {messages.length === 0 ? (
              <div className="p-4 rounded-lg bg-[#08100E] border border-emerald-500/12 text-xs text-slate-400 leading-relaxed space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-200">No Staged Messages in {activeChannel.name}</span>
                  <StatusLabel status="NOT_CONNECTED" compact />
                </div>
                <p>
                  Live Communications Fabric is NOT_CONNECTED. No synthetic Agent Lee messages are injected. Messages staged below are persisted locally with state <span className="font-mono-tabular text-red-300">SUBMISSION_BLOCKED</span> until live transport is connected.
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className="p-3 rounded-lg border bg-[#12100A] border-[#D4A843]/30 text-xs leading-relaxed space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[11px] text-[#F4DDA0]">{msg.sender}</span>
                    <div className="flex items-center gap-2">
                      <StatusLabel status={msg.deliveryState} compact />
                      <span className="font-mono-tabular text-[10px] text-slate-400">
                        {msg.timestampUtc.replace('T', ' ').slice(0, 19)} UTC
                      </span>
                    </div>
                  </div>
                  <p className="text-slate-100">{msg.body}</p>
                  <p className="text-[11px] text-slate-400 pt-1 border-t border-white/10">
                    {msg.deliveryDetail}
                  </p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={(e) => void handleSendMessage(e)} className="mt-4 pt-3 border-t border-emerald-500/12 flex gap-2">
            <input
              type="text"
              value={draftInput}
              onChange={(e) => setDraftInput(e.target.value)}
              placeholder={`Stage directive draft in ${activeChannel.name}...`}
              aria-label="Message input"
              className="flex-1 px-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/20 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
            />
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/20 border border-emerald-400/35 text-xs font-medium text-emerald-200 hover:bg-emerald-500/30 whitespace-nowrap disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" /> Stage Draft
            </button>
          </form>
        </SectionPanel>

        {/* Broadcast Composer */}
        <SectionPanel
          title="Broadcast Composer"
          subtitle="Persists local draft broadcasts (SUBMISSION_BLOCKED until relay connects)"
          accent="gold"
          className="xl:col-span-4"
        >
          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-400 mb-1" htmlFor="bc-title">Title</label>
              <input
                id="bc-title"
                type="text"
                value={broadcastTitle}
                onChange={(e) => setBroadcastTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/20 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1" htmlFor="bc-audience">Audience</label>
              <select
                id="bc-audience"
                value={broadcastAudience}
                onChange={(e) => setBroadcastAudience(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/20 text-slate-100"
              >
                <option value="All 22 Departments">All 22 Departments (Company-wide)</option>
                <option value="Executive Leadership">Executive Leadership</option>
                <option value="Mining Workforce Pilot (8 Identities)">Mining Workforce Pilot (8 Identities)</option>
                <option value="Telegram Executive Relay">Telegram Executive Relay</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1" htmlFor="bc-body">Message Body</label>
              <textarea
                id="bc-body"
                rows={4}
                value={broadcastBody}
                onChange={(e) => setBroadcastBody(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#060C0A] border border-emerald-500/20 text-slate-100 leading-relaxed"
              />
            </div>
            <button
              type="button"
              disabled={sending}
              onClick={() => void handleStageBroadcast()}
              className="w-full px-4 py-2.5 rounded-lg bg-[#1A1308] border border-[#D4A843]/45 text-[#E5B84B] font-semibold hover:bg-[#261B0B] disabled:opacity-50"
            >
              Save Broadcast Draft (SUBMISSION_BLOCKED)
            </button>
          </div>
        </SectionPanel>
      </div>

      {/* Staged Broadcasts & Escalation Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionPanel title="Persisted Staged Broadcasts" subtitle="Disk-backed local drafts awaiting live Communications Fabric">
          {broadcasts.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">
              No broadcast drafts staged yet. Live dispatch remains blocked while Communications Fabric is offline.
            </p>
          ) : (
            <div className="divide-y divide-emerald-500/10 text-xs">
              {broadcasts.map((b) => (
                <div key={b.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono-tabular text-[11px] text-slate-500">
                      {b.id} · {b.timeUtc.replace('T', ' ').slice(0, 19)} UTC
                    </div>
                    <div className="font-medium text-slate-200">{b.title}</div>
                    <div className="text-[11px] text-slate-400">Audience: {b.audience}</div>
                  </div>
                  <StatusLabel status={b.deliveryState} compact />
                </div>
              ))}
            </div>
          )}
        </SectionPanel>

        <SectionPanel title="Escalation Queue" subtitle="Operational blockers requiring executive & infrastructure resolution" accent="amber">
          <div className="divide-y divide-emerald-500/10 text-xs">
            {[
              { id: 'ESC-001', issue: 'Runtime Fabric, ZITADEL OIDC, and Sovereign Hosting discovery endpoints unbound', from: 'Computational Infrastructure', status: 'BLOCKED' },
              { id: 'ESC-002', issue: 'Watch-only Bitcoin wallet descriptor requires Creator Root of Trust binding', from: 'Finance and Treasury', status: 'PENDING_CREATOR' },
            ].map((esc) => (
              <div key={esc.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-mono-tabular text-[11px] text-[#E5B84B]">{esc.id} · {esc.from}</div>
                  <div className="font-medium text-slate-200">{esc.issue}</div>
                </div>
                <StatusLabel status={esc.status} compact />
              </div>
            ))}
          </div>
        </SectionPanel>
      </div>
    </div>
  );
}
