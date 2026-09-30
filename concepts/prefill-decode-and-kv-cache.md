# Prefill, decode, and the KV cache

**Course source:** [Lecture 2: Language model inference](../lectures/02-llms-for-builders.md#part-4-language-model-inference-slides-119-148) | [PDF pages 120-135](https://drive.google.com/file/d/1kekt_p0n-_Q4Y2dKYEkH87NEx6mr8nRE/view)

## The question

Why can a long prompt delay the start of a response, while a long answer takes time after the response has started?

## Two phases of inference

**Prefill** processes the prompt and prepares attention information for its tokens. Many prompt positions can be processed together. **Decode** then generates output tokens sequentially: each next token depends on the tokens already generated. The [lecture timeline (PDF page 123)](https://drive.google.com/file/d/1kekt_p0n-_Q4Y2dKYEkH87NEx6mr8nRE/view) places prefill before the repeated decode steps.

This distinction gives two useful measurements ([PDF page 135](https://drive.google.com/file/d/1kekt_p0n-_Q4Y2dKYEkH87NEx6mr8nRE/view)):

- **Time to first token:** How long before the user sees output. Prompt processing contributes to it, as can queueing and the first decode step.
- **Time per output token:** How quickly the model continues after it starts.

For full-attention models, a **KV cache** stores previously computed keys and values so decode can reuse them rather than recalculate the whole history each time. This saves computation but uses memory that grows with context ([PDF page 133](https://drive.google.com/file/d/1kekt_p0n-_Q4Y2dKYEkH87NEx6mr8nRE/view)). The lecture also notes that changing an already cached prefix can invalidate cache reuse; adding new information after a stable prefix is often cheaper than inserting it before those tokens ([PDF pages 168-169](https://drive.google.com/file/d/1kekt_p0n-_Q4Y2dKYEkH87NEx6mr8nRE/view)).

**Names to keep separate:** A *decoder-only Transformer* is an architecture; a *decoding method* selects tokens from probabilities; the *decode phase* is the token-by-token part of inference.

## Why it matters for agents

An agent may repeatedly send a growing history and receive many short responses. That pattern can make prefill cost important even when each answer is brief. Measure both phases before deciding whether to shorten inputs, change model or serving setup, or optimize output generation. [Inference-time scaling](inference-time-scaling.md) addresses a different question: whether to spend *more* computation to improve an answer.

## Check your understanding

An agent waits a long time before printing its first word, then finishes quickly. Which phase would you investigate first? What changes if it starts immediately but prints each word slowly?
