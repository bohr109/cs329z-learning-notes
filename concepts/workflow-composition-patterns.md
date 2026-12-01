# Composing workflow patterns

**Course source:** [Lecture 6: Workflow design patterns](../lectures/06-agent-design-patterns-and-scaffolds.md#part-2-workflow-design-patterns-pdf-pages-13-30) | [PDF pages 14-30](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=14)

## The question

How should we combine model calls when the overall task has a known structure?

## Choose a pattern for each boundary

The lecture presents five ways to organize work ([PDF pages 16-20](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=16)):

| Pattern | Decision it helps express | Cost or condition to check |
| --- | --- | --- |
| **Prompt chaining** | One result becomes the next step's input. | Each step adds latency; check that the split improves the outcome. |
| **Routing** | A classifier sends a request to one of several defined paths. | The categories and fallback path need to cover real inputs. |
| **Parallelization** | Independent subtasks run together, or several attempts are combined. | A dependent step must wait; voting on the same task differs from dividing distinct work. |
| **Orchestrator-workers** | An orchestrator defines subtasks for this request and dispatches workers. | The subtasks vary by input, so the builder must check their scope and outputs. |
| **Evaluator-optimizer** | Feedback on an output drives another attempt. | The evaluator needs a useful criterion and the loop needs a stopping rule. |

These patterns describe *parts* of a system, not mutually exclusive system types. A request might be routed to a specialist, run two independent checks in parallel, then chain their results into a draft. The route and join are code-defined even if a model classifies the request or writes the draft. See [workflows versus agents](workflows-vs-agents.md) for who controls the next step.

The lecture's STORM example composes several patterns inside an article-writing pipeline ([PDF pages 22-24](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=22)). Archon goes one level higher: it searches over candidate compositions under a model-call budget and evaluates them on target tasks ([PDF pages 26-29](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=26)). The reusable lesson is to measure the *whole* workflow's quality, cost, and latency; a promising individual step does not guarantee a better result.

## Connection to practice

The [alert-investigation field note](../field-notes/alert-investigation.md) uses known alert-to-skill routing and a fixed sequence of checks before a model interprets the evidence. Its human approval pause is an additional execution boundary, not one of the five composition patterns. This is a practical connection, not a course example.

The [fail-closed memory critic field note](../field-notes/fail-closed-memory-critic.md#what-i-ran-into) describes an evaluator-optimizer loop whose wrapper returned a passing score whenever the critic raised an exception or returned output that could not be parsed. A code comment said this avoided an infinite loop, and the author reads the default as "a stopping rule disguised as a verdict: it ended the loop by approving." In the author's view, avoiding an infinite loop "is better served by a retry limit that ends in rejection or escalation."

## Check your understanding

A request enters one of three known paths, then two independent checks run before a final answer is written. Which patterns are present? If the second check depends on the first result, what changes?
