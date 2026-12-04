# Always-on agent architecture

**Course source:** [Lecture 19: Perceive — the always-on loop](../lectures/19-proactive-agents.md#part-2-perceive---the-always-on-loop-pdf-pages-15-20) | [PDF pages 15–20](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=15) and [pages 46–49](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=46)

## The question

How can an agent stay available between interactions while using the model in short runs?

## Separate the event, the run, and the session

An event receiver and scheduler can stay available between model calls. An incoming event or a due timer **triggers** a run. An **observation** supplies evidence for its decision. The same calendar event can do both, while a calendar lookup inside the run supplies evidence on demand. A **session** can span several runs. The run can save progress and finish while waiting for new information or approval. When the reply arrives, it can trigger another run in the same session. [Lecture 19: One brief run in an ongoing cycle](../lectures/19-proactive-agents.md#one-brief-run-in-an-ongoing-cycle)

The OpenClaw example separates the gateway that receives messages from the model that runs on demand. Coco separates an ongoing **observer**, which determines whether to offer help, from an **execution agent**, which receives relevant context when work is handed off. These are different places to separate availability, observation, and execution. [Lecture 19: OpenClaw](../lectures/19-proactive-agents.md#openclaw-separates-the-gateway-from-model-execution) · [Lecture 19: Coco](../lectures/19-proactive-agents.md#coco-separates-observation-from-execution)

## Practical extension

For a scheduled calendar check, record which event started the run, what progress needs to survive it, and what a reply must refer to before execution continues. A retried run should check whether a proposed change has already been applied. Scope what the observer captures and what it passes to the execution agent. [Durable execution and retries](durable-execution-and-retries.md) · [Appropriate use of personal memory](appropriate-use-of-personal-memory.md)

## Check your understanding

A timer wakes the agent, and the user approves its proposed change an hour later. Which event starts each run, and what must the agent recover before acting?
