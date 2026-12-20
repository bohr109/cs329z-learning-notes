import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { ThreeViewport } from '../ThreeViewport';
import { useProgress } from '../../../store/progressStore';

type Topology = 'single' | 'orchestrator' | 'debate' | 'handoff';

const TOPOLOGY_META: Record<
  Topology,
  { label: string; color: string; tokenMult: string; coordRisk: string; desc: string }
> = {
  single: { label: 'Single Agent', color: '#0284C7', tokenMult: '1.0×', coordRisk: 'None', desc: 'One strong agent with shared context and zero handoff drift.' },
  orchestrator: { label: 'Orchestrator', color: '#7C3AED', tokenMult: '15.0×', coordRisk: 'Medium', desc: 'Parallel clean-window Shadow Clones + independent merge verifier.' },
  debate: { label: 'Debate', color: '#D97706', tokenMult: '6.5×', coordRisk: 'Conformity', desc: 'Blind drafts first, then critique—watch sycophancy collapse!' },
  handoff: { label: 'Peer Handoff', color: '#059669', tokenMult: '4.2×', coordRisk: 'Cycles', desc: 'Direct ownership transfer between specialists with cycle guards.' },
};

export const ShadowCloneSwarm3D: React.FC = () => {
  const { setMentorMessage } = useProgress();
  const [topology, setTopology] = useState<Topology>('orchestrator');
  const [driftInjected, setDriftInjected] = useState(false);

  const meta = TOPOLOGY_META[topology];

  const selectTopo = (t: Topology) => {
    setTopology(t);
    setMentorMessage({
      state: t === 'orchestrator' ? 'intel_gathering' : 'sage_teaching',
      tag: TOPOLOGY_META[t].label.toUpperCase(),
      headline: TOPOLOGY_META[t].desc,
      body: 'Separate code worktrees AND mutable test databases, or clones will wreck each other.',
    });
  };

  return (
    <ThreeViewport
      title="Shadow Clone Formation Board (Multi-Agent)"
      telemetry={
        <>
          <span className="rounded-lg border-2 border-[#0F172A] bg-[#FEF3C7] px-3 py-1 font-mono text-xs font-bold text-[#92400E]">
            Token Tax: {meta.tokenMult}
          </span>
          <span className={`rounded-lg border-2 border-[#0F172A] px-3 py-1 font-mono text-xs font-bold ${driftInjected ? 'bg-[#E11D48] text-white' : 'bg-white text-[#0F172A]'}`}>
            Risk: {driftInjected ? 'CASCADING!' : meta.coordRisk}
          </span>
        </>
      }
      controls={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {(['single', 'orchestrator', 'debate', 'handoff'] as Topology[]).map((t) => (
              <button
                key={t}
                onClick={() => selectTopo(t)}
                className={`comic-btn rounded-xl px-4 py-1.5 font-display text-sm font-bold ${
                  topology === t ? 'text-white' : 'bg-white text-[#0F172A]'
                }`}
                style={topology === t ? { backgroundColor: TOPOLOGY_META[t].color } : undefined}
              >
                {TOPOLOGY_META[t].label}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              const next = !driftInjected;
              setDriftInjected(next);
              if (next) {
                setMentorMessage({
                  state: 'genjutsu_warning',
                  tag: 'MAST CASCADE',
                  headline: topology === 'orchestrator' ? 'Shared DB wiped mid-test!' : 'Inter-agent cascade triggered!',
                  body: 'From field-notes/worktree-test-database-isolation.md: separate Git dirs do NOT isolate shared databases.',
                });
              }
            }}
            className={`comic-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 font-display text-sm font-bold ${
              driftInjected ? 'bg-[#E11D48] text-white' : 'bg-[#FEF3C7] text-[#0F172A]'
            }`}
          >
            <AlertTriangle className="h-4 w-4" />
            {driftInjected ? 'Cascade Active' : 'Inject Spec / DB Drift'}
          </button>
        </div>
      }
    >
      <div className="flex flex-col items-center">
        <svg viewBox="0 0 680 280" className="w-full max-w-[740px]" aria-label={`${meta.label} topology`}>
          {topology === 'single' && (
            <g>
              <rect x="235" y="95" width="210" height="80" rx="16" fill={driftInjected ? '#FECDD3' : '#BAE6FD'} stroke="#0F172A" strokeWidth="4" />
              <text x="340" y="130" textAnchor="middle" fontFamily="Bangers, sans-serif" fontSize="26" fill="#0F172A">SOLO SHINOBI</text>
              <text x="340" y="156" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="12" fontWeight="700" fill="#1E293B">
                {driftInjected ? 'No verifier caught bug!' : '1.0× tokens · Zero drift'}
              </text>
            </g>
          )}

          {topology === 'orchestrator' && (
            <g>
              {/* Connecting lines */}
              <g stroke={driftInjected ? '#E11D48' : '#0F172A'} strokeWidth="3.5">
                <line x1="340" y1="82" x2="120" y2="145" />
                <line x1="340" y1="82" x2="340" y2="145" />
                <line x1="340" y1="82" x2="560" y2="145" />
                <line x1="120" y1="205" x2="340" y2="232" strokeDasharray="6 4" />
                <line x1="340" y1="205" x2="340" y2="232" strokeDasharray="6 4" />
                <line x1="560" y1="205" x2="340" y2="232" strokeDasharray="6 4" />
              </g>
              <rect x="235" y="20" width="210" height="62" rx="14" fill="#FDE68A" stroke="#0F172A" strokeWidth="4" />
              <text x="340" y="50" textAnchor="middle" fontFamily="Bangers, sans-serif" fontSize="22" fill="#0F172A">LEAD ORCHESTRATOR</text>
              <text x="340" y="69" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#92400E">Splits &amp; assigns locks</text>

              {[
                { x: 30, label: 'CLONE A', sub: 'Worktree 1', bg: driftInjected ? '#FECDD3' : '#BAE6FD' },
                { x: 250, label: 'CLONE B', sub: 'Worktree 2', bg: driftInjected ? '#FECDD3' : '#A7F3D0' },
                { x: 470, label: 'VERIFIER', sub: 'Read-only tests', bg: '#DDD6FE' },
              ].map((c) => (
                <g key={c.label}>
                  <rect x={c.x} y="142" width="180" height="64" rx="14" fill={c.bg} stroke="#0F172A" strokeWidth="3.5" />
                  <text x={c.x + 90} y="170" textAnchor="middle" fontFamily="Bangers, sans-serif" fontSize="21" fill="#0F172A">{c.label}</text>
                  <text x={c.x + 90} y="191" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#1E293B">{c.sub}</text>
                </g>
              ))}

              <rect x="190" y="222" width="300" height="46" rx="12" fill={driftInjected ? '#E11D48' : '#E2E8F0'} stroke="#0F172A" strokeWidth="3.5" />
              <text x="340" y="251" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="13" fontWeight="800" fill={driftInjected ? '#FFFFFF' : '#0F172A'}>
                {driftInjected ? 'KRAK!! SHARED TEST DB WIPED!' : 'Task-Scoped Isolated Databases'}
              </text>
            </g>
          )}

          {topology === 'debate' && (
            <g>
              <g stroke={driftInjected ? '#E11D48' : '#0F172A'} strokeWidth="3.5" strokeDasharray={driftInjected ? 'none' : '7 5'}>
                <line x1="150" y1="100" x2="340" y2="100" />
                <line x1="340" y1="100" x2="530" y2="100" />
                <line x1="150" y1="130" x2="340" y2="205" />
                <line x1="340" y1="130" x2="340" y2="205" />
                <line x1="530" y1="130" x2="340" y2="205" />
              </g>
              {[
                { x: 60, label: 'CRITIC 1', sub: driftInjected ? 'Wrong & loud!' : 'Blind draft A', bg: driftInjected ? '#E11D48' : '#BAE6FD', fg: driftInjected ? '#FFFFFF' : '#0F172A' },
                { x: 250, label: 'CRITIC 2', sub: driftInjected ? 'Caved in!' : 'Blind draft B', bg: driftInjected ? '#FECDD3' : '#A7F3D0', fg: '#0F172A' },
                { x: 440, label: 'CRITIC 3', sub: driftInjected ? 'Also caved!' : 'Blind draft C', bg: driftInjected ? '#FECDD3' : '#DDD6FE', fg: '#0F172A' },
              ].map((c) => (
                <g key={c.label}>
                  <rect x={c.x} y="60" width="180" height="72" rx="14" fill={c.bg} stroke="#0F172A" strokeWidth="3.5" />
                  <text x={c.x + 90} y="92" textAnchor="middle" fontFamily="Bangers, sans-serif" fontSize="22" fill={c.fg}>{c.label}</text>
                  <text x={c.x + 90} y="114" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill={c.fg}>{c.sub}</text>
                </g>
              ))}
              <rect x="225" y="196" width="230" height="58" rx="14" fill="#FDE68A" stroke="#0F172A" strokeWidth="4" />
              <text x="340" y="232" textAnchor="middle" fontFamily="Bangers, sans-serif" fontSize="22" fill="#0F172A">ORACLE / TIE-BREAKER</text>
            </g>
          )}

          {topology === 'handoff' && (
            <g>
              <line x1="210" y1="125" x2="255" y2="125" stroke="#0F172A" strokeWidth="4" />
              <line x1="425" y1="125" x2="470" y2="125" stroke="#0F172A" strokeWidth="4" />
              {driftInjected && (
                <path d="M 555 162 Q 445 245 340 162" fill="none" stroke="#E11D48" strokeWidth="5" strokeDasharray="8 4" />
              )}
              {[
                { x: 30, label: 'INTAKE', sub: 'Classifies', bg: '#BAE6FD' },
                { x: 250, label: 'BILLING', sub: 'Passes ticket', bg: driftInjected ? '#FECDD3' : '#A7F3D0' },
                { x: 470, label: 'REFUND', sub: driftInjected ? 'Bounces back!' : 'Resolves', bg: driftInjected ? '#FECDD3' : '#DDD6FE' },
              ].map((c) => (
                <g key={c.label}>
                  <rect x={c.x} y="88" width="180" height="74" rx="14" fill={c.bg} stroke="#0F172A" strokeWidth="3.5" />
                  <text x={c.x + 90} y="122" textAnchor="middle" fontFamily="Bangers, sans-serif" fontSize="22" fill="#0F172A">{c.label}</text>
                  <text x={c.x + 90} y="144" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#1E293B">{c.sub}</text>
                </g>
              ))}
              {driftInjected && (
                <text x="450" y="232" textAnchor="middle" fontFamily="Bangers, sans-serif" fontSize="24" fill="#E11D48">
                  INFINITE PING-PONG CYCLE!
                </text>
              )}
            </g>
          )}
        </svg>
      </div>
    </ThreeViewport>
  );
};
