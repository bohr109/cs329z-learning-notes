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

## Bring your question to an agent

Start with what you want to understand: a lecture topic, an unfamiliar term, or a design decision in your own project. Open this repository in a coding agent, or provide the relevant notes to an assistant that can read them. The [study-session guide](LEARN_WITH_AGENT.md) explains how to work through ideas with examples, follow-up questions, and source citations.

You can start with:

> Help me explore [my question] using this repository. Read AGENTS.md, README.md, and INDEX.md first, then only the pages relevant to my question. Verify which sources you can access, ask what I already know, and explain one idea at a time. Help me apply it to my situation, cite the notes and slides, and distinguish course material from practical experience.

Follow the questions that arise, try the learning checks, and use the [glossary](GLOSSARY.md) when a term is unfamiliar. The notes provide shared context for the conversation; the agent can help connect them to what you are trying to learn.

## Inside the notebook

| Section | What you will find | How to read it |
| --- | --- | --- |
| [Lectures](INDEX.md#lectures) | Notes in course order, with slide references, explanations, diagrams, and learning checks. | Work through one part at a time alongside the slides. |
| [Concepts](INDEX.md#concepts) | Focused explanations of ideas that recur across lectures. | Use them as references, then follow their links back to the course context. |
| [Field notes](INDEX.md#field-notes) | Practical cases and implementation studies. | Treat these as experience and analysis, distinct from Stanford's claims. |

The Markdown files are the source of truth. Material beyond the slides is labeled as a **Practical extension**; source links let you trace an explanation back to its basis.

For a concrete exercise, read the [scripted ReAct trace](lectures/01-introduction-to-agentic-systems.md#scripted-illustration-no-llm-call), which shows how a search result can change the next action. Its [runnable version](examples/react-trace/README.md) uses fixed Python rules and makes no language-model calls.

## Contribute your experience

**Field notes are especially welcome.** Real-world experience helps readers see how course ideas hold up against actual constraints. Share a system you built or studied, a design tradeoff, a failure you investigated, or an open question grounded in practice.

A useful field note explains:

- **The situation:** What were you trying to do, and what constraints mattered?
- **The evidence:** What did you try and observe? Include relevant examples, traces, code, or sources where available.
- **The connection:** Which lecture or concept helps explain the experience, and what remains uncertain?

Partial results, failed approaches, and lessons from changing your design are welcome. Start an issue to discuss an experience, or propose a focused pull request using the [field-note guide](field-notes/README.md). Name the contributor for firsthand accounts and distinguish observations from interpretations and future plans.

Corrections, clearer explanations, and broken-link fixes are welcome too. Keep lecture summaries, practical extensions, and personal experience distinct, and link new Markdown pages from [INDEX.md](INDEX.md).

See the folder guides for [lecture notes](lectures/README.md), [concepts](concepts/README.md), and [field notes](field-notes/README.md).
