# Judge biases and validation

**Course source:** [Lecture 15: Biases and validating judgment](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#part-4-biases-and-validating-judgment-pdf-pages-69-82) | [PDF pages 69-82](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=69)

## The question

How do we know that a model evaluator measures the intended quality rather than presentation order, verbosity, or style?

## Separate variation from systematic bias

Repeated calls can produce different verdicts: this is evaluation variability. A systematic preference for an irrelevant property is bias. Averaging more calls can stabilize an estimate of a biased judge's preferences without correcting that bias.

| Influence | Diagnostic question |
| --- | --- |
| Position | Does changing the order of unchanged answers change which answer wins? |
| Length | Is useful added information rewarded, or merely more words? |
| Self-preference | Does the judge favor its own outputs or style beyond the rubric's requirements? |

A longer answer or the judge's own output can genuinely be better. A difference alone does not establish bias; inspect whether the task criterion justifies it.

## Balance positions and inspect conflicting verdicts

The position-bias study discussed in the lecture evaluates the same responses in different orders. Track response identity across the swap: selecting "Assistant 1" twice can mean selecting different content.

Its calibration framework combines evaluation evidence before rating, aggregation across presentation orders, and human assistance for difficult cases identified through disagreement. Order consistency is useful but does not establish correctness. A judge can consistently misunderstand the rubric, and an explanation can rationalize a mistaken verdict.

The [lecture note](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#position-bias-swap-the-answers-without-changing-their-content) identifies the repeated DevAI prose on slides 72-74 and follows the relevant figure and cited paper instead.

## Control a known influence without changing the answers

Length-controlled AlpacaEval fits a regression predicting preferences from factors including the system, instruction, and response-length difference. It then predicts with the length difference set to zero to estimate equal-length preferences.

This adjusts the reported estimate under a fitted model. It does not require truncating or rewriting responses. Reduced sensitivity to verbosity is not proof that all biases are gone, nor a rule that shorter responses are always preferable. The [lecture's length-control section](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#length-controlled-alpacaeval-adjust-the-preference-estimate) keeps the reported system-ranking correlation distinct from per-answer accuracy.

## Learn criteria and weights from human feedback

AutoMetrics combines generated judge criteria with candidates retrieved from a bank of existing metrics, then fits their combination to human labels. Its purpose is to approximate the available human signal for a task, rather than assume that one generic rubric already captures it.

The lecture reports gains with small human-labeled sets; the [source-qualified walkthrough](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#autometrics-learn-an-evaluator-from-a-small-human-labeled-set) explains that the reported 33.4% correlation improvement is an "up to" result. A learned combination remains limited by label coverage, human disagreement, and generalization to new cases.

## Practical extension: reserve evidence for validation

The following is an engineering synthesis, not a separate experiment reported by the lecture:

1. Define the rubric, evidence inputs, and reference raters appropriate for the task.
2. Record disagreements among people instead of assuming one label is unanimous truth.
3. Use development labels to revise prompts, select metrics, or fit weights.
4. Assess the resulting evaluator on held-out labels; fitting and validation on the same examples overstates the evidence for generalization.
5. Inspect false positives, false negatives, order effects, and important task slices, not only an aggregate correlation.
6. Set an escalation policy for uncertain or unavailable judgments and recheck the evaluator when its model, rubric, or task distribution changes.

See [reproducible and honest evaluation](reproducible-and-honest-evaluation.md) for separating optimization from evaluation. [Grader design](grader-design-and-evidence.md) explains why a missing verdict should not silently become approval.

## Check your understanding

A judge always picks the first answer. What does repeating that same order measure, and what does swapping the responses reveal? Why does agreement on the labels used to fit metric weights provide weaker evidence than agreement on held-out cases?
