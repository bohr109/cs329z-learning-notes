import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Code2,
  FlaskConical,
  ScrollText,
  Swords,
} from 'lucide-react';
import { ARCS } from '../../data/arcs';
import { getScrollsForArc } from '../../data/fieldScrolls';
import { getCodeLabForArc } from '../../data/codeLabs';
import { getQuizForArc } from '../../data/quizzes';
import { ArcDefinition, ArcId } from '../../types/dojo';
import { useProgress } from '../../store/progressStore';
import { GlassScroll } from '../common/GlassScroll';
import { MathBlock } from '../common/MathBlock';
import { FieldScrollCard } from '../common/FieldScrollCard';
import { LocalSourceChip } from '../common/LocalSourceChip';
import { CodeLabView } from '../codelab/CodeLabView';
import { SRankBossTrial } from '../quiz/SRankBossTrial';
import { RasenganLoop3D } from '../three/labs/RasenganLoop3D';
import { ChakraReservoir3D } from '../three/labs/ChakraReservoir3D';
import { SummoningGate3D } from '../three/labs/SummoningGate3D';
import { ShadowCloneSwarm3D } from '../three/labs/ShadowCloneSwarm3D';
import { TrajectoryCrucible3D } from '../three/labs/TrajectoryCrucible3D';
import { GenjutsuFirewall3D } from '../three/labs/GenjutsuFirewall3D';

interface ArcModuleViewProps {
  arc: ArcDefinition;
  onBack: () => void;
  onSelectArc: (arcId: ArcId) => void;
}

const SECTIONS = [
  { id: 'sec-hook', label: '0. Mission Hook' },
  { id: 'sec-mechanics', label: '1. Mechanics' },
  { id: 'sec-3d-lab', label: '2. Interactive Lab' },
  { id: 'sec-debrief', label: '3. Field Debrief' },
  { id: 'sec-code', label: '4. Python Lab' },
  { id: 'sec-boss', label: '5. S-Rank Trial' },
];

const LabForArc: React.FC<{ arcId: ArcId }> = ({ arcId }) => {
  switch (arcId) {
    case 'arc-1': return <RasenganLoop3D />;
    case 'arc-2': return <ChakraReservoir3D />;
    case 'arc-3': return <SummoningGate3D />;
    case 'arc-4': return <ShadowCloneSwarm3D />;
    case 'arc-5': return <TrajectoryCrucible3D />;
    case 'arc-6': return <GenjutsuFirewall3D />;
  }
};

export const ArcModuleView: React.FC<ArcModuleViewProps> = ({ arc, onBack, onSelectArc }) => {
  const { setMentorMessage, markArcVisited, progress } = useProgress();
  const [activeSec, setActiveSec] = useState('sec-hook');
  const scrolls = getScrollsForArc(arc.id);
  const codeLab = getCodeLabForArc(arc.id);
  const quiz = getQuizForArc(arc.id);
  const nextArc = ARCS.find((a) => a.number === arc.number + 1);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    markArcVisited(arc.id);
    setMentorMessage({
      state: 'sage_teaching',
      tag: `ARC 0${arc.number}`,
      headline: arc.title,
      body: arc.missionBriefing,
    });
  }, [arc, markArcVisited, setMentorMessage]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSec(entry.target.id);
        }
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: 0.05 }
    );
    for (const s of SECTIONS) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [arc.id]);

  return (
    <main className="mx-auto w-full max-w-[1620px] px-5 pb-32 pt-7 lg:px-10">
      {/* Top Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="comic-btn inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 font-display text-sm font-bold text-[#0F172A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to World Map
        </button>

        <nav aria-label="Arc sections" className="flex flex-wrap gap-2 font-mono text-xs font-bold xl:hidden">
          {SECTIONS.slice(1).map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`comic-btn rounded-lg px-3 py-1.5 ${
                activeSec === item.id ? 'bg-[#FBBF24] text-[#0F172A]' : 'bg-[#FEF0D4] text-[#0F172A]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>

      {/* 2-Column Widescreen Layout: Sticky ScrollSpy Chapter Rail + Content */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[245px_minmax(0,1fr)]">
        <aside className="hidden xl:block">
          <div className="comic-panel sticky top-[96px] bg-[#FFFDF7] p-4">
            <div className="mb-3 font-comic text-xl text-[#0F172A]">Scroll Chapters</div>
            <nav className="space-y-1.5">
              {SECTIONS.map((s) => {
                const isAct = activeSec === s.id;
                return (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className={`block rounded-xl border-2 px-3 py-2 font-mono text-xs font-bold transition-all ${
                      isAct
                        ? 'border-[#0F172A] bg-[#FBBF24] text-[#0F172A] shadow-[2px_2px_0px_#0F172A]'
                        : 'border-transparent text-[#475569] hover:border-[#0F172A]/40 hover:bg-[#FEF0D4] hover:text-[#0F172A]'
                    }`}
                  >
                    {s.label}
                  </a>
                );
              })}
            </nav>
            <div className="mt-4 border-t-2 border-dashed border-[#0F172A]/20 pt-3">
              <div className="mb-1 flex justify-between font-mono text-xs font-bold text-[#334155]">
                <span>Mastery</span>
                <span>{progress.mastery[arc.id] || 0}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full border-2 border-[#0F172A] bg-[#FEF0D4]">
                <div className="h-full" style={{ width: `${progress.mastery[arc.id] || 0}%`, backgroundColor: arc.themeColor }} />
              </div>
            </div>
          </div>
        </aside>

        {/* Main Scroll Content */}
        <div className="space-y-12 min-w-0">
          {/* 0. MISSION HOOK */}
          <section id="sec-hook" className="scroll-mt-24">
            <GlassScroll accent="cyan" className="space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider">
                  <span className="rounded-md border-2 border-[#0F172A] px-2.5 py-0.5 text-white" style={{ backgroundColor: arc.themeColor }}>
                    ARC 0{arc.number}
                  </span>
                  <span className="rounded-md border-2 border-[#0F172A] bg-[#FEF3C7] px-2.5 py-0.5 text-[#92400E]">
                    Mastery {progress.mastery[arc.id] || 0}%
                  </span>
                  <span className="rounded-md border-2 border-[#0F172A] bg-[#A7F3D0] px-2.5 py-0.5 text-[#065F46]">
                    +{arc.xpReward} XP
                  </span>
                </div>
                <h1 className="mt-3 font-comic text-5xl text-[#0F172A] sm:text-6xl">{arc.title}</h1>
                <p className="mt-2 font-display text-lg font-semibold text-[#475569]">{arc.subtitle}</p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-2xl border-[3px] border-[#0F172A] bg-[#E0F2FE] p-5 shadow-[3px_3px_0px_#0F172A]">
                  <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#0369A1]">
                    Core Question (STUDY_GUIDE.md)
                  </div>
                  <p className="mt-2 text-base font-bold leading-relaxed text-[#0F172A]">{arc.coreQuestion}</p>
                </div>
                <div className="rounded-2xl border-[3px] border-[#0F172A] bg-[#FEF3C7] p-5 shadow-[3px_3px_0px_#0F172A]">
                  <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#B45309]">
                    Jiraiya&apos;s Mental Model
                  </div>
                  <p className="mt-2 text-base font-medium leading-relaxed text-[#1E293B]">{arc.mentalModel}</p>
                </div>
              </div>

              {arc.studyGuidePaths.length > 0 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {arc.studyGuidePaths.map((sg) => (
                    <div key={sg.anchor} className="rounded-xl border-2 border-[#0F172A] bg-[#D1FAE5] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-xs font-bold text-[#065F46]">
                        <span>{sg.title}</span>
                        <span className="rounded border border-[#0F172A]/40 bg-white px-1.5 py-0.5">
                          #{sg.anchor.split('#')[1] || sg.anchor}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-[#0F172A]">{sg.question}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-2 border-t-2 border-dashed border-[#0F172A]/20 pt-4">
                {arc.lectures.map((lec) => (
                  <LocalSourceChip key={lec.path} label={lec.label} path={lec.path} externalUrl={lec.slideUrl} />
                ))}
                {arc.concepts.slice(0, 4).map((c) => (
                  <LocalSourceChip key={c.path} label={c.label} path={c.path} />
                ))}
              </div>
            </GlassScroll>
          </section>

          {/* 1. MECHANICS */}
          <section id="sec-mechanics" className="space-y-6 scroll-mt-24">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border-[3px] border-[#0F172A] bg-[#38BDF8] shadow-[3px_3px_0px_#0F172A]">
                <BookOpen className="h-5 w-5 text-[#0F172A]" />
              </span>
              <h2 className="font-comic text-4xl text-[#0F172A]">First-Principles Mechanics</h2>
            </div>

            <div className="space-y-6">
              {arc.mechanics.map((m) => {
                const inlineScrolls = scrolls.filter((s) => s.sectionAnchor === m.id);
                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{ duration: 0.35 }}
                    className="space-y-5"
                  >
                    <GlassScroll accent="none" className="space-y-5">
                      <div>
                        <h3 className="font-display text-2xl font-bold text-[#0F172A]">{m.heading}</h3>
                        <p className="mt-2 text-base leading-relaxed text-[#1E293B]">{m.summary}</p>
                      </div>

                      <ul className="space-y-3">
                        {m.bullets.map((b, i) => (
                          <li key={i} className="flex items-start gap-3 text-base leading-relaxed text-[#1E293B]">
                            <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-[#0F172A]" style={{ backgroundColor: arc.themeColor }} />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>

                      {m.formula && (
                        <div className="space-y-1.5">
                          <MathBlock tex={m.formula} display />
                          {m.formulaLabel && <p className="text-center font-mono text-xs font-bold text-[#475569]">{m.formulaLabel}</p>}
                        </div>
                      )}

                      {m.table && (
                        <div className="overflow-x-auto rounded-xl border-[3px] border-[#0F172A] shadow-[3px_3px_0px_#0F172A]">
                          <table className="w-full text-left text-sm">
                            <caption className="bg-[#0F172A] px-4 py-2.5 text-left font-mono text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
                              {m.table.caption}
                            </caption>
                            <thead className="border-b-[3px] border-[#0F172A] bg-[#FEF0D4] font-display text-sm font-bold text-[#0F172A]">
                              <tr>
                                {m.table.headers.map((h) => <th key={h} className="px-4 py-3">{h}</th>)}
                              </tr>
                            </thead>
                            <tbody className="divide-y-2 divide-[#0F172A]/15 bg-white">
                              {m.table.rows.map((row, ri) => (
                                <tr key={ri} className="hover:bg-[#FFF7E8]">
                                  {row.map((cell, ci) => (
                                    <td key={ci} className={`px-4 py-3 text-[15px] leading-snug ${ci === 0 ? 'font-bold text-[#0F172A]' : 'text-[#334155]'}`}>
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {m.callout && (
                        <div className="rounded-xl border-[3px] border-[#0F172A] bg-[#FEF3C7] p-4 shadow-[3px_3px_0px_#0F172A]">
                          <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#B45309]">{m.callout.title}</div>
                          <p className="mt-1 text-[15px] font-medium leading-relaxed text-[#0F172A]">{m.callout.body}</p>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2 pt-1">
                        {m.repoRefs.map((ref) => (
                          <span key={ref} className="rounded-md border border-[#0F172A]/30 bg-[#FEF0D4] px-2.5 py-1 font-mono text-xs font-semibold text-[#334155]">
                            repo: {ref}
                          </span>
                        ))}
                      </div>
                    </GlassScroll>

                    {inlineScrolls.length > 0 && (
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {inlineScrolls.map((scroll) => <FieldScrollCard key={scroll.id} scroll={scroll} />)}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </section>

          {/* 2. INTERACTIVE SIMULATOR */}
          <section id="sec-3d-lab" className="space-y-4 scroll-mt-24">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border-[3px] border-[#0F172A] bg-[#34D399] shadow-[3px_3px_0px_#0F172A]">
                <FlaskConical className="h-5 w-5 text-[#0F172A]" />
              </span>
              <h2 className="font-comic text-4xl text-[#0F172A]">Interactive Training Simulator</h2>
            </div>
            <LabForArc arcId={arc.id} />
          </section>

          {/* 3. FIELD DEBRIEF */}
          <section id="sec-debrief" className="space-y-4 scroll-mt-24">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border-[3px] border-[#0F172A] bg-[#FBBF24] shadow-[3px_3px_0px_#0F172A]">
                <AlertTriangle className="h-5 w-5 text-[#0F172A]" />
              </span>
              <h2 className="font-comic text-4xl text-[#0F172A]">Field Debrief: Real Incidents</h2>
            </div>

            <div className="space-y-5">
              {arc.fieldDebriefs.map((fd) => (
                <GlassScroll key={fd.repoPath} accent="amber" className="space-y-4">
                  <div>
                    <span className="rounded-md border-2 border-[#0F172A] bg-[#C4B5FD] px-2.5 py-0.5 font-mono text-xs font-bold uppercase text-[#0F172A]">
                      REPO FIELD NOTE · DISTINCT FROM LECTURE CLAIMS
                    </span>
                    <h3 className="mt-2 font-display text-2xl font-bold text-[#0F172A]">{fd.title}</h3>
                    <p className="font-mono text-xs font-semibold text-[#475569]">{fd.repoPath} · Evidence: {fd.evidenceType}</p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-xl border-2 border-[#0F172A] bg-[#FEE2E2] p-4">
                      <div className="font-mono text-xs font-bold uppercase text-[#991B1B]">What Broke</div>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-[#0F172A]">{fd.whatHappened}</p>
                    </div>
                    <div className="rounded-xl border-2 border-[#0F172A] bg-[#FEF3C7] p-4">
                      <div className="font-mono text-xs font-bold uppercase text-[#92400E]">Root Cause</div>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-[#0F172A]">{fd.rootCause}</p>
                    </div>
                    <div className="rounded-xl border-2 border-[#0F172A] bg-[#E0F2FE] p-4">
                      <div className="font-mono text-xs font-bold uppercase text-[#0369A1]">Observed vs. Proposed</div>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-[#0F172A]">{fd.observationVsProposal}</p>
                    </div>
                    <div className="rounded-xl border-2 border-[#0F172A] bg-[#D1FAE5] p-4">
                      <div className="font-mono text-xs font-bold uppercase text-[#065F46]">Fix &amp; Remaining Limit</div>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-[#0F172A]">{fd.fixAndLimit}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 rounded-xl border-2 border-[#0F172A] bg-[#FFFBEB] px-4 py-3">
                    <ScrollText className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
                    <p className="text-[15px] font-bold italic text-[#0F172A]">&ldquo;{fd.jiraiyaTakeaway}&rdquo; — Jiraiya</p>
                  </div>
                </GlassScroll>
              ))}
            </div>
          </section>

          {/* 4. EDITABLE PYTHON CODE LAB */}
          {codeLab && (
            <section id="sec-code" className="space-y-4 scroll-mt-24">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border-[3px] border-[#0F172A] bg-[#38BDF8] shadow-[3px_3px_0px_#0F172A]">
                  <Code2 className="h-5 w-5 text-[#0F172A]" />
                </span>
                <h2 className="font-comic text-4xl text-[#0F172A]">Editable Python Code Lab</h2>
              </div>
              <CodeLabView lab={codeLab} />
            </section>
          )}

          {/* 5. S-RANK BOSS TRIAL */}
          <section id="sec-boss" className="space-y-4 scroll-mt-24">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border-[3px] border-[#0F172A] bg-[#FB7185] shadow-[3px_3px_0px_#0F172A]">
                <Swords className="h-5 w-5 text-[#0F172A]" />
              </span>
              <h2 className="font-comic text-4xl text-[#0F172A]">S-Rank Boss Trial ({quiz.length} Questions)</h2>
            </div>
            <SRankBossTrial arc={arc} questions={quiz} />
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t-[3px] border-[#0F172A] pt-6">
            <button onClick={onBack} className="comic-btn rounded-xl bg-white px-5 py-3 font-display text-sm font-bold text-[#0F172A]">
              ← Return to World Map
            </button>
            {nextArc && (
              <button
                onClick={() => onSelectArc(nextArc.id)}
                className="comic-btn inline-flex items-center gap-2 rounded-xl px-6 py-3 font-display text-base font-bold text-white"
                style={{ backgroundColor: nextArc.themeColor }}
              >
                Next: Arc 0{nextArc.number} — {nextArc.shortTitle}
                <ArrowRight className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
