import React, { useState } from 'react';

const STAGES = [
  { id: 'pretrain', label: '1. Pretrain', bg: '#BAE6FD', data: 'Trillions of raw web/code tokens', signal: 'Next-token prediction loss', out: 'Base Model (knows facts, poor manners)' },
  { id: 'midtrain', label: '2. Midtrain', bg: '#DDD6FE', data: 'Code, math, long-context mix', signal: 'Domain next-token loss', out: 'Stronger reasoning & repo fluency' },
  { id: 'sft', label: '3. SFT', bg: '#FDE68A', data: 'Gold (Prompt → Assistant / Tool JSON)', signal: 'Loss ONLY on agent output tokens!', out: 'Follows chat & tool formats' },
  { id: 'rlhf', label: '4a. RLHF / PPO', bg: '#FECDD3', data: 'Human rankings → Reward Model', signal: 'Reward − β·KL (needs Value Critic)', out: 'Helpful, safe, natural tone' },
  { id: 'dpo', label: '4b. DPO', bg: '#FED7AA', data: 'Winner vs Loser pairs', signal: 'Direct pair loss (no RM / no PPO!)', out: 'Simpler offline preference tuning' },
  { id: 'grpo', label: '4c. GRPO / RLVR', bg: '#A7F3D0', data: 'G sampled rollouts + Unit Tests', signal: 'Relative group advantage (no critic!)', out: 'Sharp coding, math & tool mastery' },
];

export const AlignmentDiagram: React.FC = () => {
  const [selected, setSelected] = useState('grpo');
  const stage = STAGES.find((s) => s.id === selected) || STAGES[0];

  return (
    <div className="space-y-4">
      <svg viewBox="0 0 760 220" className="w-full rounded-2xl border-[3px] border-[#0F172A] bg-[#FFFBEB] p-2" aria-label="Model alignment pipeline diagram">
        <defs>
          <marker id="alignArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#0F172A" />
          </marker>
        </defs>

        {/* Flow arrows aligned to exact box centers (43, 109, 175) */}
        <g stroke="#0F172A" strokeWidth="3.5" fill="none" markerEnd="url(#alignArrow)">
          <line x1="148" y1="109" x2="176" y2="109" />
          <line x1="308" y1="109" x2="336" y2="109" />
          <path d="M 468 109 C 500 109, 500 43, 531 43" />
          <line x1="468" y1="109" x2="531" y2="109" />
          <path d="M 468 109 C 500 109, 500 175, 531 175" />
        </g>

        {/* Sequential stages 1–3 */}
        {STAGES.slice(0, 3).map((st, idx) => {
          const x = 20 + idx * 160;
          const active = selected === st.id;
          return (
            <g
              key={st.id}
              role="button"
              tabIndex={0}
              aria-label={`Inspect ${st.label}`}
              onClick={() => setSelected(st.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelected(st.id);
                }
              }}
              style={{ cursor: 'pointer' }}
            >
              <rect x={x} y="75" width="128" height="68" rx="14" fill={st.bg} stroke="#0F172A" strokeWidth={active ? 4.5 : 3} />
              <text x={x + 64} y="109" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontSize="15" fontWeight="700" fill="#0F172A">
                {st.label}
              </text>
              <text x={x + 64} y="128" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#334155">
                Inspect
              </text>
            </g>
          );
        })}

        {/* Parallel alignment tracks 4a–4c */}
        {STAGES.slice(3).map((st, idx) => {
          const y = 16 + idx * 66;
          const active = selected === st.id;
          return (
            <g
              key={st.id}
              role="button"
              tabIndex={0}
              aria-label={`Inspect ${st.label}`}
              onClick={() => setSelected(st.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelected(st.id);
                }
              }}
              style={{ cursor: 'pointer' }}
            >
              <rect x="535" y={y} width="205" height="54" rx="12" fill={st.bg} stroke="#0F172A" strokeWidth={active ? 4.5 : 3} />
              <text x="637" y={y + 26} textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontSize="15" fontWeight="700" fill="#0F172A">
                {st.label}
              </text>
              <text x="637" y={y + 43} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#334155">
                Inspect
              </text>
            </g>
          );
        })}
      </svg>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border-[3px] border-[#0F172A] p-5 shadow-[3px_3px_0px_#0F172A] md:grid-cols-3" style={{ backgroundColor: stage.bg }}>
        <div>
          <div className="font-mono text-xs font-bold uppercase text-[#0F172A]">Input Data</div>
          <div className="mt-1 text-base font-bold text-[#0F172A]">{stage.data}</div>
        </div>
        <div>
          <div className="font-mono text-xs font-bold uppercase text-[#0F172A]">Learning Signal</div>
          <div className="mt-1 text-base font-bold text-[#0F172A]">{stage.signal}</div>
        </div>
        <div>
          <div className="font-mono text-xs font-bold uppercase text-[#0F172A]">Outcome</div>
          <div className="mt-1 text-base font-bold text-[#0F172A]">{stage.out}</div>
        </div>
      </div>
    </div>
  );
};
