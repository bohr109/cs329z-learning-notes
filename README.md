# CS 329Z Learning Wiki

**Learn agent engineering through Stanford CS 329Z, then connect the ideas to 40+ community accounts of implementation, investigation, and failure.**

Follow the course, explore an engineering question, or ask an AI assistant to guide you through the material. Lecture guides explain the course; concept pages connect recurring ideas; field notes show what contributors built, inspected, and learned.

**[Follow the course](INDEX.md#lectures) · [Explore an engineering question](PRACTICE_PATHS.md) · [Study with an AI assistant](LEARN_WITH_AGENT.md)**

> Unofficial community notes for [Stanford CS 329Z: Engineering AI Agents](https://cs329z.stanford.edu/), independent of Stanford. Coverage is still growing alongside the course; the official site remains the source for slides and schedule updates.

**Not sure where to start?** Use the [Learning Roadmap](LEARNING_ROADMAP.md) for a topic's reading order and learning goals. **Already have an engineering question?** Use [Practice Paths](PRACTICE_PATHS.md) to compare relevant concepts and real-world cases, then apply them to your situation.

<a id="start-here"></a>
<a id="from-the-field"></a>

## Start with a question

Choose one problem and read one case first. Each path connects a concept to contrasting experiences, with a question to apply to your own situation.

| Your question | Start here | What you will examine |
| --- | --- | --- |
| **The rule is in a skill. Why did the agent not follow it?** | [Skill loading and enforcement](PRACTICE_PATHS.md#skill-loading-and-enforcement) | Whether instructions were selected, loaded, followed, or enforced by the host. |
| **The agent says it finished. What would prove it?** | [Successful calls and wrong outcomes](PRACTICE_PATHS.md#successful-calls-and-wrong-outcomes) | The gap between a successful call, the saved artifact, and the intended result. |
| **Memory was saved. Did the model actually receive it?** | [Context and memory](PRACTICE_PATHS.md#context-and-memory) | Storage, loading, inherited context, and evidence that a claim reached a later decision. |

Browse [all engineering questions](PRACTICE_PATHS.md) or the [full field-note catalog](INDEX.md#field-notes). Cases include firsthand experience, source-code studies, and small experiments; their evidence supports different conclusions.

## Learn a topic with the Learning Roadmap

The [Learning Roadmap](LEARNING_ROADMAP.md) answers "What should I read first?" These editorial sequences cross lecture boundaries; [Practice Paths](PRACTICE_PATHS.md) answers "How do these ideas help with my engineering problem?" The [course-order index](INDEX.md#lectures) remains available if you prefer to follow the lectures as taught.

| Route | Read it when... | By the end, you should be able to... |
| --- | --- | --- |
| [Understand how agents work](LEARNING_ROADMAP.md#understand-how-agents-work) | You want a foundation before choosing a framework. | Trace a model/tool loop and identify who decides the next step. |
| [Make an agent more reliable](LEARNING_ROADMAP.md#make-an-agent-more-reliable) | You have a workflow or want to assess one. | Specify outcome checks, recovery behavior, and execution boundaries. |
| [Manage what an agent knows](LEARNING_ROADMAP.md#manage-what-an-agent-knows) | Retrieval, context, or memory is causing confusion. | Trace information from its source into a model call and identify where evidence is missing. |

Use the [concept index](INDEX.md#concepts) for one idea or the [glossary](GLOSSARY.md) for an unfamiliar term. You can use a hypothetical system; no deployed agent is required.

<a id="what-a-study-conversation-can-look-like"></a>

## From a question to a design decision

**Practical extension: an illustrative learning exercise, not a deployed system or a recorded conversation.**

An agent queries internal data, drafts a report, and proposes emailing it. The email address is well-formed. Is that enough to send?

![Illustrative policy layer: the agent proposes a report and recipient; a programmatic check uses trusted policy, identity, data scope, and recipient permissions. Only ALLOW sends; DENY blocks; PAUSE waits for authorized resolution of missing evidence. Every send path must enforce the boundary.](resources/policy-before-send.svg)

1. **Understand the concept.** [Lecture 17's privacy discussion](lectures/17-safety-and-risks.md#privacy-leakage-access-does-not-establish-permission-to-share) and [control-flow and data-flow defenses](concepts/control-flow-and-data-flow-defenses.md) distinguish permission to read data from permission to disclose it to a particular recipient.
2. **Examine an experience.** In [least privilege for a coding agent](field-notes/least-privilege-for-a-coding-agent.md), incidents expose the different limits of instructions, command-pattern checks, and available credentials. It does not implement or evaluate an email-disclosure policy.
3. **Apply the distinction.** For this hypothetical system, place a programmatic policy check before sending: does the authenticated user have permission to share this data with this recipient? The check needs trusted policy and data-scope information; a valid address alone cannot answer that question. Other send paths must enforce the same boundary.
4. **Test your decision.** What happens when the address is valid but unauthorized, the report mixes data with different sharing restrictions, or policy information is unavailable? Specify when sending must pause and who can resolve the missing authorization. These are proposed tests, not results from the field note.

This is the learning pattern: explain a course idea, inspect what one case establishes, then justify a decision and the evidence it still needs. Continue with [Control and authority](PRACTICE_PATHS.md#control-and-authority).

<a id="bring-your-question-to-an-agent"></a>

## Learn with an assistant

Open the repository in an assistant that can read its files, or provide the relevant Markdown pages. A repository link alone works only when the assistant can actually fetch the contents. Start with:

> Help me explore [my question] using this wiki. Read AGENTS.md and INDEX.md, then only the relevant pages. Ask what I know, explain one idea at a time, and have me apply it. Cite what you read and distinguish course claims from contributor experience.

The [study-session guide](LEARN_WITH_AGENT.md) covers source access, guided lectures, learning from field notes, and turning a discussion into a contribution.

<a id="inside-the-notebook"></a>

## How the wiki fits together

![A possible reading path: lectures explain the course, concepts explain reusable ideas, field notes examine implementation evidence, and you apply the questions to your own project.](resources/wiki-learning-map.svg)

| Section | Purpose |
| --- | --- |
| [Lectures](INDEX.md#lectures) | Follow the course with slide references, diagrams, explanations, and learning checks. |
| [Concepts](INDEX.md#concepts) | Look up a reusable explanation and follow its links back to the course. |
| [Field notes](INDEX.md#field-notes) | Examine a contributor's system, decision, failure, or investigation and its evidence limits. |

Markdown is the source of truth. Material beyond the slides is labeled as a **Practical extension**; field notes retain their contributor credits and distinguish observations from interpretations and proposals.

For a runnable starting point, the [scripted ReAct illustration](examples/react-trace/README.md) shows how an observation changes the next action. It uses fixed Python rules and makes no language-model calls.

## Contribute your experience

Share one concrete decision, failure, investigation, or open question grounded in a system you built or studied. Partial results and failed approaches are welcome. Explain the situation, what you observed, the course connection, and what remains uncertain; anonymize sensitive details.

Start an issue to discuss an idea, or use the [field-note guide](field-notes/README.md) for a pull request. Contributors are credited in each note. Corrections, clearer examples, and improvements to the learning routes are also welcome.

See the guides for [lectures](lectures/README.md), [concepts](concepts/README.md), and [field notes](field-notes/README.md). Link new pages from [INDEX.md](INDEX.md).
