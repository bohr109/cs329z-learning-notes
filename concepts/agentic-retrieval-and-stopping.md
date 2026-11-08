# Agentic retrieval and stopping

**Course source:** [Lecture 3: Agentic RAG](../lectures/03-rag-and-agents.md#part-4-agentic-rag---retrieval-inside-the-loop-pdf-pages-56-61) | [PDF pages 56-61](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=56)

## The question

Who decides whether to retrieve, what to search for, and when there is enough evidence to stop?

## Retrieval as a decision

A basic RAG pipeline retrieves before answering. In agentic RAG, retrieval can also be an action taken during the loop. The lecture highlights three choices: **retrieve or answer directly**, **formulate the next query**, and **judge whether the result is sufficient**. Self-RAG trains a model to retrieve and critique its evidence and output; CRAG adds a critic of retrieval quality; Search-R1 trains a multi-turn search policy. They are different approaches to controlling retrieval, not a requirement to use learned search in every system.

A usable stopping rule answers both sides of the decision: when the evidence supports an answer, and when the system should state uncertainty or hand off. Additional searches can add latency and misleading context, while stopping too early can hide missing evidence. A practical design should specify allowed sources, a search or time budget, an evidence-sufficiency check, and the fallback when the budget is exhausted. Trace each query, returned evidence, and decision to continue or stop so a failure can be located.

## Connection to practice

The [alert-investigation system](../field-notes/alert-investigation.md) uses code to select one skill. That skill fixes all queries and checks; there has been no need for the model to choose additional ones based on earlier results. The model interprets the collected evidence, and a programmatic verifier plus human approval stand between a proposed action and a system change. This is a bounded hybrid workflow, not an example of learned retrieval over skills. See [Workflows versus agents](workflows-vs-agents.md) for the broader question of where decisions should live.

The [verification-gates field note](../field-notes/agent-pipeline-verification-gates.md#layer-2-meaning--is-the-conclusion-grounded-and-was-the-verification-actually-run) treats a coding pipeline's question rounds as retrieval and stopping "applied to asking people rather than searching". An agent may ask a question only after checking the codebase, the project profile, prior decision records, and, when a read-only connection is provided, the real database. A clarification skill has a budget of "at most three questions per round and five per session," and if five questions do not converge, "it reports the remaining risk instead of continuing."

The [Gemini LangGraph quickstart study](../field-notes/gemini-langgraph-research-agent.md#worked-example-an-unanswered-comparison) reads the pinned source of an open-source research graph without running it: a model writes the search queries and judges whether the evidence is sufficient, and code routes to the final answer step once the model says it is or a loop cap is reached. In the note's illustrative trace, the cap is reached with the evidence still insufficient, and the author observes: "A sound final answer would preserve that uncertainty; the route alone does not enforce it." In this page's terms, an exhausted budget leads to the same step as sufficient evidence, and the note proposes testing whether the answer then acknowledges the missing evidence.

## Check your understanding

The first search returns a document about the right service but from last quarter. What evidence would justify another search, an answer, or an escalation? Which of those choices could your application make deterministically?
