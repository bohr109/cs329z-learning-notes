# Where did the reference answer come from?

**Contributor:** [@ericweichun](https://github.com/ericweichun)

**Source type:** Personal experience reviewing document extraction and clarifying business rules.

**Evidence basis:** My participation in sample and score review, private meeting records, and later corrections. A colleague performed the batch reconciliation. Cases are anonymized accounts across discussions, not published samples or a controlled experiment. AI-assisted drafting.

**Course connections:** [Lecture 12: Data selection and quality](https://github.com/bohr109/cs329z-learning-notes/blob/7a535b2b27c785489ca1d3c45e6ff6f5baaece08/lectures/12-data-selection-and-quality.md); [Lecture 13: Evaluation fundamentals and benchmark design](https://github.com/bohr109/cs329z-learning-notes/blob/7a535b2b27c785489ca1d3c45e6ff6f5baaece08/lectures/13-evaluation-fundamentals-and-benchmark-design.md).

## Case and context

I helped review a document-extraction project's results against a customer-supplied reference table. We wanted to reuse those answers when evaluating later model changes. During review, we found values copied from documents, values supplied by business conventions, and information held in the customer's back-office system.

I reviewed selected samples and results, prepared the report, and took disputed rules back for clarification. A colleague handled the detailed batch reconciliation.

## Approach and evidence

Some discrepancies were missing labels. A colleague checked the original documents and added dates that the reference table had omitted.

An end-date disagreement needed a different decision. The source document did not explicitly give an end date, but its reference answer contained one. A colleague provisionally treated the field as missing and asked for clarification. In a later business discussion, we established that this document type used the document's print date when the end date was absent.

The meeting records also describe institutional addresses present in back-office records but absent from the corresponding documents. That raised a question about the input available for evaluation: should the extractor read the document alone, or use information from elsewhere?

These are separate observations condensed from several discussions. The records do not establish a single sample's complete history through every revision.

I asked for settled answers to be written back into the reusable table. A colleague explained that some disputed changes still lacked customer confirmation. We had discussed answers, but the next review still encountered unresolved versions of them. Acceptance of the overall report had not settled each disputed label.

## Lessons and trade-offs

The source of the expected value changed what needed fixing:

| Discrepancy found in review | Decision needed |
| --- | --- |
| A date was visible in the document but missing from the reference | Correct the label against the original document |
| The document lacked an end date, while the business process supplied one | Specify whether the task includes that filling rule, and which document types it covers |
| An address existed in back-office records but was absent from the document | Specify which sources the system may use and whether it can access them |

For a task limited to reading the document, an absent end date can legitimately remain missing. If the task includes an agreed filling rule, the expected result changes. Scoring either task requires that distinction to be settled first.

For future reviews, I would record the evidence or business rule beside each disputed value, along with its confirmation status. An unresolved interpretation would stay visible in that record. This is a proposed review format; the project records do not show a completed, jointly confirmed golden set.

## Course connections

[Lecture 12's SWE-bench Verified example](https://github.com/bohr109/cs329z-learning-notes/blob/7a535b2b27c785489ca1d3c45e6ff6f5baaece08/lectures/12-data-selection-and-quality.md#swe-bench-verified-can-a-correct-solution-fail-an-unfair-test) describes a test requiring exact message wording decided in a PR discussion the agent did not receive. It examines whether visible instructions and acceptance criteria describe the same task. Our date disagreement raises that question for extraction and business defaults.

[Lecture 13](https://github.com/bohr109/cs329z-learning-notes/blob/7a535b2b27c785489ca1d3c45e6ff6f5baaece08/lectures/13-evaluation-fundamentals-and-benchmark-design.md#task-formulation-request-environment-and-verification) separates the requested deliverable, available environment, and verification rule. In this case, those choices determine whether a value should be read, derived, or obtained from another source. This is my application of the course notes to the review.

## Limits and open questions

The underlying records are private. I do not have the complete historical prompts and tool inputs needed to establish which rules or external information each model run received. Nor do I have a comparison that rescores all saved outputs under one adjudicated reference version.

The unresolved work is to identify which decisions reached the shared answer table and which still need confirmation. Until then, the records cannot support a claim that correcting the references improved the model.
