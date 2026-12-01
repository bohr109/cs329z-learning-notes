# Feedback-grounded revision

**Course source:** [Lecture 6: Reflexion and CRITIC](../lectures/06-agent-design-patterns-and-scaffolds.md#reflexion-use-feedback-on-the-next-attempt) | [PDF pages 37-42](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=37)

**Further course source:** [Lecture 9: Context optimization](../lectures/09-optimization.md#part-2-context-optimization-pdf-pages-12-69) and [optimization with agents](../lectures/09-optimization.md#part-4-optimization-with-agents-pdf-pages-105-116)

## The question

When can another attempt improve an agent's answer or action, and what makes its feedback trustworthy?

## A revision needs a signal

In **Reflexion**, an actor attempts a task, an evaluator provides feedback, and a reflection step records a short lesson for the next attempt ([PDF pages 37-40](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=37)). That lesson goes into the agent's context; the model's weights are not updated after each attempt. The loop is useful when the evaluator can identify a real failure the next attempt can address.

Asking a model to reconsider its own answer without new evidence is weaker. The lecture's self-correction caveat shows that such a second opinion can make results worse in the cited study ([PDF page 41](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=41)). **CRITIC** uses external checks, such as a search or calculator, to ground a critique before revising ([PDF page 42](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=42)). A checked result can point to a specific error; a fluent critique alone cannot establish that one exists.

Before adding a revision loop, specify its **signal** (what evidence shows a problem), **scope** (what can be changed), and **stop condition** (when to accept, escalate, or end). A loop that repeatedly judges its own output without an independent signal can reinforce a mistake and spend more tokens without improving the task. The metric caveat in [LM programs and metric-driven optimization](lm-programs-and-optimization.md) also applies: feedback can only guide improvement on what it actually checks.

## A lesson can become a reusable memory

Lecture 7 revisits Reflexion as [reflective memory consolidation](../lectures/07-agent-memory-architectures.md#pattern-3-reflective-memory-consolidation-pdf-pages-50-56): feedback from an attempt produces reflective text that later attempts can use ([PDF pages 51-52](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=51)). Generative Agents also stores higher-level reflections alongside observations and plans ([PDF page 54](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=54)).

Reusing a lesson extends its influence beyond one revision, so distinguish the lesson from its evidence. A plausible explanation of a failed attempt may be wrong. [Observations and inferred memories](observations-and-inferred-memories.md) explains this distinction and the risk of retaining an unsupported conclusion.

## Revise an attempt or optimize a reusable system?

Feedback can influence artifacts at different scopes:

| Scope | What is revised? | What evidence is needed? |
| --- | --- | --- |
| **Current task attempt** | The answer, plan, or next attempt at this task. | Feedback exposing a problem the next attempt can address, as in Reflexion or CRITIC. |
| **Reusable prompt configuration** | Instructions or demonstrations used across tasks. | Candidate evaluations over task examples; see [reflective prompt optimization](reflective-prompt-optimization.md). |
| **Reusable implementation** | Harness code or another experiment target. | Executed experiments, retained versions, and meaningful outcome checks; see [agent-driven optimization loops](agent-driven-optimization-loops.md). |

The scopes can overlap: a lesson from one failure may suggest a reusable change. **Practical extension:** Fixing that case is evidence about that case, not enough to establish that a broadly applied change helps other tasks. Preserve the original evidence, test relevant regressions, and separate candidate-selection cases from final evaluation. None of these revision scopes inherently requires updating the agent LLM's weights.

## Connection to practice

The [alert-investigation field note](../field-notes/alert-investigation.md) describes a plan to turn human feedback into cases that check necessary evidence, parameters, and final analysis. That would provide more specific signals than a generic request to try again. The evaluation loop is proposed work, not a measured result or a claim that the system implements Reflexion.

The [Tax AI field note](../field-notes/tax-ai-feedback-driven-improvement.md#practical-extension-what-would-make-this-loop-trustworthy) examines a published loop that turns practitioner corrections and production traces into reviewed findings, targeted evaluations, regression checks, and candidate code changes, so the feedback revises a reusable implementation rather than one task attempt. The author argues that feedback should be adjudicated before the system is optimized against it, since "deciding that the original output was wrong requires context and an appropriate reviewer". The author also recommends reserving separate evaluation cases to judge generalization after repeated optimization, the same separation this page's practical extension makes. The note is based on a published article, not an implementation audit, and its proposed checks are the author's questions rather than controls verified in the implementation.

More field notes ask what evidence supports a correction:

- In the [inferred-attribution field note](../field-notes/inferred-attribution-in-durable-memory.md#approach-and-evidence), an agent's batch correction reread a meeting transcript and moved an inferred actor from one organization to another. The agent "had a timestamp and a defensible grammatical reading", but the author's firsthand knowledge supplied the referent the new reading missed: a joint team.
- In the [redaction field note](../field-notes/redaction-rules-and-downstream-extraction.md#approach-and-evidence), an engineer reported that a fix made some required institutional addresses readable on the author's small sample set, while similarly structured pages stayed partly masked. The author treats the page that still failed as "more useful feedback than an assurance that the prompt was updated", and would keep the improved and failed pages together as regression cases.

These are contributor experiences, not course examples.

## Check your understanding

An agent gives a confident recommendation after calling the prescribed tools. A second model call says the recommendation looks good, but a human finds that the evidence supports another conclusion. What feedback would make a retry more useful?
