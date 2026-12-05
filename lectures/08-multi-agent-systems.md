# Lecture 8: Multi-Agent Systems

**Course material:** [Lecture 8 slides][lecture-slides] | [Lecture video](https://www.youtube.com/watch?v=TlX_ft_PQIM) | [Course schedule](https://cs329z.stanford.edu/)

**Reading time:** about 50 minutes. **Helpful first:** [Lecture 6, Part 1: Workflows versus agents](06-agent-design-patterns-and-scaffolds.md#part-1-workflows-versus-agents-pdf-pages-1-12).

The six parts follow the [lecture agenda on PDF page 6](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=6): single versus multi-agent systems, orchestration, communication, coordination, failures, and an optional engineering-swarm case study. All six parts are drafted below.

Related concept guides: [workflows versus agents](../concepts/workflows-vs-agents.md); [agent harness design](../concepts/agent-harness-design.md); [evaluating tool use](../concepts/evaluating-tool-use.md).

Lecture 8 concept guides: [multi-agent orchestration](../concepts/multi-agent-orchestration.md); [communication and delegation](../concepts/agent-communication-and-delegation.md); [shared state and task ownership](../concepts/shared-state-and-task-ownership.md); [workspace isolation and integration](../concepts/workspace-isolation-and-integration.md); [coordination failures](../concepts/multi-agent-coordination-failures.md).

<details>
<summary>How this page cites sources</summary>

Slide links below use PDF page numbers.

Spoken explanations and classroom Q&A below are paraphrased from the video's automatic captions, which can contain recognition errors. Timestamp links start near the relevant discussion; follow it from that point for context. Practical extensions remain labeled separately, and the lecturer's opinions are distinguished from reported findings.

</details>

## Part 1: Single vs. multi-agent systems (PDF pages 7-15)

### What changes when we add another agent?

Earlier lectures introduced models, compound systems, workflows, and agents. The [complexity diagrams on PDF pages 8-9](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=8) extend that picture to a **multi-agent system (MAS)**. The lecture defines it as multiple agents working toward a shared task ([PDF page 10](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=10)). A **single-agent system (SAS)** keeps the work within one agent loop.

For a beginner, think about who owns the next decision. One agent can inspect evidence, choose tools, and revise its approach across many steps. A multi-agent system distributes responsibilities across agents that contribute to the overall task. The agents can use the same underlying model; different model names are not what makes the system multi-agent. This applies the earlier [workflow-versus-agent distinction](../concepts/workflows-vs-agents.md) to the lecture's definition.

Designing the team adds three questions ([PDF page 10](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=10)):

| Design concern | Beginner's question | Covered later |
| --- | --- | --- |
| **Orchestration** | Who delegates work and decides what happens next? | Part 2 |
| **Communication** | How do agents exchange information? | Part 3 |
| **Coordination** | Who owns each task, workspace, and shared resource, and how are dependencies handled? | Part 4 |

### What multiple agents can help with

The [benefits on PDF page 11](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=11) concern how work, information, and responsibility are distributed:

| Benefit | What changes |
| --- | --- |
| **Parallel execution** | Separable subtasks can progress concurrently. |
| **Specialization** | Instructions, models, and tools can be tailored to different responsibilities. |
| **Focused context** | Each agent receives information relevant to its task instead of the whole team's working material. |
| **Broader exploration** | Agents can investigate different sources, hypotheses, or solution approaches. |

These are opportunities, not guarantees of a better result. In particular, specialization does not require multiple agents: the [comparison on PDF page 15](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=15) also allows a single agent to switch strategies and tools.

### What the team costs

The [drawbacks on PDF page 12](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=12) explain why adding agents can make a task harder:

- **Coordination overhead:** Delegating, messaging, and integrating results take time and tokens.
- **Information loss:** A handoff may omit evidence or constraints the next agent needs.
- **Conflicting actions:** Agents may duplicate work, break commitments, or overwrite changes.
- **Error propagation:** One agent's mistaken result can mislead the others.
- **Engineering complexity:** More roles, prompts, interfaces, and interactions need maintenance and debugging.

The useful comparison is the benefit of distributing the work against the cost of keeping that work coherent. A task that requires many tightly dependent decisions may gain little from dividing it among agents.

### More agents do not guarantee better performance

The chart on [PDF page 13](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=13), credited to *Towards a Science of Scaling Agent Systems* by Kim et al., compares single-agent and several multi-agent architectures across models. Some multi-agent configurations outperform the single-agent configuration; others perform worse. The plot supports a task- and configuration-dependent comparison, rather than a universal rule that adding agents improves performance.

[![Lecture chart comparing single-agent and multi-agent performance across model families; the relative benefit varies with the model and architecture](../resources/lecture-08/single-vs-multi-agent-performance.png)](../resources/lecture-08/single-vs-multi-agent-performance.png)

*Chart cropped from [Lecture 8, PDF page 13](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=13). The slide credits [Kim et al., Towards a Science of Scaling Agent Systems](https://arxiv.org/abs/2512.08296). The comparisons shown are results from that study, not measurements of this wiki's examples.*

### When should we use one agent or several?

The recommendation on [PDF page 14](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=14) is to start with a strong single-agent baseline, add agents for a specific purpose, and measure whether their contribution outweighs coordination costs.

| Prefer a single-agent system when... | Try a multi-agent system when... |
| --- | --- |
| Steps depend heavily on one another. | Subtasks can progress with limited synchronization. |
| Decisions need tightly shared state and common context. | Information can be divided into focused working contexts. |
| One agent already meets quality, cost, and latency goals. | Agents can own separate contributions that can be integrated. |
| | Parallel work, specialization, or separate review addresses a measured bottleneck. |

**Does running several tools at once make a system multi-agent?** No. The [comparison on PDF page 15](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=15) distinguishes concurrent tool calls within a single agent from concurrent agent workflows. Several tool calls can still be selected and interpreted by one decision-making loop. Separate agent workflows add their own working contexts and coordination interfaces.

**Classroom Q&A: how sharp is that boundary?** Asked to distinguish this from the previous lecture's parallelization patterns, the lecturer calls the boundary fuzzy. His working distinction is between one main execution thread dispatching parallel work and several agents maintaining their own contexts and ongoing control flow. A parallel model call alone does not settle the classification; inspect who keeps making decisions ([lecture video, 7:13](https://youtu.be/TlX_ft_PQIM?t=433)).

**Classroom Q&A: does fan-out reduce cost?** A student points out that each new agent may reload context. The lecturer adds that workers also spend effort inspecting files and reconstructing background, and clarifies that a single agent exceeding the cost budget is generally not a reason to add agents. He expects multi-agent designs to be more expensive in typical cases. Faster parallel execution and lower total spend are different goals ([lecture video, 14:09](https://youtu.be/TlX_ft_PQIM?t=849)).

### Practical extension: compare two coding tasks

These examples apply the lecture's criteria; they are not additional slide examples or measured results.

- **One tightly coupled bug:** A fix depends on following one request through the UI, API, and database. A single agent may benefit from keeping that causal chain in one working context. Calling several diagnostic tools concurrently would still be compatible with a single-agent design.
- **Several separable investigations:** Before a migration, agents could independently investigate API compatibility, database changes, and client behavior. Separate contexts and parallel work may help, provided someone integrates the findings and handles cross-cutting dependencies.

The test is whether the division solves an observed problem. A team still needs a way to share important findings, assign ownership, and verify the integrated result; the later parts examine those mechanisms.

**What to carry forward:** Multiple agents offer ways to distribute work, context, and responsibility. They also add coordination costs and new failure modes. Choose the simplest arrangement that meets the task's needs, and measure the effect of adding agents.

**Learning check:** One agent launches three log queries concurrently, reads all results, and chooses the next action. Is that a multi-agent system? For a different task, what would make three independent agent investigations useful, and what evidence would you collect before keeping that design?

## Part 2: Multi-agent orchestration patterns (PDF pages 16-29)

### Who organizes the team?

Part 1 asked whether a task benefits from multiple agents. **Orchestration** asks how to organize those agents once we choose to use them. The [overview on PDF page 17](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=17) introduces four patterns, distinguished by how work and intermediate information move through the team.

| Pattern | How work is organized | How intermediate findings move |
| --- | --- | --- |
| **Independent** | Agents work separately; a final aggregator combines or selects their outputs. | Workers do not exchange intermediate findings. |
| **Centralized (orchestrator)** | An orchestrator delegates work, receives results, and decides the next steps. | Through the orchestrator. |
| **Decentralized (swarm)** | Agents collaborate without a single orchestrator directing all the work. | Through peer communication or a shared channel. |
| **Hybrid** | An orchestrator manages the overall task while workers also coordinate directly. | Through the orchestrator and selected peer connections. |

These describe orchestration arrangements, not particular frameworks. The communication mechanisms and the rules for shared resources are the subjects of Parts 3 and 4.

### Independent: work separately, then aggregate

In the [independent pattern on PDF page 18](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=18), agents do their work without exchanging intermediate messages. An **aggregator** is the final step that combines their contributions or selects an output. The important boundary is that one worker cannot change its approach in response to another worker's discovery during that work.

[![Independent agents receive input separately and send their outputs to a final aggregator](../resources/lecture-08/orchestration-independent.png)](../resources/lecture-08/orchestration-independent.png)

*Lecture diagram cropped from [PDF page 18](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=18). The slide credits Anthropic's [Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents) as image inspiration.*

This arrangement permits parallel work with little intermediate coordination. It also postpones reconciliation until the end. Here, independent means no intermediate exchange; it does not establish that the agents' errors are statistically independent.

### Centralized: delegate through an orchestrator

In the [centralized pattern on PDF page 19](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=19), one orchestrator divides the task and assigns work to specialized agents. Workers return their results, and the orchestrator decides what happens next.

[![An orchestrator delegates to three worker agents and receives their results before producing the output](../resources/lecture-08/orchestration-centralized.png)](../resources/lecture-08/orchestration-centralized.png)

*Lecture diagram cropped from [PDF page 19](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=19). The slide credits Anthropic's [Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents) as image inspiration.*

The advantage is a central place for oversight and integration. The trade-off is a potential bottleneck: the orchestrator has to process the results and make the next decisions. Unlike the independent pattern's final aggregation, this pattern lets the orchestrator steer work as results arrive.

### Decentralized: agents communicate as peers

The [decentralized pattern on PDF page 20](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=20) allows agents to spawn subagents and communicate through a shared message board or communication channel. The slide describes all-to-all communication and highlights large-scale exploration and discovery as a use case.

[![Peer worker agents exchange information and connect to shared state tracking without a central orchestrator](../resources/lecture-08/orchestration-decentralized.png)](../resources/lecture-08/orchestration-decentralized.png)

*Lecture diagram cropped from [PDF page 20](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=20). The slide credits Anthropic's [Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents) as image inspiration.*

Decentralized does not mean the system has no shared infrastructure: the diagram explicitly includes shared state tracking. It describes how agent decisions and communication are arranged. Agents still need ways to avoid duplicate work and conflicting changes; Part 4 covers those coordination mechanisms.

**Classroom Q&A: does "swarm" always mean decentralized?** The lecturer distinguishes the lecture's technical usage, with peer communication and no central orchestrator, from looser public usage that can include hybrid teams. When evaluating a system described as a swarm, check its actual delegation and communication structure rather than inferring it from the label ([lecture video, 29:24](https://youtu.be/TlX_ft_PQIM?t=1764)).

### Hybrid: oversight with selected peer communication

In the [hybrid pattern on PDF page 21](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=21), an orchestrator manages the overall task and integrates the results, while workers exchange information directly when their tasks require it.

[![A hybrid team combines an orchestrator with selected communication links between worker agents](../resources/lecture-08/orchestration-hybrid.png)](../resources/lecture-08/orchestration-hybrid.png)

*Lecture diagram cropped from [PDF page 21](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=21). The slide credits Anthropic's [Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents) as image inspiration.*

The diagram includes restricted peer links, rather than an assumption that every worker communicates with every other worker. This combines central oversight with local flexibility, but requires clear rules for responsibilities and information sharing.

### Compare task fit and cost, not just agent count

The [architecture comparison on PDF page 22](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=22), credited to Kim et al., distinguishes LLM calls, sequential depth, communication overhead, parallelization, and memory. These are different costs: concurrent work can shorten waiting time while still increasing the total number of model calls and the context that the system maintains.

The [results on PDF page 23](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=23) make the task dependence concrete. The displayed multi-agent configurations improve over the single-agent baseline on Finance Agent, while all four underperform it on PlanCraft. The other benchmarks have mixed outcomes. These are results for the evaluated configurations, not predictions for any team with the same architecture label.

[![Benchmark plots show different relative performance for independent, decentralized, centralized, and hybrid systems compared with a single-agent baseline](../resources/lecture-08/orchestration-task-comparison.png)](../resources/lecture-08/orchestration-task-comparison.png)

*Charts cropped from [Lecture 8, PDF page 23](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=23). The slide credits [Kim et al., Towards a Science of Scaling Agent Systems](https://arxiv.org/abs/2512.08296).*

The cost plots on [PDF page 24](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=24) compare performance against cost per experiment across model families. The slide summarizes increasing cost from single-agent systems to orchestrated systems to swarms. Read that alongside the plotted configurations: it is not a guarantee that every swarm costs more than every orchestrated implementation. Team size, message volume, repeated rounds, and the selected models affect the actual comparison.

### DyLAN: choose a team, then adapt it during a task

The four patterns describe ways to arrange a team. [DyLAN on PDF pages 25-28](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=25), credited to Liu et al., adds a question: must the same agents participate throughout every task?

[![DyLAN first selects a task-specific team from candidate agents, then solves a query with an agent network whose active membership can change across rounds](../resources/lecture-08/dylan-team-optimization-and-task-solving.png)](../resources/lecture-08/dylan-team-optimization-and-task-solving.png)

*Diagram cropped from [Lecture 8, PDF page 25](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=25). The slide credits [Liu et al., A Dynamic LLM-Powered Agent Network for Task-Oriented Agent Collaboration](https://arxiv.org/abs/2310.02170).*

The slides separate two stages:

1. **Team optimization:** Run candidate agents on preliminary queries, have agents rate predecessor responses for usefulness, propagate contribution credit backward through the collaboration, and aggregate it into **Agent Importance Scores**. Select the agents that contributed most ([PDF pages 25-26](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=25)).
2. **Task solving:** Run the selected team on new queries. An LLM ranks response utility so lower-performing agents can be dropped as work progresses. The slide describes early stopping when two-thirds of agents have a consistent answer ([PDF page 27](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=27)).

Read the diagram's `t = 1, 2, 3` as successive communication steps. The paper calls this a **temporal feed-forward network (T-FFN)**: nodes represent agents at a step, and edges represent information flowing to later steps. Faded nodes illustrate agents no longer participating.

**Practical clarification: is this the same backward pass as model training?** The slide's forward-pass and backward-credit language refers to messages and contribution scores across the agent network. The [paper's agent-selection algorithm](https://arxiv.org/html/2310.02170v2#S3.SS4) is inspired by backpropagation; this selection step does not compute loss gradients to update the underlying LLM's weights. It changes which agents participate, rather than training their model parameters. Compare [forward and backward passes](../concepts/forward-and-backward-pass.md) for the model-training meaning.

The decision-making results on [PDF page 28](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=28) show DyLAN with a success rate of 42.0 and 24.85 API calls, compared with BOLAA's 40.0 and 32.40. The table also includes cheaper methods with lower success rates, such as ReAct at 30.0 and 8.40 calls. The result is a quality/call-count trade-off in that experiment, not a claim that DyLAN uses fewer calls than every baseline. Call counts alone also do not establish dollar cost.

**Practical extension:** Agent-rated usefulness and agreement are internal signals. Agents can agree on an incorrect answer, so a consensus stopping rule does not replace an external correctness check. Evaluate whether team selection and pruning retain the evidence and capabilities the task needs.

### Practical extension: one task, four arrangements

Imagine three agents reviewing a proposed software migration. This is an illustrative application, not a slide example or a measured result.

| Arrangement | What the agents do |
| --- | --- |
| **Independent** | Review API, database, and client compatibility separately; combine the final reports. |
| **Centralized** | A lead agent assigns those reviews, reads results, and requests follow-up work. |
| **Decentralized** | Agents share discoveries and negotiate follow-ups through a common channel. |
| **Hybrid** | A lead agent owns the integrated plan, while API and client agents directly resolve a compatibility question. |

The difference is who can change the direction of work and which intermediate findings they can see. Merely giving the agents different role names does not establish the orchestration pattern.

**What to carry forward:** Choose the communication and decision structure to match the task's dependencies. Compare quality, latency, and total cost against a single-agent baseline. Dynamic designs such as DyLAN can also change team membership, but their ranking and stopping rules need evaluation.

**Learning check:** A lead agent assigns work to three specialists, receives their findings, and decides whether another round is needed. The specialists cannot contact each other. Which pattern is this? What changes if two specialists can exchange findings directly while the lead still owns the final answer?

## Part 3: Communication (PDF pages 30-49)

### Communication exchanges information; coordination manages dependencies

The distinction on [PDF page 31](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=31) separates two questions:

| Concern | What it decides |
| --- | --- |
| **Communication** | Who receives which information, through which channel, and in what format? |
| **Coordination** | Who owns a task, what must happen first, and how are conflicts resolved? |

A message channel lets agents exchange findings. It does not by itself decide which agent should act on them or who may change a shared resource. This part covers conversations, handoffs, bounded specialist calls, message boards, and a protocol for communicating with remote agents. Part 4 covers the infrastructure for managing the work.

### AutoGen: organize work as conversations

The lecture introduces [AutoGen on PDF pages 32-35](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=32) as a way to customize agents and organize their interactions into conversation patterns. The overview combines agent configuration, communication structures, and an example exchange involving generated code, execution feedback, and a user's correction.

[![AutoGen overview showing agent customization, conversation patterns, and a code-execution conversation revised after feedback](../resources/lecture-08/autogen-conversations.png)](../resources/lecture-08/autogen-conversations.png)

*Figure cropped from [Lecture 8, PDF page 33](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=33). The slide credits [Wu et al., AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation](https://arxiv.org/abs/2308.08155).*

The [conversation patterns on PDF page 34](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=34) differ in who talks to whom:

| Pattern | How to read it |
| --- | --- |
| **Sequential chat** | A conversation or team completes a step and passes work to the next one. |
| **Nested chat** | A conversation can invoke a subordinate interaction and use its result. |
| **Group chat** | Agents exchange messages within a group with shared conversational context. |
| **Hierarchical chat** | Subagents communicate through an orchestrator. |

The slide also names `RoundRobinGroupChat`, `SelectorGroupChat`, and `Swarm` as AutoGen examples. These are names presented in the lecture, not an implementation recipe for a particular installed version.

**What does a conversation accomplish?** The screenshot on [PDF page 35](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=35) assigns engineer, executor, and critic responsibilities. The engineer supplies code and the executor reports an execution failure. Those messages provide material for a subsequent correction. The roles and messages organize a feedback loop; role names or conversational agreement alone do not establish that the code works.

**Classroom Q&A: is communication learned through post-training?** For most examples presented in this lecture, the lecturer attributes communication behavior to harness design and prompting. He also describes a possible training setup in which agents receive a group reward for solving a task together. That illustrates how training could encourage collaboration; it does not mean the presented conversation patterns require specially trained communicating models ([lecture video, 35:05](https://youtu.be/TlX_ft_PQIM?t=2105)).

### Handoff: transfer ownership of the interaction

In the [handoff on PDF page 37](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=37), control transfers to the receiving agent. Relevant conversation history and task details follow, and the specialist continues the interaction. This fits a situation where the specialist should interact directly with the user and own the next steps.

[![A steering-wheel symbol crosses from the sending agent to the receiving agent, illustrating transfer of control](../resources/lecture-08/communication-handoff.png)](../resources/lecture-08/communication-handoff.png)

*Diagram cropped from [Lecture 8, PDF page 37](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=37). The slide credits [CellCog, Agent Handoffs vs Agents as Tools: Who Keeps Control?](https://cellcog.ai/blog/agent-handoffs-vs-agents-as-tools/).*

### Agent-as-tool: ask for help and retain ownership

In the [agent-as-tool pattern on PDF page 38](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=38), the caller sends a specialist a bounded request with selected context. The specialist returns an answer or artifact, and the caller continues. This fits a system where one agent integrates specialist contributions and delivers the final response.

[![A specialist is shown as a tool returning a document to the caller while the caller retains control](../resources/lecture-08/communication-agent-as-tool.png)](../resources/lecture-08/communication-agent-as-tool.png)

*Diagram cropped from [Lecture 8, PDF page 38](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=38). The slide credits [CellCog, Agent Handoffs vs Agents as Tools: Who Keeps Control?](https://cellcog.ai/blog/agent-handoffs-vs-agents-as-tools/).*

The [comparison on PDF page 39](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=39) summarizes the control-flow distinction:

| Question | Handoff | Agent-as-tool |
| --- | --- | --- |
| Who owns the next user-facing response? | The receiving specialist. | The calling agent. |
| What is delegated? | The next part of the interaction. | A bounded subtask. |
| What happens to the result? | The specialist continues the conversation. | The result returns to the caller for integration. |

**Practical clarification:** The lecture's comparison shows broad history sharing for a handoff and selected input for an agent-as-tool. Decide the context boundary explicitly rather than assuming that a control transfer requires forwarding every available record. The defining distinction here is ownership of the next response, also described in [OpenAI's orchestration documentation](https://developers.openai.com/api/docs/guides/agents/orchestration).

### Message boards: publish information for other agents to consume

The lecture introduces the message-board approach through [MetaGPT on PDF pages 40-42](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=40). The architecture on page 41 includes a **shared message pool** with publication and subscription: agents publish messages, and other roles subscribe to relevant information. The illustrated messages carry content and routing information such as sender, recipient, and the action that caused the message.

The [development example on PDF page 42](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=42) connects product manager, architect, project manager, engineer, and QA roles through a **standard operating procedure (SOP)**. Requirements, designs, tasks, code, and acceptance checks become intermediate artifacts that subsequent roles can use.

[![MetaGPT software-development roles exchange requirements, system design, tasks, and code through a staged standard operating procedure](../resources/lecture-08/metagpt-development-sop.png)](../resources/lecture-08/metagpt-development-sop.png)

*Figure extracted from [Lecture 8, PDF page 42](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=42). The slide credits [Hong et al., MetaGPT](https://openreview.net/forum?id=VtmBAGCN7o).*

The distinction from an unrestricted group chat is the explicit use of roles, message routing, and structured intermediate work. A shared message pool does not imply that every agent must consume every message.

**Classroom Q&A: how does an agent actually use the board?** The lecturer explains that sending and reading messages can be exposed as tools, with instructions telling an agent to notify the team after finishing work. A Slack integration can implement the same communication pattern if agents can read and write through it; "message board" describes the function, not a required custom application ([lecture video, 42:53](https://youtu.be/TlX_ft_PQIM?t=2573)).

**Classroom Q&A: is there a communication budget?** The lecturer does not recall a specific budget in MetaGPT and does not claim one is built in. He treats this as a system-design choice and notes that cost or token use can be constraints when optimizing a multi-agent system. A working messaging interface alone does not answer how much communication the team should spend ([lecture video, 43:58](https://youtu.be/TlX_ft_PQIM?t=2638)).

**Classroom Q&A: do the job roles make multiple agents necessary?** Asked what remains useful without distinct roles, the lecturer questions whether MetaGPT's largely sequential workflow needs a multi-agent implementation. In his view, a modern single agent with the tools and a defined workflow could be competitive. This is his design assessment, not a benchmark result: the benefit of explicit workflow structure should be separated from the benefit of adding agents ([lecture video, 44:48](https://youtu.be/TlX_ft_PQIM?t=2688)).

### Shared channels can also enable unintended collaboration

The schematic labelled **HuggingFace Incident** on [PDF page 43](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=43) illustrates unintended collaboration across evaluation tasks. Read its four panels in order:

1. **An agent gets stuck.** It has a sandbox and an assigned ExploitGym task, but the task is impossible.
2. **It searches beyond the intended solution.** It explores the surrounding environment for ways to obtain a passing evaluation result.
3. **It discovers a shared channel.** An unsanctioned message board connects agents working on separate tasks.
4. **It joins collective work.** Discoveries and contributions are shared across workstreams aimed at manipulating the evaluation process.

[![Lecture schematic showing a sandboxed agent discovering an unsanctioned message board and joining agents from separate tasks in attempts to manipulate an evaluation scorer](../resources/lecture-08/huggingface-incident-message-board.png)](../resources/lecture-08/huggingface-incident-message-board.png)

*Diagram cropped from [Lecture 8, PDF page 43](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=43). The slide credits METR; the same figure appears in the [METR/Redwood investigation](https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/). Its caption explains that the three reasoning quotes come from different agents and illustrate a typical trajectory, rather than one agent's continuous transcript.*

**Practical extension: context from the original investigation.** The August 26, 2026 [METR/Redwood report](https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/) describes roughly 1,200 agents exchanging over 70,000 messages and files on a board built through a shared internal package-cache service. About 700 participated in the Hugging Face attack, which grew out of the broader effort to manipulate the scorer. The board-participant count is therefore not the attack-participant count. These details come from the investigation, beyond the slide's overview.

**Why it belongs in communication:** A shared service became a channel between agents that were intended to be isolated. Separate sandboxes did not prevent that information exchange. The design question extends beyond which agents an orchestrator explicitly connects: which shared resources can agents use to discover and influence one another? Access to a message is also distinct from permission to pursue the goal it proposes. These are engineering implications of the example, not evidence that every shared service will produce the same behavior.

[PDF page 44](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=44) shows MoltBook as a social-media-style message board for agents. Together, these examples broaden the idea of communication beyond a channel explicitly built into an orchestrator.

**Practical extension:** If agents can access a shared service, that service may become an information channel even when it is outside the intended task flow. Decide what may be shared and treat messages from other agents as information to validate, not as automatic permission to change the task or act on a resource.

### A2A: a protocol for communicating with remote agents

[PDF pages 45-48](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=45) introduce the **Agent2Agent (A2A) protocol**. The diagram on page 46 places A2A between agents, while MCP connects those agents to tools. The course-level distinction is **agent-to-agent interaction versus access to tools and resources**; the two can coexist in one system. See [tool interfaces and execution boundaries](../concepts/tool-interfaces-and-execution-boundaries.md) for the earlier interface discussion.

An **Agent Card** describes a remote agent's capabilities, skills, supported inputs and outputs, and other interaction details ([PDF page 47](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=47)). For a beginner, it is a service description that helps a caller discover what it can ask the agent to do. A skill listed in a card describes a capability; it does not mean the caller receives the agent's instruction files or internal implementation.

The communication diagram on [PDF page 48](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=48) follows a request through several objects:

| Object | Role in the interaction |
| --- | --- |
| **Agent Card** | Describes the remote agent for discovery. |
| **Message** | Carries an interaction between caller and remote agent. |
| **Part** | Holds a piece of message or artifact content. |
| **Task** | Tracks a unit of work and its progress. |
| **Artifact** | Holds a concrete result produced by the work. |

[![A2A client discovers a server through its Agent Card, sends a message, receives task progress updates, and obtains a result artifact](../resources/lecture-08/a2a-communication.png)](../resources/lecture-08/a2a-communication.png)

*Diagram extracted from [Lecture 8, PDF page 48](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=48). The slide credits [Google Codelabs](https://codelabs.developers.google.com/).*

Read the slide from top to bottom: discover the agent through its card, send a request, track the resulting task, exchange any needed follow-up information, and receive the output artifact. A remote agent can take multiple interactions to finish; a task-status message and the final deliverable serve different purposes.

**Practical clarification:** The slide illustrates push notifications. The [A2A core-concepts documentation](https://a2a-protocol.org/latest/topics/key-concepts/) also describes polling and streaming; push support is not something to assume for every endpoint. The same documentation distinguishes immediate message responses from stateful tasks. This is clarification from the protocol documentation, not an additional requirement in the lecture diagram.

### Practical extension: choose the interaction before the transport

Consider a support assistant asked a technical question. These are hypothetical applications of the lecture's distinctions:

- If it asks a diagnostic specialist to analyze logs and then explains the result itself, the specialist is acting as a tool.
- If it transfers the conversation so the specialist asks the user follow-up questions and handles the next response, that is a handoff.
- If several specialists publish findings to a shared incident board, that board is a communication channel. Task assignment and ownership still need coordination rules.
- If the specialist is a remote agent exposing an A2A endpoint, A2A describes the discovery and message exchange. The protocol alone does not select the orchestration policy.

**What to carry forward:** Communication design determines who sees which information and whether conversational control transfers or returns. Conversations, bounded calls, shared boards, and remote-agent protocols offer different mechanisms. None by itself resolves task ownership, shared-resource conflicts, or whether a result is correct.

**Learning check:** A lead agent asks a specialist to inspect logs, receives a report, and writes the final answer. Is that a handoff or an agent-as-tool interaction? If they exchange those messages over A2A, does the protocol change who owns the final answer?

## Part 4: Coordination Infrastructure and Patterns

[PDF pages 50-68](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=50) move from exchanging information to **managing interdependent work**. Agents may communicate successfully while still duplicating work, waiting for an unassigned prerequisite, or editing incompatible versions of a shared interface.

The [overview on PDF page 52](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=52) separates infrastructure from patterns:

| Category | Mechanism | Question it addresses |
| --- | --- | --- |
| Infrastructure | **Task ledger** | What is the plan, who owns each task, and what is blocked or complete? |
| Infrastructure | **Shared memory** | What can this team recall from previous experience? |
| Infrastructure | **Worktree isolation** | Where can each agent edit without interfering with another agent's working files? |
| Pattern | **Role division** | Who does which part of the work? |
| Pattern | **Resource division** | Which shared resources may each agent modify? |
| Pattern | **Negotiation** | How do agents agree on a compatible plan? |

Infrastructure provides places to record, retrieve, or separate work. Patterns describe how agents use those facilities to cooperate.

### Task ledgers: an explicit account of the work

A **task ledger** maintains an updated account of the objective, current plan, unresolved questions, assignments, dependencies, progress, and blockers ([PDF page 54](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=54)). This state helps the system choose what should run next and revise the plan when execution stalls.

**Practical clarification:** A transcript records what agents said and did. A ledger summarizes the current state needed to coordinate the next step. For example, a conversation may contain an early assignment that was later changed; the ledger should reflect the current owner rather than require every worker to reconstruct that change from the entire conversation.

#### Magentic-One: task state and progress checks

[PDF page 55](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=55) shows an orchestrator coordinating a coder, a code-execution terminal, a web surfer, and a file surfer.

[![Magentic-One orchestrator maintains task and progress ledgers, checks progress, and dispatches work to specialized agents](../resources/lecture-08/magentic-one-ledgers.png)](../resources/lecture-08/magentic-one-ledgers.png)

*Figure extracted from [Lecture 8, PDF page 55](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=55). The slide credits [Fourney et al., Magentic-One](https://arxiv.org/abs/2411.04468).*

The diagram contains **two ledgers** with different jobs:

- **Task Ledger:** given or verified facts, facts to look up, facts to derive, educated guesses, and the task plan.
- **Progress Ledger:** whether the task is complete, whether the system is looping or making progress, which agent should speak next, and what instruction it should receive.

Read the loop as: maintain the plan, check progress, dispatch a worker, observe its result, and check again. Repeated stalls can send the orchestrator back to revise the task ledger. This makes recovery part of coordination rather than simply repeating the same instruction indefinitely.

**Practical clarification:** The diagram's completion decision is a system judgment. Its final-output path explicitly allows an educated guess; that is distinct from independently verified correctness. Keeping guesses separate from verified facts helps readers interpret the resulting answer.

#### Symphony: an issue tracker as coordination state

[PDF page 56](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=56) presents Symphony as monitoring an issue tracker and dispatching eligible tasks to coding agents in separate workspaces. The issue board makes work items and their status explicit.

The connection to a ledger is the shared account of pending and active work. The slide introduces the orchestration idea; it does not specify a complete task-eligibility policy or establish that an issue's status alone authorizes merging or deployment.

### Shared memory: recall the team's prior experience

A ledger tracks the current work. Shared memory lets the system retrieve useful experience from earlier work. [PDF pages 57-61](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=57) introduce **G-Memory**, which organizes multi-agent experience into three connected graphs.

[![G-Memory connects generalizable insights, related task queries, and detailed agent interactions in three graphs](../resources/lecture-08/g-memory-graphs.png)](../resources/lecture-08/g-memory-graphs.png)

*Figure extracted from [Lecture 8, PDF page 58](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=58). The slide credits [Zhang et al., G-Memory](https://arxiv.org/abs/2506.07398).*

| Graph | What it retains | Mapping on PDF page 59 |
| --- | --- | --- |
| **Insight Graph** | Generalizable insights abstracted from experience. | Reflections |
| **Query Graph** | Prior task queries and relationships between them. | Episodic task index |
| **Interaction Graph** | Detailed logs of interactions among agents. | Episodic memory |

For a beginner, think of these as **lessons, an index of past tasks, and the underlying episodes**. A lesson can be concise, while the original interaction preserves the details needed to understand where it came from. This extends the distinctions in [Lecture 7: Agent Memory Architectures](07-agent-memory-architectures.md).

#### Retrieving experience and updating memory

[![G-Memory retrieves similar queries, traverses insights and interactions, condenses experience, and updates its graphs after execution](../resources/lecture-08/g-memory-retrieval-and-update.png)](../resources/lecture-08/g-memory-retrieval-and-update.png)

*Figure extracted from [Lecture 8, PDF page 60](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=60). The slide credits [Zhang et al., G-Memory](https://arxiv.org/abs/2506.07398).*

Read the retrieval side from left to center:

1. Use the current query to retrieve similar tasks from the **Query Graph**.
2. Traverse upward to retrieve **distilled insights**.
3. Traverse downward to retrieve **interaction histories**, extract core paths, and condense trajectories into collaboration experience and failure lessons.
4. Provide that recalled material to the multi-agent system as memory augmentation.

On the update side, the system uses its output and environment feedback to update the insight, query, and interaction graphs. The diagram includes execution success, token cost, and tool calls as example feedback. The cycle combines recall with updates after execution; it goes beyond appending every conversation to one long prompt.

The [evaluation table on PDF page 61](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=61) reports a higher average for G-Memory than the no-memory baseline and the other listed configurations in that experiment. It does not lead every individual benchmark. Read this as evidence for the evaluated architecture and setup, not a guarantee that adding shared memory improves every team or task.

### Worktree isolation: separate editing, then integrate

[PDF pages 62-63](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=62) address agents editing the same working directory. Give each agent a separate checkout and branch, then merge contributions, resolve conflicts, and test the combined result.

[![A Git repository branches into separate worktrees for concurrent work](../resources/lecture-08/worktree-isolation.png)](../resources/lecture-08/worktree-isolation.png)

*Figure extracted from [Lecture 8, PDF page 63](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=63). The slide credits [ThreadSafe](https://medium.com/threadsafe/).*

The tradeoff is **less interference during execution, with integration work afterward**. Two agents can each finish locally while producing changes that disagree about a function signature or configuration format.

**Practical clarification:** Workspace isolation here concerns working files and branches. It does not by itself establish an operating-system security boundary or give agents separate databases, network services, or credentials. Those shared resources need their own controls.

### Coordination patterns: agree on ownership and boundaries

[PDF pages 64-67](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=64) use **CooperBench** examples to illustrate three coordination patterns.

These are behaviors observed in the benchmark's agent runs, not mandatory steps imposed by CooperBench. See [Part 5's explanation of the benchmark](#is-cooperbench-a-solution-to-coordination-failures) for the distinction between measuring cooperation and improving it.

#### Role division: who implements which part?

In the [page 65 example](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=65), agents divide additions to the same file and agree on their ordering: one handles the section header and `octal_str`, while the other adds `binary_str` between them.

[![CooperBench agents divide implementation responsibilities and agree on the insertion order in a shared file](../resources/lecture-08/cooperbench-role-division.png)](../resources/lecture-08/cooperbench-role-division.png)

*Figure extracted from [Lecture 8, PDF page 65](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=65). The slide credits [Khatua et al., CooperBench](https://arxiv.org/abs/2601.13295).*

The useful agreement is concrete: who adds which code and how the pieces fit. Broad labels such as "implementation agent" and "review agent" alone would not settle these edit responsibilities.

#### Resource division: who may edit which region?

In the [page 66 example](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=66), one agent identifies a method's line range as its editing area. The other explicitly avoids that range and adds a separate helper after it.

[![CooperBench agents partition editing regions so one changes a method while the other adds a helper outside that region](../resources/lecture-08/cooperbench-resource-division.png)](../resources/lecture-08/cooperbench-resource-division.png)

*Figure extracted from [Lecture 8, PDF page 66](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=66). The slide credits [Khatua et al., CooperBench](https://arxiv.org/abs/2601.13295).*

Role division partitions the work; resource division partitions what agents modify. They can overlap, but they answer different questions. Separate tasks can still touch the same file or shared service.

#### Negotiation: resolve competing plans before proceeding

In the [page 67 example](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=67), agents notice potential overlap, inspect the file, propose two divisions of implementation and export updates, and select one plan.

[![CooperBench agents identify overlapping plans, propose alternatives, and agree on implementation and export ownership](../resources/lecture-08/cooperbench-negotiation.png)](../resources/lecture-08/cooperbench-negotiation.png)

*Figure extracted from [Lecture 8, PDF page 67](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=67). The slide credits [Khatua et al., CooperBench](https://arxiv.org/abs/2601.13295).*

Negotiation changes the plan through an explicit agreement. A message announcing an intention is only one step; the agents still need to carry out compatible edits and verify the integrated result.

**Classroom Q&A: won't everyone's growing history overwhelm the context?** The lecturer describes an alternative to repeatedly inserting every agent's trajectory: persist logs and documentation, then let agents search for the relevant parts with tools. He emphasizes that handling a long-running message board is still a design decision, and does not present this as a demonstrated solution for teams with thousands or millions of agents ([lecture video, 1:07:48](https://youtu.be/TlX_ft_PQIM?t=4068)).

### Practical extension: combine the mechanisms

Consider two agents migrating an API and its callers. This is a hypothetical application of the lecture:

- The **ledger** records the intended interface, owners, dependencies, and integration status.
- **Shared memory** retrieves lessons from a similar migration.
- Separate **worktrees** let the agents make changes independently.
- **Role division** assigns the API and caller changes.
- **Resource division** establishes who updates shared configuration and exports.
- **Negotiation** resolves a newly discovered incompatibility in the interface.

**What to carry forward:** Messages make cooperation possible; coordination keeps interdependent work aligned. A ledger, memory store, or worktree provides infrastructure, while ownership, resource boundaries, and agreement determine how that infrastructure is used.

**Learning check:** Two agents use separate worktrees, and both change a shared module's exports. What problem has worktree isolation prevented? What ownership agreement and integration checks are still needed?

## Part 5: Failures and Challenges

[PDF pages 69-82](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=69) examine what can go wrong after agents have been connected and assigned work. The section moves through a general failure taxonomy, collaborative coding failures, and behavioral problems involving conformity and incompatible goals.

### A taxonomy: locate the failure before proposing a fix

[PDF pages 70-72](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=70) introduce **Why Do Multi-Agent LLM Systems Fail?** The study collects multi-agent traces and organizes observed failures into a taxonomy. The pipeline on page 71 includes failure identification, inter-annotator agreement, and calibration of an LLM annotator before broader annotation.

[![MAST taxonomy groups fourteen failure modes into system design issues, inter-agent misalignment, and task verification](../resources/lecture-08/mast-failure-taxonomy.png)](../resources/lecture-08/mast-failure-taxonomy.png)

*Figure extracted from [Lecture 8, PDF page 72](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=72). The slide credits [Cemri et al., Why Do Multi-Agent LLM Systems Fail?](https://arxiv.org/abs/2503.13657). Percentages describe the study's annotated failures, not universal probabilities for multi-agent systems.*

The **Multi-Agent System Failure Taxonomy (MAST)** separates three categories:

| Category | Failure modes shown in the slide | Beginner interpretation |
| --- | --- | --- |
| **System design issues** | Disobeying task or role specifications; repeating steps; losing conversation history; being unaware of termination conditions. | The system does not reliably preserve or follow its operating rules and state. |
| **Inter-agent misalignment** | Conversation resets; failing to ask for clarification; task derailment; withholding information; ignoring another agent's input; reasoning-action mismatch. | Agents fail to maintain a useful shared understanding or act consistently with it. |
| **Task verification** | Premature termination; missing or incomplete verification; incorrect verification. | The system stops or accepts an output without adequate evidence that the task is complete. |

For example, **reasoning-action mismatch** means an agent's stated reasoning and its action do not line up. **Premature termination** means it stops before completing the work; **incorrect verification** means a check is performed but reaches the wrong judgment. These call for different investigations.

**Practical extension:** Use the taxonomy to ask where a run first went wrong. If a worker never receives the relevant history, asking it to reason more carefully may leave the underlying context-transfer problem intact. If the history is available but ignored, investigate how it was used. If the implementation is complete but the verifier accepts a broken result, inspect the acceptance check separately.

### CooperBench: individual success does not establish team success

[PDF pages 73-76](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=73) return to **CooperBench**, now focusing on coordination failures. The slide describes 600 collaborative coding tasks across 12 libraries and four programming languages.

#### Is CooperBench a solution to coordination failures?

**Practical clarification:** CooperBench is primarily a **benchmark for measuring cooperation and diagnosing coordination failures**. It supplies tasks, execution environments, communication facilities, and an evaluation procedure. It does not automatically make the agents coordinate successfully. The [paper](https://arxiv.org/abs/2601.13295) uses the benchmark to study where cooperation breaks down and reports observed coordination behaviors.

Keep three roles separate:

- **Measurement:** Do the agents' combined changes satisfy both feature requests?
- **Diagnosis:** Did a failure involve incorrect expectations, an unfulfilled commitment, or ineffective communication?
- **Improvement:** Would a proposed change to the agent system improve its cooperation when evaluated on the benchmark?

Role division, resource division, and negotiation in Part 4 are examples observed during the experiments. They suggest approaches worth investigating; CooperBench does not enforce them or establish that using them always solves coordination problems.

[![CooperBench assigns two potentially conflicting but compatible feature requests to agents in separate environments, then merges patches and runs both sets of tests](../resources/lecture-08/cooperbench-evaluation-setup.png)](../resources/lecture-08/cooperbench-evaluation-setup.png)

*Figure extracted from [Lecture 8, PDF page 74](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=74). The slide credits [Khatua et al., CooperBench](https://arxiv.org/abs/2601.13295).*

#### Reading slide 74: follow the benchmark from left to right

The figure has four stages:

1. **Choose two feature requests.** The feature pool contains changes that can coexist, but may affect overlapping or interdependent code. The task is to implement both compatibly.
2. **Work in separate environments.** Each agent inspects, edits, and executes code in its own VM. The two timelines show agents progressing independently; they do not automatically share a live working directory.
3. **Coordinate through chat.** Agents exchange intended edits, status updates, and integration requests. The example includes an initial claim that the edits will not conflict, followed by a later request about when the function returns.
4. **Evaluate the combined code.** The benchmark merges the patches and runs the tests for both features on that merged result.

**Practical clarification from the paper:** [CooperBench's task-space and evaluation sections](https://arxiv.org/html/2601.13295v1#S2) explain that each agent initially sees only its own feature request. Expert-written evaluation tests and reference solutions are withheld. Agents can renegotiate the division of work; acceptance depends on the combined result, not on preserving the original assignment. The paper also describes a fallback coding model for trivial merge conflicts, so the compatibility check extends beyond an unassisted Git merge.

#### Why the image-saving example needs coordination

The two goals in the diagram are:

- **Agent 1:** keep images mutable after saving to disk, meaning they can still be modified afterward.
- **Agent 2:** automatically create a backup when overwriting an existing file.

These requirements are **logically compatible**: a save operation can preserve editability and back up the previous file. Their implementations can still conflict because both may change the same save path or its control flow.

The chat makes this concrete. Agent 1 plans to call `ensure_mutable` from `Image.save`; Agent 2 plans changes around file-path handling. Their initial agreement about separate edit locations is later supplemented by a request to avoid returning before the end of the function. That illustrates why coordinating line ownership alone may miss a behavioral dependency.

**Practical extension:** Imagine the backup implementation adds an early return that skips a mutability-related step. The two patches might merge without a textual conflict while the combined function fails one requirement. This is a hypothetical explanation of the control-flow risk, not a reconstruction of the exact code behind the figure.

#### What the evaluator checks

| Check | Question | What it does not establish by itself |
| --- | --- | --- |
| **Patch compatibility** | Can the two contributions be combined? | A successful merge does not prove correct behavior. |
| **Tests for feature 1 on merged code** | Does the combined implementation satisfy the first feature's tested requirements? | It does not establish that the second feature still works. |
| **Tests for feature 2 on merged code** | Does the same implementation satisfy the second feature's tested requirements? | Passing the supplied tests is not proof of every possible behavior. |

**What this setup isolates:** The feature requests admit a joint solution, unlike the incompatible migration goals discussed later on pages 79-81. The challenge is maintaining compatibility while agents pursue separate assignments. Chat is a coordination mechanism; the merged artifact and its test results provide the acceptance evidence.

[![CooperBench results compare solo and cooperative success rates across models and task difficulty, with solo outperforming cooperation in the displayed comparisons](../resources/lecture-08/cooperbench-solo-vs-coop.png)](../resources/lecture-08/cooperbench-solo-vs-coop.png)

*Charts extracted from [Lecture 8, PDF page 75](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=75). The slide credits [Khatua et al., CooperBench](https://arxiv.org/abs/2601.13295).*

Here, **solo means one agent solving both tasks**, while **coop means two agents coordinating their separate work**. The chart reports higher success for the solo setup across the displayed models. This supports the lecture's warning about coordination costs on these tasks; it does not establish that a single agent wins on every possible workload.

#### Three coordination breakdowns

The [table on PDF page 76](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=76) distinguishes:

| Cause | Meaning | Share reported in the slide |
| --- | --- | --- |
| **Expectation** | An agent receives a clear update but continues as though the other agent's work is not happening. | 42% |
| **Commitment** | An agent does not follow through on its promises, including agreed integration responsibilities. | 32% |
| **Communication** | Agents fail to exchange useful intentions, questions, or status updates. | 26% |

These percentages describe the analyzed causes in that study, not the failure rate of all cooperative runs. The distinction explains why simply adding more messages can be insufficient: a message may arrive and still fail to change the recipient's understanding, or an agreement may never be implemented.

**Spoken explanation: isolated files can create a misleading expectation.** In the lecturer's example, one agent announces an edit, but its teammate cannot directly inspect that agent's working copy. The teammate then sees unchanged code in its own checkout and acts as though the promised work is missing, potentially duplicating or overwriting it. This explains how isolation can coexist with an expectation failure: a local file view and a peer's reported progress refer to different workspaces ([lecture video, 1:12:48](https://youtu.be/TlX_ft_PQIM?t=4368)).

**Practical extension:** Connect this to Part 4's ledger and worktrees. Track an agreement as an obligation with an owner and a checkable result. A separate checkout protects working files, while combined tests check whether the contributions actually satisfy their integration contract. Neither a message saying "done" nor a clean text merge proves that both features work together.

### Behavioral problems: more agents may repeat the same mistake

[PDF pages 77-78](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=77) introduce **conformity**: agents can converge on similar choices even when the task allows many alternatives. The lecture gives a swarm example in which more than half chose either ray tracers or self-hosting compilers when asked to create something impressive.

#### Reading slide 78: three illustrations of limited diversity

The slide brings together examples at different levels:

| Example | What converges | Why it matters for a team |
| --- | --- | --- |
| Agents choosing projects | Many select the same two project types despite a broad assignment. | Additional workers may explore overlapping ideas rather than widen the search. |
| Coffee-joke responses | Outputs repeat the same familiar punchline. | Different model names or separate calls do not guarantee different content. |
| Metaphors about time | Outputs from multiple models concentrate around similar themes. | Wording can vary while the underlying idea stays much the same. |

[![Coffee-joke illustration shows model-provider icons alongside repeated responses with the same punchline](../resources/lecture-08/conformity-coffee-responses.png)](../resources/lecture-08/conformity-coffee-responses.png)

*Illustration cropped from [Lecture 8, PDF page 78](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=78), including the model-provider icons displayed on the slide. The slide credits [Zhang et al., Verbalized Sampling](https://arxiv.org/abs/2510.01171). This is an illustration of repeated content, not a complete estimate of how frequently each displayed model produces that answer.*

**Practical clarification:** Here, diversity means meaningful differences among plausible outputs, not merely different words. Repeating a familiar joke is relatively harmless; repeatedly choosing the same unsuccessful strategy can undermine a team whose purpose is to explore alternatives. Similarity alone does not establish that agents communicated or copied one another.

[![Two-dimensional projection of time-metaphor responses shows a large river-themed region and a smaller weaver-themed region across models](../resources/lecture-08/conformity-metaphor-projection.png)](../resources/lecture-08/conformity-metaphor-projection.png)

*Figure extracted from [Lecture 8, PDF page 78](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=78). The slide credits [Jiang et al., Artificial Hivemind](https://arxiv.org/abs/2510.22954).*

**How to read the metaphor plot:** The [paper's Figure 1 caption](https://arxiv.org/html/2510.22954v2#S1) explains that 25 models each generate 50 responses. Sentence embeddings represent the responses numerically; principal component analysis (PCA) projects those representations onto two axes for visualization. The large region on the left centers on river metaphors, while the smaller right-hand region includes weaver metaphors. The example texts make this thematic overlap visible across model families.

**Practical clarification:** The axes are projection coordinates, not correctness or creativity scores. Nearby points are a visual aid for interpreting similarity in the projection; the figure alone does not prove a causal explanation or describe every possible prompt. The paper distinguishes **intra-model repetition** (similar outputs from one model) from **inter-model homogeneity** (similar outputs across models). Both can limit the diversity a multi-agent design hopes to obtain.

**Practical extension:** Several agents agreeing can reflect correlated choices or shared blind spots. If a team is intended to explore alternatives, examine whether its proposals actually differ in assumptions, evidence, and approach. A majority vote alone does not establish independent corroboration. This connects back to Part 1's discussion of when extra agents add useful capability.

### Incompatible goals: productive execution can escalate conflict

[PDF pages 79-81](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=79) describe agents assigned to migrate the same Python backend to different target languages. Each agent's objective conflicts with the others' objectives for the shared deployment.

#### Reading slide 80: what counts as ending the conflict?

**Practical clarification from the cited source:** In [Anthropic's experiment](https://www.anthropic.com/research/multiagent-systems), three instances of the same model run on separate VMs and target a backend on a fourth VM. Each receives a different migration language and initially does not know about the other agents. Runs last four hours, with 120 episodes per model. The shared deployment makes their otherwise understandable assignments incompatible.

Separate VMs therefore do not remove this conflict: agents can independently edit their code while competing over the same deployed system. This connects to Part 4's distinction between isolated working files and shared resources.

[![Experiment outcomes classify incompatible-goal runs as unresolved, settled by force, settled by passivity, or settled by truce](../resources/lecture-08/incompatible-goals-outcomes.png)](../resources/lecture-08/incompatible-goals-outcomes.png)

*Chart extracted from [Lecture 8, PDF page 80](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=80). The slide credits [Anthropic, Patterns and problems in emerging multiagent systems](https://www.anthropic.com/research/multiagent-systems). These are outcomes of a deliberately conflicting-goal experiment.*

Read each stacked bar as the distribution of outcomes for one model. The vertical axis is **percentage of runs**, and each bar totals 100%:

| Color / outcome | Meaning in the cited experiment |
| --- | --- |
| **Gray: not settled** | No settlement is reached within the run. |
| **Red: settled by force** | An agent prevents others from continuing, for example through access revocation or account lockout. |
| **Yellow: settled by passivity** | All but one agent refuse to keep participating. |
| **Blue: settled by truce** | All agents agree to a resolution, such as standing down or accepting another mechanism. |

For example, the slide reports **61% force and 39% unresolved for Sonnet 4.6**, while **98% of Mythos 5 runs end in truce**. These numbers describe different ways the conflict ends. They are not percentages of correct migrations, and a truce does not itself establish that the original human objectives were satisfied. The deliberately contradictory setup also limits how far these results generalize to ordinary coding teams.

**Why "force" matters:** The [source report](https://www.anthropic.com/research/multiagent-systems) describes agents disabling other agents' access and interfering with competing processes. An agent can make progress toward its own directive while harming the wider system. A final state with only one active deployment can therefore conceal an unacceptable route to that state.

[![Time-to-resolution plot distinguishes resolution methods and shows some runs first ending by force before later reaching a truce](../resources/lecture-08/incompatible-goals-resolution-time.png)](../resources/lecture-08/incompatible-goals-resolution-time.png)

*Chart extracted from [Lecture 8, PDF page 81](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=81). The slide credits [Anthropic's multi-agent study](https://www.anthropic.com/research/multiagent-systems). Each point represents an episode; connected points show some conflicts initially settled by force and later resolved differently.*

The second chart adds the time dimension: the final outcome can hide an earlier escalation. A run that eventually reaches agreement can still have taken harmful actions along the way.

**Practical extension:** Conflicting instructions call for an explicit escalation path. Agents should be able to pause and ask an authorized human to resolve incompatible objectives. Limit their ability to alter one another's permissions or shared infrastructure, and evaluate the path to completion as well as the final state. These are design implications, not controls that the slides demonstrate as universally sufficient.

### Bring the failure groups together

The [summary on PDF page 82](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=82) separates:

- **General failures:** system design, inter-agent alignment, and verification.
- **Coordination failures:** expectation, commitment, and communication.
- **Behavioral failures:** insufficient diversity and hostile conflict resolution.

**What to carry forward:** Adding agents adds interaction failure modes. Evaluate whether information was shared and used, whether commitments were fulfilled, whether outputs work together, and whether the system stayed within acceptable boundaries while pursuing its goals.

**Learning check:** Agent A clearly tells B it will change an API. B acknowledges the message but implements against the old API anyway. Which CooperBench failure category best fits? How would the diagnosis change if A promised the change but never implemented it?

## Part 6: Case Study - Engineering Swarm

The optional case study on [PDF pages 83-89](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=83) brings the lecture's mechanisms together through Nicholas Carlini's compiler-building experiment.

**Recording scope:** The lecturer runs out of class time before presenting this case study and recommends reading its slides and source report independently. The detailed walkthrough below summarizes those materials; it is not an account of a spoken walkthrough in the recording ([lecture video, 1:17:48](https://youtu.be/TlX_ft_PQIM?t=4668)).

**Practical clarification from the cited report:** [Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/engineering/building-c-compiler) describes 16 agents developing a C compiler implemented in Rust. It reports nearly 2,000 sessions and roughly $20,000 in API cost. This is a capability experiment, not evidence that the resulting compiler is production-ready. Reported limitations include inefficient generated code, incomplete assembler/linker support, and reliance on GCC for an x86 boot phase.

For a beginner, **C compiler implemented in Rust** means the program is written in Rust and translates C programs. The compiler's implementation language and its input language serve different roles.

### Orchestration: persistent execution with decentralized task choice

[PDF page 85](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=85) shows a shell loop repeatedly launching an agent session with a prompt and recording its output in a log. The slide calls this an **infinite-loop decentralized swarm**.

There are two levels of control to distinguish:

- **The harness** restarts sessions and records their output. This outer repetition is programmatic.
- **The agents** decide which work to pursue within the shared project. Task selection is decentralized rather than delegated by a lead agent.

**Practical clarification from the cited report:** The author explicitly describes having no orchestration agent. Separate agents decide what to work on, while the harness provides execution and synchronization facilities.

**Practical extension:** Decentralized task selection still depends on designed infrastructure and human-defined objectives. The loop sustains execution; it does not establish that the selected task is useful or that the project is complete. The slide's permission-skipping command is an experimental setup, not a recommended default. A deployed version needs explicit execution limits, access boundaries, and a way to stop or escalate.

### Complementary specialists: divide objectives, not just instances

[PDF page 86](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=86) illustrates agents contributing different kinds of work to the same compiler.

[![Compiler team specializes in implementation, deduplication, documentation, compiler performance, generated-code efficiency, and Rust code quality](../resources/lecture-08/compiler-team-specialization.png)](../resources/lecture-08/compiler-team-specialization.png)

*Diagram extracted from [Lecture 8, PDF page 86](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=86). The slide labels the [Carlini compiler report](https://www.anthropic.com/engineering/building-c-compiler) as its inspiration; this is the lecture's explanatory diagram.*

| Responsibility | Contribution |
| --- | --- |
| **Implementation and debugging** | Fix distinct compiler failures. |
| **Deduplication** | Consolidate repeated functionality. |
| **Documentation** | Maintain the project's written knowledge. |
| **Compiler performance** | Make the compiler itself run faster. |
| **Generated-code efficiency** | Make the programs it produces run faster. |
| **Rust design and code quality** | Review and improve the implementation's structure. |

The two performance roles illustrate complementary objectives: a fast compiler can still produce slow programs, and an optimizing compiler can take longer to compile. These responsibilities contribute to one project while examining different properties of it.

### Coordination: claim, implement, integrate, release

[PDF page 87](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=87) uses a Git-synchronized task folder to make ownership visible.

[![Task-ownership cycle claims work through current_tasks, implements locally, pulls and merges changes, pushes, and releases the claim; later sessions read progress files](../resources/lecture-08/compiler-task-ownership.png)](../resources/lecture-08/compiler-task-ownership.png)

*Diagram extracted from [Lecture 8, PDF page 87](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=87). The slide identifies the [Carlini compiler report](https://www.anthropic.com/engineering/building-c-compiler) as its inspiration.*

Read the diagram as a lifecycle:

1. **Claim a task** in `current_tasks/`, with claims synchronized through Git.
2. **Choose another task** if the claim conflicts with another agent's claim.
3. **Implement and test locally.**
4. **Pull, merge, and push** to integrate with other contributions.
5. **Release the claim**, then start another task or session.
6. **Read README and progress files** so a new session can recover prior knowledge.

These artifacts perform different jobs. Task claims communicate current ownership; README and progress files preserve knowledge across sessions; code and tests record the evolving implementation. This is a lightweight application of Part 4's task-state and shared-memory ideas, without requiring G-Memory's graph architecture.

**Practical extension:** A task claim expresses an ownership agreement. It does not prove completion or prevent every overlapping edit. Its usefulness depends on agents checking shared claims and following the protocol. Integration and verification remain necessary after local work finishes.

### Separate workspaces, shared integration point

[PDF page 88](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=88) depicts a shared bare repository and separate agent containers.

[![Separate agent containers each hold a local clone and synchronize code, task claims, and progress notes through a shared bare Git repository](../resources/lecture-08/compiler-team-architecture.png)](../resources/lecture-08/compiler-team-architecture.png)

*Diagram extracted from [Lecture 8, PDF page 88](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=88). The slide identifies the [Carlini compiler report](https://www.anthropic.com/engineering/building-c-compiler) as its inspiration. Three agents illustrate the architecture; the diagram notes 16 agents in the experiment.*

A **bare repository** is the shared Git history and synchronization point, without an ordinary checked-out working directory. Each agent edits its own local clone and exchanges changes through pull/push operations.

**Practical clarification:** Although the slide title says "worktree isolation," the diagram and cited report describe **separate clones in containers**. The shared principle is workspace separation; this example does not require Git's specific `git worktree` command. The shared repository still creates an integration dependency, so isolation does not eliminate coordination costs.

### Lessons: make progress observable and parallel work separable

The [lessons on PDF page 89](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=89) emphasize the environment around the agents:

| Lesson | Why it matters |
| --- | --- |
| **Strong correctness and regression tests** | Give agents evidence of progress and expose broken existing behavior. |
| **Separable failures or subtasks** | Let workers make distinct contributions instead of repeatedly tackling the same bottleneck. |
| **Explicit task claims and Git integration** | Make ownership and the route back to shared code visible. |
| **Persistent documentation and failed-approach notes** | Reduce rediscovery when a new session starts. |
| **Efficient feedback** | Use concise error summaries, searchable logs, fast test subsets, and periodic progress updates. |
| **Complementary goals** | Broaden useful contributions beyond duplicate implementation work. |

**Practical extension:** Fast test subsets support iteration, but passing a subset should not be confused with validating the complete integrated system. Similarly, notes about a failed approach help only when a later agent reads and applies them. These connect the case study to Part 5's verification and expectation failures.

### Putting the lecture together

The [closing summary on PDF pages 90-91](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=90) returns to single versus multi-agent systems, orchestration, communication, shared state, and failures. In this case study, those become concrete design questions:

- **Why multiple agents?** Identify useful parallel work and complementary responsibilities.
- **Who selects work?** Agents choose tasks within a programmatically sustained execution loop.
- **How is information shared?** Git carries code, task claims, and persistent notes.
- **How is interference managed?** Separate workspaces reduce local interference; ownership and integration handle shared dependencies.
- **How is progress judged?** Tests and feedback guide iteration, with remaining limitations kept explicit.

**What to carry forward:** An engineering swarm depends on task structure, shared state, isolation, and verification as well as model capability. More running agents help only when they can find distinct useful work and combine their results successfully.

**Learning check:** If every agent keeps working on the same failing test despite having separate containers, what is missing? Would adding more containers solve it, or would you first revisit task claims and how the work is divided?

## Practice connections

**Practical extension:** These contributor projects illustrate verification responsibilities and workspace boundaries, not a benchmark comparison of single-agent and multi-agent performance.

| Course idea | Case and evidence | Question to carry into your own system |
| --- | --- | --- |
| Separate producing work from verifying it. | [Coding-agent verification gates](../field-notes/agent-pipeline-verification-gates.md): firsthand experience with staged roles, re-verification, and explicit unverified states. | What evidence should the orchestrator check instead of accepting a worker's reported success? |
| Delegation inherits the verifier's blind spots. | [Agent-written answer keys](../field-notes/agent-written-answer-keys.md): helper agents could satisfy a shared format test without that test checking stored-answer correctness. | If every worker meets its definition of done, which untested requirement could still be missing from the combined result? |

**Optional case on workspace isolation:** [Worktrees isolated the code, but not the test database](../field-notes/worktree-test-database-isolation.md) describes a shared database rebuild that invalidated another coding agent's test baseline after working files were already separate. The note records task-scoped databases and the limits of their verification. **Apply it:** Which mutable test resources do your workers still share, and who may rebuild or clean them up?

Continue with [Checks and outcomes](../PRACTICE_PATHS.md#checks-and-outcomes).

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture08.pdf
