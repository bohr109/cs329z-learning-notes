# Agent harness design

**Course source:** [Lecture 5: Open-source agent harnesses](../lectures/05-frameworks-and-orchestration.md#part-4-open-source-agent-harnesses-pdf-pages-78-89) | [PDF pages 80-89](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=80)

## The question

If two agents use the same model, why might they take different actions or get different results?

## What the harness decides

A harness is the software around the model's observe-act loop. The lecture highlights choices about tools, memory, context management, and execution ([PDF pages 80-81](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=80)). To compare harnesses, ask:

| Design choice | What changes for the agent? |
| --- | --- |
| **Tool surface** | Which actions it can request and how those actions are described. |
| **History and context** | Which earlier messages, events, files, or memories reach the next model call. |
| **Execution environment** | Whether commands share a persistent session or run independently. |
| **Control and stopping** | When the loop continues, ends, times out, or asks for approval. |
| **Permissions** | Which requested actions may actually execute under the host's policy. |

The lecture's Mini SWE-Agent, OpenHands, Pi Agent, and OpenClaw examples make different choices along these dimensions ([PDF pages 82-85](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=82)). The examples are snapshots in the lecture, not a current feature ranking. The [Terminal-Bench 2 chart (PDF page 86)](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=86) shows that success and cost can vary across harnesses even for the same model. That result is task- and setup-specific; compare harnesses on your own workload before choosing one.

Harness design complements [workflows versus agents](workflows-vs-agents.md): the latter asks *who chooses the next step*, while the harness determines what choices and observations are available and how they execute. It also intersects [context engineering](context-engineering.md) and [tool execution boundaries](tool-interfaces-and-execution-boundaries.md).

## Sustaining a team across sessions

[Lecture 8's engineering swarm](../lectures/08-multi-agent-systems.md#part-6-case-study---engineering-swarm) extends harness design to multiple workers ([PDF pages 85-89](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=85)). A programmatic loop sustains execution while agents select their own work. Git-synchronized task claims communicate ownership; separate clones provide editing spaces; README and progress files carry knowledge into later sessions.

The slide's lessons emphasize strong regression tests, separable work, concise error summaries, searchable logs, and fast test subsets. Persistence is useful only when agents can recognize progress. A restart loop alone does not determine which work is valuable or when the project is complete.

**Practical extension:** Add explicit limits and escalation paths to long-running execution. Treat fast test subsets as iteration feedback, with broader checks before accepting integrated changes. See [shared state and task ownership](shared-state-and-task-ownership.md) and [workspace isolation and integration](workspace-isolation-and-integration.md) for the team-specific boundaries.

## Training can teach harness-specific habits

[Lecture 11: Harness overfitting](../lectures/11-what-data-do-agents-need.md#harness-overfitting-learning-the-interface-along-with-the-skill) shows why traces teach more than task-solving ability ([PDF pages 69-71](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=69)). Action formats, tool names, observation conventions, and completion signals occur alongside useful decisions. A model trained to emit a tagged command block may repeat that format in a deployment harness expecting structured function calls, preventing execution even when the intended command is sensible.

The lecture suggests mixing rollouts from several harnesses, normalizing traces before training, or matching training and deployment interfaces. These address interface mismatch; none guarantees transfer to every new setup. Evaluate the model together with its intended harness, and distinguish task competence from compatibility with the action interface. See [agent trajectories](agent-trajectories-and-loss-masking.md) and [data provenance](synthetic-demonstrations-and-data-provenance.md).

## Connection to practice

In the [alert-investigation field note](../field-notes/alert-investigation.md), code chooses the matching skill and carries known parameters forward; a verifier checks proposed values, and a person approves system-changing actions. These surrounding rules shape model behavior without changing the model itself. The field note describes a real system, not a case study from the lecture slides.

The [verification-gates field note](../field-notes/agent-pipeline-verification-gates.md) shows harness choices in a multi-agent coding pipeline: per-role write paths, a circuit breaker on tool calls, disjoint file sets for parallel agents, and the rule that only the orchestrating thread may commit. Those are permission and stopping decisions in the table above, made in files rather than in the model.

## Check your understanding

An agent repeats the same unsuccessful command. Which harness choices could help you inspect the loop and stop it? Why would switching models alone leave some causes untouched?
