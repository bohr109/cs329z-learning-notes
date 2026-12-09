# The judge never assessed one item, but the ticket passed

**Contributor:** [@minanyang](https://github.com/minanyang)

**Source type:** Personal experience — an incident and repair in a batch QA workflow.

**Evidence basis:** A private incident review from November 5, 2026; the decision code before and after the repair; and behavioral tests for missing verdicts, carryover, and retry. The original QA records are private. The simplified example below comes from a test, not a verbatim incident transcript.

**Course connections:** [Lecture 15: what a grader leaves unchecked](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#part-2-grader-types-pdf-pages-12-23); [Lecture 10: mapping verifier checks to requirements](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#verifiers).

## Case and context

My batch QA workflow has two roles. A worker runs checks and writes a report. A judge does not run the tests; it reads the specification, test plan, and the worker's evidence, then gives an item-by-item verdict. A coordinator uses both reports to decide whether a ticket can be marked verified. If the first round is disputed, it can run a second round. Numbered specification items for which both sides agreed on PASS or SKIP can be carried forward.

In a November 5, 2026 incident review, I found a check that the worker had reported but the judge had not assessed in either round. The ticket was nevertheless marked verified. The findings also mixed two kinds of missing current-round verdict: an item legitimately carried from the prior round, and an item never judged at all. A blank judge field alone could not distinguish them.

The question is: **when the judge returns an overall PASS, how does the coordinator know that every item due for judgment was actually judged?**

## Approach and evidence

### Where the check was missing

The old decision code checked every numbered acceptance item in the specification. In the first round, it also compared the worker's and judge's overall verdicts and rejected a judge report that said PASS while listing a non-passing item.

It did not check the reverse case: the worker could report another item, and the judge could omit it. This minimal example is based on the repair test, not the original conversation:

| Item | Worker | Judge |
| --- | --- | --- |
| Specification items 1 and 2 | PASS | PASS |
| Additional check A | PASS | Omitted |
| Overall verdict | PASS | PASS |

The old code could pass this input because the numbered items and overall verdicts agreed. It did not notice that the judge had never assessed additional check A.

### What changed

The repair presents both the numbered items due in this round and the worker's additional items to the judge. If an item is omitted, the coordinator names it and asks again once. If the second answer still omits it, the ticket is blocked with the missing item in its note. Additional check A in the example now follows this path.

The second round needs a different rule. If the worker and judge agreed on PASS or SKIP for a numbered item in the first round, the coordinator carries that verdict instead of asking the judge again, and labels the item *carried* in the findings, so a missing verdict in the current round can be distinguished from an item that has never had a verdict. A carried verdict is valid only for the code it was given on: any fix to the ticket (a rework or a merged fix ticket) discards it and starts a fresh round. That is the only invalidation the repair performs. The carried record stores the verdict but not the build, item wording, or test plan it was judged against, so a newer deployment from other tickets, a reworded item that keeps its number, or a revised test plan can leave a stale verdict carried.

Behavioral tests cover a never-judged item blocking a pass, an earlier judgment counting in the next round, and one named retry followed by a block if the item is still omitted. These tests exercise the repaired decision paths; they do not recount how often the historical incident occurred.

## Lessons and trade-offs

An overall PASS tells us what the judge returned, but not what it left out. The coordinator needs an explicit set of items due for judgment and a judge verdict for each one, either from this round or from an eligible earlier round. Without that coverage check, one omitted item can pass unnoticed.

Carrying an earlier result avoids repeating a settled judgment, but the earlier verdict must remain traceable. In this repair, *carried* identifies a legitimate omission from the current round; the coordinator blocks an item that was never judged instead of treating the worker's PASS as the judge's answer.

The stricter check can also block a ticket that could have passed. For example, the worker might include an item outside this round's scope, or the two sides might name the same item differently. The workflow therefore needs clear rules for which items are due and how their names are matched.

## Course connections

[Lecture 15, PDF page 16](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=16) says that code-based grading captures only the conditions encoded in the check; an uncovered requirement may still be registered as passing. [Lecture 10, PDF page 49](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=49) calls for verifier checks to map to task requirements.

Here the judge was a model, but the final gate was code. That code checked the numbered specification items without checking whether the judge had answered an additional item from the worker. Applying the course's verifier framing to this QA workflow is my interpretation. The lectures do not prescribe how to preserve judgments across rounds, how many times to retry an omitted answer, or a *carried* record format.

## Limits and open questions

The original ticket, two-round conversation, and item-level findings contain private project information, so readers cannot independently audit the incident review. The before-and-after code and behavioral tests explain how the omission could pass and how the new check blocks it. They do not show that the omitted check would have failed, or measure a post-repair omission rate. The observed problem is a verified status without a supporting item-level judgment, not a measured rate of functional failures.

One boundary remains: if the worker never reports a required check, comparing the worker and judge item lists will not find it. This repair covers **an item the worker reported but the judge did not assess**. A complete acceptance process also needs to compare the reports with the checks required by the specification and test plan.
