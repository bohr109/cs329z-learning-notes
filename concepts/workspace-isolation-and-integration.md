# Workspace isolation and integration

**Course source:** [Lecture 8: Worktree isolation](../lectures/08-multi-agent-systems.md#worktree-isolation-separate-editing-then-integrate), [CooperBench](../lectures/08-multi-agent-systems.md#cooperbench-individual-success-does-not-establish-team-success), and [engineering swarm](../lectures/08-multi-agent-systems.md#separate-workspaces-shared-integration-point) | [PDF page 63](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=63), [74](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=74), and [88](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=88)

## The question

If agents edit separate copies of a project, what conflicts have we prevented and what remains?

## Separate editing from integration

Lecture 8 proposes separate checkouts and branches to reduce interference while agents work, followed by merging, conflict resolution, and tests of the combined result. Its compiler case study uses separate local clones in containers; this shares the isolation principle without requiring the specific `git worktree` command.

| Boundary | What it helps with | What remains |
| --- | --- | --- |
| **Separate working files** | One worker's local edits do not immediately overwrite another's working files. | Changes can diverge or make incompatible assumptions. |
| **Integration through Git** | Combines contributions and exposes textual conflicts. | A clean merge can still introduce behavioral conflicts. |
| **Tests on the merged code** | Check whether features work together under the tested conditions. | Coverage and verifier quality limit the evidence. |

CooperBench makes this distinction concrete: agents work independently on compatible feature requests, then their patches are merged and both features' tests run on the combined code. Local completion is insufficient to establish team success.

## Ownership still matters

Role division assigns tasks, resource division partitions editable areas, and negotiation resolves competing plans ([PDF pages 65-67](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=65)). These patterns complement isolated workspaces. Two agents can edit different files while disagreeing about the API connecting them.

**Practical extension:** Suppose A changes a function's return type and B updates a caller on another branch. Git may merge both files cleanly even if B uses the old type. Define the interface agreement, then test the combined behavior. See [shared state and task ownership](shared-state-and-task-ownership.md) for keeping that agreement visible.

## Workspace separation is not complete security isolation

**Practical extension:** Separate directories or checkouts alone do not isolate credentials, databases, deployment targets, or network services. Containers introduce additional boundaries whose actual configuration matters. Identify shared resources and access controls explicitly; do not infer a security guarantee from the word "workspace." This connects to [agent harness design](agent-harness-design.md).

## Check your understanding

Two agents modify different files in separate clones. The merge succeeds, but an integration test fails because they assumed different API behavior. Which boundary worked, and which agreement was missing?
