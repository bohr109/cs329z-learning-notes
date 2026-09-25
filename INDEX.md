# Notes index

These notes are organized around questions, with lectures providing a path through the course. Start with a lecture to follow the class, or use the question map to find one idea. The [official CS 329Z site](https://cs329z.stanford.edu/) remains the source for slides and schedule updates.

## Lectures

- [Lecture 1: Introduction to agentic systems](lectures/01-introduction-to-agentic-systems.md) - an overview of the course landscape.

### Lecture 1 sections

- [From agents to LLM agents](lectures/01-introduction-to-agentic-systems.md#from-agents-to-llm-agents)
- [The agent loop and its components](lectures/01-introduction-to-agentic-systems.md#the-agent-loop-and-its-components)
- [ReAct compared with chain-of-thought](lectures/01-introduction-to-agentic-systems.md#react-compared-with-chain-of-thought)
- [Agent memory](lectures/01-introduction-to-agentic-systems.md#agent-memory)
- [Tool use](lectures/01-introduction-to-agentic-systems.md#tool-use)
- [Compound systems and control](lectures/01-introduction-to-agentic-systems.md#compound-systems-and-control)
- [Challenges previewed by the course](lectures/01-introduction-to-agentic-systems.md#challenges-previewed-by-the-course)
- [Questions to carry forward](lectures/01-introduction-to-agentic-systems.md#questions-to-carry-forward)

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
| How do these choices appear in an operational system? | [Alert investigation field note](field-notes/alert-investigation.md) |

## Concepts and field notes

- **Concept:** [Workflows versus agents](concepts/workflows-vs-agents.md) explains where decisions live in a compound system.
- **Personal experience:** [Alert investigation with a bounded agent](field-notes/alert-investigation.md) covers runbooks, known query values, human approval, and a proposed evaluation loop.
- **Personal experience and design reflections:** [PDF extraction: choosing the next verification step](field-notes/pdf-document-extraction.md) uses a fictional report and simplified verification loop to explore decisions involving OCR, abbreviations, events, and images.

## Learn with an assistant

Use [Learn with an AI assistant](LEARN_WITH_AGENT.md) to choose a page, explore it through questions and examples, and check your understanding. Assistants should cite the relevant note and distinguish course summaries from personal field notes.
