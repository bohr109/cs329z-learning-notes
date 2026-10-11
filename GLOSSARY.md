# Agent Engineering Glossary

A quick-reference lookup for core acronyms, concepts, and engineering terms across the CS 329Z lecture notes and concept guides.

While [INDEX.md](INDEX.md) is organized around questions, this glossary is organized around terms to help you quickly find the relevant course material when encountering an unfamiliar acronym.

---

## Agent Architectures & Systems

### Compound AI System
- A system that solves complex tasks by combining a language model with external components such as retrievers, execution sandboxes, and programmatic control logic, rather than relying on a single monolithic model call.
- *Course reference:* [Lecture 1: Compound systems and control](lectures/01-introduction-to-agentic-systems.md#compound-systems-and-control) | [Workflows versus agents](concepts/workflows-vs-agents.md)

### ReAct (Reasoning and Acting)
- An agent paradigm that interleaves natural language reasoning traces ("thoughts") with action commands to external tools, allowing the model to plan, track state, and adapt based on observations.
- *Course reference:* [Lecture 1: ReAct compared with chain-of-thought](lectures/01-introduction-to-agentic-systems.md#react-compared-with-chain-of-thought)

### CoT (Chain-of-Thought)
- A prompting technique where the model generates intermediate natural language reasoning steps before outputting a final answer, improving performance on multi-step reasoning tasks.
- *Course reference:* [Lecture 1: ReAct compared with chain-of-thought](lectures/01-introduction-to-agentic-systems.md#react-compared-with-chain-of-thought)

### MCP (Model Context Protocol)
- An open standard protocol introduced to standardize how client applications and agent hosts expose tools, resources, and prompt context to language models through a client-server architecture.
- *Course reference:* [Lecture 1: Compound systems and control](lectures/01-introduction-to-agentic-systems.md#compound-systems-and-control)

---

## Model Training & Alignment

### SFT (Supervised Fine-Tuning)
- Training a pretrained language model on curated pairs of instructions and desired responses to teach it to follow formatting and conversational conventions.
- *Course reference:* [Training stages](concepts/training-stages.md) | [Lecture 2: Language model training](lectures/02-llms-for-builders.md#part-3-language-model-training-slides-92-118)

### RLHF (Reinforcement Learning from Human Feedback)
- A post-training method where human evaluators score or rank model candidate outputs to train a reward model, which then optimizes model behavior using reinforcement learning.
- *Course reference:* [Training stages](concepts/training-stages.md) | [Lecture 2: Language model training](lectures/02-llms-for-builders.md#part-3-language-model-training-slides-92-118)

### RLVR (Reinforcement Learning with Verifiable Rewards)
- A reinforcement learning approach that skips learned reward models by using automated programmatic checks (such as unit tests or exact math solutions) as the ground-truth reward signal.
- *Course reference:* [Training stages](concepts/training-stages.md) | [Lecture 2: Language model training](lectures/02-llms-for-builders.md#part-3-language-model-training-slides-92-118)

---

## Inference & Latency

### KV Cache (Key-Value Cache)
- An inference optimization that stores previously computed attention key and value tensors in GPU memory to prevent redundant matrix recalculation during token-by-token autoregressive generation.
- *Course reference:* [Prefill, decode, and the KV cache](concepts/prefill-decode-and-kv-cache.md)

### Prefill vs. Decode
- The two fundamental phases of LLM inference: *prefill* processes all input prompt tokens in parallel, while *decode* generates output tokens sequentially one at a time using the KV cache.
- *Course reference:* [Prefill, decode, and the KV cache](concepts/prefill-decode-and-kv-cache.md)

### TTFT (Time to First Token)
- The elapsed time between submitting a prompt and receiving the very first output token, shaped by queueing, prompt processing (prefill), and the initial decode step.
- *Course reference:* [Prefill, decode, and the KV cache](concepts/prefill-decode-and-kv-cache.md)

### Self-Consistency
- An inference-time scaling strategy that samples multiple diverse reasoning paths from a model and selects the final answer via majority voting.
- *Course reference:* [Inference-time scaling](concepts/inference-time-scaling.md)

---

## Retrieval & RAG

### RAG (Retrieval-Augmented Generation)
- A compound architecture that fetches relevant documents from an external corpus and supplies them within the model's context window to ground generation in non-parametric facts.
- *Course reference:* [Lecture 3: RAG and agents](lectures/03-rag-and-agents.md)

### Marginalization (over retrieved passages)
- Summing out a variable that is not observed. In the RAG-Sequence formulation, the original RAG model weights each top-K passage's answer probability by the probability the retriever assigns to that passage, `p(y | x) ≈ Σ_z p(z | x) p(y | x, z)`; RAG-Token instead marginalizes over passages separately for each generated token. Training minimizes the negative marginal log-likelihood. Because the passage is treated as a latent variable, training needs question-answer pairs but no label saying which passage is correct ([Lewis et al., 2020](https://arxiv.org/abs/2005.11401)).
- *Course reference:* [Lecture 3: What the original RAG formulation adds](lectures/03-rag-and-agents.md#what-the-original-rag-formulation-adds)

### MIPS (Maximum Inner Product Search)
- Finding the stored vectors whose inner product with a query vector is largest. DPR scores a passage by the inner product of the passage and question embeddings, so its top-k step is a MIPS problem; approximate nearest-neighbor (ANN) indexes such as HNSW make it fast over large collections at a small cost in recall.
- *Course reference:* [Lecture 3: Search many vectors without scanning them all](lectures/03-rag-and-agents.md#search-many-vectors-without-scanning-them-all)

### BM25 (Best Matching 25)
- A widely used sparse/lexical retrieval algorithm based on inverted indexes and term frequency-inverse document frequency (TF-IDF) that excels at exact keyword and identifier matching.
- *Course reference:* [Lexical, dense, and hybrid retrieval](concepts/lexical-dense-and-hybrid-retrieval.md)

### DPR (Dense Passage Retrieval)
- A semantic retrieval technique that maps queries and passages into dense embedding vectors using dual-encoder neural networks, matching them via vector similarity rather than keyword overlap.
- *Course reference:* [Lexical, dense, and hybrid retrieval](concepts/lexical-dense-and-hybrid-retrieval.md)

### Hard negative
- A passage that looks relevant to a question, for example by sharing many of its keywords, but does not contain the answer. Training a dense retriever on hard negatives, alongside in-batch negatives (other questions' passages in the same batch), teaches it to separate near misses from real evidence; DPR mines its hard negatives with BM25.
- *Course reference:* [Lecture 3: DPR](lectures/03-rag-and-agents.md#dpr-retrieve-by-learned-semantic-similarity)

### ColBERT (Contextualized Late Interaction over BERT)
- A retrieval architecture that computes token-level vector representations for queries and documents, delaying interaction until a fast MaxSim operation to combine dense expressiveness with low latency.
- *Course reference:* [Lexical, dense, and hybrid retrieval](concepts/lexical-dense-and-hybrid-retrieval.md)

### CRAG (Corrective RAG)
- An agentic retrieval framework that employs a lightweight evaluator to assess the quality of retrieved passages, triggering web search fallback or query reformulation when retrieved evidence is insufficient.
- *Course reference:* [Agentic retrieval and stopping](concepts/agentic-retrieval-and-stopping.md)
