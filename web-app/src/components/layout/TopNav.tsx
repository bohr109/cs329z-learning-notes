import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Layers, Map, Radar, Search, Zap } from 'lucide-react';
import { useProgress } from '../../store/progressStore';
import { getNextRank, getRankForXp } from '../../data/ranks';

interface TopNavProps {
  currentView: 'map' | 'arc' | 'profile' | 'foundations';
  activeArcTitle?: string;
  onGoHome: () => void;
  onOpenFoundations: () => void;
  onOpenProfile: () => void;
  onOpenSearch: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  currentView,
  activeArcTitle,
  onGoHome,
  onOpenFoundations,
  onOpenProfile,
  onOpenSearch,
}) => {
  const { progress } = useProgress();
  const rank = getRankForXp(progress.xp);
  const nextRank = getNextRank(progress.xp);
  const progressPct = nextRank
    ? Math.min(100, Math.round(((progress.xp - rank.minXp) / (nextRank.minXp - rank.minXp)) * 100))
    : 100;

  return (
    <header className="sticky top-0 z-30 w-full border-b-[3px] border-[#0F172A] bg-[#FFFDF7]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[72px] w-full max-w-[1680px] items-center justify-between gap-4 px-5 lg:px-10">
        {/* Comic Brand Emblem */}
        <button
          onClick={onGoHome}
          aria-label="Go to Mount Myoboku World Map"
          className="flex items-center gap-3 text-left transition-transform hover:scale-[1.02]"
        >
          <span
            className="font-kanji flex h-11 w-11 items-center justify-center rounded-xl border-[2.5px] border-[#0F172A] bg-[#E11D48] text-2xl text-white shadow-[2px_2px_0px_#0F172A]"
            aria-hidden="true"
          >
            油
          </span>
          <div className="hidden sm:block">
            <div className="flex items-center gap-2">
              <span className="font-comic text-2xl text-[#0F172A]">AGENTIC DOJO</span>
              <span className="rounded-md border-2 border-[#0F172A] bg-[#38BDF8] px-2 py-0.5 font-mono text-xs font-bold text-[#0F172A]">
                CS329Z
              </span>
            </div>
            <p className="font-mono text-xs font-semibold text-[#475569]">
              {currentView === 'arc' && activeArcTitle ? activeArcTitle : 'Toad Sage Manga Edition'}
            </p>
          </div>
        </button>

        {/* Center Nav Pills with smooth layoutId indicator */}
        <nav aria-label="Primary navigation" className="flex items-center gap-2">
          {[
            { id: 'map', label: 'World Map', icon: Map, color: '#38BDF8', action: onGoHome },
            { id: 'foundations', label: 'Foundations', icon: Layers, color: '#C4B5FD', action: onOpenFoundations },
            { id: 'profile', label: 'Mastery', icon: Radar, color: '#FBBF24', action: onOpenProfile },
          ].map((item) => {
            const Icon = item.icon;
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={item.action}
                className="comic-btn relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-white px-4 py-2 font-display text-sm font-bold text-[#0F172A]"
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0"
                    style={{ backgroundColor: item.color }}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10 hidden md:inline">{item.label}</span>
              </button>
            );
          })}
          <button
            onClick={onOpenSearch}
            aria-label="Open scroll search"
            className="comic-btn inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 font-display text-sm font-bold text-[#0F172A]"
          >
            <Search className="h-4 w-4" />
            <span className="hidden lg:inline">Search</span>
          </button>
        </nav>

        {/* Right XP & Streak Badges */}
        <div className="flex items-center gap-2.5">
          <div
            className="hidden items-center gap-1.5 rounded-xl border-[2.5px] border-[#0F172A] bg-[#FEF3C7] px-3 py-1.5 font-mono text-sm font-bold text-[#0F172A] shadow-[2px_2px_0px_#0F172A] sm:flex"
            title="Current training streak"
          >
            <Flame className="h-4 w-4 text-[#EA580C]" />
            {progress.streak}
          </div>

          <button
            onClick={onOpenProfile}
            aria-label={`View profile and rank: ${rank.name}, ${progress.xp} XP`}
            className="comic-btn flex items-center gap-2.5 rounded-xl bg-[#0F172A] px-3.5 py-2 text-white"
          >
            <Zap className="h-4 w-4 text-[#FBBF24]" />
            <div className="text-left">
              <div className="font-mono text-xs font-bold leading-none text-white">
                {progress.xp} XP
              </div>
              <div className="mt-1 h-2 w-24 overflow-hidden rounded-full border border-white/40 bg-slate-800">
                <div
                  className="h-full transition-all duration-500"
                  style={{ width: `${progressPct}%`, backgroundColor: '#FBBF24' }}
                />
              </div>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};
