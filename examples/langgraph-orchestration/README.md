# LangGraph orchestration: a runnable notebook

Lecture 5 builds a small calendar workflow in LangGraph: read a request, check that it has a title, date, and time, then add it to a calendar. This notebook rebuilds that workflow in code you can run and change. You don't need a model API key. The two steps that call a model in the lecture are replaced by simple Python stand-ins.

**This is a contributor example, not a course lab.** It was written for these notes and follows [Lecture 5, Part 3](../../lectures/05-frameworks-and-orchestration.md#part-3-langgraph---state-nodes-and-edges-pdf-pages-52-77). Section 6, where the run stops and waits for a person to approve the calendar write (simulated: it only prints the event), goes beyond the slides. The lecture covers that kind of durability with Temporal, not LangGraph ([Part 5](../../lectures/05-frameworks-and-orchestration.md#part-5-orchestration-and-telemetry-pdf-pages-90-122)).

Some of the code is adapted from [LangChain Academy](https://github.com/langchain-ai/langchain-academy) under the MIT License. Details are under "Sources and license" below.

Contributed by [@Chu-c-git](https://github.com/Chu-c-git).

## Purpose

The notebook helps you answer two questions:

- In this workflow, who decides what happens next: Python code, a person, or the model?
- How can a run stop right before it writes to the calendar, wait for a person, and then pick up where it left off?

<details>
<summary><strong>What it shows</strong></summary>

| Notebook section | What you learn | Where the lecture covers it |
| --- | --- | --- |
| 1. State, 2. Nodes | The state is shared data every step can read. Each step returns only the fields it changes. | [Part 3](../../lectures/05-frameworks-and-orchestration.md#part-3-langgraph---state-nodes-and-edges-pdf-pages-52-77), [PDF pages 53-64](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=53) |
| 3. Conditional route, 5. Run both paths | A Python function picks the next step, so the graph is a workflow, not an agent. | [A conditional calendar workflow](../../lectures/05-frameworks-and-orchestration.md#a-conditional-calendar-workflow), [PDF pages 66-71](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=66) |
| 4. Visualize the graph | A picture of every path the graph allows. | The route diagram in [A conditional calendar workflow](../../lectures/05-frameworks-and-orchestration.md#a-conditional-calendar-workflow) |
| 6. Pause for human approval | A person approves, edits, or rejects the event before it is written. | Not in the slides. The lecture notes say a workflow could "pause for approval" ([Recap](../../lectures/05-frameworks-and-orchestration.md#recap-dspy-langgraph-and-langchain)), and that the prebuilt agent example does not mean a model may act without checks or approval ([agent loop](../../lectures/05-frameworks-and-orchestration.md#an-agent-loop-uses-a-different-edge-decision)). |

</details>

## Run it

You need:

- [uv](https://docs.astral.sh/uv/). It reads `.python-version` and downloads Python 3.13 for you if needed.
- An internet connection, only for drawing the graph pictures.

That's all. `uv sync` installs the two packages, `langgraph` and `notebook`, at the exact versions in `uv.lock`.

From the repository root:

```sh
cd examples/langgraph-orchestration
uv sync                              # create .venv and install the locked versions
uv run jupyter notebook langgraph_orchestration.ipynb
```

No uv? Use Python 3.12 or later and `requirements.txt`:

```sh
python -m venv .venv
# Windows: .venv\Scripts\activate    macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
jupyter notebook langgraph_orchestration.ipynb
```

Tested on 2026-12-05 with Python 3.13.18, langgraph 1.2.25, langchain-core 1.9.1, pydantic 2.14.4, and notebook 7.6.6.

The graph pictures come from `draw_mermaid_png()`, which sends the diagram to an online service. If you're offline, `print(graph.get_graph().draw_mermaid())` prints the diagram as text instead.

<details>
<summary><strong>Run it in VS Code</strong></summary>

If you open the whole repository in VS Code, the kernel picker won't show this folder's `.venv`. VS Code only looks for one at the top of the folder you opened. Point it there once:

1. Run `uv sync` in this folder, so `.venv` exists.
2. Open the Command Palette, run **Python: Select Interpreter**, and choose **Enter interpreter path...**.
3. Enter `examples/langgraph-orchestration/.venv/Scripts/python.exe` on Windows, or `examples/langgraph-orchestration/.venv/bin/python` on macOS and Linux.
4. In the notebook, open the kernel picker and choose **Select Another Kernel** → **Python Environments** → `langgraph-orchestration`. If it isn't listed, refresh the list.

Or skip these steps: open `examples/langgraph-orchestration` itself as your VS Code folder, and VS Code finds `.venv` on its own.

</details>

<details>
<summary><strong>Sources and license</strong></summary>

Parts of the notebook come from these [LangChain Academy](https://github.com/langchain-ai/langchain-academy) notebooks, reworked to follow the Lecture 5 calendar workflow.

| Source notebook | Used in | What changed |
| --- | --- | --- |
| [Module 2: `state-schema.ipynb`](https://github.com/langchain-ai/langchain-academy/blob/main/module-2/state-schema.ipynb) | 1. State, 2. Nodes, 3. Conditional route | Section 2 keeps the random "mood" graph as a warm-up, with the state renamed `MoodState`. Section 3 swaps the random choice for a check that the calendar fields are filled in. |
| [Module 3: `dynamic-breakpoints.ipynb`](https://github.com/langchain-ai/langchain-academy/blob/main/module-3/dynamic-breakpoints.ipynb), [`breakpoints.ipynb`](https://github.com/langchain-ai/langchain-academy/blob/main/module-3/breakpoints.ipynb), [`edit-state-human-feedback.ipynb`](https://github.com/langchain-ai/langchain-academy/blob/main/module-3/edit-state-human-feedback.ipynb) | 6. Human approval | The originals pause a model that is calling tools. Here the pause sits right before the calendar write, and no model API key is needed. |

LangChain Academy uses the MIT License. A copy is in [LICENSE-langchain-academy](LICENSE-langchain-academy). It covers the adapted LangChain Academy code, not this whole folder.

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

</details>

## Related notes

- [Lecture 5: Frameworks and Orchestration](../../lectures/05-frameworks-and-orchestration.md)
- [Workflows versus agents](../../concepts/workflows-vs-agents.md)
- [Durable execution and retries](../../concepts/durable-execution-and-retries.md)
- [Gemini LangGraph research-loop field note](../../field-notes/gemini-langgraph-research-agent.md): an implementation study of a larger open-source LangGraph agent
