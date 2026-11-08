# Agent memory types and representations

**Course source:** [Lecture 7: Types of agent memory](../lectures/07-agent-memory-architectures.md#part-2-types-of-agent-memory-pdf-pages-14-22) | [PDF pages 14-29](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=14)

## The question

When we say an agent "remembers," what kind of information does it retain, and how does that information reach the model?

## Separate role, representation, and access

The lecture uses CoALA to distinguish four memory roles ([PDF pages 16-20](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=16)):

| Role | Question it answers | Typical content |
| --- | --- | --- |
| **Working** | What is available for this decision now? | Current context: goals, messages, observations, and retrieved material |
| **Episodic** | What happened? | Conversation records and action trajectories |
| **Semantic** | What is known? | Facts, preferences, and general knowledge |
| **Procedural** | How is a task performed? | Instructions, rules, and skills |

A retrieved conversation remains episodic information while becoming part of working memory. These roles need not be mutually exclusive labels for a piece of text.

The [parametric/context distinction on PDF page 21](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=21) asks a separate question. **Parametric memory** is encoded in model weights through training; **context memory** is supplied in the current input. Retrieving a fact or skill changes what the model can use without updating its weights. The slide treats conversation recall as context memory, not a searchable log inside model weights.

Storage is another choice: files, database records, and graph relationships can represent different memory types ([PDF pages 24-28](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=24)). Semantic memory does not require vector search; procedural memory does not require a particular file format. See [stored history and model context](stored-history-and-model-context.md) for why retention alone does not make information visible on the next call.

[Lecture 1's memory section](../lectures/01-introduction-to-agentic-systems.md#agent-memory) introduces three of the four roles above (episodic, semantic, and procedural) and sorts memory by content only, in a scheme "inspired by human long-term memory systems" ([PDF page 46](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=46)). Its examples come from two systems. For episodic and semantic memory, generative agents retrieve timestamped events by recency, importance, and relevance, and write reflections from their observations; for procedural memory, Voyager keeps a library of code skills ([PDF pages 47-49](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=47)).

## Current team state versus recalled experience

[Lecture 8's coordination infrastructure](../lectures/08-multi-agent-systems.md#part-4-coordination-infrastructure-and-patterns) adds a multi-agent perspective ([PDF pages 54-60](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=54)). A task ledger records the current plan, assignments, blockers, and progress. Shared experience memory recalls useful earlier work. They can use similar storage while answering different questions.

G-Memory illustrates connected representations: an interaction graph stores agent interactions, a query graph indexes related tasks, and an insight graph retains generalizable lessons. These are one architecture's organization, not additional universal memory types. Retrieved episodes or lessons become available to a decision only when the system supplies them to the relevant agent.

**Practical extension:** "B owns this task now" should not be treated like a durable lesson about how all future tasks work. Keep current ownership separate from reusable experience and update each according to its purpose. See [shared state and task ownership](shared-state-and-task-ownership.md).

## Practical extension: classify one preference

A saved conversation about aisle seats is episodic history. A profile entry extracted from it is semantic information. Instructions for booking a seat are procedural. Any of these included in the next prompt becomes available in working memory. This illustrates the categories; it is not an additional course example.

## Connection to practice

The [personal agent OS field note](../field-notes/personal-agent-os-memory.md#reading-this-against-lecture-7) describes a design that gave procedure (workflow and skill files) and knowledge (condensed learnings) their own stores, while progress, "the state of unfinished work", had none. Every active project ended up keeping a handoff file with its status, work in progress, next steps, and items waiting on the author, and the author proposes a per-project progress store with a fixed schema. That would give progress a store of its own, apart from the condensed learnings, much as this page separates a task ledger from shared experience memory.

This is contributor experience with one system, not a course example.

## Check your understanding

If a preference moves from a Markdown file to a database, did its memory type change? If it is retrieved into a prompt, did the model's weights change?
