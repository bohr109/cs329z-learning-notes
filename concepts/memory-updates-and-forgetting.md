# Memory updates and forgetting

**Course source:** [Lecture 7: Memory maintenance](../lectures/07-agent-memory-architectures.md#pattern-4-memory-maintenance-pdf-pages-57-66) and [retention challenges](../lectures/07-agent-memory-architectures.md#choosing-what-to-remember-and-what-to-forget) | [PDF pages 57-66](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=57), [97](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=97)

## The question

When should new information add to memory, revise it, remove it, or leave it unchanged—and what history should survive?

## Maintenance is more than appending

The lecture's Mem0 example separates extracting candidate memories from resolving their effect on existing memories ([PDF pages 63-64](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=63)):

| Operation | Effect |
| --- | --- |
| **ADD** | Store something new |
| **UPDATE** | Revise an existing memory |
| **DELETE** | Remove a managed memory |
| **NOOP** | Leave the store unchanged |

A-Mem adds another dimension: new notes can lead to links and revisions of related notes, changing how earlier information is organized ([PDF pages 61-62](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=61)). Maintenance can affect relationships and retrieval representations as well as fact text.

Updating a current fact and preserving its history are different operations. MemGPT separates editable working context from recall storage written by a queue manager ([PDF pages 43-46](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=43)). The architecture does not require rewriting an earlier conversation when the current fact changes.

## Retention is a tradeoff

Future relevance is unknown when a memory is created. Keeping everything increases retrieval, context, and maintenance costs; forgetting can remove evidence or unfinished commitments ([PDF page 97](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=97)). A smaller store is not automatically better, and more retained text does not guarantee [useful recall](retrieval-evaluation-and-grounding.md#memory-adds-retention-and-downstream-action).

**Practical extension:** If a user explicitly changes their preference from window to aisle seats, update the current profile rather than keep conflicting facts with equal status. If the profile already says aisle, NOOP can avoid a duplicate. A dated conversation can preserve what was said earlier. A new statement is not always a global replacement: "aisle on overnight flights" may qualify rather than erase a broader preference.

Deleting a profile item does not establish deletion from logs or backups. A retention policy needs to identify the stores it covers. Those are implementation considerations, not guarantees supplied by the operation names. See [appropriate use of personal memory](appropriate-use-of-personal-memory.md) for why retention and permission to disclose are separate decisions.

## Connection to practice

The [personal agent OS field note](../field-notes/personal-agent-os-memory.md) applied ADD, UPDATE, DELETE, and NOOP by asking one model call to rewrite a whole memory file under a hard line cap. It produced a correct NOOP on duplicate entries, but it forgets by volume rather than relevance and has no per-item history. That is one contributor's implementation, not a pattern from the lecture.

The [observation-to-rule field note](../field-notes/observation-to-rule-promotion.md) uses a separate operation for each destination and no line cap, and it has never retired a rule: it counts which rules go unread but has no step that acts on the count. This is also contributor experience with one system.

In the [nearer-store field note](../field-notes/nearer-store-wins.md#lessons-and-trade-offs), older versions of a fact in a memory note and an earlier wiki page sat beside a newer, verified wiki page with nothing marking which was newer, and many runs read an older version but not the newest. The author contrasts Mem0, which "detects conflicts and updates within one store", with this case, where conflicts spanned two stores and two pages within one store, and says their tool handles neither. This is also one contributor's experiment on one question.

The [inferred-attribution field note](../field-notes/inferred-attribution-in-durable-memory.md#case-and-context) describes a batch of agent-proposed corrections that the author approved and then partly overturned: one correction changed which organization a meeting's "we" referred to, when the author knew the speaker meant a joint team. The author concludes that the record must distinguish the person authorizing a revision from the person verifying its content, since "My permission to apply the batch supplied no additional evidence about that sentence." This is also contributor experience with one system.

## Check your understanding

A new statement appears to conflict with a stored preference. What would you check before replacing it? Which records would you inspect to establish that a deletion request was fulfilled?
