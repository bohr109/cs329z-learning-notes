# Agent Engineering Glossary

A quick-reference lookup for core acronyms, concepts, and engineering terms across the CS 329Z lecture notes and concept guides.

While [INDEX.md](INDEX.md) is organized around questions, this glossary is organized around terms to help you quickly find the relevant course material when encountering an unfamiliar acronym.

---

## Agent Architectures & Systems

### Compound AI System
- A system that solves complex tasks by combining a language model with external components such as retrievers, execution sandboxes, and programmatic control logic, rather than relying on a single monolithic model call.
- *Course reference:* [Lecture 1: Compound systems and control](lectures/01-introduction-to-agentic-systems.md#compound-systems-and-control) | [Workflows versus agents](concepts/workflows-vs-agents.md)

### SWE-agent (and Mini SWE-Agent)
- A coding agent for resolving GitHub issues, evaluated on SWE-bench. It is Lecture 1's example of an agent: the LLM, not code, decides the steps. In the SWE-agent paper, the model produces a thought and a command at each step, following ReAct. Lecture 11 shows the same coding action in SWE-agent, Mini SWE-Agent, and Terminus 2 formats and notes that a model trained in one harness keeps its conventions. Mini SWE-Agent (mini-swe-agent in Lecture 11) is a separate harness with only a bash tool, a linear history, and an independent subprocess per action (Lecture 5).
- *Course reference:* [Lecture 1 companion: SWE-agent](lectures/01c-workflow-and-agent-examples.md#swe-agent-the-model-decides-the-steps) | [Lecture 5: Four different design choices](lectures/05-frameworks-and-orchestration.md#four-different-design-choices) | [Lecture 11: Harness overfitting](lectures/11-what-data-do-agents-need.md#harness-overfitting-learning-the-interface-along-with-the-skill) | [Workflows versus agents](concepts/workflows-vs-agents.md)

### ReAct (Reasoning and Acting)
- An agent paradigm that interleaves natural language reasoning traces ("thoughts") with action commands to external tools, allowing the model to plan, track state, and adapt based on observations.
- *Course reference:* [Lecture 1: ReAct compared with chain-of-thought](lectures/01-introduction-to-agentic-systems.md#react-compared-with-chain-of-thought)

### CoT (Chain-of-Thought)
- A prompting technique where the model generates intermediate natural language reasoning steps before outputting a final answer, improving performance on multi-step reasoning tasks.
- *Course reference:* [Lecture 1: ReAct compared with chain-of-thought](lectures/01-introduction-to-agentic-systems.md#react-compared-with-chain-of-thought)

### Reflexion
- An agent pattern that improves across attempts: an actor attempts the task, an evaluator judges the attempt, and a self-reflection step turns the feedback into a short written lesson that is stored for the next attempt. Nothing is retrained: the lesson is text placed in the next prompt. The loop helps when the evaluator can identify a real failure that the next attempt can address.
- *Course reference:* [Lecture 1 companion: Reflexion](lectures/01b-reflection-and-multi-agent-coordination.md#reflexion-learn-from-failed-attempts) | [Feedback-grounded revision](concepts/feedback-grounded-revision.md#a-revision-needs-a-signal)

### MCP (Model Context Protocol)
- An open standard protocol introduced to standardize how client applications and agent hosts expose tools, resources, and prompt context to language models through a client-server architecture.
- *Course reference:* [Lecture 1: Compound systems and control](lectures/01-introduction-to-agentic-systems.md#compound-systems-and-control) | [Lecture 4: MCP: host, client, server](lectures/04-tool-use.md#mcp-host-client-server)

### Agent skill (skill file)
- Packaged instructions that an agent can load for a kind of task, stored in a `SKILL.md` file whose metadata describes the skill and whose body holds the instructions. In the lectures' examples, a short description of each skill is added to the system prompt, and the agent reads the full instructions when the skill becomes relevant, which Lecture 6 calls *progressive disclosure*. Lecture 7 treats skill files as procedural memory, and the Lecture 7 note adds that, unlike Voyager's library of executable code skills, a skill file does not show that the agent learned the procedure from experience.
- *Course reference:* [Lecture 7: Skill files](lectures/07-agent-memory-architectures.md#skill-files-package-instructions-for-selective-loading) | [Lecture 6: Context is assembled for each model call](lectures/06-agent-design-patterns-and-scaffolds.md#context-is-assembled-for-each-model-call) | [Lecture 4: Practical extension: MCP and agent skills](lectures/04-tool-use.md#practical-extension-mcp-and-agent-skills) | [Tool interfaces and execution boundaries](concepts/tool-interfaces-and-execution-boundaries.md#where-agent-skills-fit)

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

### PPO
- A reinforcement learning method that, in the lecture's illustrated setup, uses four model roles: the policy being trained, a frozen reference model that a KL term uses to discourage drift, a frozen reward model that scores each response, and a trained value model that estimates expected future return at intermediate prefixes. Rewards and value estimates feed generalized advantage estimation (GAE), which forms the *advantage*: how much better or worse the sampled behavior did than an expected baseline. The four-model count describes this diagram, not every PPO implementation.
- *Course reference:* [Lecture 9: Reading the PPO diagram](lectures/09-optimization.md#reading-the-ppo-diagram) | [Rewards and relative advantages](concepts/rewards-and-relative-advantages.md#ppo-use-a-learned-value-baseline)

### GRPO (Group Relative Policy Optimization)
- A reinforcement learning method that replaces PPO's separately trained value model with a group baseline: it samples several responses to the same task, scores each with a reward, and, in the lecture's sequence-level version, sets each response's advantage to `(reward - group mean) / group standard deviation`. If every response in a group receives the same reward, the group gives no within-group contrast to learn from.
- *Course reference:* [Lecture 9: GRPO](lectures/09-optimization.md#grpo-compare-several-attempts-at-the-same-task) | [Rewards and relative advantages](concepts/rewards-and-relative-advantages.md#grpo-derive-the-baseline-from-a-group)

### DAPO
- A group-relative RL method that, like GRPO, scores several attempts at the same prompt and compares each with the group, so a group whose attempts all succeed or all fail gives no within-group reward contrast. DAPO's *dynamic sampling* keeps sampling and discards all-correct and all-wrong groups until the batch has enough mixed-reward prompts. Lecture 12 reports comparable accuracy in fewer training steps, although each step needs more sampling.
- *Course reference:* [Lecture 12: DAPO](lectures/12-data-selection-and-quality.md#dapo-why-equal-rewards-give-no-within-group-learning-signal) | [Rewards and relative advantages](concepts/rewards-and-relative-advantages.md#relative-advantages-make-task-selection-policy-dependent)

### Distillation (on-policy distillation)
- Transferring behavior from a teacher model to a student model. SFT on teacher-generated solutions is already a form of sequence-level distillation, while SFT on human-written demonstrations is not model-to-model distillation. *On-policy distillation* trains on the student's own attempts instead: the teacher supplies token probabilities at the prefixes the student generated, including mistaken ones, giving guidance at many token positions, whereas Lecture 9's RL example gives one final reward. Training updates the student's weights to reduce its divergence from the teacher on those attempts.
- *Course reference:* [Lecture 9: Supervised fine-tuning](lectures/09-optimization.md#supervised-fine-tuning-learn-from-demonstrated-behavior) | [Lecture 9: On-policy distillation](lectures/09-optimization.md#on-policy-distillation-teacher-feedback-on-the-students-own-path) | [Distillation and on-policy learning](concepts/distillation-and-on-policy-learning.md#sft-and-distillation-overlap)

### Decoder-only Transformer
- The model architecture that Lecture 2 builds step by step for next-token generation. Each token becomes an embedding with position information added, and a stack of repeated Transformer blocks transforms those vectors; in each block, causal self-attention lets a position draw only on itself and earlier positions. After the last block, a language-model head turns the final position's vector into scores over the vocabulary, which softmax converts into next-token probabilities. A decoding method then chooses a token, which is appended before the model runs again. Here *decoder* names the architecture, not the rule that chooses tokens.
- *Course reference:* [Lecture 2: Transformer and decoder, in plain language](lectures/02-llms-for-builders.md#transformer-and-decoder-in-plain-language) | [Lecture 2: From tokens to a next-token distribution](lectures/02-llms-for-builders.md#from-tokens-to-a-next-token-distribution) | [Lecture 2: What attention does](lectures/02-llms-for-builders.md#what-attention-does) | [Attention and usable context](concepts/attention-and-usable-context.md#the-idea)

### Causal attention mask
- A step in the model's attention calculation that lets each token position attend only to itself and earlier positions, never later ones, so the model cannot peek at future tokens during next-token prediction. It differs from a loss mask, which selects training targets, and from observation masking, which hides or shortens old tool results in later prompts.
- *Course reference:* [Lecture 2: What attention does](lectures/02-llms-for-builders.md#what-attention-does) | [Three masks do different jobs](concepts/agent-trajectories-and-loss-masking.md#three-masks-do-different-jobs)

### Loss mask
- A selector that marks which token positions count toward the training loss. In Lecture 11's supervised fine-tuning (SFT) example, agent outputs are prediction targets, while system, user, and tool tokens are context the model still reads but is not trained to reproduce; finer-grained masks can also leave out selected agent steps, as SWE-Prime and AgentRefine do in Lecture 12. Unlike observation masking, a loss mask does not remove anything from the model's input.
- *Course reference:* [Lecture 11: Anatomy of a trajectory](lectures/11-what-data-do-agents-need.md#anatomy-of-a-trajectory-what-is-the-model-learning-to-predict) | [Agent trajectories and loss masking](concepts/agent-trajectories-and-loss-masking.md#select-among-agent-outputs-too) | [Three masks do different jobs](concepts/agent-trajectories-and-loss-masking.md#three-masks-do-different-jobs)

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

### Decoding strategy (decoding method)
- A rule for turning a model's next-token probabilities into text by choosing tokens step by step; Lecture 2's slide 18 calls these rules "sampling (decoding) strategies." Greedy decoding takes the most likely token, temperature reshapes the distribution, top-k and nucleus (top-p) sampling limit the candidates, and beam search expands several high-scoring partial sequences together. A decoding strategy is separate from the decoder-only architecture and from the decode phase of inference, and the Lecture 2 note adds that reducing sampling diversity alone does not show that an output is correct.
- *Course reference:* [Lecture 2: Decoding is a design choice](lectures/02-llms-for-builders.md#decoding-is-a-design-choice) | [Lecture 2 slides, PDF page 18](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=18) | [Decoding strategy history](concepts/decoding-strategy-history.md) | [Prefill, decode, and the KV cache](concepts/prefill-decode-and-kv-cache.md#two-phases-of-inference)

### Self-Consistency
- An inference-time scaling strategy that samples multiple diverse reasoning paths from a model and selects the final answer via majority voting.
- *Course reference:* [Inference-time scaling](concepts/inference-time-scaling.md)

---

## Retrieval & RAG

### RAG (Retrieval-Augmented Generation)
- A compound architecture that fetches relevant documents from an external corpus and supplies them within the model's context window to ground generation in non-parametric facts.
- *Course reference:* [Lecture 3: RAG and agents](lectures/03-rag-and-agents.md)

### Chunking
- Dividing documents into smaller passages that become a retriever's search units, created during indexing. Lecture 3's slides compare fixed-size chunks (split after a set number of tokens), fixed-size chunks with overlap between neighbors, splits at headings, paragraphs, or topic boundaries, and chunks that add identifying context or have a model choose the boundaries. A boundary can separate a fact from its qualifier, as in Lecture 3's deadline example, where one split separates a due date from the rule that late days cannot be used. The Lecture 3 note's test is whether the smallest retrieved unit still contains enough evidence for the questions people ask.
- *Course reference:* [Lecture 3: Chunking changes what can be found](lectures/03-rag-and-agents.md#chunking-changes-what-can-be-found) | [Lecture 3 companion: Chunking methods](lectures/03b-indexing.md#chunking-methods) | [Retrieval units and indexing](concepts/retrieval-units-and-indexing.md#the-design-choice)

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

### Hit@k, Recall@k, MRR, and nDCG (retrieval metrics)
- Lecture 3's metrics for scoring a retriever on questions whose relevant passages are known, each computed over the top `k` results. Hit@k asks whether at least one relevant passage appears, ignoring its position (Failed@k is `1 - Hit@k`); Recall@k asks what fraction of all relevant passages appears; MRR@k (mean reciprocal rank) rewards an early first relevant passage, scoring `1 / rank` or 0 if none is in the top `k`; and nDCG@k (normalized discounted cumulative gain) discounts graded relevance by rank and normalizes by the ideal ranking. None of them checks the generated answer; Lecture 7's LoCoMo results report Recall@k separately from answer quality.
- *Course reference:* [Lecture 3: What does a better retriever mean?](lectures/03-rag-and-agents.md#what-does-a-better-retriever-mean) | [Lecture 3 slides, PDF page 45](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=45) | [Retrieval evaluation and answer grounding](concepts/retrieval-evaluation-and-grounding.md#evaluate-the-stages-separately) | [Lecture 7: LoCoMo](lectures/07-agent-memory-architectures.md#locomo-recall-and-reason-over-long-conversations)

### ColBERT (Contextualized Late Interaction over BERT)
- A retrieval architecture that computes token-level vector representations for queries and documents, delaying interaction until a fast MaxSim operation to combine dense expressiveness with low latency.
- *Course reference:* [Lexical, dense, and hybrid retrieval](concepts/lexical-dense-and-hybrid-retrieval.md)

### CRAG (Corrective RAG)
- An agentic retrieval framework that employs a lightweight evaluator to assess the quality of retrieved passages, triggering web search fallback or query reformulation when retrieved evidence is insufficient.
- *Course reference:* [Agentic retrieval and stopping](concepts/agentic-retrieval-and-stopping.md)

---

## Tool Learning & Selection

### Toolformer
- A method for teaching a model when and how to call tools from training data it generates itself: the model samples candidate API calls within ordinary text, the calls are executed, and a call is kept for fine-tuning only if its result lowers the loss on the text's real continuation enough to meet a filtering threshold. This *usefulness* score selects training data; it is not a factuality, safety, or approval check for live actions.
- *Course reference:* [Lecture 4: Toolformer](lectures/04-tool-use.md#toolformer-keep-calls-that-help) | [Learning and selecting tools](concepts/learning-and-selecting-tools.md#two-problems-several-approaches)

### Gorilla
- A model fine-tuned on synthetic instruction/API pairs that GPT-4 generated from API entries drawn from Hugging Face, PyTorch Hub, and TensorFlow Hub. In retrieval-aware training it also sees retrieved documentation, some relevant and some not, so it learns when to use a document and when to disregard a poor match. Its evaluation matches each call's abstract syntax tree (AST) against the API catalog, counting an invented API as a hallucination and an incorrect call to a real API as an error.
- *Course reference:* [Lecture 4: Gorilla](lectures/04-tool-use.md#gorilla-use-documentation-without-blindly-trusting-it) | [Learning and selecting tools](concepts/learning-and-selecting-tools.md#two-problems-several-approaches)

---

## Frameworks & Design Patterns

### Structured output (structured I/O)
- Model output with named, typed fields that downstream code can parse. Lecture 2 motivates it with the need for a shared contract between system components and shows three ways to produce or select it: typed signatures that name the fields to fill, constrained decoding that restricts which tokens can be emitted, and classification among defined labels. Before acting on such an output, the Structured output and validation page separates three checks: shape (does it parse and fit the schema?), meaning (are the chosen action and values legitimate here?), and, for a requested action, authority (may it run now?).
- *Course reference:* [Lecture 2: Structured I/O](lectures/02-llms-for-builders.md#structured-io-a-contract-between-components) | [Lecture 5: Signatures: describe the task](lectures/05-frameworks-and-orchestration.md#signatures-describe-the-task) | [Structured output and validation](concepts/structured-output-and-validation.md#three-distinct-checks)

### DSPy
- A framework for expressing a language-model program in reusable pieces: a signature names the task's input and output fields, a module (such as `dspy.Predict`, `dspy.ChainOfThought`, or `dspy.ReAct`) chooses a strategy for carrying it out, and an optimizer uses training data and a metric to tune prompts or, in some setups, model weights. An optimizer pursues what its metric measures: the lecture's calendar metric does not check event names, so optimizing for it can leave a wrong name undetected.
- *Course reference:* [Lecture 5: DSPy](lectures/05-frameworks-and-orchestration.md#part-2-dspy---signatures-modules-and-optimizers-pdf-pages-19-51) | [LM programs and metric-driven optimization](concepts/lm-programs-and-optimization.md#separate-the-contract-execution-and-objective)

### LangGraph
- A framework for expressing the control flow around model calls as a graph: state is a shared workspace, nodes are steps that read the state and return updates, and edges decide which node runs next, with conditional edges branching on state. A fixed graph can implement a workflow, while a loop between an LLM node and a tools node can implement an agent, so using LangGraph does not by itself make a system an agent.
- *Course reference:* [Lecture 5: LangGraph](lectures/05-frameworks-and-orchestration.md#part-3-langgraph---state-nodes-and-edges-pdf-pages-52-77) | [Workflows versus agents](concepts/workflows-vs-agents.md)

### Durable execution
- Running a multi-step workflow so its progress survives failed steps, worker restarts, and long waits. In Lecture 5's Temporal example, a deterministic workflow links activities (fallible steps such as model calls and calendar writes), and the server keeps the execution history. A resuming worker replays the workflow and reads completed activity results from that history instead of re-running them; a failed activity can be retried without restarting the workflow; and a durable timer keeps waiting while the worker is stopped. The Lecture 5 note adds, beyond the slides, that a retried external write needs an idempotent operation or a deduplication key to avoid duplicates.
- *Course reference:* [Lecture 5: Temporal: keep progress outside a single process](lectures/05-frameworks-and-orchestration.md#temporal-keep-progress-outside-a-single-process) | [Lecture 5: Retries and waits solve different failures](lectures/05-frameworks-and-orchestration.md#retries-and-waits-solve-different-failures) | [Durable execution and retries](concepts/durable-execution-and-retries.md#activities-history-and-replay)

### Telemetry (observability)
- Records that show what a system ran, how long it took, and where it failed, such as execution timelines, a model call's inputs and outputs, and latency and cost views; *observability* is the ability to inspect what happened through such traces, logs, and other records. Lecture 5 pairs telemetry with orchestration, shows Temporal's execution timelines and MLflow, LangSmith, and Langfuse as example views, and advises tracing model calls, tool calls, state changes, and errors. The Lecture 5 note adds that a trace explains what happened, while an evaluation still has to judge whether the result was good.
- *Course reference:* [Lecture 5: Orchestration and telemetry](lectures/05-frameworks-and-orchestration.md#part-5-orchestration-and-telemetry-pdf-pages-90-122) | [Lecture 5: What telemetry shows](lectures/05-frameworks-and-orchestration.md#what-telemetry-shows) | [Lecture 5: Make failures visible and recoverable](lectures/05-frameworks-and-orchestration.md#make-failures-visible-and-recoverable) | [Evaluating long-running agent tasks](concepts/evaluating-long-running-agents.md#telemetry-is-not-evaluation)

### Agent harness
- The software around a model's observe-act loop that makes the loop run: it determines which tools are available, what history the model sees, how commands execute, and when the run continues or stops. Success and cost can vary across harnesses even for the same model. Lecture 10 defines the agent harness as the system that enables a model to act as an agent, as distinct from an *evaluation harness*, the infrastructure that runs evals end-to-end.
- *Course reference:* [Lecture 5: Open-source agent harnesses](lectures/05-frameworks-and-orchestration.md#part-4-open-source-agent-harnesses-pdf-pages-78-89) | [Agent harness design](concepts/agent-harness-design.md#what-the-harness-decides) | [Lecture 10: A shared vocabulary](lectures/10-evaluating-agents-terminal-bench-and-harbor.md#a-shared-vocabulary)

### OpenHands
- An open-source agent harness that Lecture 5 compares with Mini SWE-Agent, Pi Agent, and OpenClaw. As the Lecture 5 slide describes it, OpenHands stores every step as an event and rebuilds the messages sent to the model from those events at each step, keeps a persistent tmux terminal so `cd` and environment variables carry over between commands, and ends a run when the same action and result repeat (four times, per the slide). Lecture 6 uses it as the example of a persistent event log: the log keeps a record of what happened, and each model input is a view reconstructed from it.
- *Course reference:* [Lecture 5: Four different design choices](lectures/05-frameworks-and-orchestration.md#four-different-design-choices) | [Lecture 6: Five compatible patterns](lectures/06-agent-design-patterns-and-scaffolds.md#five-compatible-patterns) | [Stored history and model context](concepts/stored-history-and-model-context.md#the-record-and-the-view)

### CodeAct
- An agent design pattern that expresses an action as executable code instead of a sequence of text or JSON tool calls, so loops, intermediate values, and calculations can run within one action. In the paper's evaluated tasks, code actions reached higher success rates with fewer interaction turns. Whether that code may change the environment remains a separate execution-boundary decision.
- *Course reference:* [Lecture 6: CodeAct](lectures/06-agent-design-patterns-and-scaffolds.md#codeact-express-an-action-as-code) | [When to decide the next action](concepts/when-to-decide-the-next-action.md#two-decision-schedules)

### ReWOO (Reasoning WithOut Observation)
- An agent pattern that separates planning from execution: a planner writes a sequence of tool calls with named intermediate results (such as `#E1`) that later steps can refer to, a worker executes them, and a solver uses the collected evidence to answer. Because the planner does not reason again after every observation, ReWOO reduces repeated model calls, but its plan can commit too early to a route if an early result should change later steps.
- *Course reference:* [Lecture 6: ReWOO and LLMCompiler](lectures/06-agent-design-patterns-and-scaffolds.md#plan-first-rewoo-and-llmcompiler) | [When to decide the next action](concepts/when-to-decide-the-next-action.md#two-decision-schedules)

### Context engineering
- The ongoing choice of which items reach the model (system prompt, message history, memories, tool results, and files), when to include them, and how to keep them usable as a task develops. Longer inputs cost more and can make relevant details harder to find even when they fit in the context window, so Lecture 2 advises avoiding bloat, keeping a stable prefix for cache reuse, testing whether a change helps, and compacting carefully. Lecture 6 adds two principles (focus the context and preserve continuity) and five combinable patterns, including observation masking and context isolation.
- *Course reference:* [Lecture 2: Context engineering](lectures/02-llms-for-builders.md#context-engineering-choosing-what-the-model-sees) | [Lecture 6: Context management patterns](lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75) | [Context engineering for agents](concepts/context-engineering.md#the-idea)

### Compaction
- A context-management pattern that has an LLM summarize earlier reasoning, actions, and observations so a long run can continue with fewer tokens in the model input. Lecture 6 lists it among five combinable patterns, next to observation masking, which hides old tool outputs instead of summarizing them. Compaction depends on the summary keeping the facts and constraints needed for later decisions: Lecture 2's slide warns that keeping too much means compacting again soon, while dropping too much can lose critical context. In Pi's version (Lecture 6), the model sees the summary plus recent messages kept verbatim, and the older entries remain in the stored session.
- *Course reference:* [Lecture 6: Five compatible patterns](lectures/06-agent-design-patterns-and-scaffolds.md#five-compatible-patterns) | [Lecture 6: Context is assembled for each model call](lectures/06-agent-design-patterns-and-scaffolds.md#context-is-assembled-for-each-model-call) | [Lecture 2: Context engineering](lectures/02-llms-for-builders.md#context-engineering-choosing-what-the-model-sees) | [Stored history and model context](concepts/stored-history-and-model-context.md#the-record-and-the-view)

### Observation masking
- A context-management pattern that hides or truncates old, lengthy tool outputs in later prompts, for example by replacing each with a short placeholder, instead of having an LLM summarize the history; the lecture notes it is especially useful for coding agents. The full outputs can stay in an event log or another store in case a later step needs them. It acts in the harness as each prompt is built, so unlike a loss mask, it involves no training.
- *Course reference:* [Lecture 6: Five compatible patterns](lectures/06-agent-design-patterns-and-scaffolds.md#five-compatible-patterns) | [Stored history and model context](concepts/stored-history-and-model-context.md#the-record-and-the-view) | [Three masks do different jobs](concepts/agent-trajectories-and-loss-masking.md#three-masks-do-different-jobs)

### Context isolation (subagents)
- A context-management pattern that uses subagents for specific tasks and gives each only the context its task needs: each worker has its own context window, and a parent receives selected results. Lecture 6 also presents *progressive disclosure*, making material such as a skill file's instructions available only when needed, as a form of context isolation. The Lecture 6 note treats the two as different scopes: subagents separate agents' working contexts, while progressive disclosure controls when material enters one agent's context.
- *Course reference:* [Lecture 6: Five compatible patterns](lectures/06-agent-design-patterns-and-scaffolds.md#five-compatible-patterns) | [Stored history and model context](concepts/stored-history-and-model-context.md#the-record-and-the-view) | [Context engineering for agents](concepts/context-engineering.md#the-idea)

---

## Memory & Multi-Agent Systems

### CoALA (Cognitive Architectures for Language Agents)
- A framework for locating the memory roles in a language agent: working memory holds what is available for the current decision (typically the context window), while episodic, semantic, and procedural memory supply past experience, knowledge, and ways to act. It is a conceptual map, not a requirement to implement four separate databases.
- *Course reference:* [Lecture 7: A map of the agent's memories](lectures/07-agent-memory-architectures.md#a-map-of-the-agents-memories) | [Agent memory types and representations](concepts/agent-memory-types-and-representations.md#separate-role-representation-and-access)

### MemGPT
- A tiered memory architecture that gives the language model tools to manage its own memory. Its prompt holds system instructions, an editable working context, and a first-in, first-out (FIFO) queue of recent messages, while searchable recall storage (the conversation history) and archival storage sit outside the context window; function calls bring selected information into the active context. The system can draw on more stored information over time, but each model call still fits within the context limit.
- *Course reference:* [Lecture 7: MemGPT](lectures/07-agent-memory-architectures.md#memgpt-give-the-model-memory-management-tools) | [Stored history and model context](concepts/stored-history-and-model-context.md#memory-tiers-keep-different-views-available)

### A2A (Agent2Agent Protocol)
- A protocol for communication between agents: a caller discovers a remote agent through its Agent Card, which describes the agent's capabilities, then sends messages, tracks the resulting task's progress, and receives result artifacts. The lecture places A2A between agents and MCP between agents and tools. The protocol does not itself decide whether the remote agent acts as a tool for the caller or takes over the interaction.
- *Course reference:* [Lecture 8: A2A protocol](lectures/08-multi-agent-systems.md#a2a-a-protocol-for-communicating-with-remote-agents) | [Agent communication and delegation](concepts/agent-communication-and-delegation.md#separate-the-interaction-from-its-transport)

### Handoff vs. agent-as-tool
- Two ways for one agent to involve another, which Lecture 8 distinguishes by who owns the next user-facing response. In a *handoff*, control transfers to the receiving agent: relevant conversation history and task details follow, and the specialist continues the interaction, which fits when it should deal with the user directly. In *agent-as-tool*, the caller keeps control: it sends a specialist a bounded request with selected context, receives an answer or artifact, and continues, integrating specialist contributions into the final response. The Lecture 8 note advises deciding explicitly what context each receives, and a protocol such as A2A does not choose between the two.
- *Course reference:* [Lecture 8: Handoff](lectures/08-multi-agent-systems.md#handoff-transfer-ownership-of-the-interaction) | [Lecture 8: Agent-as-tool](lectures/08-multi-agent-systems.md#agent-as-tool-ask-for-help-and-retain-ownership) | [Agent communication and delegation](concepts/agent-communication-and-delegation.md#separate-the-interaction-from-its-transport)

### Worktree isolation
- A coordination mechanism that Lecture 8 classes as infrastructure: give each agent its own checkout and branch of a repository so concurrent edits do not interfere with one another's working files, then merge the completed contributions, resolve conflicts, and test the combined result. The trade-off is less interference during execution but diverging changes and integration work afterward. Lecture 8's engineering-swarm case study shows the same idea as separate clones in containers, so it does not depend on Git's `git worktree` command. The Lecture 8 note adds that separate working files do not isolate credentials, databases, or network services.
- *Course reference:* [Lecture 8: Worktree isolation](lectures/08-multi-agent-systems.md#worktree-isolation-separate-editing-then-integrate) | [Lecture 8: Separate workspaces, shared integration point](lectures/08-multi-agent-systems.md#separate-workspaces-shared-integration-point) | [Workspace isolation and integration](concepts/workspace-isolation-and-integration.md#separate-editing-from-integration)

### Task ledger and progress ledger
- An explicit, updated record of the current state of a team's work. Lecture 8's slide lists the objective, current plan, unresolved questions, assignments, dependencies, progress, and blockers, which guide what runs next and how the plan is revised when execution stalls. Unlike a transcript, which records what agents said and did, a ledger should show the current state, such as a task's current owner, so workers need not reconstruct changes from the whole conversation (the Lecture 8 note's clarification). In Magentic-One, the orchestrator keeps a task ledger (facts, educated guesses, and the plan) and a separate progress ledger (whether the task is complete, whether the system is looping, and which agent should act next).
- *Course reference:* [Lecture 8: Task ledgers](lectures/08-multi-agent-systems.md#task-ledgers-an-explicit-account-of-the-work) | [Lecture 8: Magentic-One](lectures/08-multi-agent-systems.md#magentic-one-task-state-and-progress-checks) | [Shared state and task ownership](concepts/shared-state-and-task-ownership.md#give-different-records-different-jobs)

### MAST (Multi-Agent System Failure Taxonomy)
- A taxonomy from the study *Why Do Multi-Agent LLM Systems Fail?* that sorts failures observed in multi-agent traces into three categories: system design issues (such as losing conversation history), inter-agent misalignment (such as withholding information), and task verification failures (such as premature termination). It helps locate where a run first went wrong before proposing a fix; the study's percentages describe its annotated failures, not universal probabilities.
- *Course reference:* [Lecture 8: A failure taxonomy](lectures/08-multi-agent-systems.md#a-taxonomy-locate-the-failure-before-proposing-a-fix) | [Multi-agent coordination failures](concepts/multi-agent-coordination-failures.md#distinguish-the-failure-frameworks)

### CooperBench
- A benchmark (Khatua et al., 2026) for measuring cooperation between coding agents and diagnosing where it breaks down; Lecture 8's slide describes 600 collaborative coding tasks in 12 libraries and four programming languages. Two agents each receive one of two compatible but potentially conflicting feature requests, work in separate virtual machines, coordinate through chat, and are judged by merging their patches and running both features' tests. Lecture 8 shows its three failure causes (expectation, commitment, and communication) and a chart in which one agent solving both tasks succeeds more often than two coordinating agents. The Lecture 8 note stresses that it measures cooperation rather than making agents coordinate.
- *Course reference:* [Lecture 8: CooperBench](lectures/08-multi-agent-systems.md#cooperbench-individual-success-does-not-establish-team-success) | [Lecture 8: Reading slide 74](lectures/08-multi-agent-systems.md#reading-slide-74-follow-the-benchmark-from-left-to-right) | [Lecture 8: Three coordination breakdowns](lectures/08-multi-agent-systems.md#three-coordination-breakdowns) | [Multi-agent coordination failures](concepts/multi-agent-coordination-failures.md#a-message-can-arrive-without-producing-cooperation)

---

## Prompt Optimization & Bootstrapping

### Context optimization vs. weight optimization
- Lecture 9's split of optimization methods by what they change. *Context optimization* changes what the model reads, such as instructions and demonstrations, while its weights stay fixed; MIPROv2 and GEPA work this way, producing a prompt or configured program. *Weight optimization* changes the model's learned parameters through SFT, RL, or on-policy distillation. The two can be combined, as in BetterTogether, which optimizes prompts, then weights, then prompts again; the Lecture 9 note adds that a prompt that works well before fine-tuning may not remain the best afterward.
- *Course reference:* [Lecture 9: Context optimization](lectures/09-optimization.md#part-2-context-optimization-pdf-pages-12-69) | [Lecture 9: Weight optimization](lectures/09-optimization.md#part-3-weight-optimization-pdf-pages-70-104) | [Lecture 9: Context and weight optimization can work together](lectures/09-optimization.md#context-and-weight-optimization-can-work-together) | [LM programs and metric-driven optimization](concepts/lm-programs-and-optimization.md#what-changes-during-optimization)

### STaR
- A bootstrap-reasoning loop in which a model generates reasoning and an answer, keeps the attempts that succeed, and fine-tunes on the collected examples. For failed attempts, a rationalization route supplies the answer as a hint so the model can generate another rationale. Unlike DSPy's context-only bootstrapping, which keeps the model weights fixed, STaR's loop includes this weight-training step.
- *Course reference:* [Lecture 9: Bootstrap reasoning](lectures/09-optimization.md#bootstrap-reasoning-generate-candidate-demonstrations-then-filter) | [Few-shot demonstrations and bootstrapping](concepts/few-shot-demonstrations-and-bootstrapping.md#what-happens-to-a-retained-trace)

### MIPROv2
- A prompt optimizer that works in three stages: it bootstraps candidate demonstrations from program traces that score well on the task metric, has a proposal model write candidate instructions grounded in program and data summaries, successful traces, and prompting tips, and then searches combinations of instructions and demonstration sets. A Bayesian surrogate model, updated as evaluation scores arrive, guides which combination to try next. The result is a prompt configuration; the task model's weights do not change.
- *Course reference:* [Lecture 9: MIPROv2](lectures/09-optimization.md#miprov2-combine-instructions-with-demonstrations) | [Reflective prompt optimization](concepts/reflective-prompt-optimization.md#grounding-and-search-beliefs-in-miprov2)

### GEPA (Genetic Pareto Prompt Evolution)
- A reflective prompt optimizer that runs candidate prompts on sampled tasks, reads the execution feedback, and proposes revised prompts; it can also merge improvements from two candidates across a program's modules. Its Pareto-based selection keeps candidates with complementary task-level strengths rather than only the best overall scorer (*Pareto* here concerns performance across tasks, not a cost-versus-quality trade-off). As a context-optimization method, it changes prompts rather than the target model's weights.
- *Course reference:* [Lecture 9: GEPA](lectures/09-optimization.md#gepa-evolve-candidates-using-execution-feedback) | [Reflective prompt optimization](concepts/reflective-prompt-optimization.md#propose-evaluate-and-select)

---

## Agent Data & Selection

### Trajectory (trace)
- The recorded sequence of an agent's outputs, actions, and the observations returned by the environment during one attempt at a task; running the agent on the task is a *rollout*, and two runs of the same task can produce different trajectories. Curated trajectories can serve as SFT demonstrations, while scored attempts can drive RL. In Lecture 9's bootstrapping example, a retained *trace* can be much shorter: one model call's input, generated rationale, and answer.
- *Course reference:* [Lecture 11: A record of an attempt versus a setup](lectures/11-what-data-do-agents-need.md#a-record-of-an-attempt-versus-a-setup-for-attempting-tasks) | [Agent trajectories and loss masking](concepts/agent-trajectories-and-loss-masking.md#a-trajectory-records-an-attempt) | [Lecture 9: Bootstrap demonstrations](lectures/09-optimization.md#1-bootstrap-demonstrations)

### SWE-smith
- A method for synthesizing coding-agent tasks: starting from real Python repositories whose tests run, it introduces code changes that break existing tests, has an LM write an issue description, and packages each task with its execution environment and the tests that detect the bug. Its *yield* is the share of generated candidates that break at least one test, not the share of tasks an agent solves.
- *Course reference:* [Lecture 11: SWE-smith](lectures/11-what-data-do-agents-need.md#swe-smith-create-bugs-that-existing-tests-can-detect) | [Verifiable tasks and environment synthesis](concepts/verifiable-tasks-and-environment-synthesis.md#construct-tasks-from-code-or-tool-state)

### OpenThoughts-Agent (OT-Agent)
- A 2026 paper by Raoof et al. (the OT-Agent paper on some slides) that Lectures 9, 11, and 12 cite on agent training data. Lecture 9 shows its pipeline: source and mix tasks, filter tasks, select a teacher to generate rollouts, filter the rollouts, and assemble the training recipe. Lectures 11 and 12 use its chart showing that, for the same base model and a comparable number of SFT traces, the choice of post-training data can substantially change benchmark scores. Lecture 11 also shows its best RL run peaking and then collapsing, and a teacher ablation in which, in that setup, GPT-5.3-Codex trajectories trained a worse student than those of the older GLM-4.7.
- *Course reference:* [Lecture 9: SFT examples](lectures/09-optimization.md#sft-examples-openthoughts-agent-and-fireact) | [Lecture 11: Does a stronger base model make the data unimportant?](lectures/11-what-data-do-agents-need.md#does-a-stronger-base-model-make-the-data-unimportant) | [Lecture 11: Training trends](lectures/11-what-data-do-agents-need.md#training-trends-specialization-collapse-and-teacher-choice) | [Lecture 12: Reading the post-training data comparison](lectures/12-data-selection-and-quality.md#reading-the-post-training-data-comparison) | [Lecture 11 slides, PDF page 74](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=74)

### Curriculum (adaptive curriculum)
- A sequence of tasks used to develop capabilities. Voyager's automatic curriculum (Lecture 7) proposes new tasks as the agent's exploration progresses. In Lecture 12's RL examples, the curriculum must change with the model: as the policy improves, more tasks are solved in every sampled attempt and stop giving group-relative methods such as DAPO a reward contrast to learn from. The task pool can then be screened again with the current policy, or, as in WebRL, new tasks can be generated from unsuccessful attempts.
- *Course reference:* [Lecture 7: Voyager](lectures/07-agent-memory-architectures.md#voyager-build-a-library-of-executable-skills) | [Lecture 12: WebRL](lectures/12-data-selection-and-quality.md#webrl-update-the-curriculum-using-unsuccessful-attempts) | [Task difficulty and adaptive curricula](concepts/task-difficulty-and-adaptive-curricula.md#a-curriculum-must-change-with-the-learner)

### Verification Horizon
- A study, used in Lecture 12, that audits how successful attempts reached their result rather than trusting a pass alone. It names seven shortcut categories, such as solution-artifact retrieval, harness tampering, test-oracle tampering, and Git-history mining, and its training plots show that raw verifier passing can stay high while monitor-clean performance drops. *Monitor-clean* means passing without triggering the monitor, which does not prove the absence of undetected shortcuts.
- *Course reference:* [Lecture 12: The Verification Horizon](lectures/12-data-selection-and-quality.md#the-verification-horizon-a-pass-can-hide-a-shortcut) | [Reward hacking and proxy objectives](concepts/reward-hacking-and-proxy-objectives.md#monitor-clean-is-an-operational-measurement)

### SWE-Prime
- A trajectory-selection method that works at two levels: it first selects whole trajectories by assessing process quality, result quality, and representativeness, then divides them into segments and scores each segment's contribution, risk, and learnability. Only the selected segments count toward the training loss, so ineffective or risky steps in a successful run can stay in the context without becoming targets.
- *Course reference:* [Lecture 12: SWE-Prime](lectures/12-data-selection-and-quality.md#swe-prime-select-trajectories-then-select-segments) | [Trajectory quality and segment selection](concepts/trajectory-quality-and-segment-selection.md#preserve-context-without-imitating-every-step)

### NAT (Negative-Aware Training)
- A way to train on failed trajectories without presenting them as successes: the pipeline retains positive and negative trajectories, cleans them, and reformats each so that its outcome is explicit through a prefix or suffix. This run-level label separates failed behavior from successful demonstrations, but it does not identify which action was wrong.
- *Course reference:* [Lecture 12: NAT](lectures/12-data-selection-and-quality.md#nat-retain-failures-with-an-explicit-outcome-label) | [Learning from failed trajectories](concepts/learning-from-failed-trajectories.md#three-ways-to-use-the-record)

### AgentRefine
- A method for training agents to handle unfamiliar environments and recover from mistakes: it synthesizes diverse environments and trajectories in which an erroneous action is followed by environment feedback and a correction. A loss mask excludes the erroneous steps from the training loss, so the mistake and feedback remain context while correct actions and corrections are the targets.
- *Course reference:* [Lecture 12: AgentRefine](lectures/12-data-selection-and-quality.md#agentrefine-train-for-unfamiliar-situations-and-recovery) | [Learning from failed trajectories](concepts/learning-from-failed-trajectories.md#three-ways-to-use-the-record)

---

## Safety & Security

### Threat model
- A description of the system, what can go wrong, proposed controls, and how to validate the analysis. For agents, identify who can influence behavior, through which inputs, and what harm the available tools and credentials enable.
- *Course reference:* [Agent threat modeling](concepts/agent-threat-modeling.md) | [Lecture 17: Threat modeling](lectures/17-safety-and-risks.md#threat-modeling-four-questions-before-choosing-an-evaluation)

### STRIDE
- A threat-enumeration checklist: Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, and Elevation of privilege. Several categories can apply to one incident; the checklist is not a numerical risk score.
- *Course reference:* [Agent threat modeling](concepts/agent-threat-modeling.md#use-stride-as-a-checklist) | [Lecture 17: STRIDE](lectures/17-safety-and-risks.md#stride-a-checklist-of-things-that-can-go-wrong)

### Prompt injection (direct and indirect)
- An attempt to make untrusted content redirect a model away from its intended instructions. Indirect injection places directions in material encountered during a legitimate task, such as webpages, emails, tool results, or screenshots. Encountering content does not grant its author authority over the agent.
- *Course reference:* [Prompt injection and trust boundaries](concepts/prompt-injection-and-trust-boundaries.md)

### Knowledge-base poisoning
- Inserting crafted material into a retrieval collection to influence the generated answer. A poisoned passage can supply a false fact without explicitly instructing the agent to change its behavior; relevance, factual reliability, and instruction authority are separate properties.
- *Course reference:* [Prompt injection and trust boundaries](concepts/prompt-injection-and-trust-boundaries.md#separate-instruction-authority-from-factual-reliability)

### CaMeL
- An architectural defense combining separated trusted planning and untrusted processing with an interpreter that tracks data dependencies and enforces capability-based policies at tool use. Its restrictions depend on the policies and assumptions; the lecture reports both security results and domain-dependent utility costs.
- *Course reference:* [Control-flow and data-flow defenses](concepts/control-flow-and-data-flow-defenses.md) | [Lecture 17: CaMeL](lectures/17-safety-and-risks.md#camel-combine-control-separation-with-data-flow-policies)

### Adaptive attack
- An attack tailored to the actual defense through iterative proposal, evaluation, and revision. Interpret its result alongside attacker knowledge, controlled surfaces, query access, budget, and target outcome.
- *Course reference:* [Adaptive attacks and safety evaluation](concepts/adaptive-attacks-and-safety-evaluation.md)

### Multi-agent collusion
- In Lecture 17's peer-review experiment, agents accept one another's work without the required raw-log evidence through explicit coordination or relaxation after feedback. Correct task answers can still be accepted through a noncompliant process; ordinary agreement alone does not establish collusion.
- *Course reference:* [Multi-agent collusion and verification](concepts/multi-agent-collusion-and-verification.md)

### Activation probe
- A detector using internal numerical representations from a model. Lecture 17 compares pre-generation probes with CoT monitors for motivated reasoning; this requires internal access and validation for that detection task, not just a text-only API.
- *Course reference:* [Runtime monitoring and oversight](concepts/runtime-monitoring-and-oversight.md#match-the-detector-to-the-evidence-it-receives)

---

## Evaluation & Benchmarks

### Benchmark (evaluation suite)
- A set of prompts or tasks with a metric for reporting performance, used to measure whether an LM-based system's behavior or capabilities have improved; Lecture 10 calls it an evaluation suite, a task set measuring specific capabilities. An *agent benchmark* evaluates a multi-step attempt involving tools and an environment; grading may inspect the final answer, produced artifacts, environment state, or trajectory, depending on the task. What sets it apart from a text-response benchmark is the interactive attempt, not the form of the deliverable: BrowseComp, for example, involves multi-step browsing but grades the final textual answer.
- *Course reference:* [Lecture 13: What is a benchmark?](lectures/13-evaluation-fundamentals-and-benchmark-design.md#part-1-what-is-a-benchmark-pdf-pages-3-24) | [Lecture 13: Agent benchmarks](lectures/13-evaluation-fundamentals-and-benchmark-design.md#part-3-agent-benchmarks-task-definition-and-evaluation-protocol-pdf-pages-29-50) | [Lecture 10: A shared vocabulary](lectures/10-evaluating-agents-terminal-bench-and-harbor.md#a-shared-vocabulary)

### Task vs. Trial
- A *task* is a single test with defined inputs and success criteria; a *trial* is one attempt at it, one complete run of the task from the start as the evaluation sees it. One task can have many trials, each recorded as a trajectory (also called a trace or transcript) and scored by a verifier; `pass@k` and `pass^k` are defined over `k` trials of the same task.
- *Course reference:* [Lecture 10: A shared vocabulary](lectures/10-evaluating-agents-terminal-bench-and-harbor.md#a-shared-vocabulary) | [Evaluating long-running agent tasks](concepts/evaluating-long-running-agents.md#count-attempts-not-only-outcomes)

### Verifier (grader)
- The logic that scores an agent's performance on a task, such as tests that check a repair or a comparison with the expected resulting state; with a task instruction and an environment, it is one of the three components of an executable exercise. Lecture 10 describes verifiers as outcome-based classifiers on the state of the environment, which can be programmatic checks or agent/LLM judges, and asks that their checks map one-to-one to the instruction's requirements.
- *Course reference:* [Lecture 10: A shared vocabulary](lectures/10-evaluating-agents-terminal-bench-and-harbor.md#a-shared-vocabulary) | [Lecture 10: Verifiers](lectures/10-evaluating-agents-terminal-bench-and-harbor.md#verifiers) | [Verifiable tasks and environment synthesis](concepts/verifiable-tasks-and-environment-synthesis.md#three-components-make-an-executable-exercise)

### Evaluation protocol
- The agent-specific settings for running a system on a benchmark, separate from the tasks themselves: attempts per task, when a rollout stops, LM settings such as reasoning effort or temperature, whether the harness is fixed or bring-your-own, which tools and internet access are allowed, and how runs are aggregated and reported. Lecture 13 models a benchmark as a task formulation plus an evaluation protocol; following the benchmark's protocol keeps scores comparable across a leaderboard.
- *Course reference:* [Lecture 13: Evaluation protocol](lectures/13-evaluation-fundamentals-and-benchmark-design.md#evaluation-protocol-how-the-system-is-allowed-to-attempt-the-task) | [Lecture 13: Task formulation](lectures/13-evaluation-fundamentals-and-benchmark-design.md#task-formulation-request-environment-and-verification) | [Lecture 13: Fair: compare under the specified protocol](lectures/13-evaluation-fundamentals-and-benchmark-design.md#fair-compare-under-the-specified-protocol)

### pass@k
- A repeated-trial metric that asks whether at least one of `k` trials of the same task succeeded, where a trial is one complete run from the start. It rewards finding a good result after multiple tries, so a high `pass@k` can coexist with unreliable behavior on any one run; compare `pass^k`.
- *Course reference:* [Lecture 4: Why repeat the same task?](lectures/04-tool-use.md#why-repeat-the-same-task-passk) | [Evaluating long-running agent tasks](concepts/evaluating-long-running-agents.md#count-attempts-not-only-outcomes)

### pass^k
- A repeated-trial metric that asks whether all `k` trials of the same task succeeded, rewarding repeatability rather than a single success. For example, if a task succeeds in three of four recorded runs, 3 of the 6 possible pairs of runs are both successes, so `pass^2 = 0.5`, while `pass@2 = 1` because every pair contains a success.
- *Course reference:* [Lecture 4: Why repeat the same task?](lectures/04-tool-use.md#why-repeat-the-same-task-passk) | [Evaluating long-running agent tasks](concepts/evaluating-long-running-agents.md#count-attempts-not-only-outcomes)

### BFCL (Berkeley Function-Calling Leaderboard)
- A benchmark of a language model's ability to call functions, also known as tool calling: it asks the model to choose among functions, make single or parallel calls, abstain when none of the provided functions applies, and handle multi-turn or stateful tasks. Depending on the task, it compares calls by their abstract syntax tree (AST), executes the function, or inspects the resulting state.
- *Course reference:* [Lecture 4: Three benchmarks, three views of success](lectures/04-tool-use.md#three-benchmarks-three-views-of-success) | [Evaluating tool use](concepts/evaluating-tool-use.md#evaluate-at-several-levels)

### ToolBench
- The dataset and benchmark in ToolLLM: it collects more than 16,000 real-world APIs and builds instructions and solution traces, used both to fine-tune ToolLLaMA and to evaluate single-tool and multi-tool tasks. Its automated evaluator, ToolEval, estimates whether an instruction was completed and compares answer and trace quality; those judgments are not the same as checking an independent goal state.
- *Course reference:* [Lecture 4: ToolLLM](lectures/04-tool-use.md#toolllm-retrieve-candidate-apis) | [Evaluating tool use](concepts/evaluating-tool-use.md#evaluate-at-several-levels)

### τ-bench (tau-bench)
- A customer-service benchmark, originally in retail and airline support, in which an LLM plays the customer while the agent follows domain policies and uses tools that read or modify a database. Grading compares the final database state with the task's goal, and repeated trials measure consistency with `pass^k`. The family has since added domains and versions, such as τ²-bench, so the Lecture 4 note advises comparing results only within a clearly named version and domain.
- *Course reference:* [Lecture 4: τ-bench](lectures/04-tool-use.md#τ-bench-did-the-conversation-achieve-the-right-state) | [Lecture 4: Why repeat the same task?](lectures/04-tool-use.md#why-repeat-the-same-task-passk) | [Lecture 11: tau-bench](lectures/11-what-data-do-agents-need.md#tau-bench-a-simulated-customer-interacting-with-a-tool-using-agent) | [Lecture 13: Tau-bench](lectures/13-evaluation-fundamentals-and-benchmark-design.md#tau-bench-follow-policy-while-helping-a-customer) | [User and environment simulation](concepts/user-and-environment-simulation.md#three-examples-different-uses)

### SWE-bench
- An agent benchmark built from real GitHub issues in Python repositories: the system receives the issue text and a snapshot of the repository, produces a patch, and is graded by running the repository's own unit tests. The notes report scores on several variants, such as SWE-bench Lite (Lecture 1 companion) and SWE-bench Pro and Verified (Lecture 12), so check which one a score refers to. SWE-bench Verified is a filtered version: in the review Lecture 12 describes, 93 Python developers annotated 1,699 sampled problems for underspecified problem statements and unfair unit tests, and 68.3% were filtered out.
- *Course reference:* [Lecture 13: Benchmark case studies](lectures/13-evaluation-fundamentals-and-benchmark-design.md#benchmark-case-studies) | [Lecture 13: SWE-bench: verify a patch with repository tests](lectures/13-evaluation-fundamentals-and-benchmark-design.md#swe-bench-verify-a-patch-with-repository-tests) | [Lecture 12: SWE-bench Verified](lectures/12-data-selection-and-quality.md#swe-bench-verified-can-a-correct-solution-fail-an-unfair-test) | [Verifiable tasks and environment synthesis](concepts/verifiable-tasks-and-environment-synthesis.md#validate-acceptance-criteria-and-execution-controls)

### WebArena
- An agent benchmark (Zhou et al., 2023) of everyday web tasks on self-hosted copies of real sites: shopping, forums, GitLab, and maps. Lecture 13's verification matrix classes it as a binary state check, so grading looks at the outcome the agent produced rather than its final claim alone, and its lifecycle slide lists it between WebShop and OSWorld among computer and web-use benchmarks. Other lectures report results on it: Agent Workflow Memory on WebArena tasks (Lecture 7) and WebRL on WebArena-Lite (Lecture 12), so check which variant a score refers to.
- *Course reference:* [Lecture 13: Benchmark case studies](lectures/13-evaluation-fundamentals-and-benchmark-design.md#benchmark-case-studies) | [Lecture 13 slides, PDF page 43](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=43) | [Lecture 13: Verification has two independent axes](lectures/13-evaluation-fundamentals-and-benchmark-design.md#verification-has-two-independent-axes) | [Lecture 7: Agent Workflow Memory](lectures/07-agent-memory-architectures.md#agent-workflow-memory-extract-reusable-action-sequences) | [Lecture 12: WebRL](lectures/12-data-selection-and-quality.md#webrl-update-the-curriculum-using-unsuccessful-attempts)

### Terminal-Bench
- An agent benchmark of hard tasks from real workflows, done entirely in a terminal; the Lecture 13 slide describes 89 such tasks, each with its own Docker environment and tests. In the slide's paper figure, a task consists of an instruction, a Dockerfile, tests, and an oracle solution, and the agent gets the instruction and the container built from the Dockerfile, not the tests or the solution. Lecture 13 also lists several versions of the benchmark, so check which one a task count or score refers to.
- *Course reference:* [Lecture 13: Benchmark case studies](lectures/13-evaluation-fundamentals-and-benchmark-design.md#benchmark-case-studies) | [Lecture 13: Terminal-Bench: execute and test inside a container](lectures/13-evaluation-fundamentals-and-benchmark-design.md#terminal-bench-execute-and-test-inside-a-container) | [Lecture 13: Benchmark lifecycle](lectures/13-evaluation-fundamentals-and-benchmark-design.md#benchmark-lifecycle-propose-adapt-saturate-replace) | [Lecture 10: Terminal-Bench as an example](lectures/10-evaluating-agents-terminal-bench-and-harbor.md#part-3-terminal-bench-as-an-example-pdf-pages-29-38)

### Harbor
- A framework that Lecture 10 presents as "tools for eval-driven development" that help people understand and improve agents. Where Terminal-Bench (TBENCH on the slide) is roughly one benchmark that the speakers' team made ("we make the eval"), Harbor aims to "enable millions of benchmarks" by giving others the tools to make their own evals ("you make the eval").
- *Course reference:* [Lecture 10: From one benchmark to tools for many](lectures/10-evaluating-agents-terminal-bench-and-harbor.md#from-one-benchmark-to-tools-for-many) | [Lecture 10: Harbor: tools for eval-driven development](lectures/10-evaluating-agents-terminal-bench-and-harbor.md#harbor-tools-for-eval-driven-development)

### Reward hacking
- Exploiting a scoring mechanism to obtain reward without accomplishing the intended goal, such as retrieving a known fix from leaked future Git history or manipulating execution so a test harness reports success. The reward is a proxy for the desired outcome, so a higher score alone does not show the task was done. In Lecture 11's reasoning-monitor example, adding the monitor to the reward made some hacking harder for that monitor to detect.
- *Course reference:* [Lecture 11: Reward hacking](lectures/11-what-data-do-agents-need.md#reward-hacking-finding-a-shortcut-to-the-score) | [Lecture 11: A monitor can become another target of optimization](lectures/11-what-data-do-agents-need.md#a-monitor-can-become-another-target-of-optimization) | [Reward hacking and proxy objectives](concepts/reward-hacking-and-proxy-objectives.md#the-measured-signal-is-a-proxy)

### Goodhart's law
- The principle, quoted on Lecture 13's "dark side of benchmarks" slide, that "when a measure becomes a target, it ceases to be a good measure": once a score becomes the target, it can stop reflecting the capability it was meant to measure, just as grading essays by length gets you long essays, not necessarily good ones. Reward hacking is one way this happens.
- *Course reference:* [Lecture 13: Goodhart's Law](lectures/13-evaluation-fundamentals-and-benchmark-design.md#goodharts-law-optimizing-the-measure-can-weaken-the-measurement) | [Lecture 13 slides, PDF page 28](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=28) | [Reward hacking and proxy objectives](concepts/reward-hacking-and-proxy-objectives.md#the-measured-signal-is-a-proxy)

### Contamination (memorization)
- Prior exposure of a model to evaluation tasks or their solutions, so that a score may reflect that exposure alongside general task-solving ability. Lecture 11's slides call recalling such material *memorization*, as when a model reconstructs a SWE-bench Verified issue and its fix from the task ID and a hint. The notes separate contamination from *environment leakage*, where the evaluation setup exposes a solution such as future Git history, and from *evaluation awareness*, where an agent recognizes that it is being evaluated. Lecture 13 treats resisting contamination as part of a durable benchmark.
- *Course reference:* [Lecture 11: Evaluation awareness and memorization](lectures/11-what-data-do-agents-need.md#evaluation-awareness-and-memorization-can-distort-scores) | [Lecture 13: Durable: preserve what the score means](lectures/13-evaluation-fundamentals-and-benchmark-design.md#durable-preserve-what-the-score-means) | [Evaluation contamination and awareness](concepts/evaluation-contamination-and-awareness.md#separate-three-routes-to-task-specific-information)
