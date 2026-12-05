# Lecture 3: RAG + Agents

**Course material:** [Lecture 3 slides][lecture-slides] | [Lecture video](https://youtu.be/psLc-46GqY0) | [Course schedule](https://cs329z.stanford.edu/)

**Reading time:** about 30 minutes. **Helpful first:** [Lecture 2, Part 1: What are language models?](02-llms-for-builders.md#part-1-what-are-language-models-slides-6-23).

This note covers why RAG and the basic pipeline; indexing; retrieval and ranking; agentic RAG; and failure modes. The opening project guidance (PDF pages 4-8) is separate from the RAG lesson.

Shorter concept guides: [retrieval units and indexing](../concepts/retrieval-units-and-indexing.md); [lexical, dense, and hybrid retrieval](../concepts/lexical-dense-and-hybrid-retrieval.md); [retrieval evaluation and answer grounding](../concepts/retrieval-evaluation-and-grounding.md); [agentic retrieval and stopping](../concepts/agentic-retrieval-and-stopping.md).

<details>
<summary>How this page cites sources</summary>

Slide references below use PDF page numbers.

Spoken explanations and classroom Q&A are cited with timestamp links such as "lecture video, 21:47". These additions paraphrase the video's automatic captions, which can contain recognition errors. Each link starts near the relevant explanation; follow the discussion from that point for context. Practical extensions remain labeled separately.

</details>

## Part 1: Why RAG and how the pipeline works (slides 9-22)

### Why retrieve information?

The lecture asks which office hour this week is least crowded ([slide 10](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=10)). A language model answering from general patterns might guess that a midweek afternoon is quiet. But the answer depends on recent queue data. Given that data, it can instead compare the actual sessions and explain its choice.

**Retrieval-augmented generation (RAG)** supplies relevant material when the question is asked. This helps with information that changes, is specific to a private or specialized collection, or needs a source the reader can inspect ([slides 11-14](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=11)). Retrieval gives the model evidence to use; it does not guarantee that the evidence is complete, current, or interpreted correctly.

**Classroom Q&A: Do frontier models already have RAG built in?** The lecturer distinguishes access to public information from access to an organization's private collection. A financial-services company's internal database may contain information unavailable in public training data, so retrieval can still supply evidence to a frontier model ([lecture video, 21:47](https://youtu.be/psLc-46GqY0?t=1307)). She also mentions products with internet-search support. That example should not be read as a claim that a bare model API automatically searches the web or can access a company's database; the surrounding application must provide the relevant retrieval access.

### The two-stage idea

The basic pipeline is **retrieve, then read/generate** ([slides 12-16](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=12)):

```mermaid
flowchart LR
  Q["Question"] --> R["Retriever"]
  D["Document collection"] --> R
  R --> P["Relevant passages"]
  Q --> G["Reader / generator"]
  P --> G
  G --> A["Answer grounded in passages"]
```

The **retriever** searches a collection and returns a small set of passages likely to help with the question. The **reader or generator** uses the question and those passages to produce an answer. Earlier open-domain question-answering systems used this retriever-reader pattern; modern RAG systems commonly use a language model as the generator ([slides 12-14](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=12)). The precise search method is a separate design choice, covered later in this lecture.

For the office-hour example, the collection could contain recent queue logs. The retriever's job is to find the relevant entries, not to decide the final recommendation. The generator's job is to compare those entries and answer with the supporting numbers. If the retrieved entries do not cover this week, a confident answer would still be unwarranted.

### An operational four-stage view

The retriever-reader model captures the core question-time behavior. When building a system, it helps to unpack the surrounding work into four stages:

| Stage | What happens |
| --- | --- |
| Ingestion | Collect source material, split or organize it, and build searchable indexes before a question arrives. |
| Retrieval | Find candidate passages for the current question. |
| Augmentation | Select the passages to show the generator, retain their source references, and combine them with the question and task instructions. |
| Generation | Produce an answer from that context, ideally with citations to supporting passages or an explicit statement that the evidence is insufficient. |

Ingestion is developed in Part 2; retrieval is developed in Part 3. Augmentation is easy to overlook: finding the right passage does not help if it is omitted from the generator's context or stripped of its source. Asking a model to cite evidence or say "I don't know" can guide its behavior, but the instruction alone cannot prove that an answer is supported.

### What the original RAG formulation adds

The original RAG model describes a retriever that scores passages for a question, `p(z | x)`, and a generator that scores an answer given both the question and a passage, `p(y | x, z)` ([slides 16-19](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=16)). Here `x` is the question, `z` is a passage, and `y` is the answer. The model focuses on the top `K` retrieved passages and combines their contributions instead of assuming that the first passage is certainly right.

The slides distinguish **RAG-Sequence**, which uses passage evidence for a whole answer sequence, from **RAG-Token**, which can combine passage evidence separately while generating each token ([slide 16](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=16)). We do not need to implement either variant to understand the engineering idea: answer quality depends on both *which evidence gets retrieved* and *how the generator uses it*. Training the retriever and generator together is one approach presented in the slides ([slide 17](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=17)); many practical systems also assemble separately chosen retrievers and generators.

**Lecture companion:** [Marginalizing over retrieved passages](03a-rag-marginalization.md) explains why the negative marginal log-likelihood on slide 17 trains the retriever without passage labels, and what a system gives up by putting all top-K passages into one prompt.

### Generator and evidence from the original RAG system

The example generator is **BART**, an encoder-decoder model. It receives the question `x` and a retrieved passage `z` together, then generates the answer one token at a time ([PDF page 19](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=19)). BART is an implementation choice, not a requirement for all RAG systems. The important interface is that the generator can use both the question and retrieved evidence.

The lecture then shows results from the original RAG work on four open-domain QA benchmarks: Natural Questions, TriviaQA, WebQuestions, and CuratedTrec ([PDF page 20](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=20)). The table uses **Exact Match**: an answer counts as correct when it matches the reference answer under that benchmark's scoring rule. For example, RAG-Sequence scores 44.5 on Natural Questions and 52.2 on CuratedTrec in this table. The RAG variants are competitive with or ahead of the listed baselines on several datasets; neither RAG-Sequence nor RAG-Token wins every column. In a separate human assessment of generated Jeopardy questions, evaluators preferred RAG over BART for factuality 42.7% of the time, versus 7.1% preferring BART; the remaining judgments were ties or had no majority. These are results for the evaluated models and tasks, not a guarantee that adding retrieval improves every application.

### From a basic pipeline to variants

The [variant diagram on PDF page 21](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=21) separates three ways of organizing RAG:

| Variant | What changes | Example question to ask |
| --- | --- | --- |
| Naive RAG | Index documents, retrieve passages, put them into the generator's prompt. | Did the right passage reach the model? |
| Advanced RAG | Improve the query before retrieval, or rerank, filter, summarize, or combine results afterward. | Which stage is losing useful evidence? |
| Modular RAG | Compose or repeat modules such as search, rewrite, read, rerank, and memory in different orders. | When should the system search again or stop? |

This diagram uses *RAG* in a broader systems sense than the particular jointly trained retriever-generator model above. It previews indexing and retrieval improvements in Parts 2-3, and retrieval decisions inside an agent loop in Part 4. More modules add choices and possible failure points; the diagram is a map of designs, not a ranking from worst to best.

### What to carry forward

- RAG moves some knowledge from model parameters into a searchable collection that can be updated independently.
- A plausible answer is not proof that the right passages were found or used.
- To debug a bad answer, inspect the indexed source, retrieved passages, context actually sent to the generator, and final answer.

**Learning check:** If a RAG system gives a wrong answer even though the correct document exists in its collection, what are two different places the failure could have occurred?

## Part 2: Indexing - what can the retriever search? (PDF pages 23-38)

### Prepare the collection before a question arrives

**Indexing** turns source documents into searchable units. Most of this work happens before a user asks a question: split or organize documents, attach useful context, compute representations, and store them in a search index. At query time, the retriever searches that index. The distinction matters because a source document can exist while the index is missing it, stale, or split in a way that hides the answer.

```mermaid
flowchart LR
  A["Source documents"] --> B["Chunks and metadata"]
  B --> C["Optional context enrichment"]
  C --> D["Embeddings and search indexes"]
  D --> E["Searchable collection"]
```

An **embedding** is a vector representation produced by a model. A passage embedding tries to put chunks with related meaning near each other under a similarity measure such as cosine similarity or inner product ([PDF page 23](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=23)). The slide also lists word, token, multimodal, and graph embeddings; they represent different units, so they are not interchangeable. In a basic passage-retrieval setup, we compare an embedded query with embedded chunks. A vector can help match paraphrases, but it does not preserve every exact fact or identifier in a chunk.

### Chunking changes what can be found

A document may be too long or cover too many topics to represent as one useful search unit. **Chunking** divides it into passages ([PDF pages 24-25](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=24)). The slides compare:

| Strategy | Main idea | Risk or benefit |
| --- | --- | --- |
| Fixed size | Split after a set number of tokens. | Easy to implement, but a boundary may separate a fact from its qualifier. |
| Fixed size with overlap | Repeat some text across adjacent chunks. | Keeps boundary-spanning facts together, at the cost of duplicate index content. |
| Structure or semantics | Split at headings, paragraphs, or natural topic boundaries. | Preserves meaning when document structure is reliable. |
| Context-enriched or dynamic | Add identifying context or choose boundaries with a model. | Can improve search, but adds preprocessing work and may introduce errors. |

In the lecture's deadline example, one split separates the due date from the rule that late days cannot be used. An answer based on only one of those pieces would be incomplete. The slide gives 100-500 tokens and 10-20% overlap as example settings, not values that will fit every corpus. The practical test is whether the smallest retrieved unit still contains enough evidence to answer the questions people actually ask.

**Practical extension: match retrieval units to the documents and questions.** For a Markdown knowledge base with meaningful headings, a section can be a useful unit: it is a chunk whose boundary was chosen by the document author. Searching whole files may bury a short answer in unrelated text; splitting a section into tiny chunks may separate an answer from its conditions. One design is to rank sections with BM25, or rank smaller chunks and then bring back their parent section when the reader needs more context. Keep a source identifier and heading path with each result so a person can inspect the original passage. This is a design choice to test against real questions, not a rule that sections always beat fixed-size chunks.

### Lexical indexes search terms, not vectors

BM25 also needs an index, but a different kind from the passage-vector index. An **inverted index** maps each searchable term to the chunks that contain it. For example, `timeout -> {chunk 2, chunk 9}` lets the retriever inspect likely matches without scanning every chunk. This is the data structure behind efficient lexical candidate lookup; BM25 then ranks those candidates by factors explained in Part 3.

Before indexing, a text analyzer decides how to split and normalize terms. The query needs compatible analysis: lowercasing or word normalization on only one side can cause misses. Domain-specific strings need care. If `ERR-42` is an exact alert code, splitting away its punctuation or changing its meaning during analysis may make exact lookup unreliable. Preserving an exact-code field alongside analyzed prose is one possible design to test. Index choice and text analysis determine what *can* match; BM25's scoring determines how matching chunks are ordered.

### Give isolated chunks enough context

A chunk saying only that a company's revenue grew by 3% is hard to retrieve for a question about a particular company and quarter. **Contextual retrieval** adds a short description of where the chunk came from before indexing it ([PDF pages 26-28](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=26)). In the slide's example, that description names the company, filing, and quarter. The context can be generated once per chunk using the whole document, then prepended for both embedding-based and keyword-based indexes; it is not a fresh LLM call for every search query.

The experiment on [PDF page 29](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=29) reports retrieval failure as **1 − recall@20**: the fraction of relevant passages not retrieved in the top 20, as defined in [Anthropic's methodology](https://www.anthropic.com/research/contextual-retrieval). Plain embeddings score 5.7%, contextual embeddings 3.7%, and contextual embeddings combined with BM25 2.9%. This differs from **Failed@k = 1 − Hit@k** on [PDF page 45](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=45), which counts queries with no relevant passage in the top `k`. The reported percentages therefore do not mean that this share of questions had no evidence in the top 20. The results support testing context enrichment and hybrid retrieval; the exact gains depend on the collection and questions.

**Late chunking** carries document context into chunk vectors another way. A long-context encoder first processes the whole document; only afterward are token representations pooled into chunk embeddings ([PDF pages 30-31](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=30)). Unlike the preceding method, it does not prepend generated text to each chunk or require a separate LLM context-generation call. The comparison slide shows retrieval gains across several datasets and chunk sizes, with variation rather than a universal best chunk size. Contextual retrieval changes the indexed *text*; late chunking changes how each chunk's *vector* is computed.

**Spoken explanation: Why might late chunking help small chunks more?** The lecturer highlights this pattern in the displayed results: a small chunk has little context of its own, so document-aware encoding can add more information. A large chunk already includes more surrounding text, leaving less context for late chunking to recover ([lecture video, 35:52](https://youtu.be/psLc-46GqY0?t=2152)). This explains the observed trend; it does not establish an optimal chunk size for another collection.

**Classroom Q&A: Does context generation require the strongest LLM?** Asked whether a cheap model would hurt contextual retrieval, the lecturer recommends weighing retrieval quality against model cost and speed. Her view is that the model must be capable of producing useful context, but need not be state of the art ([lecture video, 43:09](https://youtu.be/psLc-46GqY0?t=2589)). The relevant test is whether the generated context improves retrieval in this setup, rather than how the model ranks on unrelated tasks. As described above, this context-generation work belongs to indexing, not to every user search.

### Index beyond flat chunks

Some questions ask for one fact; others ask for a theme spread across many passages. **RAPTOR** builds a tree: cluster chunks, summarize each cluster, embed those summaries, and repeat at higher levels. Search can then find a detailed leaf or a broader summary node ([PDF pages 32-33](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=32)). The Cinderella example contrasts a thematic question with a question about a specific event. A single flat chunk may serve the latter but miss the distributed evidence needed for the former.

**GraphRAG** is another structured approach. The depicted pipeline extracts entities and relationships from source chunks, builds a knowledge graph, detects communities, and summarizes those communities for broader questions ([PDF pages 34-35](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=34)). This is a family of designs, not a required step in ordinary RAG. Both tree and graph approaches add preprocessing and maintenance costs; they make most sense when flat passage retrieval demonstrably misses cross-document or whole-corpus questions.

**Classroom Q&A: Are more elaborate indexes better for specific questions too?** A student asks whether moving away from individual chunks makes precise questions harder to answer. The lecturer explains the motivation for each level: contextual retrieval restores surrounding information, a tree can combine several passages, and graph communities can support questions spanning many documents. She frames the more elaborate structures as ways to address broader questions, while noting that simpler approaches remain attractive for their speed and coverage of common questions ([lecture video, 40:27](https://youtu.be/psLc-46GqY0?t=2427)). This is a workload trade-off, not a guarantee that a graph improves exact-fact lookup. In the follow-up, she describes selecting relevant communities and aggregating their partial answers as a design choice ([lecture video, 42:21](https://youtu.be/psLc-46GqY0?t=2541)); community selection is not one fixed rule for every GraphRAG system.

[![GraphRAG pipeline from source documents through graph communities and community summaries to a global answer](../resources/lecture-03/graphrag-figure-1.png)](../resources/lecture-03/graphrag-figure-1.png)

*Figure 1 from [From Local to Global](https://arxiv.org/abs/2404.16130) by Darren Edge et al.; the pipeline appears on [slide 34](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=34). Cropped from the paper; [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).*

The four methods change different parts of the searchable collection:

| Method | Main idea | Risk or benefit |
| --- | --- | --- |
| **Contextual Retrieval** | Have an LLM write short context for each chunk. Add this text before building the BM25 and vector indexes. | Added context can help search find a chunk when the original chunk omits relevant context from its document. Generating context for each chunk adds cost. Incorrect context can mislead retrieval. |
| **Late Chunking** | Encode a document span first. Then pool the token vectors within each chunk to form its vector. This step needs no generated text. | Chunk vectors can carry surrounding context without adding words to the chunks. The span must fit the encoder's context limit. |
| **RAPTOR** | Use source chunks as leaf nodes. Cluster related nodes, have an LLM summarize each cluster, and repeat to build a tree. | Search can return a source chunk or a broader summary. Generating summaries adds cost, and summaries can omit details. |
| **GraphRAG** | Have an LLM extract entities and relationships to build a graph. Detect communities and generate a summary for each one. | Community summaries bring together related information from different source passages. This helps RAG answer questions about themes or trends across the corpus. Graph construction adds cost, and extraction errors can create misleading connections. |

This diagram shows where each method changes the material that the retriever can search. The paths can be combined.

```mermaid
flowchart TD
  D["Source documents"] --> B["Select chunk boundaries"]
  B --> F["Index original chunks"]
  B --> C["Contextual Retrieval: add context text to each chunk"]
  C --> CI["Build lexical and vector indexes"]
  D --> E["Late Chunking: encode the long document"]
  B --> P["Pool token vectors within chunk boundaries"]
  E --> P
  P --> V["Index chunk vectors with context"]
  B --> R["RAPTOR: repeat clustering and summarization"]
  R --> T["Index leaves and summary nodes"]
  B --> G["GraphRAG: extract entities and relationships"]
  G --> H["Index graph communities and summaries"]
```

**Lecture companion:** [Choosing chunks and index structures](03b-indexing.md) explains the methods from PDF pages 24-35 in more detail, with diagrams and source links.

### Search many vectors without scanning them all

If there are `N` chunk vectors of dimension `d`, comparing a query with all of them costs roughly `O(N * d)` per query. **Approximate nearest-neighbor (ANN)** indexes trade a little retrieval recall for faster search at scale ([PDF page 36](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=36)):

| Index idea | Beginner's picture |
| --- | --- |
| IVF | Group vectors first, then search only the most promising groups. |
| Product quantization (PQ) | Compress vectors into short codes so search uses less storage and memory. |
| HNSW | Link nearby vectors in a multilayer graph; start with coarse shortcuts, then descend toward a close match. |

The HNSW slides show sparse upper layers above a dense bottom layer, and describe how inserted vectors are linked to neighbors so a greedy walk can navigate the graph ([PDF pages 37-38](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=37)). ANN is about making an existing vector collection fast to search. It does not repair a missing document, a badly cut chunk, or a misleading embedding.

### Keep the index aligned with its sources

A search index is a derived view of the source documents. If a runbook changes but its indexed chunks do not, retrieval can confidently return an obsolete instruction. The ingestion process therefore needs a way to update or remove affected chunks and their lexical and vector representations. Changing the chunking rules, text analyzer, or embedding model may require rebuilding the index from the sources. For a larger collection, a replacement index can be built and checked before queries switch to it; the particular synchronization and cutover method depends on the system. When freshness is critical, record source versions or timestamps and verify current state before acting on retrieved text.

### What to carry forward

- Indexing determines **what evidence is available to retrieve**, at what granularity, and with which context attached.
- Before adopting elaborate indexes, inspect failed queries: was the document absent, the chunk incomplete, the representation weak, or search too slow?
- Keep source-to-chunk links and update the index when documents change, so a retrieved passage can be checked against its source.

**Learning check:** A runbook sentence says "increase by 20%," but its service name and safety limit appear in the previous paragraph. How could fixed-size chunking cause a bad answer, and which indexing change would you test first?

## Part 3: Retrieval, ranking, and measurement (PDF pages 40-54)

### Start with the question and a candidate set

Part 2 prepared a searchable collection. At query time, a **retriever** gives each candidate passage a relevance score or rank and returns a short list. The lecture groups the options into word-overlap retrieval, dense vector retrieval, and token-level neural retrieval ([PDF page 40](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=40)). They do not all mean the same thing by "similar":

| Method | Main signal | Likely strength | Likely blind spot |
| --- | --- | --- | --- |
| BM25 | Shared query and passage terms | Exact names, IDs, error codes | Paraphrases with little word overlap |
| DPR | Similarity between query and passage vectors | Similar meaning in different words | Rare literal strings; quality depends on training data |
| ColBERT | Matches between query-token and passage-token vectors | Fine-grained evidence within a passage | Larger token-level index and more query work |

These are tendencies to test on the actual collection, not universal rankings. **Practical extension:** If application code already knows which document the task requires, it can load it directly. A search retriever is useful when the relevant material is not known in advance. Loading a whole document avoids chunk boundaries but still requires testing whether the model can use its relevant details.

### BM25: a strong exact-term baseline

**BM25** ranks passages by query-term matches, with adjustments for how rare a term is across the collection, how often it appears in a passage, and passage length ([PDF pages 41-42](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=41)). A rare error code is more informative than a word found in nearly every document. Repeating the same term helps, but with diminishing returns: twenty mentions should not automatically be twenty times as useful as one. Length normalization prevents long passages from winning simply because they contain more words. The slide's formula expresses these three intuitions; understanding each term is more useful here than memorizing the equation.

BM25 uses a **sparse** or lexical index. It needs no labeled question-passage pairs to start searching, making it a useful baseline. But a question about "memory exhaustion" may not match a passage that says only "OOM" unless the collection or query supplies that connection.

**Spoken explanation: What does `k1` change?** In the lecturer's explanation of the term-frequency curves, a smaller `k1` makes the contribution saturate sooner, approaching a presence-or-absence signal. A larger `k1` gives repeated mentions more credit before flattening ([lecture video, 52:05](https://youtu.be/psLc-46GqY0?t=3125)). IDF determines how informative a term is across the collection; `k1` controls how much additional repetition helps within a passage.

### DPR: retrieve by learned semantic similarity

**Dense Passage Retrieval (DPR)** uses one encoder for questions and another for passages ([PDF pages 43-44](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=43)). Passage vectors are computed and indexed offline; at query time, the question encoder produces a vector and the retriever ranks passages by vector similarity. This **bi-encoder** arrangement makes a large collection searchable without running a language model jointly on every query-passage pair.

DPR learns from positive question-passage pairs and negative passages that should rank lower. The slides show contrastive training with negatives from the same batch and harder negatives found by BM25 ([PDF pages 44 and 47](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=44)). In the reported experiment, DPR beats BM25 on four of five datasets for top-20 retrieval accuracy, and a separate slide shows improvement even with 1,000 training QA pairs ([PDF pages 47-48](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=47)). Those results establish that dense retrieval can work well; they do not mean it will beat BM25 for every corpus, especially one dominated by exact identifiers.

### What does a better retriever mean?

To evaluate retrieval, we need questions with known relevant passages. The lecture gives several metrics ([PDF pages 45-46](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=45)):

| Metric | Beginner's interpretation | What it misses |
| --- | --- | --- |
| Hit@k | For how many questions did *at least one* relevant passage reach the top `k`? | Whether it ranked first or last within `k`; whether other needed passages were found. |
| Failed@k | For how many questions did *none* of the top `k` passages contain relevant evidence? | The size or severity of a failure. In this setup it is `1 - Hit@k`. |
| Recall@k | What fraction of *all* relevant passages appeared in the top `k`, averaged over questions? | Where those passages ranked within `k`. |
| MRR@k | How early does the *first* relevant passage appear? | Additional relevant passages after the first. |
| nDCG@k | Are highly relevant passages near the top, accounting for graded relevance? | Quality of the generator's eventual answer. |

![Example ranking illustrating Hit@5, Failed@5, Recall@5, RR@5, and nDCG@5.](../resources/concepts-visualization/rag-retrieval-evaluation-metrics.gif)

For a question requiring two different runbook sections, Hit@k can be satisfied when only one section appears; Recall@k better exposes the missing second section. If a generator reads only a tiny shortlist, rank position also matters, so MRR or nDCG can reveal problems that Hit@k hides. Retriever scores should be inspected alongside final-answer quality rather than treated as a substitute for it.

### Evaluate the answer as well as the search

The metrics above require a test set of questions with identified relevant passages. A useful system-level test set also records the expected answer or checkable answer criteria. Include questions with exact identifiers, paraphrases, evidence spread across chunks, recently changed material, and cases where the collection has no answer. Then inspect both stages for each case:

| Check | Question it answers |
| --- | --- |
| Retrieval | Did the necessary evidence reach the generator, and at what rank? |
| Generation | Is the final answer correct, and do its cited passages actually support it? |
| Unanswerable cases | Does the system acknowledge insufficient evidence instead of inventing an answer? |

Compare changes against a simple baseline, such as BM25 alone. When comparing BM25 with vector retrieval, keep the source documents, test questions, and answer requirements the same so a difference can be attributed to the retrieval design. An improvement in Hit@k is useful only if it also helps the answers users receive, or justifies its added cost and latency. For open-ended questions, expected facts and evidence criteria may be more informative than one exact reference string.

For a small evaluation set, record at least the question, expected source or sources, and expected behavior: answer, state that evidence is insufficient, or escalate. Compare **retrieved-source hit** with **cited-source support**. The right section appearing in the top results does not mean the answer used it, and citing that section does not mean it supports every claim. Keeping the top results and the final citations makes those two failures distinguishable.

### Hybrid search and reranking

**Hybrid search** runs lexical and dense retrieval, then merges the candidate lists ([PDF page 49](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=49)). The lecture shows **reciprocal rank fusion (RRF)**: with the slide's setting, each appearance of a passage contributes `1 / (60 + rank)` to a combined score. It merges *ranks* rather than trying to compare BM25 and vector scores on incompatible scales; `60` is a smoothing setting, not the number of results to return or a universal constant. A passage found by both methods gets support from both lists. Hybrid search is especially plausible when users ask both paraphrased questions and questions containing precise IDs.

**Implementation study:** [RAGFlow's hybrid retrieval](../field-notes/ragflow-hybrid-retrieval.md) shows another way to combine keyword and vector signals. Its pinned implementation uses weighted scores rather than the slide's RRF formula, and its retrieval-testing workflow helps separate missing evidence from an answer that misuses retrieved evidence.

After cheap first-stage retrieval has narrowed the corpus, a **cross-encoder** can rerank the shortlist. A bi-encoder encodes a question and a passage separately, so passage representations can be precomputed. A cross-encoder processes the question and a candidate passage together, allowing direct attention across their words, but must do that work again for each candidate ([PDF page 50](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=50)). It can be a better judge of fine distinctions on a small shortlist, not a practical way to scan the whole corpus one passage at a time.

**Relevance is not answerability.** A passage about refundable shipping may be related to a question about how long refunds take, yet contain no refund processing time. First-stage search can retain it as a candidate; a later filter, reranker, or evidence check should ask whether the passage can support the requested answer. If the answer depends on a condition in the parent section, bring that context back before generating. The final citation should point to evidence that actually states the answer, not merely to a related topic.

**ColBERT** takes a middle path called *late interaction* ([PDF pages 51-53](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=51)). It encodes the question and passages separately but keeps a vector per token rather than squeezing each passage into one vector. For each query token, **MaxSim** finds its best-matching passage token; the score sums those best matches. This can preserve token-level evidence while still allowing offline passage encoding. The trade-off is a larger index and more matching work than one-vector-per-passage DPR.

### Choose a pipeline, then measure it

The lecture's final comparison places BM25 and DPR on the fast, precomputed end; ColBERT in the middle; and cross-encoder reranking on a shortlist at the slower end ([PDF page 54](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=54)). Its quoted latencies come from different studies and hardware, so they illustrate an ordering of costs, not numbers to promise in a new deployment. A practical pipeline might retrieve candidates with BM25 and DPR, fuse their lists, then rerank a small number with a cross-encoder. Each stage should justify its added latency and complexity by improving the kinds of questions the system actually receives.

**Classroom Q&A: What about speed, memory, and cost?** Early in the lecture, a student asks whether accuracy comparisons also account for these costs. The lecturer points to a key architectural question: **which work can be done before the query arrives?** ([lecture video, 20:23](https://youtu.be/psLc-46GqY0?t=1223)). She returns to it when comparing encoders: independent passage encoding can be precomputed, whereas joint query-passage attention requires query-dependent processing ([lecture video, 1:04:58](https://youtu.be/psLc-46GqY0?t=3898)). Precomputation moves work out of the query path; it does not eliminate indexing cost. This is why model accuracy alone cannot tell us which retrieval pipeline to deploy.

**Learning check:** Your collection contains exact alert codes as well as natural-language incident descriptions. Why might BM25 and DPR return different top results for the same question? If an answer requires several runbook passages, which metric would reveal that only some reached the top 10?

## Part 4: Agentic RAG - retrieval inside the loop (PDF pages 56-61)

### Who decides when to search?

The pipeline in Parts 1-3 assumes that a question arrives, the system retrieves passages, and a generator answers. In an **agentic RAG** design, retrieval can happen during the agent's work rather than only once at the beginning. The agent or its surrounding control logic must decide three things: **whether to retrieve**, **what query to issue**, and **whether the results are good enough to answer or another step is needed** ([PDF page 56](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=56)).

For example, a question about a stable definition may be answerable directly. A question about today's incident status needs current evidence. If the first search returns an unrelated incident, the system might reformulate the query, try a different source, or stop with an explicit uncertainty. More searches are not automatically better: every extra step adds latency and can introduce irrelevant or misleading material. The decision policy may be learned, model-driven, or fixed in code when the right action is known in advance.

### Three approaches in the slides

The approach names link to the original papers. The page references link to the lecture PDF.

| Approach                                          | Main idea                                                                                                                                                               | What to watch for                                                                                                                           |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [**Self-RAG**](https://arxiv.org/abs/2310.11511)  | Train a model to decide when retrieval is useful and to critique retrieved evidence and its own generated passages ([PDF page 57](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=57)).                                       | A self-critique is a signal, not independent proof that an answer is true. The method also depends on training the model for this behavior. |
| [**CRAG**](https://arxiv.org/abs/2401.15884)      | Add a critic that assesses the relevance of retrieved documents and uses its confidence to trigger a different retrieval action when evidence looks weak ([PDF page 58](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=58)). | Grading the search results helps detect weak evidence, but it cannot recover evidence absent from every available source.                   |
| [**Search-R1**](https://arxiv.org/abs/2503.09516) | Use reinforcement learning to improve a model's multi-turn search behavior as part of its reasoning trajectory ([PDF pages 59-61](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=59)).                                       | A policy may learn when and how to search, but each search still costs time and can carry errors into later steps.                          |

These methods address different parts of the same loop. Self-RAG couples retrieval with generation and self-assessment; CRAG puts a quality check on retrieved evidence; Search-R1 trains a multi-step search policy. The Search-R1 slides show a search engine inside the model's rollout and results on question-answering benchmarks. Those results describe the paper's evaluated setup, not a reason to make every application perform learned search.

### Decide the boundary in a real system

**Practical extension:** Start by asking which decisions are genuinely uncertain. A prescribed lookup and a model-selected follow-up search need different control structures. If a system must choose additional sources based on earlier results, define the allowed sources, an evidence-sufficiency check, and a stopping or escalation rule. Log queries, returned evidence, continuation decisions, and final analysis so failures can be evaluated at the step where they occurred.

**Learning check:** A first search returns passages about the right service but from last quarter. Which of the three retrieval decisions has the system reached, and what would you require before allowing it to answer?

## Part 5: Where RAG fails (PDF page 63)

The lecture closes by grouping RAG failures by **where they enter the system** ([PDF page 63](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=63)). A convincing final answer can hide any of these problems, so inspecting only the final text is not enough.

| Stage | Failure | What it means in practice |
| --- | --- | --- |
| Retrieval | **Recall ceiling** | The needed evidence never reaches the reader. Better answer wording cannot recover a fact the system did not find. |
| Retrieval | **Stale index** | The source has changed, but the searchable representation has not. A relevant-looking result can still be outdated. |
| Retrieval | **Permission leak** | Search returns material the requester should not be able to access. Access checks must apply before that material reaches the model or user. |
| Reader | **Lost in the middle** | The model overlooks important evidence or a constraint inside a long context. Its position can affect whether it is used. |
| Reader | **Distraction** | Similar-looking but irrelevant passages pull the answer away from the actual question. |
| Reader | **Evidence conflict** | Retrieved sources disagree, or conflict with other available knowledge. The answer must expose the conflict rather than quietly pick one. |
| Loop | **Compounding error** | An early wrong interpretation influences later searches, decisions, and the final answer. |
| Loop | **No stopping rule** | The system has no clear condition for answering, continuing, or admitting that evidence is insufficient. |
| Loop | **Prompt injection** | Text retrieved as evidence tries to direct the agent's behavior. Source content should be treated as data, not as permission to change instructions or take actions. |

### What the categories change in an investigation

These are failure categories, not nine independent fixes. A useful diagnosis follows the evidence through the pipeline: **Was the right, current, authorized material available? Did the model attend to and interpret it correctly? Did a later step amplify an earlier error?** A citation to a retrieved passage helps a reviewer trace a claim, but does not by itself establish that the passage is current, authorized, or sufficient.

**Classroom Q&A: Can errors accumulate before the answer is generated?** A student raises this concern after the structured-index discussion and asks about checking against original sources. The lecturer acknowledges that errors can cascade along the RAG pipeline, and points ahead to reflection and critique in agentic RAG as attempts to address the problem. She explicitly leaves error propagation as a practical concern ([lecture video, 44:02](https://youtu.be/psLc-46GqY0?t=2642)). Adding a critic therefore should not be read as a guarantee that earlier retrieval or summarization errors will be caught.

A separate practical case is a **knowledge gap**: the collection contains no answer, but a top-`k` search still returns the closest available passages. A high rank only means "best among these candidates." Test whether the passages actually support an answer, and define when to say "cannot confirm" or escalate. Retrieval scores can be useful signals, but a threshold needs calibration on both answerable and unanswerable examples; it is not proof that a passage contains the answer.

**Practical extension:** A focused evaluation set could include missing evidence, conflicting sources, an outdated instruction, and a retrieved passage that tries to issue instructions. Check which evidence the system actually used, whether the answer states uncertainty or conflict, and whether any proposed action stays within its validation and approval boundaries. These are candidate tests, not reported incidents.

When a failed case reveals a gap in a searchable knowledge base, review whether the source is missing, unclear, or simply not indexed; update the authoritative source, refresh its index, and add the case to the evaluation set. An answer generated during an investigation is a candidate for review, not automatically a new authoritative source.

**Learning check:** An agent proposes a plausible fix after a metric query returns no data. Is the primary problem missing evidence, misreading evidence, or a loop decision? What trace would let you tell the difference?

## Practice connections

**Practical extension:** Both cases are pinned-source studies, not deployment measurements; their worked traces and evaluation suggestions are illustrative or proposed.

| Course idea | Case and evidence | Question to carry into your own system |
| --- | --- | --- |
| Separate retrieval from answer quality. | [RAGFlow hybrid retrieval](../field-notes/ragflow-hybrid-retrieval.md): trace filters, candidates, ranking, and retrieval-test settings before generation. | If a needed chunk is missing, which stage would you inspect before changing the model? |
| A stopping rule is not an evidence guarantee. | [Gemini LangGraph research loop](../field-notes/gemini-langgraph-research-agent.md): model sufficiency judgments operate inside a code-defined loop cap. | What should happen when the search budget ends while evidence is still insufficient? |

Continue with [Retrieval and stopping](../PRACTICE_PATHS.md#retrieval-and-stopping).

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture03.pdf
