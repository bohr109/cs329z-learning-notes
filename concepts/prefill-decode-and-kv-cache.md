# Prefill, decode, and the KV cache

**Course source:** [Lecture 2: Language model inference](../lectures/02-llms-for-builders.md#part-4-language-model-inference-slides-119-148) | [PDF pages 120-135](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=120)

## The question

Why can a long prompt delay the start of a response, while a long answer takes time after the response has started?

## Two phases of inference

**Prefill** processes the prompt and prepares attention information for its tokens. Many prompt positions can be processed together. **Decode** then generates output tokens sequentially: each next token depends on the tokens already generated. The [lecture timeline (PDF page 123)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=123) places prefill before the repeated decode steps.

This distinction gives two useful measurements ([PDF page 135](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=135)):

- **Time to first token:** How long before the user sees output. Prompt processing contributes to it, as can queueing and the first decode step.
- **Time per output token:** How quickly the model continues after it starts.

For full-attention models, a **KV cache** stores previously computed keys and values so decode can reuse them rather than recalculate the whole history each time. This saves computation but uses memory that grows with context ([PDF page 133](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=133)). The lecture also notes that changing an already cached prefix can invalidate cache reuse; adding new information after a stable prefix is often cheaper than inserting it before those tokens ([PDF pages 168-169](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=168)).

**Names to keep separate:** A *decoder-only Transformer* is an architecture; a *decoding method* selects tokens from probabilities; the *decode phase* is the token-by-token part of inference.

## Why it matters for agents

An agent may repeatedly send a growing history and receive many short responses. That pattern can make prefill cost important even when each answer is brief. Measure both phases before deciding whether to shorten inputs, change model or serving setup, or optimize output generation. [Inference-time scaling](inference-time-scaling.md) addresses a different question: whether to spend *more* computation to improve an answer.

## Connection to practice

Two field notes describe input that was sent with every call:

- The [CLI configuration field note](../field-notes/cli-calls-inherit-user-config.md#course-connections) describes a web app whose Claude Code CLI calls carried the author's personal configuration as well as the app's prompt. In a one-day, 10-run A/B on the development machine, skipping that configuration with `--safe-mode` cut input tokens per call by about 74,000, or 66% to 84% depending on the prompt type; the note reports these figures from a summary that was not independently verified. The author did not measure latency and reads the cut as "an input-side saving; nothing about the model's generation changed."
- The [two-stage routing field note](../field-notes/two-stage-intent-routing-and-dynamic-tool-gating.md#1-prefill-latency-penalty-the-kv-cache-tax) describes a first release that sent six tool schemas with every message, which made up over 98% of the input context for short mobile prompts. On cloud API endpoints, the author reports that prefilling them raised median time to first token from 340 ms to 2,180 ms, and the router now sends no tool schemas with conversational messages. The note's evidence basis says its cohorts and configurations differ and "the comparisons are not a matched A/B trial."

These are contributor systems, not course examples.

## Check your understanding

An agent waits a long time before printing its first word, then finishes quickly. Which phase would you investigate first? What changes if it starts immediately but prints each word slowly?
