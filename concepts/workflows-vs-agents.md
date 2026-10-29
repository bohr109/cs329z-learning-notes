# Workflows versus agents

**Course source:** [Lecture 1, slide 56](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=56)

## The question

Who chooses the next step? In the lecture's distinction, code fixes the sequence in a workflow, while an agent lets the model decide the steps. Both can combine a language model with tools and other components. The distinction describes *where control lives*, rather than whether a system uses an LLM.

## Why it matters

When a task has a known route and repeatable checks, code can carry out those decisions consistently. A model is useful where the next step depends on interpreting ambiguous evidence. A practical system can combine these approaches and define exactly which decisions the model may make.

For example, an incident system can route an alert to a runbook in code, execute prescribed checks, and use a model to explain the results. If the model proposes a system-changing action, a separate approval step can decide whether it proceeds. See the [alert investigation field note](../field-notes/alert-investigation.md) for one implementation.

This diagram illustrates that hybrid arrangement; it is an interpretation of the course distinction, not a reproduction of the slide:

```mermaid
flowchart TD
  I["Alert"] --> C["Code: select skill"]
  C --> Q["Code: run prescribed checks"]
  Q --> M["Model: interpret evidence"]
  M --> D{"System change?"}
  D -->|yes| H["Human approval"]
  H -->|approved| X["Execute action"]
  H -->|declined| R["Report findings"]
  D -->|no| R["Report findings"]
```

The [PDF extraction field note](../field-notes/pdf-document-extraction.md) explores another decision boundary: when extracted information is uncertain, should code prescribe the next check or should the model choose it from the evidence? It draws on implementation experience and uses a simplified teaching example to explain how code and the model can share verification decisions.

## The lecture's examples

[Slide 56](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=56) names three systems. **Agentless** and **AlphaCode 2** are workflows: code fixes the steps. **SWE-agent** is an agent: the LLM decides the steps. Agentless and SWE-agent are evaluated on the same benchmark, SWE-bench, where each problem is a real GitHub issue to resolve. The [Lecture 1 companion on workflow and agent examples](../lectures/01-workflow-and-agent-examples.md) walks through all three sources and their results.

## Connection to practice

Other field notes draw the boundary in different places:

- The [verification-gates field note](../field-notes/agent-pipeline-verification-gates.md#connections-to-the-course) runs four coding agents in a fixed PM, SA, PG, QA order, and each role decides only within its stage: "the sequence lives in files, the judgment lives in the model."
- The [Auditor field note](../field-notes/auditor-event-extraction.md#what-i-learned) gives the model the choice of which field to read, because a code-only parser would need a rule for every upstream event format in advance. The author ties that choice to evidence that varies case to case, "not because every part of extraction needed to move to the model."
- The [bug-fixing agent](../field-notes/bug-fixing-agent.md#skill-files-as-bounded-instructions) prescribes repeatable procedures in Markdown skill files, while the agent interprets the QA report and proposes a fix: "The skill text guides the model but does not control execution the way a coded workflow would."
- The [Gemini LangGraph quickstart study](../field-notes/gemini-langgraph-research-agent.md#what-the-code-does) shows a model judging whether research evidence is sufficient, while code defines the routes, the fan-out, and a hard loop limit. The note argues that this split is more precise than calling the whole graph either model-controlled or deterministic.
- The [two-stage routing field note](../field-notes/two-stage-intent-routing-and-dynamic-tool-gating.md#the-two-stage-hybrid-harness-architecture) routes some turns with deterministic rules, classifies the rest with a small model under a bounded timeout, and only then gives the main model a reduced set of tools.

These are contributor systems, not course examples.

## Check your understanding

For a system you know, list three decisions it makes. Which are fixed in code, and which depend on the model's judgment? What would happen if you moved one decision across that boundary?
