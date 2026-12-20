import React from 'react';
import { Bookmark, ExternalLink, ScrollText } from 'lucide-react';
import { FieldScroll, ScrollBadge, ScrollDepth } from '../../types/dojo';
import { useProgress } from '../../store/progressStore';

const BADGE_STYLE: Record<ScrollBadge, string> = {
  'RESEARCH PAPER': 'bg-[#38BDF8] text-[#0F172A]',
  'ENGINEERING BLOG': 'bg-[#34D399] text-[#0F172A]',
  'SPEC / BENCHMARK': 'bg-[#FBBF24] text-[#0F172A]',
  'REPO FIELD NOTE': 'bg-[#C4B5FD] text-[#0F172A]',
};

const DEPTH_STYLE: Record<ScrollDepth, string> = {
  'Genin Core': 'text-emerald-700 bg-emerald-100',
  'Jonin Deep Dive': 'text-amber-800 bg-amber-100',
  'Sage Frontier': 'text-rose-800 bg-rose-100',
};

export const FieldScrollCard: React.FC<{ scroll: FieldScroll }> = ({ scroll }) => {
  const { progress, toggleBookmarkScroll } = useProgress();
  const isSaved = progress.bookmarkedScrolls.includes(scroll.id);

  return (
    <div className="comic-panel comic-panel-hover group flex flex-col justify-between p-5">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-md border-2 border-[#0F172A] px-2.5 py-0.5 font-mono text-xs font-bold tracking-wide shadow-[2px_2px_0px_#0F172A] ${BADGE_STYLE[scroll.badge]}`}
            >
              {scroll.badge}
            </span>
            <span className={`rounded-md border-2 border-[#0F172A] px-2 py-0.5 font-mono text-xs font-bold ${DEPTH_STYLE[scroll.depth]}`}>
              {scroll.depth}
            </span>
          </div>
          <button
            onClick={() => toggleBookmarkScroll(scroll.id)}
            title={isSaved ? 'Remove bookmark' : 'Bookmark scroll'}
            aria-label={isSaved ? 'Remove bookmark' : 'Bookmark scroll'}
            className={`comic-btn rounded-lg p-1.5 ${
              isSaved ? 'bg-[#FBBF24] text-[#0F172A]' : 'bg-white text-[#475569]'
            }`}
          >
            <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>

        <a
          href={scroll.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-start gap-2 font-display text-lg font-bold leading-snug text-[#0F172A] transition-colors group-hover:text-[#0284C7]"
        >
          <span>{scroll.title}</span>
          <ExternalLink className="mt-1 h-4 w-4 shrink-0" />
        </a>

        <p className="mt-1.5 font-mono text-xs font-semibold text-[#475569]">
          {scroll.authorsOrOrg} · {scroll.year}
        </p>

        <div className="mt-4 rounded-xl border-2 border-[#0F172A] bg-[#FEF3C7] p-3.5">
          <div className="mb-1 flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#92400E]">
            <ScrollText className="h-4 w-4" />
            Jiraiya&apos;s Field Note
          </div>
          <p className="text-[15px] leading-relaxed text-[#1E293B]">{scroll.jiraiyaNote}</p>
        </div>
      </div>

      {scroll.repoSourcePath && (
        <div className="mt-4 flex items-center justify-between gap-2 border-t-2 border-dashed border-[#0F172A]/20 pt-3">
          <span className="truncate font-mono text-xs font-medium text-[#475569]">
            src: <strong className="text-[#0F172A]">{scroll.repoSourcePath}</strong>
          </span>
          <a
            href={scroll.url}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 font-mono text-xs font-bold text-[#0284C7] underline hover:text-[#E11D48]"
          >
            Read ↗
          </a>
        </div>
      )}
    </div>
  );
};
