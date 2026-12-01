# LangGraph orchestration: a runnable notebook

<!-- TODO: Replace this line with one or two sentences on what the notebook demonstrates and who it is for. -->

**Contributor example, not a course lab.** This notebook was written for these notes. It follows the LangGraph concepts in [Lecture 5, Part 3](../../lectures/05-frameworks-and-orchestration.md#part-3-langgraph---state-nodes-and-edges-pdf-pages-52-77) and the durability questions in [Part 5](../../lectures/05-frameworks-and-orchestration.md#part-5-orchestration-and-telemetry-pdf-pages-90-122). The lecture demonstrates durability with Temporal, not LangGraph. Any LangGraph persistence feature used here is a practical extension and is not something the slides claim.

Contributed by [@Chu-c-git](https://github.com/Chu-c-git).

## Purpose

<!--
TODO: State the one question this notebook answers. Examples:
- How do state, nodes, and edges map to running code?
- Who chooses the next step: a Python routing function or the model?
- What happens to a run's progress when a step fails or the process stops?
Pick one or two. A narrow notebook is easier to read than a full tour.
-->

## What it shows

<!-- TODO: Keep only the rows the notebook actually demonstrates. -->

| Notebook section | Lecture concept | Where the lecture covers it |
| --- | --- | --- |
| Define state, nodes, and edges | State as a shared workspace; nodes return partial updates | [Part 3](../../lectures/05-frameworks-and-orchestration.md#part-3-langgraph---state-nodes-and-edges-pdf-pages-52-77), [PDF pages 53-64](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=53) |
| Conditional route | Python decides the branch, so the graph is a workflow | [A conditional calendar workflow](../../lectures/05-frameworks-and-orchestration.md#a-conditional-calendar-workflow), [PDF pages 66-71](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=66) |
| Visualize the graph | Making the control flow explicit | TODO |
| Persist and resume a run | Durability: progress survives a failure or a wait | [Part 5](../../lectures/05-frameworks-and-orchestration.md#part-5-orchestration-and-telemetry-pdf-pages-90-122); practical extension in LangGraph |

## Run it

<!-- TODO: Fill in after the notebook works. Pin the versions you tested with. -->

Requirements:

- Python TODO or later
- `langgraph==TODO` (see `requirements.txt`)
- TODO: Does it need a model API key? If it does, say which one, and give a way to run it without a key, such as a stub node.

```sh
pip install -r requirements.txt
jupyter notebook langgraph_orchestration.ipynb
```

## What you should see

<!--
TODO: Describe the expected output of each section before the reader runs it, then show the recorded output or a graph image.
Put images in an `images/` folder next to this README, like examples/react-trace/.
-->

## What this does not show

<!-- TODO: State the limits honestly. For example: -->

- TODO: One small graph, not a production deployment.
- TODO: Persistence in a notebook's memory is not the same as durable execution across worker crashes. See [durable execution and retries](../../concepts/durable-execution-and-retries.md).
- TODO: A routing check confirms that fields are present. It does not confirm that their values are correct.

## Related notes

- [Lecture 5: Frameworks and Orchestration](../../lectures/05-frameworks-and-orchestration.md)
- [Workflows versus agents](../../concepts/workflows-vs-agents.md)
- [Durable execution and retries](../../concepts/durable-execution-and-retries.md)
- [Gemini LangGraph research-loop field note](../../field-notes/gemini-langgraph-research-agent.md): an implementation study of a larger open-source LangGraph agent
