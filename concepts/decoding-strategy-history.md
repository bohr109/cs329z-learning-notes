# Decoding strategy history: from beam search to nucleus sampling

**Course source:** [Lecture 2: Decoding is a design choice](../lectures/02-llms-for-builders.md#decoding-is-a-design-choice)

Greedy decoding and beam search are much older than neural language models, but the problem addressed below — beam search producing repetitive, generic text — only drew sustained research attention starting in **2016**, once open-ended generation (story-writing, dialogue) became a common application. For directed generation tasks like translation, where output is tightly scoped by input, the problem is far less visible, which is likely why it took this long to surface. Most of the content below is external research, not course material; citations are given throughout.

## 2016 — Vijayakumar et al., *Diverse Beam Search* [1]
1. **Prior approach:** beam search — greedily retain the top-B highest-probability candidate sequences.
2. **Problem:** the retained candidates are nearly identical to each other, wasting computation and failing to capture a task's inherent diversity.
3. **Proposed solution:** add a diversity-promoting term to the objective, forcing candidates to differ from one another.
4. **Why it works:** explicitly rewarding difference from other candidates forces the search to explore different possibilities instead of clustering around one local optimum.
5. **Remaining limitation:** still a patch within the beam-search framework, not a different token-selection logic.

## 2017 — Shao et al., *Generating High-Quality and Informative Conversation Responses with Sequence-to-Sequence Models* [2]
1. **Prior approach:** beam search with MAP-decoding.
2. **Problem:** on dialogue generation, this produces short, generic responses — incoherent ("The sun is in the center of the sun"), redundant ("i like cake and cake"), or contradictory ("I don't own a gun, but I do own a gun"); beam search yields low-diversity beams even with many beams.
3. **Proposed solution:** (1) rerank segment-by-segment to inject diversity earlier; (2) replace deterministic MAP-decoding with **sampling**.
4. **Why it works:** if the model has genuinely learned the response distribution, sampling — rather than always taking the single highest-probability choice — produces more varied responses.
5. **Remaining limitation:** the sampling scheme is still paired with a complex segment-by-segment reranking process, not a simple rule.

## 2018 — Fan, Lewis & Dauphin, *Hierarchical Neural Story Generation* (top-k) [3]
1. **Prior approach:** beam search (even with diversity penalties, still a "keep the best candidates" logic).
2. **Problem:** prone to producing common phrases and repetitive text from the training set.
3. **Proposed solution:** **top-k sampling** — randomly sample only from the k highest-probability candidates.
4. **Why it works:** sampling introduces randomness that breaks the repetitive loop caused by always taking the "safest" choice.
5. **Remaining limitation:** k is fixed and does not adapt to the shape of the probability distribution.

## 2019 — Holtzman et al., *The Curious Case of Neural Text Degeneration* (top-p) [4]
1. **Prior approach:** top-k sampling, always drawing from a fixed-size candidate set.
2. **Problem:** when the distribution is flat, a small k discards reasonable options; when it is peaked, a large k admits unreasonable ones.
3. **Proposed solution:** **nucleus (top-p) sampling** — use a cumulative-probability threshold p to size the candidate set dynamically.
4. **Why it works:** the candidate-set size automatically adapts to the shape of the distribution.
5. **Remaining limitation:** this is purely an inference-time fix; it does not address why the model is biased toward repetitive text in the first place — the authors note future work should combine training-time and inference-time solutions, pointing to Welleck et al. (2020) as an early example.

## Not yet covered (known to exist, not verified for this page)

- Welleck et al. 2020 — a training-time fix (unlikelihood loss), named directly by Holtzman et al. 2019
- Contrastive search (~2022), typical sampling (~2022)
- Practical techniques commonly used in production (repetition/frequency penalties, more recent min-p sampling, etc.)

## Check your understanding

An agent generates a short factual answer versus an open-ended story. Would you expect top-p sampling to matter equally for both? Why or why not?

## References

1. Vijayakumar, A. K., et al. (2016). Diverse Beam Search: Decoding Diverse Solutions from Neural Sequence Models. arXiv:1610.02424.
2. Shao, L., et al. (2017). Generating High-Quality and Informative Conversation Responses with Sequence-to-Sequence Models. EMNLP 2017. arXiv:1701.03185.
3. Fan, A., Lewis, M., & Dauphin, Y. (2018). Hierarchical Neural Story Generation. arXiv:1805.04833.
4. Holtzman, A., Buys, J., Du, L., Forbes, M., & Choi, Y. (2020). The Curious Case of Neural Text Degeneration. ICLR 2020. arXiv:1904.09751.
