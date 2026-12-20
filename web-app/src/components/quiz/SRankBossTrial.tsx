import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Flame,
  RotateCcw,
  Shield,
  Swords,
  Trophy,
  XCircle,
} from 'lucide-react';
import { ArcDefinition, QuizQuestion } from '../../types/dojo';
import { useProgress } from '../../store/progressStore';
import { GlassScroll } from '../common/GlassScroll';

interface SRankBossTrialProps {
  arc: ArcDefinition;
  questions: QuizQuestion[];
}

const FORMAT_BADGE: Record<string, string> = {
  'TRACE FORENSICS': 'bg-[#FB7185] text-[#0F172A]',
  'ARCHITECTURE TRADEOFF': 'bg-[#38BDF8] text-[#0F172A]',
  'MATH & EVAL TRAP': 'bg-[#FBBF24] text-[#0F172A]',
  'SPOT THE HARNESS BUG': 'bg-[#C4B5FD] text-[#0F172A]',
};

export const SRankBossTrial: React.FC<SRankBossTrialProps> = ({ arc, questions }) => {
  const { recordQuizResult, setMentorMessage, setMentorHints, progress } = useProgress();
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [shield, setShield] = useState(100);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = questions[idx];
  const bossHpPct = Math.max(0, Math.round(((questions.length - correctCount) / questions.length) * 100));
  const bestRecord = progress.quizScores[arc.id];

  useEffect(() => {
    if (!finished && q) {
      setMentorHints(`quiz-${q.id}`, q.hints);
    } else {
      setMentorHints(null, null);
    }
    return () => setMentorHints(null, null);
  }, [q, finished, setMentorHints]);

  const handleAnswer = (optId: 'A' | 'B' | 'C' | 'D') => {
    if (selected !== null || !q) return;
    setSelected(optId);
    const isCorrect = optId === q.correctId;
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setStreak((s) => s + 1);
      setMentorMessage({
        state: 'triumph',
        tag: streak + 1 >= 3 ? 'SAGE ×2!' : 'DIRECT HIT!',
        headline: `Nice! ${arc.bossName} takes damage!`,
        body: 'Check the breakdown below so every production trap sticks.',
      });
    } else {
      setStreak(0);
      setShield((sh) => Math.max(10, sh - 15));
      setMentorMessage({
        state: 'genjutsu_warning',
        tag: 'SHIELD −15%',
        headline: `Caught in "${q.title}"!`,
        body: 'Read why every wrong answer fails in production below.',
      });
    }
  };

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      const bossDefeated = correctCount >= Math.ceil(questions.length * 0.66);
      setFinished(true);
      recordQuizResult(arc.id, correctCount, questions.length, bossDefeated);
      return;
    }
    setIdx((i) => i + 1);
    setSelected(null);
  };

  const handleRestart = () => {
    setIdx(0); setSelected(null); setCorrectCount(0); setShield(100); setStreak(0); setFinished(false);
  };

  if (finished) {
    const defeated = correctCount >= Math.ceil(questions.length * 0.66);
    return (
      <GlassScroll accent={defeated ? 'amber' : 'crimson'} className="py-10 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-[3px] border-[#0F172A] bg-[#FBBF24] shadow-comic-sm">
          <Trophy className="h-8 w-8 text-[#0F172A]" />
        </div>
        <h3 className="font-comic text-4xl tracking-wide text-[#0F172A]">
          {defeated ? `${arc.bossName} DEFEATED!` : 'TRIAL INCOMPLETE'}
        </h3>
        <p className="mt-2 font-mono text-base font-bold text-[#334155]">
          Score: <span className="text-[#0284C7]">{correctCount}/{questions.length}</span> · Shield: <span className="text-[#059669]">{shield}%</span>
        </p>
        <button onClick={handleRestart} className="comic-btn mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0EA5E9] px-6 py-3 font-display text-base font-bold text-white">
          <RotateCcw className="h-4 w-4" /> Retake Boss Trial
        </button>
      </GlassScroll>
    );
  }

  return (
    <GlassScroll accent="crimson" className="space-y-5">
      {/* Boss Battle Header */}
      <div className="grid grid-cols-1 gap-4 border-b-[3px] border-[#0F172A] pb-4 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-xs font-extrabold uppercase text-[#BE123C]">
            <Swords className="h-4 w-4" />
            Question {idx + 1} of {questions.length}
          </div>
          <h3 className="font-comic text-2xl tracking-wide text-[#0F172A]">{arc.bossName}</h3>
          <p className="text-xs font-semibold text-[#475569]">
            {bestRecord ? `Best: ${bestRecord.best}/${bestRecord.total}` : arc.bossSubtitle}
          </p>
        </div>

        <div className="flex flex-col justify-center">
          <div className="mb-1 flex justify-between font-mono text-xs font-extrabold text-[#0F172A]">
            <span className="text-[#BE123C]">BOSS HP</span>
            <span>{bossHpPct}%</span>
          </div>
          <div className="h-4 overflow-hidden rounded-full border-[3px] border-[#0F172A] bg-[#F1F5F9]">
            <div className="h-full bg-gradient-to-r from-[#E11D48] to-[#F59E0B] transition-all duration-500" style={{ width: `${bossHpPct}%` }} />
          </div>
        </div>

        <div className="flex items-center justify-start gap-2.5 md:justify-end">
          <span className="inline-flex items-center gap-1 rounded-xl border-2 border-[#0F172A] bg-[#FEF3C7] px-3 py-1.5 font-mono text-xs font-bold text-[#92400E] shadow-[2px_2px_0px_#0F172A]">
            <Flame className="h-4 w-4" /> {streak >= 3 ? `${streak}x SAGE` : `Streak ${streak}`}
          </span>
          <span className="inline-flex items-center gap-1 rounded-xl border-2 border-[#0F172A] bg-[#A7F3D0] px-3 py-1.5 font-mono text-xs font-bold text-[#065F46] shadow-[2px_2px_0px_#0F172A]">
            <Shield className="h-4 w-4" /> {shield}%
          </span>
        </div>
      </div>

      {/* Question Body */}
      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-md border-2 border-[#0F172A] px-2.5 py-0.5 font-mono text-xs font-bold ${FORMAT_BADGE[q.format] || 'bg-white'}`}>
              {q.format}
            </span>
            <span className="rounded-md border-2 border-[#0F172A] bg-[#0F172A] px-2.5 py-0.5 font-mono text-xs font-bold text-[#FBBF24]">
              {q.difficulty}
            </span>
          </div>

          <h4 className="font-display text-2xl font-bold text-[#0F172A]">{q.title}</h4>
          <p className="text-base font-medium leading-relaxed text-[#1E293B]">{q.prompt}</p>

          {q.artifact && (
            <pre className="overflow-x-auto rounded-xl border-[3px] border-[#0F172A] bg-[#0F172A] p-4 font-mono text-sm leading-relaxed text-[#7DD3FC] shadow-comic-sm">
              {q.artifact}
            </pre>
          )}

          <div className="grid grid-cols-1 gap-3 pt-1">
            {q.options.map((opt) => {
              const isChosen = selected === opt.id;
              const isRight = opt.id === q.correctId;
              let bg = 'bg-white text-[#0F172A] hover:bg-[#FEF3C7]';
              if (selected !== null) {
                if (isRight) bg = 'bg-[#A7F3D0] text-[#0F172A]';
                else if (isChosen) bg = 'bg-[#FECDD3] text-[#0F172A]';
                else bg = 'bg-[#F1F5F9] text-[#475569] opacity-80';
              }

              return (
                <button
                  key={opt.id}
                  onClick={() => handleAnswer(opt.id)}
                  disabled={selected !== null}
                  className={`comic-btn flex items-start gap-3.5 rounded-xl p-4 text-left ${bg}`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-[#0F172A] bg-[#FFFDF7] font-mono text-sm font-extrabold text-[#0F172A]">
                    {opt.id}
                  </span>
                  <div className="flex-1">
                    <div className="text-[15px] font-semibold leading-relaxed">{opt.text}</div>
                    {selected !== null && !isRight && opt.whyWrong && (
                      <div className="mt-2 flex items-start gap-1.5 text-sm font-medium text-[#9F1239]">
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{opt.whyWrong}</span>
                      </div>
                    )}
                    {selected !== null && isRight && (
                      <div className="mt-2 flex items-start gap-1.5 text-sm font-bold text-[#065F46]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{q.whyCorrect}</span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-[3px] border-[#0F172A] bg-[#FEF0D4] p-4">
              <div className="font-mono text-xs font-bold text-[#0F172A]">
                Source:{' '}
                {q.citation.url ? (
                  <a href={q.citation.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#0284C7] underline">
                    {q.citation.label} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="text-[#059669]">{q.citation.repoPath || q.citation.label}</span>
                )}
              </div>
              <button onClick={handleNext} className="comic-btn inline-flex items-center gap-2 rounded-xl bg-[#0EA5E9] px-5 py-2.5 font-display text-sm font-extrabold text-white">
                {idx + 1 >= questions.length ? 'Finish Trial' : 'Next Question'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </GlassScroll>
  );
};
