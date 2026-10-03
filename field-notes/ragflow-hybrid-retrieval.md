# RAGFlow: tracing hybrid retrieval

**Source type:** Open-source implementation study, not personal deployment experience.

**Upstream snapshot:** [RAGFlow commit `2400ca8`](https://github.com/infiniflow/ragflow/tree/2400ca8eb51432b1d304266d0de9ca232d9b53fa) (October 3, 2026). The code links below use this commit so the described path does not silently change.

**Course connection:** [Lecture 3: indexing](../lectures/03-rag-and-agents.md#part-2-indexing---what-can-the-retriever-search-pdf-pages-23-38), [retrieval and evaluation](../lectures/03-rag-and-agents.md#part-3-retrieval-ranking-and-measurement-pdf-pages-40-54), and [where RAG fails](../lectures/03-rag-and-agents.md#part-5-where-rag-fails-pdf-page-63). See also [lexical, dense, and hybrid retrieval](../concepts/lexical-dense-and-hybrid-retrieval.md).

## The question this implementation helps answer

A knowledge base may contain exact identifiers and descriptions of the same problem in different words. How does a retriever bring the right chunks into the candidate set, and how can we tell whether a bad answer began with retrieval or with the model reading the results?

RAGFlow's [RAG overview][rag-overview] describes hybrid keyword (BM25) and vector retrieval. Its [retrieval-testing guide][retrieval-testing] recommends checking the returned chunks before debugging the chat model. That is a useful operational separation: the generator cannot cite evidence it never received, but finding a relevant chunk does not ensure the answer uses it correctly.

## What the code does

This traces the ordinary search path in the pinned Go implementation; engine and configuration choices can change details.

| Stage | Observation from the pinned source |
| --- | --- |
| Scope | [Search][search] applies dataset and request filters, including an availability filter. A metadata filter can remove a chunk before its relevance is considered. |
| Candidate retrieval | With an embedding model, [Search][search] builds a text-match expression, embeds the question for a dense match, and sends both with a fusion expression to the document engine. It can also run keyword-only or vector-only searches. |
| Empty-result handling | [Search][search] may retry with looser matching or a dense-only fallback. A retry changes which evidence is considered; it is worth recording when evaluating a failed query. |
| Final ranking | [Retrieval][retrieval] collects candidates, calls [scoreSearchResult][scoring], sorts by score, applies a threshold, and returns a page of chunks. A configured rerank model takes a different scoring path from the default. |

One subtlety matters when comparing code with the UI's **Vector similarity weight**. For Infinity, the [candidate fusion expression][fusion] uses the requested term/vector weights. For other engines in this path, candidate fusion uses a fixed `0.001,1` pair to favor vector recall; the requested weight is applied later during scoring. The [standard reranker][reranker] combines term and vector similarities; [model-based reranking][model-reranker] combines term similarity with a rerank-model score. Therefore, the UI weight is not necessarily the weight used in the first engine query. RAGFlow's [testing guide][retrieval-testing] documents a default vector weight of `0.3`, with `0.7` for the other signal.

## Connection to Lecture 3

[Lecture 3's hybrid-search slide](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=49) illustrates **reciprocal rank fusion (RRF)**, which combines positions in result lists. The RAGFlow path above uses weighted scores and backend-specific candidate fusion. Both use lexical and semantic evidence, but their scores, tuning parameters, and failure modes differ. We should not infer that RAGFlow implements the slide's RRF formula.

For a hypothetical knowledge base, test a query with an exact incident code and a paraphrased query about the same incident. Check whether the needed chunk exists, whether each search leg can surface it, and whether final ranking keeps it in the top results. The code and docs describe mechanisms; this example is a proposed test, not a result we measured.

## How to evaluate a change

Prepare a small set of representative questions: exact identifiers, paraphrases, answers spread across chunks, and questions with no supported answer. Record the expected source chunks. Use [Retrieval Testing][retrieval-testing] to inspect the returned content, source document, and rank. If a chunk is missing, check parsing, chunk content, metadata filters, then retrieval settings. If the right chunks are present but the answer is wrong, inspect the generation step and whether its citations support the claims. This follows Lecture 3's distinction between retrieval metrics and answer grounding.

Retrieval Testing settings do **not** automatically carry over to Chat or Agent settings, according to the [guide][retrieval-testing]. A successful test therefore establishes what happened in that test configuration, not in every deployed flow.

**Boundary of this note:** This is a reading of one upstream snapshot and its documentation. We have not run RAGFlow on a corpus, measured BM25 versus vector recall, or verified the behavior of every document engine. The proposed test cases and takeaways are our analysis, not performance claims by the project.

[rag-overview]: https://github.com/infiniflow/ragflow/blob/2400ca8eb51432b1d304266d0de9ca232d9b53fa/docs/basics/rag.md
[retrieval-testing]: https://github.com/infiniflow/ragflow/blob/2400ca8eb51432b1d304266d0de9ca232d9b53fa/docs/guides/dataset/retrieval_testing.md
[retrieval]: https://github.com/infiniflow/ragflow/blob/2400ca8eb51432b1d304266d0de9ca232d9b53fa/internal/service/nlp/retrieval.go#L94
[scoring]: https://github.com/infiniflow/ragflow/blob/2400ca8eb51432b1d304266d0de9ca232d9b53fa/internal/service/nlp/retrieval.go#L450
[fusion]: https://github.com/infiniflow/ragflow/blob/2400ca8eb51432b1d304266d0de9ca232d9b53fa/internal/service/nlp/retrieval.go#L601
[search]: https://github.com/infiniflow/ragflow/blob/2400ca8eb51432b1d304266d0de9ca232d9b53fa/internal/service/nlp/retrieval.go#L671
[reranker]: https://github.com/infiniflow/ragflow/blob/2400ca8eb51432b1d304266d0de9ca232d9b53fa/internal/service/nlp/reranker.go#L913
[model-reranker]: https://github.com/infiniflow/ragflow/blob/2400ca8eb51432b1d304266d0de9ca232d9b53fa/internal/service/nlp/reranker.go#L92
