# PDF extraction: choosing the next verification step

**Type:** Personal experience and design reflections

**Contributor:** [AllenLi0110](https://github.com/AllenLi0110)

**Course connections:** [Workflows versus agents](../concepts/workflows-vs-agents.md); [Lecture 1](../lectures/01-introduction-to-agentic-systems.md#compound-systems-and-control); [slide 56](https://drive.google.com/file/d/1Wlf723d9-LBuTp56QYppaZwozOAetTsC/view)

## The workflow

This note draws on my experience building a PDF extraction and archiving workflow with OCR and an LLM. Difficulties included text and tables, abbreviations, event descriptions, and images. I initially focused on improving accuracy so users would have fewer uncertain fields to review.

The course raised another question: **when extraction is uncertain, who chooses the next check?**

## What I learned

An LLM extracting fields can be part of a workflow whose steps are fixed in code. An agent lets the model choose a permitted action and use its result to decide the next step. The same model can do both jobs.

My takeaway is to keep known mappings and repeatable checks in code, and use model judgment where interpreting evidence determines the next useful check.

## One fictional report

I use a fictional report and a simplified diagram to explain the design choices and lessons learned.

| Uncertainty | Possible next check |
| --- | --- |
| An unclear character or a value in the wrong table column | Inspect nearby cells and headings; retry OCR if needed. |
| A readable but unfamiliar abbreviation, "RPL" | Consult the report legend or an approved glossary. |
| "Replacement is planned after inspection" | Read the context; a plan does not establish that the event occurred. |
| A photograph of a component | Inspect the image and caption if a tool is available; the object alone does not establish installation time. |

Another OCR pass may clarify letters; understanding their meaning may require a glossary. Choosing between those checks makes the boundary between code and model decisions concrete.

## Design and lessons learned

The diagram illustrates how verification decisions can be divided between code and the model. The model selects checks from the available evidence; code controls permitted tools, execution limits, validation, and archiving. Reviewers can inspect original values, candidates, sources, and action records.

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

Further evaluation can compare model-selected checks with fixed checks on the same fictional reports, using independently checked answers. The measures would include correctness, mistaken automatic acceptance, human review effort, time, and cost. Model confidence or successful tool calls alone cannot establish correctness.

## Questions to explore

1. If code always chooses the glossary lookup, is the process agentic just because an LLM extracted the abbreviation?
2. What evidence would justify recording the described or pictured event as completed?
3. Which uncertainties benefit enough from model-selected checks to justify their added cost?
