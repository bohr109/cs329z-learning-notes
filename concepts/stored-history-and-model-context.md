# Stored history and model context

**Course source:** [Lecture 6: Context management patterns](../lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75) | [PDF pages 56-75](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=56)

## The question

If an agent has a long record of actions and observations, must every byte appear in its next model prompt?

## The record and the view

An **event log** can retain the original actions, observations, and messages. The **model context** is the selected view built for the next decision. OpenHands illustrates this separation: stored events are converted into messages for a model call, so retaining an event does not mean sending its full body each time ([PDF pages 62-63](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=62)). Pi's branching session history is another example: the next prompt follows the chosen branch, not every alternative continuation ([PDF pages 80-81](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=80)).

Several patterns change that view without requiring the original record to disappear:

| Pattern | What reaches the model now | What must remain possible later |
| --- | --- | --- |
| **Memory offloading** | Retrieved facts relevant to the current task. | Find the stored item again when needed. |
| **Compaction** | A summary in place of some earlier detail. | Recover critical constraints and evidence if the summary omitted them. |
| **Observation masking** | A short placeholder for an older, lengthy tool result. | Inspect the original result if a later step needs it. |
| **Context isolation** | A worker sees its assigned subtask; a parent sees selected results. | Pass back enough findings and provenance for the parent to decide. |

These patterns can be combined ([PDF pages 61-71](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=61)). They serve two goals that must be tested together: keep the next decision focused and preserve continuity. A smaller prompt saves tokens but can silently drop an approval requirement or earlier finding. The broader [context engineering](context-engineering.md) concept covers selection, ordering, and evaluation; this page focuses on the boundary between the *stored record* and the *next prompt*.

## Connection to practice

The [alert-investigation field note](../field-notes/alert-investigation.md) describes programmatically selecting one matching skill and loading its entire Markdown file. Selecting one file narrows the prompt, but the selected file may still be long. Carrying known parameters and checks in code reduces reliance on the model noticing every detail. This is a practical extension, not a claim that the system uses event logging or compaction.

## Check your understanding

An agent has a 20,000-line tool result and must keep a user's approval requirement. Which information should remain in the record, what could be masked in the next prompt, and what requirement must stay visible?
