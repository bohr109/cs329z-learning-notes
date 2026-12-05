# Reflection and multi-agent coordination

**Course connection:** [Lecture 1, slides 39-43][lecture-slides]; [Lecture 1: ReAct compared with chain-of-thought](01-introduction-to-agentic-systems.md#react-compared-with-chain-of-thought).

Slide references below use PDF page numbers.

**Reading time:** about 10 minutes.

## In brief

After ReAct and self-consistency (slides 35-38), the lecture shows three more ways to improve an agent's decisions. **Reflexion** lets an agent learn across attempts by writing down what went wrong. **Multi-agent debate** lets several model instances check each other's reasoning. **An orchestrator** plans a task and hands each step to a specialized agent. The last two are the lecture's first examples of LLM-based agents working together.

Each section walks through the slide's example, then adds details from the original paper, marked as **practical extension** following the [lecture-notes guide](README.md).

## Reflexion: learn from failed attempts

[Slide 39](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=39) describes Reflexion agents as agents that "verbally reflect on task feedback signals, then maintain their own reflective text to induce better decision-making." The diagram has three language-model roles and two kinds of memory:

| Part | Job |
| --- | --- |
| Actor | Acts in the environment. Slide 40's results use a ReAct agent as the actor. |
| Evaluator | Judges the attempt and produces internal feedback, for example from a rule or LM heuristic, or from self-generated unit tests. |
| Self-reflection | Writes a short explanation of the failure and what to do differently, using the evaluator's internal feedback and external feedback (observations or rewards) from the environment. |
| Trajectory (short-term memory) | The steps of the current attempt. |
| Experience (long-term memory) | The reflections kept for later attempts. |

The slide's two examples follow the same five steps: task, trajectory, evaluation, reflection, next trajectory.

| Step | Decision making | Programming |
| --- | --- | --- |
| Task | Clean a pan and put it on the countertop. | Decide whether two strings of parentheses can be joined into a valid string. |
| Trajectory | Takes "pan 1" from stove burner 1; nothing happens. | Writes a function that only compares the counts of `(` and `)`. |
| Evaluation | A rule or LM heuristic flags hallucination. | Self-generated unit tests fail. |
| Reflection | The pan was not on stove burner 1. | Counting is not enough; the order of the parentheses matters. |
| Next trajectory | Takes the pan from stove burner 2 and succeeds. | Returns `'Yes'` if `check(S1) or check(S2)`, which reads as checking both concatenation orders. |

[Slide 40](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=40) summarizes the goal: distill "long, failed trajectories into relevant experiences that can be used as 'self-hints' in the future." Its two charts come from ALFWorld, a set of text-based household tasks:

- **Success rate across trials.** ReAct alone rises from about 0.63 and levels off near 0.75. With Reflexion, success keeps rising to about 0.97 when a heuristic decides when to reflect, and about 0.94 when GPT decides.
- **Failure reasons.** Both runs start with about 0.32 of environments failing from hallucination. With Reflexion, that share falls to near 0.03; ReAct alone falls to about 0.21 by trial 6 and stops improving. With Reflexion, failures from inefficient planning reach zero by trial 4.

### Practical extension: details from the Reflexion paper

The paper is [Shinn et al., 2023](https://arxiv.org/abs/2303.11366). It explains what the slide's labels mean:

- **What "Heuristic" means.** The agent reflects if it repeats the same action and receives the same response more than three times, or takes more than 30 actions in one environment.
- **What the ReAct-only baseline does.** It also resets the environment and tries again, but skips the reflection step. The two curves therefore differ only in whether the agent writes and reuses a reflection. The paper reports that the baseline stops improving between trials 6 and 7, while Reflexion solves 130 of the 134 tasks.
- **A typical hallucination.** The agent believes it holds an item it does not have, then takes a long series of actions on that false belief without being able to trace the mistake.
- **Memory is bounded.** To fit the model's context limit, the paper usually keeps one to three reflections; the ALFWorld runs keep the last three.

### Practical extension: within versus across attempts

Reflexion is the first method in this part of the lecture that improves **across attempts**. ReAct revises within one attempt using new observations; Reflexion carries a written lesson into the next one. Nothing is retrained: the lesson is text placed in the next prompt. The diagrams below are an interpretation, not reproductions of slides.

**ReAct** revises within one attempt:

```mermaid
flowchart LR
  T["Thought"] --> A["Act"] --> O["Observe"] --> T
```

**Reflexion** carries a lesson across attempts:

```mermaid
flowchart LR
  A1["Attempt"] --> E{"Evaluator: success?"}
  E -->|yes| D["Done"]
  E -->|no| S["Self-reflection writes a lesson"]
  S --> M[("Stored reflections, bounded")]
  M -->|"read before the next attempt"| A1
```

## Multi-agent debate: check each other's reasoning

[Slides 41](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=41) and [42](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=42) show two agents solving one word problem: 175 diamonds, 35 fewer rubies than diamonds, and twice as many emeralds as rubies. The correct total is 175 + 140 + 280 = 595. After each round, every agent receives the others' solutions and is asked for an updated response.

| Round | Agent 1 | Agent 2 |
| --- | --- | --- |
| 1 | Writes emeralds as 2(x − 35) and answers 225. | Computes 140 rubies and 280 emeralds; answers 595. |
| 2 | Corrects the rubies to 140, but still computes emeralds as 2 × 140 − 35 = 245; answers 560. | Keeps 595. |
| 3 | Agrees with 595. | Agrees with 595. |

Round 2 is worth reading closely. Agent 1 correctly names the flaw behind the 225 answer, treating emeralds as twice the rubies minus 35. The 225 was its own Round 1 answer, though it refers to it as another agent's. It then applies that same flawed assumption in its own calculation. The correction arrives over two rounds, not all at once.

### Practical extension: details from the debate paper

The paper is [Du et al., 2023](https://arxiv.org/abs/2305.14325). The slides' example shows two agents over three rounds, but most of the paper's experiments use three ChatGPT-based agents and two rounds of debate. Its Table 1 compares debate with simpler alternatives; the values below are means, and the paper also reports standard deviations:

| Method | Arithmetic | Grade school math |
| --- | --- | --- |
| Single agent | 67.0% | 77.0% |
| Single agent with reflection | 72.1% | 75.0% |
| Multiple agents, majority vote | 69.0% | 81.0% |
| Multiple agents, debate | 81.8% | 85.0% |

The "single agent with reflection" row is the debate paper's own baseline, which cites both Reflexion and [Self-Refine](https://arxiv.org/abs/2303.17651). One agent critiques and revises its answer within the same attempt; it has no stored reflections carried across attempts, so the table is not a direct Reflexion-versus-debate comparison.

The majority-vote row is close to [self-consistency (slide 38)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=38): several answers, no exchange of reasoning. Debate differs because each agent reads and critiques the others' reasoning before answering again. The paper also reports cases where every agent starts with a wrong answer and the debate still reaches the right one.

The paper names three limitations:

- Debate costs more: several agents and several rounds.
- In long debates, models tend to focus on the most recent responses.
- Debates usually converge, but the shared answer is not necessarily correct, and the models may confidently affirm a wrong answer.

## Coordinating with an orchestrator

[Slide 43](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=43) shows a different arrangement. Instead of peers answering the same question, a team of specialized agents divides one task. The task: an attached image contains a Python script; run it on a list of strings, follow the resulting URL to C++ source code, compile and run that code, and return the sum of the third and fifth integers.

The orchestrator "creates a dynamic/task-specific plan" and delegates six steps:

| Step | Agent | Work |
| --- | --- | --- |
| 1 | FileSurfer | Reads the image and extracts the Python code. |
| 2 | Coder | Analyzes the Python code. |
| 3 | ComputerTerminal | Runs it and gets a URL for a C++ Quicksort example. |
| 4 | WebSurfer | Opens the URL and extracts the C++ code. |
| 5 | Coder | Analyzes the C++ code. |
| 6 | ComputerTerminal | Runs it; the output is `5 8 12 21 35 99`, so the sum is 12 + 35 = 47. |

### Practical extension: two ways to arrange agents

No single agent has every capability the task needs. The order of steps is not fixed in code; the orchestrator chooses it after reading the task. In the terms of [workflows versus agents](../concepts/workflows-vs-agents.md) and [slide 56](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=56), where an agent means the LLM decides the steps, the coordination itself is agent-like.

Debate and an orchestrator arrange agents differently. The diagrams below are an interpretation of slides 41-43; "tracks progress" comes from the Magentic-One paper rather than the slide.

**Debate:** peers answer the same question and revise after reading each other.

```mermaid
flowchart LR
  Q["Question"] --> P1["Agent 1"]
  Q --> P2["Agent 2"]
  P1 <-->|"read each other, revise"| P2
  P1 --> C["Shared answer"]
  P2 --> C
```

**Orchestrator:** specialists each do part of one task and report back.

```mermaid
flowchart LR
  K["Task"] --> L["Orchestrator: plans, assigns, tracks progress"]
  L <-->|"step and result"| F["FileSurfer"]
  L <--> W["WebSurfer"]
  L <--> CO["Coder"]
  L <--> CT["ComputerTerminal"]
```

### Practical extension: details from the Magentic-One paper

The slide's source is Microsoft's Magentic-One ([Fourney et al., 2024](https://arxiv.org/abs/2411.04468)), and the slide's task comes from the GAIA benchmark. The paper describes the orchestrator as running two loops:

- An **outer loop** maintains a *task ledger*: known facts, guesses, and the plan.
- An **inner loop** maintains a *progress ledger*: current progress and which agent should act next.

When progress stalls, the orchestrator runs a reflection step, citing Reflexion, then revises the plan; it also decides when the task is complete. The paper describes the initial plan as a guide that "may not be followed exactly." It reports results on GAIA, AssistantBench, and WebArena that it calls statistically competitive with other state-of-the-art systems at the time.

## Practical extension: comparing the methods

| Method | Slides | Uses external observations? | Improves across attempts? | Who decides the next step? |
| --- | --- | --- | --- | --- |
| Chain-of-thought | 35 | No | No | One model, in one pass |
| Self-consistency | 38 | No | No | One model, sampled several times, then a vote |
| ReAct | 36 | Yes | No | One model, step by step |
| Reflexion | 39-40 | Yes | Yes, through stored reflections | The actor acts; an evaluator (heuristic or LM) decides when to reflect |
| Multi-agent debate | 41-42 | No, only other agents' answers | Within one question, over rounds | Each agent revises its own answer |
| Orchestrator | 43 | Yes, through specialized agents | No; within one task, it revises the plan when stalled | The orchestrator |

Two questions carry forward:

- **Who judges success?** Reflexion depends on its evaluator, and debate on agreement between agents; neither guarantees correctness. [Lecture 4's evaluation section](04-tool-use.md#part-5-evaluating-tool-use-pdf-pages-58-68) returns to checking an agent's result.
- **Where does coordination live?** An orchestrator is a model making routing decisions. [Lecture 5's LangGraph section](05-frameworks-and-orchestration.md#part-3-langgraph---state-nodes-and-edges-pdf-pages-52-77) shows how a graph makes those decisions explicit, and which ones can be fixed in code.

## Check your understanding

1. A coding agent fails the same test on every retry and makes the same mistake each time. Which Reflexion component addresses this, and what would it store?
2. A task requires reading a PDF, searching the web, and running code to compute a result. Would you use debate or an orchestrator, and why?
3. Three agents debate and all agree on an answer. What, according to the debate paper, does that agreement not tell you?

## Sources

- [Lecture 1 slides][lecture-slides], PDF pages 39-43.
- Shinn, N., Cassano, F., Berman, E., Gopinath, A., Narasimhan, K., and Yao, S., "[Reflexion: Language Agents with Verbal Reinforcement Learning](https://arxiv.org/abs/2303.11366)," arXiv:2303.11366, 2023.
- Du, Y., Li, S., Torralba, A., Tenenbaum, J. B., and Mordatch, I., "[Improving Factuality and Reasoning in Language Models through Multiagent Debate](https://arxiv.org/abs/2305.14325)," arXiv:2305.14325, 2023.
- Fourney, A., et al., "[Magentic-One: A Generalist Multi-Agent System for Solving Complex Tasks](https://arxiv.org/abs/2411.04468)," arXiv:2411.04468, 2024.

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=39
