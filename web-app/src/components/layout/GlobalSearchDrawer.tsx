import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ExternalLink, Search, X } from 'lucide-react';
import { ARCS } from '../../data/arcs';
import { FIELD_SCROLLS } from '../../data/fieldScrolls';
import { FOUNDATION_TOPICS } from '../../data/foundations/registry';
import { ArcId } from '../../types/dojo';

interface GlobalSearchDrawerProps {
  open: boolean;
  onClose: () => void;
  onSelectArc: (arcId: ArcId) => void;
  onSelectFoundation?: (topicId: string) => void;
}

const GLOSSARY_QUICK = [
  { term: 'ReAct', def: 'Interleaving Thought, Action, and Observation so reasoning stays grounded in live tool feedback.' },
  { term: 'Reflexion', def: 'Verbal RL: convert execution failure feedback into episodic lessons for the next trial.' },
  { term: 'ReWOO', def: 'Plan tool calls up front before running them in parallel.' },
  { term: 'CodeAct', def: 'Unify agent actions into executable Python code instead of JSON calls.' },
  { term: 'pass@k vs pass^k', def: 'pass@k = at least 1 of k succeeds; pass^k = ALL k succeed.' },
  { term: 'RRF', def: 'Reciprocal Rank Fusion: merges BM25 and dense ranked lists by 1/(k + rank).' },
  { term: 'CaMeL', def: 'Capability-based dual-LLM barrier stopping untrusted data from steering tools.' },
  { term: 'MAST', def: 'UC Berkeley taxonomy of multi-agent failures.' },
  { term: 'GEPA', def: 'Reflective prompt evolution with Pareto selection.' },
  { term: 'GRPO', def: 'Group Relative Policy Optimization without a separate value critic.' },
  { term: 'PrivacyLens', def: 'Tests contextual privacy in actions rather than Q&A quizzes.' },
  { term: 'GUM', def: 'General User Models inferred from always-on computer use.' },
];

export const GlobalSearchDrawer: React.FC<GlobalSearchDrawerProps> = ({ open, onClose, onSelectArc, onSelectFoundation }) => {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const matchingArcs = useMemo(
    () => ARCS.filter((a) => !q || a.title.toLowerCase().includes(q) || a.subtitle.toLowerCase().includes(q)),
    [q]
  );
  const matchingFoundations = useMemo(
    () =>
      FOUNDATION_TOPICS.filter(
        (t) =>
          !q ||
          t.title.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.tagline.toLowerCase().includes(q)
      ),
    [q]
  );
  const matchingScrolls = useMemo(
    () => FIELD_SCROLLS.filter((s) => !q || s.title.toLowerCase().includes(q) || s.jiraiyaNote.toLowerCase().includes(q)).slice(0, 8),
    [q]
  );
  const matchingGlossary = useMemo(
    () => GLOSSARY_QUICK.filter((g) => !q || g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q)),
    [q]
  );

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Scroll Search">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-[#0F172A]/60 backdrop-blur-sm" />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-lg flex-col border-l-[4px] border-[#0F172A] bg-[#FFF6E5] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b-[3px] border-[#0F172A] bg-[#FEF0D4] p-4">
              <Search className="h-5 w-5 text-[#0F172A]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Arcs, papers, MAST, pass^k, CaMeL..."
                className="flex-1 bg-transparent text-base font-semibold text-[#0F172A] placeholder:text-[#64748B] focus:outline-none"
              />
              <button onClick={onClose} aria-label="Close search" className="comic-btn rounded-lg bg-white p-1.5 text-[#0F172A]">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-5">
              <div>
                <h3 className="mb-2 font-comic text-xl text-[#0F172A]">Training Arcs ({matchingArcs.length})</h3>
                <div className="space-y-2">
                  {matchingArcs.map((arc) => (
                    <button
                      key={arc.id}
                      onClick={() => { onSelectArc(arc.id); onClose(); }}
                      className="comic-btn flex w-full items-center justify-between rounded-xl bg-white p-3.5 text-left"
                    >
                      <div>
                        <span className="font-mono text-xs font-extrabold" style={{ color: arc.themeColor }}>ARC 0{arc.number}</span>
                        <div className="font-display text-base font-bold text-[#0F172A]">{arc.title}</div>
                        <div className="text-xs text-[#475569]">{arc.subtitle}</div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#0F172A]" />
                    </button>
                  ))}
                </div>
              </div>

              {onSelectFoundation && matchingFoundations.length > 0 && (
                <div>
                  <h3 className="mb-2 font-comic text-xl text-[#0F172A]">Foundations &amp; Bridges ({matchingFoundations.length})</h3>
                  <div className="space-y-2">
                    {matchingFoundations.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => { onSelectFoundation(t.id); onClose(); }}
                        className="comic-btn flex w-full items-center justify-between rounded-xl bg-white p-3.5 text-left"
                      >
                        <div>
                          <span className="font-mono text-xs font-bold" style={{ color: t.accentColor }}>{t.category}</span>
                          <div className="font-display text-base font-bold text-[#0F172A]">{t.title}</div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-[#0F172A]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="mb-2 font-comic text-xl text-[#0F172A]">Concept Glossary ({matchingGlossary.length})</h3>
                <div className="space-y-2">
                  {matchingGlossary.map((g) => (
                    <div key={g.term} className="rounded-xl border-2 border-[#0F172A] bg-white p-3">
                      <span className="font-mono text-sm font-extrabold text-[#0284C7]">{g.term}</span>
                      <p className="mt-0.5 text-sm text-[#334155]">{g.def}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 font-comic text-xl text-[#0F172A]">Verified Field Scrolls ({matchingScrolls.length})</h3>
                <div className="space-y-2">
                  {matchingScrolls.map((s) => (
                    <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" className="comic-btn flex items-start justify-between gap-2 rounded-xl bg-[#FEF3C7] p-3">
                      <div>
                        <div className="text-sm font-bold text-[#0F172A]">{s.title}</div>
                        <div className="mt-0.5 font-mono text-xs font-semibold text-[#78350F]">{s.authorsOrOrg} · {s.year}</div>
                      </div>
                      <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-[#92400E]" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
