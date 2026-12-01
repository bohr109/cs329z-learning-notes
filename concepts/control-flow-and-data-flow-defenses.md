# Control-flow and data-flow defenses

**Course source:** [Lecture 17: Architectural defenses](../lectures/17-safety-and-risks.md#architectural-pattern-1-select-from-predefined-actions) | [PDF pages 53-57](https://web.stanford.edu/class/cs329z/slides/lecture17.pdf#page=53)

## The question

What can an architecture restrict when an agent must process untrusted content, and what remains exposed?

## Separate what runs from what flows

**Control flow** determines which operations run and in what order. **Data flow** determines which values reach which operations and destinations. Preventing a new tool call does not automatically prevent an allowed call from sending sensitive information to an inappropriate recipient.

The lecture draws on [Design Patterns for Securing LLM Agents against Prompt Injections](https://arxiv.org/abs/2506.08837) and the [CaMeL paper](https://arxiv.org/abs/2503.18813):

| Design | Restriction | What still needs scrutiny |
| --- | --- | --- |
| **Action selector** | Select predefined actions; keep their untrusted outputs out of the selecting LLM's feedback loop. | Whether permitted actions and parameters have appropriate scope. A fixed tool menu alone is insufficient. |
| **Plan then execute** | Fix and enforce the plan before reading untrusted content. | Data passed through allowed calls can still be corrupted or disclosed. |
| **Dual LLM** | A privileged controller handles trusted instructions; a quarantined model processes untrusted content without direct tool access. | Returning unrestricted free text to the controller can reintroduce injected instructions. |
| **CaMeL** | Combine separated processing with an interpreter tracking data dependencies and enforcing capability-based policies. | Policy coverage, assumptions, and utility costs in the intended environment. |

In the dual-LLM design, symbolic references identify stored values without inserting their raw contents into the controller's prompt. A reference permits handling data without treating its text as new instructions.

## An allowed operation can carry an unauthorized value

The calendar example fixes reading the schedule and emailing a specified recipient, but injected calendar content can still alter the email body. CaMeL's example adds another distinction: an extracted email address can be syntactically valid while being an unauthorized destination. The interpreter checks the relevant policy before tool execution.

**Practical extension:** For each sensitive operation, identify who selects it, which inputs are untrusted, and where authorization is enforced. Skills and model-written plans express desired behavior; their enforcement depends on the execution system. See [tool interfaces and execution boundaries](tool-interfaces-and-execution-boundaries.md).

These patterns address particular information paths. The evaluated utility/security results are not a guarantee of universal safety; see [adaptive attacks and safety evaluation](adaptive-attacks-and-safety-evaluation.md).

## Check your understanding

A fixed plan reads a document and sends its contents by email. Which restrictions prevent adding another operation, and which checks govern the recipient and information being sent?
