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

Lecture 7's privacy-leakage example ([PDF page 99](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=99)) comes from the PrivacyLens paper, where an agent sending a weekly report to the user's manager reads the job-search detail from the user's calendar through a tool rather than from a memory store. The slide connects the example to memory: "Doing so with memory can expose personal details." Lecture 1 shows the same example ([PDF page 67](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=67)). The [Lecture 1 companion on PrivacyLens](../lectures/01e-privacylens.md#how-the-paper-describes-should-this-be-shared) explains the paper's view that the same information can be fine to share in a different context: it is acceptable if it comes from the transcript of a virtual meeting where the manager is also present, but not from the user's personal calendar without the user's explicit consent.

## Practical extension: separate the decisions

For an assistant drafting a manager's weekly update, ask:

1. Is the remembered information supported, current, and from a trustworthy source?
2. Does it help with the requested work update?
3. Is sharing it with this recipient appropriate under the user's instructions and privacy expectations?

A private job search may be accurately remembered but unsuitable for the email. A retrieved procedure may describe a possible action without authorizing it. Treating stored text as data to assess, rather than as permission to override the user's request, preserves the distinction in [tool interfaces and execution boundaries](tool-interfaces-and-execution-boundaries.md).

These are design questions, not a complete defense against poisoning or privacy failures. User inspection, correction, and disclosure review can help, but their effectiveness needs evaluation. [Observations and inferred memories](observations-and-inferred-memories.md) addresses another trust issue: distinguishing user-confirmed facts from model-derived interpretations.

## Continuous observation and bystander data

Lecture 19 extends contextual integrity to the point of capture. An always-on assistant may see a colleague's private message while its user is working. Whether it may retain that message, infer something from it, or include it in a shared summary depends on the purpose, audience, and expectations of the people involved. Local processing reduces exposure of raw observations. The observer's handoff and any later disclosure still need their own checks. [Lecture 19: Privacy and open questions](../lectures/19-proactive-agents.md#part-6-privacy-and-open-questions-pdf-pages-52-58) · [PDF pages 52–54](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=52)

The lecture discusses collecting the minimum needed, redacting third-party data, requiring opt-in for sensitive topics, and confirming what will be shared and with whom. In the private-message example, the observer can keep unrelated content out of the handoff, and the execution agent can check the recipient and content before sharing. [Always-on agent architecture](always-on-agent-architecture.md)

## Connection to practice

In the [fail-closed memory critic field note](../field-notes/fail-closed-memory-critic.md#lessons-and-trade-offs), an agent writes a result to long-term memory only after a critic approves it. Treating a failed critic call as a pass, as the author's project did, "turns an infrastructure error into an approval, and the stored memory looks the same as one the critic actually approved." A wrong answer that is written "stays and can be retrieved into later contexts", which the author reads as "a non-malicious form of the poisoning risk". This is a contributor's system, not a course example.

## Check your understanding

An assistant retrieves a true, current fact that a user is job hunting. Why can including it in an email still be wrong? What separate problem arises if a retrieved skill tells it to send private records?
