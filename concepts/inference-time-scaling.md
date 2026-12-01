# Inference-time scaling

**Course source:** [Lecture 2: Language model inference](../lectures/02-llms-for-builders.md#part-4-language-model-inference-slides-119-148) | [PDF pages 138-148](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=138)

## The question

When is it worth spending more computation on a single answer?

## Ways to spend the budget

**Inference-time scaling** uses extra computation while answering a request, without updating model weights. The lecture presents three related choices:

- **More intermediate reasoning:** A reasoning model can spend more tokens working through a problem before answering. The [jacket example (PDF page 140)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=140) shows how checking the base of each percentage avoids a plausible mistake. More reasoning time is an opportunity to catch errors, not a guarantee.
- **More candidate answers plus a verifier:** Generate several attempts, then test them. This only helps if a good candidate appears *and* the verifier can identify it. Unit tests can be useful for code; a weak test can still accept a wrong solution ([PDF pages 145-146](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=145)).
- **Self-consistency:** Without an external verifier, sample several reasoning paths and aggregate their final answers. Agreement is a signal, but the paths can share the same error ([PDF pages 147-148](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=147)).

This differs from **speculative decoding** ([PDF pages 136-137](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=136)), which aims to produce the target model's output faster by drafting and checking tokens. One family of techniques spends more work to improve an answer; the other tries to reduce the time needed to produce one.

For benchmark evaluations, [Lecture 13](../lectures/13-evaluation-fundamentals-and-benchmark-design.md#evaluation-protocol-how-the-system-is-allowed-to-attempt-the-task) says the evaluation protocol must specify how many attempts each task gets, whether a limit on turns, time, or compute ends each run, which model settings such as reasoning effort apply, and how attempts are aggregated ([PDF page 37](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=37)). Because these settings can change what a system achieves even with the same model, the lecture asks evaluators to match the benchmark's budgets, model settings, and attempts per task, or to explain how and why they deviate ([PDF page 65](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=65)). In its [transparency example](../lectures/13-evaluation-fundamentals-and-benchmark-design.md#transparent-show-uncertainty-and-resource-use), one model's 70% beats another's 67% at face value, but the three-point gap falls within the error bars and the higher-scoring model costs about three times as much per task ([PDF page 67](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=67)); see [evaluation uncertainty and cost](evaluation-uncertainty-and-cost.md).

## Preparation before the request

Lecture 7 adds [sleep-time compute](../lectures/07-agent-memory-architectures.md#sleep-time-compute-prepare-context-before-a-question-arrives): process available context before a later question arrives, then reuse that prepared context when answering ([PDF pages 58-60](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=58)). This changes when computation happens without requiring a weight update.

The slide's plots measure average test-time tokens per question, not all earlier preparation work. **Practical extension:** A total-cost comparison should include preparation, storage and maintenance, retrieval, and per-query answering across the questions that reuse the context. Upfront work may be worthwhile when reused, but a faster answer alone does not establish lower total cost. Changing source information can also require preparation again; see [memory updates and forgetting](memory-updates-and-forgetting.md).

## Why it matters for agents

An agent may call a model repeatedly. Extra reasoning or multiple attempts at every step can multiply latency and cost, while spending more at a consequential decision may be worthwhile. The choice should follow the task's error cost and the quality of the available verifier, then be tested with representative cases. See [structured output and validation](structured-output-and-validation.md) for the separate problem of checking an action proposal before execution.

## More agents and correlated answers

[Lecture 8](../lectures/08-multi-agent-systems.md#when-should-we-use-one-agent-or-several) adds team-level costs: communication, repeated context, and integration can offset parallel work ([PDF pages 11-15](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=11)). Its [conformity examples](../lectures/08-multi-agent-systems.md#reading-slide-78-three-illustrations-of-limited-diversity) show why distinct agents or model names do not guarantee meaningfully different proposals.

**Practical extension:** Repeated sampling and multi-agent collaboration are different designs, but both need a reason why extra computation should improve the result. Several matching answers can share one unsupported assumption. Compare the full system against a single-agent baseline, inspect the evidence behind agreement, and include communication and verification costs. See [multi-agent orchestration](multi-agent-orchestration.md) and [multi-agent coordination failures](multi-agent-coordination-failures.md).

## Connection to practice

Two field notes apply this page's point about verifier quality to coding agents:

- The [verification-gates field note](../field-notes/agent-pipeline-verification-gates.md#layer-3-authority--who-is-allowed-to-say-done) maps two pipeline rules onto this page: "a second attempt helps only when the verifier can tell good from bad". A mutation check breaks the implementation on purpose to see whether "the test can distinguish broken code from working code", and in an adversarial round a second agent is asked "to overturn each conclusion with independent evidence, not to restate it." The adversarial round costs a full extra dispatch, and the author asks whether a cheaper check could catch most of what the round overturns, "or is independent re-derivation the point?"
- The [planted-defects field note](../field-notes/code-review-rules-planted-defects.md#course-connections) compares versions of the rules for a reviewer agent that checks changes made by the author's coding agents, using a small Python repository with a change to review and seven planted issues whose answers were known in advance. The author reads planted defects with known answers as "a small version of that test for a reviewer", meaning the test with representative cases that this page calls for, and says such defects "make a miss countable." Every version caught the bugs that the change introduced, so the test could not show whether the new rules catch more of them. With one repository, one model, and one to four runs of each configuration, the author says the test shows the revised rules "can work here, not how large the effect is." The repository and raw reviewer outputs are not published, and the results were not independently verified.

These are contributor systems, not course examples.

The [model-grader field note](../field-notes/model-grader-verification.md#1-getting-the-same-result-every-time-doesnt-make-it-right) illustrates the same issue with a rubric. Three fictional grading runs all withhold a mark for a percentage that the answer explicitly gives. Comparing the verdict with the answer reveals the shared error.

## Check your understanding

Suppose an agent can make five attempts at a tool plan. What must be true of its verifier for those attempts to be more useful than one attempt?
