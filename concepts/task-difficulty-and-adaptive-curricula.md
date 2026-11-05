# Task difficulty and adaptive curricula

**Course source:** [Lecture 12: Which tasks are worth training on?](../lectures/12-data-selection-and-quality.md#part-2-which-tasks-are-worth-training-on-pdf-pages-13-34) | [PDF pages 25-34](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=25)

## The question

Which tasks provide useful learning signals for the current model, and when should we refresh its practice?

## Validity and difficulty are separate checks

A valid task has coherent instructions, a runnable environment, and a trustworthy success check. It can still be too easy or too hard to provide useful feedback under a particular training method. Validate the task before interpreting its solve rate; a broken checker can make a task look difficult for the wrong reason. See [verifiable tasks and environment synthesis](verifiable-tasks-and-environment-synthesis.md).

Difficulty is relative to the current **policy**, the model's behavior for choosing actions, and to the tools and environment available. Zero successes in four attempts is a screening observation, not proof that the task is impossible.

## Why mixed outcomes matter in group-relative RL

The DAPO example samples multiple attempts for one prompt and derives advantages from their rewards ([PDF pages 25-27](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=25)). When all rewards are equal, there is no within-group reward contrast. Both all-success and all-failure groups have this problem. Zero reward variance also requires numerical handling in the normalized advantage formula; see [rewards and relative advantages](rewards-and-relative-advantages.md).

DAPO keeps sampling until it has enough mixed-reward groups for the batch. More sampling can reduce the number of training updates needed, but fewer updates do not alone establish lower total compute cost. This rationale applies to the illustrated group-relative objective, not every learning method.

LEGO-RL applies a related screen by retaining tasks solved one to three times out of four attempts ([PDF pages 28-30](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=28)). This selects informative practice after validity checks. The observed pass band is a method-specific criterion, not a universal target difficulty.

## A curriculum must change with the learner

A **curriculum** is the selection or organization of practice over training. As a model improves, tasks can become uniformly successful, reducing the useful contrast in a previously informative pool ([PDF page 31](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=31)).

Two responses operate at different levels:

- **Rescreen the existing pool:** recompute outcomes with the current policy and change which tasks enter training.
- **Generate new practice:** WebRL uses unsuccessful attempts to generate new tasks as part of a self-evolving curriculum ([PDF pages 32-34](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=32)). Its reward model and experience replay are additional components, so its overall gain is not evidence about curriculum generation alone.

This concerns selecting places to practice. [Trajectory quality and segment selection](trajectory-quality-and-segment-selection.md) concerns which recorded behavior becomes a demonstration afterward.

## Check your understanding

A valid task is solved in every sampled attempt after several rounds of training. Why might it stop contributing useful contrast to group-relative RL? What evidence would justify refreshing the curriculum, and why should the new tasks still undergo validity checks?
