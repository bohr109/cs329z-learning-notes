# Context engineering for agents

**Course source:** [Lecture 2: LLMs for agents](../lectures/02-llms-for-builders.md#part-5-llms-for-agents-slides-149-173) | [PDF pages 160-173](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=160)

**Further course source:** [Lecture 6: Context management patterns](../lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75) | [PDF pages 56-75](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=56)

## The question

What should an agent put in the model's context at each step, and what should it leave out or retrieve later?

## The idea

An agent's context can include instructions, conversation history, memories, tool results, and files ([PDF page 162](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=162)). Context engineering chooses and arranges that material for the current decision. It is more than writing a good system prompt: the useful information can change after every tool call.

The lecture's [context-rot examples (PDF pages 163-164)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=163) show why fitting information into the window is not enough. A long history can make the relevant fact harder to use and more expensive to process. See [attention and usable context](attention-and-usable-context.md) for why a model can accept a long input yet still miss a detail inside it. The practical choices are:

- **Select:** Include the instructions and evidence needed now; retrieve relevant memories or files instead of loading everything ([PDF pages 166-167](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=166)).
- **Order:** When possible, append new material after a stable prefix so cached computations can be reused. Do not let cache efficiency override correctness ([PDF pages 168-169](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=168)).
- **Compact:** If history must be shortened, preserve facts and constraints needed for the next action. A summary that drops a critical requirement can change behavior ([PDF page 171](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=171)).
- **Evaluate:** Compare context choices on representative tasks instead of assuming more context or less context is always better ([PDF page 170](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=170)).

The lecture also introduces **recursive language models**, which inspect and delegate over material kept outside a single model context ([PDF pages 172-173](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=172)). This is another design option, not a default recipe.

Lecture 6 gives two guiding principles for context management: focus the context on what the current task needs, and preserve continuity so requirements, constraints, progress, and useful findings survive across calls ([PDF page 59](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=59)). It groups the design choices into five patterns that can be combined: a persistent event log, memory offloading, compaction, observation masking, and context isolation ([PDF pages 61-71](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=61)). See [stored history and model context](stored-history-and-model-context.md) for how these patterns change what reaches the model while the original record can be kept.

## Connection to practice

The [alert-investigation field note](../field-notes/alert-investigation.md) describes selecting a known skill in code and carrying known parameter values forward rather than making the model reconstruct them from a growing history. That is one way to reduce dependence on the model remembering every detail; it is an observation from practice, not a claim made by the lecture.

The [CLI configuration field note](../field-notes/cli-calls-inherit-user-config.md#course-connections) describes a web app where, in local development, what reached the model "had two authors: the app wrote the prompt, and the CLI added my personal configuration." The app's own logs record only the prompt it sends, and the added configuration turned up in the CLI's session transcripts instead: "Checking the assembled context, not the prompt the code sends, is what found the gap."

In the [personal agent OS field note](../field-notes/personal-agent-os-memory.md#a-loading-budget), the design fixed which files would always be in context and which would be loaded on demand, but a condensed memory file it expected in every new conversation was never loaded automatically; the author concludes that "an assumed injection should be verified against the harness". The per-project handoff files the author used instead are written for the next session to read; one was split "when old progress snapshots began to confuse new sessions", and the first explicit rule the author wrote for them keeps out detail such as itemized progress and per-file changes.

The [OpenWrt directory-selection field note](../field-notes/openwrt-directory-selection.md#approach-and-evidence) describes how the author prepares a coding assistant's context in advance: instruction files say which directories of an OpenWrt-based SDK to read and which to skip, and short summaries stand in for the full contents of some directories, each attached only when the assistant works on files there. The author uses one read-and-skip list for every problem and asks whether it should depend on the kind of problem: "A directory that is noise for one kind of problem may hold the evidence for another."

The [codebase-specifications field note](../field-notes/code-specs-for-agent-assisted-development.md#case-2-add-firmware-locks-without-specifications) reports a case without specifications: an agent adding firmware locks built a second lock service instead of reusing the existing mutex interface. The author now has agents maintain module specifications that people and agents read before the code, and thinks specifications could have let the agent read about the existing interface first, an alternative the note marks as untested. The note adds that specifications can omit conditions, a risk this page also names for compaction summaries. The author warns: "Outdated or unchecked specifications can give people and agents more false confidence than no specifications at all."

The [user-story boundaries field note](../field-notes/user-story-and-engineering-change-boundaries.md#lessons-and-trade-offs) asks what context an AI-assisted development tool should receive before it proposes tickets or pull requests. On one story, the tool appeared to divide the work along three visible product areas that share some calculation and business rules. The author would give it the rules used by more than one area, the screens that read or display the same status, and the parts of the implementation that have to move together, and would have a person confirm the change boundary. The proposal is untested, and the note is one retrospective account from a user of the tool, not its developer.

## Further reading

[Route Context Just in Time](https://github.com/lopopolo/harness-engineering/blob/trunk/docs/just-in-time-context/README.md) is an external practitioner's perspective, not Stanford course material. Its sections on using `AGENTS.md` as a map, delivering context in phases, and letting the worker discover the next layer show how a small starting context can route an agent to relevant documents when needed. The context-curator sidecar and publication controls later in the essay are advanced design proposals beyond Lecture 2.

## Check your understanding

An agent has a long history of tool results but only one result matters for the next decision. What would you keep in the immediate context, and what could remain retrievable? Which requirements must survive any compaction?
