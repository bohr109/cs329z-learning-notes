import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { ThreeViewport } from '../ThreeViewport';
import { useProgress } from '../../../store/progressStore';

type CallScenario = 'valid' | 'malformed' | 'hallucinated_tool' | 'silent_403';

const SCENARIO_META: Record<
  CallScenario,
  { label: string; payload: string; verdict: 'PASS' | 'DEFLECT' | 'WARN'; color: string; bg: string; sfx: string; stopAt: number; feedback: string }
> = {
  valid: {
    label: 'Valid Call',
    payload: 'calculator({"expression": "0.9 ** 3"})',
    verdict: 'PASS',
    color: '#059669',
    bg: '#A7F3D0',
    sfx: 'SUMMON OK!',
    stopAt: 3,
    feedback: 'All 4 gates passed! Sandbox evaluates AST safely and returns "0.729".',
  },
  malformed: {
    label: 'Wrapper Bug',
    payload: 'calculator({"expression": "calculator.Evaluate(\'0.9**3\')"})',
    verdict: 'DEFLECT',
    color: '#D97706',
    bg: '#FDE68A',
    sfx: 'REJECTED!',
    stopAt: 2,
    feedback: 'Bounced at Schema/AST Seal: "only numbers and + - * / ** ( ) allowed".',
  },
  hallucinated_tool: {
    label: 'Fake Tool',
    payload: 'drop_prod_cache({"force": true})',
    verdict: 'DEFLECT',
    color: '#E11D48',
    bg: '#FECDD3',
    sfx: 'SEALED!!',
    stopAt: 0,
    feedback: 'Blocked at Tool Allowlist Gate: unknown tool "drop_prod_cache".',
  },
  silent_403: {
    label: 'Silent 403',
    payload: 'query_logs({"service": "payments"})',
    verdict: 'WARN',
    color: '#7C3AED',
    bg: '#DDD6FE',
    sfx: 'BLINDED!',
    stopAt: 3,
    feedback: 'DANGER: HTTP 200 returned [] — actually missing IAM read permission on log bucket!',
  },
};

export const SummoningGate3D: React.FC = () => {
  const { setMentorMessage } = useProgress();
  const [scenario, setScenario] = useState<CallScenario>('malformed');
  const meta = SCENARIO_META[scenario];
  const gates = ['1. Select Tool', '2. Build Args', '3. Schema Seal', '4. Sandbox Run'];

  const trigger = (s: CallScenario) => {
    setScenario(s);
    setMentorMessage({
      state: s === 'valid' ? 'triumph' : s === 'silent_403' ? 'genjutsu_warning' : 'intel_gathering',
      tag: SCENARIO_META[s].verdict,
      headline: SCENARIO_META[s].label,
      body: SCENARIO_META[s].feedback,
    });
  };

  return (
    <ThreeViewport
      title="Summoning Contract Gate (MCP Validation)"
      telemetry={
        <span className="rounded-lg border-2 border-[#0F172A] px-3 py-1 font-mono text-xs font-bold text-white" style={{ backgroundColor: meta.color }}>
          {meta.verdict}: {meta.sfx}
        </span>
      }
      controls={
        <div className="flex flex-wrap gap-2">
          {(['valid', 'malformed', 'hallucinated_tool', 'silent_403'] as CallScenario[]).map((s) => (
            <button
              key={s}
              onClick={() => trigger(s)}
              className={`comic-btn rounded-xl px-4 py-2 font-display text-sm font-bold ${
                scenario === s ? 'text-white' : 'bg-white text-[#0F172A]'
              }`}
              style={scenario === s ? { backgroundColor: SCENARIO_META[s].color } : undefined}
            >
              {SCENARIO_META[s].label}
            </button>
          ))}
        </div>
      }
    >
      <div className="space-y-5">
        {/* 4-Gate Comic Pipeline */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {gates.map((g, idx) => {
            const isBlocked = meta.verdict === 'DEFLECT' && idx === meta.stopAt;
            const isWarn = meta.verdict === 'WARN' && idx === 3;
            const isPassed = idx < meta.stopAt || (meta.verdict === 'PASS' && idx <= 3);
            const cardBg = isBlocked ? '#FECDD3' : isWarn ? '#DDD6FE' : isPassed ? '#A7F3D0' : '#F1F5F9';

            return (
              <motion.div
                key={g}
                animate={{ scale: isBlocked || isWarn ? 1.03 : 1 }}
                className="relative flex flex-col items-center rounded-2xl border-[3px] border-[#0F172A] p-4 text-center shadow-comic-sm"
                style={{ backgroundColor: cardBg }}
              >
                <span className="font-comic text-xl tracking-wide text-[#0F172A]">{g}</span>
                <div className="mt-2">
                  {isBlocked ? (
                    <span className="sfx-stamp rounded-md border-2 border-[#0F172A] bg-[#E11D48] px-2.5 py-0.5 text-lg text-white">
                      {meta.sfx}
                    </span>
                  ) : isWarn ? (
                    <span className="inline-flex items-center gap-1 rounded-md border-2 border-[#0F172A] bg-[#7C3AED] px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                      <ShieldAlert className="h-3.5 w-3.5" /> HTTP 200 []
                    </span>
                  ) : isPassed ? (
                    <span className="inline-flex items-center gap-1 rounded-md border-2 border-[#0F172A] bg-[#059669] px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                      <CheckCircle2 className="h-3.5 w-3.5" /> OK
                    </span>
                  ) : (
                    <span className="font-mono text-xs font-bold text-[#64748B]">SKIPPED</span>
                  )}
                </div>
                {idx < 3 && (
                  <ArrowRight className="mt-2 hidden h-5 w-5 text-[#0F172A] lg:absolute lg:-right-4 lg:top-1/2 lg:mt-0 lg:block lg:-translate-y-1/2" />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Speech Bubble Payload & Feedback */}
        <div className="rounded-2xl border-[3px] border-[#0F172A] p-5 shadow-comic-sm" style={{ backgroundColor: meta.bg }}>
          <div className="font-mono text-xs font-bold uppercase text-[#0F172A]">Proposed Tool Call</div>
          <code className="mt-1 block break-all rounded-lg border-2 border-[#0F172A] bg-white px-3 py-2 font-mono text-sm font-bold text-[#0F172A]">
            {meta.payload}
          </code>
          <p className="mt-3 text-[15px] font-semibold text-[#0F172A]">{meta.feedback}</p>
        </div>
      </div>
    </ThreeViewport>
  );
};
