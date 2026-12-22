import React from 'react';

const TIMELINE = [
  { year: '1973', title: 'Actor Model', note: 'Message-passing independent entities', bg: '#BAE6FD' },
  { year: '1980', title: 'Contract Net', note: 'Manager announces → workers bid & run', bg: '#FDE68A' },
  { year: '1986', title: 'Society of Mind', note: 'Simple modules → emergent intelligence', bg: '#A7F3D0' },
  { year: '1991*', title: 'Maes', note: 'Bottom-up situated agents', bg: '#DDD6FE' },
  { year: '1995', title: 'AIMA & W+J', note: 'Observe→Act + 4 autonomy dials', bg: '#FECDD3' },
  { year: '2026', title: 'LLM Agents', note: 'Model + Tools + Memory + Harness', bg: '#FBBF24' },
];

export const HistoryDiagram: React.FC = () => (
  <div className="rounded-2xl border-[3px] border-[#0F172A] bg-[#FFFBEB] p-5 shadow-[3px_3px_0px_#0F172A]">
    <div className="mb-4 font-mono text-xs font-bold uppercase text-[#92400E]">
      50+ Years of Agent Architecture Lineage (lectures/01a-history-of-agents.md)
    </div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {TIMELINE.map((item) => (
        <div key={item.year} className="rounded-xl border-[2.5px] border-[#0F172A] p-4 shadow-[2px_2px_0px_#0F172A]" style={{ backgroundColor: item.bg }}>
          <div className="font-comic text-2xl text-[#0F172A]">{item.year}</div>
          <div className="font-display text-base font-bold text-[#0F172A]">{item.title}</div>
          <p className="mt-1 text-sm font-medium text-[#1E293B]">{item.note}</p>
        </div>
      ))}
    </div>
  </div>
);
