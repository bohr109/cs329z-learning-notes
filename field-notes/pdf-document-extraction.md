# PDF extraction: choosing the next verification step

**Type:** Personal experience and proposed design

**Contributor:** [AllenLi0110](https://github.com/AllenLi0110)

**Course connections:** [Workflows versus agents](../concepts/workflows-vs-agents.md); [Lecture 1](../lectures/01-introduction-to-agentic-systems.md#compound-systems-and-control); [slide 56](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=56)

## The workflow

I built a PDF extraction and archiving workflow using OCR and an LLM. Difficulties included text and tables, abbreviations, event descriptions, and images. I initially focused on improving accuracy so users would have fewer uncertain fields to review.

The course raised another question: **when extraction is uncertain, who chooses the next check?**

## What I learned

An LLM extracting fields can be part of a workflow whose steps are fixed in code. An agent lets the model choose a permitted action and use its result to decide the next step. The same model can do both jobs.

I would keep known mappings and repeatable checks in code, then explore model-selected checks where the evidence is ambiguous.

## One fictional report

This invented maintenance report illustrates the difficulties I encountered:

| Uncertainty | Possible next check |
| --- | --- |
| An unclear character or a value in the wrong table column | Inspect nearby cells and headings; retry OCR if needed. |
| A readable but unfamiliar abbreviation, "RPL" | Consult the report legend or an approved glossary. |
| "Replacement is planned after inspection" | Read the context; a plan does not establish that the event occurred. |
| A photograph of a component | Inspect the image and caption if a tool is available; the object alone does not establish installation time. |

Another OCR pass may clarify letters; understanding their meaning may require a glossary. Choosing between those checks is the decision I would consider giving to the model.

## Proposed next step

Drawing on my PDF extraction experience, I propose this loop to illustrate how a model can choose the next check from the available evidence, while code controls permitted tools, execution limits, validation, and archiving. Reviewers can inspect original values, candidates, sources, and action records.

```mermaid
%%{init: {"htmlLabels": false, "flowchart": {"htmlLabels": false}}}%%
flowchart TD
  P["PDF<br/>Text, tables, images"] --> E["Code: prepare and extract<br/>Text / OCR / LLM"]
  E --> C{"Unresolved<br/>evidence?"}
  C -->|Yes| M["Model<br/>Choose next check"]
  C -->|No| V["Code: validate evidence<br/>Apply archive rules"]
  M -->|Selected check| T["Code: check action and limits<br/>Run tool and log result"]
  T -->|New evidence| M
  T -->|Cannot continue| H["Human review<br/>or keep unresolved"]
  M -->|Candidate and sources| V
  M -->|Defer| H
  V -->|Rules met| R["Archive"]
  V -->|Review needed| H
```

OCR retries should actually process the image again. Stop when limits are reached or repeated actions add no evidence. Preserve human corrections and unresolved values; archiving does not certify correctness.

A next step would be to implement this loop and compare it with fixed checks on the same fictional reports, using independently checked answers. The measures would include correctness, mistaken automatic acceptance, human review effort, time, and cost. Model confidence or successful tool calls alone cannot establish correctness.

## Questions to explore

1. If code always chooses the glossary lookup, is the process agentic just because an LLM extracted the abbreviation?
2. What evidence would justify recording the described or pictured event as completed?
3. Which uncertainties benefit enough from model-selected checks to justify their added cost?
