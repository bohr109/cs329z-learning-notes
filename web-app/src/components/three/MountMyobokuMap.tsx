import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Flame, Lock, Sparkles, Swords } from 'lucide-react';
import { ARCS } from '../../data/arcs';
import { ArcDefinition, ArcId } from '../../types/dojo';
import { useProgress } from '../../store/progressStore';

interface MountMyobokuMapProps {
  onEnterArc: (arcId: ArcId) => void;
}

const ARC_COMIC_STYLE: Record<
  ArcId,
  { bg: string; badge: string; kanji: string; tagline: string }
> = {
  'arc-1': { bg: '#BAE6FD', badge: '#0284C7', kanji: '螺', tagline: 'Loop, Stop & Harness' },
  'arc-2': { bg: '#A7F3D0', badge: '#059669', kanji: '封', tagline: 'Context & Memory Seals' },
  'arc-3': { bg: '#FDE68A', badge: '#D97706', kanji: '召', tagline: 'Tools, MCP & Hybrid RAG' },
  'arc-4': { bg: '#DDD6FE', badge: '#7C3AED', kanji: '影', tagline: 'Multi-Agent Swarms' },
  'arc-5': { bg: '#FECDD3', badge: '#E11D48', kanji: '試', tagline: 'Evals, Judges & GEPA' },
  'arc-6': { bg: '#FED7AA', badge: '#EA580C', kanji: '仙', tagline: 'CaMeL Safety & Proactive' },
};

// Coordinates for our horizontal SVG Path Discovery Constellation
const PATH_NODES: Record<ArcId, { x: number; y: number }> = {
  'arc-1': { x: 90, y: 78 },
  'arc-2': { x: 280, y: 38 },
  'arc-3': { x: 280, y: 118 },
  'arc-4': { x: 485, y: 38 },
  'arc-5': { x: 485, y: 118 },
  'arc-6': { x: 675, y: 78 },
};

const PATH_EDGES: { from: ArcId; to: ArcId }[] = [
  { from: 'arc-1', to: 'arc-2' },
  { from: 'arc-1', to: 'arc-3' },
  { from: 'arc-2', to: 'arc-4' },
  { from: 'arc-3', to: 'arc-4' },
  { from: 'arc-3', to: 'arc-5' },
  { from: 'arc-4', to: 'arc-6' },
  { from: 'arc-5', to: 'arc-6' },
];

export const MountMyobokuMap: React.FC<MountMyobokuMapProps> = ({ onEnterArc }) => {
  const { progress, setMentorMessage } = useProgress();
  const [selectedArcId, setSelectedArcId] = useState<ArcId>('arc-1');
  const [hoveredArcId, setHoveredArcId] = useState<ArcId | null>(null);
  const focusId = hoveredArcId || selectedArcId;
  const selectedArc = ARCS.find((a) => a.id === selectedArcId) || ARCS[0];

  const handleSelect = (arc: ArcDefinition) => {
    setSelectedArcId(arc.id);
    setMentorMessage({
      state: 'sage_teaching',
      tag: `ARC 0${arc.number}`,
      headline: arc.title,
      body: arc.missionBriefing,
    });
  };

  const totalMastery = Math.round(
    ARCS.reduce((sum, a) => sum + (progress.mastery[a.id] || 0), 0) / ARCS.length
  );

  return (
    <div className="w-full pb-28">
      {/* FULL-BLEED 2-COLUMN MANGA VOLUME COVER SPREAD */}
      <section className="w-full border-b-[3px] border-[#0F172A] bg-gradient-to-br from-[#FFFDF7] via-[#FEF3C7] to-[#BAE6FD]">
        <div className="mx-auto grid min-h-[390px] w-full max-w-[1680px] grid-cols-1 items-stretch gap-0 lg:min-h-[430px] lg:grid-cols-[1.12fr_0.88fr]">
          {/* Left: Clean Editorial Cover Copy (ZERO text over mountains!) */}
          <div className="flex flex-col justify-center px-5 py-9 sm:px-8 lg:px-10 lg:py-12">
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-lg border-[2.5px] border-[#0F172A] bg-[#E11D48] px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-[2px_2px_0px_#0F172A]">
                <Flame className="h-4 w-4" />
                Volume 01 · Mount Myōboku
              </span>
              <span className="rounded-lg border-[2.5px] border-[#0F172A] bg-white px-3 py-1 font-mono text-xs font-bold text-[#0F172A]">
                Overall Mastery: {totalMastery}%
              </span>
            </div>

            <h1 className="font-comic text-5xl text-[#0F172A] sm:text-6xl xl:text-[4.5rem]">
              STANFORD CS329Z:
              <span className="block text-[#0284C7]">ENGINEERING AI AGENTS</span>
            </h1>

            <p className="mt-4 max-w-2xl text-base font-medium leading-relaxed text-[#1E293B] sm:text-lg">
              Master agent loops, context sealing, MCP contracts, shadow-clone swarms, eval crucibles, and prompt-injection defenses across six illustrated manga arcs—backed by real Python labs and 54 S-Rank forensic trials.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={() => onEnterArc(selectedArc.id)}
                className="comic-btn inline-flex items-center gap-2 rounded-xl bg-[#0EA5E9] px-6 py-3.5 font-display text-base font-bold text-white"
              >
                Unseal Arc 0{selectedArc.number}: {selectedArc.shortTitle}
                <ArrowRight className="h-5 w-5" />
              </button>
              <a
                href="#arc-grid"
                className="comic-btn inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3.5 font-display text-base font-bold text-[#0F172A]"
              >
                <Sparkles className="h-4 w-4 text-[#F59E0B]" />
                Explore All 6 Arcs
              </a>
            </div>

            {/* Live Compact Progress Ribbon */}
            <div className="mt-6 flex flex-wrap gap-3 font-mono text-xs font-bold text-[#0F172A]">
              <span className="rounded-lg border-2 border-[#0F172A] bg-[#A7F3D0] px-3 py-1.5">
                {progress.completedArcs.length}/6 Bosses Sealed
              </span>
              <span className="rounded-lg border-2 border-[#0F172A] bg-[#BAE6FD] px-3 py-1.5">
                {progress.completedLabs.length}/6 Python Labs
              </span>
              <span className="rounded-lg border-2 border-[#0F172A] bg-[#FDE68A] px-3 py-1.5">
                42 Verified Field Scrolls
              </span>
            </div>
          </div>

          {/* Right: Dedicated Full-Height Illustrated Mount Myoboku Artwork Panel */}
          <div className="relative overflow-hidden border-t-[3px] border-[#0F172A] bg-[#FDE68A] lg:border-l-[3px] lg:border-t-0">
            <svg
              viewBox="0 0 640 420"
              preserveAspectRatio="xMidYMid slice"
              className="h-full min-h-[260px] w-full"
              aria-label="Illustrated Mount Myoboku sunrise landscape"
            >
              {/* Warm sky gradient */}
              <defs>
                <linearGradient id="myobokuSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="52%" stopColor="#BAE6FD" />
                  <stop offset="100%" stopColor="#FDE68A" />
                </linearGradient>
              </defs>
              <rect x="0" y="0" width="640" height="420" fill="url(#myobokuSky)" />

              {/* Slowly rotating sun rays */}
              <g className="animate-sun-rays" stroke="#FFFDF7" strokeOpacity="0.48" strokeWidth="18">
                <line x1="420" y1="190" x2="420" y2="-120" />
                <line x1="420" y1="190" x2="720" y2="-40" />
                <line x1="420" y1="190" x2="760" y2="210" />
                <line x1="420" y1="190" x2="120" y2="-40" />
                <line x1="420" y1="190" x2="80" y2="220" />
              </g>

              {/* Rising golden sun */}
              <circle cx="420" cy="190" r="96" fill="#F97316" stroke="#0F172A" strokeWidth="4.5" />
              <circle cx="420" cy="190" r="68" fill="#FBBF24" />

              {/* Drifting comic clouds */}
              <g className="animate-cloud-a">
                <path d="M55 92 Q78 56 122 68 Q154 40 198 68 Q228 68 232 96 Z" fill="#FFFDF7" stroke="#0F172A" strokeWidth="4" />
              </g>
              <g className="animate-cloud-b">
                <path d="M430 72 Q455 46 490 54 Q518 32 554 54 Q584 56 586 80 Z" fill="#FFFDF7" stroke="#0F172A" strokeWidth="4" />
              </g>

              {/* Back cyan mountain peaks */}
              <path d="M-20 420 L110 175 L235 305 L355 150 L500 295 L600 180 L670 420 Z" fill="#0EA5E9" stroke="#0F172A" strokeWidth="4.5" strokeLinejoin="round" />

              {/* Mid emerald ridge */}
              <path d="M-20 420 L85 255 L220 340 L370 215 L525 325 L665 250 L665 420 Z" fill="#10B981" stroke="#0F172A" strokeWidth="4.5" strokeLinejoin="round" />

              {/* Foreground darker ridge */}
              <path d="M-20 420 L190 355 L420 390 L665 335 L665 420 Z" fill="#047857" stroke="#0F172A" strokeWidth="4.5" />

              {/* Bold Crimson Torii Gate */}
              <g transform="translate(370, 178)">
                <rect x="-58" y="-2" width="116" height="14" rx="3" fill="#E11D48" stroke="#0F172A" strokeWidth="4" />
                <rect x="-44" y="22" width="88" height="10" rx="2" fill="#E11D48" stroke="#0F172A" strokeWidth="3.5" />
                <rect x="-36" y="12" width="12" height="72" fill="#E11D48" stroke="#0F172A" strokeWidth="3.5" />
                <rect x="24" y="12" width="12" height="72" fill="#E11D48" stroke="#0F172A" strokeWidth="3.5" />
                <rect x="-11" y="10" width="22" height="18" rx="2" fill="#0F172A" />
                <text x="0" y="24" textAnchor="middle" fontSize="13" fill="#FBBF24" className="font-kanji">油</text>
              </g>

              {/* Drifting sakura/chakra petals */}
              {[
                { x: 120, delay: '0s', fill: '#FDA4AF' },
                { x: 240, delay: '1.8s', fill: '#FDE68A' },
                { x: 340, delay: '3.4s', fill: '#7DD3FC' },
                { x: 470, delay: '0.9s', fill: '#FDA4AF' },
                { x: 560, delay: '2.6s', fill: '#FDE68A' },
                { x: 180, delay: '4.5s', fill: '#7DD3FC' },
              ].map((p, i) => (
                <ellipse
                  key={i}
                  cx={p.x}
                  cy="20"
                  rx="7"
                  ry="4"
                  fill={p.fill}
                  stroke="#0F172A"
                  strokeWidth="1.6"
                  className="animate-petal"
                  style={{ animationDelay: p.delay }}
                />
              ))}
            </svg>

            {/* Playful tilted comic SFX badge in corner */}
            <div className="sfx-stamp pointer-events-none absolute right-5 top-4 rotate-6 rounded-xl border-[3px] border-[#0F172A] bg-[#FBBF24] px-3.5 py-1 text-2xl text-[#0F172A] shadow-comic-sm">
              S-RANK DOJO!
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE ANIMATED DEPENDENCY-PATH DISCOVERY RIBBON */}
      <section className="mx-auto mt-8 w-full max-w-[1680px] px-5 lg:px-10">
        <div className="comic-panel overflow-hidden bg-[#FFFDF7]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-[#0F172A] bg-[#FEF0D4] px-5 py-3">
            <div className="flex items-center gap-2.5">
              <span className="h-3.5 w-3.5 rounded-full border-2 border-[#0F172A] bg-[#0EA5E9]" />
              <span className="font-comic text-2xl text-[#0F172A]">Interactive Training Path</span>
            </div>
            <span className="font-mono text-xs font-bold text-[#475569]">
              Click any node to light up its chakra route &amp; preview below
            </span>
          </div>

          <div className="grid grid-cols-1 items-center gap-6 p-5 xl:grid-cols-[1.3fr_0.7fr]">
            {/* SVG Constellation with Animated Flowing Chakra Arrows */}
            <svg viewBox="0 0 765 156" className="w-full" aria-label="Curriculum dependency path">
              {PATH_EDGES.map((edge, i) => {
                const a = PATH_NODES[edge.from];
                const b = PATH_NODES[edge.to];
                const active = focusId === edge.from || focusId === edge.to;
                const unlocked = progress.completedArcs.includes(edge.from);
                const mx = (a.x + b.x) / 2;
                const d = `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
                return (
                  <g key={i}>
                    <path d={d} fill="none" stroke="#CBD5E1" strokeWidth="6" />
                    <path
                      d={d}
                      fill="none"
                      stroke={active ? '#E11D48' : unlocked ? '#059669' : '#0284C7'}
                      strokeWidth={active ? '5' : '3.5'}
                      strokeDasharray={active || unlocked ? '12 6' : '8 10'}
                      className={active || unlocked ? 'animate-chakra-dash' : ''}
                    />
                  </g>
                );
              })}

              {ARCS.map((arc) => {
                const pos = PATH_NODES[arc.id];
                const sty = ARC_COMIC_STYLE[arc.id];
                const isSelected = selectedArcId === arc.id;
                const isDone = progress.completedArcs.includes(arc.id);
                return (
                  <g
                    key={arc.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    onClick={() => handleSelect(arc)}
                    onMouseEnter={() => setHoveredArcId(arc.id)}
                    onMouseLeave={() => setHoveredArcId(null)}
                    style={{ cursor: 'pointer' }}
                  >
                    <circle
                      r={isSelected ? 30 : 25}
                      fill={isDone ? '#FBBF24' : sty.bg}
                      stroke="#0F172A"
                      strokeWidth={isSelected ? 4.5 : 3.5}
                    />
                    <text
                      y="7"
                      textAnchor="middle"
                      fontSize="22"
                      fill="#0F172A"
                      className="font-kanji"
                    >
                      {sty.kanji}
                    </text>
                    <text
                      y={pos.y > 90 ? 42 : -36}
                      textAnchor="middle"
                      fontFamily="JetBrains Mono, monospace"
                      fontSize="11.5"
                      fontWeight="800"
                      fill="#0F172A"
                    >
                      A0{arc.number} {arc.shortTitle}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Inline Selected Arc Preview (NO colliding fixed bottom-left box!) */}
            <div className="rounded-2xl border-[2.5px] border-[#0F172A] p-4 shadow-[3px_3px_0px_#0F172A]" style={{ backgroundColor: ARC_COMIC_STYLE[selectedArc.id].bg }}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-extrabold uppercase text-[#0F172A]">
                  Selected · Arc 0{selectedArc.number}
                </span>
                <span className="rounded border-2 border-[#0F172A] bg-white px-2 py-0.5 font-mono text-xs font-bold">
                  {progress.mastery[selectedArc.id] || 0}%
                </span>
              </div>
              <h3 className="mt-1 font-comic text-2xl text-[#0F172A]">{selectedArc.title}</h3>
              <p className="mt-1 text-sm font-semibold leading-snug text-[#1E293B]">
                {selectedArc.coreQuestion}
              </p>
              <button
                onClick={() => onEnterArc(selectedArc.id)}
                className="comic-btn mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2 font-display text-sm font-bold text-[#FBBF24]"
              >
                Unseal Scroll Now <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FULL-WIDTH 6-ARC COLORED MANHWA STORYBOARD GRID */}
      <section id="arc-grid" className="mx-auto mt-10 w-full max-w-[1680px] scroll-mt-24 px-5 lg:px-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-comic text-4xl text-[#0F172A]">Choose Your Training Arc</h2>
          <span className="rounded-lg border-[2.5px] border-[#0F172A] bg-white px-3.5 py-1 font-mono text-xs font-bold text-[#334155]">
            Click any card to unseal its full scroll
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {ARCS.map((arc, idx) => {
            const sty = ARC_COMIC_STYLE[arc.id];
            const done = progress.completedArcs.includes(arc.id);
            const mastery = progress.mastery[arc.id] || 0;
            const isSelected = selectedArcId === arc.id;

            return (
              <motion.article
                key={arc.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => handleSelect(arc)}
                onMouseEnter={() => setHoveredArcId(arc.id)}
                onMouseLeave={() => setHoveredArcId(null)}
                className={`comic-panel comic-panel-hover group relative flex cursor-pointer flex-col justify-between overflow-hidden ${
                  isSelected ? 'ring-4 ring-[#F59E0B]' : ''
                }`}
              >
                {done && (
                  <span className="sfx-stamp pointer-events-none absolute right-4 top-20 z-10 -rotate-12 rounded-lg border-[2.5px] border-[#0F172A] bg-[#FBBF24] px-2.5 py-0.5 text-xl text-[#0F172A]">
                    SEALED!
                  </span>
                )}

                <div
                  className="halftone-dots relative flex items-center justify-between gap-3 border-b-[3px] border-[#0F172A] px-5 py-5"
                  style={{ backgroundColor: sty.bg }}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-md border-2 border-[#0F172A] px-2.5 py-0.5 font-mono text-xs font-extrabold text-white shadow-[2px_2px_0px_#0F172A]"
                        style={{ backgroundColor: sty.badge }}
                      >
                        ARC 0{arc.number}
                      </span>
                      <span className="rounded-md border-2 border-[#0F172A] bg-white px-2 py-0.5 font-mono text-xs font-bold text-[#0F172A]">
                        +{arc.xpReward} XP
                      </span>
                    </div>
                    <h3 className="mt-2.5 font-comic text-3xl text-[#0F172A]">{arc.title}</h3>
                    <p className="mt-1 font-display text-sm font-bold text-[#1E293B]">
                      {sty.tagline}
                    </p>
                  </div>

                  <motion.div
                    whileHover={{ rotate: -8, scale: 1.08 }}
                    className="font-kanji flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-[3px] border-[#0F172A] bg-white text-4xl shadow-[3px_3px_0px_#0F172A] transition-transform group-hover:-rotate-6 group-hover:scale-105"
                    style={{ color: sty.badge }}
                    aria-hidden="true"
                  >
                    {sty.kanji}
                  </motion.div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-[15.5px] leading-relaxed text-[#1E293B]">
                      {arc.missionBriefing}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {arc.prerequisites.length === 0 ? (
                        <span className="rounded-md border-2 border-[#0F172A] bg-[#D1FAE5] px-2.5 py-0.5 font-mono text-xs font-bold text-[#065F46]">
                          Open Entry
                        </span>
                      ) : (
                        arc.prerequisites.map((pre) => {
                          const pArc = ARCS.find((a) => a.id === pre);
                          const met = progress.completedArcs.includes(pre);
                          return (
                            <span
                              key={pre}
                              className={`inline-flex items-center gap-1 rounded-md border-2 border-[#0F172A] px-2 py-0.5 font-mono text-xs font-bold ${
                                met ? 'bg-[#D1FAE5] text-[#065F46]' : 'bg-[#F1F5F9] text-[#475569]'
                              }`}
                            >
                              {met ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                              Arc 0{pArc?.number}
                            </span>
                          );
                        })
                      )}
                      <span className="inline-flex items-center gap-1 rounded-md border-2 border-[#0F172A] bg-[#FFE4E6] px-2.5 py-0.5 font-mono text-xs font-bold text-[#9F1239]">
                        <Swords className="h-3.5 w-3.5" /> {arc.bossName}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div>
                      <div className="mb-1 flex justify-between font-mono text-xs font-bold text-[#334155]">
                        <span>Mastery</span>
                        <span>{mastery}%</span>
                      </div>
                      <div className="h-3.5 overflow-hidden rounded-full border-2 border-[#0F172A] bg-[#FEF0D4]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${mastery}%` }}
                          transition={{ duration: 0.7, ease: 'easeOut', delay: 0.1 + idx * 0.05 }}
                          className="h-full"
                          style={{ backgroundColor: sty.badge }}
                        />
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEnterArc(arc.id);
                      }}
                      className="comic-btn flex w-full items-center justify-center gap-2 rounded-xl py-3 font-display text-base font-bold text-white"
                      style={{ backgroundColor: sty.badge }}
                    >
                      Open Arc 0{arc.number} Scroll
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
