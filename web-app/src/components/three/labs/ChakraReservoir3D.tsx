import React, { useState } from 'react';
import { ThreeViewport } from '../ThreeViewport';
import { useProgress } from '../../../store/progressStore';

type ContextStrategy = 'raw' | 'masking' | 'compaction' | 'isolation';

const STRATEGY_FACTOR: Record<
  ContextStrategy,
  { label: string; color: string; historyMult: number; outputMult: number; desc: string }
> = {
  raw: { label: 'Raw Append', color: '#E11D48', historyMult: 1.0, outputMult: 1.0, desc: 'Dumps every stdout line back in -> O(N²) bill & context rot!' },
  masking: { label: 'Obs Masking', color: '#D97706', historyMult: 0.72, outputMult: 0.25, desc: 'Old verbose tool outputs sealed behind concise placeholders.' },
  compaction: { label: 'Compaction', color: '#0284C7', historyMult: 0.35, outputMult: 0.22, desc: 'Anchored summary preserves goals, facts & failed attempts.' },
  isolation: { label: 'Sub-Agent Iso', color: '#059669', historyMult: 0.22, outputMult: 0.14, desc: 'Disposable worker windows return only 1–2K distilled intel.' },
};

export const ChakraReservoir3D: React.FC = () => {
  const { setMentorMessage } = useProgress();
  const [strategy, setStrategy] = useState<ContextStrategy>('raw');
  const [turns, setTurns] = useState(14);
  const windowLimit = 32000;

  const mult = STRATEGY_FACTOR[strategy];
  const sysTok = 2200;
  const toolTok = 4200;
  const histTok = Math.round(turns * 950 * mult.historyMult);
  const outTok = Math.round(turns * 1900 * mult.outputMult);
  const activeTok = sysTok + toolTok + histTok + outTok;
  const fillPct = Math.round((activeTok / windowLimit) * 100);
  const overflow = activeTok > windowLimit;
  const estRecall = Math.max(28, Math.min(97, Math.round(98 - Math.pow(activeTok / windowLimit, 1.35) * 44)));
  const cumBill = Math.round(turns * (sysTok + toolTok) + (turns * (histTok + outTok)) / 2);

  const dip = Math.max(0.28, 1 - Math.pow(Math.min(1.4, activeTok / windowLimit), 1.35) * 0.62);
  const midY = 122 - dip * 92;

  const pct = (v: number) => Math.max(4, Math.min(100, (v / Math.max(windowLimit, activeTok)) * 100));

  const switchStrategy = (s: ContextStrategy) => {
    setStrategy(s);
    setMentorMessage({
      state: s === 'raw' && turns > 12 ? 'genjutsu_warning' : 'intel_gathering',
      tag: STRATEGY_FACTOR[s].label.toUpperCase(),
      headline: STRATEGY_FACTOR[s].desc,
      body: 'Keep errors inside summaries so your agent never steps on the same rake twice.',
    });
  };

  return (
    <ThreeViewport
      title="Chakra Sealing Tank & Context Rot Curve"
      telemetry={
        <>
          <span className={`rounded-lg border-2 border-[#0F172A] px-3 py-1 font-mono text-xs font-bold ${overflow ? 'bg-[#EF4444] text-white' : 'bg-white text-[#0F172A]'}`}>
            Window: {activeTok.toLocaleString()} / 32K ({fillPct}%)
          </span>
          <span className="rounded-lg border-2 border-[#0F172A] bg-white px-3 py-1 font-mono text-xs font-bold text-[#0F172A]">
            Recall: <strong className={estRecall < 60 ? 'text-[#E11D48]' : 'text-[#059669]'}>{estRecall}%</strong>
          </span>
          <span className="rounded-lg border-2 border-[#0F172A] bg-[#FEF3C7] px-3 py-1 font-mono text-xs font-bold text-[#92400E]">
            Cum. Bill: {(cumBill / 1000).toFixed(0)}K tok
          </span>
        </>
      }
      controls={
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {(['raw', 'masking', 'compaction', 'isolation'] as ContextStrategy[]).map((s) => (
              <button
                key={s}
                onClick={() => switchStrategy(s)}
                className={`comic-btn rounded-xl px-4 py-1.5 font-display text-sm font-bold ${
                  strategy === s ? 'text-white' : 'bg-white text-[#0F172A]'
                }`}
                style={strategy === s ? { backgroundColor: STRATEGY_FACTOR[s].color } : undefined}
              >
                {STRATEGY_FACTOR[s].label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 min-w-[260px]">
            <label htmlFor="ctx-turns" className="whitespace-nowrap font-mono text-sm font-bold text-[#0F172A]">
              Turns: {turns}
            </label>
            <input
              id="ctx-turns"
              type="range"
              min={2}
              max={24}
              value={turns}
              onChange={(e) => setTurns(Number(e.target.value))}
              className="chakra-slider"
            />
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2">
        {/* Left: Bold Illustrated Sealing Tank */}
        <div className="rounded-2xl border-[3px] border-[#0F172A] bg-white p-5 shadow-comic-sm">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-display text-base font-extrabold text-[#0F172A]">
              Active Prompt Payload Breakdown
            </span>
            {overflow && (
              <span className="sfx-stamp -rotate-2 rounded-md border-2 border-[#0F172A] bg-[#EF4444] px-2.5 py-0.5 text-lg text-white">
                OVERFLOW!
              </span>
            )}
          </div>
          <div className="flex h-64 flex-col-reverse overflow-hidden rounded-2xl border-[4px] border-[#0F172A] bg-[#F1F5F9]">
            <div style={{ height: `${pct(sysTok)}%` }} className="flex items-center justify-between border-t-2 border-[#0F172A] bg-[#38BDF8] px-4 text-xs font-extrabold text-[#0F172A] transition-all duration-300">
              <span>System Prompt</span><span>{sysTok.toLocaleString()}</span>
            </div>
            <div style={{ height: `${pct(toolTok)}%` }} className="flex items-center justify-between border-t-2 border-[#0F172A] bg-[#34D399] px-4 text-xs font-extrabold text-[#0F172A] transition-all duration-300">
              <span>Tool Schemas</span><span>{toolTok.toLocaleString()}</span>
            </div>
            <div style={{ height: `${pct(histTok)}%` }} className="flex items-center justify-between border-t-2 border-[#0F172A] bg-[#FBBF24] px-4 text-xs font-extrabold text-[#0F172A] transition-all duration-300">
              <span>Chat History</span><span>{histTok.toLocaleString()}</span>
            </div>
            <div style={{ height: `${pct(outTok)}%` }} className={`flex items-center justify-between border-t-2 border-[#0F172A] px-4 text-xs font-extrabold transition-all duration-300 ${overflow ? 'bg-[#EF4444] text-white' : 'bg-[#A78BFA] text-[#0F172A]'}`}>
              <span>Raw Tool Outputs</span><span>{outTok.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Right: Big Crisp Lost-in-the-Middle U-Curve Graph */}
        <div className="rounded-2xl border-[3px] border-[#0F172A] bg-white p-5 shadow-comic-sm">
          <h4 className="font-display text-base font-extrabold text-[#0F172A]">
            &ldquo;Lost in the Middle&rdquo; Attention Curve
          </h4>
          <p className="mt-1 text-sm text-[#475569]">{mult.desc}</p>
          <svg viewBox="0 0 360 155" className="mt-3 w-full rounded-xl border-2 border-[#0F172A] bg-[#FFFBEB] p-2">
            {/* Grid lines */}
            <line x1="28" y1="30" x2="340" y2="30" stroke="#CBD5E1" strokeDasharray="4 4" strokeWidth="1.5" />
            <line x1="28" y1="75" x2="340" y2="75" stroke="#CBD5E1" strokeDasharray="4 4" strokeWidth="1.5" />
            <line x1="28" y1="120" x2="340" y2="120" stroke="#0F172A" strokeWidth="2.5" />
            {/* U-Curve */}
            <path
              d={`M 36 30 Q 184 ${midY * 1.48 - 10} 332 34`}
              fill="none"
              stroke={overflow ? '#E11D48' : mult.color}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="36" cy="30" r="7" fill="#10B981" stroke="#0F172A" strokeWidth="2.5" />
            <circle cx="184" cy={Math.min(114, midY * 0.92 + 12)} r="8" fill={overflow ? '#E11D48' : '#F59E0B'} stroke="#0F172A" strokeWidth="2.5" />
            <circle cx="332" cy="34" r="7" fill="#10B981" stroke="#0F172A" strokeWidth="2.5" />
            <text x="48" y="142" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#0F172A">Start (High)</text>
            <text x="184" y="142" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill={overflow ? '#BE123C' : '#92400E'}>Middle ({Math.round(dip * 100)}%)</text>
            <text x="320" y="142" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#0F172A">End (High)</text>
          </svg>
        </div>
      </div>
    </ThreeViewport>
  );
};
