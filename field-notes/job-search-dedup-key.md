# What should an agent's memory match on? A job-search agent silently dropped new postings by matching titles

**Contributor:** [@kogby](https://github.com/kogby)

**Source type:** Personal experience; experiment or comparison (a replay of past deduplication decisions, and a recomputation of a week of gate verdicts, both on my own data).

**Evidence basis:** My own job-search agent between 2026-10-18 and 2026-11-08: a scheduled agent that collects postings, plus a local console that I maintain with Claude Code. The evidence is the system's design changelog, merge records, and run reports; a replay of 14 past blocked rows under the old and new rules; and a recomputation of the gate's verdicts for the 13 scheduled runs after the change. Claude Code ran the analysis, the replay, and the recomputation at my request; I reviewed the results. Job records, company names, application history, and the scheduler prompt are private, so readers cannot verify the counts below.

**Course connections:** [Lecture 7: Mem0's update phase](../lectures/07-agent-memory-architectures.md#mem0-extract-candidates-then-resolve-updates); [Lecture 7: Diagnose where a memory failure occurred](../lectures/07-agent-memory-architectures.md#practical-extension-diagnose-where-a-memory-failure-occurred); [Memory updates and forgetting](../concepts/memory-updates-and-forgetting.md); [Durable execution and retries](../concepts/durable-execution-and-retries.md); [Workflows versus agents](../concepts/workflows-vs-agents.md); [Lecture 8: Communication and coordination](../lectures/08-multi-agent-systems.md#communication-exchanges-information-coordination-manages-dependencies); [Shared state and task ownership](../concepts/shared-state-and-task-ownership.md)

## Case and context

### The system

To search for jobs more efficiently, without checking dozens of career sites by hand, I built a pipeline in two parts:

```text
Scheduled agent (twice a day)
  collect postings from company career sites and aggregator lists
  → dedup layer 1: a script compares candidates with the "seen" memory
  → screen: the model reads each job description and rates fit
  → write listed roles to a local inbox; append every decision to the seen memory

Local console (when I open it)
  → dedup layer 2: merge the inbox into my job list
  → I review and apply
```

The seen memory is an append-only log with one line per decision: company, title, link, posting ID, status, and date. It keeps the agent from showing me a posting twice and keeps roles I rejected from coming back.

### Why deduplication is a memory question

Each seen line is written so that a later lookup can ask whether a new candidate has already been handled. The answer depends on what the line stored and on the rule that decides "same."

A posting ID from the company's applicant tracking system (ATS), or the exact posting link, identifies one posting. Company plus title does not, because large companies often post several requisitions with the same title for different teams. An illustration with simplified fields and placeholder values:

| | Company | Title | Link | Posting ID |
| --- | --- | --- | --- | --- |
| Old seen line, written from an aggregator | A | Software Engineer | aggregator page | none |
| New candidate a week later | A | Software Engineer | company careers page | R-1002 |

Nothing in the old line can show whether it was R-1002 or another requisition, so the only possible match is by company and title.

So what should a deduplication memory store and match on, which of its rules can be left to the model, and how can you notice a wrong "already seen" decision when it raises no error?

## Approach and evidence

### How the problem surfaced

I did not find this through a missing job. On 2026-11-01, while drawing an architecture diagram, I asked why the second deduplication layer ran after the model had already screened the postings. I asked Claude Code, which maintains the console, to explain. Its first answer was wrong in two ways: it said the second layer caught duplicates the first had missed, and that the scheduler read the console's records. The second claim matched what the console's own documentation still said, but the scheduler had stopped reading those records on 2026-10-22. Claude Code corrected both claims after replaying the console's merge records against the data.

### Two layers that disagreed about "same"

The first layer treated two different posting IDs as two postings, even with the same title, and fell back to company and title only when an ID was missing. The second layer, which ran after the screen, treated any row with the same company and title as a duplicate. It blocked exactly the cases the first layer had let through on purpose. A blocked row was recorded in a field that the next merge overwrote, so nothing kept a list of what had been dropped.

By 2026-11-02 the second layer had blocked 14 rows. By posting ID, 5 were duplicates and 9 were different requisitions. Four of the nine were roles the scheduler had marked "apply now." They appeared only in a run report, never in my job list, and the seen memory had already recorded them as handled, so they would not come back. These labels come from comparing posting IDs; I did not read every job description, although three of the nine, at one company, were for three different teams.

Lines without a link caused the same kind of block in the first layer. The scheduler had also written application emails into the seen memory. An email names a company and a title but not a posting, so each email line blocked every new posting with that title at that company for up to 180 days. Lines copied from aggregator pages had the same weakness.

### Why the two layers disagreed

Two different agents maintained the two layers. The scheduler agent, which runs with its own prompt, maintained the gate script; Claude Code sessions maintained the console and its merge. At first both layers matched on company and title. On 2026-10-22 the scheduler agent rewrote its memory to compare posting IDs first and stopped reading the console's records. That change was recorded only on the scheduler's side. The merge kept its old rule, the console's documentation kept describing the old scheduler, and Claude Code's first explanation followed that documentation.

Part of the fix was a shared record in the console's repository: a copy of the scheduler's prompt, a changelog that names which agent made each change, and a rule in the console's agent instructions to read both before answering questions about the scheduler. Claude Code cannot edit the scheduler's prompt, so a prompt change it needs goes into the changelog as a pending item, and I pass it to the scheduler agent. Nothing checks that the copy still matches the live prompt.

### The change: rules in code and rules in the prompt

On 2026-11-02 I moved all deduplication before the screen and split the rules in two.

The gate script enforces the identity rules: the same posting ID or link means a duplicate, two different IDs mean two postings, and company plus title is used only when an ID is missing. It reads both the seen memory and the console's records, and the model sees only the gate's result for each candidate.

The other rules live in the scheduler's prompt, and the model applies them. When the gate reports a title-only match for a candidate that has its own ID or link, the model should treat it as new and mark its title "possibly seen" so I can judge. It should write a link on every seen line and stop writing emails into the seen memory. Nothing in code checks these rules.

The console's merge now only catches records that appear after the gate has run.

### Checking the change

Replaying the 14 blocked rows under the new rules blocked the 5 duplicates and passed the 9 different postings. Because the labels come from posting IDs, the replay checks the rules against that criterion; nobody confirmed each label independently. In the first run after the change, two postings at one company with the same title but different IDs both passed, where the old rules would have blocked both.

To see whether the model followed the prompt rules, I recomputed the gate's verdict for every decision in the 13 scheduled runs from 2026-11-02 to 2026-11-08. For each run, I rebuilt the memory as it stood before the run and used the gate's own lookup code.

| Prompt rule | What the model did in 13 runs |
| --- | --- |
| Write a link on every seen line | 631 of 631 lines had one |
| Keep emails out of the seen memory | No email lines |
| Treat a title-only match as new when the candidate has its own ID or link | Screened all 24 such matches it recorded |
| Mark the ones it lists as "possibly seen" | Marked all 3 it listed |

Three postings were decided twice in consecutive runs, with the same outcome both times. Twenty of the 631 lines had only an aggregator link, so later runs can still match them only by company and title.

The check has a blind spot: the gate's output for each candidate is not saved, so a candidate the model dropped after a title-only match, without writing a line, would not appear in these counts.

## Lessons and trade-offs

Company plus title describes a posting but does not identify it, so matching on it blocks every posting with the same description. The [ambiguous dispatch timeout note](ambiguous-agent-dispatch-timeout.md#lessons-and-trade-offs) makes a similar point from the other direction: deduplicating by prompt text alone would block an intentional re-run.

What a memory stores at write time limits what any later lookup can tell apart. No matching rule can recover a link that was never written, so the fix had to happen at write time. Records of a different kind, such as emails, need their own store or their own rule.

The later, looser layer silently overrode a decision the earlier layer had made on purpose, because the two agents that maintained them had no shared definition of "same" and nothing carried one agent's change to the other. When two components both decide identity, one of them should own the rule, and a change to it has to reach the other side. A shared record does that only while it is kept current.

A wrong "already seen" decision raises no error and leaves nothing to look at, while a wrong "new" decision shows up as a duplicate in my list. So I chose to err toward duplicates: for me, seeing a posting twice costs less than missing one.

A rule kept in the prompt can be checked only where following it leaves a record. The write rules leave lines I can count, and the model followed them in all 631. A candidate dropped after a title-only match leaves nothing, which is the same kind of silent drop this note started with.

The first explanation of my own pipeline sounded consistent and was wrong, because it followed documentation that had gone stale. Only the replay on real data showed what the second layer was doing.

## Course connections

[Lecture 7's Mem0 section](../lectures/07-agent-memory-architectures.md#mem0-extract-candidates-then-resolve-updates) separates extracting a candidate memory from deciding, against similar stored memories, whether to ADD, UPDATE, DELETE, or do nothing (NOOP). My gate makes a narrower version of that decision for each posting: new (ADD) or already handled (NOOP). The Lecture 7 note adds, as a practical extension, that the update step depends on correct retrieval and does not guarantee that every conflict is found. My failure went the other way: the match was too loose, so new postings became NOOPs. Mem0 decides with embedding similarity and an LLM, while my gate uses a script and posting IDs. This comparison is my interpretation; the lecture does not make it.

The Lecture 7 note's [diagnostic stages](../lectures/07-agent-memory-architectures.md#practical-extension-diagnose-where-a-memory-failure-occurred), a practical extension built on the slides' distinction between retrieving evidence and using it, separate retention, retrieval, interpretation, and task outcome. My failure was in retention and matching: lines were written without the field that identifies a posting, and the rule matched on a field that does not. The lookup itself worked. [Memory updates and forgetting](../concepts/memory-updates-and-forgetting.md#retention-is-a-tradeoff) frames retention as a choice about how much to keep; here the problem was which fields each record kept.

[Durable execution and retries](../concepts/durable-execution-and-retries.md#activities-history-and-replay) describes a stable deduplication key that lets a service recognize a repeated request; the concept page draws this from a workflow engine's documentation, not from the slides. A posting ID plays that role here. Company plus title is not stable in that sense.

In [workflows versus agents](../concepts/workflows-vs-agents.md) terms, the identity rules are now a fixed step done by a script, and judging fit is left to the model. I put the identity rules in code because they have to be applied the same way every time. The rules about title-only matches and about what to write are still prompt instructions, so the model decides whether to follow them on each run. In the first week it followed every one I could check, but one week of small counts does not show that it will keep doing so.

Lecture 8's examples are agents working on one task at the same time; mine maintained different parts of one system across sessions, so the next comparison is my own analogy. [Lecture 8](../lectures/08-multi-agent-systems.md#communication-exchanges-information-coordination-manages-dependencies) separates communication, which decides who receives which information, from coordination, which decides who owns a task and how conflicts are resolved. Before the change my two agents had neither for this rule: no channel carried the scheduler's change to the console, and nobody owned the definition of "same." [Shared state and task ownership](../concepts/shared-state-and-task-ownership.md#ownership-needs-a-lifecycle) notes that two workers can act on different versions of the plan, and that writing a Markdown file does not by itself make updates visible. My changelog is that kind of file.

Two other field notes describe memory that was stored but did not reach the model: [a personal agent OS's memory](personal-agent-os-memory.md) and [the nearer store wins](nearer-store-wins.md). Here the records were read and matched too broadly. [Silent failures in a bug-fixing pipeline](silent-failures-in-a-bug-fixing-pipeline.md) describes an empty lookup result that looked like normal operation, which is close to how a wrong "already seen" decision looked here.

## Limits and open questions

- These are my records from one personal pipeline over about three weeks. Stability still needs observation.
- The replay covers only the 14 rows that the second layer blocked. Postings the first layer dropped earlier are not in it, and I have no complete list of postings, so I cannot measure how many the system missed.
- The first-week check covers 13 runs with small counts. It approximates the console's past records from its current file and cannot see candidates dropped without a written line.
- The shared record between the two agents is synced by hand, so the copy of the scheduler's prompt can go stale again. Having the scheduler read its instructions from that same file, so that only one copy exists, is an option I have not tried.
- Extracting the ID can itself go wrong. For one posting, the aggregator's link and the company's link parse to two different IDs, so the gate would show it twice.
- What counts as the same job? A job re-posted under a new requisition ID is the same job to me but a new posting to the key. I have not evaluated how the scheduler handles reposts.
