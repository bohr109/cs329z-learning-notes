import { LabTestResult } from '../../types/dojo';

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    get: (name: string) => { toJs: (opts?: { dict_converter?: typeof Object.fromEntries }) => unknown; destroy?: () => void } | undefined;
  };
  setStdout: (opts: { batched: (msg: string) => void }) => void;
  setStderr: (opts: { batched: (msg: string) => void }) => void;
}

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

let pyodidePromise: Promise<PyodideInstance> | null = null;
const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Could not load Pyodide WebAssembly from CDN.'));
    document.head.appendChild(script);
  });
}

export async function getPyodide(onStatus?: (msg: string) => void): Promise<PyodideInstance> {
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = (async () => {
    onStatus?.('Loading Pyodide WebAssembly runtime (~10MB, cached after first run)...');
    await loadScript(`${PYODIDE_CDN}pyodide.js`);
    if (!window.loadPyodide) {
      throw new Error('Pyodide loader failed to initialize.');
    }
    onStatus?.('Initializing in-browser Python 3.12 sandbox...');
    const py = await window.loadPyodide({ indexURL: PYODIDE_CDN });
    onStatus?.('Python runtime ready.');
    return py;
  })();
  try {
    return await pyodidePromise;
  } catch (err) {
    pyodidePromise = null;
    throw err;
  }
}

export interface PythonRunOutcome {
  ok: boolean;
  stdout: string[];
  stderr: string[];
  results: LabTestResult[];
  elapsedMs: number;
  error?: string;
}

export async function runPythonLabTests(
  userCode: string,
  testHarnessCode: string,
  onStatus?: (msg: string) => void
): Promise<PythonRunOutcome> {
  const start = performance.now();
  const stdout: string[] = [];
  const stderr: string[] = [];

  try {
    const py = await getPyodide(onStatus);
    py.setStdout({ batched: (msg: string) => stdout.push(msg) });
    py.setStderr({ batched: (msg: string) => stderr.push(msg) });

    // Execute user code + test suite in an isolated namespace
    const wrapped = `
import json as __json
__ns = {}
exec(${JSON.stringify(userCode)}, __ns)
exec(${JSON.stringify(testHarnessCode)}, __ns)
__json.dumps(__ns.get("__results", []))
`;
    const rawJson = await py.runPythonAsync(wrapped);
    const results = JSON.parse(String(rawJson || '[]')) as LabTestResult[];
    const elapsedMs = Math.round(performance.now() - start);
    return {
      ok: results.length > 0 && results.every((r) => r.passed),
      stdout,
      stderr,
      results,
      elapsedMs,
    };
  } catch (err) {
    return {
      ok: false,
      stdout,
      stderr,
      results: [],
      elapsedMs: Math.round(performance.now() - start),
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
