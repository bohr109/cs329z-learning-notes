# Lecture 2: LLMs for Builders

**Course material:** [Lecture 2 slides][lecture-slides] | [Lecture video](https://youtu.be/Vr1NzH8bT44) | [Course schedule](https://cs329z.stanford.edu/)

**Reading time:** about 30 minutes. **Helpful first:** nothing. It starts from what a language model is.

This lecture has five parts: what language models are, language model architecture, training, inference, and LLMs for agents. All five parts are drafted below; this page is still under review.

Shorter concept guides: [attention and usable context](../concepts/attention-and-usable-context.md); [training stages](../concepts/training-stages.md); [forward pass and backward pass](../concepts/forward-and-backward-pass.md); [prefill, decode, and the KV cache](../concepts/prefill-decode-and-kv-cache.md); [inference-time scaling](../concepts/inference-time-scaling.md); [structured output and validation](../concepts/structured-output-and-validation.md); [context engineering](../concepts/context-engineering.md); [encoder-decoder architecture history](../concepts/encoder-decoder-architecture-history.md); [decoding strategy history](../concepts/decoding-strategy-history.md).

<details>
<summary>How this page cites sources</summary>

Slide references below use PDF page numbers and link to the cited page.

Some points come from what the lecturer said rather than from the slides. These cite the [lecture video](https://youtu.be/Vr1NzH8bT44) with a timestamp link, such as "lecture video, 52:13". The timestamps come from the video's automatic captions, whose lines start about 8 seconds apart (never more than 15), so a cited point begins within 15 seconds after the linked time. Because the captions are machine-generated and contain recognition errors, spoken content is paraphrased, and only short, unambiguous phrases are quoted.

</details>

## LLM Stack

Although CS 329Z focuses on agents at the application layer of the LLM stack, understanding the layers below helps us choose models and design agent systems around their strengths and limitations.

![The LLM stack: applications (agents, chatbots, RAG) build on adaptation (finetuning, distillation, in-context learning, LoRA, learning from feedback), which builds on engineering (tokenizer, architectures, pretraining, post-training, RL, scaling laws, GPU kernels, distributed compute).](../resources/llm-stack.svg)

## Part 1: What are language models? (slides 6-23)

### A probability model over token sequences

A language model assigns a probability to a sequence of **tokens**. Using the probability chain rule, the probability of a complete sequence is the product of next-token probabilities, each conditioned on the tokens before it ([slides 7-9](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=7)):

```text
P(x1, x2, ..., xn) = P(x1) * P(x2 | x1) * ... * P(xn | x1, ..., x(n-1))
```

For the slides' sentence, "The class was about agents.", the model scores each successive token given the prefix it has already seen. Multiplying many small probabilities produces a tiny number, so implementations usually sum **log probabilities** instead. The identity matters: the model's immediate prediction is a distribution over possible next tokens, even when the application asks it for an answer, a plan, or a tool call.

### Why generation follows from the model

The lecture contrasts **discriminative** models, which distinguish classes, with **generative** models, which learn a distribution over data ([slides 10-13](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=10)). Since a language model provides a next-token distribution, we can repeatedly select a token, append it to the prefix, and ask for the next distribution. That loop generates text ([slides 14-19](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=14)). The selected token changes the prefix and therefore changes all subsequent predictions.

### Decoding is a design choice

**How does a probability distribution become text?** We choose a **decoding method** to select the next token, append that token to the text, and repeat. For example, greedy decoding always chooses the most likely next token, while sampling can choose a less likely one. The first choice changes the prefix, so it also changes all later predictions. This is why two methods can produce different continuations from the same starting text.

The most likely next token does not always produce the best *whole sequence*. The lecture introduces several ways to turn next-token probabilities into an output ([slides 18-22](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=18)):

| Method | Basic idea | Trade-off to notice |
| --- | --- | --- |
| Greedy decoding | Choose the most likely token at each step. | Simple and fast, but a locally best token may lead to a worse continuation. |
| Temperature | Reshape the next-token distribution before choosing. | Lower values concentrate probability on likely tokens; higher values increase diversity. |
| Top-k sampling | Sample only from the `k` highest-probability tokens. | Removes the long tail, but keeps a fixed number of candidates even when the distribution is unusually sharp or flat. |
| Nucleus (top-p) sampling | Sample from the smallest set of tokens whose cumulative probability reaches `p`. | Candidate-set size adapts to the distribution. |
| Beam search | Keep several high-scoring partial sequences and expand them together. | Looks beyond one locally best choice, at higher time and memory cost. |

Temperature changes how strongly the method favors likely tokens; it does not, by itself, select one. **Technical clarification:** The temperature slide describes dividing probabilities by `T` and renormalizing. In standard decoding, temperature is applied to the *logits* before softmax (equivalently, raise probabilities to the power `1/T` and renormalize). This is why lowering `T` sharpens the distribution rather than leaving it unchanged.

**Practical extension — Temperature and top-p.** In a toy distribution, A and B start at 80% and 20%. At `T = 0.5`, square both probabilities. Divide 0.64 and 0.04 by their sum, 0.68, to get about 94.1% for A and 5.9% for B.

At `top-p = 0.9`, A's 94.1% crosses the threshold on its own, so A has 100% of the probability after filtering. At `T = 1` or `T = 2`, retaining B is necessary to reach the threshold. The figure shows the probabilities before filtering.

![At a fixed top-p threshold of 90%, A alone is retained at T = 0.5. Both A and B are retained at T = 1 and T = 2.](../resources/lecture-02/temperature-and-top-p.svg)

In the Q&A, the lecturer adds several points about temperature. The values shown on the slide are not general bounds: temperature is a scaling factor that spreads out or concentrates the distribution, so a particular value such as 5 has no direct interpretation ([lecture video, 11:51](https://youtu.be/Vr1NzH8bT44?t=711)). Asked about changing temperature during generation, the lecturer has not seen much of it and, "off the top of my head", cannot think of a reason it would invalidate the KV cache ([lecture video, 13:28](https://youtu.be/Vr1NzH8bT44?t=808)). The lecturer says temperature is usually not something you learn: it is not used in training and is typically set afterwards, when the model is used, which includes reinforcement learning, where rollouts are sampled from the model. The reason the lecturer offers is that there is no gradient signal for it, since it is used primarily for inference ([lecture video, 14:29](https://youtu.be/Vr1NzH8bT44?t=869)). It also affects reasoning models, and tuning it for one is another design decision ([lecture video, 15:37](https://youtu.be/Vr1NzH8bT44?t=937)).

**Technical clarification:** Both remarks describe the standard setup, not mathematical limits. Standard softmax temperature requires `T > 0`, with greedy decoding as the limit when `T` approaches 0, so what is missing is a universal upper bound. In standard language-model training, sampling temperature is a hyperparameter chosen at inference time, not a parameter being optimized. It could be one: `softmax(logits / T)` is differentiable in `T`, and temperature scaling, a calibration method that fits a single `T` on a validation set, is an established example ([Guo et al., 2017, section 4.2](https://proceedings.mlr.press/v70/guo17a/guo17a.pdf#page=6)).

Asked how beam search chooses among beams without an objective to search toward, the lecturer says it depends on the task: an external verifier or a value function can steer the choice, for example on a math problem, or the language model itself can judge whether a sequence is more probable when looking a few tokens ahead ([lecture video, 13:44](https://youtu.be/Vr1NzH8bT44?t=824)).

The [closing slide for this part (slide 22)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=22) frames these choices around the task and budget: predictable outputs such as code or math often favor less diversity; creative writing may benefit from more. Beam search also spends more computation and memory. These are tendencies to test, not guarantees of correctness.

**Where did these methods come from?** The lecture presents this table as a snapshot; it does not explain why the field moved from one method to the next. For that history, see [encoder-decoder architecture history](../concepts/encoder-decoder-architecture-history.md) (why encoding and decoding exist as separate steps at all, from Shannon 1948 to GPT-1) and [decoding strategy history](../concepts/decoding-strategy-history.md) (why beam search gave way to top-k and top-p, starting around 2016).

**Practical extension:** The [inference and training dry run](02b-inference-and-training-dry-run.md#2-inference-predict-then-select) works through greedy selection, sampling, top-k, top-p, and temperature with illustrative token probabilities.

### What this suggests for agent builders

This part explains why the same prompt need not yield the same action text every run: generation depends on a distribution and the decoding procedure. But reducing sampling diversity alone cannot establish that an action, parameter, or explanation is correct. That is a systems-design implication of the lecture's mechanics; later parts will cover structured I/O and context engineering, where we can examine stronger controls.

**Learning check:** If an agent proposes different tool calls on two runs of the same prompt, what in the generation loop explains the difference? If you switch to greedy decoding and both runs now return the same call, does that show the call is correct?

## Part 2: Language model architecture (slides 24-91)

### Transformer and decoder, in plain language

A **Transformer** is a model architecture that processes tokens and their relationships. Its central mechanism, **attention**, lets a token's representation draw on information from other relevant tokens. A **decoder-only Transformer** uses this architecture for next-token generation: it reads the text so far, predicts a distribution for the next token, and repeats after a token is chosen. Its **causal** attention can use earlier tokens but cannot look ahead at future ones.

The word *decoder* here names part of the model's architecture. A *decoding method* (Part 1) is the separate rule that chooses a token from the model's output probabilities. The model produces the probabilities; the decoding method turns them into text.

### From tokens to a next-token distribution

The lecture briefly traces language models from n-grams through recurrent networks and LSTMs to Transformers ([slides 25-27](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=25)). It then builds a **decoder-only Transformer** step by step ([slides 28-60](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=28)). Along the way, input tokens become token and position information, pass through repeated Transformer blocks, and reach a language-model head that outputs next-token probabilities. The diagram after the attention example below shows the whole loop.

Each token is converted into a vector, called an **embedding**. The model also needs position information: without it, the same token vectors would not tell it whether one word came before another. The slides depict this by adding positional embeddings to token embeddings ([slides 28-31](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=28), [original Transformer paper, §3.5](https://papers.nips.cc/paper_files/paper/2017/file/3f5ee243547dee91fbd053c1c4a845aa-Paper.pdf#page=5)). A stack of Transformer blocks then transforms those vectors. Finally, a language-model head produces scores for possible next tokens, which softmax turns into probabilities ([slides 50-60](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=50)). Those are the probabilities discussed in Part 1.

**Practical extension.** Follow `The class was about` through token and position vectors, attention, next-token prediction, and the first step that reuses cached keys and values. [Worked Transformer example](02a-transformer-worked-example.md)

### What attention does

Consider "The worker crashed because it ran out of memory." To interpret "it," information about the earlier "worker" is useful. **Self-attention** lets the representation at one position incorporate information from other positions in the same sequence. It does not supply a dictionary definition or guarantee the right interpretation; it gives the model a way to combine context.

The slides construct attention with three learned projections of the input vectors: **queries (Q)**, **keys (K)**, and **values (V)** ([slides 33-40](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=33)). A query is compared with keys to produce relevance scores; those scores become attention weights that determine how the value vectors are combined. Roughly: *which earlier information is relevant here, and how much should it contribute?*

**Worked example:** Take "The worker crashed because it ran out of memory" and look at the position holding "it". Its query is compared with the keys of every eligible position up through "it" (the causal mask excludes anything after "it"); suppose the resulting raw scores are 0.5 for "The", 4.0 for "worker", 1.0 for "crashed", 0.3 for "because", and 1.2 for "it" itself. **This is where softmax comes in:** it exponentiates each score (`e^0.5 ≈ 1.65`, `e^4.0 ≈ 54.6`, `e^1.0 ≈ 2.72`, `e^0.3 ≈ 1.35`, `e^1.2 ≈ 3.32`, summing to about `63.6`) and divides each exponentiated score by that sum, turning the five raw scores into weights that sum to 1 — about 0.03, 0.86, 0.04, 0.02, and 0.05. Because exponentiation amplifies differences between scores, "worker"'s modest lead in raw score (4.0 versus the next-highest 1.2) becomes a dominant share of the weight. "It"'s new representation is then the weighted sum of the five value vectors using those weights, so it ends up carrying mostly "worker"'s information. **This attention calculation happens inside every stacked Transformer block, not once before them** — each block has its own learned Q/K/V projections, so "it"'s representation is refined across all the layers. After the last block, the language-model head takes only the final position's resulting vector — a single vector, not the handful of candidate positions compared above — and compares it against every word in the vocabulary to produce the next-token scores.

![The generation loop: the prefix becomes token embeddings plus position, passes through repeated Transformer blocks, and the language-model head scores the final position's vector to give next-token probabilities. A decoding method outside the model picks a token, which is appended to the prefix before the loop repeats.](../resources/next-token-loop.svg)

The **causal mask** prevents a position from attending to tokens that come after it ([slide 37](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=37)). During next-token prediction, the model must not peek at future tokens. The course also uses the word *mask* for two other mechanisms, Lecture 6's observation masking and Lecture 11's loss mask, which do different jobs. See [how the three masks differ](../concepts/agent-trajectories-and-loss-masking.md#three-masks-do-different-jobs).

Asked why the mask is necessary, the lecturer explains that at training time the whole sequence is known, but at inference the model cannot condition on tokens that have not been generated yet. Without the mask, the prediction for the token after "The" would already be conditioned on "class"; the mask keeps training and generation the same ([lecture video, 23:27](https://youtu.be/Vr1NzH8bT44?t=1407)). A follow-up question asked why positional embeddings are still needed when the mask already follows token order. The lecturer answers that without them the model would not know that "was" came before "class" ([lecture video, 24:18](https://youtu.be/Vr1NzH8bT44?t=1458)). Another person in the room added that, without positional embeddings, the mask is the only place order information enters the network, but so little that networks generally do not pick it up: the model would have to work out each token's position by a kind of counting across the sequence, whereas a positional embedding simply supplies the position ([lecture video, 25:24](https://youtu.be/Vr1NzH8bT44?t=1524)).

**Multi-head attention** repeats the attention calculation with different learned projections, then combines their outputs ([slides 44-49](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=44)). This gives the model multiple ways to relate tokens, without requiring us to prescribe what each head should learn.

A Transformer block also includes a feed-forward network, layer normalization, and residual connections; the lecture stacks the blocks many times before the language-model head ([slides 50-59](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=50)). Attention is central, but it is not the entire model.

### What softmax does in attention

**Softmax** turns scores into positive weights that add up to 1. For example, scores of `2`, `1`, and `0` become weights of about `0.67`, `0.24`, and `0.09`. In attention, these weights control how much information to take from each eligible token. The same mathematical operation appears again at the language-model head, but there it turns *vocabulary scores* into *next-token probabilities*. Attention weights and next-token probabilities answer different questions.

### Why context length changes the cost

For a sequence of `n` tokens, **full softmax attention** compares positions across the sequence. Its attention work grows quadratically with sequence length during processing of the whole sequence, `O(n^2)` ([slides 61 and 87](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=61)). Unlike recurrent models, its training-time operations across positions can be parallelized efficiently on GPUs ([slide 61](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=61)). During autoregressive generation, implementations can reuse previously computed keys and values in a **KV cache**; that cache grows with the context length ([slide 87](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=87)).

The lecture then introduces **linear attention** ([slides 63-83](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=63)). Why does it change softmax? In standard attention, the softmax weighting for a query depends on its comparisons with the eligible keys. That prevents the simple regrouping that would let us summarize all earlier keys and values once in a fixed-size state. Linear-attention methods use a different weighting calculation so the operations can be regrouped: earlier tokens update a running state, and a new token reads that state instead of comparing directly with every earlier token. This can make attention work scale linearly with sequence length and keep the state at constant size, rather than growing a full-attention KV cache ([slides 83 and 87](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=83)). The slides call this "dropping softmax," but working linear-attention designs need their own weighting and normalization rules; simply deleting softmax from a Transformer is not a drop-in optimization.

That compression has a cost. With full attention, a new token can directly refer to earlier tokens; with linear attention, it reads a compressed representation of them. The lecture shows a long-context performance gap ([slide 84](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=84)) and then **hybrid** designs that combine full and linear attention ([slides 86-90](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=86)). The point is a trade-off, not that one architecture always wins.

### Context windows are not the same as usable memory

The [context-length note (slide 85)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=85) emphasizes that position handling and training affect how well a model uses long inputs. A system may technically accept a long context yet still struggle to retrieve or apply a detail buried within it. Practical context limits also depend on a model's configuration and serving setup. For agents, this matters because tool results, logs, and prior steps can make the input very long; **capacity**, **cost**, and **effective use of the information** are separate questions.

The key architectural contrast is:

| | Full softmax attention | Linear attention |
| --- | --- | --- |
| Earlier context | Direct access to prior token representations | Access through a compressed running state |
| Whole-sequence attention work | `O(n^2)` in sequence length | `O(n)` in sequence length |
| Generation-time memory in the slides' comparison | KV cache grows with context | State size stays constant |
| Main tension | More expensive as context grows | Compression can make long-range detail harder to use |

### Why these foundations matter for agents

Agents sit near the top of the LLM stack, but their design still depends on the model underneath. [Slide 91](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=91) connects these foundations to four concerns:

- **Long contexts:** Agent histories can become extremely long, making context handling an architectural concern.
- **Inference efficiency:** The cost of processing context and generating tokens matters when designing agentic systems.
- **Model selection:** Understanding architectures helps us choose a model suited to the application.
- **Harness design:** Build the surrounding tools, context management, and control flow around the chosen model's strengths and weaknesses.

Parts 1–2 therefore give us a basis for choosing the model and designing the system around it.

**Learning check:** Why might an agent that reads a long tool-result history care about both the model's context-window size and its attention architecture?

## Part 3: Language model training (slides 92-118)

### How does a model learn from text?

Part 1 described **generation**: the model predicts next-token probabilities, and a decoding method chooses a token. During basic language-model **training**, we already know the next token from the training text. We compare the model's predicted probability for that actual token with what happened, then adjust the model's weights to make the prediction better. The slides use "The class was about how agents work..." as an example: after "The class was about," the actual next token is "how" ([slides 93-100](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=93)).

The error measure is called **loss**. For one correct next token, its cross-entropy loss is the negative log of the probability the model assigned to that token. A high probability means a small loss; a low probability means a large loss. Training minimizes this loss over many token positions and examples. Unlike generation, this learning step uses the known text as the target; it does not need to sample a continuation to find out which token came next.

**Arithmetic note:** [Slide 99](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=99) shows `-log(0.0124) = 1.907`. That number uses base-10 logarithms. Cross-entropy is commonly reported with the natural logarithm, for which `-ln(0.0124)` is about `4.39`. The lesson is the same: assigning little probability to the actual next token incurs a larger loss.

**Practical extension:** Continue with the [training dry run](02b-inference-and-training-dry-run.md#3-training-where-do-those-probabilities-come-from) for shifted targets and causal masking, followed by two hand-calculated rounds of loss, backpropagation, and parameter updates in a small teaching network.

### Pretraining: learning from a broad data mix

**Pretraining** applies that prediction task at large scale to a broad mixture of text ([slides 101-107](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=101)). The lecture emphasizes that the raw material is not simply poured into the model. Its [data pipeline (slide 102)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=102) extracts text, identifies language, applies rule-based and quality filters, and removes duplicates before producing training data. The [data examples (slide 105)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=105) illustrate how varied the sources can be.

**Data mixing** asks how much of each source or domain to include ([slide 107](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=107)). That choice helps determine what the model sees often enough to learn. Model architecture and training algorithm matter, but the composition and quality of the data are also design decisions.

Asked whether pretraining will run out of good data, the lecturer notes that open models today are typically pretrained on no more than roughly 36 trillion tokens, while trillions of tokens are generated every day, so generating all pretraining data synthetically is already feasible ([lecture video, 51:14](https://youtu.be/Vr1NzH8bT44?t=3074)). The lecturer does not recommend it, because the diversity of the internet is its strength, and thinks it potentially true that we will eventually saturate what the internet can offer and rely on methods such as RL to push models further ([lecture video, 51:31](https://youtu.be/Vr1NzH8bT44?t=3091)).

### Midtraining: shifting toward target domains

The lecture uses **midtraining** for a later phase that changes the training-data mix toward target domains such as code or mathematics ([slides 108-111](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=108)). It still resembles continued language-model pretraining, but the examples are more deliberately aligned with capabilities we want. The slides argue that bringing target-domain material into this phase can help before instruction-focused posttraining. Think of it as changing *what the model practices on*, not yet teaching it to follow a chat instruction format.

### Posttraining: shaping useful behavior

**Posttraining** moves from broad text prediction toward behavior we want from an assistant ([slides 112-116](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=112)):

| Method | Beginner-friendly meaning | What the slides emphasize |
| --- | --- | --- |
| [Instruction fine-tuning (PDF page 113)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=113) | Train on examples of instructions paired with useful responses. | Helps the model respond to requests rather than only continue arbitrary text. |
| [Learning from human preferences (PDF page 114)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=114) | Have people compare responses, then use those judgments to improve the model. | The example pipeline trains a reward model from comparisons and uses reinforcement learning to optimize the policy. |
| [Reinforcement learning with verifiable rewards (PDF page 116)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=116) | Reward outputs that pass an explicit check. | Unit tests, formal proofs, exact matches, and system state can provide checks, especially for code or math. |

Feedback quality is a limitation, not a footnote. The [human-feedback slide (slide 115)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=115) notes inconsistent annotators, differing preferences, incentives toward sycophancy or unwarranted authority, and ethical issues in sourcing the data. Verifiable rewards avoid some ambiguity, but the **verifier** must check what we actually care about. Passing a weak test is not the same as solving the real task.

The lecturer illustrates the first problem with their own studies on personalization: a person picks one response as better, then, asked the same question a few weeks later, prefers the other one ([lecture video, 45:31](https://youtu.be/Vr1NzH8bT44?t=2731)). On sourcing, the lecturer says annotators in very low-income areas were paid little to look at disturbing data, and that the working hours of some data workers are still not great ([lecture video, 46:25](https://youtu.be/Vr1NzH8bT44?t=2785)).

Asked how pretraining, midtraining, and posttraining differ, the lecturer calls it "a very vibes thing": the learning-rate cooldown may change, but mostly the data distribution changes ([lecture video, 51:54](https://youtu.be/Vr1NzH8bT44?t=3114)). As it was described to the lecturer, the stages differ in how well you know the data. In pretraining you do not really know what is in it. In midtraining you have a sense of it (for example, that it contains some good math) and look at samples, but volume still matters. In posttraining you know exactly what you are training on ([lecture video, 52:13](https://youtu.be/Vr1NzH8bT44?t=3133)).

![Three training stages: pretraining on a broad, filtered, deduplicated text mix; midtraining, where the mix shifts toward target domains such as code or math; and posttraining, which shapes behavior with instruction tuning, human preferences, and verifiable rewards. A bar underneath shows how well you know the data, from not really to exactly.](../resources/lecture-02/training-stages.svg)

*Drawn for this guide from [slides 101-116](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=101) and the lecturer's answer above.*

### Training for agent tasks

The lecture closes this section with [SWE-Smith (slides 117-118)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=117), an example of producing software-engineering task instances from real repositories and tests. The [pipeline diagram (slide 117)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=117) shows environment creation, task generation, and verified tests. For agent training, the examples and checks need to reflect interaction with an environment, not just a polished final answer. This is the lecture's example of agent-specific training; it does not imply that every agent builder needs to train a model.

[![SWE-smith pipeline from real repositories through environment creation and task generation to verified task instances](../resources/lecture-02/swe-smith-figure-2.png)](../resources/lecture-02/swe-smith-figure-2.png)

*Figure 2 from [SWE-smith](https://arxiv.org/abs/2504.21798) by John Yang et al., also shown on [slide 117](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=117). Cropped from the paper; [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).*

Answering a student question, the lecturer adds two points about training. The first is **long-context extension**: models are pretrained on a certain sequence length, and training is extended to longer documents because the positional embeddings must be trained for long contexts ([lecture video, 49:25](https://youtu.be/Vr1NzH8bT44?t=2965); compare [context windows and usable memory](#context-windows-are-not-the-same-as-usable-memory)). The second is **RL environments**: many companies now produce environments like the one on slide 117, either by hiring people or by creating high-quality synthetic data from repositories, and the result can be used to evaluate a model or to train it; the lecturer calls this a very lucrative business ([lecture video, 49:50](https://youtu.be/Vr1NzH8bT44?t=2990)). Code is by far the easiest and most common domain for them ([lecture video, 50:31](https://youtu.be/Vr1NzH8bT44?t=3031)).

**Learning check:** What is the difference between using a known next token as a training target and choosing a next token during generation? How do pretraining, midtraining, and posttraining change the data or feedback the model learns from?

## Part 4: Language model inference (slides 119-148)

### What happens when we ask a model to respond?

**Inference** means using a trained model to produce an output; its weights are not being updated for this request. The lecture divides a request into two phases ([slides 120-135](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=120)):

| Phase | What happens | What the user notices |
| --- | --- | --- |
| **Prefill** | The model processes the input prompt and prepares information needed for generation, including attention keys and values for a KV cache. The prompt's token positions can be processed together. | A long prompt can increase the wait before the first output token. |
| **Decode** | The model produces output tokens one after another, using earlier tokens and the cache. Each new token depends on the tokens already generated. | The speed at which the response appears after it starts. |

The [timeline (slide 123)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=123) shows the prompt processed in prefill, followed by successive decode steps. The [KV-cache diagram (slide 133)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=133) shows the stored keys and values. The [metrics slide (slide 135)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=135) names **time to first token** and **time per output token**. These measure different parts of the experience: a model can start slowly yet stream quickly, or start quickly yet generate slowly.

![Prefill processes the prompt tokens The, quick, brown, fox together and caches their keys and values, producing the first token, jumps. Decode then feeds each new token back in, one per step, to produce over and so on. On the timeline, prefill is a solid stretch measured as time to first token, followed by decode steps measured as time per output token.](../resources/lecture-02/prefill-and-decode.svg)

*Redrawn from the prefill and decode diagram on [slide 123](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=123) and the metrics timeline on [slide 135](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=135).*

Three similar terms now have different jobs: a **decoder-only Transformer** is a model architecture (Part 2); a **decoding method** chooses tokens from probabilities (Part 1); the **decode phase** is the token-by-token portion of inference.

### Why the two phases have different performance limits

The [roofline slides (122 and 134)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=122) compare computation with the cost of moving data to and from memory. In the lecture's simplified picture, prefill often makes good use of parallel GPU computation and can be **compute-bound**; one-token-at-a-time decode often spends relatively more time moving model data and can be **memory-bandwidth-bound**. The balance depends on the model, hardware, batch size, and request shape. This is why making a prompt shorter and making output tokens cheaper are related but different optimizations.

The [KV-cache diagram (slide 133)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=133) connects this to Part 2: keeping earlier keys and values avoids recomputing them for each new token. The cache saves work but consumes memory as the context grows.

### Getting tokens out faster: speculative decoding

In **speculative decoding**, a smaller or faster *draft model* proposes several tokens, and the *target model* checks them together ([slides 136-137](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=136)). Accepted draft tokens let the system advance multiple positions with fewer sequential target-model calls. If proposals are often rejected, the drafting and checking overhead can erase the speedup. The lecture shows that acceptance rates vary by domain; more predictable continuations can be easier to draft successfully. With the appropriate acceptance procedure, this is a speed technique that preserves the target model's output distribution, not a way to make the target model reason better.

![A draft model proposes upon, a, time, there one token at a time after Once. The target model checks all four in one pass, accepting upon, a, and time and rejecting there.](../resources/lecture-02/speculative-decoding.svg)

*Redrawn from the diagram on [slide 136](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=136).*

### Spending more computation on an answer

The rest of the section is about **inference-time (test-time) scaling**: using more computation *during a request*, without changing the model's weights ([slides 138-148](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=138)). The lecture gives several approaches:

- **Chain-of-thought and reasoning models:** Allocate room for intermediate reasoning before a final answer ([slides 139-144](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=139)). The jacket example on [slide 140](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=140) shows a reasoning path correcting the mistaken idea that a 25% increase and a 25% discount cancel: `$80 * 1.25 * 0.75 = $75`. A higher reasoning-effort setting may use more tokens and time; it is a budget choice, not a correctness guarantee.
- **Repeated sampling with a verifier:** Generate multiple candidate answers, then use a check such as unit tests or a proof checker to select a valid one ([slides 145-146](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=145)). This has two separate hurdles: generate at least one good candidate, then identify it reliably.
- **Self-consistency without an external verifier:** Sample several reasoning paths and aggregate their final answers ([slides 147-148](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=147)). Agreement can help, but several paths can share the same mistake; a majority vote is not independent evidence from the outside world.

How is a reasoning-effort setting trained? [Slide 144](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=144) shows two schemes. For Inkling (Thinking Machines), the lecturer explains that the model is trained with verifiable rewards, and the number of tokens it used is penalized differently for low, medium, and high effort, so the model learns to generate less when the setting is low ([lecture video, 1:02:34](https://youtu.be/Vr1NzH8bT44?t=3754)). For Kimi K3 (Moonshot), the slide gives a reward of 1 for a correct answer, 0 for a wrong one, and -1 for a wrong answer that exceeds the budget ([lecture video, 1:03:09](https://youtu.be/Vr1NzH8bT44?t=3789)). The lecturer reads this as: a model that will be right can go a little over budget, but a model that will be wrong had better not ([lecture video, 1:03:26](https://youtu.be/Vr1NzH8bT44?t=3806)). Kimi K3 then trains nine teacher models, one per effort level for each of three domains (general task, general agent, and coding agent), and distills them into the one student model that is released ([lecture video, 1:03:34](https://youtu.be/Vr1NzH8bT44?t=3814)).

**Practical extension: self-consistency is not attention over reasoning paths.** Both ideas combine several signals into one output, which invites the analogy, but they act on different objects by different mechanisms. [Self-attention](#what-attention-does) operates within each model [forward pass](../concepts/forward-and-backward-pass.md), that is, within each next-token step of the loop drawn above: learned query, key, and value projections turn relevance scores between *token positions* into weights, and the position's new vector is the weighted sum of value vectors. Given fixed weights and input it is deterministic, it is repeated in every block, and it is part of the model. Self-consistency aggregates final answers from multiple complete sampled generations: the same model is sampled several times, each sample is a whole reasoning path made of many such steps, and only the final answers are compared, usually by majority vote. It is stochastic, changes no model weights, and is imposed at decoding time. What it offers is variance reduction across samples from one model; as the bullet above notes, the paths can still share the same mistake, so agreement is not independent evidence. The softmax in attention normalizes weights so that information from earlier tokens is mixed in proportion, not so that candidate answers are counted, so attention does not already encode a vote. For an agent the two address different failure modes: attention and [usable context](../concepts/attention-and-usable-context.md) govern whether the relevant evidence reaches the decision at all; self-consistency governs how much the decision varies once the context is fixed. Neither supplies an observation the agent did not have, which is what separates both from a tool call. This reading is an interpretation of the lecture's two sections side by side, not a claim the slides make.

For agents, these choices affect both **latency** and **quality**. A long tool-result history raises prefill and cache costs; a long response or many agent steps multiply decode time. Extra reasoning or repeated attempts can help difficult decisions, but each call adds time and cost. These are design implications from the lecture, not a claim that one setting works for every agent task.

**Learning check:** If an agent is slow to produce its first token, which phase would you investigate first? If it starts quickly but generates slowly, which phase would you investigate? Why is sampling five answers different from making one answer generate faster?

## Part 5: LLMs for agents (slides 149-173)

### Structured I/O: a contract between components

An agent connects a model to tools, data, and other software. These pieces need a **shared contract** for exchanging information ([slides 151-152](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=151)). If a tool expects `service_id` and `time_range`, a free-form sentence is harder to use reliably than a response with named, typed fields. Structure makes the output easier for code to parse and validate; it does not, by itself, make the values correct.

The lecture shows several ways to narrow what the model may produce:

| Approach | What it constrains | Example in the slides |
| --- | --- | --- |
| **Constrained decoding** | Which tokens may be emitted next, so the result follows a required format or grammar. | SGLang uses finite-state machines to guide structured generation ([PDF pages 153-154](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=153)). |
| **Typed input/output signatures** | Names and types of fields the model is asked to fill. | A DSPy signature asks for `name`, optional `email`, and an `intent` from specified choices ([PDF pages 155-156](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=155)). |
| **Classification** | Which label or action may be selected from a defined set. | A classifier maps an input representation to labels; the "system one" example scores adaptable action candidates ([PDF pages 157-158](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=157)). |

On the System One example, the lecturer cautions that the company behind the recent interest in these models is secretive about its method, and that the public example shown on slide 158 may or may not resemble what the company does ([lecture video, 1:08:28](https://youtu.be/Vr1NzH8bT44?t=4108)).

These are different levels of control. A typed prompt tells the model what shape to produce; constrained decoding restricts generation itself to a valid shape; a classifier selects among candidates instead of writing arbitrary text. The [tool-calling examples (slide 159)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=159) show why this matters when a model's output requests an operation. Even a perfectly formed tool call can choose the wrong tool or fill a parameter incorrectly, so the surrounding system still needs validation.

### Context engineering: choosing what the model sees

**Context** is the information sent with a request. For an agent, that can include the system prompt, message history, memories, tool results, and attached files ([slides 160-162](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=160)). Context engineering is the ongoing choice of *which* of those items to include, *when* to include them, and *how* to keep them usable as the task develops. The [diagram on slide 161](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=161) contrasts a single-turn prompt with an agent context assembled from many possible sources.

Why not include everything? The [context-rot slides (163-164)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=163) illustrate that longer inputs can make it harder for models to find and combine relevant details, even when those details fit within the advertised context window. The lecturer's example is OOLONG, a long-context benchmark in which the model must, for instance, look through many news articles and count them to answer whether more were about the economy in September or August ([lecture video, 1:11:42](https://youtu.be/Vr1NzH8bT44?t=4302)). On [slide 164](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=164), the lecturer points to Gemini (gemini-2.5-pro), which scores close to 0.9 with a short context and few documents but falls to roughly 0.1 as documents are added, and concludes that we do not want to put everything into the context ([lecture video, 1:12:20](https://youtu.be/Vr1NzH8bT44?t=4340)). More material also costs time and tokens. The lecture offers practical ways to manage this ([slides 165-171](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=165)):

- **Avoid bloat:** Give the model the tools and instructions it needs for this task; retrieve relevant files or memories instead of loading all of them ([slides 166-167](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=166)). In the harness comparison on slide 166, which Lecture 5 discusses as [the harness can change the result](05-frameworks-and-orchestration.md#the-harness-can-change-the-result), Pi, with only read, write, edit, and bash, has the highest or tied-highest success rate for every model shown except Claude Fable 5, which the lecturer takes as evidence that a focused context can be all you need ([lecture video, 1:12:55](https://youtu.be/Vr1NzH8bT44?t=4375)).
- **Add context sequentially:** Keep an unchanged prefix where possible so the serving system can reuse cached computations. In the slides' example, inserting text before previously cached tokens changes their positions and invalidates that cache ([slides 168-169](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=168)). This is a performance consideration, not a reason to omit information the task requires.
- **Evaluate the choice:** Test whether a context change actually improves task outcomes, rather than assuming a longer or shorter prompt is better ([slide 170](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=170)).
- **Compact carefully:** When history becomes too long, decide what must survive in a smaller context. Keeping too much leads to another compaction soon; dropping a critical requirement can change the agent's behavior ([slide 171](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=171)). The lecturer adds the example raised in Lecture 1, where compaction dropped an instruction to confirm before deleting emails and the agent then deleted them ([lecture video, 1:15:32](https://youtu.be/Vr1NzH8bT44?t=4532); see [Lecture 1's account](01-introduction-to-agentic-systems.md#agent-memory)).

![Top: appending a token after The class was about keeps positions 1 to 4 unchanged, so their cached keys and values are reused and only the new token is computed. Bottom: inserting Actually at the start shifts every later token to a new position, so all of them must be recomputed.](../resources/lecture-02/kv-cache-append-vs-insert.svg)

*Redrawn from the "Add sequentially" diagrams on [slides 168-169](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=168).*

The lecture also presents **recursive language models** as a different way to handle very large material: keep the material in an external environment, inspect portions of it, and delegate subquestions instead of placing everything into one model call ([slides 172-173](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=172)). The result shown is one benchmark example, not a guarantee that recursion is best for every task.

**Learning check:** How does constrained decoding differ from a typed signature, and why can a well-formed tool call still be wrong? If an agent compacts its history once it grows too long, what could go wrong, and how would you know whether the compaction helped?

<a id="connection-to-the-alert-investigation-agent"></a>

## Practice connections

**Practical extension:** These cases connect the lecture's context choices to particular systems, without establishing a universal prompt recipe.

| Course idea | Case and evidence | Question to carry into your own system |
| --- | --- | --- |
| Inspect the input the model actually receives. | [Inherited CLI configuration](../field-notes/cli-calls-inherit-user-config.md): a private development setup added personal configuration outside the app's own prompt logs. | Where would you look for context added by the host, and what would you measure before removing it? |
| Select useful context rather than loading everything. | [OpenWrt directory selection](../field-notes/openwrt-directory-selection.md): firsthand use of read/skip instructions, without a controlled comparison. | Could one fixed skip list exclude evidence needed for a different kind of problem? |

Continue with [Context and memory](../STUDY_GUIDE.md#context-and-memory).

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture02.pdf
