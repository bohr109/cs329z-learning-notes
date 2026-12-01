# Learning from failed trajectories

**Course source:** [Lecture 12: NAT and EEF](../lectures/12-data-selection-and-quality.md#nat-retain-failures-with-an-explicit-outcome-label) and [AgentRefine](../lectures/12-data-selection-and-quality.md#agentrefine-train-for-unfamiliar-situations-and-recovery) | [PDF pages 45-50](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=45) and [61-64](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=61)

## The question

How can failed attempts supply useful training data without treating their errors as successful demonstrations?

## Failure can be local even when the outcome is global

A run that fails at the end may still contain useful observations, correct substeps, or actions that make later progress possible. Success-only filtering discards all of these along with the error. This can bias demonstrations toward easier tasks when experts rarely finish harder ones. Just as a failed run can contain useful steps, a successful run can contain steps not worth imitating; see [trajectory quality and segment selection](trajectory-quality-and-segment-selection.md#an-outcome-label-is-not-a-label-for-every-action).

The learning objective matters. A world model can learn action consequences from failures, while an agent imitation objective needs to distinguish useful behavior from actions it should not reproduce. Lecture 12's [CWM example](../lectures/12-data-selection-and-quality.md#cwm-why-keep-failed-attempts) illustrates the former; the following methods address behavior training.

## Three ways to use the record

| Approach | Treatment of failure | Evidence or annotation used |
| --- | --- | --- |
| **NAT: outcome labeling** | Retain successful and failed trajectories with an explicit prefix or suffix indicating the outcome. | A run-level success/failure label. |
| **EEF: beneficial-action selection** | Identify useful expert actions within failed attempts through learner continuations from intermediate states. | Outcomes of new simulations from checkpoints. |
| **AgentRefine: recovery demonstrations** | Preserve mistakes and feedback as context, train on correct actions and corrections, and mask erroneous targets. | Environment feedback, action checks, and error/refinement annotations. |

These mechanisms are distinct. A run-level label does not localize each mistake. A successful continuation from an intermediate state supplies more specific evidence, but a single sampled continuation is not a perfect causal measurement. Masking erroneous outputs changes the SFT targets; it does not erase the model's access to those outputs as context.

## Read EEF's intermediate states

In the [EEF diagram on PDF page 49](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=49), the expert's complete run fails. The learner then attempts continuations from states visited along that run. If it fails from an earlier checkpoint but succeeds from a later one, the intervening expert actions provide evidence of useful progress for the learner.

The bottom branches are new learner simulations, not the expert's original outcomes. Their purpose is to identify beneficial portions of a run rather than assign its final failure to every action.

## Recovery needs feedback, not just another guess

AgentRefine demonstrates how feedback after an invalid or ineffective action can lead to a correction. This differs from asking for unguided self-correction: the environment supplies evidence about the mistake. It also differs from inference-time reflection alone, because refinement tuning updates model weights using selected demonstration targets. See [feedback-grounded revision](feedback-grounded-revision.md) and [agent trajectories and loss masking](agent-trajectories-and-loss-masking.md).

## Check your understanding

A failed run locates the right file, edits the wrong function, observes a test failure, and stops. What does an outcome label establish? What additional evidence would you need to select useful actions or build a correction demonstration?
