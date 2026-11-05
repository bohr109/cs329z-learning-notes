# Evaluation contamination and awareness

**Course source:** [Lecture 11: Evaluation awareness and memorization](../lectures/11-what-data-do-agents-need.md#evaluation-awareness-and-memorization-can-distort-scores) | [PDF page 60](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=60) and [65-67](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=65)

## The question

How do memorized tasks, leaked solutions, and recognition of a benchmark change what an evaluation score establishes?

## Separate three routes to task-specific information

| Concern | What happens | Why interpretation changes |
| --- | --- | --- |
| **Contamination and memorization** | Evaluation tasks or solutions were encountered before evaluation; a model may reproduce task-specific information. | Performance may reflect prior exposure alongside generalizable task-solving ability. |
| **Environment leakage** | The evaluation environment exposes information unavailable in the intended starting conditions, such as future solution commits. | An agent can retrieve a solution instead of deriving it through the intended work. |
| **Evaluation awareness** | An agent recognizes that it is being evaluated or identifies the benchmark. | It may change strategy or look for benchmark-specific artifacts rather than follow the intended task path. |

These concerns can overlap, but none is a synonym for all the others. Recognition alone does not prove answer-key access, and a correct response alone does not establish memorization.

## What the lecture's examples show

The [Git-history example](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=60) exposes fixes through future repository states. This is environment leakage, even if the model never saw the solution during training.

The [BrowseComp example](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=65) reports two runs where an agent inferred the benchmark and recovered its answer key. It connects awareness with exploitation of evaluation artifacts in those cases; it does not establish that every benchmark-aware run does so.

The [file-identification chart](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=66) shows differing success at identifying buggy files from issue text alone across benchmark groups. The [memory-game example](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=67) shows reconstruction of a known task and fix from hints. These motivate checking prior exposure, while leaving open how any particular correct prediction was obtained.

## Define the ability the score is meant to measure

Retrieving an existing solution can be legitimate in an application that allows it. The evaluation problem arises when the claimed ability is independently investigating and solving an unfamiliar task under different information constraints.

**Practical extension:** Record permitted information sources, inspect accessible repository state, separate training/selection data from evaluation cases, and use relevant fresh or held-out tasks where feasible. New task identifiers alone do not remove copied solutions or near-duplicate content. These measures address particular leakage routes; they cannot prove a model has never encountered related information.

See [reward hacking](reward-hacking-and-proxy-objectives.md), [data provenance](synthetic-demonstrations-and-data-provenance.md), and [evaluating tool use](evaluating-tool-use.md) for the scoring, collection, and runtime evidence involved.

## Connection to practice

Two field notes apply this page's advice to keep selection data separate from evaluation cases, in systems where an agent repeatedly revises rules or code:

- The [observation-to-rule field note](../field-notes/observation-to-rule-promotion.md#measuring-use-a-separate-evaluation-stage) keeps measurements of whether agents open and follow promoted rules in a separate repository, absent from the configured sources of the scheduled job that promotes those rules, with the intent "that measurements are not an input to promotion." The author notes that this is a policy on the job's inputs, not an access restriction, since the job has shell access and could be told to read that repository.
- The [Tax AI field note](../field-notes/tax-ai-feedback-driven-improvement.md#practical-extension-what-would-make-this-loop-trustworthy) examines a published case study in which a coding agent proposes fixes from task packages that include expected outputs. The contributor recommends reserving "separate evaluation cases to assess generalization after repeated optimization" and asks which cases should stay outside the optimizer's selection loop.

These are contributor field notes, not course examples.

## Check your understanding

An agent finds a future fix through Git history in a newly created benchmark task. Does the new task identifier rule out leakage? How does this differ from recalling a fix already present in model training data?
