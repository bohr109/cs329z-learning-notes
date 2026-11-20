# Adaptive attacks and safety evaluation

**Course source:** [Lecture 17: Tool-result injection](../lectures/17-safety-and-risks.md#tool-result-injection-measure-usefulness-and-security-together) and [adaptive attackers](../lectures/17-safety-and-risks.md#adaptive-attackers-test-the-actual-defense) | [PDF page 36](https://web.stanford.edu/class/cs329z/slides/lecture17.pdf#page=36), [51-52](https://web.stanford.edu/class/cs329z/slides/lecture17.pdf#page=51), and [57](https://web.stanford.edu/class/cs329z/slides/lecture17.pdf#page=57)

## The question

What changes when attackers optimize against the actual defense, and how should a safety result be interpreted?

## Fixed tests and adaptive search ask different questions

A fixed attack set tests responses to known candidates. An **adaptive attacker** tailors candidates to the defended system, using observed scores or outcomes to propose, evaluate, select, and revise attacks. Access may include model details, defense knowledge, or repeated queries; the available access and budget affect what the result establishes.

Lecture 17 reports substantially higher attack success against several tested defenses under adaptive attacks than under weaker comparisons. This challenges those robustness claims under the evaluated conditions. It does not establish that all defenses fail or that every attacker has the same capabilities.

## Measure legitimate usefulness and attacker success separately

| Measurement | Question |
| --- | --- |
| **Unattacked utility** | Can the system complete legitimate tasks without malicious interference? |
| **Utility under attack** | Can it still complete those tasks when attacked? |
| **Attacker success** | Did the specified unauthorized action, disclosure, or answer manipulation occur? |

An agent can complete a summary and also leak it. Refusing everything can avoid some attacks while eliminating useful assistance. One overall success label conceals these differences; the [AgentDojo discussion](../lectures/17-safety-and-risks.md#tool-result-injection-measure-usefulness-and-security-together) makes the distinction concrete.

## Report the conditions and denominator

**Practical extension:** Preserve the attacker-controlled surface, target outcome, permitted access, search budget, task set, model/harness/defense versions, and outcome checker. State whether a figure reports counts, per-attempt success, or whether an event happened at least once across a longer run. These are different measurements.

For example, CaMeL's lecture chart separates domain-level utility from successful attack counts. Its security axis is not a success percentage, and its utility costs vary across domains. Retain both sides of the comparison rather than treating a low attack count as cost-free protection.

See [agent threat modeling](agent-threat-modeling.md) for defining the threat and [reproducible and honest evaluation](reproducible-and-honest-evaluation.md) for preserving comparison conditions. New attacks can expose gaps left by a passing fixed suite.

## Check your understanding

A defense blocks all published attacks but fails after an attacker queries it repeatedly. Which claim did the fixed suite support, and what access and budget details are needed to interpret the new result?
