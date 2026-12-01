# Rewards and relative advantages

**Course source:** [Lecture 9: Reinforcement learning](../lectures/09-optimization.md#reinforcement-learning-learn-from-the-students-attempts) | [PDF pages 80-95](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=80)

**Further course source:** [Lecture 12: DAPO and difficulty selection](../lectures/12-data-selection-and-quality.md#dapo-why-equal-rewards-give-no-within-group-learning-signal) | [PDF pages 25-31](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=25)

## The question

How does a score for a student's attempt become a weight-training signal, and why does GRPO compare groups of attempts?

## Reward and advantage answer different questions

In RL, the student generates an attempt and receives a **reward** for its outcome. Training adjusts its policy to increase expected reward ([PDF pages 81-82](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=81)). The reward may come from a learned model or a programmatic checker when the outcome is verifiable.

An **advantage** expresses performance relative to a baseline: was this sampled behavior better or worse than expected? A reward is the score; the advantage helps determine the direction of the policy update. Neither guarantees that the checker captures the intended task.

## PPO: use a learned value baseline

The illustrated PPO setup uses a policy, a frozen reference, a frozen reward model, and a trained value model ([PDF pages 83-87](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=83)). The value model estimates expected future return at intermediate prefixes. Rewards and value estimates feed generalized advantage estimation.

The lecture highlights memory and computation overhead from these roles and token-level calculations. Its four-model count is a description of the displayed setup, not a universal implementation requirement.

## GRPO: derive the baseline from a group

GRPO samples several responses for the same task, scores them, and calculates relative advantages without a separately trained value model ([PDF pages 88-92](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=88)). The shown sequence-level formula is:

```text
advantage = (response reward - group mean reward) / group standard deviation
```

**Practical extension: an illustrative group.** Rewards `0, 0, 1, 1` have mean 0.5. The higher-reward responses receive positive advantages; lower-reward responses receive negative ones. Equal rewards provide no within-group contrast, and zero standard deviation requires numerical handling. This is relative comparison, not a new independent correctness test.

Removing the value model saves that overhead. Sampling and evaluating several attempts still costs resources. In the shown version, the response-level advantage is applied across its token positions; token probabilities still enter the update.

## Two anchors for controlled updates

The objective on [PDF page 93](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=93) distinguishes:

- **Old policy:** The policy that sampled the responses. Probability ratios and clipping constrain the size of an update relative to it.
- **Reference policy:** The comparison distribution used by a KL penalty to discourage excessive drift.

Sequence-level rewards do not remove token-level probability calculations. The lecture's PPO/GRPO figure credits [DeepSeekMath](https://arxiv.org/abs/2402.03300); its later benchmark comparison concerns the displayed models and task, not every RL application.

## The reward defines the measured target

**Practical extension:** A coding reward based only on incomplete tests may favor changes that miss regressions. An investigation reward based only on valid parameters may miss unsupported recommendations. Evaluate the checker and important failure cases before treating its scores as a learning objective. See [evaluating tool use](evaluating-tool-use.md), [structured output and validation](structured-output-and-validation.md), and [LM programs and optimization](lm-programs-and-optimization.md).

## A better relative score can still favor a shortcut

[Lecture 11's reward-hacking examples](../lectures/11-what-data-do-agents-need.md#reward-hacking-finding-a-shortcut-to-the-score) show ways to obtain a favorable score through leaked fixes or manipulated execution rather than the intended repair ([PDF pages 60-64](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=60)). Relative advantages compare attempts against the chosen signal; they do not independently validate that signal. An exploited checker can therefore favor the wrong behavior even when the advantage calculation is working as designed.

See [reward hacking and proxy objectives](reward-hacking-and-proxy-objectives.md) for the distinction between improving a task and improving its measured proxy, including why optimizing a monitor can make failures harder to detect.

## Relative advantages make task selection policy-dependent

Lecture 12's DAPO example connects reward variation to batch construction. All-success and all-failure groups supply no within-group reward contrast, so dynamic sampling discards those groups and continues sampling until enough informative groups are available ([PDF pages 25-27](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=25)). This concerns the reward-driven update in the illustrated group-relative method, not every possible RL loss.

LEGO-RL similarly screens for tasks the model sometimes solves. As the policy improves, the distribution of rewards changes and the same pool can produce more zero-variation groups ([PDF pages 28-31](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=28)). A mathematically sound advantage calculation cannot recover a contrast absent from the sampled rewards. See [task difficulty and adaptive curricula](task-difficulty-and-adaptive-curricula.md) for sampling costs and when to refresh practice.

## Check your understanding

If every response in a GRPO group receives the same reward, what useful contrast is missing? If the reward ignores a safety requirement, can a positive relative advantage establish that requirement was met?
