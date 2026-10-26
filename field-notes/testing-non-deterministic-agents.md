# Testing and observing a non-deterministic agent

**Contributor:** [kevin19930919](https://github.com/kevin19930919)

**Source type:** Personal experience (items marked "planned" are design intentions, not measured results)

**Evidence basis:** A production ops agent's integration tests, repeated-run gate, and telemetry, described by its builder. Tool names are fictionalized; the final-state comparison and other marked improvements are planned.

**Course connections:** [Evaluating tool use](../concepts/evaluating-tool-use.md); [Structured output and validation](../concepts/structured-output-and-validation.md); [Inference-time scaling](../concepts/inference-time-scaling.md); [Durable execution and retries](../concepts/durable-execution-and-retries.md); [Workflows versus agents](../concepts/workflows-vs-agents.md); [Alert investigation](alert-investigation.md)

## Case and context

### The question

Ordinary software is deterministic: the same input gives the same output, so once a test passes it should keep passing as long as the system's behaviour is unchanged, and a green CI run means the system meets expectations and can ship. An agent breaks that assumption — the same prompt can produce a different tool call, different wording, or a different number of steps each time, and the tools reach live external systems. So when the system under test is non-deterministic, what does CI/CD actually test, and what does it observe? This note first describes plainly what I did on a production ops agent, and then revisits those practices through the course's evaluation framework to see what each one actually guarantees.

## Approach and evidence

### About the sources

- **Firsthand experience:** from an agent system I actually built and operated. Company, customer, cloud-platform and tool names are de-identified and replaced with fictional tools (such as `list_tasks`, `lookup_resource`, `search_knowledge`) and generic terms.
- **Upstream components:** evaluation uses the open-source deepeval; repeated execution uses pytest-repeat + pytest-xdist + pytest-json-report.
- **Not yet built / design observations:** anything marked "planned" is an intention, not a measured result.

### Part 1: What we actually did

#### Testing

##### Single-run testing: a set of integration tests over real agent flows

We have a set of integration tests that actually drive the agent through a few representative flows (for example "list someone's to-dos" `list_tasks`, "look up a resource" `lookup_resource`, "search internal knowledge" `search_knowledge`). After each run, the result is scored from several independent angles:

- deepeval's `ToolCorrectnessMetric` checks whether it chose the right tool with the right parameters. The settings are `strict_mode=False` with `evaluation_params=[INPUT_PARAMETERS]`; the threshold is deepeval's default `0.5` (we do not set it), and `should_exact_match` and `should_consider_ordering` are left at their defaults (both `False`). **I do not compare call order, because every order-dependent flow has been pushed down into fixed procedures in the backend integration engine (Application Integration)**, so each tool call the agent emits at the decision layer is already orthogonal (this maps to workflows versus agents: the known sequence stays in code). The model rarely omits a required argument but often adds extra optional ones, and exact matching would zero those out, so partial-credit scoring is used instead — an extra optional argument earns partial credit rather than zeroing the score.
- `GEval` (a hosted model acting as judge) checks whether the final response addresses the user's intent, with a separate rubric per flow (for example "score high if it returns the requested list; low for narration, apologies, empty, or unrelated output").
- `HallucinationMetric` scores the response for contradiction against the tool responses we pass as context (the `functionResponse` payloads from the session, excluding meta tools that return rules/schemas/identity rather than result data); if there are no such tool responses, the context-requiring metrics are dropped. It flags contradictions with that context, which is weaker than requiring every claim to be supported by a tool result.

We also wrote a few deterministic graders of our own, because some things a general metric does not grade well:

- checking whether the response carries a completion marker plus the matching task id, status, and parameters;
- a pure check that the structured message emitted conforms to the defined output schema.

There is also a plain integration test (the part that corresponds to traditional software) in which a real client calls a real in-process server (not a mock), exercising the deterministic path of request URL, parameters, and error mapping.

##### On failure: an agent that diagnoses

When a case fails the gate, a second agent runs a failure diagnosis. It calls tools first (reading the performance summary and the per-iteration results) before drawing a conclusion. Its tools include:

- reading structured statistics;
- diffing one passing iteration against one failing iteration;
- querying server-side logs (Cloud Logging) and worker logs;
- reading the test definitions.

The output is a structured diagnosis rather than a pile of logs for a human to grep. From the readable, structured diagnosis a developer can quickly judge the problem and decide what to do next (for example, ignore it if it is just a false alarm, or fix it if it is a real bug).

There is also a principle: when the judge model or an external dependency is unavailable, the affected items are **skipped, not marked green — a skip is not a pass**.

##### Handling non-determinism: repeated runs + a pass-rate gate

Each run above only validates "a single run". But because of the non-determinism of an agentic system, and to at least make sure the agent's behaviour matches expectations "as far as possible", we built a separate harness that runs against the deployed dev environment and gates promotion to prod: each case is repeated concurrently, and the whole suite is green only if the **average pass rate ≥ a threshold** (default 0.7); each harness can define its own threshold, because the risk differs case by case — something like "search for documents related to a topic" can tolerate a lower pass rate, while a case that **writes** to an external system gets a higher threshold.

> **An honest note on the metric:** what I gate on is the "average pass rate" (= passes / N), which is **not the same metric** as the course's `pass^k` (all k runs succeed). `pass^k` is far stricter about reliability — for an agent that is 70% per run, `pass^k` drops toward 0 as k grows and would never clear a 0.7 average threshold. I currently use the average pass rate; whether write-type cases should switch to the stricter `pass^k` is listed under open questions.

Concurrent workers are capped, because the hosted model runtime has a per-minute query quota, so not every stage runs high-repeat tests.

##### Running tests flexibly by development stage

Because agent-related tests are very resource- and time-intensive, we initially repeated the tests many times at many stages to build confidence (there are currently about 30 cases). The team later felt this design was too slow and a serious drag on development speed. So we adjusted it into several stages:

1. **Local development:** the developer decides how many times to run before opening a PR, minimum = 1 (specified in the project's CLAUDE.md).
2. **After deploying to the dev environment:** each case is repeated 5 times.
3. **After deploying to the prod environment:** each case is repeated 10 times.

Also, this agent-related suite does not necessarily run on every PR — it runs only when certain files change (prompts, test cases, the agent loop, and so on).

#### Observability: two telemetry stacks, and the layer I never wired up

Because of a runtime constraint (Google Vertex AI), telemetry could not be unified into one system, so we use two different telemetry stacks:

- one with a hand-written exporter that pushes metrics straight to the cloud monitoring backend, with logs going through cloud logging (engine side);
- the other using OpenTelemetry auto-instrumentation, exported via a collector sidecar. Spans come from a mixin that wraps every public adapter method at class-creation time and records the exception on failure.

The signals actually collected are roughly:

- **Tool calls:** a call-count counter labelled by `tool_name`, an error counter labelled by `source`/`error_type`, and a request-duration histogram (several buckets). Easiest to collect, most useful.
- **Model calls:** `finish_reason` is recorded (a normal stop vs. a malformed function call), along with the kinds of response parts; full prompt/response text is not collected by default (it carries user data), and there is an opt-in switch to record the request, but not the response.
- **Cost/usage:** production records the **total token count** per interaction (turned into a log-based metric via the event log); the **input/output split exists only in the offline test harness**.
- **Quality signal:** a "degenerate turn" counter, labelled by `mode` (blank / malformed) and `attempt` (which retry). "Degenerate" means the model returned a useless turn: `malformed` is when a function call is rendered as code and the API deems the format broken and returns empty content; `blank` is `finish_reason=STOP` with neither a function call nor text and zero generated tokens. The key point is that `blank` looks like success at every layer — HTTP, serving metrics, `finish_reason` — and is only visible if you inspect the candidate content, so this counter is its **only** signal.

  Behind this counter are really three things at once: detection, self-healing, and observability. On detection, the model wrapper re-issues the call (up to 3 times); because both kinds are random server-side flakes, a retry resolves most of them. `blank` is special: it is "carried" by the `thought_signature` of the preceding function-call turn, so re-issuing it verbatim resumes from the same signature and comes back blank ~76% of the time. Re-generating only that function-call turn instead (the tool is not re-run — its cached response is reused, so there is no side effect) drops the blank rate to ~4%. Every detection emits a data point; if the final attempt is still degenerate, it means retries could not recover it and the user actually hit the error.

  This is a signal no framework gives you — you have to define and emit it yourself. It turned out to be a useful production quality signal: we first observed that its rate was not low, and only then designed the corresponding handler.

  P.S. A known observability limitation: trace context cannot be propagated end-to-end into the engine side (an SDK limitation), so we use `session_id` as a manual correlation key; the engine has its own internal tracing, and correlation across the boundary relies on the developer doing it by hand.

## Lessons and trade-offs

Reading the [course comparison](#course-connections), the most useful lesson is that **the levels I built most solidly are Call and Trace, while a single green run guarantees little more than Call.** What actually holds non-determinism down is Repeatability — which maps to the course's inference-time scaling idea, "the output is a distribution, not a point": what you can trust is the statistics over repeated samples, not any single run.

The weakest is **Outcome**: I checked whether the answer looks right and whether it contradicts the supplied tool responses, but nobody checks whether the final system state is correct. So the classic "wrong account ID" problem, in my setup, actually splits in two:

- **Offline eval:** the Call-level `ToolCorrectnessMetric` compares input parameters against the expected (golden) call, but because scoring is partial credit against the `0.5` threshold, it catches the wrong ID only when that wrong value pulls the proportional score below the threshold; if the other parameters and tools are correct, a single wrong value can still earn partial credit and pass.
- **Runtime:** there is no golden to compare against, so Call is out; and answer-layer grounding (Hallucination) only checks the narration for contradiction against the tool responses — it **does not compare the tool's return against the real state**. The tool faithfully reports "account X updated" and the agent faithfully relays it, so grounding finds no contradiction even if X is wrong.

In other words, on the runtime side I have shape checks (schema, parameter types) and an authority gate (human confirmation), but no real meaning gate (whether this value is correct in this context).

## Course connections

### Part 2: Revisiting it through the four-level framework — what we did, and what each level actually signals

The course's [evaluating tool use](../concepts/evaluating-tool-use.md) splits tool-use evaluation into four levels. Mapping the work above onto them makes it clear what passing at each level actually tells you, and what it does not.

One thing to keep in mind throughout: most of these metrics produce a *score*, and a case passes when the aggregated score clears a threshold (0.5). So they are aggregate signals, not per-item guarantees — a single wrong tool choice or parameter value can be outweighed by correct ones and still pass. Only the deterministic graders (completion marker, output schema) are true per-item checks.

| Level (course) | What I used for it | What passing tells you (a signal, not a guarantee) | What it still cannot tell you |
| --- | --- | --- | --- |
| **Call** | `ToolCorrectnessMetric` + self-written completion-marker / handle-resolution / format graders | tool choices and parameters are compared with the golden calls; some mismatches lower the score but can still pass at the 0.5 threshold | a correct tool call ≠ a correct downstream effect; production has no golden, so wrong values have no runtime gate |
| **Trace** | automatic span wrapping + the failure-diagnosis agent (diff pass/fail, query logs) | the adapter call sequence is visible; failures get a structured root cause | call order is not gated (pushed down to AppInt, deliberately); end-to-end trace is not stitched |
| **Outcome** | answer layer: `GEval` relevance + `HallucinationMetric` grounding | the answer the user sees is relevant and does not contradict the tool responses passed as context; degenerate turns are counted | no comparison of the final system / DB state vs. the goal (planned) |
| **Repeatability** | repeat N times, average pass rate ≥ threshold (against deployed environments) | a flaky agent cannot pass on one lucky run; there is a minimum consistency before promotion to prod (verified against deployed dev) | pass rate alone cannot point to which step failed (partly mitigated by the diagnosis agent); whether the threshold reflects real risk is still a moving target (currently tuned by the team's operational feel) |

## Limits and open questions

### What I deliberately do not test

Multi-turn memory (each test is an isolated single-turn session), tool-call order (`should_consider_ordering=False`; and order dependence is pushed down to AppInt), latency / tokens (collected for visibility, not used as pass/fail — a slow-but-correct run should not be failed), and chain-of-thought (only the output and the tool calls are judged). Stating the non-goals clearly matters as much as the metrics themselves.

### Questions to explore

- How should the average pass-rate threshold be chosen so it reflects real reliability? Low-risk reads currently tolerate a higher failure rate, writes even less — how is that difference set sensibly? Should write-type cases switch to the stricter `pass^k`?
- The weakest point is the system-state layer of Outcome. For an agent that changes external state, what is the minimum viable "final-state comparison" that does not require a fully annotated dataset?
- Relevance uses a model as judge. How is the judge itself evaluated, and what happens when it drifts? (Currently this, too, relies on a developer judging whether the judge agent needs adjustment.)
