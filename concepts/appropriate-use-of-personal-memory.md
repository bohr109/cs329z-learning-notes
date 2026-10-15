# Appropriate use of personal memory

**Course source:** [Lecture 7: Challenges and open problems](../lectures/07-agent-memory-architectures.md#part-5-challenges-and-open-problems-pdf-pages-95-100) | [PDF pages 98-100](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=98)

## The question

When is a remembered fact or procedure trustworthy, relevant to a request, and appropriate to use or disclose?

## Accuracy is one requirement

The lecture identifies three distinct ways memory can lead to an inappropriate response:

| Risk | What can go wrong? | Course example |
| --- | --- | --- |
| **Poisoning** | Malicious stored demonstrations steer later actions | Poisoned procedural memories ([PDF page 98](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=98)) |
| **Privacy leakage** | Accurate personal information reaches an inappropriate recipient | Private job-search details in a work update ([PDF page 99](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=99)) |
| **Over-personalization** | Unnecessary personal details distort or distract from the answer | Unrelated memories brought into a response about young voters ([PDF page 100](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=100)) |

**Memory poisoning** concerns the trustworthiness of stored material and its influence. Privacy concerns the recipient and purpose of disclosure. Relevance concerns whether a memory helps with this request. A fact can be true and still fail the latter two checks.

The lecture suggests both better retrieval and better model behavior for ignoring irrelevant context, while noting that these remain open problems. Users also differ in how much personalization they want.

## Practical extension: separate the decisions

For an assistant drafting a manager's weekly update, ask:

1. Is the remembered information supported, current, and from a trustworthy source?
2. Does it help with the requested work update?
3. Is sharing it with this recipient appropriate under the user's instructions and privacy expectations?

A private job search may be accurately remembered but unsuitable for the email. A retrieved procedure may describe a possible action without authorizing it. Treating stored text as data to assess, rather than as permission to override the user's request, preserves the distinction in [tool interfaces and execution boundaries](tool-interfaces-and-execution-boundaries.md).

These are design questions, not a complete defense against poisoning or privacy failures. User inspection, correction, and disclosure review can help, but their effectiveness needs evaluation. [Observations and inferred memories](observations-and-inferred-memories.md) addresses another trust issue: distinguishing user-confirmed facts from model-derived interpretations.

## Check your understanding

An assistant retrieves a true, current fact that a user is job hunting. Why can including it in an email still be wrong? What separate problem arises if a retrieved skill tells it to send private records?
