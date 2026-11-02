# A personal agent OS's memory: what was designed and what was read

**Contributor:** [@lu791019](https://github.com/lu791019)

**Source type:** Firsthand experience building and running a personal agent system over eight months, with counts taken from its repository and session logs; design details are quotable from the public repository

**Evidence basis:** Repository history and a scripted scan of surviving local transcripts. The counts do not cover the pipeline's active months or every way content can reach a model; proposed changes are not measured results.

**Course connections:** [Lecture 7: Why agents need memory](../lectures/07-agent-memory-architectures.md#part-1-why-agents-need-memory-pdf-pages-8-13); [Lecture 7: When: who initiates a memory operation?](../lectures/07-agent-memory-architectures.md#when-who-initiates-a-memory-operation); [Lecture 7: Pattern 3, reflective consolidation](../lectures/07-agent-memory-architectures.md#pattern-3-reflective-memory-consolidation-pdf-pages-50-56); [Lecture 7: Pattern 4, memory maintenance](../lectures/07-agent-memory-architectures.md#pattern-4-memory-maintenance-pdf-pages-57-66); [Lecture 7: Diagnose where a memory failure occurred](../lectures/07-agent-memory-architectures.md#practical-extension-diagnose-where-a-memory-failure-occurred); [Agent memory types and representations](../concepts/agent-memory-types-and-representations.md); [Memory updates and forgetting](../concepts/memory-updates-and-forgetting.md); [Observations and inferred memories](../concepts/observations-and-inferred-memories.md); [Stored history and model context](../concepts/stored-history-and-model-context.md); [Context engineering](../concepts/context-engineering.md)

## Case and context

### The system

[dex-agent-os](https://github.com/lu791019/dex-agent-os) is a personal agent system I built in February 2026: a Bash CLI (`bin/agent`) that wraps Python scripts, each of which calls `claude --print` with a system prompt and writes Markdown into a numbered folder tree (`000_Inbox/` through `800_System/`). Its plan describes four layers: data (daily work logs, screen-activity records, reading imports), persona (rule files), tools (the scripts), and workflow (trigger words and `launchd` schedules). A second repository, [daydreamdex](https://github.com/lu791019/daydreamdex), adds a set of role personas ("CXOs") dispatched as Claude Code subagents, each with its own knowledge folder and a short-term context file.

Both repositories were designed with explicit memory in mind. This note compares what the design says about memory with what the repository history and my Claude Code session logs show about how that memory was written and read. The counts below were taken on 2026-10-15 on the machine where the system runs; the public repository lags the local checkout by a few months, so some dates differ from what GitHub shows.

## Approach and evidence

### What was designed

#### A three-stage consolidation pipeline

The daily chain is `work-log → journal → extract`:

1. **L1 work log** (`~/work-logs/YYYY/MM/DD.md`): collected from Claude Code conversations, git commits, and a screen-activity tracker.
2. **L2 journal** (`100_Journal/daily/DD.md`): an LLM condenses L1 to one-third to one-fifth of its length using a template. The template separates **what I learned** (facts and techniques), **insights and ideas** (tagged with the content channel they might feed), **where I got stuck**, and **tomorrow's priorities**.
3. **Extract** (`scripts/extractors/journal_knowledge_extract.py`): the "learned" and "stuck" sections of all unprocessed journals are merged by an LLM into two files under Claude Code's project memory directory, `memory/learnings.md` and `memory/reflections.md`.

The merge prompt is explicit about maintenance: "merge repeated knowledge points into a more complete version; remove outdated or resolved ones; the condensed version has a hard line limit that must be strictly respected" (120 lines for learnings, 80 for reflections). The raw entries are appended, dated, to archive files under `800_System/knowledge/`. Insight cards written to `510_Insights/` carry a `source:` field pointing at the journal they came from.

A `--global` flag rewrites a "cumulative learning" section in the user-level `CLAUDE.md` with read triggers:

```text
P1 required  — before entering Plan Mode or writing an implementation plan,
               read memory/learnings.md and memory/reflections.md
P2 optional  — after the same problem fails twice in a row, read reflections.md
Do not read  — ordinary coding, content writing, git operations
```

The design also assumed that the harness would load these files by itself. `GUIDE.md` labels `learnings.md` and `reflections.md` "auto-loaded by Claude" and says that whatever `extract` writes into the memory directory "is brought in automatically on every new conversation"; `implementation_plan.md` marks `learnings.md` as "auto-loaded in-project." Section 9 of the plan budgets the auto-loaded memory at "under 200 lines (truncated by the system)."

#### A loading budget

The plan's token strategy fixes what is always in context and what is loaded on demand: `CLAUDE.md` under 200 tokens and `AGENTS.md` under 400 (always loaded); the Claude Code memory file under 200 lines (always loaded, truncated by the system); skills loaded by name and description only until matched; rule files and context notes read with a tool when needed.

#### Role memory in daydreamdex

Each CXO subagent is dispatched with a prompt that tells it to read its persona, its knowledge folder, and `state/cxo-context/{cxo}-latest.md` (a template with "key decisions / to-do / watch next time"). After the subagent reports, the orchestrator is supposed to update that file; a `PostToolUse` hook reminds it to. The CTO role has a three-layer design in which three records on the same topic trigger extraction of a principle. A later revision added a shared `situation-board.md` for cross-role commitments.

### What the logs show

#### The consolidation pipeline ran for two months

Journals exist from 2026-02-05 to 2026-04-06; the last commits touching the pipeline are "daily-all pipeline verified end to end" (2026-03-29) and "integrate as an Obsidian vault" (2026-04-07). `memory/learnings.md` is 41 lines and `memory/reflections.md` 32 lines, both last modified 2026-04-01. The P1/P2 read-trigger block is still present in the user-level `~/.claude/CLAUDE.md` (lines 121-129 at the time of the count), so it is injected into every session on the machine. Four `launchd` jobs under `com.dex.agent-os.*` (the daily chain, a morning keep-awake, and two notification pushes) are still loaded, with no journal produced since April.

I stopped feeding the chain because it was not efficient for what I got back, and I had found more direct ways to get the same value. The per-project files described below are what replaced it in practice. The scheduled jobs were never unloaded; my reading is that they kept firing against an empty input, since the journal step requires an L1 log, but I have not checked their logs.

#### What the transcripts can and cannot show

Claude Code keeps session transcripts under `~/.claude/projects/<project>/*.jsonl` and deletes old ones after a retention period. On this machine the surviving transcripts are all from September and October 2026 (249 and 695 files), so the February-to-April period when the chain was writing the memory file is not observable; the counts below describe the two most recent months, including 40 sessions in the dex-agent-os project.

A scripted pass over those transcripts (top-level session files only; subagent transcripts in subfolders excluded) gives:

| Measure | Sessions |
| --- | --- |
| Sessions in the window | 936 |
| Transcript contains the path `memory/learnings.md` | 240 (26%) |
| `Read` tool called on that path | 4 |
| Bash command (`cat`, `grep`, and similar) naming that path | 5 |
| Either of the above | 8 (0.9%) |
| `Write` or `Edit` on that path | 0 |
| Any of the above inside the dex-agent-os project | 0 of 40 |

The 240 mentions are the P1/P2 block that `~/.claude/CLAUDE.md` injects into every session; the block is still there, under the heading "deep knowledge base." The block's trigger is "before entering Plan Mode or writing `implementation_plan.md`." Narrowing the denominator to sessions in which that trigger fired gives a different picture: 8 sessions in the window wrote an `implementation_plan*.md` with `Write` or `Edit` (none used `ExitPlanMode`), spread over five projects between 2026-09-26 and 2026-10-16, and **all 8 opened `learnings.md`**, four with `Read` and five through Bash. None of those 8 was in dex-agent-os. So the instruction is followed when its trigger fires; in the observable window the trigger never fired inside the project the memory was built for.

#### Correction: automated calls in the session count

A later check (2026-10-17) found that the session count includes calls that were not development work. An application I built runs `claude --print` from its project directory to draft posts, pick quotes, and translate transcripts, and each call leaves a transcript with no tool use. That project's main directory holds 83 such transcripts and its worktree directories another 94. These calls also loaded `~/.claude/CLAUDE.md`, so they can contribute to the 240 mentions. The two percentages in the table are therefore computed over a denominator that includes automated calls. The 8-of-8 result is unaffected, because all 8 planning sessions were interactive sessions that used tools. The percentages have not been recomputed; a recount that excludes sessions with no tool use is planned for the follow-up in #67. The [CLI configuration note](cli-calls-inherit-user-config.md) describes those application calls and the fix.

#### The expected injection never existed

The design did not rely only on that instruction. It expected `learnings.md` to be in context automatically (see "What was designed"). The Claude Code memory documentation states that only `MEMORY.md` is loaded at session start, limited to its first 200 lines or 25 KB, and that other files in the memory directory "are read on demand using its standard file tools." On this machine the memory directory holds `MEMORY.md` (67 lines) and 19 topic files; `MEMORY.md` does not mention `learnings.md`, and only one topic file does. The auto-load path the design counted on was therefore never a path at all, and the index file that is loaded never pointed at the file the pipeline maintained. Of the two retrieval routes the design assumed, one did not exist and the other was never triggered where it mattered.

#### The archive duplicated what the merge correctly skipped

`learnings-archive.md` contains the entries for 02-05, 02-07, and 02-08 twice, followed by the LLM's merge summary: "all newly added records duplicate existing entries; no new knowledge points; the condensed knowledge base is unchanged (17 lines, well under the 120-line cap)." The merge made the right NOOP decision on the condensed view and the archive append ran anyway. The record and the view had different maintenance rules, and only the view had one.

#### Memory entries recorded their own failure modes

Three lines in `learnings.md`, written by the pipeline about the pipeline, are worth quoting:

- "A spec tool's managed block in `CLAUDE.md` eats the original content: when the file has no other anchor, an update overwrites the whole file." A tool's write destroyed the always-loaded memory file.
- "Claude Code loads `/command` files at session start; after editing one, a new session is required." A procedure update did not take effect in the running session.
- "Running six subagents in parallel exhausts the quota instantly." The dispatch rules I use now cap parallelism for the same reason.

#### The role memory was never written

In daydreamdex, `cxo-context/cto-latest.md` and `cpo-latest.md` still contain the initialization placeholder from 2026-03-25 ("no decisions recorded yet"). Decisions went instead into `state/decisions.md` (a four-row table dated 2026-03-27) and, for product work, into per-project decision records. The hook that reminds the orchestrator to update the context file is documented in the guide; the file was not updated.

#### What was used in practice: per-project handoff files

While the central memory went unread, each active project grew a file whose first line tells the next session what to read. I had written no rule for these files; the regularities below come from a scripted pass over five projects' handoff files and their git history, run on 2026-10-15. Whether the model actually opened them is a separate question, answered further down with the same transcript method.

| Project | File | Pattern |
| --- | --- | --- |
| castflow-app (a social-content SaaS) | `HANDOFF.md`, 64 lines, 28 KB | One living file; the first line says "read this, then `task.md`, then the implementation plan"; 21 edits in three days, +69/-5 lines, so it grows mainly by widening lines (the longest is about 3,500 characters) |
| channel-learn (a teaching platform) | `HANDOFF.md`, 191 lines, 44 KB, plus an archive file | Living file; the header is rewritten each session and the whole file was rewritten three times (-86, -70, -61 lines) before being split on 2026-10-12 at 123 lines / 23 KB, when old progress snapshots began to confuse new sessions |
| photosearch (a freelance photo-search tool) | `HANDOFF_2026-08-09.md` through `HANDOFF_2026-09-14.md`, six files, 31 to 311 lines | One dated snapshot per phase; each opens with "the previous one is X; this one covers period Y," is written large at open (202 lines) and then only appended to (+110/-9); one includes steps for taking over on another machine |
| podmind (a podcast product) | `SESSION-RESUME.md`, 128 lines | Calls itself "the first file to read," states its last-update date, names the next session's first action, and asks to be updated at session end |
| blog | `HANDOFF-2026-10-02.md`, 28 lines | No read instruction; opens with a table of site and services |

**What every file contains:** a one-line status, the read order, what was completed and what is in progress, next steps in priority order, and items waiting on me, each with the project's deploy revision or commit hash (74 references in castflow-app, 43 in channel-learn) and, in the two larger projects, test counts. Pitfalls appear as "symptom, root cause, do not repeat" entries in photosearch and channel-learn; castflow-app folds them into a "working discipline" list instead. Secret locations are recorded, but not values.

**What none of them contain:** itemized progress and per-file changes. In castflow-app, 291 commits since 2026-10-01 (47 fixes, 34 test changes) produced 21 handoff edits, about one per deploy, and the file names nine source paths in total; `task.md` has 979 lines with 581 checked items, none copied over. Specifications and design rationale (556 lines across the implementation plans, plus the questioning records) are linked, not restated. Failed attempts appear only when they became a pitfall.

**Where the pattern broke:** two photosearch snapshots recorded a demo account's credentials in the file, marked "rotate after the demo." The handoff file was the most-read artifact in the project, which makes it the worst place for a secret.

**How the files reach the model.** My habit is to open a session by typing an instruction such as "read HANDOFF.md first." The same transcript pass, over the same September-October window, shows what that produces: 148 sessions mention a handoff file somewhere in the transcript, a count that overstates references by me or the model (see below); in 17 sessions my own messages name one (91 messages, 53 of them over 3,000 characters, which suggests I sometimes pasted the content rather than naming the file; none used the `@file` form); and in 9 sessions the model opened one with `Read` or a Bash read. An earlier version of this note read the 83 transcripts in the social-media-product directory, none with a recorded open, as evidence about development sessions. They are not: all 83 are the automated application calls described in the correction above, which use no tools and are not expected to open anything. In 63 of them, the only mention of `HANDOFF.md` is the git status snapshot that Claude Code attaches at session start, where a modified file appears as `M HANDOFF.md`; mentions counted this way say nothing about whether the file was read. Development sessions for that project were started from my home directory, so their transcripts sit under a different project folder. Of the four sessions there, two worked on this project, and in both my opening message named a handoff file. In one, the model then read the named file in full; in the other, it read the first 40 lines of a different project's handoff file. A questioning record from the period cites `HANDOFF.md` as the source of an item marked "existing to-do, not re-asked," so the file's content did reach at least that session.

So the handoff files are the memory I used in practice, and the evidence for that is their structure, their edit history, and my own opening messages. How often the model opened one after I named it is not settled by these counts: 9 sessions show an open, 17 show me naming a file, I did not compute the overlap, and the long messages suggest the content sometimes arrived by paste, which needs no open. The counts rule out one thing only: that naming the file reliably produces a recorded open.

On the day of the count I wrote the first explicit handoff rule, derived from the analysis above: the reader is a decision-maker who should learn the status, the pending decisions, and the risks in the top half within a minute; the file lists at most three files to read first; each pending decision carries a suggested answer and the default if no answer comes; itemized progress, design rationale, per-file changes, and secret values stay out; a living file is split at 150 lines or 25 KB, and a new dated snapshot is opened at a phase, client, or machine change; credentials appear only as a table of item, purpose, storage location, owner, and rotation date. The thresholds are set from the channel-learn split and are untested.

## Lessons and trade-offs

### What I would change

- Make the read event-driven at the same point the design already names, and verify the mechanism against the documentation first. For the condensed memory that means either keeping its index line in `MEMORY.md`, which is loaded, or a `SessionStart` hook that injects it. For the handoff files it means opening a session with `@HANDOFF.md`, which puts the content in the message, or an `@HANDOFF.md` import in the project's `CLAUDE.md`, instead of typing "read HANDOFF.md"; the documentation makes the same recommendation for `AGENTS.md`. I have since switched to the `@` form, and one project now imports `@HANDOFF.md` on the first line of its `CLAUDE.md` (2026-10-17). Recorded opens cannot measure this change, because content brought in by an import or an `@` reference arrives without a `Read` call. A follow-up count should instead check whether the handoff content is present at session start, and exclude git status snapshots and sessions with no tool use. Until that count is run, this remains a proposal.
- Give progress its own store with a fixed schema, per project rather than central. Every project converged on one anyway; the rule I wrote on 2026-10-15 is that schema, and the next thing to test is whether a session that follows it needs fewer re-asked questions.
- Keep credentials out of the most-read file. Two handoff snapshots held a demo account's password; the new rule allows only a table of item, location, owner, and rotation date.
- Alert when a scheduled chain stops producing output. Four jobs were loaded for six months with nothing to show. Separately, the RSS-to-chat notification job (`discord-lite`) fell back to a degraded mode for about two months before I noticed; I attribute that to an API interruption or contention between scheduled jobs, and nothing told me because the fallback path had no alert. The questioning record for the next change to that job made "a fallback must raise an alert" a requirement.
- Apply the dedup rule to the archive as well as the view, or stop appending to the archive from the merge step.

These are proposals from one system, not results.

## Course connections

### Reading this against Lecture 7

**Procedure, knowledge, progress.** [Part 1](../lectures/07-agent-memory-architectures.md#what-needs-to-survive-between-sessions) separates three things an agent can lose. The design covered procedure (workflow and skill files, loaded selectively) and knowledge (the condensed learnings). Progress, the state of unfinished work, had no designated store, and it is the one that every project ended up inventing a file for.

**Who initiates the read.** [Part 3](../lectures/07-agent-memory-architectures.md#when-who-initiates-a-memory-operation) distinguishes on-demand, background, and event-driven memory operations. Writing was event-driven (a scheduled chain) and worked for two months. Reading was delegated to the model two ways, and the two had different outcomes. The assumed auto-load is not something the harness performs for topic files, so that route never initiated anything. The standing instruction did initiate reads: in the observable window its trigger fired in 8 sessions and the file was opened in all 8, so the sample shows the instruction working, not failing; what it did not do is fire inside the project. The handoff files are named on demand by a person; the transcripts show 9 sessions with a recorded open against 148 that mention a file (a count inflated by git status snapshots, as corrected above) and 17 in which I named one, and because some of those 17 messages appear to carry pasted content, those counts do not give an instruction-failure rate. What the evidence supports is narrower: an assumed injection should be verified against the harness, and where loading must be certain, an injection the harness performs (an index entry in `MEMORY.md`, an `@` reference, a hook) is a way to ensure it. That is a proposal, not a measured comparison.

**Record versus view.** [Stored history and model context](../concepts/stored-history-and-model-context.md) separates the durable record from the selected view. The archive was the record and the 120-line file the view. The duplication shows the two need their own maintenance rules; the view's cap did not imply anything about the record.

**Observation versus inference.** The journal template already separates "what I learned" from "insights and ideas," and insight cards carry a `source:` path, which is the provenance that [observations and inferred memories](../concepts/observations-and-inferred-memories.md) recommends. That part of the design held.

**Maintenance by whole-file rewrite.** [Pattern 4](../lectures/07-agent-memory-architectures.md#pattern-4-memory-maintenance-pdf-pages-57-66) describes ADD, UPDATE, DELETE, and NOOP as operations on individual memories. My merge asks one LLM call to apply all four to the whole file at once under a line cap. That is simple and it produced a correct NOOP, but it also means a single bad merge can rewrite every line, and there is no per-item history. The managed-block incident is the same risk from a different tool.

**Forgetting by cap, not by relevance.** [Part 5](../lectures/07-agent-memory-architectures.md#choosing-what-to-remember-and-what-to-forget) says future relevance is unknown at write time. A hard line limit forgets by volume. The one place the design called for evidence before dropping anything was outside the memory system: a March decision record says to audit 30 days of git history before trimming features, and the same day's commit removed two of the three synced rule trees after an estimate that two-thirds of the 215 synced files were unused.

**Stored memory as an exposure.** [Part 5](../lectures/07-agent-memory-architectures.md#privacy-and-user-control-knowing-is-different-from-disclosing) separates knowing something from being permitted to disclose it. The credential entries in two handoff snapshots are the plain version of that problem: the file I point every session at first, and sometimes paste into the opening message, is also the file most likely to be committed or sent, and a secret written there is disclosed to every later reader by default.

**Diagnosing the failure.** Lecture 7's [diagnostic sequence](../lectures/07-agent-memory-architectures.md#practical-extension-diagnose-where-a-memory-failure-occurred) separates retention, retrieval, interpretation, and outcome. By that sequence, retention worked (the files exist and were maintained), and retrieval failed at the harness: the auto-load the design expected does not exist for topic files, and the fallback instruction fired only outside the project in the observable window. Interpretation and outcome were never reached. Without the transcript count and the documentation check, the natural diagnosis would have been that the memory content was not useful. The content was never tested.

A companion note, [From observation to rule](observation-to-rule-promotion.md), describes another personal system that has what this one lacked: a promotion threshold, routing by memory role, and a separate stage that measures use.

Where a paragraph above applies a lecture idea to this system, that application is my reading, not a claim the lecture makes.

## Limits and open questions

### Open questions

- Is a standing "read this before planning" instruction ever a reliable retrieval trigger, or does retrieval always need to be a tool call or an injection the harness performs?
- The handoff files are the ones I name at session start, and the transcripts show them opened in only some sessions. What would make the same files reach a scheduled, unattended run, where no one names them at all?
- A line cap is easy to enforce and easy to audit. What would a relevance-based retention rule for personal learnings need in order to be as checkable?

### Evidence boundary

The design claims are quotable from the public repositories. The usage counts come from a scripted pass over the local session transcripts that still exist, which cover September and October 2026 only; the pipeline's active months are not observable. Reads are counted as `Read` tool calls plus Bash commands naming the path, so a read through another route would be missed. The documentation claim about what loads at session start is from the Claude Code memory page as read on 2026-10-16; I have not checked what the page said in February. Journal dates and memory-file sizes are from the local checkout, which is ahead of the public repository. The handoff files are in private repositories; the structure, sizes, edit counts, and line deltas come from a scripted pass over the files and their git history, and I have not quoted their contents beyond section names. The cause I give for the notification job's silent degradation is my attribution after the fact, not a root-cause analysis. I have not run a controlled comparison of sessions with and without the condensed memory in context. Two problems with the counts were found after publication and are described in the correction above: the session total includes automated calls an application made through the CLI, and the mention counts include text Claude Code attaches at session start.
