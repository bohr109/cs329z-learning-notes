# Learning and reusing procedures

**Course source:** [Lecture 7: Learning procedures from experience](../lectures/07-agent-memory-architectures.md#pattern-1-learning-procedures-from-experience-pdf-pages-30-41) | [PDF pages 30-41](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=30)

## The question

How can an agent turn a successful past run into a procedure useful for a different task?

## From an episode to a reusable method

A **trajectory** records actions and observations from one run. A reusable procedure carries forward a method rather than only the outcome or exact actions from that episode. The lecture illustrates several representations:

| Representation | Example from the lecture | Reuse mechanism |
| --- | --- | --- |
| **Executable code** | Voyager's skill library | Retrieve skills through descriptions, then use the code to help construct actions ([PDF pages 31-32](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=31)) |
| **Generalized action sequences** | Agent Workflow Memory (AWM) | Extract recurring steps, replace variable details, and include workflows in the prompt ([PDF pages 35-37](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=35)) |
| **Instructions and resources** | Skill directories | Start with short descriptions, then load relevant instructions and supporting files ([PDF pages 39-40](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=39)) |

**Generalization** removes details that should vary across tasks while preserving the conditions and steps that matter. AWM's induction prompt explicitly asks for descriptive variables in place of non-fixed elements. A skill file packages a procedure; it does not establish that an agent learned the procedure autonomously.

AWM also illustrates a terminology trap. A "workflow" remembered in the prompt can guide model decisions without making code determine every next step. Compare [workflows versus agents](workflows-vs-agents.md).

## Reuse has conditions

The lecture warns that procedural stores can fail in changing environments ([PDF page 41](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=41)). Retrieval finds a candidate procedure; it does not prove that the procedure still applies. The reported Voyager and AWM results describe particular experiments, not guaranteed transfer to every task.

**Practical extension:** A booking procedure should parameterize the flight and traveler rather than preserve one old flight ID. If the website changes, checking the current controls and action results matters more than replaying old clicks. Retain the distinction between a useful recipe and evidence that it succeeded now. [Memory updates and forgetting](memory-updates-and-forgetting.md) covers maintaining procedures and facts as conditions change.

## Connection to practice

The [observation-to-rule field note](../field-notes/observation-to-rule-promotion.md) describes rules promoted from a system's own logs and packaged like skills: a one-line index row is read at session start and the full file only on demand. The procedures come from experience rather than being written by hand, and most were never opened in a 30-day window. That is one contributor's system, not a pattern from the lecture.

## Check your understanding

An agent stores an exact sequence of successful clicks. What must be generalized, what conditions should remain attached, and how would you detect that the procedure no longer applies?
