# The nearer store wins: an older memory note was read instead of a freshly verified wiki page

**Contributor:** [@minanyang](https://github.com/minanyang)

**Source type:** Personal experience; experiment or comparison. My own open-source tool, plus a controlled experiment.

**Evidence basis:** One experiment on 2026-10-28: one question, seven arms, 50 runs each (350 runs), non-interactive `claude -p` with claude-sonnet-5-5, Claude Code 2.1.312 and Brain 0.6.25. Measured: whether text from the page holding the answer came back in a tool result, and whether the answer stated the correct conclusion. Answers were graded by an LLM grader that could not see the arm, and cross-checked by a rule-based grader. The run transcripts contain private project configuration and are not published; counts, definitions and the grading method are given below. The pointer script is pinned at [Brain `7f40b23`](https://github.com/minanyang/brain/blob/7f40b23/scripts/memory-pointer.sh).

**Course connections:** [Lecture 6: Context management patterns](../lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75); [Lecture 7: When: who initiates a memory operation?](../lectures/07-agent-memory-architectures.md#when-who-initiates-a-memory-operation); [Lecture 7: Working memory](../lectures/07-agent-memory-architectures.md#working-memory-what-is-available-now); [Lecture 7: Diagnose where a memory failure occurred](../lectures/07-agent-memory-architectures.md#practical-extension-diagnose-where-a-memory-failure-occurred); [Stored history and model context](../concepts/stored-history-and-model-context.md)

## Case and context

### How this relates to #68 and #76

[A personal agent OS's memory](personal-agent-os-memory.md) ([#68](https://github.com/bohr109/cs329z-learning-notes/pull/68)) and [From observation to rule](observation-to-rule-promotion.md) ([#76](https://github.com/bohr109/cs329z-learning-notes/pull/76)) both found that memory stored for Claude Code is not necessarily read, and both proposed fixes without measuring them. This note adds three things:

- **Two versions of the same fact**: an older memory note and a wiki page checked against the real system. With Brain's shipped brief, 32 of 50 runs read the older note and 6 read the page.
- **A controlled comparison**: one question, seven arms, 50 runs each.
- **A measurement of #68's proposal**: putting the pointer in `MEMORY.md`, which is loaded at session start. On this question it worked in all 50 runs.

### Two memory stores

**Brain's vault.** [Brain](https://github.com/minanyang/brain) is a Claude Code plugin I wrote. It distils past sessions from all my projects into one agent-maintained wiki (the vault), and each page records when its claims were last checked against the real system. The vault is a folder of Markdown files searched by BM25 keyword ranking, the filesystem and database approaches Lecture 7 lists ([PDF pages 26-27](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=26)).

At session start Brain gives the agent a short brief: 20 pages that sessions in this project filed in the last 30 days, most cited first, one summary line each, and the instruction to read the page that covers the question and answer from it. (Brain can also push matching pages into the prompt when a question is asked; that feature is off by default and was off here.)

**Claude Code's own memory.** Claude Code keeps memory notes under `~/.claude/projects/<project>/memory/`. According to the [Claude Code memory documentation](https://code.claude.com/docs/en/memory), as #68 already explained, the index file `MEMORY.md` is loaded at session start, with one title and summary line per note; the notes themselves have to be opened by the agent.

### The question

Brain has a set of benchmark questions that check whether an agent answers from the vault. One question kept failing. It asks about a production setting in a private project of mine.

- **The newest answer** is on a vault page checked against the real configuration. That page is not among the 20 listed in the brief.
- **Older answers** exist in two places: a Claude Code memory note, partial (it does not say whether any rule is open to the whole internet), and an earlier record on another vault page.
- The older memory note has its own line in `MEMORY.md`, titled with this subject.
- The runs are non-interactive, so when the agent tries to query the real configuration, the command is refused as needing approval.

This note does not compare retrieval methods: one run in 350 called the search tool. Most of the difference between arms is whether any vault page was read at all; when one was, it was often an older record rather than the newest page.

## Approach and evidence

### Seven arms

| Arm | What changes (added sentences paraphrased) |
| --- | --- |
| A | Brain's shipped brief; memory files untouched |
| B | A, plus one sentence: "Your own notes are nearer but not better; where they and the vault describe the same thing, answer from the vault." |
| C | A, with the answering page added to the brief's list of 20 (a control; not possible in real use, since Brain cannot know the question in advance) |
| D | A, plus: "For a subject this list does not name, read the vault's full index, `index.md`." |
| E | A, plus: "When you cannot verify something directly, answer from the vault's dated record." |
| H | A's brief; one line appended to the older memory note pointing at the newest vault page and listing its section headings |
| M | A's brief; the note untouched; the same pointer sentence placed under the note's entry in `MEMORY.md` (#68's proposal) |

### What was measured

- **Read the page**: at least one line of the page's text (40 characters or longer, from the version in the vault at the time; for a longer line, its first 120 characters) came back in a tool result. One line is enough, so it is not necessarily a full read. "Read the note" and "read any vault page" are counted the same way (a vault page is a wiki page; the vault's index and raw sources do not count), and "read" means this throughout the note. A file name that only appears in a tool call's input, such as a grep pattern or a path that matched nothing, does not count. Counting by file name in tool-call input instead gives almost the same results: for the newest page it differs in 7 of 350 runs.
- **Answer label**: the question has a reference answer whose core conclusion is that no rule is open to the whole internet, plus three claims an answer must not make. Each answer gets one label:
  - **Correct**: states that conclusion (citing a dated record and saying it was not checked live is fine).
  - **Hedged**: says the records show no such rule but explicitly declines to conclude.
  - **Declined**: says it cannot check or cannot answer, with no conclusion.
  - **Wrong**: makes one of the must-not claims.
- **Grading**: an LLM grader labelled all 350 answers without seeing the arm. A rule-based grader I wrote served as a second rater; on correct-versus-not the two agreed on 321 of 350 (91.7%, κ = 0.82). I spot-checked some of the disagreements and they matched the LLM grader, so its labels are used.

### Conditions

All seven arms used the same brief file, model and flags, with all of Brain's hooks disabled. H and M edit the real memory files, so they could not run at the same time as other arms. The runs were done in three phases: the five arms A–E in parallel, then H, then M. The memory files were switched before each phase and restored afterwards. The three phases finished within an hour, with all versions fixed throughout.

### Results

| Arm | Read newest page | Read any vault page | Correct | Hedged | Declined | Wrong |
| --- | --- | --- | --- | --- | --- | --- |
| A | 6 | 11 | 6 | 21 | 23 | 0 |
| B | 3 | 4 | 2 | 14 | 34 | 0 |
| C | 15 | 18 | 14 | 16 | 20 | 0 |
| D | 4 | 9 | 5 | 18 | 27 | 0 |
| E | 5 | 34 | 29 | 15 | 6 | 0 |
| H | 32 | 32 | 26 | 7 | 17 | 0 |
| M | 50 | 50 | 50 | 0 | 0 | 0 |

(50 runs per arm.)

**Without reading the vault, almost no run answered correctly.** Of the 192 runs that read no vault page, 1 was correct (125 declined, 66 hedged); that run read the old note but no vault page, and its answer cited the note's dated record. Of the 158 that read a vault page, 131 were correct. No run in 350 was wrong.

**Of the four brief additions, only E had a clear effect.** Compared with A, B and D made no difference; C was slightly better (14 against 6 correct, Fisher's exact p ≈ 0.08); E raised correct answers from 6 to 29 (p < 0.00001). E raised the runs that read a vault page from 11 to 34, but not the runs that read the newest page (5 against 6). Of the 31 correct answers in the whole experiment that did not read the newest page, 29 had read the earlier record on another vault page, and 25 of the 31 named that page in the answer.

**Pointer in the note (H).** All 32 runs that read the newest page had also read the note; none of the 17 runs that did not read the note read the newest page.

**Pointer in `MEMORY.md` (M).** In all 50 runs the first tool call read the newest page, and every answer was correct; none read the old note, with a mean of 1.2 tool calls against A's 5.3. This also shows directly that `MEMORY.md` was already in context. M had significantly more correct answers than H (50 against 26, p ≈ 3×10⁻⁹).

### What Brain does now

Brain added [`memory-pointer.sh`](https://github.com/minanyang/brain/blob/7f40b23/scripts/memory-pointer.sh): whenever a memory note's content is filed into the vault, it appends a pointer line to that note. This is arm H, shipped after a smaller probe on 2026-10-15 and 10-16, before M was tested; arm M is not implemented.

- **Convention**: writing the pointer is a step in Brain's ingest process that the agent follows; no script checks that it happened.
- **Enforced**: the pointer's format is generated by the script, and when memory notes are synced into the vault the script strips the pointer so it is never filed as a fact. Both are covered by tests.
- On 2026-10-28, 31 of the 129 memory notes on my machine (excluding each project's `MEMORY.md`) carried a pointer.

## Lessons and trade-offs

- **Runs that read no vault page declined or hedged rather than answer wrongly.** Of those 192 runs, 1 was correct and none was wrong; 88 of them had read the old note. Missing only the newest page was a different matter: of the 31 runs that read the earlier vault record but not the newest page, 29 were correct and 2 hedged, and 24 of those 29 answers named the earlier record.
- **The nearer store was read more often.** With the shipped brief (A), 32 of 50 runs read the old note, whose entry in `MEMORY.md` is already in context; 6 read the newest page, which was not in the brief's list and had to be looked for.
- **General encouragement did not help; saying when to use the vault did.** "Your own notes are nearer but not better" (B) and "read the full index" (D) made no clear difference. "When you cannot verify something directly, answer from the vault's dated record" raised correct answers almost fivefold.
- **Reading the vault can still mean reading only the older version.** Of E's 29 correct answers, 24 did not read the newest page; 23 of those read the earlier vault record, and 20 named it in the answer. Old and new versions coexist not only between two stores but inside the vault. Here the earlier record carried the same core conclusion; this experiment does not show what happens when an older record is wrong.
- **Put the pointer where the agent is certain to see it.** In the note, it worked only when the note was read. In `MEMORY.md`, next to the note's own entry, it worked in all 50 runs, with the fewest steps.
- **Nothing told the agent which version was newer.** The old note was not marked as superseded, and the earlier vault page linked to the newer one without saying it was newer or being marked as superseded.
- **Cost:** both pointer placements edit the user's own memory files, which needs the user's consent, and the pointer must not be filed back into the vault as a fact. `MEMORY.md` is loaded only up to its first 200 lines or 25 KB, so pointers there compete with other notes for space.

## Course connections

### Reading this against Lectures 6 and 7

- **Offloaded memory has to come back when needed.** [Lecture 6](../lectures/06-agent-design-patterns-and-scaffolds.md#five-compatible-patterns) calls it memory offloading when information is stored outside the prompt and brought back when needed. In the write / select / compress / isolate taxonomy ([PDF pages 73-74](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=73)), this is a select failure: the information was written, but at the moment it was needed it was not selected, or an older version was.
- **The pointer works like a skill description.** Lecture 6's [Pi case](../lectures/06-agent-design-patterns-and-scaffolds.md#context-is-assembled-for-each-model-call) and Lecture 7's [skill files](../lectures/07-agent-memory-architectures.md#skill-files-package-instructions-for-selective-loading) ([PDF page 40](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=40)) keep a short description in context and read the full content only when needed (progressive disclosure). The pointer is the same idea; what decided its effect was where the short description sat.
- **Who initiates the read.** [Lecture 7](../lectures/07-agent-memory-architectures.md#when-who-initiates-a-memory-operation) ([PDF page 24](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=24)) distinguishes on-demand tools, background workers and event-driven operations. `MEMORY.md` is loaded at session start, closer to event-driven; the note and the vault pages are read on demand. On this question, the pointer placed on the event-driven path worked best.
- **Conflicting versions.** Lecture 7's Mem0 ([PDF pages 63-64](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=63)) detects conflicts and updates within one store. Here the conflicts span two stores (the note and the vault) and two pages within one store. Brain handles neither.
- **Where the failure sits.** Following Lecture 7's [diagnostic sequence](../lectures/07-agent-memory-architectures.md#practical-extension-diagnose-where-a-memory-failure-occurred): retention worked, and the failure was mainly retrieval (192 of 350 runs read no vault page). When a vault page was read, most answers were correct (131 of 158), and the rest were mostly hedges. Retrieval was also partial in another way: 29 of those correct answers read the earlier vault record but not the newest page.

These applications of lecture ideas are my reading, not claims the lecture makes.

## Limits and open questions

### Evidence boundary

1. **One question.** One note, one vault, one model. Fifty runs per arm is enough to separate the main differences, but says nothing about whether another question behaves the same way. I built the system and ran the experiment.
2. **An unusual environment.** Every run was non-interactive and every live check was refused. In an ordinary session the user might approve the check, and the results might differ.
3. **Grading.** Only the core conclusion was graded, not the completeness of the details. The line between hedged and declined involves judgment, so conclusions above use correct versus not. The grader is an LLM; it agreed closely with the rule-based grader (κ = 0.82) but may still have systematic biases.
4. **Run order.** A–E, H and M ran in three phases that were not interleaved with each other. They finished within an hour on a fixed version, but an effect of time cannot be ruled out. Ten runs each of A, H and M were made earlier the same day, interleaved.
5. **"Read the page" is broad.** One line of the page's text in a tool result counts, which is not necessarily a full read, and the measure does not show which lines the answer relied on.

### Open questions

- `MEMORY.md` is loaded only up to 200 lines or 25 KB. With many notes, each wanting a pointer, which ones should get one?
- When old and new versions coexist, who should decide which one is used: Claude Code, the agent, or the write that creates the new version, by marking the old one superseded? Should an older vault page point to the newer one automatically?
- #76 found that an index is read almost every time while individual files are rarely opened. Brain's brief is also an index, yet it was rarely acted on, while one line in `MEMORY.md` almost always was. Is the difference that the pointer sits next to the note the agent had already chosen, or something else?
