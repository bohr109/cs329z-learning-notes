# CS 329Z Learning Wiki

**Learn how agents work through lecture guides, concept explanations, and real-world implementation notes.**

A community learning wiki for [Stanford CS 329Z: Engineering AI Agents](https://cs329z.stanford.edu/). Follow a lecture, explore a design question, or connect the course to a system you are building. Read independently or study with an AI assistant that can access the notes.

**Work in progress:** The wiki is growing alongside the course. Browse the [lecture list](INDEX.md#lectures) for current coverage; new explanations and practical cases are welcome as the course continues.

[Browse all notes](INDEX.md) · [Follow the lectures](INDEX.md#lectures) · [Study with an assistant](LEARN_WITH_AGENT.md) · [Glossary](GLOSSARY.md)

> These are unofficial notes, independent of Stanford, and may contain mistakes. The course website is the source for official slides and schedule updates.

## Start here

| If you want to… | Start with… |
| --- | --- |
| **Learn from the beginning** | [Lecture 1: Introduction to agentic systems](lectures/01-introduction-to-agentic-systems.md), then follow the [lecture list](INDEX.md#lectures). |
| **Understand one idea** | The [concept guides](INDEX.md#concepts): short explanations with tradeoffs and questions to check your understanding. |
| **Connect ideas to implementation** | [Learn from practice](PRACTICE_PATHS.md): start with an engineering question, such as when to stop, require approval, or retry a failed tool; compare complementary field notes and apply the idea to your situation. The [full collection](INDEX.md#field-notes) includes personal experience, implementation studies, and open questions. |
| **Work through a lesson interactively** | [Learn with an AI assistant](LEARN_WITH_AGENT.md): a guided session grounded in the notes and slides. |

## From the field

These cases connect course ideas to implementation decisions and failures. Firsthand accounts and source-code studies have different evidence boundaries; each note explains what was observed and what remains uncertain.

| Question | Case | What to take away |
| --- | --- | --- |
| **The plan passed. Why was the output still wrong?** | [Video artifact validation](field-notes/agent-video-artifact-validation.md) - a firsthand editing incident where approved cuts disagreed with the saved timeline. | Separate checks of intent, the saved artifact, and the final viewing experience. |
| **Memory was stored. Did the agent actually receive it?** | [A personal agent OS's memory](field-notes/personal-agent-os-memory.md) - a firsthand account comparing the memory design with recorded reads and loading behavior. | Verify the loading mechanism before blaming memory content; read counts have limits. |
| **How do you investigate a missing retrieval result?** | [RAGFlow hybrid retrieval](field-notes/ragflow-hybrid-retrieval.md) - a pinned-source implementation study, not a deployment report. | Trace filtering, candidate retrieval, and ranking before evaluating the generated answer. |

Explore the [full field-note collection](INDEX.md#field-notes) for more cases and contributor credits.

## Bring your question to an agent

Start with what you want to understand: a lecture topic, an unfamiliar term, or a design decision in your own project. Open this repository in a coding agent, or provide the relevant notes to an assistant that can read them. The [study-session guide](LEARN_WITH_AGENT.md) explains how to work through ideas with examples, follow-up questions, and source citations.

You can start with:

> Help me explore [my question] using this repository. Read AGENTS.md, README.md, and INDEX.md first, then only the pages relevant to my question. Verify which sources you can access, ask what I already know, and explain one idea at a time. Help me apply it to my situation, cite the notes and slides, and distinguish course material from practical experience.

Follow the questions that arise, try the learning checks, and use the [glossary](GLOSSARY.md) when a term is unfamiliar. The notes provide shared context for the conversation; the agent can help connect them to what you are trying to learn.

### What a study conversation can look like

This is an illustrative exchange, not a recorded session:

> **Learner:** My system uses LangGraph. Does that make it an agent?
>
> **Assistant:** Who chooses the next step: conditions written in your graph, or the model after seeing a result?
>
> **Learner:** The graph fixes the investigation steps. The model interprets their results.
>
> **Assistant:** That investigation follows a predefined workflow. Let's use [workflows versus agents](concepts/workflows-vs-agents.md) and the [bounded alert-investigation case](field-notes/alert-investigation.md) to examine where your model makes decisions.

The goal is to explain the idea, examine a concrete case, and apply it to your own situation. The [study-session guide](LEARN_WITH_AGENT.md) covers source access and citations.

## Inside the notebook

The pages connect course material to reusable ideas and concrete cases. You can enter at any point; this is a reading path, not a required sequence.

![One possible reading path: lectures explain the course, concepts explain reusable ideas, field notes examine implementation evidence, and you apply the questions to your own project.](resources/wiki-learning-map.svg)

| Section | What you will find | How to read it |
| --- | --- | --- |
| [Lectures](INDEX.md#lectures) | Notes in course order, with slide references, explanations, diagrams, and learning checks. | Work through one part at a time alongside the slides. |
| [Concepts](INDEX.md#concepts) | Focused explanations of ideas that recur across lectures. | Use them as references, then follow their links back to the course context. |
| [Field notes](INDEX.md#field-notes) | Practical cases and implementation studies. | Treat these as experience and analysis, distinct from Stanford's claims. |

The Markdown files are the source of truth. Material beyond the slides is labeled as a **Practical extension**; source links let you trace an explanation back to its basis.

For example, follow [Lecture 3: RAG + Agents](lectures/03-rag-and-agents.md) to [retrieval evaluation and grounding](concepts/retrieval-evaluation-and-grounding.md), then inspect the [RAGFlow case](field-notes/ragflow-hybrid-retrieval.md). Bring it back to your project: did the retriever miss the evidence, or did the answer fail to use it?

For a concrete exercise, read the [scripted ReAct trace](lectures/01-introduction-to-agentic-systems.md#scripted-illustration-no-llm-call), which shows how a search result can change the next action. Its [runnable version](examples/react-trace/README.md) uses fixed Python rules and makes no language-model calls.

## Contribute your experience

**Field notes are especially welcome.** Real-world experience helps readers see how course ideas hold up against actual constraints. Share a system you built or studied, a design tradeoff, a failure you investigated, or an open question grounded in practice.

A useful field note explains:

- **The situation:** What were you trying to do, and what constraints mattered?
- **The evidence:** What did you try and observe? Include relevant examples, traces, code, or sources where available.
- **The connection:** Which lecture or concept helps explain the experience, and what remains uncertain?

Partial results, failed approaches, and lessons from changing your design are welcome. Start an issue to discuss an experience, or propose a focused pull request using the [field-note guide](field-notes/README.md). Name the contributor for firsthand accounts and distinguish observations from interpretations and future plans.

Looking for a starting point? Share one specific experience:

- **Retrieval:** A query that missed the needed evidence, how you investigated it, and what you found.
- **Tools and validation:** A tool call that succeeded while the intended task failed, and how you checked the difference.
- **Memory:** Information your agent stored but did not use, and what you could verify about its path into context.

Connect it to a relevant lecture or concept. Use the [field-note guide](field-notes/README.md) for structure and evidence expectations; anonymize sensitive details and say when evidence cannot be shared.

Corrections, clearer explanations, and broken-link fixes are welcome too. Keep lecture summaries, practical extensions, and personal experience distinct, and link new Markdown pages from [INDEX.md](INDEX.md).

See the folder guides for [lecture notes](lectures/README.md), [concepts](concepts/README.md), and [field notes](field-notes/README.md).
