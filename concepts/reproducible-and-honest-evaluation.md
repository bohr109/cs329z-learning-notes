# Reproducible and honest evaluation

**Course source:** [Lecture 13: What makes a score trustworthy?](../lectures/13-evaluation-fundamentals-and-benchmark-design.md#part-5-what-makes-a-score-trustworthy-pdf-pages-63-71) | [PDF pages 63-69](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=63)

## The question

What must we record and disclose so someone else can reconstruct an evaluation and audit its claims?

## A good benchmark can still produce a misleading report

Benchmark design concerns the usefulness of the tasks and grading. Score trustworthiness also depends on how the experiment is run and reported ([PDF page 64](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=64)).

| Reporting quality | What to make explicit |
| --- | --- |
| **Fair** | Follow the declared harness, tools, budgets, attempts, settings, and access rules; disclose deviations. |
| **Reproducible** | Pin the model, harness, task collection, and environment; record configuration and seeds. |
| **Transparent** | Disclose runs, aggregation, uncertainty, resources, and exclusions. |
| **Honest** | Keep testing separate from tuning, avoid cherry-picking, and release the evaluated system. |

Here, fair means comparable evaluation conditions. A benchmark may intentionally allow different harnesses; the report should state what comparison it supports. See [benchmark tasks and evaluation protocols](benchmark-tasks-and-evaluation-protocols.md).

## Pin identities, not moving labels

The lecture illustrates recording the model snapshot, reasoning effort, temperature, harness version, dataset revision, container-image digest, and seeds ([PDF page 66](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=66)). A name such as `latest` can resolve to different contents later.

**Practical extension:** Version pinning and seeds improve traceability without promising byte-identical outputs from stochastic models or external services. Record the rerun procedure and observed variation too. Statistical interpretation belongs in [evaluation uncertainty and cost](evaluation-uncertainty-and-cost.md).

## Separate three reporting failures

The [honesty slide](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=68) identifies distinct problems:

1. **Test-set tuning:** changing prompts, code, or system selection repeatedly in response to test results makes those results an optimization signal.
2. **Cherry-picked runs:** selecting favorable outcomes without disclosing the sampling and selection procedure misrepresents the reported performance.
3. **Release mismatch:** distributing a different system from the one evaluated leaves the published result unsupported for that release.

Test-set tuning does not require a model to have memorized training examples or recognized the benchmark. It can occur through an engineer's development loop. See [evaluation contamination and awareness](evaluation-contamination-and-awareness.md) for the related information-exposure risks.

## Repeated trials can be legitimate evidence

Repeating evaluations can estimate single-attempt performance and its variation. Keeping only the best of several runs and labeling it `pass@1` changes what was measured. Report the attempt count, aggregation, and any selection mechanism, including its cost.

The lecture's reporting checklist also asks for excluded tasks ([PDF page 69](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=69)). Exclusions change which cases and denominator the score covers. A report should let a reader distinguish a task failure from an environment problem and understand how each was counted.

## Check your understanding

A team records a container digest and seeds but selects its best prompt using the test set, reports its luckiest run, and releases a newer implementation. Which parts of reproducibility are documented, and which claims remain compromised?
