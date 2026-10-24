# From observation to rule: a promotion pipeline with a separate evaluation stage

**Contributor:** [@Hangghost](https://github.com/Hangghost)

**Source type:** Firsthand account of a personal agent knowledge base I built and run, with counts from its git history and a one-time scan of local session transcripts; design details are quotable from the public template repository

**Evidence basis:** Repository history, a one-machine transcript scan, and human compliance review of one axiom. The public template lags the working system; proposed maintenance changes are not results.

**Course connections:** [Lecture 7: Types of agent memory](../lectures/07-agent-memory-architectures.md#part-2-types-of-agent-memory-pdf-pages-14-22); [Lecture 7: When: who initiates a memory operation?](../lectures/07-agent-memory-architectures.md#when-who-initiates-a-memory-operation); [Lecture 7: Skill files](../lectures/07-agent-memory-architectures.md#skill-files-package-instructions-for-selective-loading); [Lecture 7: Pattern 3, reflective consolidation](../lectures/07-agent-memory-architectures.md#pattern-3-reflective-memory-consolidation-pdf-pages-50-56); [Lecture 7: Pattern 4, memory maintenance](../lectures/07-agent-memory-architectures.md#pattern-4-memory-maintenance-pdf-pages-57-66); [Lecture 7: What should a memory evaluation test?](../lectures/07-agent-memory-architectures.md#what-should-a-memory-evaluation-test); [Lecture 7: Choosing what to remember and what to forget](../lectures/07-agent-memory-architectures.md#choosing-what-to-remember-and-what-to-forget); [Learning and reusing procedures](../concepts/learning-and-reusing-procedures.md); [Observations and inferred memories](../concepts/observations-and-inferred-memories.md); [Memory updates and forgetting](../concepts/memory-updates-and-forgetting.md)

## Case and context

### The system

[Exocortex](https://github.com/Hangghost/Exocortex) is a git repository of rules, project notes, and logs for the Claude Code sessions I run. Scheduled jobs turn each day's events into longer-lived rules. This note follows one rule from observation to promotion, then asks whether agents read it. (A two-stage model filter upstream of the observer is out of scope.)

The [personal agent OS field note](personal-agent-os-memory.md) (#67, #68) describes another personal system whose consolidated memory rarely reached the model in the project it was built for: the auto-load it relied on does not exist for that kind of file, and its fallback instruction never fired there. This note covers what that system did not have: a promotion threshold, routing by memory role, promoted principles loaded the way skills are, a separate stage that measures use, and the missing step that would retire unused rules.

Counts were taken on 2026-10-16 on one of my two machines. The public repository lags my working one by several months, so later changes are described rather than linked.

## Approach and evidence

### From observation to rule

#### Observations

A daily observer appends dated entries to `memory/OBSERVATIONS.md` at three levels: high (cross-project lessons and constraints; kept as promotion candidates), medium (project context needed for weeks), and low (routine records, garbage-collected). A promoted entry keeps its evidence, for example, paraphrased: derived from five rounds between 08-15 and 08-30; in the first, 67% of the positive claims checked were overturned; in the last, 22.6% of 63 backlog items had gone stale.

#### Promotion

A weekly reflector, a headless Claude Code job with a fixed prompt, promotes high-priority entries that meet one threshold (translated): *applies across projects, verified more than once, and has a clear situation of use*. Each destination is maintained differently:

| Destination | What it holds | Maintenance |
| --- | --- | --- |
| Identity and user files | The agent's values; the user's profile | Edited in place |
| Environment files plus a one-line index | Facts about machines, accounts, tools | Merged: newer facts replace older ones; the index line is updated |
| Skills | Executable methods | Added or edited |
| Axioms, one file each, plus an index | "When X happens, do or don't do Y" | New file and new index row |
| The observation file | Promoted and expired entries | Deleted |

The job may write only under `memory/` and `rules/`. Writes matching its per-run record are committed automatically to a dated branch; anything else waits for a person, and landing on the main branch needs a human confirmation the next morning.

Unlike #68, where one model call rewrites a whole file under a line cap, each destination here has its own operation and there is no cap.

Of today's 80 axioms, 39 came from the scheduled reflector by commit message or promotion record, and 26 more landed on its run days together with its usual cleanup of the observation file. One is uncertain; 14 were promoted in sessions I ran by hand in April and early May. Since mid-May every new axiom has come through the scheduled job.

In September I disabled Claude Code's auto memory for this repository: a second, machine-local store outside git that this review never saw. Of its 28 entries on one machine, 9 were already in the repository and 12 became rules, two as new situations inside existing axioms.

### Axioms are loaded like skills

The axiom index is one of six files every session is told to read before replying: one row per axiom with an identifier, a title, and a one-line summary. A full file is to be read only when relevant. Most files (52 of 80) borrow the structure of my skill files: principle, triggering situations, rationalizations to reject, reasons, sources. Later evidence is appended as dated sections.

| | Claude Code skill | Exocortex axiom |
| --- | --- | --- |
| Always in context | Name and description, injected by the harness | Index row, read because an instruction asks |
| Always-loaded part written as | A trigger ("use when ...") | A summary; triggers are in the full file |
| Loaded on demand | Skill body, via the Skill tool | Full file, via an ordinary read |
| Content comes from | Usually a person | Observations, mostly via the scheduled job |

The lecture notes that a skill file does not show a procedure was learned from experience. Axioms combine both: content from reflective consolidation (Pattern 3), delivery by selective loading (Pattern 1's skill files). That reading is mine, not the lecture's.

Four examples (sessions in the 30-day window below):

- **Detectors need a known positive case.** Promoted by the reflector on 2026-08-23; later cases were appended as two dated sections rather than new axioms, much like A-Mem's note evolution. Opened in 2 sessions.
- **OpenSpec scenario titles must not change.** Rewritten twice (2026-09-07, 2026-09-27) when the tool's behavior changed across versions; it now opens with how versions differ. The lecture's warning about procedures in changing environments, handled by an update. The most opened axiom, in 8 sessions.
- **Check a relayed planning record before acting on it.** The provenance example above. No working session opened it; only the scheduled memory jobs did.
- **The reflector must re-validate existing rules.** Promoted by the reflector itself in April; see the retirement section.

### Measuring use: a separate evaluation stage

Usage is measured in a separate repository, `exocortex-evaluation`, that is kept out of the reflector's inputs: it sits outside the main repository, is absent from the reflector's configured sources, and may not be cited from files the reflector reads. This is an input-selection policy, not an access restriction; the reflector runs with shell access and could read the repository if told to. The intent is that measurements are not an input to promotion. It scans transcripts weekly for opened axiom files and runs a per-axiom compliance check reviewed by a person.

I claim only what each layer's evidence supports:

| Layer | Question | Evidence |
| --- | --- | --- |
| Exists | Is the rule in the repository? | git history |
| Loaded | Is it in the model's context? | Documentation and instructions; not measured |
| Opened | Did the agent read it with a tool? | Tool calls in transcripts |
| Followed | Did the agent act on it? | Human review of candidate actions |

**Opened.** 570 Claude Code CLI sessions over the 30 days to 2026-10-16; just over half were dispatched by other sessions, so they are not all interactive.

- 522 (91.6%) read the axiom index.
- 35 (about 6%) opened any axiom file; 13 of those were editing axiom files and a few were analyzing the axioms, so decision-time use is lower.
- 26 of 80 axioms were opened at least once; of the 70 present for the whole window, 52 (74%) never were.
- Among 3,698 scheduled headless sessions, only the observer and reflector opened axiom files.

The index works; the on-demand layer is rarely used. Skills under `rules/skills/` showed the same shape in August: of 163 sessions, 143 (88%) read their index and 7 (4%) opened a skill file.

Checking these numbers taught two things about measurement. The evaluation scanner counts only file-tool calls, but most sessions read startup files with a shell loop, so its definition gives an index read rate of 39% instead of 92%. Its per-axiom counts also included the reflector's own reads, which are maintenance, not use.

**Followed.** Only one axiom has been reviewed: give every new git branch an explicit base. In 11 batches from May to September a person judged 190 commands: 172 compliant, 3 violations (all in May), 14 skipped, 1 other (97.7% excluding skips, 90.5% including). Reviews stopped after 2026-09-20 with 23 candidates waiting. The rule had been built into the repository's commands two weeks before the first review, and the scanner records it as opened in 0 of 926 sessions, so the data cannot say whether the axiom or the commands produced compliance. The only rule checked for use is the only one enforced in code.

### What the system cannot do: retire a rule

Since a reset at the end of March, 80 axioms have been added and none removed or renamed. The read counts can name unopened rules, but nothing acts on them.

The re-validation axiom shows why. It says: after each promotion, check every axiom's source observations in the observation file or its archive, mark or retire rules whose support is gone, and report the result. None of this is in the reflector's prompt or written procedure, and the cleanup step removes promoted observations from the working file, so the check would have to search the archive. The axiom was opened in 2 working sessions, never by the reflector.

Meanwhile the index, about 21 KB, grows with every promotion and is read by nearly every session; the 80 full files total about 259 KB and are mostly unread.

## Lessons and trade-offs

### What I would change

These are plans. When this was written, the two index changes were proposed as one change and not applied, so nothing below is a result.

- **Keep axioms out of the skill listing.** The cost is the index, which nearly every session reads, and Claude Code's skill listing has its own budget that drops the least-used descriptions first ([skills documentation](https://code.claude.com/docs/en/skills)). Axioms would lose theirs first; the cost would move, not shrink.
- **Generate the index from metadata.** Each axiom gets frontmatter with a fixed set of allowed fields (title, summary, and optionally where it is enforced and which paths it concerns). The index is generated from it, a test fails if the committed index differs, and the reflector writes frontmatter instead of editing the index. Rejecting unknown fields keeps evaluation results out of the metadata, but not out of the summary or the body, so keeping axiom content free of evaluation data remains a written convention.
- **Split the index into two tiers.** Axioms enforced in code collapse to identifier, title, and enforcement location; each location must exist and mention the axiom, which shows a link, not that enforcement works. I decide case by case which ones collapse.
- **Close the loop between measurement and rules.** Count shell reads and path-triggered loads before changing triggers, resume compliance reviews for rules not enforced in code, and use read counts plus the re-validation check to propose retirements for a person to decide. The retirement step is a to-do, not yet designed.
- **Trigger about ten file-specific axioms by path.** Claude Code loads a rule with `paths` frontmatter only when a matching file is read or edited ([memory documentation](https://code.claude.com/docs/en/memory)), which moves the read from the model's judgment to a harness event, the same direction as #68's first proposal.

## Course connections

### Reading this against Lecture 7

- **Who initiates.** Writing is a scheduled background worker, close to sleep-time preparation. Reading the index follows a standing instruction and almost always happens; reading a full file is left to the model's judgment and rarely does.
- **Consolidation and maintenance.** Promotion turns observations into procedural rules with provenance, as the observations-and-inferred-memories concept recommends, and each destination uses one of Mem0's operations. Cleanup then removes that provenance from the working file.
- **Evaluation.** Following the lecture's separation of retrieval from use: index retrieval is measured well, full-file retrieval was measured with a definition that hid most reads, and use is measured for one rule.
- **Retention.** Nothing is forgotten. The OpenSpec axiom was updated because the tool visibly changed; the 52 unopened axioms are never checked, while promoted rules keep steering behavior after their conditions change.

These applications of lecture ideas are my reading, not claims the lecture makes.

## Limits and open questions

### Open questions

- When an agent reads only the index row, does it follow the principle without opening the file? A low open rate fits both "the summary was enough" and "the rule went unrecognized"; telling them apart needs compliance reviews for rules not enforced in code.
- Does an axiom's open rate fall with age? Earlier snapshots suggest new axioms are opened more, but the scan's coverage widened over the same months.
- What retirement rule would be as easy to check as #68's line cap, but based on use rather than volume?

### Evidence boundary

Design details are quotable from the public template repository, which lags the working one; later changes such as disabling auto memory are described. The evaluation repository is private; its results are given as counts with definitions. Session counts come from a one-time scan of local transcripts on one machine (kept 30 days; window set by record timestamps). A file counts as opened if a file tool was called on its path or a shell command printed it; the counting was checked independently by a second analysis session. Compliance figures come from human review of one axiom. No observation, rule, or memory contents are quoted; examples are paraphrased.
