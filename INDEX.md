# Notes index

These notes are organized around questions, with lectures providing a path through the course. Start with a lecture to follow the class, or use the question map to find one idea. The [official CS 329Z site](https://cs329z.stanford.edu/) remains the source for slides and schedule updates.

## Lectures

- [Lecture 1: Introduction to agentic systems](lectures/01-introduction-to-agentic-systems.md) - an overview of the course landscape.
- [Lecture 1 companion: Adversarial pop-ups and action validation](lectures/01-adversarial-popups-and-action-validation.md) - a reading guide to the paper behind slide 66.
- [Lecture 1 companion: History of agents](lectures/01-history-of-agents.md) - from task negotiation and the Society of Mind to 1990s agent definitions.
- [Lecture 2: LLMs for Builders](lectures/02-llms-for-builders.md) - how language models work, train, and run, with implications for agents.
- [Lecture 3: RAG + Agents](lectures/03-rag-and-agents.md) - how agents find, use, and evaluate external evidence.
- [Lecture 3 companion: Indexing](lectures/03-indexing.md) - a detailed guide to the indexing methods on PDF pages 24-35.
- [Lecture 4: Tool Use](lectures/04-tool-use.md) - why agents call tools, how to connect them, and how to evaluate tool-use workflows.
- [Lecture 5: Frameworks and Orchestration](lectures/05-frameworks-and-orchestration.md) - how frameworks fit into agent engineering, from DSPy and LangGraph to harnesses, durability, and evaluation.
- [Lecture 6: Agent Design Patterns and Scaffolds](lectures/06-agent-design-patterns-and-scaffolds.md) - workflow and agent patterns for control flow, reasoning, acting, and context management, illustrated by Pi.

### Lecture 1 sections

- [From agents to LLM agents](lectures/01-introduction-to-agentic-systems.md#from-agents-to-llm-agents)
- [The agent loop and its components](lectures/01-introduction-to-agentic-systems.md#the-agent-loop-and-its-components)
- [ReAct compared with chain-of-thought](lectures/01-introduction-to-agentic-systems.md#react-compared-with-chain-of-thought)
- [Agent memory](lectures/01-introduction-to-agentic-systems.md#agent-memory)
- [Tool use](lectures/01-introduction-to-agentic-systems.md#tool-use)
- [Compound systems and control](lectures/01-introduction-to-agentic-systems.md#compound-systems-and-control)
- [Challenges previewed by the course](lectures/01-introduction-to-agentic-systems.md#challenges-previewed-by-the-course)
- [Questions to carry forward](lectures/01-introduction-to-agentic-systems.md#questions-to-carry-forward)

### Lecture 2 sections

- [What are language models?](lectures/02-llms-for-builders.md#part-1-what-are-language-models-slides-6-23)
- [Language model architecture](lectures/02-llms-for-builders.md#part-2-language-model-architecture-slides-24-91)
- [Language model training](lectures/02-llms-for-builders.md#part-3-language-model-training-slides-92-118)
- [Language model inference](lectures/02-llms-for-builders.md#part-4-language-model-inference-slides-119-148)
- [LLMs for agents](lectures/02-llms-for-builders.md#part-5-llms-for-agents-slides-149-173)

### Lecture 3 sections

- [Why RAG and how the pipeline works](lectures/03-rag-and-agents.md#part-1-why-rag-and-how-the-pipeline-works-slides-9-22)
- [Indexing and retrieval units](lectures/03-rag-and-agents.md#part-2-indexing---what-can-the-retriever-search-pdf-pages-23-38)
- [Retrieval, ranking, and measurement](lectures/03-rag-and-agents.md#part-3-retrieval-ranking-and-measurement-pdf-pages-40-54)
- [Agentic RAG](lectures/03-rag-and-agents.md#part-4-agentic-rag---retrieval-inside-the-loop-pdf-pages-56-61)
- [Where RAG fails](lectures/03-rag-and-agents.md#part-5-where-rag-fails-pdf-page-63)

### Lecture 4 sections

- [From RAG to tools](lectures/04-tool-use.md#part-1-from-rag-to-tools-pdf-pages-4-20)
- [Learning to call tools](lectures/04-tool-use.md#part-2-learning-to-call-tools-pdf-pages-22-35)
- [Scaling to many tools](lectures/04-tool-use.md#part-3-scaling-to-many-tools-pdf-pages-37-45)
- [Standard interfaces](lectures/04-tool-use.md#part-4-standard-interfaces-pdf-pages-47-56)
- [Evaluating tool use](lectures/04-tool-use.md#part-5-evaluating-tool-use-pdf-pages-58-68)

### Lecture 5 sections

- [What does it mean to engineer agents?](lectures/05-frameworks-and-orchestration.md#part-1-what-does-it-mean-to-engineer-agents-pdf-pages-9-18)
- [DSPy: signatures, modules, and optimizers](lectures/05-frameworks-and-orchestration.md#part-2-dspy---signatures-modules-and-optimizers-pdf-pages-19-51)
- [LangGraph: state, nodes, and edges](lectures/05-frameworks-and-orchestration.md#part-3-langgraph---state-nodes-and-edges-pdf-pages-52-77)
- [Open-source agent harnesses](lectures/05-frameworks-and-orchestration.md#part-4-open-source-agent-harnesses-pdf-pages-78-89)
- [Orchestration and telemetry](lectures/05-frameworks-and-orchestration.md#part-5-orchestration-and-telemetry-pdf-pages-90-122)
- [Best practices and challenges](lectures/05-frameworks-and-orchestration.md#part-6-best-practices-and-challenges-pdf-pages-123-132)

### Lecture 6 sections

- [Workflows versus agents](lectures/06-agent-design-patterns-and-scaffolds.md#part-1-workflows-versus-agents-pdf-pages-1-12)
- [Workflow design patterns](lectures/06-agent-design-patterns-and-scaffolds.md#part-2-workflow-design-patterns-pdf-pages-13-30)
- [Reasoning and acting patterns](lectures/06-agent-design-patterns-and-scaffolds.md#part-3-reasoning-and-acting-patterns-pdf-pages-31-54)
- [Context management patterns](lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75)
- [Pi case study](lectures/06-agent-design-patterns-and-scaffolds.md#part-5-pi-case-study-pdf-pages-76-83)

## Examples

- [Scripted ReAct illustration](examples/react-trace/README.md) — fixed rules, no language-model call. The short trace is in [Lecture 1](lectures/01-introduction-to-agentic-systems.md#scripted-illustration-no-llm-call).

## Find an answer

| Question | Start here |
| --- | --- |
| Where can I look up agent acronyms and technical terms? | [Terminology glossary](GLOSSARY.md) |
| What is an agent loop, and what are its parts? | [Lecture 1: The agent loop](lectures/01-introduction-to-agentic-systems.md#the-agent-loop-and-its-components) |
| How does ReAct differ from chain-of-thought? | [Lecture 1: ReAct compared with chain-of-thought](lectures/01-introduction-to-agentic-systems.md#react-compared-with-chain-of-thought) |
| How can a search result change the next query? | [Lecture 1: scripted illustration](lectures/01-introduction-to-agentic-systems.md#scripted-illustration-no-llm-call) |
| What do agents remember, and how do they retrieve it? | [Lecture 1: Agent memory](lectures/01-introduction-to-agentic-systems.md#agent-memory) |
| What decisions are involved in calling a tool correctly? | [Lecture 1: Tool use](lectures/01-introduction-to-agentic-systems.md#tool-use) |
| When should code choose the steps, and when should the model? | [Workflows versus agents](concepts/workflows-vs-agents.md) |
| How does Lecture 6 distinguish a workflow from an agent? | [Lecture 6: Workflows versus agents](lectures/06-agent-design-patterns-and-scaffolds.md#part-1-workflows-versus-agents-pdf-pages-1-12) |
| What are the five workflow design patterns, and how can they combine? | [Lecture 6: Workflow design patterns](lectures/06-agent-design-patterns-and-scaffolds.md#part-2-workflow-design-patterns-pdf-pages-13-30) |
| How do I compose workflow patterns without adding unnecessary steps? | [Composing workflow patterns](concepts/workflow-composition-patterns.md) |
| How do ReAct, Reflexion, CodeAct, and plan-first agents differ? | [Lecture 6: Reasoning and acting patterns](lectures/06-agent-design-patterns-and-scaffolds.md#part-3-reasoning-and-acting-patterns-pdf-pages-31-54) |
| Should an agent replan after each observation or execute a plan first? | [When to decide the next action](concepts/when-to-decide-the-next-action.md) |
| What feedback makes an agent's next attempt more reliable? | [Feedback-grounded revision](concepts/feedback-grounded-revision.md) |
| How can an agent shorten its prompt without losing important history? | [Lecture 6: Context management patterns](lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75) |
| What is the difference between an agent's stored history and its next prompt? | [Stored history and model context](concepts/stored-history-and-model-context.md) |
| How does a small coding-agent harness combine a tool loop, skills, compaction, and safety choices? | [Lecture 6: Pi case study](lectures/06-agent-design-patterns-and-scaffolds.md#part-5-pi-case-study-pdf-pages-76-83) |
| Who should choose the next check when PDF extraction is uncertain? | [PDF extraction field note](field-notes/pdf-document-extraction.md) |
| How do retrieval and tools extend a model? | [Lecture 1: Compound systems](lectures/01-introduction-to-agentic-systems.md#compound-systems-and-control) |
| What can go wrong even when an agent completes a task? | [Lecture 1: Engineering challenges](lectures/01-introduction-to-agentic-systems.md#challenges-previewed-by-the-course) |
| What should I understand before reading the pop-up paper on slide 66? | [Adversarial pop-ups and action validation](lectures/01-adversarial-popups-and-action-validation.md) |
| How did early work define and coordinate agents before LLMs? | [History of agents companion](lectures/01-history-of-agents.md) |
| How do tasks, traces, graders, and metrics help interpret an attack result? | [Evaluation concepts](lectures/01-adversarial-popups-and-action-validation.md#evaluation-concepts) |
| How do these choices appear in an operational system? | [Alert investigation field note](field-notes/alert-investigation.md) |
| How do earlier tokens affect a model's next prediction? | [Attention and usable context](concepts/attention-and-usable-context.md) |
| How do temperature, top-k, top-p, and beam search change generation? | [Lecture 2: Decoding is a design choice](lectures/02-llms-for-builders.md#decoding-is-a-design-choice) |
| What changes between pretraining, midtraining, and posttraining? | [Training stages](concepts/training-stages.md) |
| Why are long prompts and long outputs slow in different ways? | [Prefill, decode, and the KV cache](concepts/prefill-decode-and-kv-cache.md) |
| When is extra reasoning or repeated sampling worth the cost? | [Inference-time scaling](concepts/inference-time-scaling.md) |
| Is a correctly formatted tool call safe to execute? | [Structured output and validation](concepts/structured-output-and-validation.md) |
| What information should an agent include in its context? | [Context engineering](concepts/context-engineering.md) |
| Why do encoder and decoder exist as separate steps, and where did that design come from? | [Encoder-decoder architecture history](concepts/encoder-decoder-architecture-history.md) |
| Why did decoding move from beam search to top-k and top-p sampling? | [Decoding strategy history](concepts/decoding-strategy-history.md) |
| How can repository instructions help a coding assistant find the right directories? | [OpenWrt directory-selection field note](field-notes/openwrt-directory-selection.md) |
| Who decides where to look when upstream data formats vary? | [Auditor field note](field-notes/auditor-event-extraction.md) |
| Why retrieve external information, and how does it reach an answer? | [Lecture 3: Why RAG and how the pipeline works](lectures/03-rag-and-agents.md#part-1-why-rag-and-how-the-pipeline-works-slides-9-22) |
| How does the original RAG model combine evidence from several retrieved passages? | [Lecture 3: The original RAG formulation](lectures/03-rag-and-agents.md#what-the-original-rag-formulation-adds) |
| Should retrieval return a whole file, section, or chunk? | [Retrieval units and indexing](concepts/retrieval-units-and-indexing.md) |
| How do chunk boundaries, added context, and index structures affect retrieval? | [Lecture 3 indexing companion](lectures/03-indexing.md) |
| When should I use BM25, dense search, or both? | [Lexical, dense, and hybrid retrieval](concepts/lexical-dense-and-hybrid-retrieval.md) |
| How can a vector index find close matches without comparing the query with every vector? | [Lecture 3: Approximate nearest-neighbor search](lectures/03-rag-and-agents.md#search-many-vectors-without-scanning-them-all) |
| How does a real knowledge-base system combine keyword and vector search? | [RAGFlow hybrid retrieval field note](field-notes/ragflow-hybrid-retrieval.md) |
| How do cross-encoders and ColBERT compare when ranking passages? | [Lecture 3: Hybrid search and reranking](lectures/03-rag-and-agents.md#hybrid-search-and-reranking) |
| Did the right evidence reach the answer, and does it support the claims? | [Retrieval evaluation and answer grounding](concepts/retrieval-evaluation-and-grounding.md) |
| When should an agent search again or stop? | [Agentic retrieval and stopping](concepts/agentic-retrieval-and-stopping.md) |
| What can fail even when a RAG answer sounds plausible? | [Lecture 3: Where RAG fails](lectures/03-rag-and-agents.md#part-5-where-rag-fails-pdf-page-63) |
| Why does an agent need tools beyond retrieved text? | [Lecture 4: From RAG to tools](lectures/04-tool-use.md#part-1-from-rag-to-tools-pdf-pages-4-20) |
| How can a model learn when to call a tool? | [Lecture 4: Learning to call tools](lectures/04-tool-use.md#part-2-learning-to-call-tools-pdf-pages-22-35) |
| What decisions are involved in learning and selecting tools? | [Learning and selecting tools](concepts/learning-and-selecting-tools.md) |
| How does Toolformer calculate loss and decide whether a tool call is useful? | [Lecture 4: Toolformer loss and usefulness](lectures/04-tool-use.md#how-are-loss-and-usefulness-calculated) |
| How does ToolkenGPT learn when to switch to a tool? | [Lecture 4: Toolken training example](lectures/04-tool-use.md#how-does-the-model-know-when-to-switch) |
| How can an agent select among thousands of APIs? | [Lecture 4: Scaling to many tools](lectures/04-tool-use.md#part-3-scaling-to-many-tools-pdf-pages-37-45) |
| How can we tell an invented API from an incorrect call to a real one? | [Lecture 4: AST matching](lectures/04-tool-use.md#check-the-calls-structure-not-just-its-appearance) |
| How do REST, function calling, and MCP fit together? | [Lecture 4: Standard interfaces](lectures/04-tool-use.md#part-4-standard-interfaces-pdf-pages-47-56) |
| Where do agent skills fit, and who executes a proposed tool call? | [Tool interfaces and execution boundaries](concepts/tool-interfaces-and-execution-boundaries.md) |
| How do data, system design, and evaluation fit together when engineering an agent? | [Lecture 5: Engineering agents](lectures/05-frameworks-and-orchestration.md#three-pillars-of-an-ai-system) |
| Where do model, workflow, and agent frameworks fit on the control-flow spectrum? | [Lecture 5: Framework landscape](lectures/05-frameworks-and-orchestration.md#where-does-control-flow-live) |
| How do DSPy signatures, modules, and optimizers fit together? | [Lecture 5: DSPy](lectures/05-frameworks-and-orchestration.md#part-2-dspy---signatures-modules-and-optimizers-pdf-pages-19-51) |
| How can an LM program be improved against examples and a metric? | [LM programs and metric-driven optimization](concepts/lm-programs-and-optimization.md) |
| How do LangGraph state, nodes, and conditional edges form a workflow? | [Lecture 5: LangGraph](lectures/05-frameworks-and-orchestration.md#part-3-langgraph---state-nodes-and-edges-pdf-pages-52-77) |
| When is a graph-based flow a workflow versus an agent? | [Lecture 5: Agent loop](lectures/05-frameworks-and-orchestration.md#an-agent-loop-uses-a-different-edge-decision) |
| How does a LangGraph research agent decide to search again or stop? | [Gemini LangGraph research-loop field note](field-notes/gemini-langgraph-research-agent.md) |
| What can a narrow optimizer metric miss? | [Lecture 5: optimizer metrics](lectures/05-frameworks-and-orchestration.md#optimizers-need-data-and-a-metric) |
| What does parameter validation miss in a LangGraph alert workflow? | [Alert investigation field note](field-notes/alert-investigation.md#current-review-and-next-step) and [Lecture 5: practical connection](lectures/05-frameworks-and-orchestration.md#practical-connection-a-langgraph-alert-workflow) |
| Which harness choices change what an agent can see and do? | [Lecture 5: Open-source agent harnesses](lectures/05-frameworks-and-orchestration.md#part-4-open-source-agent-harnesses-pdf-pages-78-89) |
| What does an agent harness control beyond the model? | [Agent harness design](concepts/agent-harness-design.md) |
| Can two harnesses using the same model perform differently? | [Lecture 5: The harness can change the result](lectures/05-frameworks-and-orchestration.md#the-harness-can-change-the-result) |
| How does a multi-step agent run survive failed activities or a long wait? | [Lecture 5: Temporal and durable workflows](lectures/05-frameworks-and-orchestration.md#temporal-keep-progress-outside-a-single-process) |
| What is the difference between replay and retry? | [Durable execution and retries](concepts/durable-execution-and-retries.md) |
| How do retries differ from workflow replay, and when can they duplicate an action? | [Lecture 5: Retries and waits](lectures/05-frameworks-and-orchestration.md#retries-and-waits-solve-different-failures) |
| What can traces show, and what still requires evaluation? | [Lecture 5: What telemetry shows](lectures/05-frameworks-and-orchestration.md#what-telemetry-shows) |
| How should I decide whether an agent needs a more complex framework? | [Lecture 5: Start with the simplest control flow](lectures/05-frameworks-and-orchestration.md#start-with-the-simplest-control-flow-that-fits) |
| Why use domain-specific evaluations instead of a general coding benchmark? | [Lecture 5: Evaluate the task you actually have](lectures/05-frameworks-and-orchestration.md#evaluate-the-task-you-actually-have) |
| How can I make agent failures observable and recoverable? | [Lecture 5: Make failures visible and recoverable](lectures/05-frameworks-and-orchestration.md#make-failures-visible-and-recoverable) |
| How can an agent discover a tool, understand its result, and verify what it changed? | [Tool legibility concept note](concepts/tool-legibility.md) |
| Who authorizes an MCP call that accesses another service? | [Lecture 4: Two permission boundaries](lectures/04-tool-use.md#wrapping-a-course-api-two-permission-boundaries) |
| What do BFCL, ToolBench, and τ-bench measure? | [Lecture 4: Evaluating tool use](lectures/04-tool-use.md#part-5-evaluating-tool-use-pdf-pages-58-68) |
| How should tool calls, traces, outcomes, and repeatability be checked? | [Evaluating tool use](concepts/evaluating-tool-use.md) |
| Why measure repeated success with pass^k? | [Lecture 4: Why repeat the same task?](lectures/04-tool-use.md#why-repeat-the-same-task-passk) |

## Concepts and field notes

- **Concept:** [Workflows versus agents](concepts/workflows-vs-agents.md) explains where decisions live in a compound system.
- **Concept:** [Attention and usable context](concepts/attention-and-usable-context.md) connects model architecture to long-history tasks.
- **Concept:** [Pretraining, midtraining, and posttraining](concepts/training-stages.md) distinguishes what each training phase changes.
- **Concept:** [Prefill, decode, and the KV cache](concepts/prefill-decode-and-kv-cache.md) explains input and output latency.
- **Concept:** [Inference-time scaling](concepts/inference-time-scaling.md) compares extra reasoning, repeated attempts, and verification.
- **Concept:** [Structured output and validation](concepts/structured-output-and-validation.md) separates valid format, valid values, and approval.
- **Concept:** [Context engineering for agents](concepts/context-engineering.md) covers selection, ordering, compaction, and evaluation.
- **Concept:** [Encoder-decoder architecture history](concepts/encoder-decoder-architecture-history.md) traces why encoding and decoding exist as separate steps, from Shannon 1948 to GPT-1.
- **Concept:** [Decoding strategy history](concepts/decoding-strategy-history.md) traces why decoding moved from beam search to top-k and top-p sampling.
- **Concept:** [Retrieval units and indexing](concepts/retrieval-units-and-indexing.md) compares files, sections, chunks, and freshness.
- **Concept:** [Lexical, dense, and hybrid retrieval](concepts/lexical-dense-and-hybrid-retrieval.md) compares exact-term and semantic search with fusion and reranking.
- **Concept:** [Retrieval evaluation and answer grounding](concepts/retrieval-evaluation-and-grounding.md) separates finding evidence from using and citing it correctly.
- **Concept:** [Agentic retrieval and stopping](concepts/agentic-retrieval-and-stopping.md) explains search decisions and evidence-sufficiency boundaries.
- **Concept:** [Learning and selecting tools](concepts/learning-and-selecting-tools.md) separates learning when to call, finding an available tool, filling arguments, and execution policy.
- **Concept:** [Tool interfaces and execution boundaries](concepts/tool-interfaces-and-execution-boundaries.md) connects REST, function calling, MCP, agent skills, and host authorization.
- **Concept:** [Making tools legible and operable](concepts/tool-legibility.md) connects an external harness-engineering essay to tool discovery, invocation, recovery, and verification.
- **Concept:** [Evaluating tool use](concepts/evaluating-tool-use.md) compares call, trace, outcome, and repeatability checks.
- **Concept:** [LM programs and metric-driven optimization](concepts/lm-programs-and-optimization.md) separates task contracts, execution strategies, and optimization metrics.
- **Concept:** [Agent harness design](concepts/agent-harness-design.md) compares tool, context, execution, stopping, and permission choices around a model.
- **Concept:** [Durable execution and retries](concepts/durable-execution-and-retries.md) distinguishes workflow replay, activity retry, durable waits, and duplicate-action protection.
- **Concept:** [Composing workflow patterns](concepts/workflow-composition-patterns.md) compares five ways to organize model calls and their trade-offs.
- **Concept:** [When to decide the next action](concepts/when-to-decide-the-next-action.md) compares observation-by-observation decisions with plan-first execution.
- **Concept:** [Feedback-grounded revision](concepts/feedback-grounded-revision.md) explains when evaluation or external checks can improve another attempt.
- **Concept:** [Stored history and model context](concepts/stored-history-and-model-context.md) separates the durable record from the selected view sent to the model.
- **Personal experience:** [Alert investigation with a bounded agent](field-notes/alert-investigation.md) covers runbooks, known query values, human approval, and a proposed evaluation loop.
- **Personal experience:** [When an agent verified the plan, but the media artifact was wrong](field-notes/agent-video-artifact-validation.md) examines conversational context loss and incorrect source-time mapping that escaped checks of the intended edit.
- **Personal experience and design reflections:** [PDF extraction: choosing the next verification step](field-notes/pdf-document-extraction.md) uses a fictional report and simplified verification loop to explore decisions involving OCR, abbreviations, events, and images.
- **Open-source implementation study:** [RAGFlow: tracing hybrid retrieval](field-notes/ragflow-hybrid-retrieval.md) follows a pinned keyword/vector retrieval path and its retrieval-testing workflow, then contrasts weighted scoring with Lecture 3's RRF example.
- **Open-source implementation study:** [Gemini LangGraph quickstart: tracing a research loop](field-notes/gemini-langgraph-research-agent.md) separates model evidence judgments from code-defined routing and stopping in a research agent.
- **Personal experience:** [Auditor: reconstructing file-activity records from inconsistent events](field-notes/auditor-event-extraction.md) covers an agent that locates expected fields hidden in unexpected parts of upstream events, and the current gap in automated evaluation.
- **Personal experience:** [Choosing which directories a coding assistant reads in an OpenWrt-based SDK](field-notes/openwrt-directory-selection.md) covers preparing instruction files that tell a coding assistant what to read, what to skip, and what some directories contain, with missing log entries as an example.

## Learn with an assistant

Use [Learn with an AI assistant](LEARN_WITH_AGENT.md) to choose a page, explore it through questions and examples, and check your understanding. Assistants should cite the relevant note and distinguish course summaries from personal field notes.

Repository-aware assistants can use [agent guidance](AGENTS.md) to find the right pages and preserve those source distinctions.

## Contributing

The folder guides explain what belongs in [lecture notes](lectures/README.md), [concepts](concepts/README.md), and [field notes](field-notes/README.md). Link each new Markdown page from this index.
