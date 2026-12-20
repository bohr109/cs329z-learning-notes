import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ArcId, JiraiyaState, UserProgress } from '../types/dojo';
import { getRankForXp } from '../data/ranks';

const STORAGE_KEY = 'toad_sage_cs329z_progress_v1';

const DEFAULT_PROGRESS: UserProgress = {
  xp: 120,
  streak: 1,
  bestStreak: 1,
  completedArcs: [],
  completedLabs: [],
  quizScores: {},
  bookmarkedScrolls: [],
  mastery: {
    'arc-1': 18,
    'arc-2': 8,
    'arc-3': 8,
    'arc-4': 5,
    'arc-5': 5,
    'arc-6': 5,
  },
  performanceMode: false,
  hintsUsed: {},
};

interface MentorMessage {
  state: JiraiyaState;
  headline: string;
  body: string;
  tag?: string;
}

interface ProgressContextValue {
  progress: UserProgress;
  mentor: MentorMessage;
  activeHints: string[] | null;
  activeHintKey: string | null;
  revealedHintCount: number;
  setMentorMessage: (msg: MentorMessage) => void;
  setMentorHints: (key: string | null, hints: string[] | null) => void;
  revealNextHint: () => void;
  addXp: (amount: number, reason?: string) => void;
  completeLab: (arcId: ArcId, passedCount: number, totalCount: number) => void;
  recordQuizResult: (arcId: ArcId, score: number, total: number, bossDefeated: boolean) => void;
  toggleBookmarkScroll: (scrollId: string) => void;
  togglePerformanceMode: () => void;
  markArcVisited: (arcId: ArcId) => void;
  resetProgress: () => void;
  rankUpToast: string | null;
  dismissRankUpToast: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

function loadInitialProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      mastery: { ...DEFAULT_PROGRESS.mastery, ...(parsed.mastery || {}) },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [progress, setProgress] = useState<UserProgress>(loadInitialProgress);
  const [rankUpToast, setRankUpToast] = useState<string | null>(null);
  const [mentor, setMentor] = useState<MentorMessage>({
    state: 'sage_teaching',
    tag: 'MISSION BRIEF',
    headline: 'Welcome to Mount Myoboku.',
    body: 'Six arcs separate a demo script from a production agent. Pick a glowing node on the map and inspect the harness before trusting the model.',
  });
  const [activeHintKey, setActiveHintKey] = useState<string | null>(null);
  const [activeHints, setActiveHints] = useState<string[] | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [progress]);

  const setMentorMessage = useCallback((msg: MentorMessage) => {
    setMentor(msg);
  }, []);

  const setMentorHints = useCallback(
    (key: string | null, hints: string[] | null) => {
      setActiveHintKey(key);
      setActiveHints(hints);
    },
    []
  );

  const revealNextHint = useCallback(() => {
    if (!activeHintKey || !activeHints) return;
    setProgress((prev) => {
      const current = prev.hintsUsed[activeHintKey] || 0;
      const next = Math.min(activeHints.length, current + 1);
      return {
        ...prev,
        hintsUsed: { ...prev.hintsUsed, [activeHintKey]: next },
      };
    });
    setMentor({
      state: 'intel_gathering',
      tag: 'SOCRATIC SCROLL',
      headline: 'Check the field note before guessing.',
      body: 'I unsealed a clue without handing you the answer. Trace the boundary first, then revise your move.',
    });
  }, [activeHintKey, activeHints]);

  const addXp = useCallback((amount: number, reason?: string) => {
    setProgress((prev) => {
      const oldRank = getRankForXp(prev.xp);
      const nextXp = prev.xp + amount;
      const newRank = getRankForXp(nextXp);
      if (newRank.id !== oldRank.id) {
        setRankUpToast(`RANK UP: ${newRank.name}`);
        setMentor({
          state: 'triumph',
          tag: 'RANK UP',
          headline: `Promoted to ${newRank.name}!`,
          body: newRank.jiraiyaQuote,
        });
      } else if (reason) {
        setMentor({
          state: 'triumph',
          tag: `+${amount} XP`,
          headline: reason,
          body: 'Sharp execution. Keep logging verified wins.',
        });
      }
      return { ...prev, xp: nextXp };
    });
  }, []);

  const markArcVisited = useCallback((arcId: ArcId) => {
    setProgress((prev) => ({
      ...prev,
      mastery: {
        ...prev.mastery,
        [arcId]: Math.max(prev.mastery[arcId] || 0, 20),
      },
    }));
  }, []);

  const completeLab = useCallback(
    (arcId: ArcId, passedCount: number, totalCount: number) => {
      const ratio = totalCount > 0 ? passedCount / totalCount : 0;
      const allPassed = passedCount === totalCount && totalCount > 0;
      setProgress((prev) => {
        const already = prev.completedLabs.includes(arcId);
        const xpGain = allPassed && !already ? 250 : Math.round(ratio * 40);
        const oldRank = getRankForXp(prev.xp);
        const nextXp = prev.xp + xpGain;
        const newRank = getRankForXp(nextXp);
        if (newRank.id !== oldRank.id) {
          setRankUpToast(`RANK UP: ${newRank.name}`);
        }
        return {
          ...prev,
          xp: nextXp,
          completedLabs: allPassed && !already ? [...prev.completedLabs, arcId] : prev.completedLabs,
          mastery: {
            ...prev.mastery,
            [arcId]: Math.max(prev.mastery[arcId] || 0, Math.round(25 + ratio * 35)),
          },
        };
      });
    },
    []
  );

  const recordQuizResult = useCallback(
    (arcId: ArcId, score: number, total: number, bossDefeated: boolean) => {
      setProgress((prev) => {
        const prevScore = prev.quizScores[arcId];
        const best = Math.max(prevScore?.best || 0, score);
        const wasDefeated = prevScore?.bossDefeated || false;
        const xpGain = bossDefeated && !wasDefeated ? 350 + score * 20 : score * 15;
        const oldRank = getRankForXp(prev.xp);
        const nextXp = prev.xp + xpGain;
        const newRank = getRankForXp(nextXp);
        if (newRank.id !== oldRank.id) {
          setRankUpToast(`RANK UP: ${newRank.name}`);
        }
        const completedArcs =
          bossDefeated && !prev.completedArcs.includes(arcId)
            ? [...prev.completedArcs, arcId]
            : prev.completedArcs;
        const quizMastery = Math.round((best / Math.max(1, total)) * 45);
        const labBonus = prev.completedLabs.includes(arcId) ? 35 : 0;
        return {
          ...prev,
          xp: nextXp,
          completedArcs,
          quizScores: {
            ...prev.quizScores,
            [arcId]: { best, total, bossDefeated: bossDefeated || wasDefeated },
          },
          mastery: {
            ...prev.mastery,
            [arcId]: Math.max(prev.mastery[arcId] || 0, Math.min(100, 20 + labBonus + quizMastery)),
          },
        };
      });
    },
    []
  );

  const toggleBookmarkScroll = useCallback((scrollId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedScrolls.includes(scrollId);
      return {
        ...prev,
        bookmarkedScrolls: exists
          ? prev.bookmarkedScrolls.filter((id) => id !== scrollId)
          : [...prev.bookmarkedScrolls, scrollId],
      };
    });
  }, []);

  const togglePerformanceMode = useCallback(() => {
    setProgress((prev) => ({ ...prev, performanceMode: !prev.performanceMode }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const revealedHintCount = activeHintKey ? progress.hintsUsed[activeHintKey] || 0 : 0;

  return (
    <ProgressContext.Provider
      value={{
        progress,
        mentor,
        activeHints,
        activeHintKey,
        revealedHintCount,
        setMentorMessage,
        setMentorHints,
        revealNextHint,
        addXp,
        completeLab,
        recordQuizResult,
        toggleBookmarkScroll,
        togglePerformanceMode,
        markArcVisited,
        resetProgress,
        rankUpToast,
        dismissRankUpToast: () => setRankUpToast(null),
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider');
  return ctx;
}
