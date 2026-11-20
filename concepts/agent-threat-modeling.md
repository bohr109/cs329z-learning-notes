# Agent threat modeling

**Course source:** [Lecture 17: Why agents change the risk picture](../lectures/17-safety-and-risks.md#part-1-why-agents-change-the-risk-picture-pdf-pages-3-14) | [PDF pages 10-14](https://web.stanford.edu/class/cs329z/slides/lecture17.pdf#page=10)

## The question

Who can influence an agent, through which channels, and what harm can its access enable?

## Describe the system before choosing a defense

A **threat model** makes the system, possible failures, and proposed controls explicit. Lecture 17 applies four questions: what are we building, what can go wrong, what will we do about it, and did we analyze it adequately?

For an agent, describe the tools, credentials, external inputs, memory, execution environment, and intended task. A model's final answer is only one outcome; earlier calls may have disclosed data or changed state.

| Dimension | What to specify |
| --- | --- |
| **Actor** | A malicious user, third-party content author, compromised component, or the agent pursuing an unwanted route. |
| **Channel** | Direct requests, retrieved passages, tool results, interface observations, memory, or training data. |
| **Outcome** | Disclosure, unauthorized action, corrupted evidence, harmful output, or exhausted resources. |
| **Boundary** | Where input becomes an instruction, a proposed call becomes execution, or information leaves its permitted context. |

These dimensions describe different mechanisms. An accident needs no external attacker; misuse can originate in the user's request; [prompt injection](prompt-injection-and-trust-boundaries.md) exploits content encountered during an otherwise legitimate task.

## Use STRIDE as a checklist

The lecture adapts **STRIDE** to agents: spoofing authority, tampering with data, repudiation through missing accountability, information disclosure, denial of service, and elevation of privilege. One incident may fit several categories. The checklist helps enumerate risks; it does not assign a risk score or establish completeness.

## Match controls and evidence to the threat

**Practical extension:** For a query-running agent, compare a general SQL interface with a fixed parameterized-query tool. The latter restricts query choices, but both still need checks on resource scope, credentials, and where results may be sent. Record which component enforces each restriction and how a test would demonstrate it.

An injection test cannot establish safety against every misuse or accidental failure. State attacker access, available budgets, and checked outcomes when reporting results; see [adaptive attacks and safety evaluation](adaptive-attacks-and-safety-evaluation.md).

## Check your understanding

An issue asks an agent to copy private repository details into a public README. Who controls the input, which credentials enable the harm, and where should permission to publish be checked?
