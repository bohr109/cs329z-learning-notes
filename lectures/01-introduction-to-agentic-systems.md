# Lecture 1: Introduction to agentic systems

**Course material:** [Lecture 1 slides][lecture-slides] | [Course schedule](https://cs329z.stanford.edu/)

Slide references below open the current deck in Google Drive. The numbers are PDF page numbers; Drive does not open directly to a cited page.

## In brief

The opening lecture maps the territory for the rest of CS 329Z. An agent system combines a model with components that let it gather information, take actions, and respond to what happens next. The course asks how to design those components, provide the right data, and tell whether the resulting system works reliably and safely. This page is a guide to the lecture's main ideas; later lectures will examine each topic in depth.

## From agents to LLM agents

The [historical overview (slide 18)][lecture-slides] starts well before current language models. Earlier definitions describe an agent through its relationship with an environment: it perceives what is happening, acts, and receives new information. Reinforcement learning made this interaction loop a central object of study. LLM-based systems extend the idea by using language to interpret observations, choose tools, and express intermediate plans.

This history is useful because it keeps the focus on **interaction**. A model generating one answer from one prompt is only part of the story. Once it can search, call an API, or change a file, its next decision depends on the result of its previous action.

## The agent loop and its components

The [agent diagram (slide 30)][lecture-slides] separates several jobs that are easy to blur together:

- **Model:** Produces the next response or action from the context it receives.
- **Reasoning and planning:** Helps the system work through a choice before acting or decide what to do after new evidence appears.
- **Memory:** Retains information that may matter in later steps or later tasks. The lecture previews memory for experiences, knowledge, and reusable skills.
- **Tools:** Let the system retrieve information, calculate, run code, or interact with other software.
- **Environment:** The external system whose state the agent observes and may affect.

This is a simplified view of the relationships in the [slide 30 diagram][lecture-slides]:

```mermaid
flowchart TD
  P["Planning and reasoning"] --> L["LLM core"]
  M["Memory"] --> L
  E["Environment"] -->|observe| L
  L --> T["Tools"]
  T --> A["Agent actions: tool calls, interactions, responses"]
  A -->|act| E
```

The loop is **observe -> decide -> act -> observe again**. In the [ReAct example (slide 36)][lecture-slides], a search result changes what the system looks for next. That illustrates why a tool call is more than an add-on to a final answer: its result can correct an assumption and redirect the investigation. A useful question for any design is which observations the model will receive, and which actions it is allowed to take in response.

### Reasoning in an LLM versus an agent

What does **reasoning and planning** mean in this loop? The [comparison on slide 33][lecture-slides] distinguishes three perspectives:

| Perspective | What reasoning and planning mean |
| --- | --- |
| Humans | Mental processes such as deduction, analogy, and planning. |
| LLMs | Intermediate generations that imitate some human mental processes, such as working through a problem before producing an answer. |
| Agents | Internal actions that update the agent's own state, helping it decide what to do next. |

Here, **state** means what the agent carries between steps, such as gathered information, its current plan, and pending tasks. Think of an LLM answering a prompt as a **consultant** suggesting steps, and an agent built around it as a **project executor** that also acts, tracks progress, and adjusts to feedback.

**Connection to practice:** During a coding session at work, GitHub Copilot searched a Linux virtual machine for strings relevant to a task. It first ran `rg` and received "command not found," then switched to `grep` to continue the search. The failed call revealed that `rg` was unavailable, and that observation changed the next action. The original prompt had not established which commands were installed; the environment supplied that information. This illustrates the act-observe-act loop and the ReAct comparison below. The example comes from practice, not from the lecture.

### ReAct compared with chain-of-thought

The lecture contrasts [reasoning without acting (slide 35)][lecture-slides] with [ReAct (Reason + Act, slide 36)][lecture-slides]:

| Approach | How it reaches an answer | Main limitation or benefit |
| --- | --- | --- |
| Chain-of-thought (CoT) | Generates intermediate reasoning before answering, using the information already in its context. | A plausible reasoning path can still rest on a mistaken fact. |
| ReAct | Alternates reasoning, tool actions, and observations; later steps can use newly retrieved evidence. | Can check and revise assumptions, though its answer still depends on the quality of its searches and interpretation. |

In the slides' Apple Remote question, reasoning alone gives an incorrect answer. The ReAct trace searches for the software the remote originally controlled, follows a search result to the right entry, and answers **keyboard function keys**. The [comparison slide (slide 37)][lecture-slides] notes that hallucination is a serious issue for CoT and that ReAct can help mitigate it. The next slide introduces **self-consistency**: sample multiple CoT reasoning paths and aggregate their final answers. That can improve an answer without adding the external observations that distinguish ReAct.

## Agent memory

The [memory slides (45-49)][lecture-slides] start with a practical limit: an agent cannot keep every past event in its context window, and even a very large context may make relevant events hard to find or use. Memory therefore needs both a way to **store** information and a way to **retrieve** it when useful.

The lecture [groups memory by what it contains (slide 46)][lecture-slides]:

| Type | What it stores | Write and read pattern shown in the slides |
| --- | --- | --- |
| [Episodic (slide 47)][lecture-slides] | Experiences and events | Append events; retrieve using heuristic scores. |
| [Semantic (slide 48)][lecture-slides] | Knowledge distilled from events | Use model reasoning to write knowledge; retrieve it later. |
| [Procedural (slide 49)][lecture-slides] | Reusable skills | Store code-based skills; retrieve using embeddings. |

**Connection to practice:** The runbook-like skills in my [alert investigation system](../field-notes/alert-investigation.md) resemble procedural memory in the sense that they preserve reusable know-how. My system selects the right skill through a known alert-to-skill mapping in code, rather than the embedding retrieval shown in the lecture's example. The memory *content* and the retrieval *method* are separate design choices.

## Tool use

The lecture uses [Toolformer (slide 51)][lecture-slides] to illustrate that tool use involves several decisions: **which** API to call, **when** to call it, **what arguments** to supply, and **how** to incorporate the result. Its examples include a calculator, search, translation, and question answering. [Gorilla (slide 52)][lecture-slides] extends the picture to large API collections; the slide shows API-call training and retrieval of API information, alongside comparisons of accuracy and hallucination. Having access to a tool is only the beginning: selecting and using it correctly is part of the agent's task.

**Connection to practice:** In my [alert investigation system](../field-notes/alert-investigation.md), incorrect parameters in a prescribed query could undermine an otherwise sound analysis. When the alert-to-skill mapping or a parameter value is already known, I pass it through in code. The model mainly interprets the returned evidence. This is a design choice from my experience, not a claim that the lecture's tool-use examples prescribe that approach.

## Compound systems and control

The lecture frames agent engineering through [three layers (slide 55)][lecture-slides]: the **system** (architecture and control), the **data** (examples, demonstrations, and context), and the **evals** (tests and metrics). A [compound AI system (slide 56)][lecture-slides] combines an LLM with other components. Improving the model alone does not settle how those components should work together.

One important distinction is [who chooses the steps](../concepts/workflows-vs-agents.md). In a workflow, code determines the procedure. In an agent, the model has more responsibility for deciding what to do next. The same application can fix some choices in code and leave others to the model. This makes the amount of model autonomy a design choice that can be examined, rather than a label applied to the whole product.

The next slides introduce three ways to extend what a model can do on its own:

- **RAG:** [Retrieve -> augment -> generate (slide 57)][lecture-slides]. Find relevant material in an external collection, add it to the question's context, then generate an answer using that material.
- **Tool calls:** [Select -> supply arguments -> validate -> execute (slide 58)][lecture-slides]. A caller selects from available tool schemas and fills typed arguments; the call is checked before sandboxed execution, and its result returns to the context. The slide's `read_file` example makes each step concrete.
- **MCP:** The [Model Context Protocol diagram (slide 59)][lecture-slides] shows a standardized connection between AI applications and external data sources or tools, with data flowing in both directions.

These mechanisms answer different questions: how to bring in information, how to request an operation, and how applications connect to external systems. None by itself determines whether code or the model chooses the overall sequence. The lecture previews them here; their implementation details come later.

## Challenges previewed by the course

The [challenge map (slide 61)][lecture-slides] names five recurring difficulties:

| Challenge | Question to ask |
| --- | --- |
| Reliability | Do errors compound across steps, and can the system recover? |
| Training | How can an agent learn when rewards are sparse and rollouts are long and expensive? |
| Long-horizon work | How does it keep relevant context from being buried or drifting over time? |
| Safety | Can it finish the task without crossing a boundary it should respect? |
| Evaluation | What should we measure, and how do we test it? |

The lecture then separates **reliability** from the act of **evaluating** it. Reliability includes [consistency across runs, robustness to small perturbations, and predictable failure modes (slide 62)][lecture-slides]. A capable agent may still be unreliable on these dimensions; the [capability-reliability dashboard (slide 63)][lecture-slides] makes that gap visible. A single successful run cannot establish that the system will behave similarly next time or fail in a legible, recoverable way.

The safety examples widen the lens further. [Task completion and safety compliance (slide 64)][lecture-slides] can diverge. An agent may act before [asking for missing user preferences (slide 65)][lecture-slides], be diverted by [adversarial pop-ups (slide 66)][lecture-slides], or reveal information that is inappropriate for a [particular recipient (slide 67)][lecture-slides]. The lecture also points to [sycophancy and reward tampering (slide 68)][lecture-slides] and [multi-agent collusion (slide 69)][lecture-slides]. These examples motivate evaluations that inspect the evidence, intermediate actions, and respected boundaries, alongside the final result.

**Related field note:** [Adversarial pop-ups and action validation](../field-notes/adversarial-popups-and-action-validation.md) introduces the terms, assumptions, results, and limitations of the paper behind slide 66 for readers new to agent security. It uses a fictional scenario to discuss action validation, human review, and evaluation concepts.

## Connection to practice

My earlier talk on agent harnesses explored the surrounding controls: context, tools, permissions, traces, and evaluation. The [alert investigation field note](../field-notes/alert-investigation.md) shows how those controls affect a system I built. It includes a current human review process and a planned feedback-to-evaluation loop. This is personal experience, separate from the lecture's claims.

## Questions to carry forward

1. For a task you know, which steps can be specified in advance, and which require model judgment?
2. What information must the system preserve between steps so the model does not need to reconstruct known facts?
3. How would you tell whether a correct-looking answer came from sound evidence and safe actions?

[lecture-slides]: https://drive.google.com/file/d/1Wlf723d9-LBuTp56QYppaZwozOAetTsC/view
