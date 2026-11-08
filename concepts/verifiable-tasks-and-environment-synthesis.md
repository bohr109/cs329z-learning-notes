# Verifiable tasks and environment synthesis

**Course source:** [Lecture 11: Synthesized tasks and environments](../lectures/11-what-data-do-agents-need.md#part-6-synthesized-tasks-and-environments-pdf-pages-46-51) | [PDF pages 47-51](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=47)

**Further course source:** [Lecture 10: Example task](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#anatomy-of-an-example-task) and [writing tasks](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#part-5-writing-tasks-pdf-pages-43-54) | [PDF page 38](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=38) and [43-53](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=43)

**Further course source:** [Lecture 12: Task validity](../lectures/12-data-selection-and-quality.md#part-2-which-tasks-are-worth-training-on-pdf-pages-13-34) | [PDF pages 15-24](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=15)

**Further course source:** [Lecture 13: Task formulation and protocol](../lectures/13-evaluation-fundamentals-and-benchmark-design.md#task-formulation-request-environment-and-verification) | [PDF pages 32-37](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=32)

## The question

How do we construct a task, runnable environment, and checker that provide useful agent practice?

## Three components make an executable exercise

| Component | Coding example | Tool-use example |
| --- | --- | --- |
| **Task instruction** | Describe a bug to repair. | Describe a desired order update. |
| **Environment** | A repository with dependencies and runnable tools. | A database behind tool interfaces. |
| **Verifier** | Tests that detect the bug and check a repair. | Comparison with the expected resulting state. |

The instruction specifies the goal; the environment supplies actions and observations; the verifier judges results. A generated issue alone supplies neither a runnable task nor an outcome check. Once constructed, the setup can produce many [rollouts](agent-trajectories-and-loss-masking.md).

Lecture 10 shows the same three parts in an example task: an instruction to produce a 3D model file (STEP) from a 2D schematic, a Dockerfile that sets up a container holding the schematic, and tests that check properties of the resulting object rather than how the agent produced it ([PDF page 38](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=38)). Its guidance on writing tasks asks for instructions that are fully specified but concise and natural, environments that simulate production use as closely as possible, and verifiers whose checks map one-to-one to the instruction's requirements ([PDF pages 45-49](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=45)). The task format it presents also includes a solution script ([PDF page 43](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=43)), and a later slide says a solution is for debugging the verifier and environment ([PDF page 53](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=53)).

## Construct tasks from code or tool state

Lecture 11 illustrates three approaches:

- **SWE-smith:** introduce code changes that break existing tests, write issue descriptions, and package tasks with execution environments ([PDF pages 48-49](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=48)).
- **R2E-Gym:** use commits, generated tests, and back-translation from code changes into problem descriptions to create executable tasks ([PDF page 50](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=50)).
- **AgentScaler:** build stateful tool-use environments with simulated databases and tasks involving dependent calls ([PDF page 51](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=51)). Real API schemas define interfaces; they do not imply calling production services.

In coding tasks, **fail-to-pass tests** fail on the buggy version and pass after repair. Checks for existing behavior can help detect regressions. In tool-use tasks, a final-state comparison can expose a failed write even when the agent's final message sounds correct. Trace and state checks answer different questions; see [evaluating tool use](evaluating-tool-use.md).

## Keep collection and agent-performance metrics separate

SWE-smith's **yield** is the fraction of generated candidates that break at least one test. It is not the fraction of tasks an agent solves. Likewise, cost per generated candidate is not necessarily cost per retained task. Downstream benchmark performance measures another stage entirely.

**Practical extension:** A repeatable verifier makes reward collection possible, but only for the conditions it checks. Validate task setup and checker coverage before interpreting high reward as broad correctness. See [reward hacking](reward-hacking-and-proxy-objectives.md) and [user and environment simulation](user-and-environment-simulation.md).

## Validate acceptance criteria and execution controls

Lecture 12 distinguishes generating runnable tasks from checking whether their rewards are meaningful:

- **Fair requirements:** SWE-bench Verified identifies tests that require details absent from the visible request. A correct alternative implementation should not fail merely for differing from an unstated reference detail ([PDF pages 15-18](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=15)).
- **Layered validation:** APIGen checks format, execution, and semantic agreement with the request. Executability alone does not establish that a call accomplishes the requested task ([PDF page 19](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=19)).
- **Execution controls:** CodeMidas requires an unsolved starting setup to fail twice and a reference solution to pass four times in fresh containers, then checks leakage and verifier verdicts after rollouts ([PDF pages 20-24](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=20)). These controls reject specific defects without proving completeness of the verifier.

Validity is separate from [difficulty](task-difficulty-and-adaptive-curricula.md): a trustworthy task can still produce uninformative outcomes for the current training method.

## Executable tasks still need evaluation conditions

Lecture 13 calls the request, environment, and verification rule the **task formulation**. A runnable exercise does not by itself specify how many attempts an agent receives, its stopping limits, model settings, permitted access, or how runs are aggregated. Those belong to the **evaluation protocol** ([PDF page 37](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=37)).

The same constructed task can support training practice or held-out evaluation, depending on how it is used. Producing a verifier makes a score computable; it does not automatically make that score a fair comparison or establish [benchmark quality](benchmark-quality-and-lifecycle.md). See [benchmark tasks and evaluation protocols](benchmark-tasks-and-evaluation-protocols.md) for the distinction.

## Connection to practice

Outside model training, seven field notes apply this page's pairing of a task, an environment, and a verifier, and its point that a verifier covers only the conditions it checks:

- The [Tax AI field note](../field-notes/tax-ai-feedback-driven-improvement.md#example-a-missing-rental-property-field) reads a published loop that turns reviewed practitioner corrections into bounded tasks for a coding agent, each packaged with "representative inputs, expected outputs, traces, code, and validation commands" in a worktree kept apart from read-only production evidence. The author adds that the expected outputs and scoring rules must themselves be validated, and has not inspected the private implementation.
- The [planted-defects field note](../field-notes/code-review-rules-planted-defects.md#the-fixture) tests reviewer rules on a small Python repository for a refund feature, planted with "issues whose answers were known in advance", and gives every reviewer the same model and prompt with read-only access so that each miss can be counted. Every rule version caught the newly introduced bugs, so the fixture could not show whether the new rules find more of them.
- The [video artifact field note](../field-notes/agent-video-artifact-validation.md#proposed-regression-tests-not-yet-established-as-a-benchmark) proposes a fixture that adds a global offset to an otherwise valid two-track edit, with a grader that parses the serialized output project and fails "even if the agent's planning trace claimed the right cuts." The tests are proposed; the author has not measured them across agents, editors, or videos.
- The [non-deterministic agent testing field note](../field-notes/testing-non-deterministic-agents.md#lessons-and-trade-offs) checks a production ops agent's tool calls, answer relevance, and grounding against tool responses, but "nobody checks whether the final system state is correct." Offline, partial-credit scoring against a 0.5 threshold can still pass a single wrong account ID; a final-state comparison is planned.
- In the [verification-gates field note](../field-notes/agent-pipeline-verification-gates.md#layer-1-shape--did-the-test-really-fail-first), a pipeline designed by the author's colleagues has the implementing agent rerun QA's new test before writing code, and the test must fail with an assertion or a missing-symbol import error: "An environment error does not count as red." A mutation check breaks production code to confirm that the tests can tell broken code from working code, though the author notes that a randomly broken line may sit on a path the new tests never reach.
- The [alert-investigation field note](../field-notes/alert-investigation.md#current-review-and-next-step) plans evaluation cases from human-flagged failures that check evidence and parameters, the analysis, and support for the recommended action separately. They would accept any valid order of tool calls when order does not affect correctness, and a case "should not demand a perfect fix when the available evidence cannot determine one"; none has been built yet.
- The [reference-answer field note](../field-notes/extraction-scores-and-changing-ground-truth.md#course-connections) reviews a document-extraction reference table whose expected end date came from a business rule that the source document did not state. The author compares it with Lecture 12's SWE-bench Verified test that required wording "decided in a PR discussion the agent did not receive", and concludes that the task must specify whether it includes that filling rule, and which sources the extractor may use, before its output can be scored.

These are contributor field notes, not course examples.

## Check your understanding

An LM generates convincing issue descriptions, but dependencies cannot be installed and tests never run. What is missing? If an agent claims a database update succeeded, which independent state check would verify that claim?
