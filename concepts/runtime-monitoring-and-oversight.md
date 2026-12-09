# Runtime monitoring and oversight

**Course source:** [Lecture 17: Monitor during deployment](../lectures/17-safety-and-risks.md#monitor-during-deployment-what-signal-is-available) and [scalable oversight](../lectures/17-safety-and-risks.md#scalable-oversight-does-a-reviewer-have-enough-evidence-to-decide) | [PDF pages 60-62](https://web.stanford.edu/class/cs329z/slides/lecture17.pdf#page=60) and [64](https://web.stanford.edu/class/cs329z/slides/lecture17.pdf#page=64)

## The question

What can a monitor detect, and what must happen for that signal to support meaningful oversight?

## Match the detector to the evidence it receives

| Signal | What the monitor inspects | Important limitation |
| --- | --- | --- |
| **Actions and interaction traces** | Proposed or recorded calls and their surrounding context. | Some motives or missing context may not be visible. |
| **Chain of thought (CoT)** | Model-generated reasoning traces available in the evaluated setup. | A trace can omit relevant influences; optimizing against the monitor can encourage obfuscation. |
| **Activation probes** | Internal numerical representations from accessible model layers. | Requires internal access and validation for the particular detection task. |

An ordinary user-facing explanation is not automatically the CoT trace studied by a paper. A text-only API also need not expose activations. Lecture 17's activation-probe example concerns motivated reasoning, not universal detection of harmful intentions. Its AUC measures ranking across thresholds, not the fraction of unsafe actions prevented.

R-Judge evaluates recognition of safety risks in agent interactions. A risk-awareness benchmark is not itself an execution gate. Likewise, detecting more cases with a CoT monitor does not establish that a deployed system prevented those actions.

## Separate detection, intervention, and oversight

**Detection** produces a signal. **Intervention** blocks, pauses, escalates, or otherwise responds. **Oversight** requires an authorized reviewer with enough evidence and actual control over consequential behavior.

A warning after an irreversible action can support investigation but cannot prevent that action. A human approval button can become rubber-stamping if the reviewer sees only a confident summary or lacks time to inspect it.

**Practical extension:** Specify the signal's threshold, false-positive and missed-case trade-offs, who receives it, when execution pauses, and who may resume. Present the exact operation, affected resources, evidence, and unresolved uncertainty to a reviewer. Evaluate whether this improves review quality; more interface detail alone is not proof of effective oversight.

## Monitor outputs need independent validation

Optimizing a monitor's score can reduce visible detections without reducing the underlying failure; see [reward hacking and proxy objectives](reward-hacking-and-proxy-objectives.md). Test monitoring and response together, including what happens when evidence is unavailable. [Architectural restrictions](control-flow-and-data-flow-defenses.md) address a different layer by limiting which actions or flows can occur.

## Check your understanding

A monitor reliably flags an unsafe transfer after it completes, and a person approves future transfers from a short summary. What detection evidence exists, and what prevention and oversight questions remain unresolved?
