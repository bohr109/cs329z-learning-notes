# Shared state and task ownership

**Course source:** [Lecture 8: Coordination infrastructure](../lectures/08-multi-agent-systems.md#part-4-coordination-infrastructure-and-patterns) and [engineering swarm](../lectures/08-multi-agent-systems.md#part-6-case-study---engineering-swarm) | [PDF pages 52-60](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=52) and [87-89](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=87)

## The question

How do agents know the current plan, who owns each task, and which prior experience is useful?

## Give different records different jobs

| Record | Main question | Typical content |
| --- | --- | --- |
| **Transcript or trace** | What happened? | Messages, tool calls, and observations. |
| **Task ledger** | What is the current work state? | Objective, facts, plan, owners, dependencies, blockers, and progress. |
| **Task claim** | Who is currently taking this work? | A visible ownership record synchronized between workers. |
| **Shared experience memory** | What can earlier work teach this team? | Retrieved episodes, task relationships, and derived lessons. |

A ledger saves workers from reconstructing the current plan from an entire transcript. In Magentic-One, the task ledger records facts, guesses, and the plan; a separate progress ledger checks completion, loops, progress, and the next speaker ([PDF page 55](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=55)).

G-Memory addresses recall across experience: its insight graph retains abstractions, its query graph indexes related tasks, and its interaction graph retains agent interactions ([PDF pages 58-60](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=58)). A current task assignment and a lesson from an earlier task can share storage, but serve different purposes. See [agent memory types and representations](agent-memory-types-and-representations.md).

## Ownership needs a lifecycle

The compiler case study illustrates claiming work, implementing locally, integrating through Git, and releasing the claim. Later sessions read progress files ([PDF pages 87-88](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=87)). A claim communicates ownership; it does not prove that the promised change was implemented or verified.

**Practical extension:** A useful task record makes the owner, dependency, expected result, and acceptance evidence explicit. A stale claim can block work, and two workers can act on different versions of the plan. Decide how updates become visible, how competing claims are handled, and how abandoned work is reassigned. These are design questions, not guarantees supplied by writing a Markdown file.

Role division assigns tasks; resource division sets modification boundaries; negotiation revises an agreement. [Workspace isolation and integration](workspace-isolation-and-integration.md) provides a complementary mechanism for independent editing. Neither replaces checks that commitments were fulfilled; see [multi-agent coordination failures](multi-agent-coordination-failures.md).

## Check your understanding

A transcript says A originally owned a task, but the current ledger assigns it to B. Which record should guide dispatch? What evidence is still needed before marking B's task complete?
