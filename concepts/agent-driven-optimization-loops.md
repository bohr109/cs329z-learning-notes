# Agent-driven optimization loops

**Course source:** [Lecture 9: Optimization with agents](../lectures/09-optimization.md#part-4-optimization-with-agents-pdf-pages-105-116) | [PDF pages 105-116](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=105)

## The question

How can an agent run improvement experiments while preserving a trustworthy distinction between a better system and a better-looking score?

## Separate the optimizer from its target

An agent can inspect previous results, propose a change, execute an experiment, and record the outcome. The target may be prompt configuration, harness code, or a training program. The optimizing agent's own LLM weights need not change. Editing a training script can cause another model's weights to be trained without retraining the agent that edited it. [LM programs and metric-driven optimization](lm-programs-and-optimization.md#what-changes-during-optimization) lists agent-driven experiments beside context and weight optimization, as a description of who conducts the experiments rather than a mutually exclusive alternative to the other two.

The common structure is **inspect -> propose -> execute -> evaluate -> record -> select the next experiment**. Different systems organize candidate history differently:

| Lecture example | What changes? | How history is used |
| --- | --- | --- |
| **Darwin Godel Machine** | A selected parent coding agent modifies its own implementation. | An archive preserves versions; the search can branch from earlier parents instead of only the latest version ([pages 107-109](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=107)). |
| **Meta-Harness** | A meta-agent proposes harness code around a task-solving LLM. | Proposed code, execution traces, and scores are stored for future proposals ([pages 110-111](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=110)). |
| **Auto-Research** | An experiment agent edits repository code and runs experiments. | Measured improvements are retained; discarded attempts are still logged ([pages 112-115](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=112)). |

Parent/child relationships describe candidate versions, not necessarily a collaborating multi-agent team. Access to stored experiment history also does not mean the whole history must fit inside every prompt. See [stored history and model context](stored-history-and-model-context.md).

## Activity is not improvement

A code diff, completed experiment, or convincing explanation does not establish improvement. The outcome must satisfy the defined evaluation. A crash with missing metrics is not a passing result. The lecture's summary makes evaluation the central control ([PDF page 116](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=116)).

[Lecture 10](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#agents-continue-the-progression) applies the same standard to agentic coding in general. It quotes François Chollet's view that generated code "is best treated as a blackbox artifact whose behavior and generalization should be managed via empirical evaluation, like with any ML model" ([PDF page 21](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=21)). In its diagram of the model, agent, and software development lifecycle, evaluation comes before any experiment, and an iterate arrow leads from optimization back to evaluation ([PDF page 22](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=22)).

Keeping old candidates and failed experiment logs serves different purposes: an old candidate can be a branching point; a failed result can prevent repeating a bad idea or reveal conditions under which a change fails. Neither implies deploying every candidate.

## Practical extension: preserve evaluation authority

These are engineering precautions derived from the evaluation concern, not claims that every cited system implements them:

- Limit editable artifacts and protect the checks used to accept changes. Deleting a failing test can improve the score while weakening the system.
- Reserve independent final evaluation cases; repeatedly used search cases are feedback, not fresh evidence of generalization.
- Bound compute, time, tool access, and stopping conditions.
- Preserve candidate versions, configurations, and logs in isolated workspaces so rejecting an experiment does not destroy unrelated work.

Optimization authority is separate from production execution authority. A loop permitted to propose and test a change does not automatically have permission to deploy it. See [agent harness design](agent-harness-design.md) and [structured output and validation](structured-output-and-validation.md).

For what "self-improving" does and does not mean across these systems, see [self-improving systems](self-improving-systems.md). For prompt-only search, see [reflective prompt optimization](reflective-prompt-optimization.md). For revising a current task attempt rather than a reusable system, see [feedback-grounded revision](feedback-grounded-revision.md).

## Published case study

The [Tax AI field note](../field-notes/tax-ai-feedback-driven-improvement.md) connects reviewed practitioner corrections and production traces to bounded engineering changes. Its analysis asks how to validate feedback, review grader changes, and distinguish a passing candidate from deployment authority. It is based on a published article, not an implementation audit or a claim that Tax AI uses Meta-Harness.

## Check your understanding

An experiment agent raises a score by removing a difficult test. What boundary failed? Why would retaining a failed experiment's logs be useful even when its code is discarded?
