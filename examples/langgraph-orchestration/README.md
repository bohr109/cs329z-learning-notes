# LangGraph orchestration: a runnable notebook

<!-- TODO: Replace this line with one or two sentences on what the notebook demonstrates and who it is for. -->

**Contributor example, not a course lab.** This notebook was written for these notes. It follows the LangGraph concepts in [Lecture 5, Part 3](../../lectures/05-frameworks-and-orchestration.md#part-3-langgraph---state-nodes-and-edges-pdf-pages-52-77) and the durability questions in [Part 5](../../lectures/05-frameworks-and-orchestration.md#part-5-orchestration-and-telemetry-pdf-pages-90-122). The lecture demonstrates durability with Temporal, not LangGraph. The human-approval pause in section 6 uses LangGraph checkpointing and interrupts. That section is a practical extension, not something the slides demonstrate.

Parts of the notebook are adapted from [LangChain Academy](https://github.com/langchain-ai/langchain-academy) (MIT License). See [Sources and license](#sources-and-license).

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
| Pause before a side effect for human approval | A person approves, edits, or stops the run before the calendar write | Practical extension. The lecture notes say a workflow could "pause for approval" ([Recap](../../lectures/05-frameworks-and-orchestration.md#recap-dspy-langgraph-and-langchain)) and that the prebuilt agent example does not mean a model may act without validation or approval ([agent loop](../../lectures/05-frameworks-and-orchestration.md#an-agent-loop-uses-a-different-edge-decision)) |

## Run it

Requirements:

- [uv](https://docs.astral.sh/uv/). It reads `.python-version` and downloads Python 3.13 if you do not have it.
- Two packages: `langgraph` and `notebook`. They are listed in `pyproject.toml`, and `uv.lock` pins the exact versions that were tested.
- TODO: Does it need a model API key? If it does, say which one, and give a way to run it without a key, such as a stub node.

From the repository root:

```sh
cd examples/langgraph-orchestration
uv sync                              # create .venv and install the locked versions
uv run jupyter notebook langgraph_orchestration.ipynb
```

Without uv, use Python 3.12 or later. `requirements.txt` lists the same two packages:

```sh
python -m venv .venv
# Windows: .venv\Scripts\activate    macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
jupyter notebook langgraph_orchestration.ipynb
```

A test install on 2026-12-05 resolved Python 3.13.18, langgraph 1.2.25, langchain-core 1.9.1, pydantic 2.14.4, and notebook 7.6.6.

Section 4 draws the graph. `draw_mermaid_png()` sends the diagram to an online renderer by default, so it needs a network connection. `draw_mermaid()` returns the diagram text without a network connection.

## What you should see

<!--
TODO: Describe the expected output of each section before the reader runs it, then show the recorded output or a graph image.
Put images in an `images/` folder next to this README, like examples/react-trace/.
-->

## What this does not show

<!-- TODO: State the limits honestly. For example: -->

- TODO: One small graph, not a production deployment.
- TODO: The pause in section 6 keeps its checkpoint in memory (`MemorySaver`). If the process stops, the checkpoint is gone. That is different from the Temporal durability in Lecture 5, where progress survives a worker crash. See [durable execution and retries](../../concepts/durable-execution-and-retries.md).
- TODO: Human approval shows who may allow a side effect. It does not by itself check that the approved values are correct.
- TODO: A routing check confirms that fields are present. It does not confirm that their values are correct.

## Sources and license

The notebook adapts code and ideas from these [LangChain Academy](https://github.com/langchain-ai/langchain-academy) notebooks. The adaptation changes the examples so they follow the Lecture 5 calendar workflow.

<!-- TODO: Keep only the sources you actually adapt, and update the "Adapted in" column. -->

| Source notebook | Adapted in | Change |
| --- | --- | --- |
| [Module 2: `state-schema.ipynb`](https://github.com/langchain-ai/langchain-academy/blob/main/module-2/state-schema.ipynb) | 1. State, 3. Conditional route | The random mood route is replaced by a check that the required fields are present. |
| [Module 2: `state-reducers.ipynb`](https://github.com/langchain-ai/langchain-academy/blob/main/module-2/state-reducers.ipynb) | 2. Nodes | TODO |
| [Module 3: `dynamic-breakpoints.ipynb`](https://github.com/langchain-ai/langchain-academy/blob/main/module-3/dynamic-breakpoints.ipynb), [`breakpoints.ipynb`](https://github.com/langchain-ai/langchain-academy/blob/main/module-3/breakpoints.ipynb), [`edit-state-human-feedback.ipynb`](https://github.com/langchain-ai/langchain-academy/blob/main/module-3/edit-state-human-feedback.ipynb) | 6. Human approval | The pause is moved from a model-driven tool loop to the step before the calendar write. No model API key is needed. |

LangChain Academy is distributed under the MIT License. A copy is in [LICENSE-langchain-academy](LICENSE-langchain-academy). It covers the adapted LangChain Academy code, not this whole folder.

<details>
<summary>MIT License text</summary>

```text
MIT License

Copyright (c) 2026 LangChain, Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

</details>

## Related notes

- [Lecture 5: Frameworks and Orchestration](../../lectures/05-frameworks-and-orchestration.md)
- [Workflows versus agents](../../concepts/workflows-vs-agents.md)
- [Durable execution and retries](../../concepts/durable-execution-and-retries.md)
- [Gemini LangGraph research-loop field note](../../field-notes/gemini-langgraph-research-agent.md): an implementation study of a larger open-source LangGraph agent
