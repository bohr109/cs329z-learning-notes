import React, { useEffect, useState } from 'react';
import { AlertTriangle, Pause, Play, RotateCcw } from 'lucide-react';
import { ThreeViewport } from '../ThreeViewport';
import { useProgress } from '../../../store/progressStore';

type LoopMode = 'workflow' | 'react' | 'reflexion' | 'rewoo';

const MODE_META: Record<
  LoopMode,
  { label: string; color: string; bg: string; tokens: number; latency: number; nodes: string[]; desc: string }
> = {
  workflow: {
    label: 'Workflow',
    color: '#059669',
    bg: '#A7F3D0',
    tokens: 1850,
    latency: 2.1,
    nodes: ['1. Classify', '2. Lookup', '3. Synthesize'],
    desc: 'Code owns every edge. Fast, predictable, zero runaway loops.',
  },
  react: {
    label: 'ReAct',
    color: '#0284C7',
    bg: '#BAE6FD',
    tokens: 7200,
    latency: 6.4,
    nodes: ['Thought', 'Action', 'Observe', 'Loop Check'],
    desc: 'Model picks the next tool after every real observation.',
  },
  reflexion: {
    label: 'Reflexion',
    color: '#D97706',
    bg: '#FDE68A',
    tokens: 6800,
    latency: 5.8,
    nodes: ['Thought', 'Action', 'Observe', 'Reflect Rune'],
    desc: 'Failed episode distills a memory rune so retry #2 avoids the trap.',
  },
  rewoo: {
    label: 'ReWOO',
    color: '#7C3AED',
    bg: '#DDD6FE',
    tokens: 2900,
    latency: 2.7,
    nodes: ['Plan Wave', 'Parallel Calls', 'Join', 'Answer'],
    desc: 'Plans independent tools up front to cut serial LLM round-trips.',
  },
};

const RECORDED_RUN = [
  { turn: 1, status: 'fail', sfx: 'CLANG!', call: "calculator.Evaluate('0.9 ** 3')", obs: 'error: only numbers and + - * / ** ( ) allowed' },
  { turn: 2, status: 'fail', sfx: 'BLOCKED!', call: "calculator.Evaluate('0.9 ** 3')", obs: 'error: only numbers and + - * / ** ( ) allowed' },
  { turn: 3, status: 'fail', sfx: 'AGAIN?!', call: "calculator.Evaluate('0.9 ** 3')", obs: 'error: only numbers and + - * / ** ( ) allowed' },
  { turn: 4, status: 'fail', sfx: 'CRACK!', call: "calculator.Evaluate('0.9 ** 3')", obs: 'error: only numbers and + - * / ** ( ) allowed' },
  { turn: 5, status: 'ok', sfx: 'BOOM!', call: '0.9 ** 3', obs: '0.729' },
  { turn: 6, status: 'done', sfx: 'SEALED!', call: 'Final Answer', obs: 'pass^3 = 0.729 (three out of three trials).' },
];

export const RasenganLoop3D: React.FC = () => {
  const { setMentorMessage } = useProgress();
  const [mode, setMode] = useState<LoopMode>('react');
  const [failureInjected, setFailureInjected] = useState(false);
  const [replayIdx, setReplayIdx] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  const meta = MODE_META[mode];
  const effectiveTokens = failureInjected && mode !== 'reflexion' ? Math.round(meta.tokens * 1.85) : meta.tokens;
  const effectiveLatency = failureInjected && mode !== 'reflexion' ? +(meta.latency * 1.7).toFixed(1) : meta.latency;
  const activeRun = replayIdx !== null ? RECORDED_RUN[replayIdx] : null;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setReplayIdx((prev) => {
        const next = prev === null ? 0 : prev + 1;
        if (next >= RECORDED_RUN.length) {
          setPlaying(false);
          return RECORDED_RUN.length - 1;
        }
        return next;
      });
    }, 1150);
    return () => window.clearInterval(id);
  }, [playing]);

  const switchMode = (m: LoopMode) => {
    setMode(m);
    setMentorMessage({
      state: m === 'reflexion' ? 'intel_gathering' : 'sage_teaching',
      tag: MODE_META[m].label.toUpperCase(),
      headline: MODE_META[m].desc,
      body: m === 'workflow'
        ? 'Fixed workflows crush tail latency when branching is known upfront.'
        : m === 'reflexion'
        ? 'Watch the golden memory rune absorb the error lesson for the next attempt.'
        : 'ReAct adapts live—just enforce a hard max_turns cap!',
    });
  };

  return (
    <ThreeViewport
      title="Rasengan Loop Engine (2D Manga Panel)"
      telemetry={
        <>
          <span className="rounded-lg border-2 border-[#0F172A] bg-white px-3 py-1 font-mono text-xs font-bold text-[#0F172A]">
            Tokens: <strong style={{ color: meta.color }}>{effectiveTokens.toLocaleString()}</strong>
          </span>
          <span className="rounded-lg border-2 border-[#0F172A] bg-white px-3 py-1 font-mono text-xs font-bold text-[#0F172A]">
            Latency: <strong className="text-[#D97706]">{effectiveLatency}s</strong>
          </span>
        </>
      }
      controls={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {(['workflow', 'react', 'reflexion', 'rewoo'] as LoopMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => switchMode(m)}
                  className={`comic-btn rounded-xl px-4 py-1.5 font-display text-sm font-bold ${
                    mode === m ? 'text-white' : 'bg-white text-[#0F172A]'
                  }`}
                  style={mode === m ? { backgroundColor: MODE_META[m].color } : undefined}
                >
                  {MODE_META[m].label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  const next = !failureInjected;
                  setFailureInjected(next);
                  setMentorMessage({
                    state: mode === 'reflexion' ? 'intel_gathering' : 'genjutsu_warning',
                    tag: next ? 'FAULT TEST' : 'RESET',
                    headline: mode === 'reflexion' ? 'Memory rune caught the error!' : 'Bad call spinning in loop!',
                    body: mode === 'reflexion'
                      ? 'External error distilled into episodic guidance for turn t+1.'
                      : 'Without clear repair hints or duplicate guards, small models burn turns repeating mistakes.',
                  });
                }}
                className={`comic-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 font-display text-sm font-bold ${
                  failureInjected ? 'bg-[#E11D48] text-white' : 'bg-[#FEF3C7] text-[#0F172A]'
                }`}
              >
                <AlertTriangle className="h-4 w-4" />
                {failureInjected ? 'Fault Active' : 'Inject Failure'}
              </button>
              <button
                onClick={() => {
                  if (replayIdx === null || replayIdx >= RECORDED_RUN.length - 1) setReplayIdx(0);
                  setPlaying((p) => !p);
                }}
                className="comic-btn inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-3.5 py-1.5 font-display text-sm font-bold text-[#FBBF24]"
              >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {playing ? 'Pause Replay' : 'Replay recorded_run'}
              </button>
              <button
                onClick={() => { setPlaying(false); setReplayIdx(null); setFailureInjected(false); }}
                aria-label="Reset loop simulator"
                className="comic-btn rounded-xl bg-white p-2 text-[#0F172A]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Interactive Turn Strip for recorded_run.json */}
          <div className="flex flex-wrap items-center gap-1.5 border-t-2 border-dashed border-[#0F172A]/20 pt-2.5">
            <span className="mr-1 font-mono text-xs font-bold text-[#475569]">recorded_run.json:</span>
            {RECORDED_RUN.map((r, i) => (
              <button
                key={r.turn}
                onClick={() => { setPlaying(false); setReplayIdx(i); }}
                className={`rounded-lg border-2 border-[#0F172A] px-2.5 py-1 font-mono text-xs font-bold transition-transform hover:-translate-y-0.5 ${
                  replayIdx === i ? 'scale-105 ring-2 ring-[#0F172A]' : ''
                } ${
                  r.status === 'fail' ? 'bg-[#FECDD3] text-[#9F1239]' : r.status === 'ok' ? 'bg-[#A7F3D0] text-[#065F46]' : 'bg-[#FDE68A] text-[#92400E]'
                }`}
              >
                T{r.turn} {r.status === 'fail' ? '✗' : '✓'}
              </button>
            ))}
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Left: Bold Colored Rasengan Chakra Cycle Diagram */}
        <div className="flex flex-col items-center lg:col-span-7">
          <svg viewBox="0 0 460 280" className="w-full max-w-[520px]" aria-label={`${meta.label} cycle diagram`}>
            {/* Outer orbiting ring */}
            <circle cx="230" cy="140" r="102" fill="none" stroke="#0F172A" strokeWidth="6" strokeDasharray={mode === 'rewoo' ? '14 8' : 'none'} />
            <circle cx="230" cy="140" r="102" fill="none" stroke={failureInjected && mode !== 'reflexion' ? '#EF4444' : meta.color} strokeWidth="3" />

            {/* Spinning Rasengan Chakra Core */}
            <g className="animate-chakra-spin" style={{ transformOrigin: '230px 140px' }}>
              <circle cx="230" cy="140" r="54" fill={failureInjected && mode !== 'reflexion' ? '#FCA5A5' : meta.bg} stroke="#0F172A" strokeWidth="4" />
              <path d="M230 92 Q265 115 245 150 Q220 175 198 148 Q186 125 220 112" fill="none" stroke={failureInjected && mode !== 'reflexion' ? '#DC2626' : meta.color} strokeWidth="7" strokeLinecap="round" />
              <path d="M230 188 Q195 165 215 130 Q240 105 262 132" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
            </g>
            <text x="230" y="137" textAnchor="middle" fontFamily="Bangers, sans-serif" fontSize="22" fill="#0F172A" letterSpacing="1">
              LLM CORE
            </text>
            <text x="230" y="156" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#1E293B">
              {meta.label.toUpperCase()}
            </text>

            {/* Orbiting Stage Medallions */}
            {meta.nodes.map((label, idx) => {
              const angle = (idx / meta.nodes.length) * Math.PI * 2 - Math.PI / 2;
              const x = 230 + Math.cos(angle) * 102;
              const y = 140 + Math.sin(angle) * 102;
              return (
                <g key={label} transform={`translate(${x}, ${y})`}>
                  <rect x="-56" y="-20" width="112" height="40" rx="10" fill={idx === 1 && failureInjected ? '#EF4444' : '#FFFDF7'} stroke="#0F172A" strokeWidth="3.5" />
                  <text x="0" y="5" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontSize="13" fontWeight="700" fill={idx === 1 && failureInjected ? '#FFFFFF' : '#0F172A'}>
                    {label}
                  </text>
                </g>
              );
            })}

            {/* Reflexion Golden Memory Rune */}
            {mode === 'reflexion' && (
              <g transform="translate(385, 58)">
                <polygon points="0,-28 24,0 0,28 -24,0" fill="#FBBF24" stroke="#0F172A" strokeWidth="3.5" />
                <text x="0" y="5" textAnchor="middle" fontFamily="serif" fontSize="18" fontWeight="900" fill="#0F172A">記</text>
                <text x="0" y="46" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#92400E">
                  Memory Rune
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Right: Bold Comic Speech Panel Explaining Live State */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border-[3px] border-[#0F172A] bg-white p-5 shadow-comic-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-md border-2 border-[#0F172A] px-2.5 py-0.5 font-mono text-xs font-bold text-white" style={{ backgroundColor: meta.color }}>
                {meta.label} Mode
              </span>
              {(failureInjected || activeRun?.status === 'fail') && (
                <span className="sfx-stamp -rotate-3 rounded-md border-2 border-[#0F172A] bg-[#EF4444] px-2.5 py-0.5 text-lg text-white">
                  {activeRun?.sfx || 'LOOP ALERT!'}
                </span>
              )}
              {activeRun && activeRun.status !== 'fail' && (
                <span className="sfx-stamp rotate-2 rounded-md border-2 border-[#0F172A] bg-[#10B981] px-2.5 py-0.5 text-lg text-white">
                  {activeRun.sfx}
                </span>
              )}
            </div>
            <p className="mt-3 text-[15px] font-medium leading-relaxed text-[#1E293B]">
              {meta.desc}
            </p>
            {activeRun ? (
              <div className="mt-3 rounded-xl border-2 border-[#0F172A] bg-[#FEF3C7] p-3 font-mono text-xs leading-relaxed text-[#0F172A]">
                <div className="font-extrabold">Turn {activeRun.turn} Call:</div>
                <div className="mt-0.5 break-all text-[#B45309]">{activeRun.call}</div>
                <div className="mt-2 font-extrabold">Harness Output:</div>
                <div className={`mt-0.5 ${activeRun.status === 'fail' ? 'text-[#BE123C]' : 'text-[#047857]'}`}>
                  {activeRun.obs}
                </div>
              </div>
            ) : (
              <div className="mt-3 rounded-xl border-2 border-[#0F172A] bg-[#E0F2FE] p-3 text-sm font-medium text-[#0C4A6E]">
                Click <strong>Replay recorded_run</strong> below to watch <code>qwen2.5:3b</code> hit the calculator error 4 times before repairing to <code>0.9 ** 3</code>!
              </div>
            )}
          </div>
        </div>
      </div>
    </ThreeViewport>
  );
};
