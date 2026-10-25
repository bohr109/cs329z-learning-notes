# Gemini LangGraph quickstart: tracing a research loop

**Contributor:** [@bohr109](https://github.com/bohr109)

**Source type:** Open-source implementation study, not personal deployment experience.

**Evidence basis:** Inspection of the pinned backend source. The worked trace and evaluation cases are illustrative or proposed; the application was not run for this note.

**Upstream snapshot:** [Gemini Fullstack LangGraph Quickstart commit `e34e569`](https://github.com/google-gemini/gemini-fullstack-langgraph-quickstart/tree/e34e569de465340e42f36cd3cab4fac0c3ce7036) (accessed October 10, 2026). Code links below use this commit so the described path stays fixed.

**Course connections:** [Lecture 5: LangGraph state, nodes, and edges](../lectures/05-frameworks-and-orchestration.md#part-3-langgraph---state-nodes-and-edges-pdf-pages-52-77), especially [the agent-loop edge decision](../lectures/05-frameworks-and-orchestration.md#an-agent-loop-uses-a-different-edge-decision). See also [workflows versus agents](../concepts/workflows-vs-agents.md) and [agentic retrieval and stopping](../concepts/agentic-retrieval-and-stopping.md).

## Case and context

### The question this implementation helps answer

In an iterative research agent, who decides whether to search again, and what prevents that loop from running indefinitely? The [backend graph][graph] offers a compact example of a model judgment inside a code-defined route. It is a separate example from the calendar and alert workflows discussed in Lecture 5, not a system used by the course.

## Approach and evidence

### What the code does

The [state definitions][state] carry messages, search queries, research results, sources, and a research-loop count. List fields such as queries and results use reducers to combine updates from parallel search branches. The graph follows this path:

| Stage | Observation from the pinned source | Decision owner |
| --- | --- | --- |
| `generate_query` | A model produces a structured list of initial queries from the user's question, using the [query schema][schemas]. The prompt allows fewer than the configured maximum. | Model chooses query text; code chooses this as the first node. |
| `continue_to_web_research` | Code creates a `Send` for each query, fanning out to `web_research`. | Code dispatches the branches. |
| `web_research` | Gemini uses its Google Search tool; the node collects text and citation sources into state. | Code invokes the search-enabled model for each query. |
| `reflection` | A model returns structured `is_sufficient`, `knowledge_gap`, and `follow_up_queries`; the node increments `research_loop_count` once per reflection round, not once per search query. | Model judges evidence sufficiency and suggests new queries. |
| `evaluate_research` | If `is_sufficient` is true **or** the loop count has reached `max_research_loops`, code routes to `finalize_answer`; otherwise it dispatches the follow-up queries with `Send`. | Code owns the branch and the hard loop limit; one branch input is the model's judgment. |
| `finalize_answer` | A model synthesizes the gathered results into an answer; code replaces short citation URLs with their original URLs. | Model writes the answer within a code-defined final step. |

The [graph wiring][graph] fixes `START -> generate_query -> web_research -> reflection`, with a conditional edge back to research or onward to finalization, then `END`. The [configuration][configuration] defaults `max_research_loops` to 2. The cap limits iterations, but reaching it does not establish that the evidence is sufficient or the answer is correct.

```mermaid
flowchart TD
  Q["User question"] --> G["Generate initial queries: model"]
  G --> W["Fan out web searches: code"]
  W --> S["Collect summaries and sources"]
  S --> R["Reflect on sufficiency and gaps: model"]
  R --> D{"Sufficient or loop cap reached?"}
  D -- Yes --> A["Finalize answer and restore source URLs"]
  D -- No --> W
```

The diagram shows the main path. The initial fan-out can have multiple parallel searches; each later fan-out uses the model's follow-up queries. The [configuration][configuration] defaults to at most three initial queries, but the [prompt][prompts] asks the model to use only as many as needed.

### Worked example: an unanswered comparison

This is an illustrative trace, not an execution of the quickstart. Suppose the user asks how a fictional project's support policy changed from 2024 to 2025. The initial searches find a 2024 policy but no reliable 2025 policy.

| Round | Illustrative state after reflection | Code-defined next step |
| --- | --- | --- |
| 1 | `is_sufficient=false`; `knowledge_gap="2025 policy missing"`; one follow-up query; `research_loop_count=1` | Dispatch the follow-up query to `web_research`. |
| 2 | The new summary still lacks a 2025 policy; `is_sufficient=false`; `research_loop_count=2` | Route to `finalize_answer` because the default loop cap has been reached. |

The second route obeys the graph's stopping rule even though the evidence remains insufficient. A sound final answer would preserve that uncertainty; the route alone does not enforce it. The [finalization code][graph] asks a model to answer from the collected summaries, then replaces cited short URLs with original URLs from the gathered sources. That URL replacement is not a check that each claim is supported by its citation.

## Lessons and trade-offs

### How to evaluate a change

For controlled routing tests, provide known search summaries and reflection outputs, then record the chosen edge. Separate those tests from live-search checks of answer quality and citation support:

| Case to test | Expected behavior or question |
| --- | --- |
| The first reflection says `is_sufficient=true` | Does the graph finalize without a needless second search? Is the answer actually supported, or did the model stop too early? |
| The first reflection says `false` and supplies follow-up queries | Are those queries dispatched, and do they address the stated `knowledge_gap`? |
| The second reflection still says `false` under the default cap | Does the graph finalize as coded, and does the answer acknowledge the missing evidence? |
| A reflection says `false` but supplies no follow-up queries | What happens to an empty fan-out? The pinned code has no explicit recovery branch here; this behavior needs a test. |
| The answer cites a gathered source | Is the short URL restored to the original URL, and does the source actually support the cited claim? |

Record the initial queries, each search summary and source, reflection fields, loop count, chosen edge, and final citations for each case. A final answer alone would hide a premature stop or an unhelpful search loop. The [citation helpers][utils] insert source markers into search summaries; the final node only restores URLs that the answer used, so citation formatting and evidential support need separate checks.

## Course connections

### Connection to Lecture 5

The lecture's calendar graph checks required fields in Python and follows a fixed branch. Here the model's `is_sufficient` result influences a conditional edge, while Python still defines the available routes, fan-out, and stop limit. This makes the control boundary more precise than calling the entire graph either "model-controlled" or "deterministic."

It also contrasts with the [alert-investigation field note](alert-investigation.md). That system maps known alerts to skills programmatically, validates proposed parameters, and pauses before system-changing actions for human approval. The quickstart's backend research graph has no comparable approval node; its visible tool activity is web research. These are different tasks and risk boundaries, so this is a comparison of control choices, not a recommendation to copy one policy into the other.

## Limits and open questions

### Boundaries

This traces the pinned backend source. We have not run the application, measured answer quality, or verified its behavior across all search responses. The evaluation cases above are proposals, not reported results. This note does not claim that the quickstart implements human approval, production-grade citation validation, or the lecture's calendar workflow.

[graph]: https://github.com/google-gemini/gemini-fullstack-langgraph-quickstart/blob/e34e569de465340e42f36cd3cab4fac0c3ce7036/backend/src/agent/graph.py
[state]: https://github.com/google-gemini/gemini-fullstack-langgraph-quickstart/blob/e34e569de465340e42f36cd3cab4fac0c3ce7036/backend/src/agent/state.py
[configuration]: https://github.com/google-gemini/gemini-fullstack-langgraph-quickstart/blob/e34e569de465340e42f36cd3cab4fac0c3ce7036/backend/src/agent/configuration.py
[schemas]: https://github.com/google-gemini/gemini-fullstack-langgraph-quickstart/blob/e34e569de465340e42f36cd3cab4fac0c3ce7036/backend/src/agent/tools_and_schemas.py
[prompts]: https://github.com/google-gemini/gemini-fullstack-langgraph-quickstart/blob/e34e569de465340e42f36cd3cab4fac0c3ce7036/backend/src/agent/prompts.py
[utils]: https://github.com/google-gemini/gemini-fullstack-langgraph-quickstart/blob/e34e569de465340e42f36cd3cab4fac0c3ce7036/backend/src/agent/utils.py
