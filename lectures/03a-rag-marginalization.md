# Marginalizing over retrieved passages

**Contributor:** [@Lung-Yu](https://github.com/Lung-Yu)
**Course connection:** [Lecture 3, PDF pages 16-17][lecture-slides]; [Lecture 3: What the original RAG formulation adds](03-rag-and-agents.md#what-the-original-rag-formulation-adds).
**Main paper:** Lewis et al., [*Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks*][rag-paper], NeurIPS 2020.

Slide references below use PDF page numbers.

**Reading time:** about 5 minutes.

## The question

The original RAG model sums over the top-K retrieved passages ([PDF page 16][p16]) and is trained to minimize the negative marginal log-likelihood of correct answers ([PDF page 17][p17]). No training example says which passage is correct. How does this objective still teach the retriever which passages help? And what does a system give up when it instead puts all top-K passages into one prompt?

## Summing out the passage

Slide 16 combines the retriever `p(z | x)` and the generator `p(y | x, z)` as:

```text
p(y | x) ≈ Σ_{z ∈ top-K} p(z | x) · p(y | x, z)
```

In the slide's words: "Weight each passage's answer by how likely the retriever rates that passage."

**Practical extension: a worked example.** For the lecture's office-hour question ([PDF page 10](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=10)), suppose K = 3 and each cell holds `p(z | x) · p(y | x, z)` for two candidate answers. For simplicity, passage 2 gives "Wednesday" no probability and passage 3 gives "Thursday 9am" none.

| Passage `z` (weight `p(z \| x)`) | "Thursday 9am" | "Wednesday" |
| --- | --- | --- |
| Passage 1 (0.6) | 0.6 × 0.7 = 0.42 | 0.6 × 0.3 = 0.18 |
| Passage 2 (0.3) | 0.3 × 0.5 = 0.15 | 0 |
| Passage 3 (0.1) | 0 | 0.1 × 0.9 = 0.09 |
| **Margin: `p(y \| x)`** | **0.57** | **0.27** |

Each column sum, written in the table's margin, is that answer's total probability. The passage is summed out; only the answer remains. The remaining 0.16 goes to answers not listed. **Hard selection** would answer from passage 1 alone; marginalization keeps passage 3's support for "Wednesday" in the total.

## Why the retriever learns without passage labels

The paper trains on question-answer pairs "without any direct supervision on what document should be retrieved" ([Lewis et al., Section 2.4][rag-paper-pdf]). It also limits what is trained: rebuilding the index is costly, so the passage encoder and index stay fixed, and only the question encoder and the BART generator are fine-tuned. The retriever learns by changing how questions are encoded, not by moving passages.

**Practical extension: where the signal comes from.** This derivation is not on the slides. Treat `p(z | x)` as a softmax of the retriever scores `s_z` over the K passages. For the loss `L = −log p(y | x)`:

```text
∂L / ∂s_z = p(z | x) − p(z | x, y),   where p(z | x, y) = p(z | x) · p(y | x, z) / p(y | x)
```

The second term is the **posterior**: how much passage `z` explains the correct answer once that answer is known. Gradient descent raises any passage whose posterior exceeds the retriever's weight and lowers the others.

Suppose the training label in the example is "Wednesday", so the model is currently wrong. Then `p(y | x) = 0.27`, and the posteriors are about 0.67, 0, and 0.33. Against weights of 0.6, 0.3, and 0.1, passage 3 rises most, passage 2 falls, and passage 1 barely moves. The answer revealed which passages supported it. Under hard selection, the loss would contain only passage 1, and nothing would push passage 3 up.

The same formula sets a limit: only the retrieved passages receive a direct learning signal from this example, so missed evidence cannot directly teach the retriever why it would help. The question encoder is shared, so its updates still shift the scores of passages outside the top K, and those passages can enter later retrieval results. The paper starts from a pre-trained DPR retriever ([Section 2.2][rag-paper-pdf]). Its ablation supports learned retrieval: freezing the retriever lowers Natural Questions exact match on the dev set from 44.0 to 41.2 for RAG-Sequence and from 43.5 to 37.8 for RAG-Token ([Table 6][rag-paper-pdf]).

## RAG-Sequence versus RAG-Token

Slide 16 names two variants. The paper's formulas differ only in the order of the sum and the product ([Section 2.1][rag-paper-pdf]):

```text
RAG-Sequence:  p(y | x) ≈ Σ_z p(z | x) · Π_i p(y_i | x, z, y_<i)
RAG-Token:     p(y | x) ≈ Π_i Σ_z p(z | x) · p(y_i | x, z, y_<i)
```

| | RAG-Sequence | RAG-Token |
| --- | --- | --- |
| **Passage use** | One passage supports a whole answer; the K answers are then weighted. | Each token can draw on a different passage. |
| **Decoding** | A beam search per passage, then scoring across passages ([Section 2.5][rag-paper-pdf]). | One standard beam search. |

## Practical extension: what changes with hosted models

Exact marginalization needs `p(y | x, z)` for every passage: one generator pass each, plus the ability to score a whole answer. Many hosted chat APIs return generated text and, at most, log probabilities for the tokens they generate, so this is often unavailable. A common design sends all top-K passages in one prompt and calls the model once. Three things change:

- The model reads the passages together instead of answering under each one.
- Retriever probabilities no longer weight the result. Passage order and placement do, and a useful passage can be overlooked in a long prompt ([Lecture 3: lost in the middle](03-rag-and-agents.md#part-5-where-rag-fails-pdf-page-63)).
- The retriever and generator are no longer trained together, so the signal described above never reaches the retriever.

Calling the model once per passage and weighting the answers by retrieval score recovers part of the effect. It requires K generator calls; total cost depends on input and output lengths and pricing.

## Check your understanding

1. With the training label "Wednesday", what signal reaches passage 3 under hard top-1 selection, and under marginalization?
2. A system sends its top 5 passages in one prompt. Which quantity from the slide 16 formula does it no longer use, and what decides each passage's influence instead?

## Sources

- [Lecture 3 slides][lecture-slides], PDF pages 10 and 16-17.
- Lewis, P., Perez, E., Piktus, A., Petroni, F., Karpukhin, V., Goyal, N., Küttler, H., Lewis, M., Yih, W., Rocktäschel, T., Riedel, S., and Kiela, D., "[Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks][rag-paper]," NeurIPS 2020. Sections 2.1-2.5 and Table 6 are cited from [arXiv v4][rag-paper-pdf].

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=16
[p16]: https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=16
[p17]: https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=17
[rag-paper]: https://arxiv.org/abs/2005.11401
[rag-paper-pdf]: https://arxiv.org/pdf/2005.11401v4
