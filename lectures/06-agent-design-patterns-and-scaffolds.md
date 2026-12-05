# Lecture 6: Agent Design Patterns and Scaffolds

**Course material:** [Lecture 6 slides][lecture-slides] | [Lecture video](https://youtu.be/JC_pLC5EX_w) | [Course schedule](https://cs329z.stanford.edu/)

**Reading time:** about 30 minutes. **Helpful first:** [Lecture 1: ReAct compared with chain-of-thought](01-introduction-to-agentic-systems.md#react-compared-with-chain-of-thought) and [Lecture 4: What happens in a tool call?](04-tool-use.md#what-happens-in-a-tool-call).

This note follows the lecture's five-part sequence: workflows versus agents, workflow design, reasoning and acting, context management, and the Pi case study ([PDF page 7](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=7)).

<details>
<summary>How this page cites sources</summary>

Slide links below use PDF page numbers.

Spoken explanations and classroom Q&A are cited with timestamp links such as "lecture video, 19:37". These additions paraphrase the video's automatic captions, which can contain recognition errors. Each link starts near the relevant explanation; follow the discussion from that point for context. Practical extensions remain labeled separately. Recollections and design suggestions in the discussion are attributed to the lecturer rather than treated as verified implementation details or universal results.

</details>

## Part 1: Workflows versus agents (PDF pages 1-12)

### Why start with design patterns?

Building an agent system means choosing how tasks are divided, who decides the next step, and what information each step receives. The lecture introduces design patterns as starting points to adapt to a particular system, not complete recipes to copy unchanged ([PDF pages 3-5](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=3)). Its learning objectives are to recognize workflow and agent patterns, compare ways to manage context, and analyze the choices made by an agent harness ([PDF page 6](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=6)).

The first question is **where does control flow live?** Control flow means the decision about which step runs next, including branches, loops, and stopping. The [spectrum on PDF page 9](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=9) places a model used as one component of a larger system at one end, a code-orchestrated workflow in the middle, and an agent whose model chooses actions at the other end. These are descriptions of responsibility, not a claim that every real system falls into exactly one box.

### Compare the decision owners

The lecture summarizes the trade-off on [PDF pages 10-12](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=10):

| | Workflow | Agent |
| --- | --- | --- |
| Who selects the next step? | Program logic follows defined branches and loops. | The model selects a next action from its observations. |
| Main advantage in the lecture | A known route is easier to predict, reproduce, and debug. | The route can adapt when the task requires exploration. |
| Good fit | A task with a clear, repeatable structure. | A task where the useful next step depends on what is discovered. |

An LLM call does not by itself make a system an agent. Code can invoke a model to extract information or interpret evidence while still deciding the sequence. Conversely, an agent still has code around it to provide tools and enforce boundaries. The distinction is **which decisions the model is allowed to make**, and real systems often combine both arrangements ([PDF page 12](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=12)).

### Read the slide's two examples

The [side-by-side diagram on PDF page 11](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=11) makes the distinction concrete. On the left, a calendar workflow runs `extract`, then either ends or continues through `pick_emoji` and `add_to_calendar`. The program-defined graph owns that route even if individual steps call a model. On the right, a model can choose to call tools, receive their results, and decide whether to use another tool or end. The model owns more of the next-step decision inside that loop.

The [support-ticket comparison on PDF page 12](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=12) makes a similar contrast: a fixed classify-then-retrieve-then-draft sequence versus a tool-using agent that investigates a ticket as it goes. Neither pattern is universally better. What matters is whether the task's route is known in advance and which deviations the system must handle.

**What to carry forward:** Before choosing a pattern, list the system's decisions. Put known routes and checks in code; identify the decisions that genuinely require interpreting uncertain evidence. The next part examines common ways to compose those code-defined steps.

**Learning check:** If code always chooses the checks for an alert but a model explains their results, who controls the next step? What would have to change for the model to control part of the route?

## Part 2: Workflow design patterns (PDF pages 13-30)

### Five ways to organize model calls

The lecture adopts a [workflow taxonomy (PDF pages 14-15)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=14) with five recurring patterns. In each, the builder defines the surrounding control flow. A model can still make *local* decisions inside a step, such as classifying an input or drafting a response.

| Pattern | What the workflow does | When it helps |
| --- | --- | --- |
| **Prompt chaining** | Passes the output of one step into the next. | A task can be decomposed into a known sequence; extra steps may improve quality at a latency cost ([PDF page 16](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=16)). |
| **Routing** | Classifies an input, then sends it to a specialized prompt, model, or path. | Cases fall into recognizable categories; simpler cases may use a cheaper path ([PDF page 17](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=17)). |
| **Parallelization** | Runs independent work concurrently, then combines the results. | Different aspects can be handled separately (**sectioning**), or several attempts at the same task can be combined (**voting**) ([PDF page 18](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=18)). |
| **Orchestrator-workers** | Lets an orchestrating model define subtasks and dispatch worker models. | The number or nature of subtasks is hard to fix beforehand ([PDF page 19](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=19)). |
| **Evaluator-optimizer** | Generates an output, evaluates it, and feeds back a critique for another attempt. | Feedback can be stated clearly, the evaluator can provide it, and the generator can improve from it ([PDF page 20](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=20)). |

This simplified redraw shows the *shape* of each workflow. The arrows represent builder-defined paths; the orchestrator's subtasks and the evaluator's feedback are chosen within those paths.

```mermaid
flowchart LR
  subgraph C["Prompt chaining"]
    C1["Input"] --> C2["Step 1"] --> C3["Step 2"] --> C4["Output"]
  end
  subgraph R["Routing"]
    R1["Input"] --> R2{"Classify"}
    R2 --> R3["Path A"]
    R2 --> R4["Path B"]
  end
  subgraph P["Parallelization"]
    P1["Input"] --> P2["Worker A"]
    P1 --> P3["Worker B"]
    P2 --> P4["Combine"]
    P3 --> P4
  end
  subgraph O["Orchestrator-workers"]
    O1["Input"] --> O2["Define subtasks"] --> O3["Workers"] --> O4["Combine"]
  end
  subgraph E["Evaluator-optimizer"]
    E1["Generate"] --> E2["Evaluate"] --> E3{"Good enough?"}
    E3 -->|No: feedback| E1
    E3 -->|Yes| E4["Output"]
  end
```

*Simplified redraw based on [Anthropic's workflow diagrams](https://www.anthropic.com/engineering/building-effective-agents) used on [PDF pages 16-20](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=16); this is not a reproduction of Anthropic's artwork.*

The key distinctions are **which decisions are fixed and which are made for each request**. In routing, the possible destinations are known even if a model classifies the input. In orchestrator-workers, the model may define new subtasks for this particular request. Parallel sectioning divides *different* work; voting repeats the *same* work and aggregates the answers. An evaluator-optimizer loop needs more than repeated generation: the feedback must identify something the next attempt can improve. These patterns can be composed rather than chosen exclusively ([PDF page 21](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=21)).

### STORM: several patterns in one system

The lecture uses STORM, which builds a long-form article from a topic, to show composition ([PDF pages 22-24](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=22)). Its diagram starts with a survey of related articles, identifies perspectives for question-and-answer conversations, drafts an outline from the survey, then refines that outline using the conversations and sources. The [annotated diagram (PDF page 24)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=24) maps different portions to prompt chaining, parallelization, and approximately evaluator-optimizer. It also labels the perspective-based work as close to orchestrator-workers, with a footnote that this instance resembles parallelization.

[![STORM workflow: survey related articles, identify perspectives, ask source-grounded questions, and refine an outline](../resources/lecture-06/storm-figure-2.png)](../resources/lecture-06/storm-figure-2.png)

*STORM Figure 2, cropped from [Shao et al., NAACL 2024](https://aclanthology.org/2024.naacl-long.347.pdf), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Select the image to view it at full size.*

That qualification matters: the labels describe *roles within the larger pipeline*, not five independent agents or five mutually exclusive implementations. The [reported comparison on PDF page 25](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=25) also includes an ablation without the outline stage. On that study's automatic article-quality measures, removing the stage lowers several scores, including ROUGE-1 from 45.82 to 26.77. This supports the importance of that stage for the evaluated setup; it does not show that adding an outline always helps every writing task.

**Classroom Q&A: Why do the conversations instead of generating an outline directly?** The lecturer explains that the perspective-based research is intended to broaden coverage and produce a more diverse article than direct generation. For an earthquake topic, he gives illustrative perspectives such as geologists, politicians, and residents: their questions would surface different information ([lecture video, 16:21](https://youtu.be/JC_pLC5EX_w?t=981); [lecture video, 19:37](https://youtu.be/JC_pLC5EX_w?t=1177)). The conversations are a way to gather material for the outline, not simply extra drafting steps. Their benefit still has to justify their cost for the intended task.

**Classroom Q&A: What stops a conversation, and who decides it was good enough?** Recalling the paper, the lecturer describes a maximum conversation length and a prompted ending that lets the model finish earlier. He presents these as system design choices, not a demonstrated quality guarantee ([lecture video, 21:22](https://youtu.be/JC_pLC5EX_w?t=1282)). Asked whether a larger supervisor judges smaller workers, he says he does not recall that being part of STORM and suggests such a supervisor as a possible additional evaluator-optimizer loop ([lecture video, 22:38](https://youtu.be/JC_pLC5EX_w?t=1358)). Keep that proposed variation separate from the depicted system: ending a conversation or reaching its turn cap does not establish sufficient coverage.

### Archon: search over workflow compositions

Archon turns workflow design itself into a search problem. The [overview (PDF page 26)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=26) takes target benchmarks, an inference-call budget, available models, and techniques such as generators, critics, rankers, verifiers, and fusers. An architecture optimizer proposes combinations, evaluates samples on the benchmarks, and returns a configuration under that budget. The [component table (PDF page 27)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=27) makes their different jobs explicit: a generator proposes candidates; a critic describes strengths and weaknesses; a ranker selects; a fuser combines; a verifier checks reasoning.

[![Archon framework: benchmark, budget, model, and technique inputs feed an architecture optimizer that evaluates and selects a workflow](../resources/lecture-06/archon-figure-2.png)](../resources/lecture-06/archon-figure-2.png)

*Archon Figure 2, cropped from [Saad-Falcon et al., arXiv:2409.15254v6](https://arxiv.org/pdf/2409.15254), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Select the image to view it at full size.*

The [math-task architecture on PDF page 28](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=28) is one resulting composition: multiple generators feed a critic and ranker, then fusers and a verifier contribute before the final output. Its diagram is an example found for the paper's evaluated math benchmarks, not a universal default. The [performance plot on PDF page 29](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=29) reports improving average scores as Archon's allowed input/output token budget rises across the displayed benchmarks. More calls also have a cost; a builder still needs to choose a budget and an evaluation set that reflect the real task.

**Classroom Q&A: Are the generator, critic, and ranker separately trained models?** The lecturer says Archon uses off-the-shelf LLMs prompted to carry out these roles ([lecture video, 28:04](https://youtu.be/JC_pLC5EX_w?t=1684)). A component name describes what that call does; it does not imply a new model trained from scratch for that role. The search is over the workflow's composition and model choices, rather than necessarily changing the component models' weights.

**Classroom Q&A: Why use many generators, and can the ranker handle all their answers?** The lecturer explains that the intended benefit is diversity among candidate solutions; repeating nearly identical answers gives later stages little to work with ([lecture video, 30:39](https://youtu.be/JC_pLC5EX_w?t=1839)). Asked about ranking reliability, he says it depends on the context and contrasts a small candidate list with a very large one ([lecture video, 28:24](https://youtu.be/JC_pLC5EX_w?t=1704)). These are design intuitions, not a measured universal ranking limit. More candidates can increase cost without providing useful diversity or a reliable selection step.

**Classroom Q&A: Does a fuser labeled GPT-4o only merge GPT-4o's answers?** The lecturer clarifies that the label names the model performing fusion. After reranking, a fuser receives a group of candidate responses; that group need not contain only responses from the same model ([lecture video, 32:00](https://youtu.be/JC_pLC5EX_w?t=1920)). Read the generator labels as sources of candidates and the fuser labels as the models processing those candidates.

**What to carry forward:** Start with the task's known structure. Choose a pattern for each decision boundary, compose patterns only when the extra steps earn their cost, and evaluate the *whole* workflow rather than assuming a promising component guarantees a good final answer. The lecture's [recap (PDF page 30)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=30) emphasizes that real workflows are often compositions of these basic patterns. See [composing workflow patterns](../concepts/workflow-composition-patterns.md) for the reusable design questions.

**Learning check:** A system classifies a request into one of three known categories, then runs two independent checks before drafting a response. Which patterns are present? How would the design change if a model had to invent the checks for each request?

## Part 3: Reasoning and acting patterns (PDF pages 31-54)

### ReAct: think, act, observe, repeat

Once a model can choose actions, the design question becomes *how it decides what to do next* ([PDF page 32](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=32)). ReAct interleaves a reasoning step, a tool action, and the resulting observation. In the [search example (PDF page 34)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=34), the model first searches for the Apple Remote, learns that it controlled Front Row, then searches again for what else controlled Front Row. The observation changes its next query. A reason-only answer can rely on an incorrect assumption; an act-only trace can gather evidence without using it well. ReAct combines the two, though this example does not imply that every task needs a long loop.

[![ReAct comparison: standard, chain-of-thought, act-only, and interleaved thought-action-observation traces for a search question](../resources/lecture-06/react-figure-1-hotpotqa.png)](../resources/lecture-06/react-figure-1-hotpotqa.png)

*ReAct Figure 1 (HotpotQA portion), cropped from [Yao et al.](https://arxiv.org/pdf/2210.03629), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Select the image to view it at full size.*

The [original paper's results on PDF pages 35-36](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=35) compare prompting and fine-tuning and show an advantage for reasoning before acting on the displayed benchmarks. The lecture notes that fine-tuning mattered for the best results in those original experiments. That is a result from a particular model and evaluation setup, not a requirement to fine-tune every modern ReAct-style agent. For a fuller comparison with chain-of-thought, see [Lecture 1](01-introduction-to-agentic-systems.md#react-compared-with-chain-of-thought).

### Reflexion: use feedback on the next attempt

Reflexion adds a loop across *attempts*: an actor takes actions, an evaluator checks the outcome, and a reflection step turns feedback into text that the actor can use on its next try. The [algorithm (PDF page 38)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=38) stores that reflection as experience in context; it does not update the model's weights after each attempt. The [results on PDF page 40](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=40) distinguish useful reflection from merely replaying past trajectories in the evaluated tasks.

[![Reflexion loop: actor trajectory, evaluator and environment feedback, self-reflection, and stored experience](../resources/lecture-06/reflexion-figure-2a.png)](../resources/lecture-06/reflexion-figure-2a.png)

*Reflexion Figure 2a, cropped from [Shinn et al.](https://arxiv.org/pdf/2303.11366), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Select the image to view it at full size.*

Feedback quality is the important constraint. The [self-correction caveat (PDF page 41)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=41) shows that asking a model to reassess its own answer without new evidence can make results worse in the cited study. Reflexion uses feedback from the environment or evaluator to ground the next attempt. CRITIC goes further: its verifier can call external tools, such as search or a calculator, to check claims before proposing a correction ([PDF page 42](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=42)). The practical distinction is between a critique backed by a check and a plausible-sounding second opinion.

**Classroom Q&A: What runs the reflection, and how much memory was tested?** The lecturer describes the reflection step as prompting a model to inspect a trajectory and write a reflection, rather than a special weight-update mechanism. Asked whether larger memories were compared, he says the displayed few-trial experiments fit in context and do not answer the broader memory-scaling question ([lecture video, 42:13](https://youtu.be/JC_pLC5EX_w?t=2533); [lecture video, 42:51](https://youtu.be/JC_pLC5EX_w?t=2571)). The demonstrated benefit of reflecting on a small set of attempts should therefore not be read as evidence that simply storing unlimited experience will keep improving the agent.

**Classroom Q&A: Should we add reflection if the model already reasons internally?** The lecturer recommends comparing alternatives on the project's own evaluation: change the model, add or remove an external reflection step, and measure what helps. He expresses a preference for relying on capable reasoning models in this setting, while emphasizing ablations rather than a requirement to duplicate their internal behavior ([lecture video, 43:19](https://youtu.be/JC_pLC5EX_w?t=2599)). This is advice about experiment design, not a guarantee that a reasoning model's internal self-correction catches every error or replaces external verification.

### CodeAct: express an action as code

The [CodeAct example (PDF pages 44-45)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=44) compares a sequence of text/JSON tool calls with one code action for finding the cheapest country in which to buy a phone. Code can express a loop over countries, pass intermediate values between functions, and compute a minimum using ordinary programming constructs. The [reported comparison on PDF page 46](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=46) shows higher success rates and fewer interaction turns for code actions in the paper's evaluated tasks.

[![CodeAct comparison: repeated text or JSON tool calls beside a single code action with a loop and a minimum calculation](../resources/lecture-06/codeact-figure-1-example.png)](../resources/lecture-06/codeact-figure-1-example.png)

*CodeAct Figure 1 (example portion), cropped from [Wang et al.](https://arxiv.org/pdf/2402.01030), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Select the image to view it at full size.*

**Reading the `Environment` rows:** These are results returned by executing an action, not numbers invented by the model. On the left, `lookup_rates("Germany")` returns `1.1` (the example exchange-rate multiplier) and `0.19` (the tax rate). `lookup_phone_price(...)` then returns `700`, and `convert_and_tax(700, 1.1, 0.19)` returns `916.3` because `700 * 1.1 * (1 + 0.19) = 916.3`. The code action on the right performs the same kind of lookups and calculations inside a loop before printing the cheapest result. The paper figure's right-hand `Environment` row repeats `1.1, 0.19`, which does not match the displayed code's final `print(...)`; the [lecture's version on PDF page 45](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=45) shows `Japan 904.0` there.

**Spoken explanation: Is CodeAct an alternative to the whole ReAct loop?** The lecturer explicitly describes the code-action example as still ReAct-style. The model reasons, writes code as its action, and observes the execution result; if that result is insufficient, it can generate another code action ([lecture video, 47:23](https://youtu.be/JC_pLC5EX_w?t=2843)). Code changes the action's form and can put several operations inside one turn. It does not require that the entire task finish in one program or remove the possibility of further model decisions.

**Practical extension:** Code is a useful *action format*, not an instruction to let a model execute arbitrary code against a production system. The execution environment still determines which functions are available, what can be changed, and where approval is required. This is the same boundary discussed in [Lecture 4's tool-interface section](04-tool-use.md#part-4-standard-interfaces-pdf-pages-47-56).

### Plan first: ReWOO and LLMCompiler

ReWOO separates planning from execution. A planner writes a sequence of tool calls with named intermediate results; a worker executes them; a solver uses the collected evidence to answer. In the [example on PDF page 48](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=48), `#E1` stores a search result, and a later step refers to `#E1` rather than asking the planner to reason again after every observation. This reduces repeated model calls and lets the execution phase follow a more defined route. The [paper comparison on PDF page 49](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=49) reports better accuracy with fewer tokens than the displayed ReAct baseline for its tested settings.

[![ReWOO workflow: a planner writes dependent steps, a worker fills in evidence, and a solver combines the plan with the evidence](../resources/lecture-06/rewoo-figure-1.png)](../resources/lecture-06/rewoo-figure-1.png)

*ReWOO Figure 1, cropped from [Xu et al.](https://arxiv.org/pdf/2305.18323), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Select the image to view it at full size.*

LLMCompiler makes the plan a dependency graph. Independent searches can run in parallel, while a calculation waits for their results; the system can replan when observations require it ([PDF pages 50-51](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=50)). The [benchmark table on PDF page 52](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=52) reports lower latency on its evaluated tasks, but those numbers do not mean every plan is parallelizable. A step that needs a previous result must still wait. The lecture's [recap (PDF page 54)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=54) notes that parallel tool calls now cover much of this execution pattern, while planning remains useful, including for sub-agent orchestration.

**Classroom Q&A: What makes replanning dynamic?** In his explanation of the paper, the lecturer describes a verifier checking whether the task was accomplished; failure can return control to planning to generate a new plan and try again ([lecture video, 53:52](https://youtu.be/JC_pLC5EX_w?t=3232)). The key distinction is that a plan can be revised after execution feedback, rather than treated as an irrevocable sequence. This describes the control loop, not a guarantee that the verifier detects every failure or that repeated replanning will succeed.

| Pattern | Where the next decision happens | What the extra step buys |
| --- | --- | --- |
| ReAct | The model decides again after each observation. | Adapts the next action to fresh evidence. |
| Reflexion / CRITIC | An evaluator or verifier informs a revision or later attempt. | Turns checked feedback into a better next try. |
| CodeAct | Code handles control and data flow inside an action. | Expresses loops and calculations compactly. |
| ReWOO / LLMCompiler | A plan defines work before or during execution. | Reuses a route and may run independent tasks concurrently. |

**What to carry forward:** Decide whether the task needs a new model decision after each tool result, feedback across attempts, a compact executable action, or a plan that code can carry out. These patterns can coexist, but each added loop or call should justify its cost and have an observable outcome.

For the two cross-cutting choices, see [when to decide the next action](../concepts/when-to-decide-the-next-action.md) and [feedback-grounded revision](../concepts/feedback-grounded-revision.md).

**Learning check:** Two searches can happen independently, but a calculation needs both results. Which parts can run in parallel? What changes if the first search result may reveal that the second search is unnecessary?

## Part 4: Context management patterns (PDF pages 55-75)

### Keep the next decision focused without losing continuity

An agent can accumulate instructions, messages, retrieved documents, tool results, and its own actions. A context manager decides which of these reach the model on its next call ([PDF pages 56-57](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=56)). The whole history does not need to be in every prompt. The [needle-in-a-haystack example on PDF page 58](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=58) illustrates that a fact can become harder to retrieve in a long context even when the text technically fits. It reports a test of Claude 2.1, so it is a motivation to evaluate context choices, not a performance claim about all current models.

The lecture gives two guiding principles ([PDF page 59](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=59)): **focus the context** on what the current task needs, and **preserve continuity** across calls so requirements, constraints, progress, and useful findings survive. It also mentions preserving the KV cache: keeping a stable prompt prefix can allow reuse of cached computation. That is a performance consideration, while preserving the right task information is the correctness consideration. [Lecture 2's context-engineering concept](../concepts/context-engineering.md) covers selection, ordering, and evaluation in more detail.

### Five compatible patterns

The [overview on PDF page 61](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=61) groups the design choices as follows:

| Pattern | What remains available | What changes in the next model input |
| --- | --- | --- |
| **Persistent event log** | Original actions, observations, and messages remain in a durable record. | A selected view is rebuilt from the log. |
| **Memory offloading** | Useful information is stored outside the immediate prompt, such as in a memory store or file. | Relevant items are brought back when needed. |
| **Compaction** | A shorter summary represents earlier reasoning, actions, and observations. | The summary replaces some detailed history. |
| **Observation masking** | Old tool results can remain in the event record or another retrievable store. | Their long bodies are hidden or truncated in later prompts. |
| **Context isolation** | Separate workers or subagents have their own task-specific context. | Each model sees only its assigned slice; a parent receives selected results. |

**Event log:** OpenHands is the lecture's example ([PDF pages 62-63](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=62)). Its action-observation events provide a persistent history, while each LLM input is reconstructed from that history. The log is the record of what happened; the prompt is a *view* of that record. Keeping the log also lets external observers monitor the system without forcing every logged byte into the model's context.

[![OpenHands architecture with an event stream between the agent and runtime, recording actions and observations](../resources/lecture-06/openhands-figure-2-event-stream.png)](../resources/lecture-06/openhands-figure-2-event-stream.png)

*OpenHands Figure 2, cropped from [Wang et al., ICLR 2025](https://arxiv.org/pdf/2407.16741v3), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Select the image to view it at full size.*

**Offload and compact:** The [MemGPT example (PDF page 64)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=64) stores useful facts in memory so they can be retrieved later instead of carrying the entire conversation in the active prompt. By contrast, [compaction (PDF page 65)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=65) replaces earlier steps with a shorter account. Offloading depends on finding the right item again; compaction depends on the summary retaining the facts and constraints needed for future decisions. Neither is equivalent to keeping every original detail in the model input.

[![MemGPT example: write a birthday fact to persistent memory, then search memory for an earlier conversation detail](../resources/lecture-06/memgpt-figures-1-2-memory.png)](../resources/lecture-06/memgpt-figures-1-2-memory.png)

*MemGPT Figures 1-2, cropped from [Packer et al.](https://arxiv.org/pdf/2310.08560v2), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Select the image to view it at full size.*

**Mask observations:** Tool output can dominate an agent's context, especially in coding tasks. The [illustration on PDF pages 66-67](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=66) replaces older, lengthy observations with short masks instead of asking a model to summarize the whole history. The [paper results shown on PDF page 68](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=68) compare cost and solve rate for the tested agents; they do not establish that masking always beats summarization. If an old output may be needed again, retain a way to inspect it rather than discarding the only copy. The course also uses the word *mask* for two other mechanisms, Lecture 2's causal attention mask and Lecture 11's loss mask, which do different jobs. See [how the three masks differ](../concepts/agent-trajectories-and-loss-masking.md#three-masks-do-different-jobs).

[![Three context histories: unmodified observations, older observations replaced by masks, and earlier turns replaced by a summary](../resources/lecture-06/observation-masking-figure-3.png)](../resources/lecture-06/observation-masking-figure-3.png)

*Observation-masking Figure 3, cropped from [Lindenbauer et al.](https://arxiv.org/pdf/2508.21433v3), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Select the image to view it at full size.*

**Spoken implementation trade-off: How often should old observations be masked?** The lecturer explains that masking can be a programmatic transformation of the event log, without an LLM-generated summary. However, changing earlier input can invalidate cached computation for the changed portion and its suffix. He suggests batching such edits every several turns as one possible trade-off rather than rewriting old context on every call ([lecture video, 1:05:56](https://youtu.be/JC_pLC5EX_w?t=3956); [lecture video, 1:07:11](https://youtu.be/JC_pLC5EX_w?t=4031)). Fewer visible tokens and better cache reuse are different objectives; an implementation must measure their combined effect. The example cadence is not a recommended universal setting.

**Isolate and disclose:** The [subagent diagram on PDF page 69](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=69) gives workers separate context windows, so each can focus on its subtask. Progressive disclosure is a related selection technique: the [skill-file example on PDF page 70](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=70) makes detailed instructions available when they become relevant instead of putting all skills in the initial prompt. These are different scopes of isolation: one separates agents' working contexts; the other controls when material enters a given agent's context.

**Classroom Q&A: How is a skill different from a tool, and how is it discovered?** The lecturer distinguishes loading instructions into the agent's context from executing a capability against its environment. Reading a PDF-processing skill can tell the model what to do, but the model still has to call tools to perform the work ([lecture video, 1:09:47](https://youtu.be/JC_pLC5EX_w?t=4187)). In the follow-up, he describes listing skill names or locations in context and loading full contents only when needed ([lecture video, 1:10:20](https://youtu.be/JC_pLC5EX_w?t=4220)). This describes the intended discovery pattern; merely advertising a skill does not guarantee that a model loads it, follows it, or retains every loaded detail after compaction.

The lecture explicitly says these strategies can be combined ([PDF page 71](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=71)). Its [taxonomy on PDF pages 73-74](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=73) offers another way to classify the same choices: **write** information for later, **select** what to retrieve now, **compress** what stays in the prompt, and **isolate** work across contexts. The [recap (PDF page 75)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=75) returns to focus and continuity as the tests for any combination.

**What to carry forward:** Ask what the next model call must know, what should stay retrievable outside it, and what must survive any masking or summary. Check these decisions on real tasks; token savings alone do not show that the agent kept the right information. See [stored history and model context](../concepts/stored-history-and-model-context.md) for this record-versus-prompt distinction.

**Learning check:** An agent has a 20,000-line tool result, a user's non-negotiable approval requirement, and a long record of prior attempts. Which would you mask, which would you preserve verbatim outside the prompt, and which facts must remain visible to the model?

## Part 5: Pi case study (PDF pages 76-83)

### A small harness with deliberate defaults

The lecture ends with [Pi](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=77), a coding-agent harness, to show how the earlier design choices fit together in one system. A *harness* is the software around the model: it supplies tools, executes tool calls, stores the conversation, and prepares the model's next input. Pi's design starts with a small core that users can extend for their own workflows. The [slide on PDF page 78](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=78) lists features it does not provide by default, including subagents, a plan mode, agent to-do lists, background bash, and per-action permission checks. These are choices about the supplied harness, not limits on what a model could ever do with extensions or surrounding code.

The [tools slide (PDF page 79)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=79) names `read`, `bash`, `edit`, and `write` as the default enabled tools. `read` inspects files, `bash` runs shell commands, and `edit` and `write` change files. The slide's screenshot also lists other built-in tools; *built in* does not mean *enabled by default*. A small exposed tool set can make the model's immediate choices easier to inspect, but `bash` is broad: the effect of a command depends on the environment and permissions where it runs.

### A model-led loop and a branching history

Pi's [agent-loop slide (PDF page 80)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=80) describes a ReAct-style cycle: the model considers the current input, emits a structured tool call, the harness executes it, and the result becomes an observation for the next model call. The JSON structure identifies the requested tool and arguments; the harness parses and executes the call. In this case, the model chooses the next tool call within the available set, so the loop has more model-controlled routing than a fixed workflow. See [Part 3](#part-3-reasoning-and-acting-patterns-pdf-pages-31-54) for ReAct and plan-first alternatives.

The same slide draws conversation history as a **tree**. A user can return to an earlier point and continue along another branch. That branch is an alternative continuation of the session, not automatically a parallel worker or subagent. The model's next prompt follows the selected branch, so branching changes which prior messages count as the current conversation.

### Context is assembled for each model call

The [context slide (PDF page 81)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=81) identifies three mechanisms from Part 4:

| Mechanism | What it means in Pi |
| --- | --- |
| **Session events to model input** | The stored conversation is converted into the messages the model sees for the current branch. The stored record and the active prompt are distinct. |
| **Progressive disclosure through skills** | Available skills are advertised briefly; detailed instructions are read when needed, keeping unrelated skill text out of the initial prompt. |
| **Compaction** | Older context is summarized so a long conversation can continue with a shorter model input. |

Pi's compaction reference shows what the model receives after older history has been summarized:

```text
What the LLM sees:

  ┌────────┬─────────┬─────┬─────┬──────┬──────┬─────┬──────┐
  │ system │ summary │ usr │ ass │ tool │ tool │ ass │ tool │
  └────────┴─────────┴─────┴─────┴──────┴──────┴─────┴──────┘
       ↑         ↑      └─────────────────┬────────────────┘
    prompt   from cmp          messages from firstKeptEntryId
```

*Excerpt from [Pi's compaction documentation](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/compaction.md#how-it-works), Copyright (c) 2025 Mario Zechner, [MIT License](https://github.com/earendil-works/pi/blob/main/LICENSE). Also shown on [PDF page 81](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=81).*

The diagram illustrates the [focus-and-continuity trade-off](#part-4-context-management-patterns-pdf-pages-55-75): fewer old tokens reach the model, while the summary must preserve the requirements and findings needed later. `firstKeptEntryId` marks the first recent session entry retained verbatim; the older entries remain in the stored session. Pi's [skill documentation](https://pi.dev/docs/latest/skills) describes loading a skill's full instructions after its name and description are made available. It adds that the model decides when to read them, and that a user can force a skill with `/skill:name` because a model might fail to load a relevant one.

### Minimalism leaves a safety decision to the builder

The [safety slide (PDF page 82)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=82) warns that Pi runs with the permissions of its process and does not pause for approval before each tool action. That matters especially for `bash`, `edit`, and `write`: a small tool list does not by itself limit what those tools can affect. Pi's [security documentation](https://pi.dev/docs/latest/security) recommends narrowing the files and credentials available to the process or using an isolated environment. Its project-trust decision controls whether project-provided resources load at startup; it is not a per-action approval boundary.

**Classroom Q&A: Why can a minimal harness work well, and can a richer one compensate for a weaker model?** The lecturer's view is that stronger underlying models can reduce the need for elaborate scaffolding, while a less capable model may benefit from more support. He presents the model-harness combination as a trade-off to test, and separately warns that Pi's lack of per-action safeguards can be risky depending on the application ([lecture video, 1:15:17](https://youtu.be/JC_pLC5EX_w?t=4517); [lecture video, 1:16:02](https://youtu.be/JC_pLC5EX_w?t=4562)). These are design judgments, not evidence that every stronger model needs less scaffolding, that extra scaffolding always pays off, or that task success establishes safety.

**What to carry forward:** Pi combines a model-led action loop with a small default tool set, branching history, selective context construction, skill loading, and compaction. The [lecture recap (PDF page 83)](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=83) uses it to show that an agent harness can be simple while still requiring explicit choices about context and safety.

**Learning check:** If a coding agent exposes only four default tools, why might it still need an isolated runtime? If a user branches from an earlier message, which conversation history should be included in the next model input?

## Practice connections

**Practical extension:** These firsthand accounts expose context and execution boundaries; their proposed safeguards are not guarantees from the lecture.

| Course idea | Case and evidence | Question to carry into your own system |
| --- | --- | --- |
| Preserve requirements across calls. | [A first-principles document against drift](../field-notes/first-principles-document-against-drift.md): a POC drifted into another product; the author describes check-ins, build instructions, and a per-change checker. | How does the original goal actually reach a later session, and who checks whether it still governs the work? |
| An orchestrator dispatches work to a separate worker. | [Ambiguous dispatch timeout](../field-notes/ambiguous-agent-dispatch-timeout.md): ChatGPT dispatched a task to a CLI coding agent and timed out waiting for it; private records show overlapping agent sessions, while the original caller arguments and final external result remain unverified. | Before retrying, what evidence would distinguish work not accepted from work still running? |
| Assign control decisions one step at a time. | [Fixed workflow or model decision](../field-notes/fixed-workflow-or-model-decision.md) traces a development project where intent interpretation moved to the model while code kept the write checks and users retained approval. A later experiment changed the model, checks, and limits together. | Which decision in your workflow needs interpretation, and what control must still run before execution? |

Continue with [Workflow or model decision](../PRACTICE_PATHS.md#workflow-or-model-decision) or [Context and memory](../PRACTICE_PATHS.md#context-and-memory).

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture06.pdf
