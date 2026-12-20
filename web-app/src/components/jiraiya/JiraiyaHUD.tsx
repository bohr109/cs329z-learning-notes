import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Lightbulb, ShieldAlert, Sparkles, X } from 'lucide-react';
import { useProgress } from '../../store/progressStore';
import { JiraiyaPortrait } from './JiraiyaPortrait';

const STATE_BADGE: Record<string, { text: string; bg: string }> = {
  sage_teaching: { text: 'SAGE BRIEF', bg: 'bg-[#38BDF8] text-[#0F172A]' },
  intel_gathering: { text: 'INTEL LOG', bg: 'bg-[#34D399] text-[#0F172A]' },
  genjutsu_warning: { text: 'ALERT!', bg: 'bg-[#EF4444] text-white' },
  triumph: { text: 'VERIFIED!', bg: 'bg-[#FBBF24] text-[#0F172A]' },
};

export const JiraiyaHUD: React.FC = () => {
  const {
    mentor,
    activeHints,
    revealedHintCount,
    revealNextHint,
    rankUpToast,
    dismissRankUpToast,
  } = useProgress();
  // Default collapsed to sleek circular avatar FAB on <1280px so it never blocks cards!
  const [minimized, setMinimized] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1280 : false
  );

  // Auto-open when a warning or triumph alert triggers
  useEffect(() => {
    if (mentor.state === 'genjutsu_warning' || mentor.state === 'triumph') {
      setMinimized(false);
    }
  }, [mentor.state, mentor.headline]);

  const badge = STATE_BADGE[mentor.state] || STATE_BADGE.sage_teaching;
  const isAlert = mentor.state === 'genjutsu_warning';

  return (
    <>
      <AnimatePresence>
        {rankUpToast && (
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            role="status"
            className="fixed left-1/2 top-24 z-50 flex -translate-x-1/2 items-center gap-3 rounded-xl border-[3px] border-[#0F172A] bg-[#FBBF24] px-6 py-3 shadow-comic"
          >
            <Sparkles className="h-5 w-5 text-[#0F172A]" />
            <span className="font-comic text-2xl text-[#0F172A]">{rankUpToast}</span>
            <button
              onClick={dismissRankUpToast}
              aria-label="Dismiss rank-up banner"
              className="rounded-md border-2 border-[#0F172A] bg-white p-1 text-[#0F172A]"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <aside
        role="complementary"
        aria-label="Jiraiya mentor assistant"
        className="fixed bottom-5 right-5 z-40"
      >
        <AnimatePresence mode="wait">
          {minimized ? (
            <motion.button
              key="fab"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              onClick={() => setMinimized(false)}
              aria-label="Open Jiraiya mentor card"
              className="animate-float-idle group relative flex items-center gap-2 rounded-full border-[3px] border-[#0F172A] bg-[#FFFDF7] p-1 pr-3.5 shadow-comic transition-transform hover:scale-105"
            >
              <JiraiyaPortrait state={mentor.state} size={52} />
              <div className="text-left">
                <div className="font-comic text-lg leading-none text-[#0F172A]">JIRAIYA</div>
                <div className="font-mono text-[11px] font-bold text-[#0284C7]">
                  {activeHints ? `${revealedHintCount}/${activeHints.length} Hints` : 'Ask Sage'}
                </div>
              </div>
              <span
                className={`absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-[#0F172A] ${
                  isAlert ? 'bg-[#EF4444]' : 'bg-[#10B981]'
                }`}
              />
            </motion.button>
          ) : (
            <motion.div
              key="card"
              initial={{ scale: 0.9, y: 18, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 14, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className={`speech-tail relative w-[calc(100vw-2.5rem)] max-w-[390px] rounded-2xl border-[3px] border-[#0F172A] p-4 shadow-comic ${
                isAlert ? 'animate-alert-shake bg-[#FEE2E2]' : mentor.state === 'triumph' ? 'bg-[#FEF3C7]' : 'bg-[#FFFDF7]'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="animate-float-idle shrink-0">
                  <JiraiyaPortrait state={mentor.state} size={64} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-comic text-xl text-[#0F172A]">JIRAIYA</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border-2 border-[#0F172A] px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${badge.bg}`}
                      >
                        {isAlert && <ShieldAlert className="h-3 w-3" />}
                        {mentor.tag || badge.text}
                      </span>
                    </div>
                    <button
                      onClick={() => setMinimized(true)}
                      aria-label="Minimize Jiraiya panel"
                      aria-expanded={true}
                      className="comic-btn rounded-lg bg-white p-1 text-[#0F172A]"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="mt-1 font-display text-base font-bold leading-snug text-[#0F172A]">
                    {mentor.headline}
                  </p>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#334155]">
                    {mentor.body}
                  </p>

                  {activeHints && (
                    <div className="mt-3 border-t-2 border-dashed border-[#0F172A]/20 pt-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase text-[#B45309]">
                          <Lightbulb className="h-3.5 w-3.5" />
                          Hints ({revealedHintCount}/{activeHints.length})
                        </span>
                        {revealedHintCount < activeHints.length && (
                          <button
                            onClick={revealNextHint}
                            className="comic-btn rounded-lg bg-[#FBBF24] px-2.5 py-1 font-mono text-xs font-bold text-[#0F172A]"
                          >
                            Unseal #{revealedHintCount + 1}
                          </button>
                        )}
                      </div>
                      {revealedHintCount > 0 && (
                        <div className="mt-2 space-y-1.5">
                          {activeHints.slice(0, revealedHintCount).map((hint, idx) => (
                            <div
                              key={idx}
                              className="rounded-lg border-2 border-[#0F172A] bg-[#FEF3C7] px-3 py-2 text-[13.5px] font-medium leading-snug text-[#0F172A]"
                            >
                              <span className="mr-1.5 font-mono text-xs font-bold text-[#B45309]">
                                S{idx + 1}:
                              </span>
                              {hint}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </aside>
    </>
  );
};
