# When User-Story Boundaries Do Not Match Engineering Change Boundaries

**Contributor:** [@kevinyay945](https://github.com/kevinyay945)

**Source type:** Personal experience

**Evidence basis:** A retrospective account of one story. I was a full-stack engineer and a user of my company's AI-assisted development tool, not its developer or rollout lead. I saw how it grouped the story. I did not inspect its prompts, logs, or architecture, and I cannot share product code. The note separates that observation from my interpretation and from an untested proposal. It includes no measured failure, timing, task count, test result, cost, or controlled comparison.

**Course connections:** [Lecture 5: Evaluate the task you actually have](../lectures/05-frameworks-and-orchestration.md#evaluate-the-task-you-actually-have) ([PDF page 127](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=127)); [Lecture 5 recap](../lectures/05-frameworks-and-orchestration.md#understand-the-abstractions-you-adopt) ([PDF page 130](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=130)); [Lecture 1: Reliability](../lectures/01-introduction-to-agentic-systems.md#challenges-previewed-by-the-course) ([PDF page 62](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=62)); [Context engineering for agents](../concepts/context-engineering.md); [Evaluating tool use](../concepts/evaluating-tool-use.md).

## Case and context

A product manager asked for payroll-related tax-reporting status to stay synchronized across a system I work on. I used the company's AI-assisted development tool while doing that work. I do not build the tool, I did not lead its rollout, and I have no view of its prompts or internal design. Company, customer, and system names stay out of this note, as do payroll records and product code.

The story showed up in three visible areas: a payroll management page, report querying, and customer/internal settings and display screens. From my work on the product, I knew that some calculation and business rules behind those areas are shared, and that some of the implementation is shared. Changing a shared rule can affect more than one area together. This note does not reproduce the rule.

The question I want to compare with other practice is specific. What shared business-rule and implementation-dependency context should the tool receive, and which boundaries should a person confirm, before it proposes tickets or pull requests a reviewer can assess?

## Approach and evidence

On this story, the tool appeared to divide the work along those three visible areas. "Appeared" is deliberate: I saw the grouping it offered, and the prompts and traces that produced it were not available to me.

I could not assign each acceptance checkpoint its own development ticket or pull request while keeping the shared rule together. That was the friction I ran into while shaping the work. The same tool could still help list acceptance criteria and the checks that would show whether the status stayed in sync. On this work, a person still reviews the pull request.

| Kind of claim | What this account supports |
| --- | --- |
| Observation | The offered grouping followed the three visible areas. I could not assign each acceptance checkpoint its own ticket or pull request while keeping the shared rule together. |
| Interpretation | Visible acceptance areas and engineering change boundaries came apart on this story because the rule and part of the implementation are shared. |
| Untested proposal | State the shared rule, the areas it touches, and the implementation dependencies, and have a person confirm the change boundary before treating a proposed ticket or pull request as reviewable. |
| Outside this account | A cited bad pull request, a production incident, timings, task counts, test results, savings, tool internals, or a proven best split. |

## Lessons and trade-offs

The context I would want in front of the tool, before it proposes reviewable changes, is the context a reviewer needs in order to see the shared outcome:

- which calculation or business rules are used by more than one visible area
- which screens read or display the same status
- which parts of the implementation have to move together when that rule changes

A person still has to confirm the boundary when the acceptance text does not settle it. On this story, that meant deciding which checkpoints belonged to the same shared-rule change, so a reviewer can see the areas that move together. Dependencies that can force the same confirmation include a database migration, or a backend change that a later screen depends on. Those are examples of possible engineering dependencies. They are not events from this tax-reporting task.

A change scoped to one screen can leave another area on the previous rule, because the rule is shared. A change that follows the rule can be the coherent product change and can also be broader than any one acceptance checkpoint. I would keep that choice explicit for the reviewer. This story is one case. Other stories can need a different boundary.

The result I care about is end-to-end: after the change, the tax-reporting status agrees across the areas that share the rule. A locally coherent edit on one page answers a smaller question. I did not measure either result here. The proposal above is how I would prepare the next request. I have not run it as a procedure, and I do not have a comparison that shows it is the best split.

## Course connections

[Lecture 5](../lectures/05-frameworks-and-orchestration.md#evaluate-the-task-you-actually-have) asks builders to ground design decisions in evaluations, to choose metrics wisely, with accuracy, cost, and latency among the examples, and to test representative tasks, edge cases, and failure scenarios ([PDF page 127](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=127)). The next slide says standard coding benchmarks are the wrong target to climb unless the work is a general coding-agent harness or a general improvement to agent systems ([PDF page 128](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=128)). The [local note](../lectures/05-frameworks-and-orchestration.md#evaluate-the-task-you-actually-have) draws the same distinction for a domain task.

**Practical extension:** For this story, a representative check is whether the shared tax-reporting status agrees everywhere the rule is used. A diff limited to one visible area can satisfy a narrower check. The slide includes cost and latency in the metric list. This account does not measure them. The question in this note is which change boundary stands for that shared status.

The [Lecture 5 recap](../lectures/05-frameworks-and-orchestration.md#understand-the-abstractions-you-adopt) describes a cycle of building, running, evaluating, and improving. It says to start simple and justify added complexity, and to use evidence to assess quality, cost, and latency ([PDF page 130](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=130)).

**Practical extension:** Giving every acceptance checkpoint its own ticket would have been extra structure on this story. A smaller step, still untested, is to let the tool inventory criteria and checks, then confirm the shared-rule boundary before opening a reviewable change. On the slide, "start simple" is advice about the agent system under construction. Using it for ticket granularity is my extension. The same slide says to understand how the system works. I can say the product rule is shared. I cannot explain the tool's decision, because I have not inspected the tool.

[Lecture 1](../lectures/01-introduction-to-agentic-systems.md#challenges-previewed-by-the-course) treats reliability as consistency across runs, robustness to small perturbations, and predictable failure modes ([PDF page 62](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=62)). The slide asks whether the same task yields the same outcome twice, how the system responds to small shifts in prompts or tools, and whether a failure is legible and recoverable.

**Practical extension:** I would want to know whether a small rephrasing of this story still respects the shared rule, and whether a grouping that cuts through the rule fails in a way a reviewer can see. I did not run those checks. Inconsistent status across screens that share a rule is the legible failure I would watch for. I did not record that failure on this task.

[Context engineering](../concepts/context-engineering.md) asks which instructions and evidence belong in the current decision. **Practical extension:** the context I would add is the shared rule and the confirmed implementation dependencies. The concept page does not define a ticket format.

[Evaluating tool use](../concepts/evaluating-tool-use.md) separates a plausible local step from the resulting system state. **Practical extension:** I would judge this story by whether the shared status agrees across areas. A locally plausible edit is a weaker signal for that goal.

These course pages help decide what would count as evidence about a system. **Practical extension:** applying them to story, ticket, and pull-request boundaries is my use of the pages. They do not state a mapping from acceptance checkpoints to pull requests, and they supply no evidence about whether early friction changes later use of a tool.

## Limits and open questions

This is one retrospective account from a user of the tool. There is no shareable code or log, no controlled comparison, and no split I can call optimal. Readers can check the linked course pages. They cannot replay the proposal the tool made.

I have hypothesized that friction at the start of a task reduces willingness to keep using the tool. That is a hypothesis only. This note does not test it.

I would like to hear how other codebases answer the same question: what shared business-rule and implementation-dependency context do you give an assistant, and which boundaries do you confirm yourself, before a proposed ticket or pull request counts as reviewable?
