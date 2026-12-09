# Lecture 5: Frameworks and Orchestration

**Course material:** [Lecture 5 slides][lecture-slides] | [Lecture video](https://youtu.be/q0Q-Hy8TTps) | [Course schedule](https://cs329z.stanford.edu/)

**Reading time:** about 30 minutes. **Helpful first:** [Lecture 1: The agent loop](01-introduction-to-agentic-systems.md#the-agent-loop-and-its-components) and [Lecture 4: What happens in a tool call?](04-tool-use.md#what-happens-in-a-tool-call).

The six parts follow the lecture's framing, DSPy, LangGraph, open-source agent harnesses, orchestration and telemetry, and closing best practices.

<details>
<summary>How this page cites sources</summary>

Slide links below use PDF page numbers.

Spoken explanations and classroom Q&A are cited with timestamp links such as "lecture video, 12:43". These additions paraphrase the video's automatic captions, which can contain recognition errors. Each link starts near the relevant explanation; follow the discussion from that point for context. Practical extensions remain labeled separately. Descriptions of library behavior refer to the lecture's demonstrated setup, not a promise about every version or configuration.

</details>

## Part 1: What does it mean to engineer agents? (PDF pages 9-18)

### What is a framework abstracting?

The lecture begins with an analogy to using PyTorch instead of writing backpropagation by hand ([PDF pages 4-5](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=4)). A framework packages recurring work so a builder can focus on a higher-level problem. That convenience also hides some implementation details. The course's goal here is to understand the abstractions and relate them back to the underlying system designs, not to treat a framework as the definition of an agent ([PDF page 6](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=6)).

For a beginner, the useful question is: **what decision or mechanism does this framework take care of, and what remains my responsibility?** Later parts answer it for programming model calls, building agent loops, and keeping long-running work reliable.

### Three pillars of an AI system

The [three-pillars diagram (PDF pages 10-12)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=10) groups the engineering work into:

| Pillar | Examples on the slide | Question for the builder |
| --- | --- | --- |
| **Data** | Training examples, rollouts, demonstrations, human feedback | What examples or observations can we learn from and test against? |
| **System or model** | A language model, compound workflow, or agentic system | What components perform the task, and who controls their sequence? |
| **Evaluation and metrics** | Pass rate, exact match, an LLM judge, cost, latency | How will we tell whether the system works, and at what cost? |

Engineering an agent therefore involves more than choosing a model or writing prompts. The builder also decides what data to collect, how to arrange the system, and what outcomes to measure. These pillars interact: changing the workflow can change which traces are useful, and a metric can expose a failure that a fluent final answer hides. The lecture uses this framing to locate the rest of the course ([PDF page 13](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=13)).

### Where does control flow live?

The [framework landscape (PDF page 14)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=14) places systems on a spectrum according to who chooses the next step:

| Position on the slide | Where control mainly lives | Example to picture |
| --- | --- | --- |
| **Model** | The model is one component of a larger application. | Application code makes a model call and uses its output. |
| **Workflow or compound AI system** | Program logic orchestrates model calls and other components. | Code fixes the order of retrieval, checking, and response generation. |
| **Agent** | The model has more responsibility for choosing the next action in a loop. | After observing a tool result, it chooses whether and where to act next. |

This is a spectrum of **control decisions**, not a ranking of sophistication. A system can mix fixed steps with model-selected steps. The slide places model APIs on the left, DSPy and LangGraph near workflows, and coding-agent harnesses on the right as examples of the landscape; those placements are not hard limits on what each framework can build. For the fuller course distinction, see [workflows versus agents](../concepts/workflows-vs-agents.md).

![A spectrum of control flow from Model, a small part of a larger system, through Workflow or compound AI system, where logic lives in the program, to Agent, where control flow is the model's role. Example frameworks sit under each point. A reliability and observability band spans the whole spectrum.](../resources/lecture-05/control-flow-spectrum.svg)

*Redrawn from the framework landscape on [PDF page 14](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=14) and [PDF page 15](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=15), with framework names in place of the slides' logos. Page 15 adds the reliability and observability band.*

### Reliability and observability are cross-cutting

The [next landscape slide (PDF page 15)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=15) adds reliability and observability *across* the spectrum. Reliability asks whether work can keep running or recover when steps fail. Observability asks whether we can inspect what happened through traces, logs, and other records. These concerns do not disappear when a framework makes it easier to wire model calls together. The lecture returns to them in its orchestration and telemetry section.

**Classroom Q&A: Are reliability and observability separate kinds of tool?** The lecturer says the categories overlap and presents the distinction as a useful teaching taxonomy. His contrast is between surfacing a failure so a person can diagnose it and automatically handling a failure so execution can continue ([lecture video, 8:13](https://youtu.be/q0Q-Hy8TTps?t=493)). One product can do both. Automatic recovery here concerns execution failures; it should not be inferred to repair an incorrect model judgment.

The [recap (PDF page 18)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=18) ties the two views together: frameworks support different positions on the control-flow spectrum, while some tools focus on making those systems reliable and observable. The adoption examples on [PDF page 17](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=17) illustrate interest in these tools; their star counts and job listings are snapshots, not evidence that a particular framework is the right choice for a given system.

**What to carry forward:** When comparing frameworks, ask which part of the data-system-evaluation loop they help with, which control decisions they encode, and how you will observe and recover from failures. Framework choice follows the system's needs; it does not replace those design decisions.

**Learning check:** Suppose code always chooses the next check after an alert, while a model explains the check results. Where does most control flow live? What data would you collect to improve the system, and what would you measure to tell whether it improved?

## Part 2: DSPy - signatures, modules, and optimizers (PDF pages 19-51)

Part 1 asked where the control decisions live. DSPy lets a builder express a language-model program in reusable pieces. The lecture's [three-part overview (PDF page 22)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=22) is a useful map:

| Piece | Beginner's question | Role in the lecture |
| --- | --- | --- |
| **Signature** | What goes in, and what should come out? | Names and describes the input and output fields of an LM task. |
| **Module** | How should that task be carried out? | Runs a signature with a strategy and can compose multiple calls with program logic. |
| **Optimizer** | How can the program improve on examples? | Uses training data and a metric to tune prompts or, in some setups, model weights. |

### Signatures: describe the task

The simplest example declares `message -> response`, then passes that signature to `dspy.Predict` ([PDF page 25](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=25)). The string tells DSPy which field is the input and which is the output; the predictor supplies a way to run it. A sentiment example first asks for `message -> sentiment`, but its outputs use inconsistent capitalization. A typed version restricts the label to `positive`, `negative`, or `neutral` and adds a numeric confidence field ([PDF pages 26-27](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=26)).

The more realistic `ExtractEvent` signature uses an email as input and optional event name, date, start time, and duration as outputs ([PDF page 28](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=28)). A class makes the fields and their descriptions easier to see than a short string. **A declared output type or format is a contract to aim for, not proof that the extracted value is correct or that an action should run.** The calendar example later makes that distinction important.

**Classroom Q&A: What actually turns a signature into a prompt and enforces its format?** The lecturer introduces DSPy *adapters*: they format the declared fields into model instructions and parse and validate the response. He later clarifies that this signature-to-prompt conversion is deterministic code, not another LLM inventing a prompt ([lecture video, 12:43](https://youtu.be/q0Q-Hy8TTps?t=763); [lecture video, 19:52](https://youtu.be/q0Q-Hy8TTps?t=1192)). Asked what happens when the model does not comply, he describes a chat-adapter path with a JSON-adapter fallback, followed by an error if the output still cannot be handled ([lecture video, 15:18](https://youtu.be/q0Q-Hy8TTps?t=918)). This is not an unlimited retry-until-correct guarantee, and successful parsing still does not establish factual correctness.

**Classroom Q&A: If an email contains two dates, how does the model know which one to extract?** A field name such as `date` and its type provide only a limited task description. The lecturer suggests adding field descriptions and task instructions in the signature class's docstring, which DSPy uses as instructions. A rule for choosing among dates must be specified if it matters ([lecture video, 17:03](https://youtu.be/q0Q-Hy8TTps?t=1023)). His advice is to state essential requirements before letting an optimizer refine the wording ([lecture video, 18:37](https://youtu.be/q0Q-Hy8TTps?t=1117)). Handwritten prompts remain possible: the optimizer is optional, and can start from the instructions the builder supplies ([lecture video, 40:00](https://youtu.be/q0Q-Hy8TTps?t=2400)).

### Modules: choose a strategy and compose calls

`dspy.Predict(ExtractEvent)` and `dspy.ChainOfThought(ExtractEvent)` can work toward the same output contract with different inference strategies ([PDF pages 28 and 30](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=28)). The signature answers *what* the task is; the module contributes *how* to attempt it. The lecture then defines a second signature for choosing an emoji from an event name ([PDF page 31](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=31)).

In `UpdateCalendarFromEmail`, a Python module composes these two LM calls with deterministic control flow ([PDF pages 32-34](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=32)):

1. Extract event details from the email.
2. If essential fields are missing, return a no-event result.
3. Otherwise choose an emoji, call the calendar tool, and return the result.

This is a *workflow*: Python decides the sequence and the no-event branch, while model calls fill particular fields. The slide's calendar view shows the effect of a tool call; the signature alone does not authorize or verify that side effect. A production integration would still need its own value checks and permission policy. See [tool interfaces and execution boundaries](../concepts/tool-interfaces-and-execution-boundaries.md) for those separate responsibilities.

### Optimizers need data and a metric

The demo prepares 50 labeled emails, shuffles them, and uses 30 for training and 20 for testing ([PDF pages 37-38](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=37)). Its metric returns a passing score only when the predicted **date, start time, and duration** all match the gold values; it also returns feedback describing mismatches ([PDF page 39](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=39)). The event name is part of the extraction task but is *not* checked by this metric. A perfect score on this metric therefore does not establish perfect event extraction or correct calendar actions.

The slides first score an untuned small model at 55% on the 20-example test set. They then compile it with `dspy.GEPA`, using the training set, the metric, and a separately specified reflection model. The displayed score rises to 100% on that same test set ([PDF pages 40-43](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=40)). In this demo the [inspected artifact (PDF page 44)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=44) is revised instructions, not a claim that the small model's weights changed. The result illustrates what optimizing *for a specified metric* can do on this example; 20 test cases do not establish general performance on every email or downstream action.

**Classroom Q&A: What does optimization cost, and why did the demo finish so quickly?** The lecturer says the live run reuses cached results; an uncached optimization would take longer. Asked for token usage, he explicitly does not know this run's exact count and says cost depends on the optimization budget ([lecture video, 31:38](https://youtu.be/q0Q-Hy8TTps?t=1898); [lecture video, 32:28](https://youtu.be/q0Q-Hy8TTps?t=1948)). Later he explains that matching model calls can reuse disk-cached responses, while fresh uncached runs need not produce the same optimized prompt ([lecture video, 33:50](https://youtu.be/q0Q-Hy8TTps?t=2030)). The short displayed runtime is therefore not a measured cold-run latency or token budget, and cached repetition is not evidence of repeatability across fresh model calls.

**Classroom Q&A: Can prompt optimization overfit?** Yes. The lecturer says train/dev/test discipline still applies even when instructions, rather than weights, are optimized. In this demo, optimization uses the training emails and the reported 100% is on the held-out test emails. He also notes that the resulting prompt contains no examples, although other DSPy optimizers can optimize in-context demonstrations ([lecture video, 33:04](https://youtu.be/q0Q-Hy8TTps?t=1984)). A held-out result on this small example does not remove the need to test broader inputs.

**Classroom Q&A: What if the optimizer writes a strange prompt?** The lecturer recalls an older math-optimization example that produced an elaborate fictional role. He treats that as an anecdote, then emphasizes whether the data and metric capture the intended task: an unusual prompt can score well on a meaningful evaluation, while a weak or exploitable evaluation can reward the wrong behavior ([lecture video, 34:21](https://youtu.be/q0Q-Hy8TTps?t=2061)). Prompt readability alone cannot establish quality; neither can a high score on an inadequate metric.

### Agent modules are another way to fulfill a signature

The lecture finishes with `dspy.ReAct`, which receives a task contract and tools for a calendar request, and `dspy.RLM`, which works through a long inbox to answer a question ([PDF pages 45-50](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=45)). The [summary (PDF page 51)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=51) groups these with `Predict`, `ChainOfThought`, and other modules. The point is that a signature can be fulfilled by a simple prediction, a multi-call program, or a tool-using agent; the chosen module changes the control behavior and cost.

[![Recursive Language Model treats a long prompt as an environment, uses code to inspect it, and delegates subtasks to recursive model calls](../resources/lecture-05/rlm-figure-2.png)](../resources/lecture-05/rlm-figure-2.png)

*Figure 2 from [Recursive Language Models](https://arxiv.org/abs/2512.24601) by Alex L. Zhang et al., also shown on [slide 50](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=50). Cropped from the paper; [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).*

**Classroom Q&A: Does the RLM read the whole inbox in its model context?** The lecturer clarifies that the inbox is available as a variable in a code-execution environment. The model can write code to inspect that variable, for example searching for the building name, instead of receiving every email directly in its token context ([lecture video, 39:14](https://youtu.be/q0Q-Hy8TTps?t=2354)). The lecture's 50-email demo is small enough that it does not itself establish performance beyond a normal context window; the point is the different interface to the input ([lecture video, 38:00](https://youtu.be/q0Q-Hy8TTps?t=2280)). The search operation he mentions is an illustration of what the model could do, not a verified execution trace of this run.

**What to carry forward:** DSPy separates the task contract, execution strategy, and optimization objective. It can help compose or tune an LM program, but the builder still owns the data, metric, action validation, and approval boundaries. See [LM programs and metric-driven optimization](../concepts/lm-programs-and-optimization.md) for the reusable idea.

**Learning check:** If the calendar extractor gets every date, start time, and duration right but invents event names, what would the slide's metric report? What would you change before using that metric to optimize a calendar-writing workflow?

## Part 3: LangGraph - state, nodes, and edges (PDF pages 52-77)

DSPy described a model task through signatures and modules. LangGraph gives the builder a different way to express the *control flow* around model calls: a graph whose steps read and update shared state. The [progressive diagram (PDF pages 53-58)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=53) introduces its pieces one at a time:

| Piece | Beginner's picture | Role in the graph |
| --- | --- | --- |
| **State** | A shared workspace | Carries values that later steps need, such as the input email and extracted details. |
| **Node** | A step in the workflow | Reads the current state, performs work, and returns the fields it changed. |
| **Edge** | A route between steps | Determines which node runs next; a conditional edge can branch based on state. |
| **Start / End** | Entry and exit points | Mark where execution begins and where a path finishes. |

The diagram calls state a shared object that the graph modifies. In the backup code, a node returns a *partial update* such as `{"details": ...}`; it need not construct an entirely new state each time ([PDF pages 62-64](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=62)). The first graph is deliberately small: `START -> extract -> END`. Its state holds the email and the extracted event details. The `extract` node calls a model configured for structured `ExtractEvent` output, and the compiled graph returns both the original email and the new details ([PDF pages 61-65](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=61)). As in the DSPy example, a structured result gives downstream code named fields; it does not prove their values are correct.

**Classroom Q&A: Who has to define the graph? Can nodes use different models?** The lecturer distinguishes the builder using LangGraph from the person using the resulting application. The builder defines the graph; the end user supplies inputs without editing its nodes or edges ([lecture video, 47:07](https://youtu.be/q0Q-Hy8TTps?t=2827)). In a later exchange, he confirms that different nodes can use different models because the work inside a node is code the builder supplies ([lecture video, 53:41](https://youtu.be/q0Q-Hy8TTps?t=3221)). The graph organizes that work; it does not automatically choose the graph structure or a model for every node.

### A conditional calendar workflow

The slides extend that graph with `pick_emoji` and `add_to_calendar` nodes ([PDF pages 66-70](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=66)). After extraction, a Python routing function checks whether the event has a name, date, and start time. The route is:

```text
START -> extract -> missing required fields? -> END
                 -> fields present? -> pick_emoji -> add_to_calendar -> END
```

The first path stops without writing a calendar event. The second asks a model to choose an emoji and then calls the calendar tool. The [two runs (PDF page 71)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=71) show an appointment taking the second path and a non-event email taking the first. The no-event result has no `status` field because that branch never writes one; callers must handle both possible output shapes. The calendar view on [PDF page 72](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=72) shows the side effect of the event path.

**Who chooses the next step?** In this graph, Python decides whether to continue after extraction. A model supplies details and an emoji, but it does not choose the route. It is a workflow built with LangGraph, not automatically an agent because a graph library is present. The route checks that fields are present; whether their *values* are correct and whether the calendar write is permitted remain separate concerns.

### An agent loop uses a different edge decision

The [agent diagram (PDF page 58)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=58) uses state that can include message history, plus a loop between an LLM node and a tools node. After each model step, the system either follows a requested tool call and returns its observation to the model, or ends. Here the model's output helps determine which route is taken. This is the control-flow distinction introduced in [Part 1](#where-does-control-flow-live) and [workflows versus agents](../concepts/workflows-vs-agents.md).

![Two LangGraph graphs under shared state. Left, the calendar workflow: START, extract, then either straight to END when fields are missing or pick_emoji, add_to_calendar, END; Python's route function picks the branch. Right, the agent loop: START, then an LLM node that either sends a tool call to the tools node, which returns an observation, or goes to END; the model's output picks the route.](../resources/lecture-05/langgraph-workflow-vs-agent.svg)

*Redrawn from the calendar graph on [PDF page 70](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=70) and the agent outline on [PDF page 58](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=58).*

The backup demo creates a prebuilt tool-using calendar agent with `create_agent` imported from `langchain.agents` ([PDF pages 73-75](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=73)). This is different from manually adding each node to `StateGraph` in the earlier calendar workflow. The example shows what the prebuilt agent *does*, not a requirement that every graph use that helper or that a model may execute every available action without validation or approval. The slide snippets document the lecture's example; library interfaces may evolve.

**Practical extension:** The [Gemini LangGraph research-loop field note](../field-notes/gemini-langgraph-research-agent.md) traces an open-source graph where a model judges whether evidence is sufficient, while code defines the search loop and its maximum number of iterations. It is an implementation study, not an example from the lecture slides.

### Recap: DSPy, LangGraph, and LangChain

The [recap (PDF pages 77)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=77) contrasts the main abstractions of DSPy and LangGraph: DSPy emphasizes signatures, modules, and optimization against a metric; LangGraph emphasizes state, nodes, and edges. Both can compose model calls with program logic. Neither chooses the right control boundary or evaluation target for the builder.

**Classroom Q&A: Should structured-output consistency decide between them?** Asked which framework to use for a large data-processing task needing consistent output, the lecturer says both support structured formats. He instead points to orchestration needs as a reason to consider LangGraph, and suggests putting DSPy calls inside graph nodes when prompt optimization is useful ([lecture video, 52:37](https://youtu.be/q0Q-Hy8TTps?t=3157)). This is advice about their different emphases, not a measured scaling comparison or a requirement to combine the libraries.

**Practical extension:** This restaurant analogy reviews DSPy and LangGraph and adds LangChain for context. It supplements the lecture and does not appear in the slides.

| Framework | Restaurant analogy | In an AI system |
| --- | --- | --- |
| **[LangChain](https://docs.langchain.com/oss/python/langchain/overview)** | Equip the kitchen with tools and standard ways to use them, including a ready-made routine for handling orders. | Connect models and tools, and assemble agents using a prebuilt model-and-tool loop. |
| **[DSPy](https://dspy.ai/)** | Write reusable recipes, then test and improve them against a tasting score. | Define model tasks through input/output signatures, implement them with modules, and optionally optimize their instructions or examples against a metric. |
| **[LangGraph](https://docs.langchain.com/oss/python/langgraph/overview)** | Coordinate an order through the kitchen, tracking progress and routing it between stations. | Define steps and routes, carry shared state, and coordinate execution, including branches, loops, and pauses. |

**The boundaries overlap.** LangChain and DSPy both support model calls, structured outputs, and tool-using agents. LangChain's prebuilt agents run on LangGraph, while LangGraph can also be used directly without LangChain. The analogy describes their emphasis, not an exclusive division of capabilities.

For the calendar example, a LangGraph workflow could call a DSPy module to extract event details, validate them, pause for approval, and then use a LangChain tool to create the event. This illustrates how they can fit together; it is not a combined implementation demonstrated in the lecture, and using all three is optional.

**What to carry forward:** A graph makes state and routing explicit. Inspect each branch to see who chooses it, which fields it writes, what side effects it can trigger, and how those effects are checked. A fixed graph can implement a workflow, while a model-tools loop can implement an agent.

**Learning check:** In the calendar graph, what happens after extraction if the start time is missing? If the extracted start time is present but wrong, will the conditional edge catch that error? Who decides whether the prebuilt agent calls a calendar tool?

## Part 4: Open-source agent harnesses (PDF pages 78-89)

The [harness diagram (PDF page 80)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=80) returns to Lecture 1's agent loop: a model observes an environment, can use tools and memory, and produces actions. A *harness* is the surrounding software that makes this loop run. It determines which tools are available, what history the model sees, how commands execute, and when the run continues or stops. The [design questions (PDF page 81)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=81) are about tools, memory, context management, and execution; the tradeoffs include task success, cost, latency, and user control.

### Four different design choices

The following are snapshots **as described by the lecture slides**, not a current feature comparison or a ranking of the projects.

| Harness | Choices emphasized in the lecture | Consequence to consider |
| --- | --- | --- |
| [Mini SWE-Agent (PDF page 82)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=82) | A single bash tool, linear message history, and a separate subprocess for each action. | The loop is small and easy to inspect; a shell session's state does not carry between commands. |
| [OpenHands (PDF page 83)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=83) | Each step is stored as an event; messages are rebuilt from events. A persistent tmux terminal carries shell state, and repeated identical action/result pairs trigger a stop. | Persistent execution helps multi-command tasks, while the event log and repeat detector support inspection and stopping. |
| [Pi Agent (PDF page 84)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=84) | Four tools (read, write, edit, bash), a short system prompt, and tree-shaped history that can branch from an earlier message. The slide says it has no built-in permission system, plan mode, or subagent tool. | A small tool surface and branchable history keep the interface simple; access control must come from how it is launched. |
| [OpenClaw (PDF page 85)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=85) | A long-lived Gateway, scheduled heartbeat turns, Markdown files injected as identity and memory, and a background memory-consolidation job. | A continuously running assistant needs explicit choices about when to wake, when to stay silent, and what to retain. |

The examples differ even though each can put an LLM in a loop. For instance, a persistent shell lets `cd` or environment variables affect later commands; independent subprocesses do not preserve that shell state. Likewise, a linear message list, event log, and branchable history offer different ways to reconstruct or revisit what happened. These are *system behaviors*, not properties of the model weights.

### The harness can change the result

The [Terminal-Bench 2 chart (PDF page 86)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=86), credited in the slide to [Arena's harness comparison](https://arena.ai/blog/coding-agents-harness-tax), compares several Claude models inside Pi, Codex, and Claude Code. For a given model, the plotted success rate and cost per rollout vary by harness. For example, Claude Fable 5 is shown at 71.1%, 72.2%, and 75.6% success across those three harnesses, with different costs. The ordering is not the same for every model: the Claude Opus 4.8 row shows Pi and Codex tied at 72.2% and Claude Code at 68.9%. Read this as evidence that the *model-plus-harness* matters for the measured task, not as a universal winner or a prediction for a different workload.

### A harness can itself be an optimization target

The [meta-harness loop (PDF page 87)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=87), credited to [the Meta-Harness paper](https://arxiv.org/pdf/2603.28052), proposes harness code, evaluates it with a model on tasks, and stores code, traces, and scores for the next proposal. The [following slide (PDF page 88)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=88) reports improvements in that paper's text-classification and TerminalBench-2 experiments. The useful idea is broader than those particular scores: tool interfaces, prompts, history handling, and execution policies are design variables that can be tested. A changed harness still needs evaluation on the tasks and constraints you actually care about.

[![Meta-Harness loop proposes harness code, evaluates the harness with an LLM on tasks, and stores code and traces for the next proposal](../resources/lecture-05/meta-harness-figure-2.png)](../resources/lecture-05/meta-harness-figure-2.png)

*Figure 2 from [Meta-Harness](https://arxiv.org/abs/2603.28052) by Yoonho Lee et al., also shown on [slide 87](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=87). Cropped from the paper; [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).*

**Spoken comparison caveat:** The lecturer cautions that optimizing a harness for a particular benchmark and comparing it with a general-purpose coding harness can be an uneven comparison. The systems were designed and optimized for different scopes ([lecture video, 1:00:28](https://youtu.be/q0Q-Hy8TTps?t=3628)). His point limits how broadly to interpret the result; it does not establish that test examples were used for training. A task-specific improvement should be evaluated as such, rather than presented as universal superiority over a general assistant.

**What to carry forward:** Compare harnesses by their tool surface, state and history, execution environment, stopping rules, and permission boundaries. Evaluate those choices alongside model choice, using success, cost, latency, and user control for your own tasks. See [agent harness design](../concepts/agent-harness-design.md) for the comparison checklist.

**Learning check:** If the same model succeeds in one coding harness but repeatedly fails in another, what differences in tool access, shell persistence, history, or stop behavior would you inspect before changing the model?

## Part 5: Orchestration and telemetry (PDF pages 90-122)

The [lecture's motivation (PDF pages 92-93)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=92) is that longer-running agents need reliable infrastructure and records that help people debug what happened. Two concerns are related but distinct:

| Concern | Question it answers | Examples in this section |
| --- | --- | --- |
| **Orchestration and durability** | Can a multi-step run continue after a failure or wait? | Persisted workflow history, activity retries, durable timers. |
| **Telemetry and observability** | Can we see what ran, how long it took, and where it failed? | Execution timelines, model-call inputs and outputs, latency and cost views. |

**Spoken chart clarification: Whose time is on the task-duration axis?** The lecturer calls out that the motivating chart measures **human task time**, not how long an agent actually ran ([lecture video, 1:02:26](https://youtu.be/q0Q-Hy8TTps?t=3746)). It describes the duration of work for a human; it should not be read as a measurement of the model's wall-clock runtime. The lecture uses the trend to motivate reliable infrastructure for increasingly demanding tasks, not to supply an agent-runtime estimate.

### Temporal: keep progress outside a single process

The [Temporal execution diagram (PDF pages 95-98)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=95) separates **activities**, the units of work that can fail, from a **workflow**, which links them together. Workers execute workflow and activity tasks. The server holds task queues and execution history, so the run's progress is not solely in a worker's memory. For the calendar example, think of it as:

```text
email -> extract event -> [no event: finish]
                       -> select emoji -> add to calendar -> finish
```

![Temporal's execution model. On the client side, a workflow links activities (extract, emoji, calendar) that can fail, and activity workers and workflow workers run them. On the server side, a task queue holds an activity queue and a workflow queue, and execution history and state are kept in storage.](../resources/lecture-05/temporal-execution-model.svg)

*Redrawn from the execution diagram on [PDF page 98](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=98). The slide's activities are unlabeled; the labels here follow the calendar example.*

The [backup demo (PDF pages 101-104)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=101) reuses the earlier DSPy extraction and emoji modules as activities and puts the same conditional sequence into a Temporal workflow. The workflow sets a one-minute activity timeout and a retry policy of at most five attempts. A worker registers the workflow and activities on a task queue; the client starts two runs, one that adds an event and one that finds no event. This is still the fixed calendar **workflow** from Parts 2-3. Temporal adds durable execution around it; it does not make the model choose the next node.

**Why keep the workflow code deterministic?** Temporal may replay it from the recorded history when a worker resumes. The workflow should make the same scheduling decisions on replay; model calls, external API calls, and other unpredictable I/O belong in activities. Completed activity results come from history during replay, rather than re-running those activities just to reconstruct workflow state. [Temporal's workflow documentation](https://docs.temporal.io/workflow-definition) explains this constraint; the lecture's code comments call it out on [PDF page 102](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=102).

### Retries and waits solve different failures

The [flaky-activity demo (PDF pages 107-111)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=107) makes emoji selection fail twice, then succeed on its third attempt. The calendar event is added after that success. The example illustrates retrying a failed *activity* without starting the whole workflow from scratch. A retry policy helps with transient failures; it does not make an incorrect model interpretation correct. For external writes such as `add_to_calendar`, a timeout or lost acknowledgment can leave the caller unsure whether the side effect happened. Design those activities to be idempotent or use an external deduplication key, so a retry cannot create an unwanted duplicate. This is an engineering implication of retries, not a guarantee made by the slide's tiny calendar implementation; see [Temporal's idempotency guidance](https://docs.temporal.io/glossary#idempotency).

The [timer demo (PDF pages 113-117)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=113) starts a reminder workflow that runs a child calendar workflow, then waits on `workflow.sleep`. The worker is stopped during the wait; the workflow remains running. When a worker returns, the reminder finishes, and the earlier model steps are not called again merely to recover the workflow. That is the value of a durable wait: the process need not stay alive for the entire delay.

![Two timelines. Top: extract_event succeeds, select_emoji fails twice and succeeds on the third attempt, then add_to_calendar runs. Bottom: the workflow runs the calendar step, then sleeps while still running; the worker stops during the sleep and comes back, and the workflow finishes.](../resources/lecture-05/temporal-retries-and-timers.svg)

*Drawn for this guide from the flaky-activity demo ([PDF pages 107-111](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=107)) and the timer demo ([PDF pages 113-117](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=113)). Bar lengths are not to scale.*

### What telemetry shows

The Temporal [execution timelines (PDF pages 106, 111, and 117)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=106) make the activity sequence, retry attempts, and wait visible. The lecture also shows [MLflow (PDF page 119)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=119) for a model call's inputs and outputs, [LangSmith (PDF page 120)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=120) for runs, latency, and feedback filters, and [Langfuse (PDF page 121)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=121) for usage, cost, traces, and scores. These are examples of views, not a requirement to adopt all three tools. A trace explains *what happened*; an evaluation still has to decide whether the resulting recommendation or action was *good*. See [evaluating long-running agent tasks](../concepts/evaluating-long-running-agents.md#telemetry-is-not-evaluation) for how an unattended job can report success while producing nothing useful.

**What to carry forward:** The lecture's recap pairs the two: orchestration "keeps agents reliable," and observability "enables debugging and monitoring" ([PDF page 122](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=122)). Durable orchestration protects progress across retries and long waits. Telemetry lets you inspect calls, timing, state, and failures. Neither replaces domain-specific validation, safe handling of repeated side effects, human approval, or evaluation of answer quality. See [durable execution and retries](../concepts/durable-execution-and-retries.md) for the replay/retry distinction.

**Learning check:** A calendar activity times out just after it writes an event. What can a retry do, and how would you prevent a duplicate? Separately, if a worker stops during a reminder's wait, what lets the run continue when a worker returns?

## Part 6: Best practices and challenges (PDF pages 123-132)

The lecture closes with an engineering cycle: **build -> run -> evaluate -> improve**, then repeat ([PDF page 130](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=130)). The point is to let observed failures and task results justify the next design change, rather than assuming a more elaborate framework will help.

### Start with the simplest control flow that fits

The [keep-it-simple slide (PDF page 124)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=124) revisits the model-to-workflow-to-agent spectrum from Part 1. If code already knows the sequence, a workflow may be enough. When the model does need to choose actions, the builder still has to decide which tools it may use. With sufficient data, end-to-end model optimization is another possible path. These are alternatives to test against the task, not stages every system must pass through.

### Make failures visible and recoverable

The [failure slide (PDF page 125)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=125) calls for traces of model calls, tool calls, state changes, and errors, plus timeouts, retry limits, execution budgets, logs, and system monitoring. A trace helps locate a failure: did the model choose the wrong tool, did a tool fail, did state change unexpectedly, or did the final answer misread correct evidence? Recovery needs its own policy; an error shown to the agent can sometimes support a retry, but repeating an unsafe action without a limit or a duplicate-action guard can make matters worse. The [Shepherd figure (PDF page 126)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=126) illustrates a meta-agent observing an agent run and potentially reverting or forking it. That is one research example of intervention, not a requirement to add a second agent to every workflow.

### Evaluate the task you actually have

The [evaluation slides (PDF pages 127-128)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=127) emphasize representative tasks, edge cases, failures, and metrics such as accuracy, cost, and latency. A standard coding benchmark is useful when studying a general coding agent or harness; it may say little about an operational alert workflow. Build a domain evaluation around the decisions and consequences your system faces. A high score on a narrow metric still leaves anything outside that metric unmeasured, as the DSPy calendar example in [Part 2](#optimizers-need-data-and-a-metric) showed. See [evaluating long-running agent tasks](../concepts/evaluating-long-running-agents.md#count-attempts-not-only-outcomes) for measures to record when a task retries, waits, or runs for hours.

### Understand the abstractions you adopt

The [limitations slide (PDF page 129)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=129) warns that frameworks can hide system details and add dependencies. When a run fails, inspect the actual prompt or state supplied to the model, the tool inputs and outputs, routing, retries, and approval boundary. Knowing the framework's name is not enough to diagnose behavior. The [recap (PDF page 130)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=130) combines this with the other principles: justify complexity, design for recovery, and use evidence to assess quality, cost, and latency.

**What to carry forward:** Choose a control structure that fits the task, make each consequential step inspectable and recoverable, and evaluate on representative domain cases. Improve the measured failure before adding another layer of abstraction.

**Learning check:** An alert workflow uses the correct queries and valid action parameters but gives a confident recommendation that the evidence does not support. Which trace would you inspect, which evaluation check is missing, and would a different framework alone fix the problem?

<a id="practical-connection-a-langgraph-alert-workflow"></a>
<a id="practical-connection-the-alert-investigation-harness"></a>
<a id="practical-connection-the-alert-workflow"></a>

*Links to the alert-workflow sections that used to be in this note arrive here. The case itself is in the [alert-investigation field note](../field-notes/alert-investigation.md).*

## Practice connections

**Practical extension:** These cases draw on firsthand operational accounts and a contributor's controlled prompt change in a synthetic evaluation.

| Course idea | Case and evidence | Question to carry into your own system |
| --- | --- | --- |
| Make failures visible, including missing evidence. | [Silent enrichment failures](../field-notes/silent-failures-in-a-bug-fixing-pipeline.md): a private permissions incident returned empty context while the surrounding pipeline kept running. | Which signal distinguishes a healthy empty lookup from evidence that could not be read? |
| Telemetry and evaluation answer different questions. | [Testing a non-deterministic agent](../field-notes/testing-non-deterministic-agents.md): a production account documents call/trace graders and a remaining final-state verification gap. | Could valid calls and grounded narration still describe an action on the wrong account? |
| Check that a task's instructions can be satisfied together before scoring compliance. | [Instruction conflict in evaluation](../field-notes/instruction-conflict-in-evaluation.md) reports a synthetic delegation test where narrowing one conflicting instruction changed which behavior the runner observed. Some failures persisted on the same skill version. | What one instruction would you change and rerun to distinguish a conflicting task from a failure to follow the skill? |
| A harness swap also tests the system around it. | [Changing the agent harness and model](../field-notes/agent-owns-one-step-parser-pipeline.md#changing-the-agent-harness-and-model-as-an-unplanned-stress-test): after a parser-writing pipeline moved from Claude Code to Pi on a different model, four failures in three days exposed dependencies in the surrounding pipeline, including a plugin-registration step that only a skill document described, not the prompt, and a gateway bug that dropped the arguments of parallel tool calls; harness and model changed together. | Which assumptions in your pipeline would break if the harness or model changed tomorrow? |

Continue with [Checks and outcomes](../STUDY_GUIDE.md#checks-and-outcomes).

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture05.pdf
