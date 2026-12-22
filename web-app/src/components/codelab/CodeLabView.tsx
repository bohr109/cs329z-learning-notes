import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  CheckCircle2,
  Code2,
  Eye,
  EyeOff,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react';
import { CodeLab, LabTestResult } from '../../types/dojo';
import { useProgress } from '../../store/progressStore';
import { runPythonLabTests } from './pyodideRunner';
import { GlassScroll } from '../common/GlassScroll';
import { SimulatedTracePreview } from './SimulatedTracePreview';

interface CodeLabViewProps {
  lab: CodeLab;
}

export const CodeLabView: React.FC<CodeLabViewProps> = ({ lab }) => {
  const { completeLab, setMentorHints, setMentorMessage, progress } = useProgress();
  const [code, setCode] = useState(lab.starterCode);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<string>('');
  const [results, setResults] = useState<LabTestResult[] | null>(null);
  const [stdout, setStdout] = useState<string[]>([]);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  const alreadyPassed = progress.completedLabs.includes(lab.arcId);

  useEffect(() => {
    setCode(lab.starterCode);
    setResults(null);
    setRuntimeError(null);
    setStdout([]);
    setShowSolution(false);
    setMentorHints(`lab-${lab.id}`, lab.hints);
    return () => setMentorHints(null, null);
  }, [lab, setMentorHints]);

  const handleRun = async () => {
    setRunning(true);
    setRuntimeError(null);
    setStatus('Booting Python sandbox...');
    const outcome = await runPythonLabTests(code, lab.testHarnessCode, setStatus);
    setRunning(false);
    setStatus('');
    setStdout(outcome.stdout);
    setElapsedMs(outcome.elapsedMs);

    if (outcome.error) {
      setRuntimeError(outcome.error);
      setResults([]);
      setMentorMessage({
        state: 'genjutsu_warning',
        tag: 'TRACEBACK',
        headline: 'Python raised an exception.',
        body: 'Check the exact error below or unseal a Hint Scroll.',
      });
      return;
    }

    setResults(outcome.results);
    const passed = outcome.results.filter((r) => r.passed).length;
    const total = outcome.results.length;
    completeLab(lab.arcId, passed, total);

    if (passed === total && total > 0) {
      setMentorMessage({
        state: 'triumph',
        tag: 'ALL GREEN!',
        headline: `${lab.title}: ${passed}/${total} verified!`,
        body: 'Rock-solid harness code. Ready for the S-Rank Boss Trial?',
      });
    } else {
      setMentorMessage({
        state: 'intel_gathering',
        tag: `${passed}/${total} PASS`,
        headline: 'Inspect the red assertions below.',
        body: 'Tighten the failing guard and run again!',
      });
    }
  };

  return (
    <GlassScroll accent="cyan" className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border-2 border-[#0F172A] bg-[#38BDF8] px-2.5 py-0.5 font-mono text-xs font-bold text-[#0F172A]">
              <Code2 className="h-3.5 w-3.5" /> Live Python Sandbox
            </span>
            {alreadyPassed && (
              <span className="inline-flex items-center gap-1 rounded-md border-2 border-[#0F172A] bg-[#A7F3D0] px-2.5 py-0.5 font-mono text-xs font-bold text-[#065F46]">
                <CheckCircle2 className="h-3.5 w-3.5" /> Cleared
              </span>
            )}
          </div>
          <h3 className="mt-2 font-display text-2xl font-bold text-[#0F172A]">{lab.title}</h3>
          <p className="mt-1 text-[15px] leading-relaxed text-[#334155]">{lab.objective}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => setCode(lab.starterCode)} className="comic-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 font-mono text-xs font-bold text-[#0F172A]">
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
          <button onClick={() => setShowSolution((s) => !s)} className="comic-btn inline-flex items-center gap-1.5 rounded-xl bg-[#FEF3C7] px-3.5 py-2 font-mono text-xs font-bold text-[#92400E]">
            {showSolution ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {showSolution ? 'Hide Ref' : 'Reference'}
          </button>
          <button
            onClick={handleRun}
            disabled={running}
            className="comic-btn inline-flex items-center gap-2 rounded-xl bg-[#059669] px-5 py-2 font-display text-sm font-extrabold text-white disabled:opacity-60"
          >
            {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            {running ? 'Running...' : 'Run & Grade Tests'}
          </button>
        </div>
      </div>

      {/* Constraints */}
      <div className="grid grid-cols-1 gap-2.5 rounded-xl border-2 border-[#0F172A] bg-[#FEF0D4] p-4 md:grid-cols-2">
        {lab.constraints.map((c, i) => (
          <div key={i} className="flex items-start gap-2.5 text-sm font-medium text-[#0F172A]">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full border border-[#0F172A] bg-[#0EA5E9]" />
            <span>{c}</span>
          </div>
        ))}
      </div>

      <SimulatedTracePreview labId={lab.id} />

      <div className={`grid grid-cols-1 gap-4 ${showSolution ? 'lg:grid-cols-2' : ''}`}>
        <div className="overflow-hidden rounded-xl border-[3px] border-[#0F172A] bg-[#0F172A] shadow-comic-sm">
          <div className="flex items-center justify-between border-b-2 border-slate-700 px-4 py-2 font-mono text-xs font-bold text-slate-200">
            <span>solution.py (editable)</span>
            {lab.repoBasis && <span className="text-[#34D399]">basis: {lab.repoBasis}</span>}
          </div>
          <Editor
            height="360px"
            defaultLanguage="python"
            theme="vs-dark"
            value={code}
            onChange={(val) => setCode(val || '')}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              fontFamily: '"JetBrains Mono", monospace',
              scrollBeyondLastLine: false,
              wordWrap: 'on',
              padding: { top: 12 },
            }}
          />
        </div>

        {showSolution && (
          <div className="overflow-hidden rounded-xl border-[3px] border-[#0F172A] bg-[#0F172A] shadow-comic-sm">
            <div className="flex items-center justify-between border-b-2 border-slate-700 bg-[#B45309] px-4 py-2 font-mono text-xs font-bold text-white">
              <span>reference_solution.py</span>
              <button onClick={() => { setCode(lab.referenceSolution); setShowSolution(false); }} className="underline">
                Load into Editor
              </button>
            </div>
            <Editor
              height="360px"
              defaultLanguage="python"
              theme="vs-dark"
              value={lab.referenceSolution}
              options={{
                readOnly: true,
                minimap: { enabled: false },
                fontSize: 13.5,
                fontFamily: '"JetBrains Mono", monospace',
                scrollBeyondLastLine: false,
                wordWrap: 'on',
                padding: { top: 12 },
              }}
            />
          </div>
        )}
      </div>

      {/* Test Output */}
      <div className="rounded-xl border-[3px] border-[#0F172A] bg-white p-4 shadow-comic-sm">
        <div className="mb-2.5 flex items-center justify-between font-mono text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
          <span className="inline-flex items-center gap-1.5">
            <Terminal className="h-4 w-4 text-[#059669]" />
            Test &amp; Telemetry Output
          </span>
          {elapsedMs !== null && <span className="text-[#0284C7]">{elapsedMs} ms</span>}
        </div>

        {running && status && (
          <div className="flex items-center gap-2 py-2 font-mono text-sm font-bold text-[#0284C7]">
            <Loader2 className="h-4 w-4 animate-spin" /> {status}
          </div>
        )}

        {runtimeError && (
          <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border-2 border-[#0F172A] bg-[#FEE2E2] p-3 font-mono text-xs text-[#991B1B]">
            {runtimeError}
          </pre>
        )}

        {!running && !runtimeError && results === null && (
          <p className="text-sm font-medium text-[#475569]">
            Click <strong>Run &amp; Grade Tests</strong> to execute Python in-browser (Pyodide WASM, zero API keys). {lab.expectedTraceNote}
          </p>
        )}

        {results && results.length > 0 && (
          <div className="space-y-2">
            {results.map((r, i) => (
              <div
                key={i}
                className={`flex items-start justify-between gap-2 rounded-lg border-2 border-[#0F172A] px-3.5 py-2.5 font-mono text-xs font-bold ${
                  r.passed ? 'bg-[#A7F3D0] text-[#065F46]' : 'bg-[#FECDD3] text-[#9F1239]'
                }`}
              >
                <span className="flex items-center gap-2">
                  {r.passed ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />}
                  {r.name}
                </span>
                <span className="text-right">{r.message}</span>
              </div>
            ))}
          </div>
        )}

        {stdout.length > 0 && (
          <pre className="mt-3 rounded-lg border-2 border-[#0F172A] bg-[#0F172A] p-3 font-mono text-xs text-slate-200">
            {stdout.join('\n')}
          </pre>
        )}
      </div>
    </GlassScroll>
  );
};
