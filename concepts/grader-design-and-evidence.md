# Grader design and evidence

**Course source:** [Lecture 15: Motivation](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#part-1-motivation-pdf-pages-3-11) and [grader types](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#part-2-grader-types-pdf-pages-12-23) | [PDF pages 3-23](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=3)

## The question

What should verify each requirement, and what can a passing verdict miss?

## Separate criteria, evidence, and the grader

A **criterion** defines the property being assessed. **Evidence** is what the evaluator can inspect. The **grader** applies the criterion to that evidence and returns a verdict or score. These choices are related but distinct.

| Choice | Examples | What to ask |
| --- | --- | --- |
| Criterion | Correct answer, completed action, clear explanation, respected constraint. | What does success mean for this requirement? |
| Evidence | Final response, saved artifact, database state, action trajectory. | Could this evidence establish the required property? |
| Grader | Executable code, a person, a language model. | Can this mechanism assess the property reliably enough? |

Any grader type can assess final-state or trajectory evidence. A script can inspect a trace, and a model can inspect a saved artifact. A tool-call record establishes that a call occurred, not that the intended state change happened. [Evaluating tool use](evaluating-tool-use.md) organizes evidence into call, trace, outcome, and repeatability levels.

## Choose a mechanism for the requirement

- **Code graders** apply explicit, repeatable checks cheaply at scale. They may prescribe an unnecessarily specific implementation or omit a requirement. Determinism does not guarantee validity.
- **Human graders** bring expertise and nuanced judgment. Rater population, instructions, disagreement, cost, and reproducibility affect the result.
- **Model graders** apply natural-language criteria at scale. They require appropriate evidence and validation for variation and systematic bias. See [model-based judging](model-based-judging.md).

Multiple valid answers, process requirements, subjective quality, and partial credit motivate going beyond one exact-match or binary test. They do not imply that code can never inspect a process or award partial credit.

[Execution-based evaluation of code](execution-based-evaluation-of-code.md) explains what evidence HumanEval, SWE-bench, and ProgramBench obtain by running submitted code, and what a passing verdict can leave unknown.

## Distinguish the grader's two error directions

Here, positive means the grader accepts the attempt:

| Actual outcome | Accepted | Rejected |
| --- | --- | --- |
| Correct | True positive. | False negative: a valid solution was rejected. |
| Incorrect | False positive: an invalid solution was accepted. | True negative. |

The lecture illustrates an unrecognized valid alternative and a patch that fixes one bug while failing omitted regression checks. Tightening acceptance can reduce some false positives while increasing false negatives. Evaluate the criterion and evidence, not just the strictness of the grader. A reference verdict also needs a defensible basis; it is not automatically ground truth because a different evaluator supplied it.

## Combine checks with explicit responsibilities

The lecture describes requiring all checks to pass, combining weighted scores, and human spot-checking of model judgments. These are different operations: human calibration evaluates the grader, while a weighted total aggregates task scores.

**Practical extension:** For a generated report, code could check required fields and recompute totals; a model could assess clarity; a person could review uncertain interpretations. Decide which requirements are mandatory before choosing an aggregation. Excellent prose should not compensate for an incorrect total when correctness is required.

Keep unavailable or invalid grading output distinct from approval. The [fail-closed critic case](../field-notes/fail-closed-memory-critic.md) separates incorrect parsed verdicts from approvals produced by an error default; changing that default did not fix the critic's judgments.

## Check your understanding

A grader accepts a patch that fixes the reported bug but breaks another feature. Which error occurred? If a second grader checks only the patch explanation, what requirement might both still miss?
