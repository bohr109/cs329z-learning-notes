import React, { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { ThreeViewport } from '../ThreeViewport';
import { useProgress } from '../../../store/progressStore';

export const TrajectoryCrucible3D: React.FC = () => {
  const { setMentorMessage } = useProgress();
  const [passRate, setPassRate] = useState(0.76);
  const [k, setK] = useState(5);
  const [swapped, setSwapped] = useState(false);

  const passAtK = (1 - Math.pow(1 - passRate, k)) * 100;
  const passPowK = Math.pow(passRate, k) * 100;
  const illusionGap = +(passAtK - passPowK).toFixed(1);
  const passCount = Math.max(0, Math.min(k, Math.round(k * passRate)));

  const handleRate = (val: number) => {
    setPassRate(val);
    const pow = Math.pow(val, k) * 100;
    const at = (1 - Math.pow(1 - val, k)) * 100;
    if (at - pow > 50) {
      setMentorMessage({
        state: 'genjutsu_warning',
        tag: 'DEMO ILLUSION',
        headline: `pass@${k} = ${at.toFixed(1)}% vs pass^${k} = ${pow.toFixed(1)}%!`,
        body: 'That chasm explains why dazzling demos collapse in production.',
      });
    }
  };

  return (
    <ThreeViewport
      title="Eval Crucible: pass@k vs pass^k Arena"
      telemetry={
        <>
          <span className="rounded-lg border-2 border-[#0F172A] bg-[#A7F3D0] px-3 py-1 font-mono text-xs font-bold text-[#065F46]">
            pass@{k}: {passAtK.toFixed(1)}%
          </span>
          <span className={`rounded-lg border-2 border-[#0F172A] px-3 py-1 font-mono text-xs font-bold ${passPowK < 45 ? 'bg-[#E11D48] text-white' : 'bg-[#FDE68A] text-[#92400E]'}`}>
            pass^{k}: {passPowK.toFixed(1)}%
          </span>
          <span className="rounded-lg border-2 border-[#0F172A] bg-white px-3 py-1 font-mono text-xs font-bold text-[#0F172A]">
            Gap: {illusionGap} pts
          </span>
        </>
      }
      controls={
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-3">
            <label htmlFor="trial-p" className="w-36 whitespace-nowrap font-mono text-sm font-bold text-[#0F172A]">
              Trial p: {Math.round(passRate * 100)}%
            </label>
            <input
              id="trial-p"
              type="range"
              min={0.2}
              max={0.98}
              step={0.02}
              value={passRate}
              onChange={(e) => handleRate(Number(e.target.value))}
              className="chakra-slider"
            />
          </div>
          <div className="flex items-center gap-3">
            <label htmlFor="trial-k" className="w-28 whitespace-nowrap font-mono text-sm font-bold text-[#0F172A]">
              Trials k: {k}
            </label>
            <input
              id="trial-k"
              type="range"
              min={1}
              max={8}
              step={1}
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
              className="chakra-slider"
            />
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Big Side-by-Side Comparison Bars */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border-[3px] border-[#0F172A] bg-white p-5 shadow-comic-sm">
            <div className="flex items-baseline justify-between">
              <span className="font-comic text-2xl text-[#059669]">pass@{k} (Demo Capability)</span>
              <span className="font-mono text-2xl font-extrabold text-[#059669]">{passAtK.toFixed(1)}%</span>
            </div>
            <p className="mt-0.5 text-sm text-[#475569]">At least ONE of {k} attempts succeeds.</p>
            <div className="mt-3 h-7 overflow-hidden rounded-xl border-[3px] border-[#0F172A] bg-[#F1F5F9]">
              <div className="h-full bg-[#10B981] transition-all duration-300" style={{ width: `${passAtK}%` }} />
            </div>
          </div>

          <div className="rounded-2xl border-[3px] border-[#0F172A] bg-white p-5 shadow-comic-sm">
            <div className="flex items-baseline justify-between">
              <span className="font-comic text-2xl text-[#E11D48]">pass^{k} (Prod Reliability)</span>
              <span className="font-mono text-2xl font-extrabold text-[#E11D48]">{passPowK.toFixed(1)}%</span>
            </div>
            <p className="mt-0.5 text-sm text-[#475569]">ALL {k} attempts succeed every single time.</p>
            <div className="mt-3 h-7 overflow-hidden rounded-xl border-[3px] border-[#0F172A] bg-[#F1F5F9]">
              <div className="h-full bg-[#E11D48] transition-all duration-300" style={{ width: `${passPowK}%` }} />
            </div>
          </div>
        </div>

        {/* Visual Rollout Stamp Cards */}
        <div className="rounded-2xl border-[3px] border-[#0F172A] bg-white p-5 shadow-comic-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-display text-base font-extrabold text-[#0F172A]">
              Sampled Rollout Outcomes ({passCount} Pass / {k - passCount} Fail)
            </span>
            <button
              onClick={() => setSwapped((s) => !s)}
              className="comic-btn inline-flex items-center gap-1.5 rounded-xl bg-[#DDD6FE] px-3 py-1.5 font-mono text-xs font-bold text-[#0F172A]"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Judge Order: {swapped ? 'B vs A' : 'A vs B'}
            </button>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {Array.from({ length: k }).map((_, i) => {
              const ok = i < passCount;
              return (
                <div
                  key={i}
                  className={`flex min-w-[92px] flex-1 flex-col items-center rounded-xl border-[3px] border-[#0F172A] py-3 px-2 font-mono shadow-comic-sm ${
                    ok ? 'bg-[#A7F3D0] text-[#065F46]' : 'bg-[#FECDD3] text-[#9F1239]'
                  }`}
                >
                  <span className="text-xs font-bold">Rollout #{i + 1}</span>
                  <span className="font-comic text-2xl tracking-wide">{ok ? 'PASS' : 'FAIL'}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 rounded-xl border-2 border-[#0F172A] bg-[#FEF3C7] px-4 py-2.5 text-sm font-medium text-[#78350F]">
            <strong>Judge Position-Bias Check:</strong> A slot-1-biased judge picks{' '}
            <strong className="text-[#0F172A]">{swapped ? 'Candidate B' : 'Candidate A'}</strong> purely from placement. Always evaluate both <code>(A,B)</code> and <code>(B,A)</code>!
          </div>
        </div>
      </div>
    </ThreeViewport>
  );
};
