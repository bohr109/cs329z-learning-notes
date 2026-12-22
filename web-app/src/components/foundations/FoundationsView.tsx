import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Clock, Layers, PlusCircle, Sparkles, XCircle } from 'lucide-react';
import { FOUNDATION_CATEGORIES, FOUNDATION_TOPICS } from '../../data/foundations/registry';
import { useProgress } from '../../store/progressStore';
import { GlassScroll } from '../common/GlassScroll';
import { MathBlock } from '../common/MathBlock';
import { FoundationDiagram } from './diagrams/diagramRegistry';

interface FoundationsViewProps {
  onBack: () => void;
  initialTopicId?: string;
}

export const FoundationsView: React.FC<FoundationsViewProps> = ({ onBack, initialTopicId }) => {
  const { setMentorMessage, addXp } = useProgress();
  const [category, setCategory] = useState<string>('ALL');
  const [selectedId, setSelectedId] = useState<string>(initialTopicId || FOUNDATION_TOPICS[0].id);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);

  const visibleTopics =
    category === 'ALL'
      ? FOUNDATION_TOPICS
      : FOUNDATION_TOPICS.filter((t) => t.category === category);
  const topic =
    visibleTopics.find((t) => t.id === selectedId) || visibleTopics[0] || FOUNDATION_TOPICS[0];

  // Sync when caller switches topic via GlobalSearchDrawer while mounted
  useEffect(() => {
    if (initialTopicId) {
      setCategory('ALL');
      setSelectedId(initialTopicId);
    }
  }, [initialTopicId]);

  // Persist completed quick-checks in localStorage so XP cannot be farmed on remount
  const [xpAwarded, setXpAwarded] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem('toad_sage_foundation_checks_v1') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    setQuizChoice(null);
    setMentorMessage({
      state: 'intel_gathering',
      tag: 'FOUNDATIONS BRIDGE',
      headline: topic.title,
      body: topic.tagline,
    });
  }, [topic, setMentorMessage]);

  const handleAnswer = (i: number) => {
    if (quizChoice !== null) return;
    setQuizChoice(i);
    if (i === topic.quickCheck.correctIndex) {
      if (!xpAwarded[topic.id]) {
        const next = { ...xpAwarded, [topic.id]: true };
        setXpAwarded(next);
        try {
          localStorage.setItem('toad_sage_foundation_checks_v1', JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
        addXp(60, `Mastered ${topic.shortTitle}!`);
      }
      setMentorMessage({
        state: 'triumph',
        tag: '+60 XP CHECK',
        headline: `Nailed ${topic.shortTitle}!`,
        body: 'Solid first-principles intuition. Jump back to the 6 Arcs anytime to see this in production.',
      });
    } else {
      setMentorMessage({
        state: 'genjutsu_warning',
        tag: 'TRY AGAIN',
        headline: 'Missed the subtle detail.',
        body: 'Check the explanation card below — it nails the exact distinction.',
      });
    }
  };

  return (
    <main className="mx-auto w-full max-w-[1640px] space-y-8 px-5 pb-40 pt-7 lg:px-10">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            onClick={onBack}
            className="comic-btn mb-3 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 font-display text-sm font-bold text-[#0F172A]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to World Map
          </button>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#0F172A] bg-[#7C3AED] px-3 py-1 font-mono text-xs font-bold uppercase text-white">
              <Layers className="h-4 w-4" /> Modular Foundations Library
            </span>
            <span className="rounded-lg border-2 border-[#0F172A] bg-[#FDE68A] px-3 py-1 font-mono text-xs font-bold text-[#0F172A]">
              28/28 Lectures &amp; Companions + Cross-Course Bridges
            </span>
          </div>
          <h1 className="mt-2 font-comic text-5xl text-[#0F172A] sm:text-6xl">
            Attention, Alignment &amp; Core Foundations
          </h1>
          <p className="mt-1 max-w-3xl text-base font-medium text-[#334155]">
            Clear, newbie-friendly deep dives into topics CS329Z borrows from other courses (Attention, KV Cache, RLHF/DPO/GRPO) plus the 4 foundations companion guides (01a, 02a, 02b, 03a). Plug-and-play registry so you can drop in new topics anytime!
          </p>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="flex flex-wrap items-center gap-2">
        {['ALL', ...FOUNDATION_CATEGORIES].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`comic-btn rounded-xl px-4 py-2 font-mono text-xs font-bold ${
              category === cat ? 'bg-[#0F172A] text-[#FBBF24]' : 'bg-white text-[#0F172A]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 2-Column Modular Hub */}
      <div className="grid grid-cols-1 gap-7 xl:grid-cols-[310px_minmax(0,1fr)]">
        {/* Left Topic Selector Rail */}
        <aside className="space-y-3">
          {visibleTopics.map((t) => {
            const active = t.id === topic.id;
            return (
              <button
                key={t.id}
                onClick={() => setSelectedId(t.id)}
                className={`comic-btn flex w-full items-center gap-3 rounded-2xl p-4 text-left ${
                  active ? 'ring-4 ring-[#F59E0B]' : ''
                }`}
                style={{ backgroundColor: active ? t.softBg : '#FFFDF7' }}
              >
                <span
                  className="font-kanji flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#0F172A] bg-white text-2xl"
                  style={{ color: t.accentColor }}
                >
                  {t.kanji}
                </span>
                <div className="min-w-0">
                  <div className="font-mono text-[11px] font-bold uppercase text-[#475569]">
                    {t.category}
                  </div>
                  <div className="truncate font-display text-base font-bold text-[#0F172A]">
                    {t.shortTitle}
                  </div>
                  <div className="mt-0.5 inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#475569]">
                    <Clock className="h-3 w-3" /> {t.readMinutes} min
                  </div>
                </div>
              </button>
            );
          })}

          {/* Extensibility Callout Card */}
          <div className="rounded-2xl border-[2.5px] border-dashed border-[#0F172A]/50 bg-[#FEF0D4] p-4">
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#92400E]">
              <PlusCircle className="h-4 w-4" /> Extend Anytime
            </div>
            <p className="mt-1 text-xs font-medium leading-relaxed text-[#334155]">
              Add a file in <code>src/data/foundations/topics/</code> and append it to{' '}
              <code>registry.ts</code>. It auto-appears here and in Global Search!
            </p>
          </div>
        </aside>

        {/* Right Topic Content Stage */}
        <AnimatePresence mode="wait">
          <motion.div
            key={topic.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24 }}
            className="space-y-6 min-w-0"
          >
            <GlassScroll
              accent={
                topic.category === 'Transformer Internals'
                  ? 'cyan'
                  : topic.category === 'Alignment & Post-Training'
                  ? 'crimson'
                  : topic.category === 'Inference & Decoding'
                  ? 'emerald'
                  : topic.category === 'Agent History'
                  ? 'amber'
                  : 'purple'
              }
              className="space-y-5"
            >
              {topic.badge === 'CROSS-COURSE BRIDGE' && (
                <div className="rounded-xl border-2 border-[#0F172A] bg-[#FEF3C7] px-3.5 py-2 font-mono text-xs font-bold text-[#92400E]">
                  Cross-course prerequisite bridge — supplements CS329Z lectures with background commonly covered in CS224N / CS336.
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-md border-2 border-[#0F172A] px-2.5 py-0.5 font-mono text-xs font-bold text-white"
                    style={{ backgroundColor: topic.accentColor }}
                  >
                    {topic.badge}
                  </span>
                  <span className="rounded-md border-2 border-[#0F172A] bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-[#0F172A]">
                    {topic.category}
                  </span>
                </div>
                <h2 className="mt-2 font-comic text-4xl text-[#0F172A] sm:text-5xl">
                  {topic.title}
                </h2>
                <p className="mt-1 font-display text-lg font-semibold text-[#475569]">
                  {topic.tagline}
                </p>
              </div>

              {/* Newbie Analogy Box */}
              <div className="rounded-2xl border-[3px] border-[#0F172A] p-5 shadow-[3px_3px_0px_#0F172A]" style={{ backgroundColor: topic.softBg }}>
                <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[#0F172A]">
                  <Sparkles className="h-4 w-4" /> ELI5 / Newbie Analogy: {topic.newbieAnalogy.title}
                </div>
                <p className="mt-2 text-base font-medium leading-relaxed text-[#0F172A]">
                  {topic.newbieAnalogy.body}
                </p>
              </div>

              {/* Clean Interactive Architecture Diagram */}
              <div>
                <h3 className="mb-3 font-comic text-2xl text-[#0F172A]">Interactive Architecture Diagram</h3>
                <FoundationDiagram diagramId={topic.diagramId} />
              </div>

              {/* Step-by-Step Plain-English Breakdown */}
              <div className="space-y-3">
                <h3 className="font-comic text-2xl text-[#0F172A]">Step-by-Step Breakdown</h3>
                {topic.steps.map((st, idx) => (
                  <div key={idx} className="rounded-xl border-2 border-[#0F172A] bg-white p-4">
                    <div className="font-display text-base font-bold text-[#0F172A]">{st.title}</div>
                    <p className="mt-1 text-[15px] leading-relaxed text-[#1E293B]">{st.plainEnglish}</p>
                    {st.example && (
                      <div className="mt-2 rounded-lg border border-[#0F172A]/30 bg-[#FEF3C7] px-3 py-2 font-mono text-xs font-semibold text-[#78350F]">
                        Example: {st.example}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {topic.formula && (
                <div className="space-y-1.5">
                  <MathBlock tex={topic.formula} display />
                  {topic.formulaLabel && (
                    <p className="text-center font-mono text-xs font-bold text-[#475569]">
                      {topic.formulaLabel}
                    </p>
                  )}
                </div>
              )}

              {topic.table && (
                <div className="overflow-x-auto rounded-xl border-[3px] border-[#0F172A] shadow-[3px_3px_0px_#0F172A]">
                  <table className="w-full text-left text-sm">
                    <caption className="bg-[#0F172A] px-4 py-2.5 text-left font-mono text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
                      {topic.table.caption}
                    </caption>
                    <thead className="border-b-[3px] border-[#0F172A] bg-[#FEF0D4] font-display font-bold text-[#0F172A]">
                      <tr>
                        {topic.table.headers.map((h) => (
                          <th key={h} className="px-4 py-3">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-[#0F172A]/15 bg-white">
                      {topic.table.rows.map((row, ri) => (
                        <tr key={ri} className="hover:bg-[#FFF7E8]">
                          {row.map((cell, ci) => (
                            <td key={ci} className={`px-4 py-3 text-[15px] ${ci === 0 ? 'font-bold text-[#0F172A]' : 'text-[#334155]'}`}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Quick Check Mini-Quiz */}
              <div className="rounded-2xl border-[3px] border-[#0F172A] bg-[#E0F2FE] p-5 shadow-[3px_3px_0px_#0F172A]">
                <div className="font-mono text-xs font-bold uppercase text-[#0369A1]">
                  Quick Concept Check (+60 XP)
                </div>
                <p className="mt-1.5 font-display text-base font-bold text-[#0F172A]">
                  {topic.quickCheck.question}
                </p>
                <div className="mt-3 space-y-2">
                  {topic.quickCheck.options.map((opt, idx) => {
                    const picked = quizChoice === idx;
                    const right = idx === topic.quickCheck.correctIndex;
                    let cls = 'bg-white text-[#0F172A] hover:bg-[#FEF3C7]';
                    if (quizChoice !== null) {
                      if (right) cls = 'bg-[#A7F3D0] text-[#065F46]';
                      else if (picked) cls = 'bg-[#FECDD3] text-[#9F1239]';
                    }
                    return (
                      <button
                        key={idx}
                        onClick={() => handleAnswer(idx)}
                        disabled={quizChoice !== null}
                        className={`comic-btn flex w-full items-center gap-2.5 rounded-xl px-4 py-3 text-left text-[15px] font-semibold ${cls}`}
                      >
                        {quizChoice !== null && right && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                        {quizChoice !== null && picked && !right && <XCircle className="h-4 w-4 shrink-0" />}
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
                {quizChoice !== null && (
                  <p className="mt-3 rounded-lg border-2 border-[#0F172A] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0F172A]">
                    {topic.quickCheck.explanation}
                  </p>
                )}
              </div>

              {/* Source Transparency Note */}
              <div className="space-y-2 border-t-2 border-dashed border-[#0F172A]/20 pt-4">
                <p className="text-xs font-medium text-[#475569]">{topic.sourceNote}</p>
                <div className="flex flex-wrap gap-2">
                  {topic.repoRefs.map((ref) => (
                    <span key={ref} className="rounded-md border border-[#0F172A]/30 bg-[#FEF0D4] px-2.5 py-1 font-mono text-xs font-semibold text-[#334155]">
                      repo: {ref}
                    </span>
                  ))}
                </div>
              </div>
            </GlassScroll>
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
};
