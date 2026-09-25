# PDF extraction: choosing the next verification step

**Type:** Personal experience and proposed design

**Contributor:** [AllenLi0110](https://github.com/AllenLi0110)

**Course connections:** [Workflows versus agents](../concepts/workflows-vs-agents.md); [Lecture 1: Compound systems and control](../lectures/01-introduction-to-agentic-systems.md#compound-systems-and-control); [Lecture 1, slide 56](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=56)

## The workflow

I built a PDF extraction and archiving workflow using OCR and an LLM to interpret document information. The difficult parts included reading text and tables, resolving domain abbreviations, interpreting events described in prose, and understanding information in images. I was concerned about the effort of asking users to confirm many fields marked as low confidence.

My initial question was how to improve extraction accuracy. Reading the workflow-versus-agent distinction added another question: **when information is missing or questionable, who chooses the next verification step?**

## What I learned

The course distinction helped me separate understanding a document from controlling the process. Calling an LLM to extract fields can be one step in a workflow whose branches are all fixed in code. An agent would let the model choose a permitted check, receive its result, and use that observation to decide what to do next. Both designs can use tools, retries, and loops, and the same model can handle extraction and action selection.

My design reflection is to keep known mappings and repeatable checks in code, while considering model judgment where the next useful check depends on ambiguous evidence. The verification loop below is a proposed extension; its effect on accuracy and review effort has not been measured.

## One report, several kinds of uncertainty

Consider a fictional maintenance report containing a scanned table, the abbreviation "RPL," a paragraph about a planned replacement, and an annotated photograph. All wording, codes, and values in this example are invented.

| Difficulty | Why extraction alone is insufficient | Possible next check |
| --- | --- | --- |
| Text and tables | A character is unclear, or a readable value has been assigned to the wrong column. | Inspect the table headings and nearby cells; retry OCR on the relevant region if the image is the problem. |
| Abbreviations | Reading "RPL" correctly does not establish its meaning in this report. | Read the report legend or an approved glossary. Apply a known, unambiguous mapping in code; preserve unresolved meanings. |
| Event descriptions | "Replacement is planned after inspection" does not establish that inspection or replacement has occurred. | Read the surrounding paragraph for timing, conditions, and negation; keep the supporting text with the event status. |
| Images and captions | A photograph may show a component without establishing when it was installed or whether replacement is complete. | If image inspection is available, examine the relevant image and caption; retain their source locations and any remaining uncertainty. |

For example, an unclear abbreviation may call for another OCR pass. Once the letters are readable, another OCR pass will not settle their meaning; a legend lookup may help. Even if that establishes that "RPL" means "replacement," the paragraph is still needed to distinguish a plan from a completed event. These are possible teaching steps, not a trace from a deployed agent.

## A proposed hybrid design

Code could first run extraction and mandatory checks, then group unresolved questions for the model:

- **Code:** passes known document identifiers and parameters, checks permitted actions, runs tools, records results, and enforces review and archiving rules.
- **Model:** interprets the available evidence and selects the next permitted check, proposes candidate values with sources, or leaves the question unresolved.
- **Reviewer:** can inspect the original value, candidate, source text or image, and a short record of what was checked.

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

The model-to-tool loop is the agent portion. Available checks could include reading nearby text, looking up an approved glossary, re-running OCR, or inspecting an image. Re-running OCR should actually process the selected image again; if it returns no new evidence, record that and avoid repeating the same attempt. The loop should stop when limits are reached, actions repeat without progress, or the needed tool is unavailable.

If code always prescribes the next check for each condition, that remains a workflow. Letting the model choose among these actions moves that decision to the model. In either case, candidate values still pass through the system's validation and review rules. Existing human corrections should be preserved. Archiving may retain unresolved fields under an explicit policy; it does not certify that every value is correct.

## What remains to evaluate

Fixed checks offer predictable paths. Model-selected checks could adapt to different ambiguities, but introduce additional decisions, latency, cost, and failure modes.

I would compare a fixed-check workflow with the proposed loop on the same fictional reports against independently checked expected values and event statuses, measuring correctness, incorrect automatic adoption, unresolved questions, human review effort, and tool/model usage. Confidence scores, successful tool calls, and a model reviewing its own answer are not independent proof of correctness. Fewer review prompts are useful only if they do not hide errors.

## Check your understanding

1. If code always looks up an extracted abbreviation in a specified glossary, who chooses the next step, even if an LLM extracted the letters?
2. How should the next check differ between unreadable letters and a readable but unfamiliar abbreviation? What changes when the model chooses the check?
3. What evidence would justify recording a described or pictured event as completed, and when should it remain unresolved?

## Open question

Which ambiguities benefit enough from model-selected checks to justify their added cost and variability? I would start by turning the recurring extraction difficulties into evaluation cases.
