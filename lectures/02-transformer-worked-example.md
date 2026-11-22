# Lecture 2 companion: From input tokens to the next token

**Practical extension.** Follow one sentence through a small decoder-only Transformer. The sentence comes from the lecture. The vectors and weights are made up for hand calculation. This example uses two numbers per token and one attention head, and follows the attention and residual steps of one block. A full Transformer stacks blocks that also include feed-forward networks and normalization. [Sentence, PDF p. 8](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=8) · [Transformer blocks, PDF pp. 50–60](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=50)

## 1. Start with a sentence from the lecture

The full sentence is **“The class was about agents.”** Give the model only **`The class was about`** and predict what follows. Here we treat each displayed word and the period as one token.

```text
The | class | was | about  →  predict agents
The | class | was | about | agents  →  predict .
```

## 2. Add token and position vectors

Each position starts with a token embedding from a lookup table. Add its position vector, element by element. The resulting row goes into the Transformer. [Lecture 2, PDF pp. 28–31](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=28) · [Original Transformer paper, §3.5](https://papers.nips.cc/paper_files/paper/2017/file/3f5ee243547dee91fbd053c1c4a845aa-Paper.pdf#page=5)

| Position and token | Token embedding | Position vector | Sum |
| --- | ---: | ---: | ---: |
| 1 · `The` | `[0, 1]` | `[0, 0]` | `[0, 1]` |
| 2 · `class` | `[1, 0]` | `[1, 0]` | `[2, 0]` |
| 3 · `was` | `[-1, 1]` | `[1, 1]` | `[0, 2]` |
| 4 · `about` | `[1, -1]` | `[0, 2]` | `[1, 1]` |

## 3. Use Q, K, and V to read the prefix

Each row produces a **query (Q)** for comparing, a **key (K)** to compare against, and a **value (V)** to mix into the output. The model learns the matrices that produce them. For this example, take Q from the second coordinate, K from the first, and V from the whole row.

The last token, `about`, has **Q = 1**. Multiply it by each visible K for a score. With one-dimensional keys, the usual dot-product scale is 1. Softmax turns the scores into weights. Causal attention lets `about` read all four positions, including itself. If we were updating `class`, only `The` and `class` would be visible. [Lecture 2, PDF pp. 33–40](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=33)

| Position `about` can read | K | Score (`Q × K`) | Weight | V |
| --- | ---: | ---: | ---: | ---: |
| `The` | 0 | 0 | 8.26% | `[0, 1]` |
| `class` | 2 | 2 | 61.03% | `[2, 0]` |
| `was` | 0 | 0 | 8.26% | `[0, 2]` |
| `about` | 1 | 1 | 22.45% | `[1, 1]` |

Multiply each V by its weight and add the results:

```text
0.0826 × [0, 1] + 0.6103 × [2, 0] + 0.0826 × [0, 2] + 0.2245 × [1, 1]
≈ [1.445, 0.472]
```

Add this to the original `about` row, `[1, 1]`, to get **`[2.445, 1.472]`**. This addition is the residual step.

## 4. Predict the next token

The output layer uses the final row to score the vocabulary. In this example, let the first number be the logit for `agents`, the second be the logit for the period, and give the four remaining tokens a logit of 0. With temperature 1, softmax gives:

| Vocabulary candidate | Logit | Next-token probability |
| --- | ---: | ---: |
| `agents` | 2.445 | 58.0% |
| `.` | 1.472 | 21.9% |
| `The`, `class`, `was`, `about` | 0 each | 5.0% each |

Greedy decoding chooses **`agents`**. The first softmax distributed weight over **visible positions**. This second one distributes probability over **vocabulary candidates**. [Lecture 2, PDF pp. 18–22](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=18) · [Lecture 2, PDF pp. 50–60](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=50)

## 5. Reuse the cached keys and values

During **prefill**, the model processes the prompt and can save the K and V for all four positions. To continue after choosing `agents`, append it and compute Q, K, and V for **that position**. Give `agents` the embedding `[-1, 2]` and position vector `[1, 2]`. Their sum is `[0, 4]`, so its new Q is 4, its K is 0, and its V is `[0, 4]`.

For example, its score against the cached K of `class` is now `4 × 2 = 8`. The old K is still 2. The new Q is what changed the score. The four earlier positions still see the same prefixes, so their cached K and V are valid. The new K and V join the cache, and the output layer predicts the token **after** `agents`. With the same example weights, the period has the highest score.

**Why can the first token take longer?** Before the first token can be chosen, the model runs the uncached prompt through its layers. That includes building the K and V cache, computing attention, and running the other parts of each block. A longer uncached prompt usually means more work up front. During decode, the model processes the newly added position and reuses the earlier K and V. [Prefill and decode, PDF p. 123](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=123) · [KV cache and latency, PDF pp. 133–135](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=133) · [Prefill, decode, and the KV cache](../concepts/prefill-decode-and-kv-cache.md)

**Check your understanding.** When you append `agents`, whose Q is used to predict the period? Which K and V can be read from the cache?
