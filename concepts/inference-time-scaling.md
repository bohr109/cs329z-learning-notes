# Inference-time scaling

**Course source:** [Lecture 2: Language model inference](../lectures/02-llms-for-builders.md#part-4-language-model-inference-slides-119-148) | [PDF pages 138-148](https://drive.google.com/file/d/1kekt_p0n-_Q4Y2dKYEkH87NEx6mr8nRE/view)

## The question

When is it worth spending more computation on a single answer?

## Ways to spend the budget

**Inference-time scaling** uses extra computation while answering a request, without updating model weights. The lecture presents three related choices:

- **More intermediate reasoning:** A reasoning model can spend more tokens working through a problem before answering. The [jacket example (PDF page 140)](https://drive.google.com/file/d/1kekt_p0n-_Q4Y2dKYEkH87NEx6mr8nRE/view) shows how checking the base of each percentage avoids a plausible mistake. More reasoning time is an opportunity to catch errors, not a guarantee.
- **More candidate answers plus a verifier:** Generate several attempts, then test them. This only helps if a good candidate appears *and* the verifier can identify it. Unit tests can be useful for code; a weak test can still accept a wrong solution ([PDF pages 145-146](https://drive.google.com/file/d/1kekt_p0n-_Q4Y2dKYEkH87NEx6mr8nRE/view)).
- **Self-consistency:** Without an external verifier, sample several reasoning paths and aggregate their final answers. Agreement is a signal, but the paths can share the same error ([PDF pages 147-148](https://drive.google.com/file/d/1kekt_p0n-_Q4Y2dKYEkH87NEx6mr8nRE/view)).

This differs from **speculative decoding** ([PDF pages 136-137](https://drive.google.com/file/d/1kekt_p0n-_Q4Y2dKYEkH87NEx6mr8nRE/view)), which aims to produce the target model's output faster by drafting and checking tokens. One family of techniques spends more work to improve an answer; the other tries to reduce the time needed to produce one.

## Why it matters for agents

An agent may call a model repeatedly. Extra reasoning or multiple attempts at every step can multiply latency and cost, while spending more at a consequential decision may be worthwhile. The choice should follow the task's error cost and the quality of the available verifier, then be tested with representative cases. See [structured output and validation](structured-output-and-validation.md) for the separate problem of checking an action proposal before execution.

## Check your understanding

Suppose an agent can make five attempts at a tool plan. What must be true of its verifier for those attempts to be more useful than one attempt?
