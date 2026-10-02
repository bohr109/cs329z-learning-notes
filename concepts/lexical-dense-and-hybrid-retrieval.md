# Lexical, dense, and hybrid retrieval

**Course source:** [Lecture 3: Retrieval and ranking](../lectures/03-rag-and-agents.md#part-3-retrieval-ranking-and-measurement-pdf-pages-40-54) | [PDF pages 40-54](https://drive.google.com/file/d/1q6HIZHlfIKgV8GOXubSdz1EkDukOm7pE/view)

## The question

How should a system find evidence when questions contain both exact identifiers and paraphrased descriptions?

## The approaches

| Approach | What it compares | Good starting case | Watch for |
| --- | --- | --- | --- |
| **BM25** | Query terms against indexed passage terms, accounting for rarity, repetition, and length. | Error codes, names, or policy terms that appear literally. | A paraphrase can miss when its words differ from the source. |
| **Dense retrieval, such as DPR** | A query vector against precomputed passage vectors. | Similar meaning expressed in different words. | A nearby passage may be related but unable to answer the question. |
| **ColBERT** | Query-token vectors against passage-token vectors through late interaction. | Fine-grained matching matters enough to justify a larger index. | More storage and matching work than one vector per passage. |

**Hybrid retrieval** combines lexical and dense candidate lists. Reciprocal rank fusion (RRF), shown in the lecture, merges *ranks* rather than treating BM25 scores and vector similarities as if they shared a scale. A later **cross-encoder** can rerank a shortlist by reading the question and each candidate together. This is more work per candidate, so it is usually a second stage, not a way to scan the entire collection.

For example, BM25 may be the best first check for `ERR-42`; dense retrieval may help when someone asks about "memory exhaustion" and the document says only "OOM." Neither method proves that a returned passage contains the answer. Inspect the actual evidence, then measure whether added stages improve the questions your system receives enough to justify their latency and cost. A known alert-to-skill mapping needs neither lexical nor semantic search to find the skill.

## Check your understanding

Your documents contain precise alert codes and prose incident reports. Why might BM25 and dense retrieval return different results for the same question? When would you try hybrid search, and what would you measure before keeping it?
