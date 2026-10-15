# A personal agent OS's memory: what was designed and what was read

**Contributor:** [@lu791019](https://github.com/lu791019)

**Type:** Firsthand experience building and running a personal agent system over eight months, with counts taken from its repository and session logs; design details are quotable from the public repository

**Course connections:** [Lecture 7: Why agents need memory](../lectures/07-agent-memory-architectures.md#part-1-why-agents-need-memory-pdf-pages-8-13); [Lecture 7: When: who initiates a memory operation?](../lectures/07-agent-memory-architectures.md#when-who-initiates-a-memory-operation); [Lecture 7: Pattern 3, reflective consolidation](../lectures/07-agent-memory-architectures.md#pattern-3-reflective-memory-consolidation-pdf-pages-50-56); [Lecture 7: Pattern 4, memory maintenance](../lectures/07-agent-memory-architectures.md#pattern-4-memory-maintenance-pdf-pages-57-66); [Lecture 7: Diagnose where a memory failure occurred](../lectures/07-agent-memory-architectures.md#practical-extension-diagnose-where-a-memory-failure-occurred); [Agent memory types and representations](../concepts/agent-memory-types-and-representations.md); [Memory updates and forgetting](../concepts/memory-updates-and-forgetting.md); [Observations and inferred memories](../concepts/observations-and-inferred-memories.md); [Stored history and model context](../concepts/stored-history-and-model-context.md); [Context engineering](../concepts/context-engineering.md)

## The system

[dex-agent-os](https://github.com/lu791019/dex-agent-os) is a personal agent system I built in February 2026: a Bash CLI (`bin/agent`) that wraps Python scripts, each of which calls `claude --print` with a system prompt and writes Markdown into a numbered folder tree (`000_Inbox/` through `800_System/`). Its plan describes four layers: data (daily work logs, screen-activity records, reading imports), persona (rule files), tools (the scripts), and workflow (trigger words and `launchd` schedules). A second repository, [daydreamdex](https://github.com/lu791019/daydreamdex), adds a set of role personas ("CXOs") dispatched as Claude Code subagents, each with its own knowledge folder and a short-term context file.

Both repositories were designed with explicit memory in mind. This note compares what the design says about memory with what the repository history and my Claude Code session logs show about how that memory was written and read. The counts below were taken on 2026-10-15 on the machine where the system runs; the public repository lags the local checkout by a few months, so some dates differ from what GitHub shows.

## What was designed

### A three-stage consolidation pipeline

The daily chain is `work-log → journal → extract`:

1. **L1 work log** (`~/work-logs/YYYY/MM/DD.md`): collected from Claude Code conversations, git commits, and a screen-activity tracker.
2. **L2 journal** (`100_Journal/daily/DD.md`): an LLM condenses L1 to one-third to one-fifth of its length using a template. The template separates **what I learned** (facts and techniques), **insights and ideas** (tagged with the content channel they might feed), **where I got stuck**, and **tomorrow's priorities**.
3. **Extract** (`scripts/extractors/journal_knowledge_extract.py`): the "learned" and "stuck" sections of all unprocessed journals are merged by an LLM into two files under Claude Code's project memory directory, `memory/learnings.md` and `memory/reflections.md`.

The merge prompt is explicit about maintenance: "merge repeated knowledge points into a more complete version; remove outdated or resolved ones; the condensed version has a hard line limit that must be strictly respected" (120 lines for learnings, 80 for reflections). The raw entries are appended, dated, to archive files under `800_System/knowledge/`. Insight cards written to `510_Insights/` carry a `source:` field pointing at the journal they came from.

A `--global` flag rewrites a "cumulative learning" section in `~/CLAUDE.md` with read triggers:

```text
P1 required  — before entering Plan Mode or writing an implementation plan,
               read memory/learnings.md and memory/reflections.md
P2 optional  — after the same problem fails twice in a row, read reflections.md
Do not read  — ordinary coding, content writing, git operations
```

### A loading budget

The plan's token strategy fixes what is always in context and what is loaded on demand: `CLAUDE.md` under 200 tokens and `AGENTS.md` under 400 (always loaded); the Claude Code memory file under 200 lines (always loaded, truncated by the system); skills loaded by name and description only until matched; rule files and context notes read with a tool when needed.

### Role memory in daydreamdex

Each CXO subagent is dispatched with a prompt that tells it to read its persona, its knowledge folder, and `state/cxo-context/{cxo}-latest.md` (a template with "key decisions / to-do / watch next time"). After the subagent reports, the orchestrator is supposed to update that file; a `PostToolUse` hook reminds it to. The CTO role has a three-layer design in which three records on the same topic trigger extraction of a principle. A later revision added a shared `situation-board.md` for cross-role commitments.

## What the logs show

### The consolidation pipeline ran for two months

Journals exist from 2026-02-05 to 2026-04-06; the last commits touching the pipeline are "daily-all pipeline verified end to end" (2026-03-29) and "integrate as an Obsidian vault" (2026-04-07). `memory/learnings.md` is 41 lines and `memory/reflections.md` 32 lines, both last modified 2026-04-01. The "cumulative learning" section in `~/CLAUDE.md` is absent (zero lines). Four `launchd` jobs under `com.dex.agent-os.*` (the daily chain, a morning keep-awake, and two notification pushes) are still loaded, with no journal produced since April.

I stopped feeding the chain because it was not efficient for what I got back, and I had found more direct ways to get the same value. The per-project files described below are what replaced it in practice. The scheduled jobs were never unloaded; my reading is that they kept firing against an empty input, since the journal step requires an L1 log, but I have not checked their logs.

### The condensed memory was almost never read

I grepped Claude Code's session transcripts (`~/.claude/projects/**/*.jsonl`) for the memory file's path:

| Measure | Sessions |
| --- | --- |
| All sessions | 1,027 |
| Sessions whose transcript contains `memory/learnings.md` | 328 (32%) |
| Sessions in which a file tool (`Read`, `Write`, or `Edit`) was called with that path | 4 (0.4%) |
| Of those four, sessions in the dex-agent-os project itself | 0 |

The 328 mentions are most likely the P1/P2 instruction text that `CLAUDE.md` injected into every session while the section existed; I did not classify them individually. The instruction was present; the read it asked for did not happen in the project it was written for. The four sessions that did touch the file were in other projects, and the grep does not distinguish a read from the extraction script's own writes, so four is an upper bound on reads.

### The archive duplicated what the merge correctly skipped

`learnings-archive.md` contains the entries for 02-05, 02-07, and 02-08 twice, followed by the LLM's merge summary: "all newly added records duplicate existing entries; no new knowledge points; the condensed knowledge base is unchanged (17 lines, well under the 120-line cap)." The merge made the right NOOP decision on the condensed view and the archive append ran anyway. The record and the view had different maintenance rules, and only the view had one.

### Memory entries recorded their own failure modes

Three lines in `learnings.md`, written by the pipeline about the pipeline, are worth quoting:

- "A spec tool's managed block in `CLAUDE.md` eats the original content: when the file has no other anchor, an update overwrites the whole file." A tool's write destroyed the always-loaded memory file.
- "Claude Code loads `/command` files at session start; after editing one, a new session is required." A procedure update did not take effect in the running session.
- "Running six subagents in parallel exhausts the quota instantly." The dispatch rules I use now cap parallelism for the same reason.

### The role memory was never written

In daydreamdex, `cxo-context/cto-latest.md` and `cpo-latest.md` still contain the initialization placeholder from 2026-03-25 ("no decisions recorded yet"). Decisions went instead into `state/decisions.md` (a four-row table dated 2026-03-27) and, for product work, into per-project decision records. The hook that reminds the orchestrator to update the context file is documented in the guide; the file was not updated.

### What did get read: per-project handoff files

While the central memory went unread, each active project grew a file whose first line tells the next session what to read. I had written no rule for these files; the regularities below come from a scripted pass over five projects' handoff files and their git history, run on 2026-10-15.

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

These files are read because a person opens each session by naming them, not because a standing rule says to. A questioning record from the same period cites `HANDOFF.md` as the source of an item it marks "existing to-do, not re-asked," so the file also served as the record that kept a decision from being re-opened.

On the day of the count I wrote the first explicit handoff rule, derived from the analysis above: the reader is a decision-maker who should learn the status, the pending decisions, and the risks in the top half within a minute; the file lists at most three files to read first; each pending decision carries a suggested answer and the default if no answer comes; itemized progress, design rationale, per-file changes, and secret values stay out; a living file is split at 150 lines or 25 KB, and a new dated snapshot is opened at a phase, client, or machine change; credentials appear only as a table of item, purpose, storage location, owner, and rotation date. The thresholds are set from the channel-learn split and are untested.

## Reading this against Lecture 7

**Procedure, knowledge, progress.** [Part 1](../lectures/07-agent-memory-architectures.md#what-needs-to-survive-between-sessions) separates three things an agent can lose. The design covered procedure (workflow and skill files, loaded selectively) and knowledge (the condensed learnings). Progress, the state of unfinished work, had no designated store, and it is the one that every project ended up inventing a file for.

**Who initiates the read.** [Part 3](../lectures/07-agent-memory-architectures.md#when-who-initiates-a-memory-operation) distinguishes on-demand, background, and event-driven memory operations. Writing was event-driven (a scheduled chain) and worked for two months. Reading was delegated to the model via a standing instruction in context, and the 0-of-328 count says that is not an initiation mechanism. The handoff files are read on demand because a person issues the demand.

**Record versus view.** [Stored history and model context](../concepts/stored-history-and-model-context.md) separates the durable record from the selected view. The archive was the record and the 120-line file the view. The duplication shows the two need their own maintenance rules; the view's cap did not imply anything about the record.

**Observation versus inference.** The journal template already separates "what I learned" from "insights and ideas," and insight cards carry a `source:` path, which is the provenance that [observations and inferred memories](../concepts/observations-and-inferred-memories.md) recommends. That part of the design held.

**Maintenance by whole-file rewrite.** [Pattern 4](../lectures/07-agent-memory-architectures.md#pattern-4-memory-maintenance-pdf-pages-57-66) describes ADD, UPDATE, DELETE, and NOOP as operations on individual memories. My merge asks one LLM call to apply all four to the whole file at once under a line cap. That is simple and it produced a correct NOOP, but it also means a single bad merge can rewrite every line, and there is no per-item history. The managed-block incident is the same risk from a different tool.

**Forgetting by cap, not by relevance.** [Part 5](../lectures/07-agent-memory-architectures.md#choosing-what-to-remember-and-what-to-forget) says future relevance is unknown at write time. A hard line limit forgets by volume. The one place the design called for evidence before dropping anything was outside the memory system: a March decision record says to audit 30 days of git history before trimming features, and the same day's commit removed two of the three synced rule trees after an estimate that two-thirds of the 215 synced files were unused.

**Stored memory as an exposure.** [Part 5](../lectures/07-agent-memory-architectures.md#privacy-and-user-control-knowing-is-different-from-disclosing) separates knowing something from being permitted to disclose it. The credential entries in two handoff snapshots are the plain version of that problem: the file that every session reads first is also the file most likely to be pasted, committed, or sent, and a secret written there is disclosed to every later reader by default.

**Diagnosing the failure.** Lecture 7's [diagnostic sequence](../lectures/07-agent-memory-architectures.md#practical-extension-diagnose-where-a-memory-failure-occurred) separates retention, retrieval, interpretation, and outcome. By that sequence, retention worked (the files exist and were maintained), retrieval did not happen (0 reads in the target project), and interpretation and outcome were never reached. Without the transcript count, the natural diagnosis would have been that the memory content was not useful. The content was never tested.

Where a paragraph above applies a lecture idea to this system, that application is my reading, not a claim the lecture makes.

## What I would change

- Make the read event-driven at the same point the design already names: a `SessionStart` or plan-mode hook that injects the condensed file, instead of an instruction asking the model to go and read it.
- Give progress its own store with a fixed schema, per project rather than central. Every project converged on one anyway; the rule I wrote on 2026-10-15 is that schema, and the next thing to test is whether a session that follows it needs fewer re-asked questions.
- Keep credentials out of the most-read file. Two handoff snapshots held a demo account's password; the new rule allows only a table of item, location, owner, and rotation date.
- Alert when a scheduled chain stops producing output. Four jobs were loaded for six months with nothing to show. Separately, the RSS-to-chat notification job (`discord-lite`) fell back to a degraded mode for about two months before I noticed; I attribute that to an API interruption or contention between scheduled jobs, and nothing told me because the fallback path had no alert. The questioning record for the next change to that job made "a fallback must raise an alert" a requirement.
- Apply the dedup rule to the archive as well as the view, or stop appending to the archive from the merge step.

These are proposals from one system, not results.

## Open questions

- Is a standing "read this before planning" instruction ever a reliable retrieval trigger, or does retrieval always need to be a tool call or an injection the harness performs?
- The handoff files worked because a person starts each session by naming them. What would make the same files useful to a scheduled, unattended run?
- A line cap is easy to enforce and easy to audit. What would a relevance-based retention rule for personal learnings need in order to be as checkable?

## Evidence boundary

The design claims are quotable from the public repositories. The usage counts come from a one-time scan of local session transcripts with `grep`; the "file tool" count matches any `Read`, `Write`, or `Edit` call carrying the path, so it is an upper bound on reads. Journal dates and memory-file sizes are from the local checkout, which is ahead of the public repository. The handoff files are in private repositories; the structure, sizes, edit counts, and line deltas come from a scripted pass over the files and their git history, and I have not quoted their contents beyond section names. The cause I give for the notification job's silent degradation is my attribution after the fact, not a root-cause analysis. I have not run a controlled comparison of sessions with and without the condensed memory in context.
