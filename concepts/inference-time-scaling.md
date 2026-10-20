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

## Preparation before the request

Lecture 7 adds [sleep-time compute](../lectures/07-agent-memory-architectures.md#sleep-time-compute-prepare-context-before-a-question-arrives): process available context before a later question arrives, then reuse that prepared context when answering ([PDF pages 58-60](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=58)). This changes when computation happens without requiring a weight update.

The slide's plots measure average test-time tokens per question, not all earlier preparation work. **Practical extension:** A total-cost comparison should include preparation, storage and maintenance, retrieval, and per-query answering across the questions that reuse the context. Upfront work may be worthwhile when reused, but a faster answer alone does not establish lower total cost. Changing source information can also require preparation again; see [memory updates and forgetting](memory-updates-and-forgetting.md).

## Why it matters for agents

An agent may call a model repeatedly. Extra reasoning or multiple attempts at every step can multiply latency and cost, while spending more at a consequential decision may be worthwhile. The choice should follow the task's error cost and the quality of the available verifier, then be tested with representative cases. See [structured output and validation](structured-output-and-validation.md) for the separate problem of checking an action proposal before execution.

## More agents and correlated answers

[Lecture 8](../lectures/08-multi-agent-systems.md#when-should-we-use-one-agent-or-several) adds team-level costs: communication, repeated context, and integration can offset parallel work ([PDF pages 11-15](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=11)). Its [conformity examples](../lectures/08-multi-agent-systems.md#reading-slide-78-three-illustrations-of-limited-diversity) show why distinct agents or model names do not guarantee meaningfully different proposals.

**Practical extension:** Repeated sampling and multi-agent collaboration are different designs, but both need a reason why extra computation should improve the result. Several matching answers can share one unsupported assumption. Compare the full system against a single-agent baseline, inspect the evidence behind agreement, and include communication and verification costs. See [multi-agent orchestration](multi-agent-orchestration.md) and [multi-agent coordination failures](multi-agent-coordination-failures.md).

## Check your understanding

Suppose an agent can make five attempts at a tool plan. What must be true of its verifier for those attempts to be more useful than one attempt?
