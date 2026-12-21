import React, { useState } from 'react';

const TOKENS = ['The', 'class', 'was', 'about', 'agents'];

// Exact causal softmax weights computed straight from lectures/02a-transformer-worked-example.md
// Rows 0..3: K=[0,2,0,1], Q=[1,0,2,1]; Row 4 (agents): Q=4, K=[0,2,0,1,0], sqrt(d_k)=1
const ATTENTION_WEIGHTS: number[][] = [
  [100.0, 0, 0, 0, 0],
  [50.0, 50.0, 0, 0, 0],
  [1.76, 96.47, 1.76, 0, 0],
  [8.26, 61.03, 8.26, 22.45, 0],
  [0.03, 98.1, 0.03, 1.8, 0.03],
];

export const AttentionDiagram: React.FC = () => {
  const [queryIdx, setQueryIdx] = useState(3); // Default to "about" (exact 02a worked step!)
  const weights = ATTENTION_WEIGHTS[queryIdx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase text-[#0369A1]">
          Exact 02a Toy Causal Self-Attention (click any Query token):
        </span>
        <div className="flex flex-wrap gap-2">
          {TOKENS.map((tok, i) => (
            <button
              key={tok}
              onClick={() => setQueryIdx(i)}
              className={`comic-btn rounded-lg px-3 py-1 font-mono text-sm font-bold ${
                queryIdx === i ? 'bg-[#0284C7] text-white' : 'bg-white text-[#0F172A]'
              }`}
            >
              {i + 1}. {tok}
            </button>
          ))}
        </div>
      </div>

      {/* Crisp Interactive Attention Architecture SVG */}
      <svg viewBox="0 0 760 250" className="w-full rounded-2xl border-[3px] border-[#0F172A] bg-[#FFFBEB] p-2">
        {/* KV Cache bracket aligned to exact card stride (x=42+i*142, w=108) */}
        {queryIdx > 0 && (
          <g>
            <rect
              x="36"
              y="18"
              width={queryIdx * 142 - 22}
              height="34"
              rx="8"
              fill="#D1FAE5"
              stroke="#059669"
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />
            <text
              x={36 + (queryIdx * 142 - 22) / 2}
              y="39"
              textAnchor="middle"
              fontFamily="JetBrains Mono, monospace"
              fontSize="11.5"
              fontWeight="800"
              fill="#065F46"
            >
              {queryIdx === 1 ? 'KV CACHE' : 'REUSED FROM KV CACHE (K, V)'}
            </text>
          </g>
        )}

        {/* Curved Attention Beams from Query token -> Allowed Keys */}
        {TOKENS.map((_, kIdx) => {
          const w = weights[kIdx];
          const x1 = 96 + queryIdx * 142;
          const x2 = 96 + kIdx * 142;
          if (kIdx > queryIdx) return null;
          const midY = 128 - Math.abs(queryIdx - kIdx) * 15;
          const strokeW = Math.max(2, (w / 100) * 12);
          return (
            <path
              key={kIdx}
              d={`M ${x1} 170 Q ${(x1 + x2) / 2} ${midY} ${x2} 112`}
              fill="none"
              stroke={w > 40 ? '#E11D48' : '#0284C7'}
              strokeWidth={strokeW}
              strokeOpacity={Math.max(0.28, w / 90)}
              strokeLinecap="round"
            />
          );
        })}

        {/* Key / Value Token Cards (Top Row) */}
        {TOKENS.map((tok, i) => {
          const x = 42 + i * 142;
          const w = weights[i];
          const isMasked = i > queryIdx;
          return (
            <g key={`kv-${tok}`}>
              <rect
                x={x}
                y="62"
                width="108"
                height="50"
                rx="10"
                fill={isMasked ? '#E2E8F0' : w > 40 ? '#FECDD3' : '#BAE6FD'}
                stroke="#0F172A"
                strokeWidth="3"
                strokeDasharray={isMasked ? '6 4' : 'none'}
              />
              <text x={x + 54} y="83" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontSize="15" fontWeight="700" fill={isMasked ? '#64748B' : '#0F172A'}>
                {tok}
              </text>
              <text x={x + 54} y="102" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="800" fill={isMasked ? '#64748B' : w > 40 ? '#9F1239' : '#0369A1'}>
                {isMasked ? 'MASKED ✗' : `wt: ${w.toFixed(1)}%`}
              </text>
            </g>
          );
        })}

        {/* Query Row (Bottom) — accessible buttons */}
        {TOKENS.map((tok, i) => {
          const x = 42 + i * 142;
          const active = i === queryIdx;
          return (
            <g
              key={`q-${tok}`}
              role="button"
              tabIndex={0}
              aria-label={`Select query token ${tok}`}
              onClick={() => setQueryIdx(i)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setQueryIdx(i);
                }
              }}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={x}
                y="172"
                width="108"
                height="48"
                rx="10"
                fill={active ? '#0284C7' : '#FFFDF7'}
                stroke="#0F172A"
                strokeWidth={active ? '4' : '2.5'}
              />
              <text x={x + 54} y="195" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontSize="14" fontWeight="700" fill={active ? '#FFFFFF' : '#0F172A'}>
                {active ? `Q: "${tok}"` : tok}
              </text>
              <text x={x + 54} y="211" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill={active ? '#BAE6FD' : '#64748B'}>
                {active ? 'Active Query' : 'Click'}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Plain-English Pipeline Summary */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 font-mono text-xs font-bold">
        {[
          { step: '1. Q · Kᵀ', sub: 'Match score', bg: '#BAE6FD' },
          { step: '2. / √d + Mask', sub: 'Scale & hide future', bg: '#FDE68A' },
          { step: '3. Softmax', sub: 'Weights sum to 100%', bg: '#FECDD3' },
          { step: '4. × V + x', sub: 'Blend + residual add', bg: '#A7F3D0' },
        ].map((box) => (
          <div key={box.step} className="rounded-xl border-2 border-[#0F172A] px-3 py-2 text-center" style={{ backgroundColor: box.bg }}>
            <div className="text-[#0F172A]">{box.step}</div>
            <div className="font-sans text-[12px] font-semibold text-[#334155]">{box.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
