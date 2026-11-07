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

Observation masking is different from the loss mask in Lecture 11's supervised fine-tuning example ([PDF page 14](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=14)). That loss mask leaves tool results in the model's input during training and only excludes them from the loss. See [how the three masks differ](agent-trajectories-and-loss-masking.md#three-masks-do-different-jobs).

## Memory tiers keep different views available

Lecture 7's [MemGPT hierarchy](../lectures/07-agent-memory-architectures.md#pattern-2-tiered-memory-hierarchy-pdf-pages-42-49) separates editable working context, a recent-message queue, searchable recall storage, and archival storage ([PDF pages 43-46](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=43)). A message can leave the active queue while remaining in recall storage. Updating a current fact need not rewrite the original conversation.

MemoryOS similarly retrieves from short-term, medium-term, and persona tiers ([PDF pages 48-49](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=48)). Both illustrate the record-versus-view distinction: external storage extends what can be accessed over time without making each model call see everything. See [memory types and representations](agent-memory-types-and-representations.md) for why these storage arrangements differ from episodic, semantic, and procedural roles.

## Connection to practice

The [alert-investigation field note](../field-notes/alert-investigation.md) describes programmatically selecting one matching skill and loading its entire Markdown file. Selecting one file narrows the prompt, but the selected file may still be long. Carrying known parameters and checks in code reduces reliance on the model noticing every detail. This is a practical extension, not a claim that the system uses event logging or compaction.

The [personal agent OS field note](../field-notes/personal-agent-os-memory.md) kept a dated archive as the record and a 120-line LLM-merged file as the view. The view's cap did not govern the archive, which duplicated entries the merge had correctly skipped, and the harness never auto-loaded the view as the design assumed; transcript counts over the observable window show it opened only when a planning instruction fired, and never inside the project it was built for. The note is contributor experience with one system.

The [nearer-store field note](../field-notes/nearer-store-wins.md#lessons-and-trade-offs) describes an older memory note, listed in the `MEMORY.md` index that the harness loads at session start, competing with a freshly verified wiki page that the agent had to look for. In the unmodified setup, 32 of 50 runs read the old note and 6 read the newer page; a pointer to that page appended to the old note worked only when the note was read, while the same pointer under the note's entry in `MEMORY.md` worked in all 50 runs. Retention alone rarely brought the newer page into the view, and the author's lesson is to put the pointer "where the agent is certain to see it." The note reports one contributor's experiment on one question.

## Check your understanding

An agent has a 20,000-line tool result and must keep a user's approval requirement. Which information should remain in the record, what could be masked in the next prompt, and what requirement must stay visible?
