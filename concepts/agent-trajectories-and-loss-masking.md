# Agent trajectories and loss masking

**Course source:** [Lecture 11: Types of agent data](../lectures/11-what-data-do-agents-need.md#part-2-types-of-agent-data-pdf-pages-12-18) | [PDF pages 13-17](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=13)

**Further course source:** [Lecture 12: SWE-Prime](../lectures/12-data-selection-and-quality.md#swe-prime-select-trajectories-then-select-segments) and [AgentRefine](../lectures/12-data-selection-and-quality.md#agentrefine-train-for-unfamiliar-situations-and-recovery) | [PDF page 43](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=43) and [63](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=63)

## The question

What does an agent trace contain, and which parts become prediction targets during supervised fine-tuning?

## A trajectory records an attempt

A **rollout** is an attempt made by running an agent on a task. Its **trajectory**, or trace, records agent outputs, actions, and the observations returned by the environment. Two runs of the same task can produce different trajectories. A task/environment supports attempts; a trajectory records one attempt.

In the [illustrated coding trace](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=14), messages have different training roles:

| Content | Role in the illustrated SFT setup |
| --- | --- |
| System instructions and user task | Context for the agent's decisions. |
| Agent outputs, including actions and recorded reasoning where present | Prediction targets. Earlier outputs also become context for later steps. |
| Tool results | Observations conditioning the next agent output. |

The surrounding harness determines whether an action is represented as a command, function call, or code. See [agent harness design](agent-harness-design.md).

## A loss mask selects targets, not readable context

The **loss mask** selects token positions that contribute to the training objective. In this example, agent-output tokens contribute to the prediction loss; system, user, and tool tokens do not directly serve as targets.

The model still reads tool results. For example, a failed test gives it context for predicting the demonstrated repair action. Masking the test output means we do not directly train the model to reproduce that output as its own response. It does not remove the output from the input or stop it from influencing the learned response.

At target positions, SFT reduces the negative log-probability of the demonstrated token. A lower loss means the model assigns more probability to the demonstrated output; it does not independently establish that the demonstration is correct. Other recipes may choose different masks.

## One trace can support different uses

The [environment-to-rollouts diagram](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=17) branches into curated demonstrations for SFT and scored attempts for RL. SFT supplies outputs to imitate; RL supplies rewards that guide policy updates. A retained trace can also be supplied as prompt context without training weights. See [training stages](training-stages.md) and [few-shot demonstrations](few-shot-demonstrations-and-bootstrapping.md).

## Select among agent outputs too

Loss masking need not stop at message-role boundaries. Lecture 12 gives two finer-grained examples:

- **SWE-Prime:** retain the full sequence as context, but compute loss only on selected segments judged useful to learn. A successful run can contain ineffective or risky steps that should not become imitation targets ([PDF page 43](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=43)). See [trajectory quality and segment selection](trajectory-quality-and-segment-selection.md).
- **AgentRefine:** mask erroneous actions from the loss while keeping correct actions and corrections as targets. The mistake and environment feedback remain context for the recovery ([PDF page 63](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=63)). See [learning from failed trajectories](learning-from-failed-trajectories.md).

These masks select direct prediction targets. They do not remove the masked text from the input or guarantee that the model cannot learn associations involving it. Choosing which behavior is desirable still depends on the checks and annotations that produced the mask.

## Check your understanding

A trace includes a tool's test failure followed by the agent's code edit. Why keep the failure in the training context while masking its tokens out of the prediction loss? Does a low imitation loss prove the edit fixed the bug?
