# qmd: tracing a local hybrid-search pipeline up to the agent handoff

**Contributor:** [@wiasliaw](https://github.com/wiasliaw)

**Source type:** Open-source implementation study.

**Evidence basis:** Reading of qmd's [README][readme], [`docs/SYNTAX.md`][syntax], and the source files `src/store.ts`, `src/llm.ts`, `src/ast.ts`, `src/cli/qmd.ts`, `src/mcp/server.ts`, and `src/index.ts` at one pinned commit. No evaluation was run to test each stage of qmd's pipeline. Behaviors inferred from the code are listed under Limits and open questions.

**Upstream snapshot:** [qmd commit `86d2365`](https://github.com/tobi/qmd/tree/86d2365d17fc682e491c2c53d1e4a884aee8682a) (October 14, 2026; `package.json` reports version 2.8.3). README and SYNTAX were accessed on November 2, 2026, and the source on November 9, 2026. Code links below use this commit so the described path stays fixed.

**Course connections:** [Lecture 3: the four-stage view](../lectures/03-rag-and-agents.md#an-operational-four-stage-view), [chunking](../lectures/03-rag-and-agents.md#chunking-changes-what-can-be-found), [contextual retrieval](../lectures/03-rag-and-agents.md#give-isolated-chunks-enough-context), [hybrid search and reranking](../lectures/03-rag-and-agents.md#hybrid-search-and-reranking), [who decides when to search](../lectures/03-rag-and-agents.md#who-decides-when-to-search), and [where RAG fails](../lectures/03-rag-and-agents.md#part-5-where-rag-fails-pdf-page-63); [Lecture 4: MCP](../lectures/04-tool-use.md#mcp-host-client-server). See also [lexical, dense, and hybrid retrieval](../concepts/lexical-dense-and-hybrid-retrieval.md) and [agentic retrieval and stopping](../concepts/agentic-retrieval-and-stopping.md).

## Case and context

### The question this implementation helps answer

qmd is a search engine for Markdown files that runs on the user's machine. Its [README][readme] calls it "ideal for your agentic flows" and says its `--json` and `--files` output formats are ["designed for agentic workflows"][readme-agents]. Given a question, qmd returns the most relevant documents and passages in a format an agent can read.

Lecture 3's [operational four-stage view](../lectures/03-rag-and-agents.md#an-operational-four-stage-view) divides a RAG system into ingestion, retrieval, augmentation, and generation. This note asks which of the four stages qmd implements and how, where qmd hands results to the agent and what the agent still has to do, and which settings change the pipeline's behavior.

The stage framework comes from the Lecture 3 note. qmd's documentation does not use it.

### Where qmd's boundary falls

| Stage | Done by | What happens |
| --- | --- | --- |
| Ingestion | qmd (`qmd update`, `qmd embed`) | Store each file in SQLite, build a keyword index, split files into chunks, and embed each chunk. |
| Retrieval | qmd (`qmd query`) | Rewrite the question, run keyword and vector searches, merge the ranked lists, and rerank the top candidates. |
| Augmentation | Split | qmd chooses which results to return and in what form: full documents or snippets, Markdown or JSON, with the user's path descriptions attached. The agent places them in a prompt. |
| Generation | The agent | qmd writes no answers. Its generative model only writes sub-queries for query expansion. The README's pipeline diagram [ends at "Final Results"][readme-fusion-diagram]. |

```mermaid
flowchart LR
  subgraph IDX["Ingestion: qmd update / qmd embed"]
    F["Markdown files<br/>collection + glob"] --> I["1. Store<br/>title, hash, docid"]
    I --> FTS[("documents_fts<br/>FTS5")]
    I --> C["2. Chunk<br/>≤900 tokens, 15% overlap<br/>break-point score x distance decay"]
    C --> E["3. Embed<br/>title prefix + chunk text"]
    E --> V[("sqlite-vec<br/>chunk vectors")]
  end

  subgraph QRY["Retrieval: qmd query"]
    Q["Question"] --> X["4. Transform<br/>expansion to lex / vec / hyde<br/>or a handwritten query document"]
    X -- "lex + original question" --> B["5. BM25 search<br/>metadata filter applied"]
    X -- "vec / hyde + original question" --> S["5. Vector search<br/>metadata filter applied"]
    FTS -.-> B
    V -.-> S
    B --> R["6. RRF fusion<br/>k=60, weights, top-rank bonus"]
    S --> R
    R --> RR["7. Rerank<br/>cross-encoder + position-aware blend"]
  end

  RR --> O["8. Handoff<br/>--json / --files / --md --full<br/>get / multi-get, context, MCP"]

  subgraph AG["Outside qmd: the agent"]
    O --> P["Augmentation: build the prompt"] --> G["Generation: write the answer"]
  end
```

## Approach and evidence

### What was read

Where the documents and the code disagree, this note follows the code and says so next to the claim. Terms used below:

| Term | Meaning |
| --- | --- |
| Chunk | A piece of a document produced by splitting. Vector search compares chunks. |
| Break point | A position where a chunk may end, such as a heading or a blank line. Each kind has a base score. |
| Query document | A multi-line query in which each line starts with a type (`lex`, `vec`, or `hyde`). |
| HyDE (Hypothetical Document Embeddings) | Searching with an embedded hypothetical answer instead of the question. |
| Intent | Background text that disambiguates a question. It does not search on its own. |
| Position-aware blend | qmd's name for how it mixes the fused rank with the reranker's score. |

### 1. Ingestion: one SQLite file

`qmd update` reads each collection (a directory and a glob pattern), parses each file's title, hashes its content, and stores the document. It writes [four kinds of records][tables]:

- `documents`: one row per file with its collection, path, title, and content hash.
- `content`: the full text, keyed by hash.
- `document_metadata`: optional typed metadata.
- `documents_fts`: the keyword index, an SQLite FTS5 table with [`filepath`, `title`, and `body` columns][fts-ddl]. BM25 search reads this index.

The short document ID (docid) is the [first six characters of the hash][docid] and is not stored separately. Chunking and embedding are separate steps, done by `qmd embed`.

FTS5's `unicode61` tokenizer does not split Chinese, Japanese, or Korean (CJK) text into words. qmd therefore [puts a space between every CJK character][cjk] before indexing, so each character becomes a token.

A document can declare typed metadata in a `qmd.metadata` frontmatter block. A document with [invalid metadata][readme-metadata] is still indexed, but searches with a metadata filter leave it out until it is fixed. The BM25 query does this with an [`extraction_error IS NULL` condition][search-fts].

Everything lives in one SQLite file: `~/.cache/qmd/index.sqlite` by default, or `.qmd/` inside a project after `qmd init`. Besides the tables above, `content_vectors` records each chunk's location (hash, sequence number, start position), the embedding model, and an embedding fingerprint. The fingerprint is a [hash of the model name, the prompt formats, the chunk size, and the overlap][fingerprint]. The vectors themselves are stored in a sqlite-vec table. `llm_cache` caches model outputs for query expansion and reranking.

The configuration file `index.yml` lists the directories to index and the models to use. According to the [README][readme-config], editing it does not rebuild the index. After changing what is indexed, run `qmd update`. After changing the embedding model, run `qmd embed`.

### 2. Chunking: scored break points

`qmd embed` splits each document into chunks of [at most 900 tokens, with an overlap set at 15% (135 tokens)][chunk-constants]. Each chunk records its content hash, its sequence number within the document (starting at 0), and its starting character position.

qmd scores Markdown break points and cuts at the best one near the target length, so that a section, a paragraph, or a code block tends to stay in one chunk. The [base scores][break-patterns] rise with structural level:

| Break point | Base score |
| --- | --- |
| `#` heading | 100 |
| `##` heading | 90 |
| `###` heading, code fence boundary | 80 |
| `####` heading | 70 |
| `#####` heading, horizontal rule | 60 |
| `######` heading | 50 |
| Blank line (paragraph boundary) | 20 |
| List item | 5 |
| Line break | 1 |

The [embedding path][token-chunking] works in two stages. The first stage chooses boundaries by character position. It converts the token settings to characters at an estimated 3 characters per token, giving a 2,700-character limit, a 405-character overlap, and a 600-character window:

1. Scan the document and record every break point with its base score.
2. When the current chunk approaches 2,700 characters, look for break points in the 600 characters before the target position (the window).
3. Discount each break point by its distance from the target: `finalScore = baseScore × (1 - (distance / window)² × 0.7)`, with distance and window in characters.
4. [Cut at the break point with the highest final score][best-cutoff].

The squared distance discounts nearby break points only slightly. At the far edge of the window, the multiplier is 0.3. A `#` heading 600 characters back (about 30) still beats a line break at the target (1), and a nearer heading beats a farther one.

Break points inside code fences are skipped, so code is usually not split. If the window contains no usable break point, qmd [cuts at the target position][chunk-loop]. The README says an oversized code block is ["kept whole when possible"][readme-chunking]. In the code, if every break point in the window lies inside the fence, the cut falls at the target position, inside the code block.

The second stage checks each chunk with the embedding model's tokenizer. A chunk of at most 900 tokens is kept. A longer chunk is split again, with a limit based on its own characters-per-token ratio and with regex break points only, until every piece fits. A chunk that still cannot be split is halved and, as a last resort, truncated to 900 tokens. The 900 tokens are therefore a ceiling, and the overlap and window do not always come to exactly 135 and 200 tokens. The code's comment estimates prose at about 4 characters per token and code at about 2: a 2,700-character chunk of prose comes to roughly 675 tokens, while one of code exceeds the limit and is split again.

```mermaid
flowchart LR
  A["Scan the document<br/>record break points and base scores"] --> B["Count characters from the last cut<br/>about 3 per token"]
  B --> C{"Near 2,700 characters?"}
  C -->|"No"| B
  C -->|"Yes"| D["Take the 600-character window before the target<br/>skip break points inside code fences"]
  D --> E["Score each break point<br/>baseScore × (1 − (d/600)² × 0.7)"]
  E --> F["Cut at the highest final score"]
  F --> G{"Text remaining?"}
  G -->|"Yes"| B
  G -->|"No"| T["Tokenize each chunk"]
  T --> K{"Over 900 tokens?"}
  K -->|"Yes"| RS["Re-split with the chunk's own<br/>characters-per-token ratio"]
  RS --> T
  K -->|"No"| H["Store hash / seq / pos for each chunk"]
```

For code files, `--chunk-strategy auto` adds syntax boundaries found by tree-sitter, a code parser, such as classes, functions, and imports, and [merges them with the regex scores][ast-scores]. The README lists `.ts`, `.tsx`, `.js`, `.jsx`, `.py`, `.go`, and `.rs`; the [extension map][ast-extensions] also accepts `.mts`, `.cts`, `.mjs`, and `.cjs`. Markdown always uses the default `regex` strategy.

### 3. Embedding: a title prefix on every chunk

`qmd embed` turns each chunk into a vector, a list of numbers in which texts with similar meanings land close together. Vector search can therefore find passages that use different words with the same meaning.

Before a chunk is embedded, qmd [prepends the document title][embed-format] in the form `title: {title} | text: {content}`, so every chunk's vector carries its document's title. At query time, the question is embedded with the same model in the form `task: search result | query: {query}`. These are the formats for the default model, EmbeddingGemma. When a Qwen3-Embedding model is configured, qmd switches automatically: the document becomes `{title}\n{content}`, and the query gets an instruction prefix.

The [default embedding model][default-models] is `embeddinggemma-300M-Q8_0`, about 300MB according to the [README's model table][readme-models]. It is downloaded from HuggingFace on first use and runs locally. The README recommends Qwen3-Embedding-0.6B for multilingual collections, including CJK text. Changing the embedding model requires re-embedding every document, because vectors from different models cannot be compared.

### 4. Query transformation: typed sub-queries

`qmd query` turns the question into typed sub-queries before searching. Each type is routed to one kind of search:

| Type | Search | Purpose |
| --- | --- | --- |
| `lex` | Keyword search (BM25) | Match exact words. |
| `vec` | Vector search | Find passages with a similar meaning. |
| `hyde` | Vector search | Compare documents with a hypothetical answer. |

Sub-queries come from qmd's expansion model or from the user, and a query cannot mix the two. A single line with no type prefix, or with an `expand:` prefix, goes to the expansion model, which writes `lex`, `vec`, and `hyde` sub-queries.

The expansion model is `qmd-query-expansion-1.7B-q4_k_m`, about 1.1GB, fine-tuned for this task. qmd [skips expansion][strong-signal-check] when the original question's BM25 result is already decisive: the top score is at least 0.85, it leads the second result by at least 0.15, and no intent was given. Only documents within the query's collections and metadata filter count toward this check. If the model's output contains no usable lines, or the model call fails, qmd [falls back][expansion-fallback] to sub-queries built from the original question itself.

A user can also skip the expansion model by writing a query document, one typed sub-query per line:

```
lex: rate limiter algorithm
vec: how does rate limiting work in the API
hyde: The API implements rate limiting using a token bucket algorithm...
```

[SYNTAX.md][syntax] covers the `lex` forms for prefixes, exact phrases, and exclusions, and asks for `hyde` lines of 50–100 words written like the expected answer.

A query document can include one `intent:` line that says what the question is about, next to at least one typed line. The CLI's `--intent` flag and the MCP `intent` parameter do the same. In the [SYNTAX example][syntax-intent], "performance" with the intent "web page load times" should rank web-performance content first. Intent affects reranking, chunk selection, and snippet extraction. It is [not sent to the expansion model][expand-query]; a [deprecation note in the SDK][expand-intent-deprecated] says intent text was being reproduced verbatim as sub-queries. SYNTAX.md still says intent "steers query expansion." In the code, intent affects expansion only indirectly: a query with an intent never takes the strong-signal shortcut, so expansion always runs.

Under automatic expansion, each `lex` sub-query produces one BM25 list, and each `vec` or `hyde` sub-query produces one vector list. The original question is searched both ways, and [both of its lists get double weight][hybrid-weights] in fusion. Expansion lists keep weight 1.

A query document is weighted differently. qmd runs every `lex` line first, then the `vec` and `hyde` lines, and drops lists with no results. The [first remaining list gets double weight][structured-weights], which is usually the first `lex` line's list.

Through MCP, the [`query` tool][mcp-query-schema] takes either a plain-text `query`, which the server expands, or a `searches` array of 1–10 typed sub-queries. The HTTP `/query` endpoint [requires `searches`][mcp-http-query]. Both `searches` paths follow the query-document route and its weighting. The tool description and the [README's MCP table][readme-mcp-params] say "First gets 2x weight." In the code, the double weight goes to the first sub-query, in `lex`-then-`vec`/`hyde` order, whose search returns results. A `vec` item listed first keeps it when no `lex` item returns results, and loses it when a later `lex` item does.

### 5. Retrieval: BM25 and vector search

Each sub-query produces one ranked list from one kind of search. The original question, under automatic expansion, produces two. Every search in `qmd query` requests [20 results][hybrid-query]. qmd also offers single-search commands: `qmd search` runs only BM25, and `qmd vsearch` runs only vector search, still with query expansion but keeping only `vec` and `hyde` sub-queries.

Both searches can apply a metadata filter based on frontmatter. Every result satisfies the filter, and filtering happens before fusion and reranking. A strict filter can return fewer results than requested.

BM25 search reads `documents_fts`. A term scores higher when it appears often in a document and rarely across the collection, adjusted for document length. qmd [weights the three columns][search-fts] at title 4, path 1.5, and body 1, so a match in the title counts most. FTS5 returns negative BM25 values. qmd takes the absolute value `|x|` and maps it to `|x| / (1 + |x|)`, a score from 0 up to (but not including) 1, where higher is better. The `lex` syntax for prefixes, phrases, and exclusions works only here. A CJK term in the query becomes an exact phrase over the character tokens created at indexing. With a filter, the filter runs over the complete match set before the top results are taken.

Vector search compares the query vector with every chunk vector in an [exact top-k cosine scan][knn-filter]. A metadata filter is applied inside the scan, so a selective filter still gets a full top-k of its own rows. [Results are collapsed][search-vec] to one per document, at its closest chunk, and scored as `1 - distance`, the cosine similarity. A `hyde` sub-query is embedded and compared the same way.

### 6. Fusion: RRF, list weights, and a top-rank bonus

qmd merges the ranked lists with [reciprocal rank fusion (RRF)][rrf], which uses only each document's rank in each list:

1. A document at a given rank in one list scores `weight / (60 + rank)`: 1/61 for first place, 1/62 for second, and so on. Under automatic expansion, the original question's two lists have weight 2, and the others weight 1.
2. A document's scores from all lists are added. A list that does not contain the document contributes 0.
3. Each document then receives a top-rank bonus from its best rank in any list: +0.05 for first place, +0.02 for second or third place.

A hypothetical example with three documents under automatic expansion:

| Document | Appears in | Sum | Best rank | Bonus | Total |
| --- | --- | --- | --- | --- | --- |
| A | 1st in the original question's BM25 list (weight 2) | 2/61 ≈ 0.0328 | 1 | +0.05 | 0.0828 |
| B | 2nd in the original question's vector list (weight 2), 4th in one `lex` list (weight 1) | 2/62 + 1/64 ≈ 0.0479 | 2 | +0.02 | 0.0679 |
| C | 5th in four lists (two of weight 2, two of weight 1) | 2/65 × 2 + 1/65 × 2 ≈ 0.0923 | 5 | 0 | 0.0923 |

The bonus lifts A above B, but C, which appears in many lists, still ranks first.

The [README explains][readme-fusion] the double weight and the bonus: "Pure RRF can dilute exact matches when expanded queries don't match. The top-rank bonus preserves documents that score #1 for the original query." With weight 1, a document that ranks first in only one list scores 1/61 ≈ 0.016, while a document that ranks fifth in two lists scores 2/65 ≈ 0.031.

The fused list is sorted, and the top 40 go to reranking. [`RERANK_CANDIDATE_LIMIT`][strong-signal] sets this default, and `--candidate-limit` overrides it. The README's [fusion steps][readme-fusion] differ from the code at this commit in three ways: they describe one LLM variation of the original question, every query searched in both indexes, and 30 candidates sent to reranking.

`qmd query --explain` prints each result's scoring: backend scores, RRF rank, weight, bonus, and every list's contribution. In the [README example][readme-explain], the original question's BM25 list ranks a document first with weight 2, contributing 2/61 ≈ 0.0328. The document's RRF base score is 0.123, and adding 0.05 gives 0.173.

### 7. Reranking and score blending

The reranker, `qwen3-reranker-0.6b-q8_0` (about 640MB), is a cross-encoder. It reads the question and a candidate together and outputs a relevance score. It does not read whole documents. For each of the 40 candidates, qmd [re-chunks the document at query time and picks one chunk][chunk-select]: the chunk containing the most question terms. Question terms are the question split on whitespace, keeping words longer than two characters. Intent terms count at [half weight][intent-weights]. If no chunk contains a term, the first chunk is used. Only that chunk goes to the reranker, and an intent, if given, is prepended to the question.

Reranker scores are [cached in `llm_cache`][rerank-cache], keyed by the rerank query (intent plus question), the model name, and the chunk text. If qmd cannot create a reranking context, every candidate [receives 0.5][rerank-fallback], marked internally as a `fallback` result. The caching code does not check that mark, so 0.5 is written to the cache under the same key as a real score. From the code, once the reranker works again, a repeated query with the same rerank query, model, and chunk would read the cached 0.5 instead of calling the model. This was not reproduced.

The final score [mixes two scores][blend]. The position score is `1 / rank` in the fused list: 1 for first place, 0.5 for second, 0.1 for tenth. The other is the reranker's score. The mix depends on the fused rank:

| Fused rank | Position-score weight | Reranker weight |
| --- | --- | --- |
| 1–3 | 75% | 25% |
| 4–10 | 60% | 40% |
| 11 and below | 40% | 60% |

The README says position-aware blending ["prevents the reranker from destroying high-confidence retrieval results"][readme-fusion]. In its `--explain` example, the fused first place ends with 0.89 = 0.75 × 1 + 0.25 × reranker score, so the reranker scored about 0.56.

With reranker scores between 0 and 1, the fused first place always scores at least 0.75 × 1 = 0.75. Every other position scores at most about 0.636, at 11th place (0.4 × 1/11 + 0.6 × 1). Reranking reorders positions 2 and below but never moves the first. The README's [score table][readme-scores] reads 0.8–1.0 as "highly relevant," yet the fused first place reaches 0.75 even when the reranker scores it 0.

`--no-rerank` skips the reranker and scores each candidate `1 / rank`, which is faster on a CPU. The MCP `query` tool has a `rerank` parameter, true by default.

```mermaid
flowchart LR
  L1["BM25 list for the original question"] --> RRF
  L2["Vector list for the original question"] --> RRF
  L3["Lists for expansion sub-queries"] --> RRF
  RRF["RRF fusion<br/>weight / (60 + rank)<br/>original question's lists ×2"] --> BON["Top-rank bonus<br/>best rank 1: +0.05<br/>best rank 2–3: +0.02"]
  BON --> TOP["Top 40<br/>--candidate-limit"]
  TOP --> CH["One chunk per candidate<br/>most question terms"]
  CH --> RER["Cross-encoder rerank<br/>Qwen3-Reranker-0.6B"]
  RER --> BL{"Blend by fused rank"}
  BL -->|"1–3"| M1["75% position + 25% reranker"]
  BL -->|"4–10"| M2["60% position + 40% reranker"]
  BL -->|"11+"| M3["40% position + 60% reranker"]
  M1 --> OUT["Final order"]
  M2 --> OUT
  M3 --> OUT
  TOP -.->|"--no-rerank"| OUT
```

### 8. The handoff to the agent

qmd decides what to return and in what form. The agent builds the prompt and writes the answer.

The [README][readme-agents] presents `--json` (structured results) and `--files` (a list of relevant files) as the agent-oriented formats. `--full` returns whole documents instead of snippets. A JSON result carries the path, docid, title, context, score, and either the full body or a snippet around the match.

Context is a description the user attaches to a path with `qmd context add`, for example `qmd context add qmd://notes "Personal notes and ideas"`. The README calls context ["the key feature of QMD"][readme-context] because it helps an LLM judge what a document is for. The [code that attaches context to search results][context-for-file] joins the global context with every matching path prefix, from general to specific. Context is added only when results are assembled. Expansion, search, and reranking do not use it.

To read full text, the agent calls `qmd get` for one document by path or docid, optionally a line range, or `qmd multi-get` for a glob or a comma-separated list. `multi-get` [skips files over 64KB][multi-get] unless `--max-bytes` raises the limit. The MCP server offers the same operations as tools: `query`, `get`, `multi_get`, `status`, and `metadata`.

## Lessons and trade-offs

### Fusion weights, the bonus, and the blend

RRF sidesteps comparing BM25 scores with cosine similarities. Plain RRF favors documents that appear in many lists, though, and query expansion creates many lists. qmd counters this with double weight on the original question's lists and the top-rank bonus. Document C in the fusion example shows how far that protection goes. Both constants act relative to `k = 60`, so changing `k` or the number of expansion lists changes how much they protect.

The blend then protects the fused first place completely, as worked out in section 7. An agent that stops on `minScore`, or reads 0.8 as "highly relevant," can accept the top result for a question the collection cannot answer.

### What the reranker sees

qmd keeps cross-encoder cost down with 40 candidates, one chunk each, and a chunk picked by literal term overlap rather than by a model. The comment in the [chunk-selection code][chunk-select] calls reranking full bodies "the critical perf lesson that motivated this refactor." The reranker judges only the chunk it receives. If the answer sits in another chunk of the same document, the reranker scores the wrong text.

### Cached fallback scores

The fallback score of 0.5 looks like a real score and goes into the same cache. A temporary reranker failure can therefore keep shaping later results without an error message.

## Course connections

These connections are the contributor's reading. They are not claims made by the course or by qmd.

### Lecture 3: indexing and ranking

qmd's chunker uses two strategies from the [lecture's chunking table](../lectures/03-rag-and-agents.md#chunking-changes-what-can-be-found): splitting by structure and overlapping neighboring chunks. Its 900-token limit is larger than the slide's example range of 100–500 tokens, which the lecture gives as examples. Its overlap is set at 15%, inside the slide's 10–20%, though qmd estimates it in characters. The title prefix resembles [contextual retrieval](../lectures/03-rag-and-agents.md#give-isolated-chunks-enough-context) in adding identifying text before embedding, but no LLM writes a description: qmd adds only the title, which BM25 already indexes as its own weighted column. Whether the title alone captures part of the slide's measured gains is untested.

For ranking, qmd implements the [hybrid-search slide's](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=49) RRF formula, `1 / (60 + rank)`, and adds list weights and a top-rank bonus that the slide does not show. Its reranker follows the [cross-encoder trade-off](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=50): it reads the question and a passage together, and only for a short list. The position-aware blend is qmd's own design.

### Lecture 3: what qmd leaves to the agent

The [four-stage view](../lectures/03-rag-and-agents.md#an-operational-four-stage-view) notes that augmentation "is easy to overlook: finding the right passage does not help if it is omitted from the generator's context or stripped of its source." qmd does half of augmentation. It picks snippets or full documents and attaches paths, docids, and context. The agent decides what enters the prompt.

[Agentic RAG](../lectures/03-rag-and-agents.md#who-decides-when-to-search) names three decisions: whether to retrieve, what query to issue, and whether the results are good enough. qmd leaves the first to the agent. The second belongs to qmd's expansion model with a plain `query`, and to the agent with `searches`. For the third, the 0.75 floor means qmd's score cannot settle it. The [knowledge-gap case in Part 5](../lectures/03-rag-and-agents.md#what-the-categories-change-in-an-investigation) says the same: "A high rank only means 'best among these candidates.'" The [agentic retrieval and stopping concept](../concepts/agentic-retrieval-and-stopping.md) covers this stopping decision. Part 5's stale-index failure applies too: editing `index.yml` changes nothing until `qmd update` or `qmd embed` runs.

### Lecture 4: MCP tool descriptions

An MCP client reads each tool's description through [`tools/list`](../lectures/04-tool-use.md#mcp-host-client-server). qmd's `query` description says "First gets 2x weight," but `lex` items run first. An agent that puts its most important `vec` sub-query first, followed by a `lex` sub-query that returns results, gives the double weight to the `lex` list instead.

## Limits and open questions

### Boundaries

This is a reading of one upstream commit. No evaluation tested qmd's stages one by one, so recall, latency, and answer quality were not measured at any stage. Model sizes and the score table come from the README. Three behaviors are inferred from the code and were not reproduced: the cached fallback score, the cut inside an oversized code block, and the chunk choice for questions without spaces. Snippet extraction, the metadata filter grammar, qmd's response to a changed embedding fingerprint, and the per-collection update commands were not traced.

### Open questions

- BM25 turns a CJK term into an exact character phrase, and chunk selection splits the question on whitespace, so a Chinese question without spaces is one long term in both places. Does BM25 then miss paraphrased Chinese questions, and does the reranker usually get the first chunk? How much does Qwen3-Embedding change this?
- For documents with uninformative titles, does the title prefix help or add noise?
- Do agents that stop on `minScore` accept unanswerable results because of the 0.75 floor?
- Does the cached 0.5 show up after real reranker failures, and do later qmd versions mark or skip it?

[readme]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/README.md
[readme-context]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/README.md#L45
[readme-agents]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/README.md#L74-L87
[readme-mcp-params]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/README.md#L186-L195
[readme-fusion]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/README.md#L543-L558
[readme-scores]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/README.md#L560-L567
[readme-models]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/README.md#L580-L590
[readme-config]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/README.md#L778-L794
[readme-metadata]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/README.md#L940-L960
[readme-explain]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/README.md#L1261-L1291
[readme-chunking]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/README.md#L1471-L1513
[readme-fusion-diagram]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/README.md#L1514-L1551
[syntax]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/docs/SYNTAX.md
[syntax-intent]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/docs/SYNTAX.md#L105-L119
[chunk-constants]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L164-L173
[fingerprint]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L175-L184
[break-patterns]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L216-L235
[best-cutoff]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L300-L349
[token-chunking]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L3833-L3936
[chunk-loop]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L418-L470
[strong-signal]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L476-L482
[cjk]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L922-L950
[fts-ddl]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L1076-L1081
[tables]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L1255-L1310
[docid]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L2724-L2729
[context-for-file]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L4142-L4222
[search-fts]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L4710-L4800
[knn-filter]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L4842-L4873
[search-vec]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L4976-L5040
[expand-query]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L5264-L5270
[rerank-cache]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L5319-L5364
[rrf]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L5371-L5413
[intent-weights]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L6024-L6028
[hybrid-weights]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L6247-L6249
[hybrid-query]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L6251-L6403
[strong-signal-check]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L6283-L6306
[chunk-select]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L6406-L6431
[blend]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L6496-L6512
[structured-weights]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/store.ts#L6726-L6789
[ast-extensions]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/ast.ts#L36-L48
[ast-scores]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/ast.ts#L153-L172
[embed-format]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/llm.ts#L86-L121
[default-models]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/llm.ts#L280-L285
[expansion-fallback]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/llm.ts#L1706-L1721
[rerank-fallback]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/llm.ts#L1733-L1748
[expand-intent-deprecated]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/index.ts#L267-L277
[mcp-query-schema]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/mcp/server.ts#L396-L430
[mcp-http-query]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/mcp/server.ts#L1191-L1215
[multi-get]: https://github.com/tobi/qmd/blob/86d2365d17fc682e491c2c53d1e4a884aee8682a/src/cli/qmd.ts#L1389-L1485
