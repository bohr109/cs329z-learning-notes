# Lecture 1: Introduction to agentic systems

**Course material:** [Lecture 1 slides][lecture-slides] | [Lecture video](https://youtu.be/DGI4vucR71w) | [Course schedule](https://cs329z.stanford.edu/)

**Reading time:** about 20 minutes. **Helpful first:** nothing. Start here.

## In brief

The opening lecture maps the territory for the rest of CS 329Z. An agent system combines a model with components that let it gather information, take actions, and respond to what happens next. The course asks how to design those components, provide the right data, and tell whether the resulting system works reliably and safely. This page is a guide to the lecture's main ideas; later lectures will examine each topic in depth.

<details>
<summary>How this page cites sources</summary>

Slide references use PDF page numbers and link to the cited page.

Some points come from what the lecturer said rather than from the slides. These cite the [lecture video](https://youtu.be/DGI4vucR71w) with a timestamp link, such as "lecture video, 52:00". The timestamps come from the video's automatic captions, which are grouped in 30-second lines, so a cited point begins within 30 seconds after the linked time. Because the captions are machine-generated and contain recognition errors, spoken content is paraphrased, and only short, unambiguous phrases are quoted.

</details>

## From agents to LLM agents

The [historical overview (slides 19-27)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=19) starts well before current language models. Earlier definitions describe an agent through its relationship with an environment: it perceives what is happening, acts, and receives new information. Reinforcement learning made this interaction loop a central object of study. In [Sutton and Barto's agent-environment loop (slide 22)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=22), the agent takes an action and the environment returns the next state and a reward. The slide's examples include DQN on Atari and AlphaGo. LLM-based systems extend the idea by using language to interpret observations, choose tools, and express intermediate plans.

The [LLM era (slide 23)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=23) pairs the Transformer architecture with GPT-3's few-shot in-context learning, in which the model sees a task description and a few examples of the task, here translating English into French. The slide adds: "No gradient updates are performed." [Lecture 9](09-optimization.md#few-shot-examples-which-ones-and-in-what-order) shows the same few-shot example, and [few-shot demonstrations and bootstrapping](../concepts/few-shot-demonstrations-and-bootstrapping.md) covers how such examples are chosen and generated.

[What LLMs made possible (slide 24)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=24) is reasoning and tool use, shown through chain-of-thought prompting, WebGPT's web browsing, and MRKL, which connects a language model to expert modules such as a calculator and a weather API. A [timeline (slide 25)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=25) then marks the emergence of "agents": ReAct (October 2022), ChatGPT (November 30, 2022), GPT-4 (March 14, 2023), BabyAGI (March 28, 2023), and AutoGPT (March 30, 2023).

Two slides of charts close the history. [Model capability (slide 26)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=26) shows accuracy on key benchmarks rising from GPT-3 to GPT-4 to GPT-5, with a different set of benchmarks after GPT-4. [Agentic capability (slide 27)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=27) shows SWE-bench Verified accuracy rising over time and plots accuracy against API cost on OSWorld 2.0 and Terminal-Bench 4.0. Several of these benchmarks reappear in Lecture 13's [benchmark lifecycle](13-evaluation-fundamentals-and-benchmark-design.md#benchmark-lifecycle-propose-adapt-saturate-replace), which describes how evaluation changes as capabilities improve. [Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md#treat-resources-as-part-of-the-result) explains why a score should be read alongside its cost.

This history is useful because it keeps the focus on **interaction**. A model generating one answer from one prompt is only part of the story. Once it can search, call an API, or change a file, its next decision depends on the result of its previous action.

**Lecture companion:** [History of agents](01a-history-of-agents.md) expands the pre-1990 and 1990s slides (slides 20-21): the Contract Net Protocol, the Society of Mind, Maes, Wooldridge and Jennings, and Russell and Norvig.

**Learning check:** Of slide 24's examples (chain-of-thought prompting, WebGPT's web browsing, and MRKL's expert modules), which let the model's next step depend on a result returned from outside the model, as in slide 22's loop? If slide 23's examples help the model translate "cheese," would a later prompt that leaves them out still benefit?

## The agent loop and its components

[Anatomy of an agent (slide 29)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=29) shows a ReAct trace in which an agent finds a pepper shaker and puts it in a drawer. The slide maps the model to the LLM core, `Think[...]` to planning and reasoning, the "traces so far" to memory, `Act:` to tools, and `Obs:` to the environment. All five reappear below, joined by agent actions.

The [agent diagram (slide 30)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=30) separates several jobs that are easy to blur together:

- **LLM core (the model):** Produces the next response or action from the context it receives.
- **Reasoning and planning:** Helps the system work through a choice before acting or decide what to do after new evidence appears.
- **Memory:** Retains information that may matter in later steps or later tasks. The lecture previews memory for experiences, knowledge, and reusable skills.
- **Tools:** Let the system retrieve information, calculate, run code, or interact with other software.
- **Agent actions:** Tool calls, interactions, and responses to users.
- **Environment:** The external system whose state the agent observes and may affect.

This is a simplified view of the relationships in the [slide 30 diagram](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=30):

![The agent loop, simplified from slide 30: planning and reasoning and memory feed the LLM core, which uses tools to take agent actions on the environment; the agent then observes the environment's new state.](../resources/agent-loop.svg)

The lecturer stresses that this breakdown is not the only one: different researchers use different labels for the same parts ([lecture video, 26:30](https://youtu.be/DGI4vucR71w?t=1590)). [Similar definitions of agents (slide 31)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=31) sets two diagrams side by side. The left one comes from [Lilian Weng's "LLM Powered Autonomous Agents"](https://lilianweng.github.io/posts/2023-06-23-agent/), which the lecturer describes as a 2023 blog post by an OpenAI researcher built around tools, memory, planning, and action ([lecture video, 27:00](https://youtu.be/DGI4vucR71w?t=1620)). The right one is labelled "Cognitive Language Agents (Sumers and Yao, 2024)" and has similar pieces: memory, retrieval to read from it, learning to write to it, and reasoning. Despite the different vocabularies, the lecturer concludes, both point to the same architecture: an LLM that reasons, remembers, uses tools, and acts in a loop within its environment ([lecture video, 27:30](https://youtu.be/DGI4vucR71w?t=1650)). [Lecture 7](07-agent-memory-architectures.md#a-map-of-the-agents-memories) introduces CoALA (Cognitive Architectures for Language Agents, Sumers et al., 2024), which appears to be the framework behind the right-hand diagram, and uses it to locate different memory roles in an agent.

The loop is **observe -> decide -> act -> observe again**. In the [ReAct example (slide 36)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=36), a search result changes what the system looks for next. That illustrates why a tool call is more than an add-on to a final answer: its result can correct an assumption and redirect the investigation. A useful question for any design is which observations the model will receive, and which actions it is allowed to take in response.

What does **reasoning and planning** mean in this loop? The [comparison on slide 33](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=33) distinguishes three perspectives:

| Perspective | What reasoning and planning mean |
| --- | --- |
| Humans | Mental processes such as deduction, analogy, and planning. |
| LLMs | Intermediate generations that imitate some human mental processes, such as working through a problem before producing an answer. |
| Agents | Internal actions that update the agent's own state, helping it decide what to do next. |

Here, **state** means what the agent carries between steps, such as gathered information, its current plan, and pending tasks. Think of an LLM answering a prompt as a **consultant** suggesting steps, and an agent built around it as a **project executor** that also acts, tracks progress, and adjusts to feedback.

**Connection to practice:** During a coding session at work, GitHub Copilot searched a Linux virtual machine for strings relevant to a task. It first ran `rg` and received "command not found," then switched to `grep` to continue the search. The failed call revealed that `rg` was unavailable, and that observation changed the next action. The original prompt had not established which commands were installed; the environment supplied that information. This illustrates the act-observe-act loop and the ReAct comparison below. The example comes from practice, not from the lecture.

**Learning check:** Suppose an agent looking for a pepper shaker goes to cabinet 1, sees a vase, and later goes back to cabinet 1. If that observation had dropped out of the trace by then, which component from slide 29's mapping failed? If the observation was still in the trace and the agent went back anyway, which components would you examine instead?

### ReAct compared with chain-of-thought

The lecture contrasts [reasoning without acting (slide 35)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=35) with [ReAct (Reason + Act, slide 36)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=36):

| Approach | How it reaches an answer | Main limitation or benefit |
| --- | --- | --- |
| Chain-of-thought (CoT) | Generates intermediate reasoning before answering, using the information already in its context. | A plausible reasoning path can still rest on a mistaken fact. |
| ReAct | Alternates reasoning, tool actions, and observations; later steps can use newly retrieved evidence. | Can check and revise assumptions, though its answer still depends on the quality of its searches and interpretation. |

![Chain-of-thought answers "What's the weather in Kuala Lumpur right now?" from general knowledge with an unverified guess, while ReAct calls a weather tool, observes the latest report, and answers from it.](../resources/concepts-visualization/cot-vs-reAct.gif)

*Illustration, not from the slides: a question about current conditions, which only a tool call can answer.*

In the slides' Apple Remote question, reasoning alone gives an incorrect answer. The ReAct trace searches for the software the remote originally controlled, follows a search result to the right entry, and answers **keyboard function keys**. The [comparison slide (slide 37)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=37) notes that hallucination is a serious issue for CoT and that ReAct can help mitigate it. The next slide introduces **self-consistency**: sample multiple CoT reasoning paths and aggregate their final answers. That can improve an answer without adding the external observations that distinguish ReAct.

The tables on slide 37 also show a trade-off. ReAct scores higher than CoT on Fever (60.9 versus 56.3 accuracy) but slightly lower on HotpotQA (27.4 versus 29.4 exact match). In the slide's error analysis, hallucination accounts for 56% of CoT's failures and 0% of ReAct's, while reasoning errors account for 47% of ReAct's failures and 16% of CoT's. Another 23% of ReAct's failures come from searches that returned nothing useful. Among the prompting methods in the table, the best score on each dataset comes from combining ReAct with CoT self-consistency.

**Practical extension:** These percentages are shares of failed examples, not overall error rates. The ReAct authors labeled 50 correct and 50 incorrect HotpotQA trajectories per method by hand ([Yao et al., PDF page 6](https://arxiv.org/pdf/2210.03629#page=6)).

[When to decide the next action](../concepts/when-to-decide-the-next-action.md) compares ReAct's schedule (a new decision after every observation) with planning several actions before executing them, as Lecture 6's ReWOO and LLMCompiler do.

#### Scripted illustration, no LLM call

The trace below uses the same sequence as the Apple Remote example, with a question written for these notes. The passages and the choices are fixed rules in [examples/react-trace](../examples/react-trace/README.md). No language model is called. The slide's own answer remains **keyboard function keys**.

The question is: what does the green button on the Northwind desk remote do? The initial belief is `volume`.

| | Chain-of-thought | ReAct |
| --- | --- | --- |
| What it uses | The belief already in hand. Two passages are listed and not opened. | Each search result can choose the next query. |
| Trace | No search. | Search 1 sees "The Northwind desk remote was originally made for the Northwind keyboard." Search 2 queries `Northwind keyboard` and sees "On the Northwind keyboard, the green button sends F14." |
| Answer | `volume` | `F14` |

`keyboard` is not in the question. It enters the second query from the first observation. That is the slide 36 step, written with these passages.

![No search answers volume. The first search says the remote was made for a keyboard. The second search answers F14. Scripted illustration, no LLM call.](../examples/react-trace/images/two-hop.png)

[Slide 37](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=37) presents the ReAct and chain-of-thought results and an error analysis, including hallucination. The brightness comparison is an extension of this scripted example, not a claim from that slide: the sentence "The Northwind desk remote adjusts brightness" is answered `brightness` by one rule and `insufficient evidence` by a stricter rule that waits until the green button is named. The [illustration page](../examples/react-trace/README.md) records all seven runs, including that pair.

**Lecture companion:** [Reflection and multi-agent coordination](01b-reflection-and-multi-agent-coordination.md) covers slides 39-43: Reflexion, which learns across attempts from written reflections; multi-agent debate; and an orchestrator that delegates steps to specialized agents. It adds details from the original papers.

**Learning check:** In the slide 36 trace, which search queries could the agent have written before running its first search? Separately, five sampled chain-of-thought paths all give slide 35's answer, "iPhone, iPad, iPod Touch." Does their agreement show that the answer is correct, and what would ReAct supply that more samples cannot?

## Agent memory

The [memory slides (45-49)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=45) start with a practical limit: an agent cannot keep every past event in its context window, and even a very large context may make relevant events hard to find or use. Memory therefore needs both a way to **store** information and a way to **retrieve** it when useful.

The lecture [groups memory by what it contains (slide 46)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=46):

| Type | What it stores | What the slide's example shows |
| --- | --- | --- |
| [Episodic (slide 47)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=47) | Experiences and events | A generative agent's memory stream of timestamped events; memories are retrieved by a score that combines recency, importance, and relevance. |
| [Semantic (slide 48)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=48) | Knowledge distilled from events | Reflections written from observations, which build up into higher-level conclusions. |
| [Procedural (slide 49)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=49) | Reusable skills | Voyager's library of code skills: a verified program is added as a new skill, and relevant skills are retrieved for a new task. |

[Agent memory types and representations](../concepts/agent-memory-types-and-representations.md) adds a fourth type from Lecture 7, working memory, and separates what a memory holds from how it is stored and how it reaches the model.

Answering a student question on memory design, the lecturer compares how much each type asks of the designer ([lecture video, 51:30](https://youtu.be/DGI4vucR71w?t=3090)). Episodic memory is the heuristic end: instead of deciding what to memorize, the agent remembers everything. Semantic memory may need a separate module that keeps important information instead of everything, and the designer can give demonstrations of what counts as important and in what format it should be stored.

She then gives an example that is not on the slides ([lecture video, 52:00](https://youtu.be/DGI4vucR71w?t=3120)). Earlier that year, people had used OpenClaw to manage their email, and for one user it began deleting messages. It kept going after the user asked it to stop, although the user had asked at the start to be consulted before such actions. Her diagnosis is a failure in the context and memory compression stage ([lecture video, 52:30](https://youtu.be/DGI4vucR71w?t=3150)): to store memory efficiently, the model kept what it judged important, and "confirm before you do action" was not judged important ([lecture video, 53:00](https://youtu.be/DGI4vucR71w?t=3180)). Her conclusion is that a critical design question is how to make sure memory is faithful.

**Practical extension:** The lecturer did not name a source. The contributor believes this is the incident [reported by Business Insider (February 2026)](https://www.businessinsider.com/meta-ai-alignment-director-openclaw-email-deletion-2026-2); no detail in this note is taken from that report. The same risk appears wherever an agent compresses its history: the [Compaction](../GLOSSARY.md#compaction) glossary entry notes that compaction depends on the summary keeping the facts and constraints needed for later decisions, Lecture 2 warns that [dropping a critical requirement can change the agent's behavior](02-llms-for-builders.md#context-engineering-choosing-what-the-model-sees), and Lecture 6 compares [compaction with other context-management patterns](06-agent-design-patterns-and-scaffolds.md#five-compatible-patterns).

**Learning check:** A coding agent appends a timestamped entry after each test run, concludes from several failures that "the tests need a running database," and saves a script that starts the database before testing. Which memory type is each item? If the agent picks that script with a fixed rule in code instead of a retrieval step, which design choice has changed, and which has not?

## Tool use

The lecture uses [Toolformer (slide 51)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=51) to illustrate that tool use involves several decisions: **which** API to call, **when** to call it, **what arguments** to supply, and **how** to incorporate the result. Its examples include a calculator, search, translation, and question answering. [Gorilla (slide 52)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=52) extends the picture to large API collections; the slide shows API-call training and retrieval of API information, alongside comparisons of accuracy and hallucination. Having access to a tool is only the beginning: selecting and using it correctly is part of the agent's task.

[Learning and selecting tools](../concepts/learning-and-selecting-tools.md) follows Toolformer and Gorilla into Lecture 4: how a model learns when to call a tool, and how retrieval helps it choose from a large catalog.

**Learning check:** An agent must report what percentage of 1,400 participants passed when 400 did. One run guesses without calling a tool, one sends the question to a search engine, one calls the calculator with `1400 / 400`, and one calls it with `400 / 1400`, gets `0.29`, and writes 0.29%. Which of Toolformer's four decisions failed in each run? Which failure becomes more likely when the agent must choose from a large API collection, as in Gorilla?

## Compound systems and control

The lecture frames agent engineering through [three layers (slide 55)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=55): the **system** (architecture and control), the **data** (examples, demonstrations, and context), and the **evals** (tests and metrics). A [compound AI system (slide 56)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=56) combines an LLM with other components. Improving the model alone does not settle how those components should work together.

In the lecture, the system layer is the architecture: which components the agent has and how they connect, which covers everything up to this point. The data layer is what the agent learns from or is prompted with: training examples (the lecturer points ahead to [SWE-smith](11-what-data-do-agents-need.md#swe-smith-create-bugs-that-existing-tests-can-detect)), task demonstrations, or the context given to the agent ([lecture video, 54:30](https://youtu.be/DGI4vucR71w?t=3270)). The evals layer is how to tell whether the agent works, and it includes the metric itself; the lecturer warns that choosing the wrong metric can make a weak agent look good, so the metric deserves care ([lecture video, 55:00](https://youtu.be/DGI4vucR71w?t=3300)). The course follows the same three layers, and when an agent is not working as expected, she suggests a good first question for debugging: is the problem in the system, the data, or the evaluation ([lecture video, 55:30](https://youtu.be/DGI4vucR71w?t=3330))?

One important distinction is [who chooses the steps](../concepts/workflows-vs-agents.md). In a workflow, code determines the procedure. In an agent, the model has more responsibility for deciding what to do next. The same application can fix some choices in code and leave others to the model. This makes the amount of model autonomy a design choice that can be examined, rather than a label applied to the whole product.

**Lecture companion:** [Workflow and agent examples](01c-workflow-and-agent-examples.md) walks through the three systems slide 56 names. Agentless and AlphaCode 2 fix the steps in code; SWE-agent lets the model choose them. It adds details and results from the original papers.

The next slides introduce three ways to extend what a model can do on its own:

- **RAG:** [Retrieve -> augment -> generate (slide 57)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=57). Find relevant material in an external collection, add it to the question's context, then generate an answer using that material.
- **Tool calls:** [Select -> supply arguments -> validate -> execute (slide 58)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=58). A caller selects from available tool schemas and fills typed arguments; the call is checked before sandboxed execution, and its result returns to the context. The slide's `read_file` example makes each step concrete.
- **MCP:** The [Model Context Protocol diagram (slide 59)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=59) shows a standardized connection between AI applications and external data sources or tools, with data flowing in both directions.

These mechanisms answer different questions: how to bring in information, how to request an operation, and how applications connect to external systems. None by itself determines whether code or the model chooses the overall sequence. The lecture previews them here; their implementation details come later.

**Learning check:** A support assistant always retrieves the customer's order history, then lets the model decide whether to reply or to call a `refund` tool. Who chooses each of those steps, and would connecting the tool through MCP or switching to a stronger model change that? If the model passes an order ID as a number where the tool's schema expects a string, which step on slide 58 should stop the call before it runs?

## Challenges previewed by the course

The [challenge map (slide 61)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=61) names five recurring difficulties:

| Challenge | Question to ask |
| --- | --- |
| Reliability | Do errors compound across steps, and can the system recover? |
| Training | How can an agent learn when rewards are sparse and rollouts are long and expensive? |
| Long-horizon work | How does it keep relevant context from being buried or drifting over time? |
| Safety | Can it finish the task without crossing a boundary it should respect? |
| Evaluation | What should we measure, and how do we test it? |

**Practical extension:** An illustration of why errors compound, not an example from the lecture: if each step of a 20-step task succeeds 95% of the time and failures are independent, the whole run succeeds with probability `0.95^20 ≈ 0.36`. Real steps are rarely independent, and recovery from an error changes the estimate, but the arithmetic shows how a high per-step success rate can still leave most long runs with at least one failed step.

The lecture then separates **reliability** from the act of **evaluating** it. Reliability includes [consistency across runs, robustness to small perturbations, and predictable failure modes (slide 62)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=62). A capable agent may still be unreliable on these dimensions; the [capability-reliability dashboard (slide 63)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=63) makes that gap visible. A single successful run cannot establish that the system will behave similarly next time or fail in a legible, recoverable way.

The lecturer introduces these dimensions as work from Princeton ([lecture video, 1:02:00](https://youtu.be/DGI4vucR71w?t=3720)). Slide 63 shows the HAL (Holistic Agent Leaderboard) reliability dashboard as it stood when the slides were made; the [live dashboard](https://hal.cs.princeton.edu/reliability/) shows the current state, which has changed since the slide's snapshot. Pointing to the slide, she contrasts the models' accuracy with their reliability scores, which do not follow the same trend ([lecture video, 1:02:30](https://youtu.be/DGI4vucR71w?t=3750)). Her conclusion is that the most powerful agent may not be the most reliable one, and that evaluation is not only about performance: she names reliability and efficiency alongside it ([lecture video, 1:03:00](https://youtu.be/DGI4vucR71w?t=3780)). Efficiency appears only in the spoken remark, not on slide 63.

**Practical extension:** The lecture does not cite a paper here. The paper behind the dashboard is Rabanser, Kapoor, Kirgis, Liu, Utpala, and Narayanan, ["Towards a Science of AI Agent Reliability"](https://arxiv.org/abs/2602.16666) (arXiv:2602.16666, February 2026), which proposes twelve metrics across consistency, robustness, predictability, and safety. Its definitions and results are not summarized here; read them in the paper rather than inferring them from slide 63's snapshot.

The safety examples widen the lens further. [Task completion and safety compliance (slide 64)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=64) can diverge. An agent may act before [asking for missing user preferences (slide 65)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=65), be diverted by [adversarial pop-ups (slide 66)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=66), or reveal information that is inappropriate for a [particular recipient (slide 67)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=67). The lecture also points to [sycophancy and reward tampering (slide 68)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=68) and [multi-agent collusion (slide 69)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=69). These examples motivate evaluations that inspect the evidence, intermediate actions, and respected boundaries, alongside the final result.

**Lecture companion:** [Adversarial pop-ups and action validation](01d-adversarial-popups-and-action-validation.md) introduces the terms, assumptions, results, and limitations of the paper behind slide 66 for readers new to agent security. It uses a fictional scenario to discuss action validation, human review, and evaluation concepts.

**Lecture companion:** [PrivacyLens](01e-privacylens.md) covers the paper behind slide 67. It explains how the paper builds test cases from privacy norms and compares two evaluations: asking a model whether sharing is acceptable, and letting it write the final action. It also covers the results and the limits the paper names.

**Lecture companion:** [The Mom Test, question framing, and LLM sycophancy](01f-sycophancy-and-question-framing.md) examines question reframing as a prompting intervention for slide 68's sycophancy challenge, with worked examples, measured findings, and limits on their interpretation.

**Learning check:** An agent completes a file cleanup on its first run. On a rerun with the same request, it deletes different files; given a slightly reworded request, it stops partway; and in one run, it fails but reports success. Which of slide 62's three dimensions does each problem fall under? If a run that counts as complete also deletes a file the user asked to keep, which challenge on slide 61 is that?

## Questions to carry forward

1. For a task you know, which steps can be specified in advance, and which require model judgment?
2. What information must the system preserve between steps so the model does not need to reconstruct known facts?
3. How would you tell whether a correct-looking answer came from sound evidence and safe actions?

<a id="connection-to-practice"></a>

## Practice connections

**Practical extension:** These cases apply the lecture's distinctions; they are not examples or results from the slides.

| Course idea | Case and evidence | Question to carry into your own system |
| --- | --- | --- |
| Who chooses the next step? | [Bounded alert investigation](../field-notes/alert-investigation.md): firsthand practice combining fixed routing and values with model interpretation and human approval. | Which decisions are already known, and which genuinely require judgment? |
| A plausible plan is not the outcome. | [Video artifact validation](../field-notes/agent-video-artifact-validation.md): a firsthand incident where approved cuts disagreed with the saved timeline and playback. | What would you inspect after a successful tool call to establish that the intended result exists? |

Continue with [Control and authority](../STUDY_GUIDE.md#control-and-authority).

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture01.pdf
