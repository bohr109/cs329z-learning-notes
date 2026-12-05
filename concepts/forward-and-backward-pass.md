# Forward pass and backward pass in training

**Course source:** [Lecture 2: Language model training](../lectures/02-llms-for-builders.md#part-3-language-model-training-slides-92-118) | [PDF pages 93-100](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=93)

## The question

"Forward pass" and "backward pass" appear by name once the lecture reaches inference and self-consistency, but the slides never define either term (verified by a full-text search of the deck) -- even though the steps that make them up are each taught individually, earlier. What belongs to each?

## Forward pass: the pipeline already taught in Parts 1-3

A **forward pass** is pushing input all the way through the model to get an output. Each of these steps was already covered on its own:

1. Token embedding plus position information (Part 2).
2. The stacked Transformer blocks, each doing attention (query-key scores, softmax, weighted sum of values) and a feed-forward step (Part 2).
3. The language-model head (Part 2).
4. Softmax, producing a probability distribution over the next token (Part 2).
5. What happens to that distribution differs by context: during **training**, the next token is already known from the text, so the distribution is only used to read off the probability assigned to that known token, which feeds `-log(probability)` as the loss (Part 3); during **generation**, there is no known next token, so the distribution is handed to a decoding method, which selects one (Part 1).

Steps 1-4 are identical whether the model is training or generating -- only step 5 differs. That is why both training and inference run a forward pass, and why generation runs *only* a forward pass.

## Backward pass: only during training

A **backward pass** (backpropagation) starts from the loss computed after a forward pass and works backward through the model to compute, for every weight, a gradient -- how much and in which direction adjusting that weight would reduce the loss. The lecture describes the outcome ("adjust the model's weights to make the prediction better") without naming this step or detailing it. The backward pass only produces the gradients; an optimizer then applies the actual weight update.

## Forward pass vs. backward pass

| | Forward pass | Backward pass |
| --- | --- | --- |
| Direction | Input to output | Loss to a gradient for each weight |
| Used during training | Yes | Yes |
| Used during generation | Yes -- the only one of the two | No |
| Changes weights | No | Computes the adjustment; an optimizer applies it |

## Why it matters for agents

During ordinary inference with frozen weights, generation does not update the model's parameters -- better responses within a conversation do not, by themselves, demonstrate weight updates. (Some systems deliberately break this by training during serving -- see [test-time training](https://arxiv.org/abs/2305.18466), which fine-tunes on retrieved examples for each test input -- but that is a particular design choice, not something ordinary inference does.) It also explains a cost asymmetry: inference (forward pass only) is cheaper than training (forward plus backward), part of why using a model is far cheaper than training one.

**Practical extension:** For a numerical walkthrough, see the [Lecture 2 inference and training dry run](../lectures/02b-inference-and-training-dry-run.md#4-forward-compute-the-current-prediction), which calculates the forward pass, loss, chain-rule gradients, and two weight updates in a small teaching network.

## Check your understanding

A teammate says "the model learned something new during this conversation, because its later responses got better." Using the forward-pass/backward-pass distinction, what would you ask them to check before accepting that claim?
