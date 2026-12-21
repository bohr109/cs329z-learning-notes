import React, { useState } from 'react';

export const RagMarginDiagram: React.FC = () => {
  const [mode, setMode] = useState<'hard' | 'marginal'>('marginal');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setMode('hard')}
          className={`comic-btn rounded-xl px-4 py-2 font-display text-sm font-bold ${mode === 'hard' ? 'bg-[#E11D48] text-white' : 'bg-white text-[#0F172A]'}`}
        >
          Hard Top-1 Selection (Naive)
        </button>
        <button
          onClick={() => setMode('marginal')}
          className={`comic-btn rounded-xl px-4 py-2 font-display text-sm font-bold ${mode === 'marginal' ? 'bg-[#7C3AED] text-white' : 'bg-white text-[#0F172A]'}`}
        >
          Soft Marginalization (Classic RAG)
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {[
          { name: 'Passage 1 (p(z|x) = 0.6)', thu: '0.42', wed: '0.18', active: true, bg: '#BAE6FD' },
          { name: 'Passage 2 (p(z|x) = 0.3)', thu: '0.15', wed: '0.00', active: mode === 'marginal', bg: '#FDE68A' },
          { name: 'Passage 3 (p(z|x) = 0.1)', thu: '0.00', wed: '0.09', active: mode === 'marginal', bg: '#A7F3D0' },
        ].map((p) => (
          <div
            key={p.name}
            className={`rounded-xl border-[3px] border-[#0F172A] p-4 transition-opacity ${p.active ? 'opacity-100 shadow-[3px_3px_0px_#0F172A]' : 'opacity-35 grayscale'}`}
            style={{ backgroundColor: p.bg }}
          >
            <div className="font-mono text-xs font-bold text-[#0F172A]">{p.name}</div>
            <div className="mt-1 text-[11px] font-semibold text-[#475569]">Weighted joint: p(z|x) × p(y|x,z)</div>
            <div className="mt-2 flex justify-between font-mono text-sm font-bold">
              <span>Thu 9am:</span><span>{p.thu}</span>
            </div>
            <div className="flex justify-between font-mono text-sm font-bold">
              <span>Wednesday:</span><span>{p.wed}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border-[3px] border-[#0F172A] bg-white p-4 font-mono text-sm font-bold text-[#0F172A]">
        {mode === 'marginal' ? (
          <span>
            SUM p(y|x): <span className="text-[#0284C7]">Thursday 9am = 0.57</span> · <span className="text-[#059669]">Wednesday = 0.27</span> (other: 0.16) → if true answer is Wednesday, Passage 3’s posterior jumps from 0.10 to 0.33!
          </span>
        ) : (
          <span className="text-[#BE123C]">
            HARD TOP-1 drops Passages 2 &amp; 3 — Passage 3 gets ZERO direct gradient signal even when it holds the right answer!
          </span>
        )}
      </div>
    </div>
  );
};
