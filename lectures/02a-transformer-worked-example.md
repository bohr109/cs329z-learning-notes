# Lecture 2 companion: From input tokens to the next token

**Practical extension.** The sentence comes from Lecture 2. The token embeddings, position vectors, and projection rules are made up for this hand calculation. All resulting scores and probabilities belong to this toy model. We trace one attention head and its residual step in one block. [Sentence, PDF p. 8](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=8) · [Transformer blocks, PDF pp. 50–60](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=50)

**Reading time:** about 5 minutes.

## 1. Start with a sentence from the lecture

Take **“The class was about agents.”** and give the model **`The class was about`**. Treat each word and the period as one token.

## 2. Add token and position vectors

Add the token embedding and position vector element by element to get the input row. [Lecture 2, PDF pp. 28–31](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=28) · [Original Transformer paper, §3.5](https://papers.nips.cc/paper_files/paper/2017/file/3f5ee243547dee91fbd053c1c4a845aa-Paper.pdf#page=5)

| Position and token | Token embedding | Position vector | Sum |
| --- | ---: | ---: | ---: |
| 1 · `The` | `[0, 1]` | `[0, 0]` | `[0, 1]` |
| 2 · `class` | `[1, 0]` | `[1, 0]` | `[2, 0]` |
| 3 · `was` | `[-1, 1]` | `[1, 1]` | `[0, 2]` |
| 4 · `about` | `[1, -1]` | `[0, 2]` | `[1, 1]` |

## 3. Use Q, K, and V to read the prefix

In this example, Q is the second coordinate, K is the first, and V is the whole row. The last token, `about`, has **Q = 1** and can read all four positions. Multiply its Q by each K and apply softmax to the scores. The dot-product scale is `sqrt(1) = 1` here. [Lecture 2, PDF pp. 33–40](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=33)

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

In the output layer, use the first number as the logit for `agents`, the second for `.`, and 0 for each of the other four tokens. Apply softmax at temperature 1.

| Vocabulary candidate | Logit | Next-token probability |
| --- | ---: | ---: |
| `agents` | 2.445 | 58.0% |
| `.` | 1.472 | 21.9% |
| `The`, `class`, `was`, `about` | 0 each | 5.0% each |

Greedy decoding chooses **`agents`**. The first softmax distributed weight over **visible positions**. This second one distributes probability over **vocabulary candidates**. [Lecture 2, PDF pp. 18–22](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=18) · [Lecture 2, PDF pp. 50–60](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=50)

## 5. Reuse the cached keys and values

**Prefill** saves the prompt's four pairs of K and V. Once `agents` is chosen, its embedding `[-1, 2]` and position vector `[1, 2]` sum to `[0, 4]`. This new row gives **Q = 4**, K = 0, and V = `[0, 4]`.

`agents` scores `4 × 2 = 8` against the same cached K for `class`. Use the four cached pairs and the new pair to compute attention, then store the new pair for the next step. Repeating step 4 gives logits of about **4.020 for `.`** and **1.980 for `agents`**, so greedy decoding chooses the period.

**Why can the first token take longer?** All four uncached prompt tokens go through the model before `agents` can be chosen. Building the KV cache is part of that pass, along with attention and the rest of each block. [Prefill and decode, PDF p. 123](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=123) · [KV cache and latency, PDF pp. 133–135](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=133) · [Prefill, decode, and the KV cache](../concepts/prefill-decode-and-kv-cache.md)

**Check your understanding.** When you append `agents`, whose Q is used to predict the period? Which K and V can be read from the cache?
