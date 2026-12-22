import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  StepForward,
} from 'lucide-react';
import { SIMULATED_LAB_TRACES, TraceStep } from './simulatedTraces';

interface SimulatedTracePreviewProps {
  labId: string;
}

const PHASE_STYLE: Record<TraceStep['phase'], { badge: string; bar: string }> = {
  system: { badge: 'bg-[#E2E8F0] text-[#0F172A]', bar: 'bg-[#64748B]' },
  thought: { badge: 'bg-[#DDD6FE] text-[#4C1D95]', bar: 'bg-[#7C3AED]' },
  tool_call: { badge: 'bg-[#BAE6FD] text-[#0C4A6E]', bar: 'bg-[#0284C7]' },
  guard: { badge: 'bg-[#FDE68A] text-[#78350F]', bar: 'bg-[#D97706]' },
  observation: { badge: 'bg-[#A7F3D0] text-[#064E3B]', bar: 'bg-[#059669]' },
  answer: { badge: 'bg-[#6EE7B7] text-[#064E3B]', bar: 'bg-[#047857]' },
  error: { badge: 'bg-[#FECDD3] text-[#881337]', bar: 'bg-[#E11D48]' },
};

export const SimulatedTracePreview: React.FC<SimulatedTracePreviewProps> = ({ labId }) => {
  const trace = SIMULATED_LAB_TRACES[labId];
  const [expanded, setExpanded] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setActiveIdx(0);
    setPlaying(false);
  }, [labId]);

  useEffect(() => {
    if (!playing || !trace) return;
    if (activeIdx >= trace.events.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveIdx((i) => Math.min(trace.events.length - 1, i + 1));
    }, 950);
    return () => window.clearTimeout(timer);
  }, [playing, activeIdx, trace]);

  const totals = useMemo(() => {
    if (!trace) return { tokens: 0, latencyMs: 0, maxTokens: 1 };
    const tokens = trace.events.reduce((s, e) => s + e.tokens, 0);
    const latencyMs = trace.events.reduce((s, e) => s + e.latencyMs, 0);
    const maxTokens = Math.max(1, ...trace.events.map((e) => e.tokens));
    return { tokens, latencyMs, maxTokens };
  }, [trace]);

  if (!trace) return null;

  const current = trace.events[activeIdx] ?? trace.events[0];
  const runningTokens = trace.events.slice(0, activeIdx + 1).reduce((s, e) => s + e.tokens, 0);
  const runningLatency = trace.events.slice(0, activeIdx + 1).reduce((s, e) => s + e.latencyMs, 0);

  return (
    <div className="rounded-xl border-[3px] border-[#0F172A] bg-[#FFFBEB] p-4 shadow-comic-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border-2 border-[#0F172A] bg-[#FBBF24] px-2.5 py-0.5 font-mono text-xs font-extrabold uppercase text-[#0F172A]">
            <Activity className="h-3.5 w-3.5" /> Trace Preview
          </span>
          <span className="font-mono text-xs font-bold text-[#475569]">
            {trace.model} · instant · zero API keys
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (activeIdx >= trace.events.length - 1 && !playing) setActiveIdx(0);
              setPlaying((p) => !p);
            }}
            className="comic-btn inline-flex items-center gap-1 rounded-lg bg-[#0EA5E9] px-3 py-1 font-mono text-xs font-bold text-white"
            aria-label={playing ? 'Pause trace playback' : 'Play trace playback'}
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? 'Pause' : 'Replay'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setActiveIdx((i) => (i + 1) % trace.events.length);
            }}
            className="comic-btn inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 font-mono text-xs font-bold text-[#0F172A]"
            aria-label="Next trace step"
          >
            <StepForward className="h-3.5 w-3.5" /> Step
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setActiveIdx(0);
            }}
            className="comic-btn rounded-lg bg-white p-1.5 text-[#0F172A]"
            aria-label="Reset trace"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="comic-btn rounded-lg bg-white p-1.5 text-[#0F172A]"
            aria-label={expanded ? 'Collapse trace preview' : 'Expand trace preview'}
            aria-expanded={expanded}
          >
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Telemetry strip */}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-xs font-bold text-[#334155]">
        <span>Step <strong className="text-[#0F172A]">{activeIdx + 1}/{trace.events.length}</strong> (Turn {current.turn})</span>
        <span>Tokens <strong className="text-[#B45309]">{runningTokens}</strong> / {totals.tokens}</span>
        <span>Latency <strong className="text-[#059669]">{runningLatency}ms</strong> / {totals.latencyMs}ms</span>
        <span>Stop: <strong className="text-[#0F172A]">{trace.stopReason}</strong></span>
      </div>

      {expanded && (
        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="max-h-60 space-y-2 overflow-y-auto pr-1 lg:col-span-6">
            {trace.events.map((ev, i) => {
              const st = PHASE_STYLE[ev.phase];
              const isSelected = i === activeIdx;
              const widthPct = Math.max(8, Math.round((ev.tokens / totals.maxTokens) * 100));
              return (
                <button
                  key={ev.step}
                  type="button"
                  onClick={() => { setPlaying(false); setActiveIdx(i); }}
                  className={`w-full rounded-xl border-2 border-[#0F172A] px-3 py-2 text-left transition-all ${
                    isSelected ? 'bg-[#FEF3C7] shadow-[2px_2px_0px_#0F172A]' : 'bg-white hover:bg-[#FFF7E8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="font-mono text-xs font-extrabold text-[#475569]">T{ev.turn}</span>
                      <span className={`shrink-0 rounded border border-[#0F172A] px-1.5 py-0.5 font-mono text-[11px] font-bold uppercase ${st.badge}`}>
                        {ev.phase}
                      </span>
                      <span className="truncate text-xs font-bold text-[#0F172A]">{ev.title}</span>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-bold text-[#475569]">{ev.latencyMs}ms</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full border border-[#0F172A]/40 bg-[#F1F5F9]">
                    <div className={`h-full ${st.bar}`} style={{ width: `${widthPct}%` }} />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col justify-between rounded-xl border-2 border-[#0F172A] bg-white p-3.5 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between gap-2 border-b-2 border-dashed border-[#0F172A]/20 pb-2">
                <span className="font-mono text-xs font-extrabold text-[#0284C7]">Step {current.step} · {current.title}</span>
                <span className="font-mono text-xs font-bold text-[#B45309]">{current.tokens} tok · {current.latencyMs}ms</span>
              </div>
              <p className="mt-2 text-sm font-medium leading-relaxed text-[#1E293B]">{current.detail}</p>
              {current.jsonPayload && (
                <pre className="mt-2.5 max-h-36 overflow-auto rounded-lg border-2 border-[#0F172A] bg-[#0F172A] p-3 font-mono text-xs leading-relaxed text-[#7DD3FC]">
                  {JSON.stringify(current.jsonPayload, null, 2)}
                </pre>
              )}
            </div>
            <p className="mt-2.5 border-t-2 border-dashed border-[#0F172A]/20 pt-2 font-mono text-xs font-medium text-[#475569]">
              {trace.sourceNote}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
