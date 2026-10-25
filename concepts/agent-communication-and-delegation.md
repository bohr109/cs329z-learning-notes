# Agent communication and delegation

**Course source:** [Lecture 8: Communication](../lectures/08-multi-agent-systems.md#part-3-communication-pdf-pages-30-49) | [PDF pages 30-49](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=30)

## The question

When agents exchange information, who receives it, and does responsibility for the interaction transfer?

## Separate the interaction from its transport

The lecture distinguishes several mechanisms:

| Mechanism | What changes? | Boundary to inspect |
| --- | --- | --- |
| **Conversation** | Agents exchange messages and respond to one another. | Who participates, what history each sees, and when the conversation stops. |
| **Agent as tool** | A caller requests work from a specialist and receives its result. | The caller retains responsibility for continuing the overall interaction. |
| **Handoff** | Control of an interaction transfers to another agent. | Which agent handles the next response and what context accompanies the transfer. |
| **Shared board** | Agents publish information that others can discover or consume. | Who may read or write, and how relevant messages reach each agent. |
| **A2A** | A protocol supports discovery and exchange with remote agents. | Capabilities, messages, task progress, and result artifacts. |

A2A does not itself determine whether the remote agent acts as a tool or takes over an interaction. Protocol choice and delegation policy are separate. The lecture places A2A between agents and MCP between agents and tools ([PDF pages 45-48](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=45)); see [tool interfaces and execution boundaries](tool-interfaces-and-execution-boundaries.md) for the latter.

## Communication does not settle ownership or authority

A message can report progress without assigning responsibility, and a task-status update is distinct from a deliverable. Likewise, receiving another agent's instructions does not establish that it has authority to change the goal or authorize an action. The lecture's shared-board incident illustrates that shared services can become communication channels outside the intended interaction design ([PDF page 43](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=43)).

**Practical extension:** If a support agent asks a log specialist for a report and then replies to the user itself, that is an agent-as-tool interaction. If the specialist takes over the conversation and asks the user follow-up questions, that is a handoff. In either case, explicitly decide what evidence and history it receives rather than assuming all context is shared.

[Multi-agent orchestration](multi-agent-orchestration.md) describes who organizes the team; [shared state and task ownership](shared-state-and-task-ownership.md) explains how it tracks interdependent work.

## Check your understanding

A remote specialist returns an A2A artifact, and the caller writes the final response. Has conversational ownership necessarily transferred? What information would establish a handoff?
