# Gemini LangGraph quickstart: tracing a research loop

**Source type:** Open-source implementation study, not personal deployment experience.

**Upstream snapshot:** [Gemini Fullstack LangGraph Quickstart commit `e34e569`](https://github.com/google-gemini/gemini-fullstack-langgraph-quickstart/tree/e34e569de465340e42f36cd3cab4fac0c3ce7036) (accessed October 10, 2026). Code links below use this commit so the described path stays fixed.

**Course connection:** [Lecture 5: LangGraph state, nodes, and edges](../lectures/05-frameworks-and-orchestration.md#part-3-langgraph---state-nodes-and-edges-pdf-pages-52-77), especially [the agent-loop edge decision](../lectures/05-frameworks-and-orchestration.md#an-agent-loop-uses-a-different-edge-decision). See also [workflows versus agents](../concepts/workflows-vs-agents.md) and [agentic retrieval and stopping](../concepts/agentic-retrieval-and-stopping.md).

## The question this implementation helps answer

In an iterative research agent, who decides whether to search again, and what prevents that loop from running indefinitely? The [backend graph][graph] offers a compact example of a model judgment inside a code-defined route. It is a separate example from the calendar and alert workflows discussed in Lecture 5, not a system used by the course.

## What the code does

The [state definitions][state] carry messages, search queries, research results, sources, and a research-loop count. List fields such as queries and results use reducers to combine updates from parallel search branches. The graph follows this path:

| Stage | Observation from the pinned source | Decision owner |
| --- | --- | --- |
| `generate_query` | A model produces a structured list of initial queries from the user's question. | Model chooses query text; code chooses this as the first node. |
| `continue_to_web_research` | Code creates a `Send` for each query, fanning out to `web_research`. | Code dispatches the branches. |
| `web_research` | Gemini uses its Google Search tool; the node collects text and citation sources into state. | Code invokes the search-enabled model for each query. |
| `reflection` | A model returns structured `is_sufficient`, `knowledge_gap`, and `follow_up_queries`; the node increments `research_loop_count`. | Model judges evidence sufficiency and suggests new queries. |
| `evaluate_research` | If `is_sufficient` is true **or** the loop count has reached `max_research_loops`, code routes to `finalize_answer`; otherwise it dispatches the follow-up queries with `Send`. | Code owns the branch and the hard loop limit; one branch input is the model's judgment. |
| `finalize_answer` | A model synthesizes the gathered results into an answer; code replaces short citation URLs with their original URLs. | Model writes the answer within a code-defined final step. |

The [graph wiring][graph] fixes `START -> generate_query -> web_research -> reflection`, with a conditional edge back to research or onward to finalization, then `END`. The [configuration][configuration] defaults `max_research_loops` to 2. The cap limits iterations, but reaching it does not establish that the evidence is sufficient or the answer is correct.

## Connection to Lecture 5

The lecture's calendar graph checks required fields in Python and follows a fixed branch. Here the model's `is_sufficient` result influences a conditional edge, while Python still defines the available routes, fan-out, and stop limit. This makes the control boundary more precise than calling the entire graph either "model-controlled" or "deterministic."

It also contrasts with the [alert-investigation field note](alert-investigation.md). That system maps known alerts to skills programmatically, validates proposed parameters, and pauses before system-changing actions for human approval. The quickstart's backend research graph has no comparable approval node; its visible tool activity is web research. These are different tasks and risk boundaries, so this is a comparison of control choices, not a recommendation to copy one policy into the other.

## How to evaluate a change

Proposed test cases would check whether the model declares research sufficient too early, whether follow-up queries address the stated knowledge gap, whether the loop limit stops an insufficient run, and whether answer claims are supported by the collected sources. Record the queries, search results, reflection output, chosen edge, and final citations for each case. A final answer alone would hide a premature stop or an unhelpful search loop.

**Boundary of this note:** This traces the pinned backend source. We have not run the application, measured answer quality, or verified its behavior across all search responses. The evaluation cases above are proposals, not reported results. This note does not claim that the quickstart implements human approval, production-grade citation validation, or the lecture's calendar workflow.

[graph]: https://github.com/google-gemini/gemini-fullstack-langgraph-quickstart/blob/e34e569de465340e42f36cd3cab4fac0c3ce7036/backend/src/agent/graph.py
[state]: https://github.com/google-gemini/gemini-fullstack-langgraph-quickstart/blob/e34e569de465340e42f36cd3cab4fac0c3ce7036/backend/src/agent/state.py
[configuration]: https://github.com/google-gemini/gemini-fullstack-langgraph-quickstart/blob/e34e569de465340e42f36cd3cab4fac0c3ce7036/backend/src/agent/configuration.py
