# Synthetic demonstrations and data provenance

**Course source:** [Lecture 11: Human demonstrations](../lectures/11-what-data-do-agents-need.md#part-3-human-demonstrations-pdf-pages-19-28), [mined data](../lectures/11-what-data-do-agents-need.md#part-4-mined-from-the-web-and-world-pdf-pages-29-37), and [synthesized trajectories](../lectures/11-what-data-do-agents-need.md#part-5-synthesized-trajectories-pdf-pages-38-45) | [PDF pages 22-45](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=22)

## The question

Which parts of a demonstration were observed, executed, inferred, or generated afterward, and why does that origin matter?

## Track the origin of each field

**Provenance** means where information came from and how it was produced. A demonstration can mix several origins:

| Origin | Example | What it establishes |
| --- | --- | --- |
| Directly recorded | Screen state and keyboard events captured during a human demonstration. | The recorded interaction occurred. |
| Generated during execution | An agent follows a tutorial in a browser, recording actions and actual responses. | Those actions ran and produced those responses in that environment. |
| Inferred from observations | An inverse dynamics model reconstructs action labels from screen changes. | A model's estimate of the action, not a directly captured input event. |
| Synthesized offline | An LM writes steps or explanations without executing them. | A generated candidate demonstration, not proof of live success. |

These are distinctions synthesized from the lecture's examples, not a ranking that makes one source universally best. Even a faithfully recorded interaction can fail the task.

## Instruction first and interaction first

The [trajectory-synthesis overview](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=39) contrasts two orders:

- **Instruction first:** Synatra starts from a task or tutorial and writes steps offline. AgentTrek also uses tutorial guidance, but executes a new browser run; these are different execution choices.
- **Interaction first:** OS-Genesis and NNetNav start with exploration and generate instructions describing achieved behavior afterward. This is reverse task synthesis or hindsight labeling.

An inferred task label can misdescribe a real run. Likewise, an added explanation does not record the human demonstrator's internal thoughts. The [Mind2Web/OpenCUA comparison](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=28) distinguishes raw actions from added synthetic reasoning.

## Inverse dynamics recovers missing actions

Forward dynamics predicts a next state from a state and action. **Inverse dynamics** estimates an action from observed state changes. VideoAgentTrek uses this idea to recover clicks and keystrokes from screen recordings ([PDF page 36](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=36)). The result is an inferred label, which may be ambiguous; it is not the same evidence as an input logger.

**Practical extension:** Preserve field origins, source versions, execution status, and validation results when packaging data. A filter accepting an example establishes what that filter checked, not complete correctness. See [agent trajectories](agent-trajectories-and-loss-masking.md) and [distillation](distillation-and-on-policy-learning.md) for how demonstrations become training targets.

## Check your understanding

A real screen recording is paired with model-generated action labels and reasoning. Which parts were observed and which inferred or synthesized? What further evidence would establish successful task completion?
