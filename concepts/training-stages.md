# Pretraining, midtraining, and posttraining

**Course source:** [Lecture 2: Language model training](../lectures/02-llms-for-builders.md#part-3-language-model-training-slides-92-118) | [PDF pages 92-118](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=92)

**Further course source:** [Lecture 9: Weight optimization](../lectures/09-optimization.md#part-3-weight-optimization-pdf-pages-70-104) | [PDF pages 70-104](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=70)

## The question

What changes as a language model moves from broad text learning to following instructions and solving specialized tasks?

## The stages

In basic language-model training, the next token in the text is already known. The model predicts a probability for it and updates its weights to reduce the **loss** when it assigns too little probability to the actual token ([PDF pages 93-100](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=93)). The later stages change the data or feedback used for that learning:

| Stage | What changes | Main purpose |
| --- | --- | --- |
| **Pretraining** | Large, broad data is extracted, filtered, deduplicated, and mixed. | Learn general patterns from many kinds of text. |
| **Midtraining** | The data mix shifts toward target domains, such as code or math. | Strengthen capabilities in those domains before instruction-focused training. |
| **Posttraining** | Examples and feedback emphasize desired responses and task outcomes. | Shape how the model follows instructions and solves tasks. |

Posttraining can include **instruction fine-tuning** on example requests and responses, **human preference** comparisons, and **reinforcement learning with verifiable rewards** such as tests or exact matches ([PDF pages 112-116](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=112)). These methods do not make feedback infallible. Human judgments can disagree, and a verifier can reward an output that passes a weak check while missing the real goal. The lecture's SWE-Smith example creates repository-based tasks and tests for agent-specific training ([PDF pages 117-118](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=117)).

## Posttraining methods use different signals

Lecture 9 compares three setups ([PDF page 104](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=104)):

| Method | Where the trajectory comes from | What guides the weight update |
| --- | --- | --- |
| **SFT** | Collected demonstrations. | Reference tokens/actions to imitate. |
| **RL** | Student-generated attempts in the illustrated setup. | Task rewards. |
| **On-policy distillation** | The current student's attempts. | Teacher token probabilities at student-generated prefixes. |

SFT describes a training method; distillation describes knowledge transfer from a teacher. SFT on teacher-generated demonstrations is itself distillation. It differs from the shown on-policy method in the source of training trajectories and the feedback supplied. See [distillation and on-policy learning](distillation-and-on-policy-learning.md) and [rewards and relative advantages](rewards-and-relative-advantages.md).

Training stages name phases in model development; these methods can be combined within a phase. Reusing the same demonstrations only as prompt context does not update model weights. See [few-shot demonstrations](few-shot-demonstrations-and-bootstrapping.md) and [choosing optimization strategies](lm-programs-and-optimization.md#choose-and-combine-strategies).

## Agent data connects environments to training methods

[Lecture 11: Types of agent data](../lectures/11-what-data-do-agents-need.md#part-2-types-of-agent-data-pdf-pages-12-18) explains how the same environment can supply many rollouts ([PDF pages 13-17](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=13)). Curating their trajectories into demonstrated outputs supports SFT; scoring attempts supplies rewards for RL. An environment is a setup for making attempts, not itself a recorded solution.

In the illustrated SFT setup, agent-output tokens are prediction targets while instructions and tool results condition those predictions. A loss mask excludes context-only tokens from directly contributing to prediction loss; it does not make them unreadable to the model. See [agent trajectories and loss masking](agent-trajectories-and-loss-masking.md). For building practice setups, see [verifiable tasks and environment synthesis](verifiable-tasks-and-environment-synthesis.md).

## Why it matters for agents

An agent builder should know which behavior may come from model training and which must be supplied by the surrounding system: tools, context, validation, and approval. Building an agent does not require training a new model. The training stages explain some model strengths and limitations; they do not replace application-level evaluation.

## Check your understanding

If a model writes fluent prose but struggles to follow a tool-call contract, which training stage is most directly about instruction-following behavior? What checks would you still keep outside the model?
