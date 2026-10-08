# LM programs and metric-driven optimization

**Course source:** [Lecture 5: DSPy](../lectures/05-frameworks-and-orchestration.md#part-2-dspy---signatures-modules-and-optimizers-pdf-pages-19-51) | [PDF pages 22-51](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=22)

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

## Connection to practice

The [alert-investigation field note](../field-notes/alert-investigation.md) proposes turning human feedback into evaluation cases for evidence, query parameters, and final analysis. Those separate checks would give a future optimization loop a more meaningful target than final-answer fluency alone. This is a planned improvement, not a measured result or a claim that the alert workflow uses DSPy.

## Check your understanding

If an event extractor's metric ignores the event name, what could an optimizer miss even when its score improves? Which parts of the calendar workflow would still need validation outside the model program?
