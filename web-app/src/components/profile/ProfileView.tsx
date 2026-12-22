import React from 'react';
import { ArrowRight, Bookmark, CheckCircle2, RotateCcw, Trophy } from 'lucide-react';
import { ARCS } from '../../data/arcs';
import { FIELD_SCROLLS } from '../../data/fieldScrolls';
import { SHINOBI_RANKS, getNextRank, getRankForXp } from '../../data/ranks';
import { useProgress } from '../../store/progressStore';
import { ArcId } from '../../types/dojo';
import { GlassScroll } from '../common/GlassScroll';
import { MasteryRadar } from '../layout/MasteryRadar';
import { FieldScrollCard } from '../common/FieldScrollCard';

interface ProfileViewProps {
  onSelectArc: (arcId: ArcId) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ onSelectArc }) => {
  const { progress, resetProgress } = useProgress();
  const rank = getRankForXp(progress.xp);
  const nextRank = getNextRank(progress.xp);
  const savedScrolls = FIELD_SCROLLS.filter((s) => progress.bookmarkedScrolls.includes(s.id));

  return (
    <main className="mx-auto w-full max-w-[1620px] space-y-8 px-5 pb-32 pt-8 lg:px-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-xs font-extrabold uppercase tracking-widest text-[#E11D48]">
            Shinobi Telemetry &amp; Dossier
          </span>
          <h1 className="font-comic text-5xl tracking-wide text-[#0F172A]">Mastery Radar &amp; Rank Ladder</h1>
        </div>
        <button
          onClick={() => {
            if (window.confirm('Reset all local XP, quiz scores, and bookmarks?')) resetProgress();
          }}
          className="comic-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 font-mono text-xs font-bold text-[#0F172A]"
        >
          <RotateCcw className="h-4 w-4" /> Reset Progress
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <GlassScroll accent="cyan" className="flex flex-col items-center justify-center">
          <h2 className="mb-3 font-comic text-2xl tracking-wide text-[#0F172A]">
            6-Axis CS329Z Mastery Radar
          </h2>
          <MasteryRadar mastery={progress.mastery} />
          <div className="mt-5 grid w-full grid-cols-3 gap-3 text-center font-mono">
            <div className="rounded-xl border-2 border-[#0F172A] bg-[#BAE6FD] p-3">
              <div className="text-2xl font-extrabold text-[#0F172A]">{progress.xp}</div>
              <div className="text-xs font-bold text-[#0C4A6E]">Total XP</div>
            </div>
            <div className="rounded-xl border-2 border-[#0F172A] bg-[#A7F3D0] p-3">
              <div className="text-2xl font-extrabold text-[#0F172A]">{progress.completedLabs.length}/6</div>
              <div className="text-xs font-bold text-[#065F46]">Python Labs</div>
            </div>
            <div className="rounded-xl border-2 border-[#0F172A] bg-[#FDE68A] p-3">
              <div className="text-2xl font-extrabold text-[#0F172A]">{progress.completedArcs.length}/6</div>
              <div className="text-xs font-bold text-[#92400E]">Bosses</div>
            </div>
          </div>
        </GlassScroll>

        <GlassScroll accent="amber" className="space-y-3">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#D97706]" />
            <h2 className="font-comic text-2xl tracking-wide text-[#0F172A]">Shinobi Rank Ladder</h2>
          </div>
          <div className="space-y-2.5">
            {SHINOBI_RANKS.map((r) => {
              const isCurrent = r.id === rank.id;
              const unlocked = progress.xp >= r.minXp;
              return (
                <div
                  key={r.id}
                  className={`flex items-center justify-between rounded-xl border-2 border-[#0F172A] p-3 ${
                    isCurrent ? 'bg-[#FEF3C7] shadow-comic-sm' : unlocked ? 'bg-white' : 'bg-[#F1F5F9] opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="font-kanji flex h-10 w-10 items-center justify-center rounded-lg border-2 border-[#0F172A] bg-white text-lg"
                      style={{ color: r.badgeColor }}
                    >
                      {r.kanji}
                    </span>
                    <div>
                      <div className="flex items-center gap-2 font-display text-base font-bold text-[#0F172A]">
                        {r.name}
                        {isCurrent && (
                          <span className="rounded border border-[#0F172A] bg-[#FBBF24] px-1.5 py-0.5 font-mono text-[11px] font-bold">
                            NOW
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-xs font-semibold text-[#475569]">{r.minXp.toLocaleString()}+ XP</p>
                    </div>
                  </div>
                  {unlocked && <CheckCircle2 className="h-5 w-5 text-[#059669]" />}
                </div>
              );
            })}
          </div>
          {nextRank && (
            <p className="font-mono text-xs font-bold text-[#475569]">
              {nextRank.minXp - progress.xp} XP needed for <strong className="text-[#B45309]">{nextRank.name}</strong>.
            </p>
          )}
        </GlassScroll>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {ARCS.map((arc) => {
          const qRec = progress.quizScores[arc.id];
          const labDone = progress.completedLabs.includes(arc.id);
          return (
            <button key={arc.id} onClick={() => onSelectArc(arc.id)} className="comic-panel comic-panel-hover p-5 text-left">
              <div className="flex items-center justify-between font-mono text-xs font-extrabold">
                <span style={{ color: arc.themeColor }}>ARC 0{arc.number}</span>
                <span className="text-[#0F172A]">{progress.mastery[arc.id] || 0}%</span>
              </div>
              <div className="mt-1 font-comic text-2xl text-[#0F172A]">{arc.title}</div>
              <div className="mt-2 flex items-center gap-2 font-mono text-xs font-semibold text-[#475569]">
                <span className={labDone ? 'text-[#059669]' : ''}>Lab: {labDone ? 'PASS' : 'Pending'}</span>
                <span>·</span>
                <span>Boss: {qRec ? `${qRec.best}/${qRec.total}` : 'Untried'}</span>
              </div>
              <div className="mt-3 inline-flex items-center gap-1 font-display text-sm font-bold text-[#0284C7]">
                Enter Dojo <ArrowRight className="h-4 w-4" />
              </div>
            </button>
          );
        })}
      </div>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Bookmark className="h-5 w-5 text-[#D97706]" />
          <h2 className="font-comic text-3xl text-[#0F172A]">
            Bookmarked Field Scrolls ({savedScrolls.length})
          </h2>
        </div>
        {savedScrolls.length === 0 ? (
          <p className="text-sm font-medium text-[#475569]">
            Bookmark any paper or blog scroll inside an Arc to pin it here.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {savedScrolls.map((s) => (
              <FieldScrollCard key={s.id} scroll={s} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
};
