# Verifiable tasks and environment synthesis

**Course source:** [Lecture 11: Synthesized tasks and environments](../lectures/11-what-data-do-agents-need.md#part-6-synthesized-tasks-and-environments-pdf-pages-46-51) | [PDF pages 47-51](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=47)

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

## Check your understanding

An LM generates convincing issue descriptions, but dependencies cannot be installed and tests never run. What is missing? If an agent claims a database update succeeded, which independent state check would verify that claim?
