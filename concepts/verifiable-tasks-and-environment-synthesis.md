# Verifiable tasks and environment synthesis

**Course source:** [Lecture 11: Synthesized tasks and environments](../lectures/11-what-data-do-agents-need.md#part-6-synthesized-tasks-and-environments-pdf-pages-46-51) | [PDF pages 47-51](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=47)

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

## Construct tasks from code or tool state

The lecture illustrates three approaches:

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

## Check your understanding

An LM generates convincing issue descriptions, but dependencies cannot be installed and tests never run. What is missing? If an agent claims a database update succeeded, which independent state check would verify that claim?
