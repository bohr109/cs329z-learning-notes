# Pretraining, midtraining, and posttraining

**Course source:** [Lecture 2: Language model training](../lectures/02-llms-for-builders.md#part-3-language-model-training-slides-92-118) | [PDF pages 92-118](https://drive.google.com/file/d/1kekt_p0n-_Q4Y2dKYEkH87NEx6mr8nRE/view)

## The question

What changes as a language model moves from broad text learning to following instructions and solving specialized tasks?

## The stages

In basic language-model training, the next token in the text is already known. The model predicts a probability for it and updates its weights to reduce the **loss** when it assigns too little probability to the actual token ([PDF pages 93-100](https://drive.google.com/file/d/1kekt_p0n-_Q4Y2dKYEkH87NEx6mr8nRE/view)). The later stages change the data or feedback used for that learning:

| Stage | What changes | Main purpose |
| --- | --- | --- |
| **Pretraining** | Large, broad data is extracted, filtered, deduplicated, and mixed. | Learn general patterns from many kinds of text. |
| **Midtraining** | The data mix shifts toward target domains, such as code or math. | Strengthen capabilities in those domains before instruction-focused training. |
| **Posttraining** | Examples and feedback emphasize desired responses and task outcomes. | Shape how the model follows instructions and solves tasks. |

Posttraining can include **instruction fine-tuning** on example requests and responses, **human preference** comparisons, and **reinforcement learning with verifiable rewards** such as tests or exact matches ([PDF pages 112-116](https://drive.google.com/file/d/1kekt_p0n-_Q4Y2dKYEkH87NEx6mr8nRE/view)). These methods do not make feedback infallible. Human judgments can disagree, and a verifier can reward an output that passes a weak check while missing the real goal. The lecture's SWE-Smith example creates repository-based tasks and tests for agent-specific training ([PDF pages 117-118](https://drive.google.com/file/d/1kekt_p0n-_Q4Y2dKYEkH87NEx6mr8nRE/view)).

## Why it matters for agents

An agent builder should know which behavior may come from model training and which must be supplied by the surrounding system: tools, context, validation, and approval. Building an agent does not require training a new model. The training stages explain some model strengths and limitations; they do not replace application-level evaluation.

## Check your understanding

If a model writes fluent prose but struggles to follow a tool-call contract, which training stage is most directly about instruction-following behavior? What checks would you still keep outside the model?
