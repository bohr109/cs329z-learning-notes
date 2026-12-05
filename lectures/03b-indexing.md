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

```mermaid
flowchart LR
  D["Document:<br/>Orion Cloud - Q2 2025 ...<br/>Revenue grew by 3%"] --> S{"Split every N tokens"}
  S --> C1["Chunk 1:<br/>Orion Cloud - Q2 2025 ..."]
  S --> C2["Chunk 2:<br/>Revenue grew by 3%"]
  C2 -.-> X["Problem: Chunk 2 does not identify<br/>the company or quarter"]
```

### Overlapping chunks

Adjacent chunks share some text. Sentences at the boundary appear in both chunks. Thus, facts that cross the boundary remain together.

```mermaid
flowchart LR
  subgraph C1["Chunk 1"]
    A1["Sentence 1"] --> A2["Sentence 2"] --> A3["Sentence 3"]
  end
  subgraph C2["Chunk 2"]
    B3["Sentence 3: repeated"] --> B4["Sentence 4"] --> B5["Sentence 5"]
  end
  A3 -. Same text .- B3
```

### Structure-, meaning-, or model-guided chunking

The system divides text at headings, paragraphs, or topic changes. Content from the same section stays in one chunk.

```mermaid
flowchart LR
  D["Document"] --> S{"Split at headings and paragraphs"}
  S --> C1["Chunk A:<br/>## Orion Cloud - Q2 2025<br/>Revenue grew by 3%. ..."]
  S --> C2["Chunk B:<br/>## Nova Edge - Q2 2025<br/>..."]
```

### Contextual Retrieval

This method changes the *indexed text*.

The system generates a prefix for each chunk once, before it builds the index.

```mermaid
flowchart LR
  D["Whole document"] --> L["LLM generates context<br/>once per chunk, before indexing"]
  C["Chunk:<br/>Revenue grew by 3%"] --> L
  L --> P["Prefix:<br/>From Orion Cloud's<br/>Q2 2025 report"]
  P --> M["Prefix + chunk"]
  C --> M
  M --> E["Embedding index"]
  M --> B["BM25 index"]
```

Sources: [PDF pages 26-29](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=26) and [Introducing Contextual Retrieval (Anthropic)](https://www.anthropic.com/engineering/contextual-retrieval).

The retrieval improvement on page 29 describes that experiment's results. The same improvement is not guaranteed for a different document collection.

### Late Chunking

Encode the text directly to calculate a vector for each token. These token vectors contain information from the text's context.

Combine the token vectors within each chunk to form its chunk vector. For example, take their mean.

```mermaid
flowchart TB
  subgraph A["Standard approach: split, then encode"]
    direction LR
    a1["1. Split into chunks"] --> a2["2. Encode each chunk separately<br/>Tokens see only their own chunk"] --> a3["3. Take the mean<br/>to form a chunk vector"]
  end
  subgraph B["Late Chunking: encode, then split"]
    direction LR
    b1["1. Encode the whole document together<br/>Tokens see the full text"] --> b2["2. Divide token vectors<br/>by chunk boundaries"] --> b3["3. Take the mean<br/>to form a chunk vector"]
  end
```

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

```mermaid
flowchart BT
  L1["Chunk: Orion Q2<br/>Revenue growth"] --> S1["Summary: revenue growth across companies"]
  L2["Chunk: Nova Q2<br/>Revenue growth"] --> S1
  L3["Chunk: Orion Q2<br/>Rising costs"] --> S2["Summary: cost changes across companies"]
  L4["Chunk: Nova Q2<br/>Rising costs"] --> S2
  S1 --> R["Root summary: overall Q2 performance across companies"]
  S2 --> R
```

One retrieval option searches nodes from all levels together.

```mermaid
flowchart LR
  Q1["Question: What was Orion Cloud's<br/>growth in Q2?"] --> LEAF["Match a leaf node<br/>Details"]
  Q2["Question: What are the growth patterns<br/>across all reports?"] --> SUM["Match a summary node<br/>Themes"]
```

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

```mermaid
flowchart LR
  A["1. Text chunks"] --> B["2. LLM extracts<br/>entities and relationships"]
  B --> C["3. Combine into a graph"]
  C --> D["4. Detect communities<br/>Group by connections"]
  D --> E["5. LLM summarizes<br/>each community"]
```

The following diagram uses Orion Cloud to expand steps 3 to 5.

```mermaid
flowchart LR
  subgraph CA["Community A"]
    O["Orion Cloud"] -- Revenue growth --> G1["3%"]
    O -- Reporting period --> Q["Q2 2025"]
    O -- Development team --> T1["Orion Team"]
  end
  subgraph CB["Community B"]
    N["Nova Edge"] -- Revenue growth --> G2["..."]
    N -- Reporting period --> Q2["Q2 2025"]
    N -- Development team --> T2["Nova Team"]
  end
  CA --> SA["Community A summary:<br/>Orion Cloud's growth"]
  CB --> SB["Community B summary:<br/>Nova Edge's growth"]
```

At query time, the system uses community summaries to answer broad questions:

1. Generate a partial answer from each community summary.
2. Combine the partial answers into a final answer.

```mermaid
flowchart LR
  Q["Question: What are the main trends<br/>across product lines?"] --> SA["Community A summary"]
  Q --> SB["Community B summary"]
  SA --> PA["Partial answer A"]
  SB --> PB["Partial answer B"]
  PA --> F["Combine into the final answer"]
  PB --> F
```

Entity and relationship extraction requires many LLM calls. Extraction can also fail. For example, it can miss a relationship or treat two different entities as one.

Sources: [PDF pages 34-35](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=34) and [GraphRAG paper](https://arxiv.org/abs/2404.16130).

---

## Where each method enters the pipeline

This simplified diagram shows alternative indexing paths. It does not specify a required sequence.

The system can combine choices. For example, it can split at headings and then add contextual explanations.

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

## How these methods help RAG

Chunk boundaries determine which facts stay together. Contextual Retrieval adds document context to indexed text. Late Chunking carries document context into chunk vectors. RAPTOR and GraphRAG add summaries that help retrieval connect information across passages.

## Check your understanding

1. How do chunking, Contextual Retrieval, and Late Chunking differ in what they change? Which can improve context without adding text to a chunk?
2. What does RAPTOR group, and what does GraphRAG group? How can their summaries help answer questions that require several passages?
3. Why does finding a relevant summary not prove that an answer is supported? What would you check before keeping a more complex index?
