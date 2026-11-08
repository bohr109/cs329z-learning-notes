# Investigating a required address masked by a two-path pipeline

**Contributor:** [@ericweichun](https://github.com/ericweichun)

**Source type:** Personal experience reviewing a document pipeline; proposed diagnostic example.

**Evidence basis:** Private sample reviews and engineering discussions. I spotted over-redaction, checked requirements, and requested retesting. Engineers investigated the detection paths and reported partial improvement. The failure table is a synthetic illustration, not recovered system traces. AI-assisted drafting.

**Course connections:** [Evaluating tool use](https://github.com/bohr109/cs329z-learning-notes/blob/7a535b2b27c785489ca1d3c45e6ff6f5baaece08/concepts/evaluating-tool-use.md); [Feedback-grounded revision](https://github.com/bohr109/cs329z-learning-notes/blob/7a535b2b27c785489ca1d3c45e6ff6f5baaece08/concepts/feedback-grounded-revision.md); [Lecture 13: Evaluation fundamentals](https://github.com/bohr109/cs329z-learning-notes/blob/7a535b2b27c785489ca1d3c45e6ff6f5baaece08/lectures/13-evaluation-fundamentals-and-benchmark-design.md).

## Case and context

I found required institutional addresses partly hidden in documents processed by our redaction pipeline. The workflow's policy allowed those addresses to remain available for extraction, while private addresses had to be masked.

The extraction schema still required the institutional address. I asked the team to check other required fields too, then rebuild and retest before delivery.

## Approach and evidence

An engineer explained that the system detected sensitive content through two routes: OCR text and document images. Mask placement also depended on OCR text and bounding boxes.

During prompt inspection, the engineer suspected that the text route lacked the instruction excluding the permitted institutional addresses from redaction. An exclusion seen in one prompt did not explain the masks we were reviewing. Both routes needed checking. The missing instruction remained a possible cause.

In a later discussion, the engineer reported that some addresses were visible after a fix on the small sample set I had supplied. Other pages with the same structure still had partial masking. We also saw neighboring institutional information obscured, while masking of amounts remained a separate unresolved problem. The full pipeline had not yet been rerun.

That follow-up gave us more specific regression cases: a page where the address had become readable, a similarly structured page where it had not, and fields beyond the address that still needed inspection.

## Lessons and trade-offs

The detector's choice and the area actually covered by a mask need separate evidence. A synthetic document with a private address beside a permitted institutional address illustrates two different failures:

| Illustrative failure | Evidence that would distinguish it | Where to investigate |
| --- | --- | --- |
| The text detector selects the permitted institutional address for masking | The address appears in that route's selected spans | Its classification instructions and exclusions |
| The selections used for masking contain only the private address, but the rendered mask covers the permitted address too | Both routes' outputs and the selections actually used by the masker exclude the permitted address | Text-to-box matching and mask rendering |

These are synthetic diagnostic examples. With correct selections and a misplaced mask, changing the prompt alone would leave mask placement untested.

For the next review, I would retain each detector's selected text alongside the rendered masks, then check the fields required by the extraction schema. The failed pages with similar layouts belong in that review alongside the pages that improved.

A fix also needs to preserve masking of private content. Making the required address readable is only one acceptance condition. I would compare redaction versions while keeping the documents, extraction configuration, and reference answers fixed. Any unredacted baseline would need an environment authorized to process it.

## Course connections

[Evaluating tool use](https://github.com/bohr109/cs329z-learning-notes/blob/7a535b2b27c785489ca1d3c45e6ff6f5baaece08/concepts/evaluating-tool-use.md) separates call, trace, and outcome evidence. I borrow that distinction here: a detector response helps explain a decision, while the rendered document shows what was actually hidden. Required-field extraction needs its own outcome check.

[Feedback-grounded revision](https://github.com/bohr109/cs329z-learning-notes/blob/7a535b2b27c785489ca1d3c45e6ff6f5baaece08/concepts/feedback-grounded-revision.md) asks for evidence that can guide a correction. The similarly structured page that still failed is more useful feedback than an assurance that the prompt was updated.

[Lecture 13](https://github.com/bohr109/cs329z-learning-notes/blob/7a535b2b27c785489ca1d3c45e6ff6f5baaece08/lectures/13-evaluation-fundamentals-and-benchmark-design.md) asks what constitutes success under a stated task and protocol. Here the task includes both hiding private content and preserving permitted content needed downstream. These are my applications of the course notes.

## Limits and open questions

The private records support observed over-redaction and partial sample-level improvement. They do not establish one root cause or a measured recovery in extraction accuracy.

The proposed comparison has not been completed in these records. It still needs to determine whether the policy is applied in both detection routes and whether mask rendering preserves the required fields.
