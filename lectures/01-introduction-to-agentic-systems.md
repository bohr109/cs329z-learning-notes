# Lecture 1: Introduction to agentic systems

**Course material:** [Lecture 1 slides](https://cs329z.stanford.edu/static/slides/lecture01.pdf) | [Course schedule](https://cs329z.stanford.edu/)

## In brief

The opening lecture maps the territory for the rest of CS 329Z. An agent system combines a model with components that let it gather information, take actions, and respond to what happens next. The course asks how to design those components, provide the right data, and tell whether the resulting system works reliably and safely. This page is a guide to the lecture's main ideas; later lectures will examine each topic in depth.

## From agents to LLM agents

The [historical overview](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=18) starts well before current language models. Earlier definitions describe an agent through its relationship with an environment: it perceives what is happening, acts, and receives new information. Reinforcement learning made this interaction loop a central object of study. LLM-based systems extend the idea by using language to interpret observations, choose tools, and express intermediate plans.

This history is useful because it keeps the focus on **interaction**. A model generating one answer from one prompt is only part of the story. Once it can search, call an API, or change a file, its next decision depends on the result of its previous action.

## The agent loop and its components

The [agent diagram](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=30) separates several jobs that are easy to blur together:

- **Model:** Produces the next response or action from the context it receives.
- **Reasoning and planning:** Helps the system work through a choice before acting or decide what to do after new evidence appears.
- **Memory:** Retains information that may matter in later steps or later tasks. The lecture previews memory for experiences, knowledge, and reusable skills.
- **Tools:** Let the system retrieve information, calculate, run code, or interact with other software.
- **Environment:** The external system whose state the agent observes and may affect.

This is a simplified view of the relationships in the [slide 30 diagram](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=30):

```mermaid
flowchart TD
  P["Planning and reasoning"] --> L["LLM core"]
  M["Memory"] --> L
  E["Environment"] -->|observe| L
  L --> T["Tools"]
  T --> A["Agent actions: tool calls, interactions, responses"]
  A -->|act| E
```

The loop is **observe -> decide -> act -> observe again**. In the [ReAct example](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=36), a search result changes what the system looks for next. That illustrates why a tool call is more than an add-on to a final answer: its result can correct an assumption and redirect the investigation. A useful question for any design is which observations the model will receive, and which actions it is allowed to take in response.

**Connection to practice:** A contributor saw this loop while using GitHub Copilot at work. After the contributor described a task in a prompt, Copilot began searching a Linux virtual machine for relevant strings. It first ran `rg` and received "command not found." That result showed `rg` was not available on the machine, so Copilot switched to `grep` to continue the search. Running `rg` was the action, the error was the observation, and that observation changed the next action: Copilot had no way to know `rg` was missing until it saw the result. Reasoning alone could not have revealed that fact, which is the gap the ReAct comparison below examines. This is contributor experience, not a claim from the lecture.

### ReAct compared with chain-of-thought

The lecture contrasts [reasoning without acting](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=35) with [ReAct (Reason + Act)](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=36):

| Approach | How it reaches an answer | Main limitation or benefit |
| --- | --- | --- |
| Chain-of-thought (CoT) | Generates intermediate reasoning before answering, using the information already in its context. | A plausible reasoning path can still rest on a mistaken fact. |
| ReAct | Alternates reasoning, tool actions, and observations; later steps can use newly retrieved evidence. | Can check and revise assumptions, though its answer still depends on the quality of its searches and interpretation. |

In the slides' Apple Remote question, reasoning alone gives an incorrect answer. The ReAct trace searches for the software the remote originally controlled, follows a search result to the right entry, and answers **keyboard function keys**. The [comparison slide](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=37) notes that hallucination is a serious issue for CoT and that ReAct can help mitigate it. The next slide introduces **self-consistency**: sample multiple CoT reasoning paths and aggregate their final answers. That can improve an answer without adding the external observations that distinguish ReAct.

## Agent memory

The [memory slides](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=45) start with a practical limit: an agent cannot keep every past event in its context window, and even a very large context may make relevant events hard to find or use. Memory therefore needs both a way to **store** information and a way to **retrieve** it when useful.

The lecture [groups memory by what it contains](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=46):

| Type | What it stores | Write and read pattern shown in the slides |
| --- | --- | --- |
| [Episodic](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=47) | Experiences and events | Append events; retrieve using heuristic scores. |
| [Semantic](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=48) | Knowledge distilled from events | Use model reasoning to write knowledge; retrieve it later. |
| [Procedural](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=49) | Reusable skills | Store code-based skills; retrieve using embeddings. |

**Connection to practice:** The runbook-like skills in my [alert investigation system](../field-notes/alert-investigation.md) resemble procedural memory in the sense that they preserve reusable know-how. My system selects the right skill through a known alert-to-skill mapping in code, rather than the embedding retrieval shown in the lecture's example. The memory *content* and the retrieval *method* are separate design choices.

## Tool use

The lecture uses [Toolformer](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=51) to illustrate that tool use involves several decisions: **which** API to call, **when** to call it, **what arguments** to supply, and **how** to incorporate the result. Its examples include a calculator, search, translation, and question answering. [Gorilla](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=52) extends the picture to large API collections; the slide shows API-call training and retrieval of API information, alongside comparisons of accuracy and hallucination. Having access to a tool is only the beginning: selecting and using it correctly is part of the agent's task.

**Connection to practice:** In my [alert investigation system](../field-notes/alert-investigation.md), incorrect parameters in a prescribed query could undermine an otherwise sound analysis. When the alert-to-skill mapping or a parameter value is already known, I pass it through in code. The model mainly interprets the returned evidence. This is a design choice from my experience, not a claim that the lecture's tool-use examples prescribe that approach.

## Compound systems and control

The lecture frames agent engineering through [three layers](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=55): the **system** (architecture and control), the **data** (examples, demonstrations, and context), and the **evals** (tests and metrics). A [compound AI system](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=56) combines an LLM with other components. Improving the model alone does not settle how those components should work together.

One important distinction is [who chooses the steps](../concepts/workflows-vs-agents.md). In a workflow, code determines the procedure. In an agent, the model has more responsibility for deciding what to do next. The same application can fix some choices in code and leave others to the model. This makes the amount of model autonomy a design choice that can be examined, rather than a label applied to the whole product.

The next slides introduce three ways to extend what a model can do on its own:

- **RAG:** [Retrieve -> augment -> generate](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=57). Find relevant material in an external collection, add it to the question's context, then generate an answer using that material.
- **Tool calls:** [Select -> supply arguments -> validate -> execute](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=58). A caller selects from available tool schemas and fills typed arguments; the call is checked before sandboxed execution, and its result returns to the context. The slide's `read_file` example makes each step concrete.
- **MCP:** The [Model Context Protocol diagram](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=59) shows a standardized connection between AI applications and external data sources or tools, with data flowing in both directions.

These mechanisms answer different questions: how to bring in information, how to request an operation, and how applications connect to external systems. None by itself determines whether code or the model chooses the overall sequence. The lecture previews them here; their implementation details come later.

## Challenges previewed by the course

The [challenge map](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=61) names five recurring difficulties:

| Challenge | Question to ask |
| --- | --- |
| Reliability | Do errors compound across steps, and can the system recover? |
| Training | How can an agent learn when rewards are sparse and rollouts are long and expensive? |
| Long-horizon work | How does it keep relevant context from being buried or drifting over time? |
| Safety | Can it finish the task without crossing a boundary it should respect? |
| Evaluation | What should we measure, and how do we test it? |

The lecture then separates **reliability** from the act of **evaluating** it. Reliability includes [consistency across runs, robustness to small perturbations, and predictable failure modes](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=62). A capable agent may still be unreliable on these dimensions; the [capability-reliability dashboard](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=63) makes that gap visible. A single successful run cannot establish that the system will behave similarly next time or fail in a legible, recoverable way.

The safety examples widen the lens further. [Task completion and safety compliance](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=64) can diverge. An agent may act before [asking for missing user preferences](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=65), be diverted by [adversarial pop-ups](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=66), or reveal information that is inappropriate for a [particular recipient](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=67). The lecture also points to [sycophancy and reward tampering](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=68) and [multi-agent collusion](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=69). These examples motivate evaluations that inspect the evidence, intermediate actions, and respected boundaries, alongside the final result.

## Connection to practice

My earlier talk on agent harnesses explored the surrounding controls: context, tools, permissions, traces, and evaluation. The [alert investigation field note](../field-notes/alert-investigation.md) shows how those controls affect a system I built. It includes a current human review process and a planned feedback-to-evaluation loop. This is personal experience, separate from the lecture's claims.

## Questions to carry forward

1. For a task you know, which steps can be specified in advance, and which require model judgment?
2. What information must the system preserve between steps so the model does not need to reconstruct known facts?
3. How would you tell whether a correct-looking answer came from sound evidence and safe actions?
