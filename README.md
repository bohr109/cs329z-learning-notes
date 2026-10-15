# CS 329Z Learning Notes

**Understand how agents work, why designs differ, and how to evaluate them.**

A growing learning notebook for [Stanford CS 329Z: Engineering AI Agents](https://cs329z.stanford.edu/), connecting lecture material with explanations, questions, and experience from building agent systems.

[Browse all notes](INDEX.md) · [Follow the lectures](INDEX.md#lectures) · [Study with an assistant](LEARN_WITH_AGENT.md) · [Glossary](GLOSSARY.md)

> These are unofficial notes, independent of Stanford, and may contain mistakes. The course website is the source for official slides and schedule updates.

## Start here

| If you want to… | Start with… |
| --- | --- |
| **Learn from the beginning** | [Lecture 1: Introduction to agentic systems](lectures/01-introduction-to-agentic-systems.md), then follow the [lecture list](INDEX.md#lectures). |
| **Understand one idea** | The [concept guides](INDEX.md#concepts): short explanations with tradeoffs and questions to check your understanding. |
| **Connect ideas to implementation** | The [field notes](INDEX.md#field-notes): personal experience, implementation studies, and open questions. |
| **Work through a lesson interactively** | [Learn with an AI assistant](LEARN_WITH_AGENT.md): a guided session grounded in the notes and slides. |

## Explore a question

- **Who chooses the next step: code or the model?** [Workflows versus agents](concepts/workflows-vs-agents.md)
- **How does an agent find evidence for an answer?** [Lecture 3: RAG + Agents](lectures/03-rag-and-agents.md)
- **Does a valid tool call mean an action is safe?** [Structured output and validation](concepts/structured-output-and-validation.md)
- **What should an agent remember between conversations?** [Lecture 7: Agent Memory Architectures](lectures/07-agent-memory-architectures.md)

For a concrete first example, read the [scripted ReAct trace](lectures/01-introduction-to-agentic-systems.md#scripted-illustration-no-llm-call). It shows how a search result can change the next action. The [runnable version](examples/react-trace/README.md) uses fixed Python rules and makes no language-model calls.

## Inside the notebook

| Section | What you will find | How to read it |
| --- | --- | --- |
| [Lectures](INDEX.md#lectures) | Notes in course order, with slide references, explanations, diagrams, and learning checks. | Work through one part at a time alongside the slides. |
| [Concepts](INDEX.md#concepts) | Focused explanations of ideas that recur across lectures. | Use them as references, then follow their links back to the course context. |
| [Field notes](INDEX.md#field-notes) | Practical cases and implementation studies. | Treat these as experience and analysis, distinct from Stanford's claims. |

The Markdown files are the source of truth. Material beyond the slides is labeled as a **Practical extension**; source links let you trace an explanation back to its basis.

## Study one section at a time

Read a lecture part, try its learning check, and revisit the linked slides where something is unclear. Use the [glossary](GLOSSARY.md) for unfamiliar terms and the [index](INDEX.md) to follow related ideas.

If you are studying with an assistant, start with the [study-session guide](LEARN_WITH_AGENT.md). Ask it to verify which sources it can read, explain one idea at a time, and help you apply it to a new example.

## Contribute a correction or insight

Found an unclear explanation, a broken link, or a useful connection? Open an issue or propose a focused pull request with the relevant source. Keep lecture summaries, practical extensions, and personal experience distinct, and link new Markdown pages from [INDEX.md](INDEX.md).

See the folder guides for [lecture notes](lectures/README.md), [concepts](concepts/README.md), and [field notes](field-notes/README.md).
