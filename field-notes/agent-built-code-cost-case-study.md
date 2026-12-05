# What does agent-built code cost? A personal case study of a multi-agent harness

**Contributor:** [@samantha-yu-chen](https://github.com/samantha-yu-chen)

**Source type:** Personal experiment with measurements, not an official case study. Building software during one quarter of 2026 with a custom multi-agent workflow that runs as a Claude Code plugin. The views and figures are my own and do not represent any employer, client, or organization. The numbers describe that workflow, in the versions it went through during that quarter. They are not the cost of Claude Code used by itself, and not a figure for agent coding in general.

**Evidence basis:** Cost tables that my workflow writes into each pull request description, computed from the agents' own transcripts. I counted the tables at the end of that quarter with a small script: 453 merged changes across five private repositories, 383 with a cost table, 340 with a total my script could read, 332 analyzed after removing eight tables that held a whole session's running total. Dollar figures are estimates from the workflow's meter, using the rates it applied. The note reports a separate correction for one miscopied rate. The transcripts and repositories are private. The workflow itself is described only as far as needed to read the numbers.

**Course connections:** [Lecture 8: What the team costs](../lectures/08-multi-agent-systems.md#what-the-team-costs) and [compare task fit and cost](../lectures/08-multi-agent-systems.md#compare-task-fit-and-cost-not-just-agent-count); [Lecture 13: A reporting checklist](../lectures/13-evaluation-fundamentals-and-benchmark-design.md#a-reporting-checklist); [Lecture 5: What telemetry shows](../lectures/05-frameworks-and-orchestration.md#what-telemetry-shows); [Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md#treat-resources-as-part-of-the-result); [Prefill, decode, and the KV cache](../concepts/prefill-decode-and-kv-cache.md#why-it-matters-for-agents); [Multi-agent orchestration](../concepts/multi-agent-orchestration.md).

## Case and context

### What this note is

A small case study of one question: when a multi-agent system runs as a Claude Code plugin, what does one code change cost, and where does the money go?

It is a personal experiment, not an official or enterprise case study, and the views are my own. The workflow is in progress and there is plenty to improve.

I share it because the figures are real. Anyone deciding whether to use AI agents for a piece of work has to weigh three things together: what the agents cost, how complex the work is, and how much a person stays in the loop. This note gives the first, sorted by the second. It does not measure the third.

### The workflow, briefly

I build with a small team of agents, not one. The shape matters for reading the costs, so here it is without the internals:

```text
person's request
      |
supervising session   (prepares the task, starts the others, reviews, opens the pull request)
      |
      +--> builder                  (writes the code and tests)
      +--> code quality checkers    (independent reads of the finished change)
      +--> supporting agents        (preparation and evidence around the build)
```

The checkers exist for code quality and for scale: the same checks run on every change without a person reading every line. The supervising session and the builder run on a larger model. Most checkers run on a smaller one. The exact models and prices are listed under "Reference values" below.

Every cost below is a consequence of this design. A workflow with a different supervisor, fewer or more checks, or other models would produce different numbers for the same tasks. This is also one stage of a workflow that is still changing, not its final form.

### The question

Lecture 8 says to add agents for a specific purpose and "measure whether their contribution outweighs coordination costs." I could not do that without a number for one unit of output. So every pull request in this workflow carries a cost table, and this note asks what those tables say and what they leave out.

### What "cost" means here

A reader new to this needs four definitions before any number makes sense.

| Term | Meaning in this note |
| --- | --- |
| **Dispatch** | One agent started for one job. One row of a cost table. |
| **Change** | One merged pull request. The unit I report. |
| **Session** | One conversation with the supervising agent. It can carry one change or many. |
| **Cost** | For each dispatch, the tokens in its transcript (fresh input, cached input that is read again, cache writes, output) multiplied by the rate the meter applied for each kind, then summed over the change's dispatches. |

The cost includes rework and repeated checker runs for that change. It excludes my own time, automated test runs on the build server, hosting, and any work thrown away before a pull request existed.

### Reference values behind the numbers

Without these, the dollar figures cannot be compared with anyone else's. Every agent ran through Claude Code.

| Role | Model, as listed in the cost tables | Reasoning effort |
| --- | --- | --- |
| Supervising session | Claude Opus 5.5 in about 60% of rows, Claude Fable 5.2 in most of the rest | The session's own setting; not recorded in the tables |
| Builder | Claude Opus 5.5 (99% of rows) | High |
| Code quality checkers | Claude Sonnet 5.5 (about 80% of rows), Claude Opus 5.5 for the rest | High |
| Supporting agents | Mixed: Opus 5.5, Haiku 4.5, Sonnet 5.5, Fable 5.2 | High where the workflow sets it |

The effort column is what the workflow's agent definitions said when I checked at the end of the quarter. I did not confirm it held for the whole period.

The tables price tokens with these rates, in US dollars per million tokens. They are the rates the workflow's meter applied, copied from the provider's public price page during the same period. One was copied wrong, as explained under the table.

| Model | Fresh input | Cached input, read again | Output |
| --- | --- | --- | --- |
| Claude Fable 5.2 | $8 | $0.20 | $40 |
| Claude Opus 5.5 | $4 | $0.20 | $20 |
| Claude Sonnet 5.5 | $2 | $0.20 applied (public price: $0.10) | $10 |
| Claude Haiku 4.5 | $1 | $0.10 | $5 |

Writing to the cache is charged at 1.25 times the fresh-input rate for a five-minute cache and 2 times for a one-hour cache.

**One applied rate was wrong.** The public price for reading cached input on Sonnet 5.5 is $0.10 per million tokens, not $0.20. A reviewer caught this. The other three rates in the table match the public page. Sonnet 5.5 ran mostly in the code quality checkers, so the effect is small. Repricing those rows lowers the total for the 332 changes from about $13,311 to about $13,267 (0.3%), and no single change moves by more than $3.66. The median stays $22.43, the mean moves from $40.09 to $39.96, the changes at $100 or more go from 36 to 35, and the checkers' median per change goes from $2.47 to $2.27. The figures in the rest of this note are as the meter wrote them, not repriced.

As a separate check, I repriced 566 dispatch rows from the raw usage records still on my machine, at public prices. They came to 0.6% less than the tables, and every row that differed by more than 1% was a Sonnet 5.5 row.

One checker dispatch, worked through on Sonnet 5.5 at the applied rates:

```text
cached input read    849,370 tokens x $0.20 per million  = $0.17
cache write (5 min)   91,605 tokens x $2.50 per million  = $0.23
output                11,381 tokens x $10 per million    = $0.11
fresh input               26 tokens                      = $0.00
                                                  total  = $0.51
```

At the public cached-read price of $0.10, the first line is $0.08 and the total is $0.43.

A change's cost is the sum of such rows.

## Approach and evidence

### What I counted

| Step | Changes |
| --- | --- |
| Merged changes in five repositories, within one quarter | 453 |
| With a cost table in the description | 383 |
| With a total my script could read | 340 |
| Removed: tables holding a whole session's running total (see below) | 8 |
| **Analyzed** | **332** |

### The typical change

Before counting, my working estimate was about $20 for a small, well-defined task. The median came out at $22.43.

| Measure | Cost per change |
| --- | --- |
| 25th percentile | $10.04 |
| **Median** | **$22.43** |
| Mean | $40.09 |
| 75th percentile | $44.51 |
| 90th percentile | $102.89 |
| Largest | $327.74 |

| Cost band | Changes | Share |
| --- | --- | --- |
| Under $5 | 32 | 10% |
| $5 to $10 | 51 | 15% |
| $10 to $20 | 73 | 22% |
| $20 to $40 | 78 | 23% |
| $40 to $80 | 48 | 14% |
| $80 to $200 | 47 | 14% |
| Over $200 | 3 | 1% |

The mean is almost twice the median. The most expensive tenth of the changes holds 40% of the total spend. "Average cost" therefore depends on which average: the median describes a normal change, and the mean describes the bill.

### Where the money goes

In the 319 tables whose rows add up to the stated total (within 5%):

| Role | Share of spend |
| --- | --- |
| Supervising session | 53% |
| Builder | 33% |
| Supporting agents | 10% |
| Code quality checkers | 4% |

Some supervising rows say they include part of a session shared with another change. In the 193 tables without such wording, the supervising session is still the largest share: 46%, against 39% for the builder, 11% for supporting agents, and under 5% for the checkers.

Two observations follow.

- **The supervising session was the largest line.** The agent that writes no product code cost more than the builder. This is a share by role. The session's spend covers preparing the task, reviewing results, and opening the pull request as well as coordinating the other agents. The "coordination overhead" Lecture 8 lists is one contributor to it, and these tables cannot separate it from the rest.
- **Checking was the cheap part.** 106 tables list checker dispatches. In those, the checkers together cost a median of $2.47, about 9% of the change. I had assumed independent review would be the expensive addition. In this data it was not.

Across the dispatch rows that list token counts, the agents read 28.5 billion cached input tokens and wrote 126 million output tokens, about 226 to 1. That is a ratio of token counts, not of dollars, because cached input is priced far below output. In dollars, for the 2,121 rows where the model is known, reading cached input was about 45% of the spend, writing to the cache about 34%, and output about 21%. Reading history again was the largest single part, but not most of the spend.

### Cost by how complex the work was

I did not label complexity when the work was done, so I use two things every change records: how much it touched, and whether any agent had to be resumed or sent back for a second pass.

| Band | Changes | Middle half of costs | Median |
| --- | --- | --- | --- |
| Small, done in one pass (under 1,500 lines changed) | 144 | $6 to $17 | $9.99 |
| Small, needed a second pass | 97 | $17 to $50 | $30.50 |
| Large (1,500 lines or more) | 91 | $30 to $100 | $45.18 |

A small, well-defined task that went through once cost about $10. The $22 overall median is a mix of that and the work that came back. The second-pass groups are not matched with the one-pass groups: vaguer tasks are more likely to need rework, so the gap is an association, not the price of rework alone.

Lines changed is a weak signal by itself. Below 1,500 lines the median barely moved with size ($10 to $17 across four size bands), and the 31 smallest changes (under 50 lines) had a higher mean, $43.91, than any other band below 1,500.

### What the changes over $100 had in common

36 changes (11%) cost $100 or more. Together they hold 42% of the spend.

| | $100 or more (36) | Under $100 (296) |
| --- | --- | --- |
| Median lines changed | 3,434 | 674 |
| Median files changed | 76 | 13 |
| Median agents dispatched | 20 | 2 |
| Had a second pass | 72% | 42% |

The clearest signal was how many agents the change needed, not how many lines it produced:

| Agents dispatched for the change | Changes | Median cost | Costing $100 or more |
| --- | --- | --- | --- |
| 1 to 2 | 150 | $12.50 | 1 |
| 3 to 5 | 62 | $16.30 | 4 |
| 6 to 10 | 45 | $36.36 | 3 |
| 11 to 20 | 31 | $81.28 | 9 |
| 21 or more | 32 | $106.13 | 17 |

Twelve tables had no rows my script could count and are missing from this table. Six of the changes over $100 touched fewer than 100 lines; each used 23 to 29 agents. A tiny diff can be expensive when the workflow around it is long. The count of agents is known only afterwards, so this explains a cost better than it predicts one.

### Three ways the number was wrong

**The meter did not see every agent.** On one change the measuring script reported $41.13. It read the transcripts of agents the supervising session started directly, and skipped agents started through a second mechanism. Pricing those by hand gave $179.75. The first figure missed 77% of the cost, and nothing about it looked wrong.

**A long session cannot be divided between its changes.** For part of the quarter one supervising session carried many changes. Eight pull requests in that period carry a table of 115 to 217 dispatches with totals from $1,610 to $2,709. The dispatch counts grow from one table to the next, and the three I opened begin with identical rows. I read them as one session's running total printed eight times. Adding them would count the same spend repeatedly, and none of them is the cost of its own change. I removed all eight. After this I moved to one fresh session per task, partly so that each table measures one change.

**Small rules changed individual totals.** A model missing from the rates file was priced by hand at an older model's rates. A dispatch that failed before doing any work made the script refuse to produce a table until it was left out. A table measured before the final edits stops early, and one measured after the merge counts later turns. Each of these is written under the table it affects. None is corrected in my totals.

## Lessons and trade-offs

- **Pick the unit before quoting a cost.** Per dispatch, per change, per session, and per user journey give different numbers for the same work. The per-change figure is the only one I can defend, because one pull request has one table.
- **Report the median and the tail together.** $22.43 is honest for a normal change and misleading for a budget. About a tenth of the changes cost $100 or more and hold 42% of the spend.
- **Quote a cost with its band.** "About $10 for a small task that goes through once, about $30 if it comes back, about $45 for a large one" is more useful to a new reader than one average.
- **A cost per change is a property of the workflow, not of the task.** The same task under another team's agents would cost something else. What may carry over is the method: one table per change, a stated unit, and a check on the meter.
- **A cost meter is a measuring instrument and needs its own check.** The 77% miss was found by a person noticing that a large job looked cheap. I now compare the number of rows in a table with the number of agents that ran.
- **What I would improve first.** The supervising session costs more than the builder, a second pass roughly triples a small change, and the meter still needs a person to notice when it is wrong. Those are the three weak points of this workflow today.
- **The supervisor is the first place to look for savings, not the checkers.** The checkers' direct share was about 4%. That is not what removing them would save: without checks the workflow itself would change, and I did not measure that. Keeping supervising sessions short addresses the largest line.
- **Fresh session per task trades context for attribution and price.** A new session must be briefed again and can lose a decision made earlier. In exchange, its history is short and its cost belongs to one change.
- **Cost says nothing about whether the change was right.** These tables record what was spent on changes that merged. They do not record whether a cheaper route would have produced the same result, or whether an expensive change was worth it.

## Course connections

### Coordination overhead, in dollars

[Lecture 8 (PDF page 12)](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=12) lists coordination overhead first among the drawbacks of adding agents, and [PDF page 14](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=14) recommends measuring whether added agents outweigh it. In my tables the supervising session took 46% to 53% of spend. That is the role's whole share. It includes coordination and also the session's own work, so it is an upper bound on the overhead, not a measure of it. It does not complete the lecture's comparison, because I have no single-agent baseline on the same tasks. Calling the checkers "worth it" at a direct share of about 4% is my judgment, not a measured result.

### Calls are not dollars

The lecture note on [task fit and cost](../lectures/08-multi-agent-systems.md#compare-task-fit-and-cost-not-just-agent-count) points out that call counts alone do not establish dollar cost. The same holds here in another form. Across changes, more agents did go with a higher bill. Inside one change, a count treats every agent as equal, and they were far from equal: all the checkers on a change together cost a fraction of its supervising session, because cost followed how much history each agent carried.

### Growing history and repeated reading

The [prefill and KV cache concept](../concepts/prefill-decode-and-kv-cache.md#why-it-matters-for-agents) describes an agent that "may repeatedly send a growing history and receive many short responses." The 226 to 1 ratio of cached input to output tokens is that pattern at the scale of 332 changes. Cached reads are priced far below fresh input. Among the 2,121 dispatch rows with a known model, they were the largest single part of estimated spend, about 45%. The concept page is about inference phases and latency; applying it to a dollar total is my extension.

### Costs belong in the report

[Lecture 13's reporting checklist (PDF page 69)](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=69) asks a transparent report to state what costs were observed and which tasks were excluded. The lecture is about benchmark reports. I apply the same standard to an engineering record: this note states the 121 changes left out and why, because a cost figure without its exclusions has the same weakness as a score without them. [Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md#treat-resources-as-part-of-the-result) adds that lower cost alone does not establish better performance, which is the limit of everything above.

### Telemetry is not evaluation

[Lecture 5](../lectures/05-frameworks-and-orchestration.md#what-telemetry-shows) shows usage and cost views as telemetry and separates them from deciding whether a result was good. The under-counted change is a small case of the same split one level down: the telemetry itself was incomplete, and only a comparison against what actually ran exposed it.

## Limits and open questions

### Evidence boundary

- **These are the costs of one workflow, not a general figure.** The workflow is a custom multi-agent system running as a Claude Code plugin. Another team's design, or Claude Code used without such a system, would give different numbers, and I have not measured either.
- **It is a snapshot of a workflow in progress.** The roles, checks, and models changed during the quarter and will change again. There is plenty to improve.
- **It is a personal experiment.** One person's records over one quarter. It is not an official or enterprise case study, and nobody else has checked the figures.
- **The dollars are computed, not billed.** They are meter estimates for merged work, using the applied rates unless a repriced figure is explicitly labeled. Abandoned attempts cost money and appear nowhere.

### Open questions

- **How does the agent cost compare with the person in the loop?** The tables leave out human time. Two changes that each cost $22 are different decisions if one needs ten minutes of review and the other two hours. Weighing agent cost against the complexity of the work and the amount of human attention is the comparison that matters for adopting agents, and this note has only part of it.
- **What is the cost of a user journey?** A journey here took several changes plus work that belongs to none of them, such as specification and planning. Summing the changes is easy. Deciding where the shared work goes, and where one journey ends, is a choice, and I have not found a definition that a new reviewer would reach unprompted.
- **What would a fair single-agent baseline look like** for work that is specified, built, and checked in separate steps?
- **How should rework be priced?** Separating "the task was unclear" from "the builder made a mistake" needs labels I do not record.
- **Should a cost table fail a change?** Today it is a record. A budget per change would turn it into a gate, with the risk that agents optimize the number instead of the work.
