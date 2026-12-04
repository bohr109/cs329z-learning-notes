# Fixed workflow or model decision? Moving steps in both directions

**Contributor:** [@nwyGit](https://github.com/nwyGit)

**Source type:** Personal experience; experiment or comparison.

**Evidence basis:** This note draws on two sources: an agent product from a project that I currently work on, and my own coding-agent setup with its change log. For the product, I use my project log, my decision notes and one graded measurement. The product is still in development, and its observations come from test runs and a few read-only runs against real data. The measurement ran each task guide once in two setups that differ in both the model and the harness. It is not a controlled comparison, and its counts are not published. The coding-agent counts are recorded events, not complete counts. The logs and notes are private. Nothing here is independently verified.

**Course connections:** [Workflows versus agents](../concepts/workflows-vs-agents.md), [Lecture 6, Part 1](../lectures/06-agent-design-patterns-and-scaffolds.md#part-1-workflows-versus-agents-pdf-pages-1-12), [agent harness design](../concepts/agent-harness-design.md), [structured output and validation](../concepts/structured-output-and-validation.md), [evaluating tool use](../concepts/evaluating-tool-use.md) and [evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md).

## Case and context

### The question

[Lecture 6](../concepts/workflows-vs-agents.md#lecture-6s-version) asks "Where does the control flow lie?" The concept page ends with an exercise: "What would happen if you moved one decision across that boundary?" In a real product, I have to answer this one step at a time. Which steps should be fixed code, which should the model decide, and what evidence should move a step from one side to the other?

### The product

I am currently working on a project that builds an agent product. Users ask the agent in chat to create or change business records, and it writes real data through a backend. Each task follows a written step-by-step guide, which I call a task guide. A wrong step changes real records, so where each decision lives matters.

### The coding agent

I also run a coding agent for my own development work. Its rules live in instruction files, and hooks that run on agent events enforce some of them. I keep a change log of each rule failure and each fix.

### My answer

This is my reading of the evidence below, not a measured rule.

- **A step that depends on what the user means goes to the model.** In my coding-agent setup, a keyword search missed repeats written in other words, and each review round found one more way to write a banned form. In the product, the gap between test data and real data led me to rule out word and pattern matching as the judge of meaning, without a counted miss.
- **A step with a real effect stays in code, at the layer that sees the effect.** In the product, the writes and the checks around them stayed in code, because the write steps can be listed in advance. In my coding-agent setup, part of a check on shell text moved down to a check that sees the real file access.
- **A reminder from code does not move a decision.** Only a check that blocks the action, or a step that asks a person, takes the decision away from the model.

The sections below give the evidence for each part. A later experiment then removed most of the product's remaining checks and raised its limits, but it changed the model at the same time, so it cannot show which change mattered.

## Approach and evidence

### Where the product's steps sit

The product began as a fixed-order workflow and now runs as a loop of model calls and tool calls. The table shows who owns each step in the two designs.

| Step | Fixed-order workflow | Model-and-tools loop |
| --- | --- | --- |
| Choose the next step | Code, in a fixed order, with one fixed-format question to the model at each step | Model |
| Decide what the user asks for, and whether the request goes on to the approval step | Code, by matching words and sentence patterns in the user's message, for example to stop a request to delete | Model, by judging what the user means and which action to propose, while the checks in the last row still ran at first |
| Tool permission check, loop limits, approval step that the user confirms, write, read-back | Code | Code |
| Ten groups of checks around the model, such as a check on the intent of each message and gates on each kind of action | Code | Code at first, until the experiment below removed most of them |

The second row is about meaning: what the user asks for, and whether the request goes on to the approval step as a proposed action. It does not authorize a write. The third row does that: code checks the tool permission, and the user confirms each write on the approval step.

The next two sections give the evidence behind the first two rows and the third row.

### What moved steps to the model

**In the product: the gap between test data and real data.** What I observed, in order:

1. In a read-only run of one creation task against real data, a reference name from the test data did not exist in the real data, and the task could not build its preview.
2. In my notes, I wrote that the gap between the real environment and the test data explained the failures. We had built many tests, but the task did not work. The code should not be hardcoded, and it should still work when a user does not type the exact sentence we expected.
3. I ruled that code must not match words or sentence patterns in the user's message to decide its meaning: what to do, which field, which record, and whether to let the request go on to the approval step. The model judges the meaning, and the approval step and a read-back of the record check whether the result is right. Presentation, such as the reply language, may read the message but must not affect routing, fields or writes. This item is translated from my ruling.
4. On two tasks that create or switch on a business rule, I recorded three problems. The model took "activate" as an order to carry out the whole task. When code asked a second fixed-format question, the model could not answer "this action is not available". The reply did not tell the user that the action was not done.
5. I stopped all running work on the fixed-order design, because I had a new design in mind and the repair work no longer matched it.

Test runs after the move showed a problem in the new design, though it was not compared with the fixed-order design. The model sees the list of existing rules one page at a time, so it asked the user whether a new rule name was already in use, and two wordings of the request needed one extra turn for this. Code could check the name with a read filtered by name.

**In the coding agent: a keyword search for repeated lessons.** After each mistake, the coding agent logs a short lesson with a free-text type label. A keyword search decided whether a lesson was a repeat, and it missed repeats written in other words. To let code count repeats reliably, an agent tried to group the existing labels into a fixed list of types:

| Round | Result |
| --- | --- |
| First grouping | 947 of 1,021 labels were placed in no group, and one group merged at least four different types |
| Second grouping | 830 rows split into 688 groups, 662 of them with one member |

I dropped the fixed list and the keyword count. Now, when the agent records a new lesson, it reads earlier lessons and judges by meaning whether the new one is a repeat.

### What stayed in code, and where

**In the product: the writes.** The permission check, the loop limits, the approval step, the write and the read-back stayed in code through the move. The recorded reason is that the write steps can be listed in advance. In the loop, the model proposes the action and its values, the user checks them on the approval step before the write, and code reads the record back after it.

**In the coding agent: a check on shell text.** A check compared setup text that a shell would run with a list of banned forms. Four implementation rounds in a row were blocked on it, because each round found one more way to write a banned form. An earlier change had the same shape: a check covered two listed syntax forms, and the reviewer found 9 more forms that the shell accepts. The text a shell runs is open-ended, and a list does not cover it. The check was narrowed, some forms it could not cover were accepted as a low risk, and part of the job went to a lower-level check that sees the real file access but covers only part of the cases. The step stayed in code, but part of it moved to the layer that sees the effect.

### A reminder from code did not move the decision

A rule told the coding agent to reply in the language that the session uses. Over about ten days before any hook, the change log records 6 wrong-language replies. I then added a hook that adds a reminder line to each tool result. On the next day alone, the log records 7 more, and for two of them it notes that the reminder line was on every tool result. The log's own reading is that the reminder was present but not effective in long, tool-heavy turns. The reminder came from code, but the decision stayed with the model.

### Later: most checks came out, and the model changed at the same time

**Before.** After the move to the loop, code still ran ten groups of checks around the model, such as a check on the intent of each message, gates on each kind of action, filters on which earlier context reached the model and a rewrite of the final answer. Each turn also had a context-size limit, a 120-second time limit and a small spend cap. The model was a small, low-cost model with reasoning turned off, and the task guides, prompts and checks had been tuned on it.

**Change.** No run had measured the model without these checks. A minimal loop gave the model the same tools and task guides and kept the controls at trust boundaries: the approval step that the user confirms, the write protections in the backend tools, the user's scope from the login session, the handling of secrets, a step limit and a spend cap. The same change raised the time limit to 600 seconds, let the request size grow to the model's own limit, loosened the spend cap and moved to a larger reasoning model.

**Measurement.** Every task guide ran once in each setup, in a development environment, and every proposed write was denied at the approval step. Runs that failed for an infrastructure reason were labelled and run again. A fresh run of the larger model graded each run from its proposed writes and reply texts. Run and setup names were removed and the rows were shuffled, but the shape of a run, such as a stop at a check, could still hint at its setup. A proposed write that matched one approved in earlier work with the small model counted as correct.

**Result.** After the change, far fewer runs stopped at a code check or a limit, and more runs reached a backend tool and failed there. I do not publish the counts or the success rates. The measurement has these limits:

- **Two changes at once.** The model, the checks and the limits all changed together, so the measurement cannot say which change made the difference. A run of the small model in the minimal loop, with the same raised limits, would separate the model from the other two changes, but the removed checks and the raised limits would still be bundled with each other. To measure the checks alone, a run would keep the model and the limits fixed and remove only the checks. I ran neither.
- **One run per guide.** When the "before" setup ran again on some guides, several end states changed. The "after" setup was not run again, so its variation is unknown. A small difference is inside the variation that was measured.
- **Fewer limit stops mostly reflect raised limits.** Before the change, most limit stops hit the context-size limit, and the rest hit the time limit or the spend cap. The change removed or loosened all three.
- **Grading gaps.** Some runs could not be graded, because the grading key had gaps. Almost all of them are in the "after" setup.
- **Grader and model.** The grader was the same larger model that ran the "after" setup. I did not measure whether it favours that setup, or whether using the small model's earlier approved writes as the reference favours the "before" setup.

**What we decided.** We chose to keep building on the larger model and the minimal loop, by judgment and before the grading, because a small model was harder to build on. It is a design decision, not a measured result.

## Lessons and trade-offs

- **A list could not cover open-ended input.** The keyword search missed lessons written in other words, and the shell check met a new banned form in each round. The [Auditor note](../field-notes/auditor-event-extraction.md#what-i-learned) gives the same reason for letting the model choose which field to read: "A code-only workflow would need a rule or pattern for every upstream format in advance". Compare the [two-stage routing note](../field-notes/two-stage-intent-routing-and-dynamic-tool-gating.md#the-two-stage-hybrid-harness-architecture), where a message that the deterministic rules miss still goes to a small model. In my cases, the match was the decision.
- **A reminder is not control.** [Hooks as guardrails, skills as advice](../field-notes/hooks-as-guardrails-skills-as-advice.md#lessons-and-trade-offs) says "Hooks can only enforce what code can detect" and "Block, ask, and inform are different strengths". My reminder only informed, and the model still decided. In the product, the approval step asks a person before each write. What my cases add is a product that moved steps from code to the model, and the record of what that move kept in code.
- **A move to the model can take a checkable step with it.** The model now checks whether a new name is in use, a step that code could do with a read filtered by name. I read it as a candidate to move back.
- **Checks sized for one model can become the main place where work stops.** Before the experiment, many runs ended at a check or a limit, so the grader never saw how the model would finish them. I take this as a reason to measure the model without its checks before adding more. It is not evidence that fewer checks are better, because the model and the limits changed at the same time.
- **We built around a small model before we measured a larger one.** The product started on a small, low-cost model. When it made mistakes, we tuned the task guides and prompts and added checks around it. We did not first run a more capable model to see which of those mistakes it would also make. Next time I would start the other way. OpenAI's [practical guide to building agents](https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/) suggests building the prototype "with the most capable model for every task to establish a performance baseline", and then trying smaller models. [Lecture 9](../lectures/09-optimization.md#what-benefits-are-we-looking-for) lists "Maintaining quality with a smaller model, shorter prompts, or fewer tool calls" as what an improvement in cost and latency could look like. This is a judgment from how the work went, not a measured result, because the experiment changed the checks and the limits together with the model.
- **The opposite move can also be right.** The [fixed-workflow customer-service note](../field-notes/choosing-fixed-workflow-over-plan-first-agent.md#move-stable-control-flow-to-the-harness) moved control flow from the model into the harness. Its system "uses code where the route and operational boundary are known" and model judgment "where the uncertainty is semantic". My product moved the other way, because the user's wording is open and I ruled that code must not judge its meaning. Both notes changed several things at once and keep their figures private. As I read them, the two notes ask the same question: is the route known in advance, or does it depend on what the user means?

## Course connections

These connections are my reading of the course material, not claims from the lecture.

- **Workflows versus agents.** The step table places the product's steps on the Lecture 6 spectrum before and after the move, and the answer at the top is my answer to the concept page's exercise.
- **Shape, meaning and authority.** [Structured output and validation](../concepts/structured-output-and-validation.md#three-distinct-checks) separates three checks on a model's output. In the loop, the user checks meaning on the approval step, and code keeps the write and the authority checks, which are the permission check and the approval step.
- **Call, trace, outcome and repeatability.** [Evaluating tool use](../concepts/evaluating-tool-use.md#evaluate-at-several-levels) separates these levels. The read-back is an outcome check, and the planned repeated runs below would measure repeatability.
- **What the harness decides.** [Agent harness design](../concepts/agent-harness-design.md#what-the-harness-decides) lists the choices that a harness makes. The experiment changed history and context, and control and stopping, kept the tool surface and the permissions, and also changed the model.
- **Counts, runs and resources.** [Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md#state-what-repeated-runs-estimate) asks for task counts, runs per task and exclusions, and treats [resources as part of the result](../concepts/evaluation-uncertainty-and-cost.md#treat-resources-as-part-of-the-result). The experiment states the runs per task, the grading and the reruns, but not the counts or the cost, so readers cannot check its result.

## Limits and open questions

The product is still in development. The move to the loop was not compared with the fixed-order design, and the experiment is not a controlled comparison, so I cannot yet say which design fails less. The coding-agent counts are the mistakes that I or the agent caught and logged, not complete counts. A next step is repeated runs across several wordings of each request, measured with `pass^k`.

Open questions:

- Which steps that moved to the model, such as the name check, should move back to code, and what evidence should trigger that move?
- Which of the removed checks does a small model need, and which can a larger model do without? Answering it needs, for each model, runs with and without each group of checks at the same limits.
- The [fixed-workflow customer-service note](../field-notes/choosing-fixed-workflow-over-plan-first-agent.md#focused-context-mattered-alongside-orchestration) judges focused context to be its most important change, without an ablation study. The experiment went the other way: it removed the context filters and let the request size grow, while it also changed the model. Neither note tells me which context choice fits which constraint.
