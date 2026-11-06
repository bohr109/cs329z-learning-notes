# Context engineering for agents

**Course source:** [Lecture 2: LLMs for agents](../lectures/02-llms-for-builders.md#part-5-llms-for-agents-slides-149-173) | [PDF pages 160-173](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=160)

**Further course source:** [Lecture 6: Context management patterns](../lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75) | [PDF pages 56-75](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=56)

## The question

What should an agent put in the model's context at each step, and what should it leave out or retrieve later?

## The idea

An agent's context can include instructions, conversation history, memories, tool results, and files ([PDF page 162](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=162)). Context engineering chooses and arranges that material for the current decision. It is more than writing a good system prompt: the useful information can change after every tool call.

The lecture's [context-rot examples (PDF pages 163-164)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=163) show why fitting information into the window is not enough. A long history can make the relevant fact harder to use and more expensive to process. The practical choices are:

- **Select:** Include the instructions and evidence needed now; retrieve relevant memories or files instead of loading everything ([PDF pages 166-167](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=166)).
- **Order:** When possible, append new material after a stable prefix so cached computations can be reused. Do not let cache efficiency override correctness ([PDF pages 168-169](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=168)).
- **Compact:** If history must be shortened, preserve facts and constraints needed for the next action. A summary that drops a critical requirement can change behavior ([PDF page 171](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=171)).
- **Evaluate:** Compare context choices on representative tasks instead of assuming more context or less context is always better ([PDF page 170](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=170)).

The lecture also introduces **recursive language models**, which inspect and delegate over material kept outside a single model context ([PDF pages 172-173](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=172)). This is another design option, not a default recipe.

Lecture 6 gives two guiding principles for context management: focus the context on what the current task needs, and preserve continuity so requirements, constraints, progress, and useful findings survive across calls ([PDF page 59](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=59)). It groups the design choices into five patterns that can be combined: a persistent event log, memory offloading, compaction, observation masking, and context isolation ([PDF pages 61-71](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=61)).

## Connection to practice

The [alert-investigation field note](../field-notes/alert-investigation.md) describes selecting a known skill in code and carrying known parameter values forward rather than making the model reconstruct them from a growing history. That is one way to reduce dependence on the model remembering every detail; it is an observation from practice, not a claim made by the lecture.

The [CLI configuration field note](../field-notes/cli-calls-inherit-user-config.md#course-connections) describes a web app where, in local development, what reached the model "had two authors: the app wrote the prompt, and the CLI added my personal configuration." The app's own logs record only the prompt it sends, and the added configuration turned up in the CLI's session transcripts instead: "Checking the assembled context, not the prompt the code sends, is what found the gap."

## Further reading

[Route Context Just in Time](https://github.com/lopopolo/harness-engineering/blob/trunk/docs/just-in-time-context/README.md) is an external practitioner's perspective, not Stanford course material. Its sections on using `AGENTS.md` as a map, delivering context in phases, and letting the worker discover the next layer show how a small starting context can route an agent to relevant documents when needed. The context-curator sidecar and publication controls later in the essay are advanced design proposals beyond Lecture 2.

## Check your understanding

An agent has a long history of tool results but only one result matters for the next decision. What would you keep in the immediate context, and what could remain retrievable? Which requirements must survive any compaction?
