# From n-gram lookup to decoder-only Transformers

**Course source:** [Lecture 2: Decoding is a design choice](../lectures/02-llms-for-builders.md#decoding-is-a-design-choice)

Most of the content below is external research tracing the architecture's history, not a summary of course material. Citations are given throughout; see References for full details.

## The deepest root: a communication engineering problem

Shannon was trying to solve a communication engineering problem: how to transmit a message accurately from one point to another over a limited-bandwidth, noisy channel such as a telephone line or telegraph. The problem involved coding, bandwidth, and signal quality — it had nothing to do with "language" at first.

Efficient, accurate transmission turns out to rest on a mathematical question: an efficient coding scheme must first know how much information a message actually carries. If every letter in a text were equally likely and unrelated to the others (pure randomness), each letter would carry the same amount of information and could not be compressed. Real language is not like that — "Q" is overwhelmingly likely to be followed by "U". This statistical regularity means English text is less random than it looks, not because the number of possible combinations is small, but because those combinations are not equally probable.

**Motivation:** Shannon needed a way to concretely demonstrate how much statistical regularity real language has, in order to answer how few bits a message would theoretically need to be encoded with.

**Method:** He constructed a series of successive approximations to English — from random letters, to letters weighted by frequency, to digram structure, to trigram structure — showing that the more preceding context is considered, the closer the generated text gets to real English. This demonstrated that English's statistical structure is real and quantifiable; that quantity later became **entropy**, which is what Shannon actually needed to answer the compression/transmission-efficiency question. *(Author's interpretation, not Shannon's own claim: this "predict the next symbol from preceding context" framework is also the core mechanism of what is now called generative AI.)*

**In one sentence:** To solve the engineering problem of efficient transmission, Shannon needed to quantify the statistical regularity of language, and his method — approximating real language with progressively longer context — accidentally became the common ancestor of every generative language model that followed.

## 2003 — Bengio et al., *A Neural Probabilistic Language Model* [1]
1. **Prior approach:** n-gram lookup tables — record every word combination seen in training data and the probabilities of what follows it.
2. **Problem:** word combinations grow combinatorially; no training corpus, however large, can cover them all, so lookup fails on unseen combinations.
3. **Proposed solution:** replace the lookup table with a neural network. Represent each word as a vector, and predict the next word's probability distribution from the vectors of a fixed window of preceding words.
4. **Why it works:** semantically similar words have similar vectors, so the model can generalize to unseen combinations by vector similarity instead of exact lookup.
5. **Remaining limitation:** still restricted to a fixed-length context window — fine for next-word prediction, but not for tasks like translation, where input and output are sequences of different, unaligned lengths.

**n-gram vs. neural network — both estimate the same thing, just differently:**

| | n-gram lookup | Neural network |
|---|---|---|
| What is being estimated | Probability of the next word given its context | Same |
| How it is estimated | Discrete counting: occurrences ÷ total | Continuous vectors + a trainable function |
| Unseen combinations | No table entry; lookup fails | A probability can still be assigned if the combination is close, in vector space, to something seen |
| What it fundamentally is | Statistical estimation | Statistical estimation (a different implementation) |

## 2013–2015 — Fixed length to variable length: several groups converge on encode/decode

Bengio-style fixed windows cannot handle tasks where input and output are sequences of different, unknown-in-advance lengths. Sutskever et al. name three such tasks directly: **machine translation** (a sentence and its translation rarely align in length), **speech recognition** (an audio stream maps to a transcript with no fixed length relationship), and **question answering** (a question can be short while its answer is long, or vice versa). Two other commonly cited examples, not named in this paper, are **summarization** and **dialogue**.

The papers below are presented in chronological order. They describe several research groups working on closely related ideas within about two years of each other, not a single line of direct inheritance — Sutskever et al.'s own wording for the relationship to the other papers is "closely related to" and "related to," not "based on."

**2013 (October) — Kalchbrenner & Blunsom, *Recurrent Continuous Translation Models* [2]**
A convolutional network represents the source sentence; a recurrent language model generates the translation. The authors report a perplexity, relative to gold translations, more than 43% lower than state-of-the-art alignment-based translation models, and performance matching a state-of-the-art system when rescoring n-best translation lists. Sutskever et al. later describe this paper as the first to map an entire input sentence to a vector.

**2014 (June) — Cho et al., *Learning Phrase Representations using RNN Encoder–Decoder* [3]**
Proposes the RNN Encoder–Decoder: one RNN encodes a variable-length source sequence into a fixed-length vector; another RNN decodes that vector back into a variable-length target sequence. In this paper, the model's output is used only as an additional feature in an existing phrase-based statistical machine translation (SMT) system's scoring function — not as a standalone translator. The paper also introduces a new gated hidden unit with two gates (reset and update), explicitly described as motivated by the LSTM unit but simpler to compute (the LSTM unit has four gating units).

**2014 (September) — Sutskever, Vinyals & Le, *Sequence to Sequence Learning with Neural Networks* [4]**
Uses the same encoder/decoder idea, with deep LSTMs, to generate translations directly, without involving an SMT system. On the WMT'14 English-to-French task, the resulting BLEU score (34.8) exceeds a phrase-based SMT baseline evaluated on the same test set (33.3).

**2014 (September) — Cho et al. (second paper), *On the Properties of Neural Machine Translation: Encoder–Decoder Approaches* [5]**
Tests the encoder-decoder approach from the papers above and finds that translation quality degrades rapidly as sentence length and the number of unknown words increase.

**2015 — Bahdanau, Cho & Bengio, *Neural Machine Translation by Jointly Learning to Align and Translate* [6]**
Cites the finding above directly as motivation: "Cho et al. (2014b) showed that indeed the performance of a basic encoder–decoder deteriorates rapidly as the length of an input sentence increases." Proposes the **attention mechanism**: at each decoding step, the decoder performs a soft search over every position in the source sentence and (soft-)selects the relevant parts, instead of relying on a single fixed vector.

## 2017 — Vaswani et al., *Attention Is All You Need* [7]
1. **Prior approach:** RNN-based encoder-decoder with attention.
2. **Problem:** RNNs compute hidden states sequentially (h_t depends on h_{t-1}), which inherently precludes parallelization within a training example.
3. **Proposed solution:** drop recurrence entirely and build the model solely on attention — the **Transformer**.
4. **Why it works:** without recurrence, an entire sequence can be processed in parallel; attention still captures dependencies regardless of distance.
5. **Remaining limitation:** still a full encoder-decoder architecture, suited to tasks like translation where input and output are genuinely different things.

## 2018 — Radford et al. (GPT-1), *Improving Language Understanding by Generative Pre-Training* [8]
1. **Prior approach:** full encoder-decoder Transformer.
2. **Problem:** for tasks like dialogue or text continuation, input and output are really the same continuous sequence and don't need a separate encoder; labeled data is also scarce for most NLP tasks.
3. **Proposed solution:** keep only the **decoder**; pretrain generatively on large amounts of unlabeled text, then fine-tune on specific tasks.
4. **Why it works:** a decoder-only model can simply continue a sequence that begins with the input; generative pretraining captures broad linguistic knowledge without labels.
5. **Remaining limitation:** producing a probability distribution over the next token is only step one — the architecture itself does not decide how to pick a token from that distribution.

## Not yet covered (known to exist, not verified for this page)

- **The origin of LSTM** (Elman 1990 → Hochreiter & Schmidhuber 1997) — why RNNs evolved a gated design like LSTM in the first place; this is the technical ancestor of the LSTM that Sutskever et al. and Cho et al. used as their encoder/decoder.
- **The n-gram sparse-data smoothing side-thread** (Good 1953 → Jelinek & Mercer 1980 → Katz 1987 → Kneser-Ney 1995) — how the n-gram lookup-table approach patched its own sparse-data problem before neural networks took over; a separate lineage from Bengio (2003).
- **Architectural branches after GPT-1** (GPT-2/GPT-3, BERT, T5) — how the field diverged once decoder-only was established, including encoder-only (BERT) and full encoder-decoder (T5) alternatives.
- **The original argument for decoder-only generation that GPT-1 itself cites** (reference [34] in that paper) — the earlier paper GPT-1 actually draws its decoder-only choice from, and how that paper justifies it.
- **Hermann and Blunsom (2014)** — a parallel, non-generative line of work from the same period that compares sentence representations across languages rather than encoding and decoding a sequence.
- **Pouget-Abadie et al. (2014)** — by largely the same authors as Cho et al. (2014b), a different fix to the same long-sentence degradation problem, using automatic sentence segmentation instead of attention.

## Check your understanding

Bengio's 2003 model and GPT-1 both predict a probability distribution over the next word. What specifically changed between them that let GPT-1 handle tasks Bengio's model couldn't — and what did *not* change?

## References

1. Bengio, Y., Ducharme, R., Vincent, P., & Jauvin, C. (2003). A Neural Probabilistic Language Model. *Journal of Machine Learning Research*, 3, 1137–1155.
2. Kalchbrenner, N., & Blunsom, P. (2013). Recurrent Continuous Translation Models. In *Proceedings of EMNLP 2013*, pages 1700–1709.
3. Cho, K., van Merriënboer, B., Gulcehre, C., Bougares, F., Schwenk, H., & Bengio, Y. (2014). Learning Phrase Representations using RNN Encoder–Decoder for Statistical Machine Translation. EMNLP 2014. arXiv:1406.1078.
4. Sutskever, I., Vinyals, O., & Le, Q. V. (2014). Sequence to Sequence Learning with Neural Networks. arXiv:1409.3215.
5. Cho, K., van Merriënboer, B., Bahdanau, D., & Bengio, Y. (2014). On the Properties of Neural Machine Translation: Encoder–Decoder Approaches. Eighth Workshop on Syntax, Semantics and Structure in Statistical Translation. arXiv:1409.1259.
6. Bahdanau, D., Cho, K., & Bengio, Y. (2015). Neural Machine Translation by Jointly Learning to Align and Translate. ICLR 2015. arXiv:1409.0473.
7. Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A. N., Kaiser, Ł., & Polosukhin, I. (2017). Attention Is All You Need. NeurIPS 2017. arXiv:1706.03762.
8. Radford, A., Narasimhan, K., Salimans, T., & Sutskever, I. (2018). Improving Language Understanding by Generative Pre-Training. OpenAI Technical Report.

Shannon, C. E. (1948). A Mathematical Theory of Communication. *The Bell System Technical Journal*, 27(3), 379–423, 623–656.
