# Multi-agent orchestration

**Course source:** [Lecture 8: Single versus multi-agent systems](../lectures/08-multi-agent-systems.md#part-1-single-vs-multi-agent-systems-pdf-pages-7-15) and [orchestration patterns](../lectures/08-multi-agent-systems.md#part-2-multi-agent-orchestration-patterns-pdf-pages-16-29) | [PDF pages 7-29](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=7)

## The question

When does a task benefit from several agents, and who decides how their work is distributed?

## Start with the work, then choose the arrangement

A multi-agent system distributes responsibility across multiple agents. Repeated model calls or concurrent tool calls within one agent's loop do not by themselves establish a multi-agent system. The agents can share an underlying model; the important distinction is how work and decisions are distributed.

Lecture 8 presents four arrangements ([PDF pages 18-21](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=18)):

| Arrangement | How work is organized | Tradeoff to examine |
| --- | --- | --- |
| **Independent** | Agents work separately and their outputs are aggregated. | Less interaction, but dependencies and duplicate efforts may remain unresolved. |
| **Centralized** | An orchestrator delegates work and combines results. | Explicit delegation, with extra context and decision costs at the orchestrator. |
| **Decentralized** | Agents coordinate as peers. | Flexible interaction, with additional ownership and agreement problems. |
| **Hybrid** | Central oversight coexists with selected peer interaction. | More communication choices and boundaries to manage. |

These describe the team's organization. [Workflows versus agents](workflows-vs-agents.md) asks a separate question: whether code or a model chooses the next step. A programmatic harness can sustain execution while agents select their own tasks, as in the lecture's [engineering-swarm case study](../lectures/08-multi-agent-systems.md#part-6-case-study---engineering-swarm).

## Compare against a single-agent baseline

Check whether the task offers separable work, complementary expertise, or [useful alternative attempts](inference-time-scaling.md#more-agents-and-correlated-answers). Then measure the complete system's quality, cost, and latency. More agents can add model calls, communication, duplicated context, and integration work. The lecture's task comparisons show that performance depends on the workload and arrangement, not just agent count ([PDF pages 22-23](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=22)).

**Practical extension:** Searching three independent document collections may offer parallel work. Changing an API and all its callers creates dependencies that need ownership and integration. Both tasks can use multiple agents, but the second requires more than dispatching workers simultaneously.

For the interaction boundary, see [agent communication and delegation](agent-communication-and-delegation.md). For maintaining dependencies and ownership, see [shared state and task ownership](shared-state-and-task-ownership.md).

## Check your understanding

A lead agent delegates two independent searches and writes the answer from their reports. What orchestration arrangement is present? What additional costs should you measure before concluding that it improves on one agent?
