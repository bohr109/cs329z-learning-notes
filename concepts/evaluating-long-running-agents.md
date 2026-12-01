# Evaluating long-running agent tasks

**Course source:** [Lecture 4: Why repeat the same task?](../lectures/04-tool-use.md#why-repeat-the-same-task-passk) | [Lecture 5: Orchestration and telemetry](../lectures/05-frameworks-and-orchestration.md#part-5-orchestration-and-telemetry-pdf-pages-90-122) | [Lecture 5: Best practices and challenges](../lectures/05-frameworks-and-orchestration.md#part-6-best-practices-and-challenges-pdf-pages-123-132)

## The question

When an agent task retries, waits, or runs for hours, what should an evaluation count beyond whether the last attempt succeeded?

## Count attempts, not only outcomes

Two different things get repeated in a long-running task, and an evaluation should say which one it counts.

- An **activity retry** happens inside one run. The Lecture 5 demo makes an activity fail twice and succeed on its third attempt, after which the workflow completes ([PDF pages 107-111](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=107)). The retry policy sets a budget; the backup demo allows at most five attempts ([PDF pages 101-104](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=101)). A retry helps with transient failures but does not make an incorrect model interpretation correct.
- A **trial** is one complete run of the task from the start, as the evaluation sees it. [Lecture 10's shared vocabulary](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#a-shared-vocabulary) defines a trial as an "attempt at a task", so the same task can have several trials ([PDF page 42](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=42)). Lecture 4's `pass@k` and `pass^k` are defined over `k` such trials ([PDF pages 64-65](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=64)): `pass@k` asks whether at least one trial succeeded, and `pass^k` asks whether all of them did. A trial whose activity needed three attempts is still one successful trial, provided the run finished within its retry budget.

A long-running task therefore has three separate success measures: whether each activity succeeded on its first attempt, whether the run succeeded eventually within its retry budget, and whether complete runs succeed repeatably across trials. Eventual success in one run says nothing about the third measure until the task is run again from the start.

[Lecture 15's repeated-trial section](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#part-5-handling-nondeterminism-pdf-pages-83-88) formalizes `pass@k` and `pass^k` using per-task counts before aggregation. [Repeated-trial success and consistency](repeated-trial-success-and-consistency.md) supplies the formulas and the distinction between finite-sample estimates and hypothetical population probabilities. An adaptive repair loop that feeds failures into the next attempt is a different protocol from independent whole-task trials. Report what context or state carries forward, how environments reset, and the cost of the complete retry-and-selection procedure.

Retries also change what a run costs and what it may do twice. For writes to external systems, a retry can repeat a side effect unless the write is idempotent; see [durable execution and retries](durable-execution-and-retries.md). The failure slide lists timeouts, retry limits, and execution budgets alongside traces and monitoring ([PDF page 125](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=125)), and the evaluation slides name accuracy, cost, and latency as metrics to choose for your own tasks ([PDF pages 127-128](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=127)).

**Practical extension:** the course does not define a metric set for long-running tasks. One way to apply the slides is to record, for each task:

| Measure | Question it answers | Course basis |
| --- | --- | --- |
| Final outcome | Did the task end in the right state? | Outcome checks in [evaluating tool use](evaluating-tool-use.md) |
| Activity retries within a run | How many attempts did each activity need, and did any exhaust its retry budget? | Retry policy and the flaky-activity demo (Lecture 5, PDF pages 101-111) |
| Repeatability across trials | Of `k` complete runs from the start, how many succeeded? | `pass@k` versus `pass^k` (Lecture 4, PDF pages 64-65) |
| Elapsed time, including waits | Could a person act on the result when they needed it? | Latency (Lecture 5, PDF pages 127-128) |
| Cost across all attempts | What did one successful outcome cost? | Cost and execution budgets (PDF pages 125, 127-128) |
| Escalations, with their reason | How often was the task handed to a person, and why? | Practical extension: the authority check in [structured output and validation](structured-output-and-validation.md); retry limits and execution budgets (PDF page 125) |
| Repeated side effects | Did a retry write the same thing twice? | Idempotency in [durable execution and retries](durable-execution-and-retries.md) |

## Telemetry is not evaluation

Execution timelines and tracing tools show the activity sequence, retries, waits, latency, and cost ([PDF pages 106-121](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=106)). The closing recap ([PDF page 122](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=122)) covers orchestration, observability, software-engineering practices, and setting up evaluations; it does not state a conclusion about what telemetry cannot do. The [lecture note's reading of this part](../lectures/05-frameworks-and-orchestration.md#what-telemetry-shows) draws one: durable orchestration and telemetry do not replace domain-specific validation, human approval, or evaluation of answer quality. This page adopts that reading as practical synthesis, not as a claim on the slide. A trace explains what happened; an evaluation decides whether the result was good.

The example receipt on [Lecture 10's results slide](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#results-with-receipts), which asks for "FULL RECEIPTS FOR EVERY ROW" of a leaderboard, keeps a trial's status and reward in separate fields ([PDF page 62](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=62)). That trial, whose timing totals 1h 21m 21s, has the status Completed but a reward of 0.00. [Benchmark tasks and evaluation protocols](benchmark-tasks-and-evaluation-protocols.md#a-stopping-rule-is-not-a-success-rule) separates the conditions that end a run from the verifier that scores its work.

**Practical extension:** for jobs that run unattended, a run can report success by its own status while producing nothing useful. Checking when a job last produced output, and alerting on every fallback path, catches failures that a run-success rate does not.

## Connection to practice

These are contributors' experiences with specific systems, not results from the course:

- The [non-deterministic agent testing](../field-notes/testing-non-deterministic-agents.md#handling-non-determinism-repeated-runs--a-pass-rate-gate) note repeats each case 5 times after deploying to dev and 10 times after deploying to prod, and gates on an average pass rate, with stricter thresholds for cases that write to external systems. Its author notes that an average pass rate is not the same metric as `pass^k`.
- The [bug-fixing agent](../field-notes/bug-fixing-agent.md#tiered-confidence-and-handoff) submits a fix on its own only when a deployment check passes, and hands weaker evidence back to a person. An escalation there is a designed outcome, and each tier's condition states which evidence was missing.
- The [verification-gates](../field-notes/agent-pipeline-verification-gates.md#layer-3-authority--who-is-allowed-to-say-done) note reports every claim as verified, done but unverified, or blocked, so an unfinished claim cannot be reported as done.
- The [personal agent OS](../field-notes/personal-agent-os-memory.md#lessons-and-trade-offs) note describes scheduled jobs that stayed loaded for six months with no output, and a notification job that ran in a degraded mode for about two months because its fallback raised no alert.
- The [ambiguous dispatch timeout](../field-notes/ambiguous-agent-dispatch-timeout.md#lessons-and-trade-offs) note reconstructs an incident in which the caller reported a timeout while the same task prompt ran in two overlapping agent sessions, both with tool activity; what started the second session was not verified. Its author separates four states that each need their own evidence: the request was sent, the executor accepted it, the run progressed or terminated, and the result reached its destination. In the author's words, "a successful send does not certify execution; a failed wait does not certify non-acceptance". The note also does not count two sessions with tool calls as two side effects; the external outcome remains unverified.

## Check your understanding

1. A workflow's activity fails twice and succeeds on its third attempt, and the run completes. Does that run count as one passing trial? What would `pass@k` and `pass^k` need before they can say anything about this task, and what would you record about the run besides "succeeded"?
2. An agent hands a task to a person instead of finishing it. When is that a failure, and when is it the system working as designed? What would you need to record to tell the difference?
3. A scheduled job reports a successful run every day, but its output stopped changing a week ago. Which measure would have caught this, and which would not?
