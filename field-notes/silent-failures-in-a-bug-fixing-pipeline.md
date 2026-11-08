# When a bug-fixing agent pipeline fails silently: errors that look like normal operation

**Contributor:** [@gotraveltoworld](https://github.com/gotraveltoworld)

**Source type:** Personal experience

**Evidence basis:** The contributor's own production pipeline: its structured event logs, an alert added on one step's outcome, the diagnostic queries run during the repair, and one lookup repeated under the production service account through two query paths. Company, service, account, and resource names are replaced with generic descriptions; raw logs, figures, and exact commands are not published, so readers cannot verify them from this note. The outcome after the fix is the contributor's observation, without a quantitative before-and-after comparison.

**Course connections:** [Context engineering](../concepts/context-engineering.md#the-idea); [Evaluating tool use](../concepts/evaluating-tool-use.md#evaluate-at-several-levels); [Tool legibility](../concepts/tool-legibility.md#results-and-recovery); [Lecture 4: Failure modes to test explicitly](../lectures/04-tool-use.md#failure-modes-to-test-explicitly); [Lecture 5: Make failures visible and recoverable](../lectures/05-frameworks-and-orchestration.md#make-failures-visible-and-recoverable)

## Case and context

### The pipeline

I maintain a pipeline that turns production errors into draft fixes. The part that matters for this note is how an error becomes the coding agent's input:

```text
Production ERROR log
  → Dispatcher
      enrich: look up other logs from the same request
      → classify and send an approval card
  → Human approval
  → Executor: a coding agent reads the error and its context, proposes a change, opens a draft MR
```

Around this path sit the usual safeguards: deduplication, a quota, a single public approval gateway, an executor that cannot be reached from outside, and log-based metrics and alerts.

### Why the context matters to the agent

A stack trace says where an error surfaced. The other logs from the same request say what led there: which inputs arrived, which calls ran before it, and what state they saw. The enrichment step exists so the agent receives both.

### What "working" looked like

From the outside, the pipeline was healthy. Errors arrived, approval cards went out, and approved runs opened draft merge requests. No step raised an error.

The question this note tries to answer is how to notice when a step fails without raising one.

## Approach and evidence

### What the agent was actually working from

At first the agent worked from the stack trace alone. Without the structured logs around each error, the underlying problems were hard to find, both for the agent and for me reviewing its drafts. Nothing in the agent's input said that context was missing because it could not be read; an empty context looked the same as a request that had no other logs.

### Making the step report its outcome

What made the problem visible was an alert I added on the enrichment step's outcome. Once the step's success or failure was reported explicitly, the alert showed it was failing, and the dispatcher's structured events confirmed that, over the period I checked, the step had logged only its "no context found" event and no success. The rest of the pipeline had treated a missing context as an ordinary case, so nothing downstream had complained.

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

After read access was granted on that location, enrichment started succeeding, and the alert now shows right away whether each lookup succeeded or failed.

### Why the pipeline still looked alive

A parallel routing rule delivered the same errors to the message queue. The dispatcher received every trigger and kept working; it just could not read the logs behind the triggers. Every visible signal said the pipeline was running.

The executor had a similar issue, where the primary way of applying the agent's change kept failing and a fallback quietly took over. The fallback succeeded, so only the quality of the applied changes degraded. The primary path was later fixed.

## Lessons and trade-offs

### The agent cannot tell which kind of empty it received

"Nothing found", "could not read", "looked in the wrong place", and "looked too early" all produced the same empty result. The agent received that result as its context, so it could not tell a request with no other logs from a lookup that had failed. A check that only looks at the result cannot tell them apart either.

### Other checks had the same shape

While repairing the pipeline, I found other checks that failed the same way, with an error absorbed and reported as an empty or successful result. One verification script reported success for a metric that did not exist. One counting script swallowed an authentication failure and reported "no data", and I nearly reported that as a finding. One test suite the coding agent helped me write passed while the integration under test was broken.

### What I do now

What exposed this failure was a step made to report its own outcome, not an error. That shapes the rules I follow now:

- Make each step that feeds the agent report success or failure explicitly, and alert on it.
- Keep "no data" and "could not read" apart in every result the pipeline acts on, including what the agent receives.
- Judge success by an explicit success signal, not by the absence of an error.
- When permissions are a suspect, switch to a path that reports errors instead of one that skips what it cannot read.

### The trade-off

A lookup that fails loudly would have exposed this sooner, but enrichment is optional context. Stopping the whole pipeline every time a log location is unreadable would trade a silent failure for an outage. The alert is my current middle ground: the pipeline keeps running, and a failed lookup is visible at once. I have not settled whether that is enough; see the open questions below.

## Course connections

These connections are my interpretation of the course notes, not claims made by the course.

[Context engineering](../concepts/context-engineering.md#the-idea) asks what evidence an agent needs in its context for the current decision. This case adds a quieter failure: the selection was right, but the evidence never arrived, and the agent's context did not say so. Checking what reaches the context matters as much as choosing it.

[Evaluating tool use](../concepts/evaluating-tool-use.md#evaluate-at-several-levels) separates call, trace, and outcome. Here the call was valid and the trace showed no errors, while the outcome, context that was actually read, was missing. [Lecture 5's advice on failures](../lectures/05-frameworks-and-orchestration.md#make-failures-visible-and-recoverable) asks for traces of errors; this error never reached the trace, because the query reported success. The alert on the step's outcome is what put it back in view.

The [tool legibility](../concepts/tool-legibility.md#results-and-recovery) page reports an essay's recommendation that a tool result preserve the true execution status, with the example of a passing-looking output tail that hides an earlier failure. The project-wide query dropped that status: a denied read and an empty read looked identical. [Lecture 4's failure-mode table](../lectures/04-tool-use.md#failure-modes-to-test-explicitly) asks whether a chain responded to errors before acting; in this case the error was never visible to respond to.

Related field notes: [Bug-fixing agent](bug-fixing-agent.md) verifies whether an agent's fix is correct; this note looks one step earlier, at whether the agent received the evidence it needed. [Gates that keep coding agents from grading their own work](agent-pipeline-verification-gates.md) checks agent-produced evidence, including whether fewer tests ran than planned; this note covers the pipeline that builds the agent's input. [Agent video artifact validation](agent-video-artifact-validation.md) warns against treating a successful tool call as a substitute for reading back the result, and the enrichment failure is another case of that rule.

## Limits and open questions

### Evidence boundary

This is one pipeline and one repair. Names, figures, raw logs, and commands are omitted, so the timeline and query results cannot be checked from this note. "Enrichment started succeeding" is my observation after the fix, not a measured comparison, and I have not measured how much the missing context affected the agent's drafts. The rules above are lessons from this case, not tested against other pipelines.

### Open questions

Which steps in a pipeline should fail loudly, and which may return an empty result? A strict rule stops the pipeline on every unreadable source; a lenient one hides failures like this one.

Should the agent be told when its context is incomplete? Passing "context could not be read" instead of an empty context might let the agent lower its confidence or ask for help, but I have not tried it.

An alert on the outcome only fires when lookups run. One untested idea is a known-answer probe: periodically look up a request that is known to have logs, and alert when it comes back empty. Would that catch a source that becomes unreadable between real errors?
