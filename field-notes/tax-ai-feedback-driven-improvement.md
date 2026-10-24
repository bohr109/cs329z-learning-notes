# Tax AI: turning practitioner corrections into evaluated product changes

**Contributor:** [@bohr109](https://github.com/bohr109)

**Source type:** Public case study based on an engineering article; not firsthand deployment experience or a code audit.

**Evidence basis:** The source article's workflow and illustrative example. Reported outcomes are not independently verified here; the Meta-Harness comparison and proposed checks are our interpretation.

**Primary source:** OpenAI and Thrive Holdings, [Building self-improving tax agents with Codex][tax-ai], published May 27, 2026; read October 21, 2026.

**Course connections:** [Lecture 9: Meta-Harness](../lectures/09-optimization.md#meta-harness-a-separate-optimizer-edits-the-harness); [agent-driven optimization loops](../concepts/agent-driven-optimization-loops.md); [LM programs and metric-driven optimization](../concepts/lm-programs-and-optimization.md); [feedback-grounded revision](../concepts/feedback-grounded-revision.md).

## Case and context

### The question

How does an expert correcting an agent's output become a useful engineering task, rather than an ambiguous instruction to make the agent better?

### The published case

Tax AI prepares document-derived tax-engine submissions for practitioner review. The article describes a loop from expert corrections and production traces to reviewed findings, targeted evaluations, Codex changes, regression checks, and candidate PRs. Engineers retain responsibility for architecture and shipping. Ambiguous cases return to the product team. [Source][tax-ai]

## Approach and evidence

A correction alone may reflect extraction, mapping, unsupported behavior, tax judgment, or workflow noise. The system groups and reviews recurring differences before making them bounded engineering tasks. Traces preserve the path from source documents through extracted fields and provenance to submission and correction. [Source][tax-ai]

### Example: a missing rental-property field

The article's simplified example concerns omitted fair-rental-day values. A task package includes representative inputs, expected outputs, traces, code, and validation commands. Codex can investigate schemas, source selection, extraction, mapping, or grading, propose a fix, run targeted and regression evaluations, and present a PR. Read-only production evidence is separate from the writable task worktree. [Source][tax-ai]

This is the source's illustrative workflow, not an incident we reproduced. We have not inspected the private implementation or independently verified the article's outcome claims.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://images.ctfassets.net/kftzwdyauwt9/66IxJ8X23KIvkR3QCtzhvc/8238219b7eaf3617e613db1afc06588d/Diagram1-desktop-dark.svg?w=3840&amp;q=90">
  <img src="https://images.ctfassets.net/kftzwdyauwt9/14ohYkXRcxCQKGyNLJJJtz/049cb1f27efc305c10b22c4e76bab0a1/Diagram1-desktop-light.svg?w=3840&amp;q=90" alt="Original diagram showing field-level corrections grouped into failure modes, with actionable patterns selected for a bounded evaluation task">
</picture>

*Original diagram by OpenAI and Thrive Holdings, embedded from [Building self-improving tax agents with Codex][tax-ai], section "Product traces turn corrections into evals." It illustrates grouping corrections into evaluation targets; the displayed values and counts are from the source, not our measurements. If the external image does not load, follow the article link to that section.*

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://images.ctfassets.net/kftzwdyauwt9/2fjATVahNRDl7IasIMcG9H/b08693672021afc76cadb6f52460d483/Diagram3-desktop-dark.svg?w=3840&amp;q=90">
  <img src="https://images.ctfassets.net/kftzwdyauwt9/6on5WyXaXPhYX9JsuTgatH/9123a4810d89e65b975c293cf141dab8/Diagram3-desktop-light.svg?w=3840&amp;q=90" alt="Original Tax AI loop connecting production traces, failure signals, evaluations, and product changes, with Codex using traces, evals, repository code, and skills">
</picture>

*Original diagram by OpenAI and Thrive Holdings, embedded from [the source article][tax-ai], section "The finding becomes a hill to climb for Codex." The image is shown unchanged. It depicts the product's improvement loop, not the Meta-Harness architecture. If the external image does not load, follow the article link to that section.*

## Lessons and trade-offs

### Practical extension: what would make this loop trustworthy?

These are our engineering questions, not additional controls verified in the implementation:

- **Adjudicate feedback before optimizing it.** A human edit identifies a difference; deciding that the original output was wrong requires context and an appropriate reviewer. Otherwise a feedback dataset can mix genuine errors with changed requirements.
- **Keep evidence and evaluation roles distinct.** An immutable trace supports diagnosis, but does not make the grader correct. Expected outputs and scoring rules still need validation.
- **Review grader changes separately.** Correcting an invalid grader can be legitimate. A higher score obtained by changing that grader is not evidence of better task behavior without reviewing the evaluation change and rerunning comparisons consistently.
- **Test beyond the triggering case.** A fix for one missing field should also be checked for regressions on supported cases. Reserve separate evaluation cases to assess generalization after repeated optimization.
- **Separate proposing from releasing.** A candidate that passes checks still needs the permissions and review required for deployment.

These questions connect the case to [metric-driven optimization](../concepts/lm-programs-and-optimization.md#optimize-what-the-metric-measures) and [evaluation authority](../concepts/agent-driven-optimization-loops.md#practical-extension-preserve-evaluation-authority). They avoid treating all human corrections as automatic training labels or all score increases as product improvements.

## Course connections

### Connection to Meta-Harness

The following comparison is our interpretation of the case and the lecture, not a claim that Tax AI implements the Meta-Harness paper.

| Design question | Lecture's Meta-Harness example | How to read the Tax AI case |
| --- | --- | --- |
| **What is being improved?** | A harness around a task-solving LLM. | A bounded product pipeline, with more possible modification surfaces than harness code alone. |
| **What guides the optimizer?** | Stored code, traces, and evaluation scores ([PDF page 110](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=110)). | Evidence packaged around a reviewed failure pattern. |
| **What is the useful analogy?** | An agent proposes an implementation and evaluates its task performance. | A coding agent works on the system that performs the business task. The business-task agent and improvement process are distinct roles. |

The shared pattern is **evidence -> candidate change -> evaluated outcome**. This makes the case a concrete connection to Lecture 9 Part 4. Calling it self-improvement does not, by itself, identify a weight-training algorithm: improving product code and training model weights are different mechanisms.

## Limits and open questions

### Open questions

How would you decide which expert edits represent genuine failures? If an improvement changes both the product and its grader, what independent evidence would justify acceptance? Which cases should remain outside the optimizer's selection loop?

[tax-ai]: https://openai.com/index/building-self-improving-tax-agents-with-codex/
