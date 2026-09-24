# Workflows versus agents

**Course source:** [Lecture 1, slide 56](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=56)

## The question

Who chooses the next step? In the lecture's distinction, code fixes the sequence in a workflow, while an agent lets the model decide the steps. Both can combine a language model with tools and other components. The distinction describes *where control lives*, rather than whether a system uses an LLM.

## Why it matters

When a task has a known route and repeatable checks, code can carry out those decisions consistently. A model is useful where the next step depends on interpreting ambiguous evidence. A practical system can combine these approaches and define exactly which decisions the model may make.

For example, an incident system can route an alert to a runbook in code, execute prescribed checks, and use a model to explain the results. If the model proposes a system-changing action, a separate approval step can decide whether it proceeds. See the [alert investigation field note](../field-notes/alert-investigation.md) for one implementation.

## Check your understanding

For a system you know, list three decisions it makes. Which are fixed in code, and which depend on the model's judgment? What would happen if you moved one decision across that boundary?
