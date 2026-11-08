# When a bug-fixing agent pipeline fails silently: errors that look like normal operation

**Contributor:** [@gotraveltoworld](https://github.com/gotraveltoworld)

**Source type:** Personal experience

**Evidence basis:** The contributor's own production pipeline: its structured event logs, the diagnostic queries run during the repair, and one lookup repeated under the production service account through two query paths. Company, service, account, and resource names are replaced with generic descriptions; raw logs, figures, and exact commands are not published, so readers cannot verify them from this note. The outcome after the fix is the contributor's observation, without a quantitative before-and-after comparison.

**Course connections:** [Evaluating tool use](../concepts/evaluating-tool-use.md#evaluate-at-several-levels); [Tool legibility](../concepts/tool-legibility.md#results-and-recovery); [Durable execution and retries](../concepts/durable-execution-and-retries.md#activities-history-and-replay); [Tool interfaces and execution boundaries](../concepts/tool-interfaces-and-execution-boundaries.md#separate-the-layers); [Agent harness design](../concepts/agent-harness-design.md#what-the-harness-decides); [Lecture 4: Failure modes to test explicitly](../lectures/04-tool-use.md#failure-modes-to-test-explicitly); [Lecture 5: Make failures visible and recoverable](../lectures/05-frameworks-and-orchestration.md#make-failures-visible-and-recoverable); [Lecture 13: Choose what to count carefully](../lectures/13-evaluation-fundamentals-and-benchmark-design.md#practical-extension-choose-what-to-count-carefully)

## Case and context

### The pipeline

I maintain a pipeline that turns production errors into draft fixes. It starts from an error log, waits for a person to approve, and ends with a coding agent opening a draft merge request.

```text
Production ERROR logs
  → log routing → message queue
  → Dispatcher (serverless function)
      enrich request context → classify (supported error types only)
      → deduplicate and apply a quota → open or reuse a ticket
      → send an approval card with a signed, expiring link
  → Human approval
  → Approval gateway (the only public entry point)
      verify the signature → single-use claim, so one approval triggers one run
  → Executor (private service, callable only by the gateway's service identity)
      check out the code → Claude Code CLI proposes a change → checks → open a draft MR → report back
```

- The three services coordinate through one document store keyed by an error fingerprint.
- Nothing touches code until a person approves, and the executor is not reachable from outside.
- A dead-letter queue, log-based metrics, alerts, and a dashboard cover observability.

### What "working" looked like

From the outside, the pipeline was healthy. Errors arrived, approval cards went out, and approved runs opened draft merge requests. No step raised an error.

The question this note tries to answer is how to notice when a step fails without raising one.

## Approach and evidence

### Noticing the empty step

The context-enrichment step looks up other logs from the same request, so the agent sees what happened around the error and not only the error itself.

The dispatcher's structured events showed that, over the period I checked, this step had logged only its "no context found" event and no success. The rest of the pipeline treated a missing context as an ordinary case, so the agent kept receiving errors without the logs around them, and nothing downstream complained.

### Three wrong guesses

I tested three explanations before finding the real one.

| Hypothesis | How I tested it | What it showed |
| --- | --- | --- |
| The query is wrong. | Ran the dispatcher's exact query by hand against a request I knew had logs. | The query found them. |
| Logs reach log storage too slowly. | Compared when each log was written with when log storage received it. | The delay was short compared with the lookup window. |
| The lookup runs too early. | Recorded how old each error was when the lookup ran, and briefly lengthened the lookup's time budget in production before reverting it. | The result stayed empty. |

All three hypotheses also explained an empty result. The result alone could not tell them apart, so each test removed one explanation without pointing to the next.

In hindsight, the manual run in the first row tested the query, not the access of the account that runs it in production.

### The turning point: a path that reports errors

I then repeated the lookup as the dispatcher's own service account.

- A project-wide query, the same kind the dispatcher used, returned success with an empty result. This reproduced production.
- The same query aimed directly at the storage location that held these logs failed at once with a permission error.
- As a control, the same account's project-wide query for another service's logs, stored in the default location, returned entries. That ruled out the credentials, the API, and quotas.

The root cause was permissions. A separate routing rule stored this service's logs in their own location, and the dispatcher's account could not read it. A project-wide query silently skips locations the caller cannot read, so the missing permission came back as success with nothing in it.

After read access was granted on that location, enrichment started succeeding.

### Why the pipeline still looked alive

A parallel routing rule delivered the same errors to the message queue. The dispatcher received every trigger and kept working; it just could not read the logs behind the triggers. Every visible signal said the pipeline was running.

The executor had a similar issue, where the primary way of applying the agent's change kept failing and a fallback quietly took over. The fallback succeeded, so only the quality of the applied changes degraded. The primary path was later fixed.

## Lessons and trade-offs

### An empty result does not say which kind of empty it is

"Nothing found", "could not read", "looked in the wrong place", and "looked too early" all produced the same empty result. A check that only looks at that result cannot tell success from failure.

### Other checks had the same shape

While repairing the pipeline, I found other checks that failed the same way, with an error absorbed and reported as an empty or successful result. One verification script reported success for a metric that did not exist. One counting script swallowed an authentication failure and reported "no data", and I nearly reported that as a finding.

### What I do now

What exposed this failure was a per-step success event that never appeared, not any error. That shapes the rules I follow now:

- Keep "no data" and "could not read" apart in every result the pipeline acts on.
- Judge success by an explicit success signal, not by the absence of an error.
- When permissions are a suspect, switch to a path that reports errors instead of one that skips what it cannot read.

### The trade-off

A lookup that fails loudly would have exposed this sooner, but enrichment is optional context. Stopping the whole pipeline every time a log location is unreadable would trade a silent failure for an outage. I have not settled where that line should be; see the open question below.

## Course connections

These connections are my interpretation of the course notes, not claims made by the course.

[Evaluating tool use](../concepts/evaluating-tool-use.md#evaluate-at-several-levels) separates call, trace, and outcome. Here the call was valid and the trace showed no errors, while the outcome, context that was actually read, was missing. [Lecture 5's advice on failures](../lectures/05-frameworks-and-orchestration.md#make-failures-visible-and-recoverable) asks for traces of errors; this error never reached the trace, because the query reported success.

The [tool legibility](../concepts/tool-legibility.md#results-and-recovery) page reports an essay's recommendation that a tool result preserve the true execution status, with the example of a passing-looking output tail that hides an earlier failure. The project-wide query dropped that status: a denied read and an empty read looked identical. [Lecture 4's failure-mode table](../lectures/04-tool-use.md#failure-modes-to-test-explicitly) asks whether a chain responded to errors before acting; in this case the error was never visible to respond to.

The Lecture 13 notes add a practical extension, ["choose what to count carefully"](../lectures/13-evaluation-fundamentals-and-benchmark-design.md#practical-extension-choose-what-to-count-carefully): a count of green tests asks a different question from a check of the requested behavior. The pipeline judged the step by the absence of an error, which answers a different question from whether the context was read. The lecture's point is about metrics under optimization; I am applying it in spirit, not as a direct parallel.

[Durable execution and retries](../concepts/durable-execution-and-retries.md#activities-history-and-replay) notes that a retry does not make a bad answer good. This is my extension, since the page discusses retries, not fallbacks: the executor's fallback was a safety net that kept succeeding and hid that the primary path never did.

[Tool interfaces and execution boundaries](../concepts/tool-interfaces-and-execution-boundaries.md#separate-the-layers) separates a model's proposed call from the host that decides whether it runs, and [agent harness design](../concepts/agent-harness-design.md#what-the-harness-decides) lists permissions and approval among the harness's choices. The pipeline puts that decision outside the agent: a person approves, a single public gateway checks the approval, and only then can the private executor run the coding agent. These boundaries held during the incident; the failures were in what the pipeline observed, not in what it allowed.

Related field notes: [Bug-fixing agent](bug-fixing-agent.md) verifies whether an agent's fix is correct; this note looks one step earlier, at whether the pipeline feeding the agent works. [Gates that keep coding agents from grading their own work](agent-pipeline-verification-gates.md) checks agent-produced evidence, including whether fewer tests ran than planned; this note covers the pipeline's own infrastructure. [Agent video artifact validation](agent-video-artifact-validation.md) warns against treating a successful tool call as a substitute for reading back the result, and the enrichment failure is another case of that rule.

## Limits and open questions

### Evidence boundary

This is one pipeline and one repair. Names, figures, raw logs, and commands are omitted, so the timeline and query results cannot be checked from this note. "Enrichment started succeeding" is my observation after the fix, not a measured comparison. The three rules above are lessons from this case, not tested against other pipelines.

### Open questions

Which steps in a pipeline should fail loudly, and which may return an empty result? A strict rule stops the pipeline on every unreadable source; a lenient one hides failures like this one.

One untested idea is a known-answer probe: periodically look up a request that is known to have logs, and alert when it comes back empty. Would that catch this class of failure without the cost of failing every real lookup?
