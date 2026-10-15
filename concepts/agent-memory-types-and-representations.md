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

## Practical extension: classify one preference

A saved conversation about aisle seats is episodic history. A profile entry extracted from it is semantic information. Instructions for booking a seat are procedural. Any of these included in the next prompt becomes available in working memory. This illustrates the categories; it is not an additional course example.

## Check your understanding

If a preference moves from a Markdown file to a database, did its memory type change? If it is retrieved into a prompt, did the model's weights change?
