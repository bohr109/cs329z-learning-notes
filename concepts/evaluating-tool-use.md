# Evaluating tool use

**Course source:** [Lecture 4: Evaluating tool use](../lectures/04-tool-use.md#part-5-evaluating-tool-use-pdf-pages-58-68) | [PDF pages 58-68](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=58)

**Further course source:** [Lecture 13: Agent benchmarks](../lectures/13-evaluation-fundamentals-and-benchmark-design.md#part-3-agent-benchmarks-task-definition-and-evaluation-protocol-pdf-pages-29-50) | [PDF pages 30-37](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=30)

## The question

If an agent gives a plausible final answer, how can we tell whether it used tools correctly and left the system in the right state?

## Evaluate at several levels

| Level | What to check | What it may miss |
| --- | --- | --- |
| **Call** | Correct or no tool, real interface, appropriate arguments. | Later calls, policy violations, and final outcome. |
| **Trace** | Required evidence, call order, errors, retries, and approval gates. | An incorrect final state despite a plausible process. |
| **Outcome** | Resulting database or system state against the task goal. | An unsafe intermediate action that happened to end in the right state. |
| **Repeatability** | Whether the same task succeeds across repeated trials, such as `pass^k`. | Which step caused an individual failure. |

The lecture's benchmarks emphasize different levels. BFCL includes function-call matching and tasks where the correct behavior is to abstain. ToolBench / ToolEval assesses longer API-use solutions with an automated evaluator. The original tau-bench compares final database state to an annotated goal and repeats trials to expose inconsistent success. No single score proves all four levels are sound; see the [lecture note](../lectures/04-tool-use.md#three-benchmarks-three-views-of-success) for each benchmark's setup and limits.

The [Lecture 5 closing advice](../lectures/05-frameworks-and-orchestration.md#evaluate-the-task-you-actually-have) extends this beyond tool calls: choose representative tasks and domain-specific metrics before optimizing a workflow or harness. Telemetry shows what happened, while an evaluation judges whether the result met the task's requirements.

In [Lecture 10's comparison of single-turn and agent evaluation](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#single-turn-versus-agent-evaluation), an agent asked to write an MCP server makes a series of tool calls and then announces "I did it!", but the grade comes from tests that check whether the server actually works ([PDF page 41](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=41)). The lecture's [grader comparison](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#verifiers) lists outcome verification, tool-call verification of the tools used and their parameters, and transcript analysis of turns taken and token usage among its code-based methods ([PDF page 50](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=50)). The first two methods correspond to the Outcome and Call levels above.

## From tool checks to a benchmark attempt

Lecture 13 places these checks within an interactive task: a problem statement, a starting environment, and a verification rule. The deliverable or final state supplies outcome evidence; a trajectory can expose intermediate violations or explain a failure. A correct final response alone need not establish successful execution ([PDF pages 30-33](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=30)).

The [evaluation protocol](benchmark-tasks-and-evaluation-protocols.md) also specifies attempts, stopping rules, tools, access, and budgets. Repeatability measurements need those conditions stated. Retrying a tool inside one run and repeating the complete task are different operations; see [evaluating long-running agents](evaluating-long-running-agents.md). [Uncertainty and cost](evaluation-uncertainty-and-cost.md) help interpret the resulting aggregate score.

## Choose a grader for each evidence level

[Lecture 15's grader comparison](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#part-2-grader-types-pdf-pages-12-23) distinguishes executable checks, human judgment, and model judgment from the evidence they inspect. The levels above describe what to assess, not which grader must assess it: a script can inspect a trace, and a model or person can inspect a final artifact.

[Grader design and evidence](grader-design-and-evidence.md) covers selecting criteria, recognizing false positives and negatives, and combining checks. [Model-based judging](model-based-judging.md) explains rubric formats and active inspection; [judge biases and validation](judge-biases-and-validation.md) asks whether those verdicts are trustworthy. For the Repeatability level, [repeated-trial success and consistency](repeated-trial-success-and-consistency.md) gives `pass@k` and `pass^k` formulas without conflating average pass rate with all-attempt consistency.

## Connection to practice

The following is a **practical extension** about runtime evidence. A useful runtime trace records the proposed tool and arguments, validation result, actual call and result, retries, approval decision, and final state. This supports debugging and evaluation while making unauthorized or duplicate actions visible. A timeout on a write tool needs special care: check whether the first call changed state before retrying. [Durable execution and retries](durable-execution-and-retries.md#activities-history-and-replay) covers idempotent writes and stable deduplication keys for that case. For high-risk actions, a preview and human approval can be part of the expected trace. These safeguards are design choices, not guarantees supplied by a benchmark.

In the [alert-investigation field note](../field-notes/alert-investigation.md), people currently review reasoning and tool calls when an analysis seems wrong. Turning valid feedback into evaluation cases that check evidence, parameters, and final analysis is planned, not yet implemented.

The [verification-gates field note](../field-notes/agent-pipeline-verification-gates.md) describes a coding pipeline where an orchestrator re-runs the build, tests, and a mutation check itself rather than accepting a subagent's reported numbers, and where a test may be reported as passing only after its mocked dependencies and collected-test count are confirmed. This is contributor experience, not a course example.

The [OCR-to-ERP field note](../field-notes/ocr-to-erp-validation-gates.md) reports that the most frequent recorded exclusion check in its batches was a lookup, before the write, of whether a credit number already existed in the ERP table, and that a field whose formatting changed between runs of the same PDF was removed from the checks rather than retried. This is contributor experience, not a benchmark result.

More field notes apply these levels:

- The [non-deterministic agent testing note](../field-notes/testing-non-deterministic-agents.md#part-2-revisiting-it-through-the-four-level-framework--what-we-did-and-what-each-level-actually-signals) maps a test suite onto all four levels. The author built Call and Trace most solidly and repeats runs behind an average pass-rate gate; Outcome is weakest, because no check compares the final system state with the goal. Most of its metrics are aggregate scores against a threshold, "not per-item guarantees."
- The [bug-fixing agent](../field-notes/bug-fixing-agent.md#what-i-learned) treats file-diff checks as trace-level evaluation and deployment checks as outcome-level evaluation: "Both catch failures that a final-answer-only check would miss."
- The [video artifact field note](../field-notes/agent-video-artifact-validation.md#failure-2-the-expected-cuts-passed-but-the-serialized-timeline-disagreed) describes a check that approved the intended cuts while the saved editor project played different material. Playback showed the problem; inspecting the produced project file, rather than the expected selection list, found the cause.
- The [two-stage routing field note](../field-notes/two-stage-intent-routing-and-dynamic-tool-gating.md#measured-production-impact) reports a tool false-positive rate, meaning unintended state-changing calls, before and after the change. The author notes that the two numbers come from different cohorts and are not a matched comparison.
- The [ambiguous dispatch timeout field note](../field-notes/ambiguous-agent-dispatch-timeout.md#course-connections) places a caller-facing timeout at one boundary, the two agent sessions' records at the trace level, and the external result as still unverified: "Relying on the assistant's final statement alone would have missed the duplicate execution."
- The [redaction field note](../field-notes/redaction-rules-and-downstream-extraction.md#course-connections) borrows the call, trace, and outcome distinction for a document pipeline with two detection routes: "a detector response helps explain a decision, while the rendered document shows what was actually hidden." The author's synthetic failure table separates a detector selecting a permitted address from correct selections whose rendered mask covers it anyway, and treats extraction of the required fields as its own outcome check.

## Check your understanding

An agent calls a real tool with valid JSON and returns a correct-looking summary, but uses the wrong account ID. Which evaluation levels could catch the mistake? Why might a final-answer-only check miss it?
