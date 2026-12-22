import React, { useMemo, useState } from 'react';

// Logits match 02b ("start" ~50%, "begin" ~30%, "end" ~15%, remaining ~5% split into 2 illustrative words)
const CANDIDATES = [
  { token: 'start', logit: 2.3 },
  { token: 'begin', logit: 1.79 },
  { token: 'end', logit: 1.1 },
  { token: 'sleep', logit: -0.2 },
  { token: 'explode', logit: -1.1 },
];

export const DecodingDiagram: React.FC = () => {
  const [temp, setTemp] = useState(1.0);
  const [topK, setTopK] = useState(5);
  const [topP, setTopP] = useState(1.0);

  const dist = useMemo(() => {
    const t = Math.max(0.08, temp);
    const exps = CANDIDATES.map((c) => Math.exp(c.logit / t));
    const sum = exps.reduce((a, b) => a + b, 0);
    const raw = CANDIDATES.map((c, i) => ({ ...c, rawProb: (exps[i] / sum) * 100 }));
    let cum = 0;
    const flagged = raw.map((item, i) => {
      const inK = i < topK;
      const inP = cum < topP * 100 || i === 0;
      cum += item.rawProb;
      return { ...item, kept: inK && inP };
    });
    // Renormalize kept tokens so final sampling weights sum to 100% (matching 02b!)
    const keptSum = flagged.filter((f) => f.kept).reduce((s, f) => s + f.rawProb, 0) || 1;
    return flagged.map((f) => ({
      ...f,
      finalProb: f.kept ? (f.rawProb / keptSum) * 100 : 0,
    }));
  }, [temp, topK, topP]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 rounded-xl border-2 border-[#0F172A] bg-[#FEF0D4] p-4 sm:grid-cols-3">
        <div>
          <label htmlFor="dec-temp" className="font-mono text-xs font-bold text-[#0F172A]">Temperature T: {temp.toFixed(2)}</label>
          <input id="dec-temp" type="range" min={0.1} max={2.0} step={0.05} value={temp} onChange={(e) => setTemp(Number(e.target.value))} className="chakra-slider mt-1.5" />
        </div>
        <div>
          <label htmlFor="dec-k" className="font-mono text-xs font-bold text-[#0F172A]">Top-k: {topK}</label>
          <input id="dec-k" type="range" min={1} max={5} step={1} value={topK} onChange={(e) => setTopK(Number(e.target.value))} className="chakra-slider mt-1.5" />
        </div>
        <div>
          <label htmlFor="dec-p" className="font-mono text-xs font-bold text-[#0F172A]">Top-p: {topP.toFixed(2)}</label>
          <input id="dec-p" type="range" min={0.5} max={1.0} step={0.05} value={topP} onChange={(e) => setTopP(Number(e.target.value))} className="chakra-slider mt-1.5" />
        </div>
      </div>

      <div className="space-y-2.5 rounded-2xl border-[3px] border-[#0F172A] bg-white p-5 shadow-[3px_3px_0px_#0F172A]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold uppercase text-[#059669]">
            Prefix: &ldquo;The class was about to ___&rdquo; (Renormalized Sampling Weights)
          </span>
          <span className="font-mono text-xs font-bold text-[#475569]">
            Kept sum: 100.0%
          </span>
        </div>
        {dist.map((d) => (
          <div key={d.token} className="grid grid-cols-[110px_1fr_88px] items-center gap-3">
            <span className={`font-mono text-sm font-bold ${d.kept ? 'text-[#0F172A]' : 'text-[#94A3B8] line-through'}`}>
              &ldquo;{d.token}&rdquo;
            </span>
            <div className="h-6 overflow-hidden rounded-lg border-2 border-[#0F172A] bg-[#F1F5F9]">
              <div
                className={`h-full transition-all duration-200 ${d.kept ? 'bg-[#10B981]' : 'bg-[#CBD5E1]'}`}
                style={{ width: `${d.kept ? Math.max(2, d.finalProb) : Math.max(1.5, d.rawProb)}%` }}
              />
            </div>
            <span className="text-right font-mono text-xs font-bold text-[#0F172A]">
              {d.kept ? `${d.finalProb.toFixed(1)}%` : 'PRUNED'}
            </span>
          </div>
        ))}
        <p className="pt-1 font-mono text-[11px] font-medium text-[#64748B]">
          Note: &ldquo;sleep&rdquo; and &ldquo;explode&rdquo; illustratively split the combined 5% &ldquo;other&rdquo; bucket from 02b. After Top-k / Top-p pruning, kept tokens are renormalized to sum to 100%.
        </p>
      </div>
    </div>
  );
};
