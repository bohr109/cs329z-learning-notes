# The advice was grounded. The commitment was not.

**Contributor:** [@guoyutw](https://github.com/guoyutw)

**Source type:** Personal experience / open-source implementation study.

**Evidence basis:** Reported reproduction on GBrain v0.60.737.0, synthetic examples, verifier source inspection, and an upstream project bot's acknowledgment in [GBrain #5425](https://github.com/garrytan/gbrain/issues/5425#issuecomment-6971074850). AI-assisted drafting.

**Course connections:** [Lecture 7: Reflective memory consolidation](../lectures/07-agent-memory-architectures.md#pattern-3-reflective-memory-consolidation-pdf-pages-50-56); [Observations and inferred memories](../concepts/observations-and-inferred-memories.md); [Memory updates and forgetting](../concepts/memory-updates-and-forgetting.md).

## Case and context

I use a long-term memory system to maintain continuity across conversations and AI agents.

As the amount of conversation history grew, I encountered a problem that was not simply about remembering incorrect information. The system could remember something that had actually been discussed, but incorrectly attribute the decision to me. An assistant's recommendation could become my commitment, even when I had never accepted it.

## Approach and evidence

Consider this simplified synthetic transcript, adapted from my public follow-up:

- **User:** What would you suggest for organizing my week?
- **Assistant:** You could review open tasks every Friday and archive irrelevant items.
- **User:** Thanks, that's helpful.

An incorrect synthesized memory would be:

> In future weeks I will review my open tasks every Friday.

The recommendation is grounded in the transcript. The commitment is not. This example illustrates the failure class rather than reproducing a captured production transcript.

I reported this remaining failure class in [GBrain #5425](https://github.com/garrytan/gbrain/issues/5425#issuecomment-6971074850), originally opened by [@clatyceo](https://github.com/clatyceo). My report describes a reproduction on v0.60.737.0 with `dream.synthesize.attribution_rules=true`, and inspection of the verifier.

The decision-attribution check required an explicitly resolved speaker before checking numeric or date evidence. A generated first-person commitment without an explicit speaker label could bypass that check; the quote-mismatch check did not cover unquoted prose. General grounding could still recognize the recommendation's content without establishing who accepted it.

An [upstream project bot acknowledged this mechanism](https://github.com/garrytan/gbrain/issues/5425#issuecomment-7074826482) and stated that a regression test and a fix were planned. This is an acknowledgment, not evidence that the fix has shipped.

## Lessons and trade-offs

My preferred solution is not to discard every unconfirmed memory or require human approval for every memory write. As the memory store grows, reviewing everything becomes impractical.

Instead, I would distinguish three stages:

| Stage | Design preference |
| --- | --- |
| Memory write | Preserve useful information with its source and acceptance status. |
| Memory read | Allow agents to proactively surface relevant past recommendations. |
| Agent action | Do not treat recalled recommendations as authorization. Reuse prior approvals only within their still-valid scope and applicable authorization rules. |

An assistant recommendation can remain useful without becoming a user decision. For this example, a reasonable record would be: “The assistant suggested reviewing open tasks every Friday; the user has not committed to doing so.”

The goal is to reduce the user's cognitive burden, not replace it with a growing memory-review queue.

## Course connections

[Lecture 7](../lectures/07-agent-memory-architectures.md#pattern-3-reflective-memory-consolidation-pdf-pages-50-56) and [Observations and inferred memories](../concepts/observations-and-inferred-memories.md) describe how reflective abstraction can introduce unsupported conclusions. This case extends that concern: the content of a recommendation may be supported by the source, while the identity of the person committing to it is not.

It complements [Approving a memory correction did not verify the claim](inferred-attribution-in-durable-memory.md). That case concerns an incorrectly inferred actor and distinguishes authorization to revise from verification of a claim; this case concerns incorrectly inferred ownership of a commitment during consolidation.

[Memory updates and forgetting](../concepts/memory-updates-and-forgetting.md) also helps distinguish historical statements from currently valid decisions. These are my applications of the wiki's course notes, not claims about a tested solution from the lecture.

## Limits and open questions

The generation-level failure is model-dependent. A deterministic verifier regression test would make the specific failure easier to reproduce. My public follow-up proposes cases covering assistant-only suggestions, explicit acceptance, direct user commitments, assistant first-person statements, and neutral attribution; these are proposed tests, not a completed benchmark.

The memory and authorization principles above are design preferences, not experimentally validated solutions.

As of November 30, 2026, the upstream issue remains open. I have not independently verified a completed fix or measured its long-term effectiveness.

How can memory systems preserve useful suggestions, corrections, and authorization boundaries without making human review prohibitively expensive?
