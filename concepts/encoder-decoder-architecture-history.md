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

## 2014 — Sutskever, Vinyals & Le, *Sequence to Sequence Learning with Neural Networks* [2]
1. **Prior approach:** Bengio-style networks that can only handle fixed-dimensionality input/output.
2. **Problem:** tasks like translation require mapping between sequences of different, unknown-in-advance lengths.
3. **Proposed solution:** two LSTMs in sequence — an **encoder** compresses the whole input sequence into a fixed-length vector; a **decoder** generates the output sequence from that vector.
4. **Why it works:** LSTMs can read sequences of arbitrary length into a fixed vector and generate sequences of arbitrary length from it, removing the fixed-dimensionality constraint.
5. **Remaining limitation:** compressing an entire sentence into a single fixed vector loses information, especially for long sentences.

## 2015 — Bahdanau, Cho & Bengio, *Neural Machine Translation by Jointly Learning to Align and Translate* [3]
1. **Prior approach:** encoder compresses the whole sentence into one fixed vector; the decoder generates entirely from that vector.
2. **Problem:** the fixed-length vector is a bottleneck — performance degrades sharply as input length grows.
3. **Proposed solution:** the **attention mechanism** — let the decoder look back over the entire input at every generation step and (soft-)select the relevant parts.
4. **Why it works:** the decoder is no longer limited to one compressed summary; it can dynamically pull whatever part of the input each output word actually needs.
5. **Remaining limitation:** still RNN-based — each step depends on the previous one, so computation cannot be parallelized and training is slow.

## 2017 — Vaswani et al., *Attention Is All You Need* [4]
1. **Prior approach:** RNN-based encoder-decoder with attention.
2. **Problem:** RNNs compute hidden states sequentially (h_t depends on h_{t-1}), which inherently precludes parallelization within a training example.
3. **Proposed solution:** drop recurrence entirely and build the model solely on attention — the **Transformer**.
4. **Why it works:** without recurrence, an entire sequence can be processed in parallel; attention still captures dependencies regardless of distance.
5. **Remaining limitation:** still a full encoder-decoder architecture, suited to tasks like translation where input and output are genuinely different things.

## 2018 — Radford et al. (GPT-1), *Improving Language Understanding by Generative Pre-Training* [5]
1. **Prior approach:** full encoder-decoder Transformer.
2. **Problem:** for tasks like dialogue or text continuation, input and output are really the same continuous sequence and don't need a separate encoder; labeled data is also scarce for most NLP tasks.
3. **Proposed solution:** keep only the **decoder**; pretrain generatively on large amounts of unlabeled text, then fine-tune on specific tasks.
4. **Why it works:** a decoder-only model can simply continue a sequence that begins with the input; generative pretraining captures broad linguistic knowledge without labels.
5. **Remaining limitation:** producing a probability distribution over the next token is only step one — the architecture itself does not decide how to pick a token from that distribution.

## Not yet covered (known to exist, not verified for this page)

- The RNN/LSTM lineage itself (Elman 1990 → Hochreiter & Schmidhuber 1997)
- The n-gram sparse-data smoothing side-thread (Good 1953 → Jelinek & Mercer 1980 → Katz 1987 → Kneser-Ney 1995)
- Architectural branches after GPT-1: GPT-2/GPT-3, BERT (encoder-only), T5 (keeps the full encoder-decoder)
- The original argument for decoder-only generation that GPT-1 itself cites (reference [34] in that paper)

## Check your understanding

Bengio's 2003 model and GPT-1 both predict a probability distribution over the next word. What specifically changed between them that let GPT-1 handle tasks Bengio's model couldn't — and what did *not* change?

## References

1. Bengio, Y., Ducharme, R., Vincent, P., & Jauvin, C. (2003). A Neural Probabilistic Language Model. *Journal of Machine Learning Research*, 3, 1137–1155.
2. Sutskever, I., Vinyals, O., & Le, Q. V. (2014). Sequence to Sequence Learning with Neural Networks. arXiv:1409.3215.
3. Bahdanau, D., Cho, K., & Bengio, Y. (2015). Neural Machine Translation by Jointly Learning to Align and Translate. ICLR 2015. arXiv:1409.0473.
4. Vaswani, A., et al. (2017). Attention Is All You Need. NeurIPS 2017. arXiv:1706.03762.
5. Radford, A., Narasimhan, K., Salimans, T., & Sutskever, I. (2018). Improving Language Understanding by Generative Pre-Training. OpenAI Technical Report.

Shannon, C. E. (1948). A Mathematical Theory of Communication. *The Bell System Technical Journal*, 27(3), 379–423, 623–656.
