# Agent trajectories and loss masking

**Course source:** [Lecture 11: Types of agent data](../lectures/11-what-data-do-agents-need.md#part-2-types-of-agent-data-pdf-pages-12-18) | [PDF pages 13-17](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=13)

**Further course source:** [Lecture 12: SWE-Prime](../lectures/12-data-selection-and-quality.md#swe-prime-select-trajectories-then-select-segments) and [AgentRefine](../lectures/12-data-selection-and-quality.md#agentrefine-train-for-unfamiliar-situations-and-recovery) | [PDF page 43](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=43) and [63](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=63)

## The question

What does an agent trace contain, and which parts become prediction targets during supervised fine-tuning?

## A trajectory records an attempt

A **rollout** is an attempt made by running an agent on a task. Its **trajectory**, or trace, records agent outputs, actions, and the observations returned by the environment. Two runs of the same task can produce different trajectories. A task/environment supports attempts; a trajectory records one attempt.

[Lecture 10's shared vocabulary](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#a-shared-vocabulary) defines the same record: a **trial** is an attempt at a task, and a trajectory, also called a trace or transcript, is the "complete record of a trial" ([PDF page 42](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=42)). The lecture's [results slide](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#results-with-receipts) asks for receipts behind every leaderboard row, and the receipt it shows for one Terminal-Bench trial includes a 112-step trajectory alongside the trial's logs, artifacts, and reward ([PDF page 62](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=62)).

In Lecture 11's [illustrated coding trace](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=14), messages have different training roles:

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

## Three masks do different jobs

The course slides use the word *mask* for three different mechanisms, which appear in different lectures. The masks earlier on this page are all loss masks. The slides present each mechanism separately; this comparison is the wiki's synthesis.

| Mask | What it controls | Where it acts | Course source |
| --- | --- | --- | --- |
| **Causal attention mask** | Which positions each token can attend to: its own and earlier ones, never later ones. | Inside the model, as a step in its attention calculation. | [Lecture 2](../lectures/02-llms-for-builders.md#what-attention-does), [PDF page 37](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=37) |
| **Observation masking** | Whether old tool results still appear in full in the next prompt. | In the harness, as each prompt is built while the agent runs. No training is involved. | [Lecture 6](../lectures/06-agent-design-patterns-and-scaffolds.md#five-compatible-patterns), [PDF page 61](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=61) and [page 67](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=67) |
| **Loss mask** | Which tokens count toward the training loss. | In training, when the loss is computed (on this page, supervised fine-tuning on agent traces). | [Lecture 11](../lectures/11-what-data-do-agents-need.md#anatomy-of-a-trajectory-what-is-the-model-learning-to-predict), [PDF page 14](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=14); [Lecture 12](../lectures/12-data-selection-and-quality.md#agentrefine-train-for-unfamiliar-situations-and-recovery), [PDF page 63](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=63) |

Take a coding trace in which a test fails and the agent then edits the code:

- **Causal attention mask:** the edit's tokens can [attend](attention-and-usable-context.md) to the test output that came before them. The test output's tokens cannot attend to the edit.
- **Observation masking:** a few steps later, the next prompt can show a short placeholder instead of the old, long test output. The full output can still be kept in an [event log](stored-history-and-model-context.md#the-record-and-the-view) ([PDF page 71](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=71)).
- **Loss mask:** in SFT on this trace, the edit's tokens are targets unless a [finer-grained loss mask](#select-among-agent-outputs-too) leaves them out. The test output is read as context but is not a target, as [explained above](#a-loss-mask-selects-targets-not-readable-context).

Observation masking and the loss mask can both apply to tool output, but only observation masking hides or shortens it in what the model reads, and only in later prompts.

## Check your understanding

A trace includes a tool's test failure followed by the agent's code edit. Why keep the failure in the training context while masking its tokens out of the prediction loss? Does a low imitation loss prove the edit fixed the bug?

A teammate says the model never saw a failing test's log because the log was masked. For each of the three masks, could the model have read the log, and when?
