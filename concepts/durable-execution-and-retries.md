# Durable execution and retries

**Course source:** [Lecture 5: Orchestration and telemetry](../lectures/05-frameworks-and-orchestration.md#part-5-orchestration-and-telemetry-pdf-pages-90-122) | [PDF pages 95-117](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=95)

## The question

How can a multi-step workflow survive a failed call, a worker restart, or a long wait without repeating every completed step?

## Activities, history, and replay

The lecture's Temporal example separates a **workflow**, which links steps and decides their order, from **activities**, which run fallible work such as model calls and calendar writes ([PDF pages 95-98](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=95)). Workers execute tasks, while the server retains queues and execution history. If a worker stops, another can reconstruct progress from that history.

This reconstruction is **replay**, not a request to re-run every external action. Workflow code must make the same scheduling decisions when replayed; completed activity results are read from history. Non-deterministic work such as LLM calls and external I/O belongs in activities ([PDF page 102](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=102); [Temporal's workflow documentation](https://docs.temporal.io/workflow-definition)).

**Retry** solves a different problem: an activity itself failed or timed out. The demo retries a flaky emoji-selection activity until its third attempt succeeds ([PDF pages 107-111](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=107)). A retry does not make a bad model answer good. For a system-changing activity, the caller may not know whether a timed-out attempt already took effect. Use an idempotent operation or a stable deduplication key so retries do not create duplicate effects ([Temporal's idempotency guidance](https://docs.temporal.io/glossary#idempotency)).

The [reminder example (PDF pages 113-117)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=113) shows a **durable timer**: a worker stops during the wait, the workflow remains running, and a worker later resumes it without repeating completed model calls just to recover state.

## Connection to practice

The [alert-investigation workflow](../field-notes/alert-investigation.md) pauses for human approval before a system-changing action. That raises two separate design questions: how to preserve the pending approval across a restart, and how to avoid repeating an action if execution began before a failure. The field note does not claim this system uses Temporal; the lecture's durable-execution model helps frame those questions. See [evaluating tool use](evaluating-tool-use.md) for trace and outcome checks.

## Check your understanding

A calendar-writing activity times out after the calendar accepted the event, but before the worker received confirmation. Would workflow replay or an activity retry create the duplication risk? What would you change at the calendar-writing boundary?
