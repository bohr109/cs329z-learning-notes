# Agent-computer interfaces for coding

**Course source:** [Lecture 18: Coding agents and harness design](../lectures/18-coding-and-software-agents.md#part-4-coding-agents-and-harness-design-pdf-pages-51-73) | [PDF pages 54-63](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=54)

## The question

How can an interface help a coding agent find the right code, make a change, and recover when a command fails?

## Design the action and its feedback together

An **agent-computer interface (ACI)** defines how a model interacts with a computer. It includes the available commands and the format of the feedback those commands return. The broader [agent harness](agent-harness-design.md) also manages the execution loop, stopping conditions, permissions, and what history the model sees. [SWE-agent paper](https://arxiv.org/abs/2405.15793)

| Problem | Interface choice |
| --- | --- |
| A search has many matches. | Return matching files and lines together when they fit. If the result is too broad, tell the model to narrow the query. |
| A file dump buries the relevant code. | Show a bounded window with filenames and line numbers, and let the model request adjacent lines. |
| An edit could leave a file in an invalid state. | Check the proposed edit for syntax errors, leave the original in place on rejection, and return the affected lines with the error. |
| A command returns no text. | Say explicitly that it produced no output. A successful command can be silent, so keep the execution status visible as separate evidence. |

The SWE-agent examples show why output design matters after the call. A syntax check can keep a broken edit from shaping the next step. Behavioral tests still determine whether the edit resolves the issue. See [tool legibility](tool-legibility.md) for the same design question across other tools. [PDF pages 58-60](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=58)

## Test the interface change

An **ablation** changes or removes one component to estimate its contribution. In the lecture's SWE-bench Lite example, replacing summarized search with results shown one at a time lowered the resolve rate from 18% to 12% in the reported setup. The result applies to the tested model, interface, and tasks. Later examples such as mini-SWE-agent show why the same trade-off is worth revisiting as models change. [PDF page 62](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=62) · [PDF page 70](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=70)

**Practical extension.** To test a new search interface, keep the model, tasks, budget, and grader fixed. Compare task success alongside the number of search turns and inspect traces to see whether the agent found the relevant file earlier. That helps distinguish a better interface from a run that simply spent more time searching. See [benchmark tasks and evaluation protocols](benchmark-tasks-and-evaluation-protocols.md).

## Check your understanding

A command exits successfully and prints nothing. What can the harness tell the model immediately? What should the agent inspect if it needs to confirm that the command made the intended change?
