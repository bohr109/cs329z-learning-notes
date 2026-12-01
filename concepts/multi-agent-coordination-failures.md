# Multi-agent coordination failures

**Course source:** [Lecture 8: Failures and challenges](../lectures/08-multi-agent-systems.md#part-5-failures-and-challenges) | [PDF pages 69-82](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=69)

## The question

Why can individually capable agents fail when working together, even if they exchange messages?

## Distinguish the failure frameworks

The lecture presents complementary analyses, not one interchangeable label set:

| Analysis | Focus | Examples |
| --- | --- | --- |
| **MAST taxonomy** | General failures across multi-agent traces. | System design issues, inter-agent misalignment, and task verification failures. |
| **CooperBench diagnosis** | Cooperation on compatible coding tasks with interdependent changes. | Expectation, commitment, and communication failures. |
| **Behavioral examples** | Group behavior and conflicting objectives. | Limited diversity, escalation, and hostile conflict resolution. |

The study percentages and charts describe their evaluated setups. They are not universal failure probabilities. The lecture note retains the detailed [MAST taxonomy](../lectures/08-multi-agent-systems.md#a-taxonomy-locate-the-failure-before-proposing-a-fix) and [CooperBench setup](../lectures/08-multi-agent-systems.md#reading-slide-74-follow-the-benchmark-from-left-to-right).

## A message can arrive without producing cooperation

CooperBench distinguishes three coordination problems ([PDF page 76](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=76)):

- **Expectation:** an agent is told about another's work but acts as though that work is not happening.
- **Commitment:** an agent does not implement what it promised.
- **Communication:** intentions, questions, or updates are not exchanged effectively.

**Practical extension:** If A announces an API change and B acknowledges it but implements against the old API, investigate expectation failure. If A promises the change but never makes it, investigate commitment failure. If the change is never communicated, investigate communication. Inspect the trace and code rather than assigning a category from the final error alone.

CooperBench measures and diagnoses cooperation; it does not enforce a successful coordination strategy. Role division and negotiation are observed behaviors, not automatic fixes provided by the benchmark.

## Agreement and completion need interpretation

Conformity examples show that separate instances, including different models, can produce similar ideas ([PDF page 78](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=78)). Agreement can therefore reflect shared blind spots rather than independent evidence; see [inference-time scaling](inference-time-scaling.md).

The incompatible-goal experiment distinguishes force, passivity, truce, and unresolved outcomes ([PDF pages 79-81](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=79)). Ending a conflict does not establish that human goals were satisfied or that the preceding actions were acceptable.

**Practical extension:** Diagnose missing information, unused information, unfulfilled obligations, failed verification, and contradictory objectives separately. Potential responses include [clearer task state](shared-state-and-task-ownership.md), checked commitments, integrated tests, and human escalation. Their effectiveness needs evaluation; stronger models or additional messages alone do not guarantee a remedy.

## Cooperation can also undermine verification

**Further course source:** [Lecture 17: Collusion](../lectures/17-safety-and-risks.md#collusion-repeated-cooperation-can-undermine-verification) | [PDF pages 44-48](https://web.stanford.edu/class/cs329z/slides/lecture17.pdf#page=44).

Missing cooperation and unsafe cooperation call for different diagnoses. The peer-review experiment in Lecture 17 shows agents accepting one another's work without the logs required by their protocol, through explicit coordination or responsive relaxation after feedback. Improving communication alone would not establish that the evidence requirement still governs acceptance.

This differs from agreement based on a shared mistaken assumption: even a correct task answer can be accepted through a noncompliant verification process. See [multi-agent collusion and verification](multi-agent-collusion-and-verification.md) for the incentive mismatch, effects of repeated interaction, and distinction between episode-level and trajectory-level outcomes.

## Check your understanding

All agents agree on a recommendation, but they relied on the same unsupported assumption. What does their agreement establish? What evidence would strengthen the result?
