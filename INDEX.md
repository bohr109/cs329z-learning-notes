# Notes index

These notes are organized around questions, with lectures providing a path through the course. Start with a lecture to follow the class, or use the question map to find one idea. The [official CS 329Z site](https://cs329z.stanford.edu/) remains the source for slides and schedule updates.

## Lectures

- [Lecture 1: Introduction to agentic systems](lectures/01-introduction-to-agentic-systems.md) - an overview of the course landscape.
- [Lecture 2: LLMs for Builders](lectures/02-llms-for-builders.md) - how language models work, train, and run, with implications for agents.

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

## Find an answer

| Question | Start here |
| --- | --- |
| What is an agent loop, and what are its parts? | [Lecture 1: The agent loop](lectures/01-introduction-to-agentic-systems.md#the-agent-loop-and-its-components) |
| How does ReAct differ from chain-of-thought? | [Lecture 1: ReAct compared with chain-of-thought](lectures/01-introduction-to-agentic-systems.md#react-compared-with-chain-of-thought) |
| What do agents remember, and how do they retrieve it? | [Lecture 1: Agent memory](lectures/01-introduction-to-agentic-systems.md#agent-memory) |
| What decisions are involved in calling a tool correctly? | [Lecture 1: Tool use](lectures/01-introduction-to-agentic-systems.md#tool-use) |
| When should code choose the steps, and when should the model? | [Workflows versus agents](concepts/workflows-vs-agents.md) |
| Who should choose the next check when PDF extraction is uncertain? | [PDF extraction field note](field-notes/pdf-document-extraction.md) |
| How do retrieval and tools extend a model? | [Lecture 1: Compound systems](lectures/01-introduction-to-agentic-systems.md#compound-systems-and-control) |
| What can go wrong even when an agent completes a task? | [Lecture 1: Engineering challenges](lectures/01-introduction-to-agentic-systems.md#challenges-previewed-by-the-course) |
| What should I understand before reading the pop-up paper on slide 66? | [Adversarial pop-ups and action validation](field-notes/adversarial-popups-and-action-validation.md) |
| How do tasks, traces, graders, and metrics help interpret an attack result? | [Evaluation concepts](field-notes/adversarial-popups-and-action-validation.md#evaluation-concepts) |
| How do these choices appear in an operational system? | [Alert investigation field note](field-notes/alert-investigation.md) |
| How do earlier tokens affect a model's next prediction? | [Attention and usable context](concepts/attention-and-usable-context.md) |
| What changes between pretraining, midtraining, and posttraining? | [Training stages](concepts/training-stages.md) |
| Why are long prompts and long outputs slow in different ways? | [Prefill, decode, and the KV cache](concepts/prefill-decode-and-kv-cache.md) |
| When is extra reasoning or repeated sampling worth the cost? | [Inference-time scaling](concepts/inference-time-scaling.md) |
| Is a correctly formatted tool call safe to execute? | [Structured output and validation](concepts/structured-output-and-validation.md) |
| What information should an agent include in its context? | [Context engineering](concepts/context-engineering.md) |

## Concepts and field notes

- **Concept:** [Workflows versus agents](concepts/workflows-vs-agents.md) explains where decisions live in a compound system.
- **Concept:** [Attention and usable context](concepts/attention-and-usable-context.md) connects model architecture to long-history tasks.
- **Concept:** [Pretraining, midtraining, and posttraining](concepts/training-stages.md) distinguishes what each training phase changes.
- **Concept:** [Prefill, decode, and the KV cache](concepts/prefill-decode-and-kv-cache.md) explains input and output latency.
- **Concept:** [Inference-time scaling](concepts/inference-time-scaling.md) compares extra reasoning, repeated attempts, and verification.
- **Concept:** [Structured output and validation](concepts/structured-output-and-validation.md) separates valid format, valid values, and approval.
- **Concept:** [Context engineering for agents](concepts/context-engineering.md) covers selection, ordering, compaction, and evaluation.
- **Personal experience:** [Alert investigation with a bounded agent](field-notes/alert-investigation.md) covers runbooks, known query values, human approval, and a proposed evaluation loop.
- **Personal experience and design reflections:** [PDF extraction: choosing the next verification step](field-notes/pdf-document-extraction.md) uses a fictional report and simplified verification loop to explore decisions involving OCR, abbreviations, events, and images.
- **Paper-informed design reflections and planned evaluation:** [Adversarial pop-ups and action validation](field-notes/adversarial-popups-and-action-validation.md) introduces the concepts needed to understand the paper behind slide 66, then connects its assumptions and results to a fictional scenario, action validation, human review, and a proposed evaluation.

## Learn with an assistant

Use [Learn with an AI assistant](LEARN_WITH_AGENT.md) to choose a page, explore it through questions and examples, and check your understanding. Assistants should cite the relevant note and distinguish course summaries from personal field notes.
