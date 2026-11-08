# Two agent sessions for one task: reconstructing an ambiguous dispatch timeout

**Contributor:** [@guoyutw](https://github.com/guoyutw)

**Source type:** Firsthand agent-operations incident and retrospective, read-only investigation

**Evidence basis:** A September 2026 ChatGPT conversation export, preserved CLI-agent session/message records, and contemporary tool-bridge tunnel logs, cross-checked in October 2026. The raw records are private; the original caller-side tool arguments were not recovered. The proposed tests below have not been run.

**Course connections:** [Lecture 4: Evaluating tool use](../lectures/04-tool-use.md#part-5-evaluating-tool-use-pdf-pages-58-68); [Evaluating tool use](../concepts/evaluating-tool-use.md); [Lecture 5: Orchestration and telemetry](../lectures/05-frameworks-and-orchestration.md#part-5-orchestration-and-telemetry-pdf-pages-90-122); [Durable execution and retries](../concepts/durable-execution-and-retries.md)

## Case and context

I use ChatGPT to coordinate issue-scoped work performed by a separate CLI coding agent through a local tool bridge. The repository issue defines the task; ChatGPT dispatches it, while the coding agent performs the execution. At the time, the dispatch path waited synchronously for the CLI invocation rather than returning an independent acceptance receipt.

On September 26, 2026, I asked ChatGPT to dispatch one task. ChatGPT later reported that waiting for the agent had timed out and that it could not confirm acceptance. I remember a resend after interpreting the timeout as a failed dispatch. That recollection explains why I investigated the event, but it is not a substitute for the missing original tool-call trace.

The question was not merely whether ChatGPT displayed a timeout. It was whether work had already started, whether two executions existed, and which conclusions could be supported without guessing about missing caller-side evidence.

## Approach and evidence

### Three views of the same incident

I reconstructed a local-time timeline using three different records:

| Time (UTC+8) | Record | What it supports |
| --- | --- | --- |
| 18:54:35 | Exported ChatGPT user message | One explicit request to dispatch the task |
| 18:54:42 | Tool-bridge tunnel log | A command was forwarded to the MCP server |
| 18:54:53 | CLI-agent database | Session A was created |
| 18:55:53 | CLI-agent database | A different session, B, was created |
| 18:56:46 | Tunnel log | A command-response deadline expired without posting a response |
| 18:56:47 | Exported ChatGPT assistant message | The caller reported a timeout and uncertain acceptance |
| 18:57:47 | Tunnel log | Another command-response deadline expired |

The preserved session records established more than two similarly named tasks:

- Sessions A and B had distinct session identities and both used the CLI execution path.
- Their initial user prompts were byte-for-byte identical, including the same task instruction; their SHA-256 values matched.
- Session A contained 39 recorded messages and 30 tool-result messages; session B contained 40 and 31, respectively. Both performed tool activity.
- Session A had recorded tool messages through 18:56:18 and session B through 18:57:22. Their activity overlapped.
- One session's display title referred to a different issue number from its actual first user prompt. The message content, not the title, was the stronger task-identity evidence.

The exported ChatGPT conversation provided the user-facing request and timeout report, but not the original invocation parameters. The tunnel log established real response-deadline events, but did not link a specific deadline to a particular CLI session. In particular, **session B started before the first preserved tunnel-deadline entry**. I therefore cannot treat that tunnel entry as proof that it caused session B's creation.

### What I could and could not verify

**Verified:** the same task prompt entered two separate CLI sessions; both performed tool work; their execution periods overlapped; and the bridge recorded response deadlines in the same incident window.

**Reported or recalled:** ChatGPT reported uncertain acceptance after timeout, and I recall resending because I thought the first dispatch had failed.

**Not verified:** the original caller-side tool arguments (including its exact timeout), the mechanism that initiated the second invocation, the mapping from each tunnel request to each CLI session, or whether both runs caused external repository mutations. Tool activity alone does not prove duplicate side effects.

This was a duplicate **execution** finding, not proof of duplicate delivery or damage.

## Lessons and trade-offs

A timeout is an observation about a **waiting boundary**, not necessarily about the state of work beyond it. I had initially treated the caller's missing completion response as if it meant the agent had not accepted the task. The later readback showed why that inference was unsafe.

Four states deserve separate evidence: the request was sent, the executor accepted it, the run progressed or terminated, and any final result reached the intended destination. A successful send does not certify execution; a failed wait does not certify non-acceptance; and two sessions with tool calls do not establish two successful mutations.

A practical recovery design would preserve a stable operation identity and an acceptance receipt that can be queried independently of the long-running result. On an ambiguous timeout, first reconcile that identity with durable execution state. If a retry is allowed, the receiver should recognize the same operation instead of silently starting another execution. This is a **design implication**, not a claim that the incident's system already implemented it. Deduplicating solely by prompt text would also be wrong: a user may intentionally run the same command again as a new operation.

The investigation had another lesson: incident reports should preserve a distinction between *verified events* and a *plausible causal story*. The one-minute spacing between session starts strongly motivated further inquiry, but did not reveal who initiated the second call.

## Course connections

[Evaluating tool use](../concepts/evaluating-tool-use.md) separates call, trace, and outcome evaluation. A caller-facing timeout belongs to one boundary; the two session records provide trace evidence; the final external outcome remains unverified. Relying on the assistant's final statement alone would have missed the duplicate execution.

[Lecture 5's orchestration and telemetry](../lectures/05-frameworks-and-orchestration.md#part-5-orchestration-and-telemetry-pdf-pages-90-122) and [Durable execution and retries](../concepts/durable-execution-and-retries.md) explain why retries of system-changing activities need recoverable state and stable deduplication semantics. My incident is a field observation that makes that general engineering problem concrete; it is not an example taken from the Stanford lecture.

## Limits and open questions

This is one historical incident, not a benchmark or measured failure rate. Its underlying conversation export, database, and tunnel logs are private; the table is an anonymized reconstruction, not independently inspectable public telemetry. The caller's raw tool transcript and exact timeout arguments were not recovered, so **the retry-after-timeout causal link remains a hypothesis informed by my recollection**, even though duplicate CLI execution itself is independently supported. The database also did not establish duplicate repository changes.

A proposed regression fixture would: (1) accept a task, then drop the acceptance response; (2) retry with the **same** operation identity and verify that only one execution exists; (3) attempt the same identity with a different payload and require an explicit conflict; and (4) submit the same text with a **new** identity and permit intentional re-execution. A separate outcome check should inspect actual external mutations rather than counting tool calls. These are proposed checks, **not tests I have implemented or run**.

How should an agent harness expose ambiguous acceptance to a caller when the tool transport has timed out? What minimum receipt and cross-layer correlation are needed to prove that a retry caused a second execution, rather than merely co-occurred with it?
