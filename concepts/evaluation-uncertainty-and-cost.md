# Evaluation uncertainty and cost

**Course source:** [Lecture 13: Transparent reporting](../lectures/13-evaluation-fundamentals-and-benchmark-design.md#transparent-show-uncertainty-and-resource-use) | [PDF pages 67-69](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=67)

## The question

Does a higher score establish a better system once repeated-run variation, uncertainty, and resource use are considered?

## Read more than the first score column

The lecture's leaderboard example reports the following figures ([PDF page 67](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=67)):

| System as labeled in the slide | pass@1 | Reported CI | Cost per task | Output tokens | Steps |
| --- | ---: | ---: | ---: | ---: | ---: |
| `claude-fable-5 [max]` | 70% | +/-4% | $21.63 | 119k | 88 |
| `gpt-5.5 [xhigh]` | 67% | +/-6% | $7.23 | 46k | 82 |

These are the lecture's July 2026 DeepSWE example figures, using four runs per task and a mini-SWE-agent harness, not a current leaderboard report. The first system has a three-percentage-point higher estimate and costs approximately three times as much per task.

That information does not prescribe which system to choose. It shows why a score alone omits evidence needed for a performance and resource decision.

## Distinguish the estimate from its uncertainty

A point estimate summarizes the measured performance. A confidence interval describes statistical uncertainty under the method used to construct it. The slide labels its intervals as CI but does not specify the confidence level or calculation here; do not infer those details from the displayed widths.

**Practical extension:** Overlap between two intervals alone is not a formal test of their performance difference. Nor does it establish that the systems are equivalent. Assessing a difference requires the underlying evaluation design and an appropriate comparison. This page does not introduce an interval estimator or significance-testing procedure beyond the lecture's coverage.

## State what repeated runs estimate

Repeated trials can estimate single-attempt success and its variation. Reporting success whenever any of several attempts succeeds answers a different question from aggregating the outcomes of individual attempts. Selecting only a lucky result and calling it `pass@1` hides that distinction.

Report task counts, runs per task, aggregation, and exclusions alongside uncertainty. An interval does not repair a biased task selection or an undisclosed change in protocol. See [reproducible and honest evaluation](reproducible-and-honest-evaluation.md) and [evaluating long-running agents](evaluating-long-running-agents.md).

## Treat resources as part of the result

The lecture reports cost, tokens, and steps alongside success. These describe different aspects of resource use; fewer steps alone does not establish lower cost, and lower cost alone does not establish better task performance.

**Practical extension:** Compare systems against the constraints of the intended use, rather than turning every result into a universal ranking. Extra attempts and verification can improve outcomes while consuming more resources. Record the whole procedure's cost, including selection, and check whether the [evaluation protocols](benchmark-tasks-and-evaluation-protocols.md) support the claim. See [inference-time scaling](inference-time-scaling.md).

## Check your understanding

One system reports 70% success at three times the cost of a system reporting 67%, with overlapping intervals. What can you conclude from those figures, what remains unresolved, and what additional setup and run information would you request?
