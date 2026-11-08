# Attention and usable context

**Course source:** [Lecture 2: Language model architecture](../lectures/02-llms-for-builders.md#part-2-language-model-architecture-slides-24-91) | [PDF pages 28-91](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=28)

## The question

How does a language model use earlier text, and why might it struggle with a detail that fits inside its context window?

## The idea

A decoder-only Transformer turns tokens into vectors, adds position information, and passes them through repeated blocks. In a block, **causal self-attention** lets each position use information from itself and earlier positions, but not future ones. The lecture's attention diagram shows this restriction as a causal attention mask ([PDF page 37](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=37)); the course also uses the word *mask* for two other mechanisms, compared in [how the three masks differ](agent-trajectories-and-loss-masking.md#three-masks-do-different-jobs). A **query** from the current position is compared with earlier **keys**; the resulting weights determine how their **values** are combined. The model then uses its final representation to predict the next token ([PDF pages 28-60](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=28)).

The architecture affects what happens as the text gets long:

| Design | How it uses earlier tokens | Main trade-off |
| --- | --- | --- |
| Full softmax attention | Can compare a new position directly with earlier token representations. | Processing a whole sequence has attention work that grows roughly with the square of its length; the generation-time KV cache grows with context. |
| Linear attention | Uses a compressed running state instead of directly revisiting every earlier token. | Can use less attention work and fixed-size state, but may lose fine detail over long histories. |

The lecture also shows **hybrid** models that mix the two approaches ([PDF pages 83-90](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=83)). A model's advertised context window tells you how much input it can accept, not how reliably it will find and use a specific fact inside that input. Position handling, training, and the architecture all matter.

## Why it matters for agents

An agent may accumulate tool results, logs, and prior decisions. More context can make a relevant detail available, but can also raise latency and bury that detail. Model selection should consider both context capacity and performance on the kind of long-history task the agent actually performs. [Context engineering](context-engineering.md) covers the separate choice of what to include in that history.

## Check your understanding

If a model accepts a long log but misses an important line near the beginning, what would you test before concluding that its context window is too small?
