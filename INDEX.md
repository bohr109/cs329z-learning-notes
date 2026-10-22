# Notes index

Start with a lecture to follow the course, or scan the concepts and field notes for a specific question. Open related pages as needed instead of loading the whole collection at once. The [official CS 329Z site](https://cs329z.stanford.edu/) remains the source for slides and schedule updates.

## Lectures

- [Lecture 1: Introduction to agentic systems](lectures/01-introduction-to-agentic-systems.md) - agent loops, ReAct, memory, tools, compound systems, and course challenges.
- [Lecture 1 companion: Adversarial pop-ups and action validation](lectures/01-adversarial-popups-and-action-validation.md) - reading guide and evaluation concepts for the paper behind slide 66.
- [Lecture 1 companion: History of agents](lectures/01-history-of-agents.md) - early agent definitions, task negotiation, and the Society of Mind.
- [Lecture 1 companion: Reflection and multi-agent coordination](lectures/01-reflection-and-multi-agent-coordination.md) - Reflexion, multi-agent debate, and orchestrators on slides 39-43.
- [Lecture 2: LLMs for Builders](lectures/02-llms-for-builders.md) - language-model basics, architecture, training, decoding, inference, and agents.
- [Lecture 3: RAG + Agents](lectures/03-rag-and-agents.md) - RAG pipelines, indexing, retrieval, ranking, agentic search, and failure modes.
- [Lecture 3 companion: Indexing](lectures/03-indexing.md) - chunks, contextual retrieval, index structures, and PDF pages 24-35.
- [Lecture 3 companion: Marginalizing over retrieved passages](lectures/03-rag-marginalization.md) - how the negative marginal log-likelihood trains a retriever without passage labels, and what a single-prompt design gives up, on PDF pages 16-17.
- [Lecture 4: Tool Use](lectures/04-tool-use.md) - tool learning, selection, interfaces, MCP, and evaluation.
- [Lecture 5: Frameworks and Orchestration](lectures/05-frameworks-and-orchestration.md) - DSPy, LangGraph, harnesses, durable execution, telemetry, and evaluation.
- [Lecture 6: Agent Design Patterns and Scaffolds](lectures/06-agent-design-patterns-and-scaffolds.md) - workflows versus agents, reasoning and acting, context management, and Pi.
- [Lecture 7: Agent Memory Architectures](lectures/07-agent-memory-architectures.md) - memory motivation, types, architectures, evaluation, and challenges in retention, trust, privacy, and appropriate use.
- [Lecture 8: Multi-Agent Systems](lectures/08-multi-agent-systems.md) - architectures, orchestration, communication, A2A, ledgers, G-Memory, workspace isolation, coordination patterns, failure taxonomies, and the compiler-building engineering-swarm case study.
- [Lecture 9: Optimization](lectures/09-optimization.md) - optimization conditions, few-shot and reflective prompt search, SFT, PPO/GRPO, on-policy distillation, agent-driven experiments, and choosing or combining strategies.

## Concepts

Short, reusable explanations. Pick a topic here, then follow its lecture links for the course context.

### Models and context

- [Attention and usable context](concepts/attention-and-usable-context.md) - how earlier tokens affect prediction and long-history tasks.
- [Training stages](concepts/training-stages.md) - pretraining, midtraining, posttraining, and how SFT, RL, and distillation supply different learning signals.
- [Distillation and on-policy learning](concepts/distillation-and-on-policy-learning.md) - teacher-generated SFT versus teacher probabilities on the student's own trajectories, and why SFT and distillation overlap.
- [Rewards and relative advantages](concepts/rewards-and-relative-advantages.md) - rewards versus advantages, PPO's value baseline, GRPO's group comparisons, clipping, and reference-policy constraints.
- [Forward pass and backward pass](concepts/forward-and-backward-pass.md) - which taught steps belong to each, and why only one runs during generation.
- [Encoder-decoder architecture history](concepts/encoder-decoder-architecture-history.md) - why encoding and decoding emerged as separate steps.
- [Decoding strategy history](concepts/decoding-strategy-history.md) - beam search, top-k, and top-p sampling.
- [Prefill, decode, and the KV cache](concepts/prefill-decode-and-kv-cache.md) - input and output latency during inference.
- [Inference-time scaling](concepts/inference-time-scaling.md) - extra reasoning, repeated attempts, verification, and correlated answers across agents.
- [Context engineering](concepts/context-engineering.md) - selecting, ordering, and compacting model context.
- [Few-shot demonstrations and bootstrapping](concepts/few-shot-demonstrations-and-bootstrapping.md) - worked examples, order sensitivity, probe entropy, filtering generated traces, and context reuse versus training.
- [Reflective prompt optimization](concepts/reflective-prompt-optimization.md) - feedback-guided instruction revision, grounded proposals, demonstration combinations, search beliefs, TextGrad, and GEPA.
- [Stored history and model context](concepts/stored-history-and-model-context.md) - the durable record versus the next prompt.
- [Agent memory types and representations](concepts/agent-memory-types-and-representations.md) - experiences, facts, procedures, working context, storage choices, and current team state versus recalled experience.
- [Memory updates and forgetting](concepts/memory-updates-and-forgetting.md) - adding, revising, deleting, and retaining information as it changes.
- [Observations and inferred memories](concepts/observations-and-inferred-memories.md) - source experiences versus derived lessons and claims.
- [Appropriate use of personal memory](concepts/appropriate-use-of-personal-memory.md) - trust, relevance, privacy, and disclosure.

### Retrieval and evidence

- [Retrieval units and indexing](concepts/retrieval-units-and-indexing.md) - files, sections, chunks, and freshness.
- [Lexical, dense, and hybrid retrieval](concepts/lexical-dense-and-hybrid-retrieval.md) - BM25, vector search, fusion, and reranking.
- [Retrieval evaluation and answer grounding](concepts/retrieval-evaluation-and-grounding.md) - finding evidence and supporting claims.
- [Agentic retrieval and stopping](concepts/agentic-retrieval-and-stopping.md) - when to search again and when evidence is sufficient.

### Tools, control flow, and reliability

- [Workflows versus agents](concepts/workflows-vs-agents.md) - whether code or the model decides the next step.
- [Workflow composition patterns](concepts/workflow-composition-patterns.md) - combining model calls without unnecessary steps.
- [When to decide the next action](concepts/when-to-decide-the-next-action.md) - replan after each observation or execute a plan first.
- [Feedback-grounded revision](concepts/feedback-grounded-revision.md) - using evaluation and external checks to revise an attempt, versus optimizing reusable prompts or implementations.
- [Learning and reusing procedures](concepts/learning-and-reusing-procedures.md) - generalizing successful runs into reusable skills and checking applicability.
- [Structured output and validation](concepts/structured-output-and-validation.md) - format, parameter validity, and human approval.
- [Learning and selecting tools](concepts/learning-and-selecting-tools.md) - when to call, which tool to use, and how to fill arguments.
- [Tool interfaces and execution boundaries](concepts/tool-interfaces-and-execution-boundaries.md) - REST, function calling, MCP, skills, and authorization.
- [Tool legibility](concepts/tool-legibility.md) - tool discovery, invocation, recovery, and verification.
- [Evaluating tool use](concepts/evaluating-tool-use.md) - calls, traces, outcomes, and repeatability.
- [LM programs and optimization](concepts/lm-programs-and-optimization.md) - task contracts, metrics, context versus weight optimization, and choosing or combining strategies.
- [Agent-driven optimization loops](concepts/agent-driven-optimization-loops.md) - agents proposing and testing code changes, candidate archives, experiment history, and protected evaluation authority.
- [Agent harness design](concepts/agent-harness-design.md) - tools, context, stopping, permissions, persistent team execution, and test feedback.
- [Durable execution and retries](concepts/durable-execution-and-retries.md) - replay, retries, waits, and duplicate-action protection.

### Multi-agent systems and coordination

- [Multi-agent orchestration](concepts/multi-agent-orchestration.md) - choosing one agent or several, delegation arrangements, task fit, and team costs.
- [Agent communication and delegation](concepts/agent-communication-and-delegation.md) - conversations, handoffs, agents as tools, shared boards, and A2A versus interaction ownership.
- [Shared state and task ownership](concepts/shared-state-and-task-ownership.md) - ledgers, traces, task claims, shared experience, and the ownership lifecycle.
- [Workspace isolation and integration](concepts/workspace-isolation-and-integration.md) - separate checkouts and clones, clean merges versus behavioral compatibility, and shared-resource boundaries.
- [Multi-agent coordination failures](concepts/multi-agent-coordination-failures.md) - MAST, expectation/commitment/communication failures, conformity, incompatible goals, and evaluating cooperation.

## Field notes

Real-world examples and implementation studies. These are distinct from lecture summaries.

- [Alert investigation with a bounded agent](field-notes/alert-investigation.md) - runbooks, fixed query values, human approval, and evaluation plans.
- [Agent video artifact validation](field-notes/agent-video-artifact-validation.md) - source-time mapping and media checks that escaped plan validation.
- [PDF extraction and verification](field-notes/pdf-document-extraction.md) - deciding what to check when OCR, abbreviations, events, or images are uncertain.
- [RAGFlow hybrid retrieval](field-notes/ragflow-hybrid-retrieval.md) - keyword/vector search, weighted scoring, and retrieval testing.
- [Gemini LangGraph research agent](field-notes/gemini-langgraph-research-agent.md) - evidence judgments, routing, and stopping in a research loop.
- [Tax AI: feedback-driven improvement](field-notes/tax-ai-feedback-driven-improvement.md) - public case study of practitioner corrections, reviewed failure patterns, evaluated code changes, and the connection to Meta-Harness-style optimization.
- [Auditor event extraction](field-notes/auditor-event-extraction.md) - finding fields in inconsistent upstream events and evaluating the result.
- [OpenWrt directory selection](field-notes/openwrt-directory-selection.md) - instructing a coding assistant what to read or skip in an SDK.
- [Testing and observing a non-deterministic agent](field-notes/testing-non-deterministic-agents.md) - CI/CD for a production ops agent: graders, LLM judges, a pass-rate gate, and the call/trace/outcome/repeatability levels.
- [Gates that keep coding agents from grading their own work](field-notes/agent-pipeline-verification-gates.md) - write whitelists, red and mutation gates, three-state reports, and a re-verifying orchestrator in a PM/SA/PG/QA pipeline.
- [A personal agent OS's memory: what was designed and what was read](field-notes/personal-agent-os-memory.md) - a consolidation pipeline, a mistaken auto-loading assumption, transcript evidence distinguishing file mentions from reads, and the per-project handoff files used in practice.
- [From observation to rule: a promotion pipeline with a separate evaluation stage](field-notes/observation-to-rule-promotion.md) - a promotion threshold, routing by memory role, rules loaded like skills, an evaluation stage kept out of the promotion job's inputs, and the missing retirement step.
- [One compiled wiki shared by several agents](field-notes/shared-compiled-wiki-citation-recheck.md) - one local store read and written by several coding agents over MCP, pages marked stale when a source changes, a lexical citation check that can discard a recompile, and hand-edited pages that receive revision cards instead of overwrites.
- [Two-stage intent routing and dynamic tool gating in a production travel agent](field-notes/two-stage-intent-routing-and-dynamic-tool-gating.md)
- [Bug-fixing agent: verifying each stage against external evidence](field-notes/bug-fixing-agent.md) - tiered confidence with real-time deployment checks, skill files as bounded instructions, and three failure patterns caught by harness-level verification.

## Study and reference

- [Learn with an AI assistant](LEARN_WITH_AGENT.md) - a study-session prompt and contribution workflow.
- [Terminology glossary](GLOSSARY.md) - quick definitions of acronyms and technical terms.
- [Scripted ReAct illustration](examples/react-trace/README.md) - a fixed-rule trace with no language-model call.
- [Agent guidance](AGENTS.md) - repository instructions for assistants.

## Contributing

The folder guides explain what belongs in [lecture notes](lectures/README.md), [concepts](concepts/README.md), and [field notes](field-notes/README.md). Link each new Markdown page from this index.
