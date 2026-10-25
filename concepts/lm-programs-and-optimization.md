# LM programs and metric-driven optimization

**Course source:** [Lecture 5: DSPy](../lectures/05-frameworks-and-orchestration.md#part-2-dspy---signatures-modules-and-optimizers-pdf-pages-19-51) | [PDF pages 22-51](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=22)

**Further course source:** [Lecture 9: Optimization](../lectures/09-optimization.md) | [Conditions, PDF pages 7-11](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=7) | [Strategy selection, PDF pages 117-124](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=117)

## The question

How can we describe what a model call should accomplish, choose how to run it, and improve it using examples without treating one prompt as the whole program?

## Separate the contract, execution, and objective

The lecture uses DSPy to show three separable decisions ([PDF page 22](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=22)):

| Decision | Lecture term | Example |
| --- | --- | --- |
| What goes in and comes out? | **Signature** | `email -> event details` with named fields. |
| How is the task attempted? | **Module** | Predict directly, use chain-of-thought, or compose several model calls with Python logic. |
| What should improve? | **Optimizer plus metric** | Compare extracted date, start time, and duration against labeled examples. |

A program can combine model calls with deterministic branches and tool calls. In the calendar example, Python decides whether to stop after extraction or continue to an emoji selector and calendar write ([PDF pages 32-34](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=32)). A typed output describes the *shape* of an answer; it does not prove that the values are right or authorize the write. See [structured output and validation](structured-output-and-validation.md) and [workflows versus agents](workflows-vs-agents.md).

## Optimize what the metric measures

The lecture's metric checks three extracted fields but not the event name ([PDF page 39](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=39)). An optimizer can improve performance on that metric while leaving a wrong event name or unsafe calendar action undetected. The displayed test score rises from 55% to 100% on a 20-example set after GEPA optimization ([PDF pages 40-43](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=40)); that is a result for this demo and test set, not a general guarantee. Inspect the metric, data split, and resulting artifact before claiming an improvement. In this demo the inspected artifact is revised instructions ([PDF page 44](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=44)).

## What changes during optimization?

Lecture 9 requires relevant **data**, an editable **system/model**, and **evaluation/metrics** that express improvement ([PDF pages 8-11](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=8)). Optimization is last-mile adaptation to a particular setting, not necessarily weight training.

| Approach | What changes? | Reference |
| --- | --- | --- |
| **Context optimization** | Instructions, demonstrations, or their combinations while target weights remain fixed. | [Few-shot bootstrapping](few-shot-demonstrations-and-bootstrapping.md); [reflective prompt optimization](reflective-prompt-optimization.md). |
| **Weight optimization** | The student's learned parameters, using demonstrations, rewards, or teacher guidance. | [Training stages](training-stages.md); [distillation](distillation-and-on-policy-learning.md); [relative advantages](rewards-and-relative-advantages.md). |
| **Agent-driven experiments** | An agent proposes, executes, and evaluates changes to an optimization target. | [Agent-driven optimization loops](agent-driven-optimization-loops.md). |

The third row describes who conducts the experiments, not a mutually exclusive alternative to context or weight optimization.

## Choose and combine strategies

The lecture favors context optimization when weight access is unavailable, requirements change frequently, or environment interactions are expensive ([PDF page 121](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=121)). Weight optimization is worth considering when prompting is insufficient, a teacher can support a cheaper student, or context complexity keeps growing ([PDF page 122](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=122)). These are conditions to investigate, not guarantees that training will help.

BetterTogether illustrates alternating prompt and weight optimization ([PDF page 118](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=118)). A weight update can change which prompt works best. Likewise, sample-efficient prompt search and learning from a large demonstration dataset answer different resource questions.

**Practical extension:** Compare held-out task quality, total search/training cost, and recurring serving cost. Fewer rollouts do not account for every model call or training expense, and longer optimized prompts can cost more at inference. Keep validation and authorization outside the training objective where required.

## Connection to practice

The [alert-investigation field note](../field-notes/alert-investigation.md) proposes turning human feedback into evaluation cases for evidence, query parameters, and final analysis. Those separate checks would give a future optimization loop a more meaningful target than final-answer fluency alone. This is a planned improvement, not a measured result or a claim that the alert workflow uses DSPy.

The [Tax AI public case study](../field-notes/tax-ai-feedback-driven-improvement.md) examines a published feedback-to-evaluation engineering loop. It complements the proposed alert workflow with a documented product example and questions about feedback adjudication and grader changes. The field note separates the source's account from our interpretation and does not independently verify its results.

## Check your understanding

If an event extractor's metric ignores the event name, what could an optimizer miss even when its score improves? Which parts of the calendar workflow would still need validation outside the model program?
