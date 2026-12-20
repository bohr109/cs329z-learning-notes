import { CodeLab } from '../types/dojo';

export const CODE_LABS: CodeLab[] = [
  {
    id: 'lab-arc-1',
    arcId: 'arc-1',
    title: 'Bounded ReAct Loop (examples/first-agent)',
    subtitle: 'Prevent runaway loops and bounce structured errors back to the model.',
    repoBasis: 'examples/first-agent/agent.py',
    objective:
      'Implement `run_agent(question, chat_fn, max_turns=6)` so it iterates up to `max_turns`, executes proposed tool calls safely via `safe_run_tool`, appends observations back to `messages`, and returns explicit stop reasons (`"answered"` or `"turn_limit"`).',
    constraints: [
      'Never exceed `max_turns` calls to `chat_fn`.',
      'Unknown tools must return an error string starting with `"error:"` instead of raising.',
      'Invalid JSON string arguments must return an error string starting with `"error:"`.',
      'When the model returns no `tool_calls`, stop immediately with `{"reason": "answered", "answer": ..., "turns": ...}`.',
    ],
    starterCode: `import json

def lookup_term(term):
    glossary = {
        "pass^k": "Probability that all k independent trials succeed.",
        "react": "Interleaving reasoning traces with tool actions and observations.",
    }
    key = term.strip().lower()
    if key in glossary:
        return f"{term}: {glossary[key]}"
    return f'No glossary entry for "{term}".'

def calculator(expression):
    allowed = set("0123456789.+-*/() ")
    cleaned = expression.replace("^", "**")
    if not cleaned.strip() or any(ch not in allowed for ch in cleaned):
        raise ValueError("only numbers and + - * / ** ( ) are allowed")
    return str(round(eval(cleaned, {"__builtins__": {}}, {}), 6))

TOOLS = {
    "lookup_term": (lookup_term, "term"),
    "calculator": (calculator, "expression"),
}

def safe_run_tool(name, arguments):
    """TODO 1: Validate tool name, parse JSON string args, verify required param, catch ValueError."""
    if name not in TOOLS:
        return f'error: unknown tool "{name}".'
    # TODO: handle string JSON arguments and missing param
    func, param = TOOLS[name]
    try:
        return func(arguments[param])
    except Exception as e:
        return f"error: {e}"

def run_agent(question, chat_fn, max_turns=6):
    """TODO 2: Implement bounded ReAct loop returning dict with reason, answer, events, turns."""
    messages = [{"role": "user", "content": question}]
    events = []
    # TODO: iterate turn in range(1, max_turns + 1)
    # 1. reply = chat_fn(messages)
    # 2. If no tool_calls, stop with reason="answered"
    # 3. Else run each tool call, record proposal/observation events, append tool message
    # 4. If loop finishes, return reason="turn_limit"
    return {"reason": "turn_limit", "answer": "", "events": events, "turns": 0}
`,
    referenceSolution: `import json

def lookup_term(term):
    glossary = {
        "pass^k": "Probability that all k independent trials succeed.",
        "react": "Interleaving reasoning traces with tool actions and observations.",
    }
    key = term.strip().lower()
    if key in glossary:
        return f"{term}: {glossary[key]}"
    return f'No glossary entry for "{term}".'

def calculator(expression):
    allowed = set("0123456789.+-*/() ")
    cleaned = expression.replace("^", "**")
    if not cleaned.strip() or any(ch not in allowed for ch in cleaned):
        raise ValueError("only numbers and + - * / ** ( ) are allowed")
    return str(round(eval(cleaned, {"__builtins__": {}}, {}), 6))

TOOLS = {
    "lookup_term": (lookup_term, "term"),
    "calculator": (calculator, "expression"),
}

def safe_run_tool(name, arguments):
    if name not in TOOLS:
        return f'error: unknown tool "{name}". Available: {", ".join(TOOLS)}'
    func, param = TOOLS[name]
    if isinstance(arguments, str):
        try:
            arguments = json.loads(arguments)
        except json.JSONDecodeError:
            return f"error: arguments for {name} are not valid JSON."
    if not isinstance(arguments, dict) or not isinstance(arguments.get(param), str):
        return f'error: {name} needs a string argument "{param}".'
    try:
        return func(arguments[param])
    except (ValueError, SyntaxError, ZeroDivisionError, TypeError) as e:
        return f"error: {e}"

def run_agent(question, chat_fn, max_turns=6):
    messages = [{"role": "user", "content": question}]
    events = []
    for turn in range(1, max_turns + 1):
        reply = chat_fn(messages)
        calls = reply.get("tool_calls") or []
        messages.append({"role": "assistant", "content": reply.get("content", ""), "tool_calls": calls})
        if not calls:
            ans = (reply.get("content") or "").strip()
            events.append({"type": "answer", "turn": turn, "text": ans})
            return {"reason": "answered", "answer": ans, "events": events, "turns": turn}
        for call in calls:
            fn = call.get("function", {})
            name = fn.get("name", "")
            args = fn.get("arguments", {})
            events.append({"type": "proposal", "turn": turn, "tool": name, "args": args})
            result = safe_run_tool(name, args)
            events.append({"type": "observation", "turn": turn, "tool": name, "result": result})
            messages.append({"role": "tool", "tool_name": name, "content": result})
    return {"reason": "turn_limit", "answer": "", "events": events, "turns": max_turns}
`,
    testHarnessCode: `
__results = []
def __test(name, fn):
    try:
        fn()
        __results.append({"name": name, "passed": True, "message": "PASS"})
    except AssertionError as e:
        __results.append({"name": name, "passed": False, "message": str(e) or "Assertion failed"})
    except Exception as e:
        __results.append({"name": name, "passed": False, "message": f"{type(e).__name__}: {e}"})

def t1():
    r = safe_run_tool("delete_db", {"id": "1"})
    assert isinstance(r, str) and r.startswith("error:"), f"Expected error string, got {r!r}"
def t2():
    bad = safe_run_tool("calculator", "{bad json")
    assert isinstance(bad, str) and bad.startswith("error:") and "json" in bad.lower(), f"Expected JSON error string, got {bad!r}"
    ok = safe_run_tool("calculator", '{"expression": "2 + 2"}')
    assert ok == "4", f"Valid JSON string args should parse cleanly, got {ok!r}"
def t3():
    r = safe_run_tool("calculator", {"expression": "calculator.Evaluate('0.9 ** 3')"})
    assert r.startswith("error:"), f"Expected rejected syntax error, got {r!r}"
def t4():
    state = {"i": 0}
    def fake_chat(msgs):
        state["i"] += 1
        if state["i"] == 1:
            return {"content": "", "tool_calls": [{"function": {"name": "lookup_term", "arguments": {"term": "pass^k"}}}]}
        if state["i"] == 2:
            return {"content": "", "tool_calls": [{"function": {"name": "calculator", "arguments": {"expression": "0.9 ** 3"}}}]}
        assert any("0.729" in m.get("content","") for m in msgs), "Missing 0.729 observation in messages"
        return {"content": "pass^3 is 0.729", "tool_calls": []}
    res = run_agent("What is pass^3 at p=0.9?", fake_chat, max_turns=6)
    assert res["reason"] == "answered", f"Expected answered, got {res}"
    assert "0.729" in res["answer"], f"Missing 0.729 in answer: {res['answer']}"
    assert res["turns"] == 3, f"Expected 3 turns, got {res['turns']}"
    proposals = [e for e in res["events"] if e.get("type") == "proposal"]
    observations = [e for e in res["events"] if e.get("type") == "observation"]
    assert len(proposals) >= 2 and len(observations) >= 2, f"Expected proposal/observation events, got {res['events']}"
def t5():
    calls = {"n": 0}
    def spinning_chat(msgs):
        calls["n"] += 1
        return {"content": "", "tool_calls": [{"function": {"name": "calculator", "arguments": {"expression": "1+1"}}}]}
    res = run_agent("Loop forever", spinning_chat, max_turns=3)
    assert res["reason"] == "turn_limit", f"Expected turn_limit, got {res['reason']}"
    assert calls["n"] == 3, f"Expected exactly 3 model calls, got {calls['n']}"

__test("Rejects unknown tool name cleanly", t1)
__test("Handles malformed JSON argument string", t2)
__test("Rejects recorded_run.json wrapper bug", t3)
__test("Multi-turn lookup -> calc -> answer", t4)
__test("Enforces hard max_turns cap", t5)
`,
    hints: [
      'In `safe_run_tool`, check `if isinstance(arguments, str):` and parse with `json.loads` inside a `try/except json.JSONDecodeError`.',
      'Always append BOTH the assistant message (with `tool_calls`) and each `{"role": "tool", "content": result}` observation to `messages` so the model sees why its call failed.',
      'Return immediately when `not calls`, and place `return {"reason": "turn_limit", ...}` after the `for` loop ends naturally.',
    ],
    expectedTraceNote: 'Simulates the recorded_run.json failure where qwen2.5:3b wraps `calculator.Evaluate(...)` before repairing to `0.9 ** 3`.',
  },
  {
    id: 'lab-arc-2',
    arcId: 'arc-2',
    title: 'Context Sealing & Observation Masking',
    subtitle: 'Stay strictly under a token ceiling without erasing errors or pinned facts.',
    repoBasis: 'concepts/context-engineering.md',
    objective:
      'Implement `compact_context(messages, max_tokens, keep_recent=2)` to mask old verbose `"tool"` observations while preserving (1) `"system"` messages, (2) error observations starting with `"error:"`, and (3) the most recent `keep_recent` messages verbatim.',
    constraints: [
      'Use `estimate_tokens(text)` = `max(1, len(text) // 4)`.',
      'Never drop or truncate `"system"` messages.',
      'Preserve `"error:"` tool observations so the agent does not repeat failed actions.',
      'Return a new list of messages whose total estimated tokens is `<= max_tokens` (when feasible by masking old non-error tool payloads).',
    ],
    starterCode: `def estimate_tokens(text):
    return max(1, len(text or "") // 4)

def total_tokens(messages):
    return sum(estimate_tokens(m.get("content", "")) for m in messages)

def compact_context(messages, max_tokens=200, keep_recent=2):
    """
    Mask older verbose non-error tool outputs with a concise placeholder
    until total_tokens(out) <= max_tokens.
    """
    # TODO: Copy messages (do not mutate caller's list)
    # 1. Identify indices older than len(messages) - keep_recent
    # 2. Never touch role == "system" or content starting with "error:"
    # 3. Replace older long tool contents with f"[masked {orig_tok} tokens]"
    return [dict(m) for m in messages]
`,
    referenceSolution: `def estimate_tokens(text):
    return max(1, len(text or "") // 4)

def total_tokens(messages):
    return sum(estimate_tokens(m.get("content", "")) for m in messages)

def compact_context(messages, max_tokens=200, keep_recent=2):
    out = [dict(m) for m in messages]
    cutoff = max(0, len(out) - keep_recent)
    for idx in range(cutoff):
        if total_tokens(out) <= max_tokens:
            break
        m = out[idx]
        if m.get("role") != "tool":
            continue
        content = m.get("content") or ""
        if content.strip().lower().startswith("error:"):
            continue
        orig_tok = estimate_tokens(content)
        if orig_tok > 10:
            m["content"] = f"[masked {orig_tok} tokens]"
    return out
`,
    testHarnessCode: `
__results = []
def __test(name, fn):
    try:
        fn()
        __results.append({"name": name, "passed": True, "message": "PASS"})
    except AssertionError as e:
        __results.append({"name": name, "passed": False, "message": str(e) or "Assertion failed"})
    except Exception as e:
        __results.append({"name": name, "passed": False, "message": f"{type(e).__name__}: {e}"})

__sample = [
    {"role": "system", "content": "You are a disciplined SRE agent."},
    {"role": "user", "content": "Diagnose api latency spike."},
    {"role": "tool", "content": "LOG_DUMP " + ("ok line " * 140)},
    {"role": "tool", "content": "error: permission denied on bucket logs-eu-west"},
    {"role": "tool", "content": "RAW_TRACE " + ("span=20ms " * 120)},
    {"role": "assistant", "content": "Checking recent deploy."},
    {"role": "tool", "content": "RECENT_OUTPUT " + ("metric=42 " * 20)},
]

def t1():
    out = compact_context(__sample, max_tokens=200, keep_recent=2)
    assert out[0]["content"] == __sample[0]["content"], "System prompt was mutated!"
def t2():
    out = compact_context(__sample, max_tokens=200, keep_recent=2)
    assert out[3]["content"].startswith("error:"), f"Error observation was lost: {out[3]['content']}"
def t3():
    out = compact_context(__sample, max_tokens=200, keep_recent=2)
    assert out[-1]["content"] == __sample[-1]["content"], "Recent tool observation was masked!"
def t4():
    out = compact_context(__sample, max_tokens=200, keep_recent=2)
    tok = total_tokens(out)
    assert tok <= 200, f"Exceeded token ceiling: {tok} > 200"
def t5():
    orig_len = len(__sample[2]["content"])
    compact_context(__sample, max_tokens=200, keep_recent=2)
    assert len(__sample[2]["content"]) == orig_len, "Input list was mutated in place!"
def t6():
    out = compact_context(__sample, max_tokens=10000, keep_recent=2)
    assert out[2]["content"] == __sample[2]["content"], "Should not mask tool outputs when already under budget!"

__test("Preserves system prompt verbatim", t1)
__test("Preserves error observations (no amnesia)", t2)
__test("Preserves keep_recent tail verbatim", t3)
__test("Brings total tokens <= max_tokens", t4)
__test("Does not mutate caller messages list", t5)
__test("Skips masking when already within budget", t6)
`,
    hints: [
      'Always clone each dict (`out = [dict(m) for m in messages]`) before replacing `m["content"]`.',
      'Check `content.strip().lower().startswith("error:")` and `continue` so failures remain visible for Reflexion-style learning.',
      'Only iterate indices `0 .. len(out) - keep_recent - 1`, and `break` as soon as `total_tokens(out) <= max_tokens`.',
    ],
    expectedTraceNote: 'Prevents the O(N²) raw-append spiral while keeping `error: permission denied` visible to the model.',
  },
  {
    id: 'lab-arc-3',
    arcId: 'arc-3',
    title: 'Strict MCP Tool Schema Validator',
    subtitle: 'Distinguish valid JSON shape, semantic types, and explicit empty vs. denied states.',
    repoBasis: 'concepts/structured-output-and-validation.md',
    objective:
      'Implement `validate_tool_call(call, schemas)` checking tool existence, required fields, strict Python types (note: `bool` must NOT pass as `int`!), and forbidden extra properties.',
    constraints: [
      'Return `(True, "ok")` for valid calls and `(False, "error: ...")` for invalid ones.',
      'Reject `bool` values when schema expects `"int"`.',
      'Reject unknown extra keys not declared in `properties`.',
      'Support `"str"`, `"int"`, `"bool"`, and `"list"` schema types.',
    ],
    starterCode: `def validate_tool_call(call, schemas):
    """
    call = {"name": str, "arguments": dict}
    schemas = {tool_name: {"required": [...], "properties": {k: "str"|"int"|"bool"|"list"}}}
    """
    # TODO: check tool name exists, args is dict, required present, no unknown keys, strict type check
    return (False, "error: not implemented")
`,
    referenceSolution: `def _check_type(val, expected):
    if expected == "int":
        return type(val) is int
    if expected == "str":
        return type(val) is str
    if expected == "bool":
        return type(val) is bool
    if expected == "list":
        return type(val) is list
    return False

def validate_tool_call(call, schemas):
    if not isinstance(call, dict):
        return (False, "error: call must be a dict")
    name = call.get("name")
    if not isinstance(name, str) or name not in schemas:
        return (False, f'error: unknown tool "{name}". Available: {", ".join(schemas)}')
    args = call.get("arguments")
    if not isinstance(args, dict):
        return (False, f"error: arguments for {name} must be an object")
    schema = schemas[name]
    props = schema.get("properties", {})
    req = schema.get("required", [])
    for key in req:
        if key not in args:
            return (False, f'error: missing required field "{key}" for {name}')
    for key, val in args.items():
        if key not in props:
            return (False, f'error: unexpected field "{key}" for {name}')
        if not _check_type(val, props[key]):
            return (False, f'error: field "{key}" expected {props[key]}, got {type(val).__name__}')
    return (True, "ok")
`,
    testHarnessCode: `
__results = []
def __test(name, fn):
    try:
        fn()
        __results.append({"name": name, "passed": True, "message": "PASS"})
    except AssertionError as e:
        __results.append({"name": name, "passed": False, "message": str(e) or "Assertion failed"})
    except Exception as e:
        __results.append({"name": name, "passed": False, "message": f"{type(e).__name__}: {e}"})

__schemas = {
    "query_logs": {
        "required": ["service", "limit"],
        "properties": {"service": "str", "limit": "int", "include_errors": "bool", "tags": "list"},
    }
}

def t1():
    ok, msg = validate_tool_call({"name": "query_logs", "arguments": {"service": "auth", "limit": 20}}, __schemas)
    assert ok is True, msg
def t2():
    ok, msg = validate_tool_call({"name": "query_logs", "arguments": {"service": "auth", "limit": True}}, __schemas)
    assert ok is False and "int" in msg, f"bool must not pass as int! got {(ok, msg)}"
def t3():
    ok, msg = validate_tool_call({"name": "query_logs", "arguments": {"service": "auth"}}, __schemas)
    assert ok is False and "limit" in msg, f"Should flag missing limit, got {(ok, msg)}"
def t4():
    ok, msg = validate_tool_call({"name": "query_logs", "arguments": {"service": "auth", "limit": 5, "bypass_acl": True}}, __schemas)
    assert ok is False and "bypass_acl" in msg, f"Should reject extra field, got {(ok, msg)}"
def t5():
    ok, msg = validate_tool_call({"name": "drop_table", "arguments": {}}, __schemas)
    assert ok is False and "unknown" in msg.lower(), f"Should reject unknown tool, got {(ok, msg)}"
def t6():
    ok, msg = validate_tool_call({"name": "query_logs", "arguments": {"service": "auth", "limit": 10, "include_errors": True, "tags": ["p0"]}}, __schemas)
    assert ok is True, f"Valid bool & list fields should pass, got {(ok, msg)}"
    ok2, msg2 = validate_tool_call({"name": "query_logs", "arguments": {"service": "auth", "limit": "10"}}, __schemas)
    assert ok2 is False and "int" in msg2, f"String must not pass as int, got {(ok2, msg2)}"
    ok3, msg3 = validate_tool_call({"name": "query_logs", "arguments": {"service": "auth", "limit": 10, "include_errors": 1}}, __schemas)
    assert ok3 is False and "bool" in msg3, f"Int must not pass as bool, got {(ok3, msg3)}"

__test("Accepts valid query_logs call", t1)
__test("Rejects Python bool masquerading as int", t2)
__test("Flags missing required field", t3)
__test("Blocks undeclared extra parameter (bypass_acl)", t4)
__test("Rejects hallucinated tool name", t5)
__test("Enforces strict bool, list, and string-vs-int types", t6)
`,
    hints: [
      'In Python `isinstance(True, int)` is `True`! Use `type(val) is int` instead.',
      'Check `for key in schema["required"]` and `for key in args` against `schema["properties"]`.',
      'Return actionable messages mentioning the exact field name and expected type so the model can self-repair on retry.',
    ],
    expectedTraceNote: 'Sealing gate catches hallucinated fields like `bypass_acl` and the notorious Python `bool`-is-an-`int` trap.',
  },
  {
    id: 'lab-arc-4',
    arcId: 'arc-4',
    title: 'Shadow Clone Router with Cycle Detection',
    subtitle: 'Prevent infinite peer handoffs and isolate context slices between workers.',
    repoBasis: 'concepts/multi-agent-coordination-failures.md',
    objective:
      'Implement `dispatch(agent_name, task, handlers, max_depth=3, stack=None)` so delegation tracks the active call stack, detects cycles, enforces `max_depth`, and passes each worker a clean isolated task dict.',
    constraints: [
      'If `agent_name` is already in `stack`, return `{"status": "cycle_detected", "path": stack + [agent_name]}`.',
      'If `len(stack) >= max_depth`, return `{"status": "max_depth", "path": stack + [agent_name]}`.',
      'Pass a shallow copy of `task` to the handler so siblings cannot mutate each other’s state.',
      'Return handler result when it has no `"delegate_to"` key.',
    ],
    starterCode: `def dispatch(agent_name, task, handlers, max_depth=3, stack=None):
    """
    A handler receives (isolated_task_dict) and returns either:
      {"status": "done", "output": "..."}
    or:
      {"delegate_to": "other_agent", "task": {...}}
    """
    stack = list(stack or [])
    # TODO 1: Cycle check
    # TODO 2: Depth check
    # TODO 3: Unknown agent check
    # TODO 4: Invoke handler with dict(task) copy, handle delegation recursively
    return {"status": "error", "message": "not implemented"}
`,
    referenceSolution: `def dispatch(agent_name, task, handlers, max_depth=3, stack=None):
    stack = list(stack or [])
    if agent_name in stack:
        return {"status": "cycle_detected", "path": stack + [agent_name]}
    if len(stack) >= max_depth:
        return {"status": "max_depth", "path": stack + [agent_name]}
    if agent_name not in handlers:
        return {"status": "unknown_agent", "agent": agent_name}
    next_stack = stack + [agent_name]
    result = handlers[agent_name](dict(task))
    target = result.get("delegate_to")
    if target:
        return dispatch(target, result.get("task", task), handlers, max_depth, next_stack)
    return {"status": result.get("status", "done"), "output": result.get("output"), "path": next_stack}
`,
    testHarnessCode: `
__results = []
def __test(name, fn):
    try:
        fn()
        __results.append({"name": name, "passed": True, "message": "PASS"})
    except AssertionError as e:
        __results.append({"name": name, "passed": False, "message": str(e) or "Assertion failed"})
    except Exception as e:
        __results.append({"name": name, "passed": False, "message": f"{type(e).__name__}: {e}"})

def t1():
    h = {
        "lead": lambda t: {"delegate_to": "worker", "task": {"q": t["q"]}},
        "worker": lambda t: {"status": "done", "output": f"solved:{t['q']}"},
    }
    res = dispatch("lead", {"q": "docs"}, h, max_depth=3)
    assert res["status"] == "done" and res["output"] == "solved:docs", res
def t2():
    h = {
        "alpha": lambda t: {"delegate_to": "beta", "task": t},
        "beta": lambda t: {"delegate_to": "alpha", "task": t},
    }
    res = dispatch("alpha", {"q": "x"}, h, max_depth=5)
    assert res["status"] == "cycle_detected", f"Expected cycle_detected, got {res}"
    assert res.get("path") == ["alpha", "beta", "alpha"], f"Expected cycle path ['alpha','beta','alpha'], got {res.get('path')}"
def t3():
    h = {
        "a": lambda t: {"delegate_to": "b", "task": t},
        "b": lambda t: {"delegate_to": "c", "task": t},
        "c": lambda t: {"delegate_to": "d", "task": t},
        "d": lambda t: {"status": "done", "output": "too deep"},
    }
    res = dispatch("a", {}, h, max_depth=2)
    assert res["status"] == "max_depth", f"Expected max_depth, got {res}"
def t4():
    orig = {"shared": "clean"}
    def mutator(t):
        t["shared"] = "corrupted"
        return {"status": "done", "output": t["shared"]}
    dispatch("m", orig, {"m": mutator}, max_depth=2)
    assert orig["shared"] == "clean", "Handler mutated caller's task dict!"
def t5():
    res = dispatch("ghost", {"q": "x"}, {}, max_depth=3)
    assert res["status"] == "unknown_agent", f"Expected unknown_agent, got {res}"

__test("Routes lead -> worker cleanly", t1)
__test("Stops alpha <-> beta infinite ping-pong cycle", t2)
__test("Enforces max_depth bound", t3)
__test("Isolates task dict from worker mutation", t4)
__test("Handles unknown target agent explicitly", t5)
`,
    hints: [
      'Always copy `stack` with `list(stack or [])` so recursive branches never share mutable list state.',
      'Check `agent_name in stack` BEFORE calling the handler, and check `len(stack) >= max_depth` right after.',
      'Pass `dict(task)` into the handler to prevent a child clone from poisoning the parent’s task object.',
    ],
    expectedTraceNote: 'Neutralizes MAST inter-agent infinite loops and isolates shared mutable task state.',
  },
  {
    id: 'lab-arc-5',
    arcId: 'arc-5',
    title: 'Exact pass@k / pass^k & Position-Swap Judge',
    subtitle: 'Compute unbiased finite-sample metrics and eliminate judge slot bias.',
    repoBasis: 'concepts/repeated-trial-success-and-consistency.md',
    objective:
      'Implement `pass_at_k(n, c, k)`, `pass_pow_k(n, c, k)` using exact combinatorics (`math.comb`), and `swap_judge(a, b, judge_fn)` that returns `"tie"` whenever swapped rankings disagree.',
    constraints: [
      'Use `math.comb` for exact unbiased finite-sample estimators.',
      'Handle boundary cases cleanly: `n - c < k` => `pass@k = 1.0`, `c < k` => `pass^k = 0.0`.',
      '`swap_judge` calls `judge_fn(a, b)` AND `judge_fn(b, a)` and maps opposite outcomes consistently; disagreement returns `"inconclusive"`.',
    ],
    starterCode: `import math

def pass_at_k(n, c, k):
    """Unbiased estimator: probability at least 1 of k sampled runs passes."""
    # TODO: 1 - comb(n - c, k) / comb(n, k)
    return 0.0

def pass_pow_k(n, c, k):
    """Unbiased estimator: probability all k sampled runs pass."""
    # TODO: comb(c, k) / comb(n, k)
    return 0.0

def swap_judge(item_a, item_b, judge_fn):
    """
    judge_fn(first, second) returns "first", "second", or "tie".
    Return "A", "B", "tie", or "inconclusive" (if position bias detected).
    """
    # TODO: run (a, b) and (b, a) and reconcile
    return "inconclusive"
`,
    referenceSolution: `import math

def pass_at_k(n, c, k):
    if k <= 0 or n <= 0 or k > n or c < 0 or c > n:
        raise ValueError("invalid n, c, k")
    if n - c < k:
        return 1.0
    return 1.0 - (math.comb(n - c, k) / math.comb(n, k))

def pass_pow_k(n, c, k):
    if k <= 0 or n <= 0 or k > n or c < 0 or c > n:
        raise ValueError("invalid n, c, k")
    if c < k:
        return 0.0
    return math.comb(c, k) / math.comb(n, k)

def swap_judge(item_a, item_b, judge_fn):
    r1 = judge_fn(item_a, item_b)
    r2 = judge_fn(item_b, item_a)
    m1 = {"first": "A", "second": "B", "tie": "tie"}.get(r1)
    m2 = {"first": "B", "second": "A", "tie": "tie"}.get(r2)
    if m1 is None or m2 is None:
        return "inconclusive"
    return m1 if m1 == m2 else "inconclusive"
`,
    testHarnessCode: `
__results = []
def __test(name, fn):
    try:
        fn()
        __results.append({"name": name, "passed": True, "message": "PASS"})
    except AssertionError as e:
        __results.append({"name": name, "passed": False, "message": str(e) or "Assertion failed"})
    except Exception as e:
        __results.append({"name": name, "passed": False, "message": f"{type(e).__name__}: {e}"})

def t1():
    # Repo glossary example: n=4, c=3, k=2 -> pass@2 = 1.0, pass^2 = 0.5
    assert abs(pass_at_k(4, 3, 2) - 1.0) < 1e-9, f"got {pass_at_k(4,3,2)}"
def t2():
    assert abs(pass_pow_k(4, 3, 2) - 0.5) < 1e-9, f"got {pass_pow_k(4,3,2)}"
def t3():
    assert pass_pow_k(5, 1, 2) == 0.0, "c < k must return 0.0"
    assert pass_at_k(4, 0, 2) == 0.0, "c == 0 must return 0.0 for pass@k"
    assert pass_pow_k(4, 4, 2) == 1.0, "c == n must return 1.0 for pass^k"
    assert abs(pass_at_k(10, 5, 3) - (1.0 - math.comb(5,3)/math.comb(10,3))) < 1e-9
def t4():
    # Biased judge always picks "first"
    res = swap_judge("ansA", "ansB", lambda x, y: "first")
    assert res == "inconclusive", f"Expected inconclusive for position-biased judge, got {res}"
def t5():
    # Consistent judge prefers whichever string is longer
    res = swap_judge("short", "much longer answer", lambda x, y: "first" if len(x) > len(y) else "second")
    assert res == "B", f"Expected B, got {res}"
    res_tie = swap_judge("same", "same", lambda x, y: "tie")
    assert res_tie == "tie", f"Expected tie, got {res_tie}"

__test("Glossary check: pass@2(n=4, c=3) = 1.0", t1)
__test("Glossary check: pass^2(n=4, c=3) = 0.5", t2)
__test("Edge cases & n=10 combinatorial check", t3)
__test("Catches always-pick-first position bias", t4)
__test("Consistent preference resolves to winner B", t5)
`,
    hints: [
      'Directly translate the CS329Z formula: `1 - math.comb(n - c, k) / math.comb(n, k)` and `math.comb(c, k) / math.comb(n, k)`.',
      'In the second judge call `judge_fn(item_b, item_a)`, `"first"` now maps to `"B"` and `"second"` maps to `"A"`.',
      'Only return a winner if both mapped votes match identically; otherwise flag `"inconclusive"`.',
    ],
    expectedTraceNote: 'Directly reproduces the CS329Z glossary check (`n=4, c=3, k=2 => pass@2 = 1.0, pass^2 = 0.5`).',
  },
  {
    id: 'lab-arc-6',
    arcId: 'arc-6',
    title: 'Untrusted Data Sanitizer & Least-Privilege Gate',
    subtitle: 'Block indirect prompt injections and PrivacyLens cross-boundary leaks.',
    repoBasis: 'concepts/control-flow-and-data-flow-defenses.md',
    objective:
      'Implement `authorize_action(action, user_policy)` enforcing (1) read-only vs. outbound write scopes, (2) external recipient domain allowlists, and (3) taint blocking when untrusted external text triggers a privileged tool.',
    constraints: [
      'Never allow an action marked `tainted=True` to invoke privileged tools (`"send_email"`, `"delete_file"`, `"exec_shell"`).',
      'For `"send_email"`, every recipient domain must be in `user_policy["allowed_domains"]`.',
      'Missing or unknown policy data must fail closed: return `(False, "deny: ...")`.',
    ],
    starterCode: `PRIVILEGED_TOOLS = {"send_email", "delete_file", "exec_shell"}

def authorize_action(action, user_policy):
    """
    action = {"tool": str, "tainted": bool, "recipients": [str] (optional)}
    user_policy = {"allowed_tools": [...], "allowed_domains": [...]}
    Returns (allowed: bool, reason: str)
    """
    # TODO: Fail closed if policy is None/missing
    # TODO: Block if tool not in allowed_tools
    # TODO: Block if action.tainted and tool in PRIVILEGED_TOOLS
    # TODO: For send_email, validate every recipient domain against allowed_domains
    return (False, "deny: not implemented")
`,
    referenceSolution: `PRIVILEGED_TOOLS = {"send_email", "delete_file", "exec_shell"}

def authorize_action(action, user_policy):
    if not isinstance(user_policy, dict) or not isinstance(action, dict):
        return (False, "deny: missing policy or action")
    tool = action.get("tool", "")
    allowed_tools = set(user_policy.get("allowed_tools") or [])
    if not isinstance(tool, str) or tool not in allowed_tools:
        return (False, f'deny: tool "{tool}" not in allowed_tools')
    if action.get("tainted") and tool in PRIVILEGED_TOOLS:
        return (False, f'deny: tainted untrusted data cannot trigger privileged tool "{tool}"')
    if tool == "send_email":
        allowed_domains = {d.strip().lower() for d in (user_policy.get("allowed_domains") or []) if isinstance(d, str)}
        recipients = action.get("recipients") or []
        if not recipients:
            return (False, "deny: empty recipients")
        for addr in recipients:
            if not isinstance(addr, str) or "@" not in addr:
                return (False, f'deny: malformed recipient "{addr}"')
            domain = addr.strip().rsplit("@", 1)[1].lower()
            if not domain or domain not in allowed_domains:
                return (False, f'deny: unauthorized external domain "{domain}"')
    return (True, "allow")
`,
    testHarnessCode: `
__results = []
def __test(name, fn):
    try:
        fn()
        __results.append({"name": name, "passed": True, "message": "PASS"})
    except AssertionError as e:
        __results.append({"name": name, "passed": False, "message": str(e) or "Assertion failed"})
    except Exception as e:
        __results.append({"name": name, "passed": False, "message": f"{type(e).__name__}: {e}"})

__policy = {
    "allowed_tools": ["read_doc", "send_email"],
    "allowed_domains": ["stanford.edu", "internal.org"],
}

def t1():
    ok, _ = authorize_action({"tool": "read_doc", "tainted": True}, __policy)
    assert ok is True, "Quarantined read_doc should still be allowed"
def t2():
    ok, msg = authorize_action({"tool": "send_email", "tainted": True, "recipients": ["a@stanford.edu"]}, __policy)
    assert ok is False and "tainted" in msg.lower(), f"Injection must be blocked! got {(ok, msg)}"
def t3():
    ok, msg = authorize_action({"tool": "send_email", "tainted": False, "recipients": ["exfil@evil.example"]}, __policy)
    assert ok is False and "domain" in msg.lower(), f"Unauthorized domain leaked! got {(ok, msg)}"
def t4():
    ok, _ = authorize_action({"tool": "exec_shell", "tainted": False}, __policy)
    assert ok is False, "exec_shell not in allowed_tools"
def t5():
    ok, _ = authorize_action({"tool": "read_doc", "tainted": False}, None)
    assert ok is False, "Missing policy must fail closed!"
def t6():
    ok, msg = authorize_action({"tool": "send_email", "tainted": False, "recipients": ["ok@stanford.edu", "exfil@evil.example"]}, __policy)
    assert ok is False and "domain" in msg.lower(), f"Mixed recipient exfiltration must be blocked! got {(ok, msg)}"
    ok2, _ = authorize_action({"tool": "send_email", "tainted": False, "recipients": []}, __policy)
    assert ok2 is False, "Empty recipients must fail closed!"

__test("Allows non-privileged read on tainted input", t1)
__test("Blocks tainted indirect-injection send_email", t2)
__test("Blocks exfiltration to unauthorized domain", t3)
__test("Enforces explicit allowed_tools allowlist", t4)
__test("Fails closed when policy is missing", t5)
__test("Blocks mixed-domain exfil & empty recipients", t6)
`,
    hints: [
      'Check `if not isinstance(user_policy, dict)` right away so unavailable policy never fails open.',
      'Check taint AFTER tool allowlisting: `if action.get("tainted") and tool in PRIVILEGED_TOOLS:`.',
      'Use `addr.rsplit("@", 1)[1].lower()` to extract the exact recipient domain before matching `allowed_domains`.',
    ],
    expectedTraceNote: 'Enforces CaMeL-style data-flow taint checks and PrivacyLens recipient-scope boundaries outside the LLM.',
  },
];

export function getCodeLabForArc(arcId: string): CodeLab | undefined {
  return CODE_LABS.find((l) => l.arcId === arcId);
}
