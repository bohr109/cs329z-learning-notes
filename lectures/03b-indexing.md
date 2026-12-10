# Choosing chunks and index structures

**Course connection:** [Lecture 3: Indexing](03-rag-and-agents.md#part-2-indexing---what-can-the-retriever-search-pdf-pages-23-38) | [PDF pages 24-35](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=24)

**Reading time:** about 5 minutes.

## The question

How do chunk boundaries, added context, and index structures affect the evidence a RAG system can retrieve?

## Different chunking and indexing methods

This section compares seven methods. The first three select chunk boundaries. Contextual Retrieval adds text to chunks. Late Chunking changes how the system calculates chunk vectors. RAPTOR builds a tree of summaries. GraphRAG builds a graph and community summaries.

### Chunking methods

| Method | How it divides or prepares chunks | When to use it | Main cost |
| --- | --- | --- | --- |
| **Fixed-size chunking** | Divide documents after a fixed number of tokens. | Long documents need shorter search units. | A boundary can separate a fact from its subject or conditions. |
| **Overlapping chunks** | Repeat some text at adjacent boundaries. | Important facts cross a boundary. | Repeated text takes more index space. Results can also repeat. |
| **Structure-, meaning-, or model-guided chunking** | Use headings, paragraphs, topic changes, or selected boundaries to divide text. | Documents contain complete sections that should stay together. | Boundaries and chunk sizes vary. Poor boundaries can still omit conditions. |
| **Contextual Retrieval** | Add a short explanation to each chunk, usually with an LLM. | A chunk lacks important information when read alone. | Generating and storing extra text adds cost. The generated context can be incorrect. |
| **Late Chunking** | Encode the whole long document at once. Token vectors carry document context. Combine token vectors within each chunk into a chunk vector. | Chunk vectors need information from the surrounding document. | A suitable long-context embedding model is necessary. Document-level encoding also needs more computation. |

The first three rows expand the chunking options on [PDF pages 24-25](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=24). A related choice is the retrieval unit: a whole file, a section, or a smaller chunk. See [Retrieval units and indexing](../concepts/retrieval-units-and-indexing.md).

### Methods that connect information across the collection

| Method | What changes in the index | When to use it | Main cost |
| --- | --- | --- | --- |
| **RAPTOR** | Use the original text chunks as leaf nodes. Group semantically related nodes, summarize each group as a parent node, and repeat to form higher levels. | Questions need details or a broad view. | Summaries and tree maintenance add cost. Summaries can lose details. |
| **GraphRAG** | Extract entities and relationships from text to build a knowledge graph. Use community detection to form a hierarchy and generate community summaries. | Questions ask for themes or trends across the whole collection, with evidence spread across many documents. | Extraction, summaries, and graph maintenance add cost. They can also introduce errors. |

---

### Fixed-size chunking

The system divides a document every N tokens. The boundaries do not depend on the content. Thus, a boundary can separate a heading from a fact.

### Overlapping chunks

Adjacent chunks share some text. Sentences at the boundary appear in both chunks. Thus, facts that cross the boundary remain together.

### Structure-, meaning-, or model-guided chunking

The system divides text at headings, paragraphs, or topic changes. Content from the same section stays in one chunk.

The diagram compares the three ways to choose boundaries.

![Three ways to choose chunk boundaries. Fixed size: chunk 2 holds 'Revenue grew by 3%' without the company or quarter. Overlapping: sentence 3 appears in both chunks. By structure: each section stays in one chunk with its heading.](../resources/chunking-boundaries.svg)

### Contextual Retrieval

This method changes the *indexed text*.

The system generates a prefix for each chunk once, before it builds the index.

![Contextual Retrieval: before indexing, an LLM reads the whole document and a chunk and writes a prefix, 'From Orion Cloud's Q2 2025 report.' The prefix plus the chunk go into an embedding index and a BM25 index.](../resources/contextual-retrieval.svg)

Sources: [PDF pages 26-29](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=26) and [Introducing Contextual Retrieval (Anthropic)](https://www.anthropic.com/engineering/contextual-retrieval).

The retrieval improvement on page 29 describes that experiment's results. The same improvement is not guaranteed for a different document collection.

### Late Chunking

Encode the text directly to calculate a vector for each token. These token vectors contain information from the text's context.

Combine the token vectors within each chunk to form its chunk vector. For example, take their mean.

![Late Chunking compared with the standard approach. Standard: each chunk is encoded on its own, then its token vectors are averaged. Late Chunking: the whole document is encoded together, then token vectors are split at the chunk boundary and averaged, so chunk 2's vector was computed with 'Orion Cloud' in view.](../resources/late-chunking.svg)

Sources: [PDF pages 30-31](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=30) and [Late Chunking paper](https://arxiv.org/abs/2409.04701).

### RAPTOR

Questions can need different levels of abstraction: details or broad themes.

- "What was Orion Cloud's growth in Q2?" needs **details**. One passage contains the answer.
- "What are the growth patterns across all reports?" needs **themes**. The answer is spread across passages. No single passage is sufficient.

RAPTOR creates nodes at different levels of abstraction in advance.

1. Start with chunks. These are the leaf nodes.
2. Group chunks by semantic similarity.
3. Use an LLM to summarize each group. Each summary becomes a new node.
4. Repeat steps 2 and 3 with these summaries.
5. Continue until further grouping is no longer possible.

Higher nodes are more abstract. Lower nodes contain more detail.

Grouping depends on **meaning**, rather than document order. Thus, distant passages can belong to the same group. Growth descriptions from different reports are an example.

One retrieval option searches nodes from all levels together.

![A RAPTOR tree: four original chunks are summarized into 'revenue growth across companies' and 'cost changes across companies', which feed a root summary. A detail question matches a leaf; a theme question matches a summary.](../resources/raptor-tree.svg)

Detail questions match leaf nodes. Theme questions match summary nodes. The same index can support both types of questions.

The cost is that summaries can lose details from passages.

Sources: [PDF pages 32-33](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=32) and [RAPTOR paper](https://arxiv.org/abs/2401.18059).

### GraphRAG

RAPTOR groups semantically similar text nodes and summarizes each group. GraphRAG extracts entities and relationships from passages across the corpus to build a knowledge graph. It then groups closely connected entities into communities and summarizes each community. These summaries bring together related information from different source passages. They help RAG answer questions about themes or trends across the corpus. Check important relationships and claims against the source passages.

GraphRAG builds its index in five steps:

1. Divide documents into chunks.
2. Use an LLM to extract entities and their relationships from each chunk. Entities include companies, products, and dates.
3. Combine entities and relationships from all chunks into one graph.
4. Use a community detection algorithm to group related entities based on the graph's connection patterns. Each group is a **community**.
5. Use an LLM to summarize each community.

At query time, the system uses community summaries to answer broad questions:

1. Generate a partial answer from each community summary.
2. Combine the partial answers into a final answer.

The diagram follows two communities from the graph to a final answer. The upper part is built once, during indexing (steps 3 to 5); the lower part runs for each broad question.

![GraphRAG from communities to an answer. During indexing, Community A centers on Orion Cloud and Community B on Nova Edge, each with relationships such as revenue growth, reporting period, and development team, and each gets a summary. For a broad question, each summary yields a partial answer, and the partial answers are combined.](../resources/graphrag-communities.svg)

Entity and relationship extraction requires many LLM calls. Extraction can also fail. For example, it can miss a relationship or treat two different entities as one.

Sources: [PDF pages 34-35](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=34) and [GraphRAG paper](https://arxiv.org/abs/2404.16130).

---

## Where each method enters the pipeline

This simplified diagram shows alternative indexing paths. It does not specify a required sequence.

The system can combine choices. For example, it can split at headings and then add contextual explanations.

![Where each indexing method acts. After source documents are split at chosen chunk boundaries: original chunks are indexed as written; Contextual Retrieval indexes LLM-written context plus each chunk; Late Chunking indexes chunk vectors pooled from a whole-document encoding; RAPTOR indexes leaves and summary nodes; GraphRAG indexes communities and their summaries. Paths can be combined.](../resources/indexing-methods-in-pipeline.svg)

## How these methods help RAG

Chunk boundaries determine which facts stay together. Contextual Retrieval adds document context to indexed text. Late Chunking carries document context into chunk vectors. RAPTOR and GraphRAG add summaries that help retrieval connect information across passages.

## Check your understanding

1. How do chunking, Contextual Retrieval, and Late Chunking differ in what they change? Which can improve context without adding text to a chunk?
2. What does RAPTOR group, and what does GraphRAG group? How can their summaries help answer questions that require several passages?
3. Why does finding a relevant summary not prove that an answer is supported? What would you check before keeping a more complex index?
