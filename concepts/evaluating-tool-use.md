# Evaluating tool use

**Course source:** [Lecture 4: Evaluating tool use](../lectures/04-tool-use.md#part-5-evaluating-tool-use-pdf-pages-58-68) | [PDF pages 58-68](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=58)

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

## Connection to practice

The following is a **practical extension** about runtime evidence. A useful runtime trace records the proposed tool and arguments, validation result, actual call and result, retries, approval decision, and final state. This supports debugging and evaluation while making unauthorized or duplicate actions visible. A timeout on a write tool needs special care: check whether the first call changed state before retrying. For high-risk actions, a preview and human approval can be part of the expected trace. These safeguards are design choices, not guarantees supplied by a benchmark.

In the [alert-investigation field note](../field-notes/alert-investigation.md), people currently review reasoning and tool calls when an analysis seems wrong. Turning valid feedback into evaluation cases that check evidence, parameters, and final analysis is planned, not yet implemented.

The [verification-gates field note](../field-notes/agent-pipeline-verification-gates.md) describes a coding pipeline where an orchestrator re-runs the build, tests, and a mutation check itself rather than accepting a subagent's reported numbers, and where a test may be reported as passing only after its mocked dependencies and collected-test count are confirmed. This is contributor experience, not a course example.

The [OCR-to-ERP field note](../field-notes/ocr-to-erp-validation-gates.md) reports that the most frequent recorded exclusion check in its batches was a lookup, before the write, of whether a credit number already existed in the ERP table, and that a field whose formatting changed between runs of the same PDF was removed from the checks rather than retried. This is contributor experience, not a benchmark result.

## Check your understanding

An agent calls a real tool with valid JSON and returns a correct-looking summary, but uses the wrong account ID. Which evaluation levels could catch the mistake? Why might a final-answer-only check miss it?
