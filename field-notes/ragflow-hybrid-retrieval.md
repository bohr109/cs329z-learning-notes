# RAGFlow: tracing hybrid retrieval

**Contributor:** [@bohr109](https://github.com/bohr109)

**Source type:** Open-source implementation study, not personal deployment experience.

**Evidence basis:** Inspection of the pinned source and retrieval-testing documentation. The worked example and evaluation cases are proposals; RAGFlow was not run for this note.

**Upstream snapshot:** [RAGFlow commit `2400ca8`](https://github.com/infiniflow/ragflow/tree/2400ca8eb51432b1d304266d0de9ca232d9b53fa) (October 3, 2026). The code links below use this commit so the described path does not silently change.

**Course connections:** [Lecture 3: indexing](../lectures/03-rag-and-agents.md#part-2-indexing---what-can-the-retriever-search-pdf-pages-23-38), [retrieval and evaluation](../lectures/03-rag-and-agents.md#part-3-retrieval-ranking-and-measurement-pdf-pages-40-54), and [where RAG fails](../lectures/03-rag-and-agents.md#part-5-where-rag-fails-pdf-page-63). See also [lexical, dense, and hybrid retrieval](../concepts/lexical-dense-and-hybrid-retrieval.md).

## Case and context

### The question this implementation helps answer

A knowledge base may contain exact identifiers and descriptions of the same problem in different words. How does a retriever bring the right chunks into the candidate set, and how can we tell whether a bad answer began with retrieval or with the model reading the results?

RAGFlow's [RAG overview][rag-overview] describes hybrid keyword (BM25) and vector retrieval. Its [retrieval-testing guide][retrieval-testing] recommends checking the returned chunks before debugging the chat model. That is a useful operational separation: the generator cannot cite evidence it never received, but finding a relevant chunk does not ensure the answer uses it correctly.

## Approach and evidence

### What the code does

This traces the ordinary search path in the pinned Go implementation; engine and configuration choices can change details.

| Stage | Observation from the pinned source |
| --- | --- |
| Scope | [Search][search] applies dataset and request filters, including an availability filter. A metadata filter can remove a chunk before its relevance is considered. |
| Candidate retrieval | With an embedding model, [Search][search] builds a text-match expression, embeds the question for a dense match, and sends both with a fusion expression to the document engine. It can also run keyword-only or vector-only searches. |
| Empty-result handling | [Search][search] may retry with looser matching or a dense-only fallback. A retry changes which evidence is considered; it is worth recording when evaluating a failed query. |
| Final ranking | [Retrieval][retrieval] collects candidates, calls [scoreSearchResult][scoring], sorts by score, applies a threshold, and returns a page of chunks. A configured rerank model takes a different scoring path from the default. |

The main path in a retrieval test looks like this; the table above covers optional retries and configuration-dependent branches:

```mermaid
flowchart LR
  Q["Query + test settings"] --> S["Dataset and metadata scope"]
  D["Parsed, enabled chunks"] --> S
  S --> M["Text match + dense match when configured"]
  M --> C["Engine-specific candidate fusion"]
  C --> R["Score or rerank candidates"]
  R --> T["Apply threshold and Top"]
  T --> V["Inspect returned chunks in Retrieval Testing"]
```

One subtlety matters when comparing code with the UI's **Vector similarity weight**. For Infinity, the [candidate fusion expression][fusion] uses the requested term/vector weights. For other engines in this path, candidate fusion uses a fixed `0.001,1` pair to favor vector recall; the requested weight is applied later during scoring. The [standard reranker][reranker] combines term and vector similarities; [model-based reranking][model-reranker] combines term similarity with a rerank-model score. Therefore, the UI weight is not necessarily the weight used in the first engine query. RAGFlow's [testing guide][retrieval-testing] uses `0.3` vector weight and `0.7` keyword weight as an example, not a stated default.

### Retrieval Testing in practice

RAGFlow's [Retrieval Testing guide][retrieval-testing] describes an interactive test of a parsed, enabled dataset. Enter a realistic query, choose settings, and click **Run**. The **Results** panel shows the returned chunks, their relevance information and source documents, in ranked order, plus a result count. Its **File** filter lets you inspect results from one document; it filters the displayed results, while the **Metadata** setting restricts the retrieval scope.

The guide names these controls and their diagnostic uses:

| Setting | What to check when changing it |
| --- | --- |
| **Similarity threshold** | Chunks below the threshold are excluded. Raising it may remove irrelevant chunks but also the needed one; the guide states `0.2` as the default. |
| **Vector similarity weight** | Shift the balance between vector and text relevance in the tested configuration; the engine and reranker affect where that weight is applied, as described above. Compare an exact-identifier query with a paraphrase rather than assuming one weight suits both. |
| **Rerank model** | Reorder retrieved candidates when the right chunk appears but ranks poorly; the guide notes a possible latency cost. |
| **Top** | Limit the number of returned results. A useful chunk below this cutoff will not reach the next stage. |
| **Metadata / cross-language search** | Check whether a filter excludes the right document or whether the selected languages cover the query and source content. |

### Worked example: finding one incident chunk

This example is hypothetical; it is not a measured RAGFlow result. Suppose a parsed, enabled runbook contains a chunk under incident `INC-4821`: "Checkout requests timed out after the database connection pool filled up. Check active connections before changing the pool limit." The expected evidence for both queries below is that same chunk, not just any result from the runbook.

| Query | Illustrative result with Top 5 | What to check next |
| --- | --- | --- |
| `INC-4821 checkout timeout` | The expected chunk is ranked first. | Confirm its text actually contains the cause and check; an identifier match alone is insufficient. |
| `Why did checkout requests start timing out when database connections were busy?` | The expected chunk is absent. | Confirm the chunk exists and is enabled, then check metadata filters and the current threshold before changing ranking settings. |

For the second query, imagine the chunk appears at rank four when the similarity threshold is lowered, with all other settings unchanged. This would show that the test can return the chunk under a looser threshold; it would not establish that vector retrieval alone found it or that the original threshold was the only problem. Inspect the other four results too: lowering a threshold may admit irrelevant chunks. If the target is returned but ranks too low for the application, compare vector weight or a rerank model using *both* queries. Record the settings and ranks for each run. If the target remains absent even with a broader test, inspect parsing and chunk boundaries before drawing conclusions about BM25 or embeddings.

## Lessons and trade-offs

### How to evaluate a change

Prepare a small query set with expected source chunks: an exact incident code, a paraphrase of the same incident, a question requiring information across chunks, and a question with no supported answer. After each run, record whether the needed chunk appears, its source and rank, and whether the returned text contains enough evidence to answer. Change one setting at a time and rerun the whole set; improving one query can hurt another. The guide recommends checking parsing, generated chunks, and metadata before tuning retrieval parameters when a target chunk is missing. If the right chunks are present but the final answer is wrong, inspect generation and whether its citations support the claims.

The UI supports inspecting individual results and comparing configurations; the guide does not describe an automatic labeled recall or precision score for this workflow. Those measurements would require a separate set of expected chunks and a way to compare them with the returned ranks.

Retrieval Testing settings do **not** automatically carry over to Chat or Agent settings, according to the [guide][retrieval-testing]. A successful test therefore establishes what happened in that test configuration, not in every deployed flow.

## Course connections

### Connection to Lecture 3

[Lecture 3's hybrid-search slide](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=49) illustrates **reciprocal rank fusion (RRF)**, which combines positions in result lists. The RAGFlow path above uses weighted scores and backend-specific candidate fusion. Both use lexical and semantic evidence, but their scores, tuning parameters, and failure modes differ. We should not infer that RAGFlow implements the slide's RRF formula. The test above separates missing evidence from poor ranking and from an answer that mishandles retrieved evidence, following Lecture 3's distinction between retrieval measurement and answer grounding.

## Limits and open questions

### Boundaries

This is a reading of one upstream snapshot and its documentation. We have not run RAGFlow on a corpus, measured BM25 versus vector recall, or verified the behavior of every document engine. The proposed test cases and takeaways are our analysis, not performance claims by the project.

[rag-overview]: https://github.com/infiniflow/ragflow/blob/2400ca8eb51432b1d304266d0de9ca232d9b53fa/docs/basics/rag.md
[retrieval-testing]: https://github.com/infiniflow/ragflow/blob/2400ca8eb51432b1d304266d0de9ca232d9b53fa/docs/guides/dataset/retrieval_testing.md
[retrieval]: https://github.com/infiniflow/ragflow/blob/2400ca8eb51432b1d304266d0de9ca232d9b53fa/internal/service/nlp/retrieval.go#L94
[scoring]: https://github.com/infiniflow/ragflow/blob/2400ca8eb51432b1d304266d0de9ca232d9b53fa/internal/service/nlp/retrieval.go#L450
[fusion]: https://github.com/infiniflow/ragflow/blob/2400ca8eb51432b1d304266d0de9ca232d9b53fa/internal/service/nlp/retrieval.go#L601
[search]: https://github.com/infiniflow/ragflow/blob/2400ca8eb51432b1d304266d0de9ca232d9b53fa/internal/service/nlp/retrieval.go#L671
[reranker]: https://github.com/infiniflow/ragflow/blob/2400ca8eb51432b1d304266d0de9ca232d9b53fa/internal/service/nlp/reranker.go#L913
[model-reranker]: https://github.com/infiniflow/ragflow/blob/2400ca8eb51432b1d304266d0de9ca232d9b53fa/internal/service/nlp/reranker.go#L92
