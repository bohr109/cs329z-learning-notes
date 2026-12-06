# CS 329Z Learning Wiki

A community learning wiki for Stanford CS 329Z, with **17 lecture guides** and **50+ field notes** on building, testing, and debugging agents.

**New to AI agents?** You don't need to be enrolled in the course or have built an agent before. Basic familiarity with APIs helps. Pick the row that fits you:

| You are… | Start here |
| --- | --- |
| New to agents | [The agent loop in Lecture 1](#start-with-one-agent-loop), then the [foundations reading route](LEARNING_ROADMAP.md#understand-how-agents-work) |
| Building or debugging an agent | A [Practice Path](PRACTICE_PATHS.md) that matches your problem, such as [knowing when to stop](PRACTICE_PATHS.md#stopping-and-completion) |
| Following the course | [All lecture guides in course order](INDEX.md#lectures) |

Prefer a guided session? [Study with an AI assistant](#use-ai-to-study-this-lesson) using the prompts in this wiki.

![CS 329Z at a glance: foundations (1–2), building agents (3–8), data and optimization (9–12), evaluation and safety (13, 15, 17), and coding and proactive agents (18–19). Numbers refer to lecture guides.](resources/cs329z-course-map.svg)

[Browse all lecture guides in course order](INDEX.md#lectures) · [Find a suggested reading order by topic](LEARNING_ROADMAP.md)

<a id="start-here"></a>
<a id="bring-your-question-to-an-agent"></a>

## Start with one agent loop

Read the agent loop in Lecture 1, then try this question: **A tool returns new information. Who decides what happens next, and which steps could your code handle directly?**

**[Read the agent loop in Lecture 1](lectures/01-introduction-to-agentic-systems.md#the-agent-loop-and-its-components)**

### Use AI to study this lesson

Open this repo in an assistant that can read its files and paste the prompt below.

> Read the agent loop section in lectures/01-introduction-to-agentic-systems.md with me. Ask what I already know, walk me through one example, then ask who decides the next step after a tool returns. Let me answer before giving feedback, and cite the section you read.

Use the [AI study guide](LEARN_WITH_AGENT.md) for prompts that work with any lecture, topic, or field note.

<a id="what-a-study-conversation-can-look-like"></a>

<details>
<summary>See what a study conversation can look like</summary>

![An example study session starts with when an agent should stop, reads the course distinction between a cap and a completion check, compares a research-agent case, then asks what your own agent should report at the cap.](resources/wiki-ai-study-session.svg)

**You:** When should an agent stop?

**Assistant:** A round limit ends the attempt. A completion check tells you whether the task met its criteria. In the Gemini LangGraph research loop, code caps the number of iterations. The model judges whether the evidence is sufficient. The cap can end the search while evidence is still missing. [Lecture 6: STORM and conversation limits](lectures/06-agent-design-patterns-and-scaffolds.md#storm-several-patterns-in-one-system) · [Gemini LangGraph field note](field-notes/gemini-langgraph-research-agent.md#what-the-code-does)

**Now try it:** Your agent reaches its search limit and still lacks a source for one key claim. What should it report to the user?

</details>

<a id="from-the-field"></a>

## From the field: The video check passed. Why did playback show the wrong clip?

An AI-assisted editing workflow checked the intended cuts, but the saved editor project pointed to a different part of the recording. The contributor read back the saved timeline to verify the source ranges and watched the final video before accepting it.

**Try it on your own workflow:** What is the equivalent of the saved timeline in your system? Which check would tell you whether the user got the result they asked for?

[Read the field note](field-notes/agent-video-artifact-validation.md#the-transferable-distinction) · [Explore other ways to verify outcomes](PRACTICE_PATHS.md#successful-calls-and-wrong-outcomes)

## Choose what to learn next

- [How does an agent know when to stop?](PRACTICE_PATHS.md#stopping-and-completion)
- [Which steps should code control, and which should the model decide?](PRACTICE_PATHS.md#workflow-or-model-decision)
- [How do I verify that the agent actually finished?](PRACTICE_PATHS.md#successful-calls-and-wrong-outcomes)

Each [Practice Path](PRACTICE_PATHS.md) pairs a question with a course idea, real cases, and an exercise to apply to your own workflow.

<a id="inside-the-notebook"></a>

## How the wiki fits together

![A possible reading path: lectures explain the course, concepts explain reusable ideas, field notes examine implementation evidence, and you apply the questions to your own project.](resources/wiki-learning-map.svg)

Use the [full index](INDEX.md) to browse [concepts](INDEX.md#concepts) and [field notes](INDEX.md#field-notes), or the [glossary](GLOSSARY.md) to look up a term. To run an agent yourself, [your first agent loop](examples/first-agent/README.md) has a small local model call two tools, with no Python packages to install. The [scripted ReAct illustration](examples/react-trace/README.md) shows the same idea with fixed Python rules and no model.

These unofficial community notes are independent of Stanford. Lecture guides link to the course material, and practical extensions and contributor observations are labeled in the notes. The [official Stanford CS 329Z site](https://cs329z.stanford.edu/) has the slides and schedule, and Stanford Online collects the recordings in the [CS 329Z lecture playlist](https://www.youtube.com/playlist?list=PLPRcF5HR02_U).

## Contribute your experience

Share one concrete decision, failure, investigation, or open question grounded in a system you built or studied. Partial results and failed approaches are welcome. Explain the situation, what you observed, the course connection, and what remains uncertain. Anonymize sensitive details.

Start an issue to discuss an idea, or use the [field-note guide](field-notes/README.md) for a pull request. Contributors are credited in each note. Corrections, clearer examples, and improvements to the learning routes are also welcome.

See the guides for [lectures](lectures/README.md), [concepts](concepts/README.md), and [field notes](field-notes/README.md). Link new pages from [INDEX.md](INDEX.md).
