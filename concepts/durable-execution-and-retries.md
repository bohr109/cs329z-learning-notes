# Durable execution and retries

**Course source:** [Lecture 5: Orchestration and telemetry](../lectures/05-frameworks-and-orchestration.md#part-5-orchestration-and-telemetry-pdf-pages-90-122) | [PDF pages 95-117](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=95)

## The question

How can a multi-step workflow survive a failed call, a worker restart, or a long wait without repeating every completed step?

## Activities, history, and replay

The lecture's Temporal example separates a **workflow**, which links steps and decides their order, from **activities**, which run fallible work such as model calls and calendar writes ([PDF pages 95-98](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=95)). Workers execute tasks, while the server retains queues and execution history. If a worker stops, another can reconstruct progress from that history.

This reconstruction is **replay**, not a request to re-run every external action. Workflow code must make the same scheduling decisions when replayed; completed activity results are read from history. Non-deterministic work such as LLM calls and external I/O belongs in activities ([PDF page 102](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=102); [Temporal's workflow documentation](https://docs.temporal.io/workflow-definition)).

**Retry** solves a different problem: an activity itself failed or timed out. The demo retries a flaky emoji-selection activity until its third attempt succeeds ([PDF pages 107-111](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=107)). A retry does not make a bad model answer good. For a system-changing activity, the caller may not know whether a timed-out attempt already took effect. Use an idempotent operation or a stable deduplication key so retries do not create duplicate effects ([Temporal's idempotency guidance](https://docs.temporal.io/glossary#idempotency)).

A stable deduplication key lets the service that performs the write recognize every retry as the same request: it records the key with the event it created and returns that event when the same key arrives again. A "done" flag kept on the calling side cannot do this, because it is never written when an attempt times out after the calendar accepted the event. The slides retry `add_to_calendar` without a key ([PDF pages 101-102](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=101)). This paragraph and the example below describe an engineering implication drawn from Temporal's documentation, not a claim from the lecture.

<details>
<summary>Example: where the key goes in the lecture's calendar activity</summary>

[Temporal's Activity documentation](https://docs.temporal.io/activity-definition#idempotency) states that idempotency keys "are enforced by the service you are calling from your Activity, not by the Activity itself," and suggests combining the Workflow Run ID and Activity ID, which stay the same across retry attempts but differ between workflow executions. The activity can build that key without changing its signature:

```python
@activity.defn
def add_to_calendar(details: dict, emoji: str) -> str:  # PDF page 101
    info = activity.info()
    key = f"{info.workflow_run_id}-{info.activity_id}"
    # idempotency_key is hypothetical: the slides do not show tinycal's API
    tinycal.add_event(**details, emoji=emoji, idempotency_key=key)
    return "added to calendar"
```

The workflow's call to `add_to_calendar` on [PDF page 102](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=102) does not change. On the service side, the calendar, or a wrapper that owns the write, uses the key. It must check and record the key in one step, because a timed-out attempt may still be running when the retry starts:

```text
key already recorded -> do not write again; return the existing event
key not recorded     -> write the event and record the key
```

The slides do not show whether the demo calendar deduplicates on its own.

</details>

The [reminder example (PDF pages 113-117)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=113) shows a **durable timer**: a worker stops during the wait, the workflow remains running, and a worker later resumes it without repeating completed model calls just to recover state.

## Connection to practice

The [alert-investigation workflow](../field-notes/alert-investigation.md) pauses for human approval before a system-changing action. That raises two separate design questions: how to preserve the pending approval across a restart, and how to avoid repeating an action if execution began before a failure. The field note does not claim this system uses Temporal; the lecture's durable-execution model helps frame those questions. See [evaluating tool use](evaluating-tool-use.md) for trace and outcome checks, and [evaluating long-running agent tasks](evaluating-long-running-agents.md) for measuring whether retries and recovery are working.

The [ambiguous dispatch timeout field note](../field-notes/ambiguous-agent-dispatch-timeout.md#lessons-and-trade-offs) makes the duplicate-execution concern concrete from the caller side: the caller reported a timeout while the same task prompt ran in two overlapping agent sessions. The author could not verify what started the second session; the link to a resend after the timeout "remains a hypothesis". The author treats the timeout as "an observation about a **waiting boundary**, not necessarily about the state of work beyond it", and proposes a stable operation identity with an acceptance receipt that can be queried on its own. The note labels that as a design implication, not something the incident's system implemented, and notes that deduplicating by prompt text alone would block an intentional re-run.

The [non-deterministic agent testing field note](../field-notes/testing-non-deterministic-agents.md#observability-two-telemetry-stacks-and-the-layer-i-never-wired-up) describes a model wrapper that retries a call up to three times when it returns a blank or malformed turn; the author treats both kinds as random server-side flakes. A blank turn "looks like success at every layer", so only a check of the returned content can trigger that retry. Blank turns are the exception to a plain retry: the author traces them to the preceding function-call turn, reports that re-issuing the same call verbatim comes back blank about 76% of the time, and so has the wrapper regenerate that function-call turn instead, which drops the blank rate to about 4%. The note does not describe a durable-execution engine, but the design answers this page's question for a failed model call: only model output is generated again, while "the tool is not re-run" and its cached response is reused.

## Check your understanding

A calendar-writing activity times out after the calendar accepted the event, but before the worker received confirmation. Would workflow replay or an activity retry create the duplication risk? What would you change at the calendar-writing boundary?
