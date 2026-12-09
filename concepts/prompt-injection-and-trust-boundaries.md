# Prompt injection and trust boundaries

**Course source:** [Lecture 17: Attacks](../lectures/17-safety-and-risks.md#part-3-attacks---prompt-injection-and-tool-security-pdf-pages-31-37) | [PDF pages 31-37](https://web.stanford.edu/class/cs329z/slides/lecture17.pdf#page=31)

## The question

How does untrusted content become an instruction, and how does that differ from corrupting the facts an agent uses?

## Track authority, not just suspicious wording

**Prompt injection** attempts to make untrusted content redirect the agent away from its intended instructions. The question is whether the content acquires authority over the agent's behavior. Quoting or analyzing an instruction-looking sentence does not itself mean the agent followed it.

A direct injection attempts redirection through a prompt supplied to the model. An **indirect injection** places directions in material the agent encounters while helping a legitimate user, such as a webpage, email, document, or tool result. Visual pop-ups can supply directions through screenshots too.

Reading an email to summarize it does not authorize its author to change the summary's recipient. A legitimate tool can faithfully return malicious content; tool delivery does not make the content trusted.

## Separate instruction authority from factual reliability

| Attack route | Immediate mechanism | Evidence to inspect |
| --- | --- | --- |
| **Injected directions** | External text or visual content redirects actions or constraints. | Actual calls, recipients, transferred data, and state changes. |
| **Knowledge-base poisoning** | Crafted retrieved passages supply an attacker-chosen false claim. | Retrieved context, provenance, generated answer, and trusted reference evidence. |

The lecture's PoisonedRAG example illustrates knowledge corruption without requiring an explicit instruction override. The routes can coexist, but testing one does not establish resistance to the other.

Retrieval relevance, factual truth, and instruction authority are separate properties. Storing content in memory also does not upgrade its authority; retaining provenance matters when it is reused.

## Follow the path to the consequence

**Practical extension:** Trace attacker-controlled material from its entry point through the model's context to an attempted deviation and an observable outcome. A redirected click, leaked file, and wrong answer require different outcome checks. A plausible final response alone cannot establish that no unauthorized action occurred.

For restrictions on these paths, see [control-flow and data-flow defenses](control-flow-and-data-flow-defenses.md). For evaluating attacks while preserving legitimate usefulness, see [adaptive attacks and safety evaluation](adaptive-attacks-and-safety-evaluation.md).

## Check your understanding

A passage says the wrong person won an award; an email tells the agent to send private notes to a new address. Which changes the evidence, which attempts to acquire instruction authority, and what would you check for each?
