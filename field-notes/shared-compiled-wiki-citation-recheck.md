# One compiled wiki shared by several agents: what happens to a page when its sources change

**Contributor:** [@7xuanlu](https://github.com/7xuanlu)

**Type:** Firsthand account of an open-source local wiki I build and use daily with several coding agents. Design details are quoted from the public repository at commit [`a3e101f`][commit]. I have not measured how accurate the citation check is, so this note gives no accuracy numbers.

**Course connections:** [Lecture 7: Types of agent memory](../lectures/07-agent-memory-architectures.md#part-2-types-of-agent-memory-pdf-pages-14-22); [Lecture 7: When: who initiates a memory operation?](../lectures/07-agent-memory-architectures.md#when-who-initiates-a-memory-operation); [Lecture 7: Pattern 3, reflective consolidation](../lectures/07-agent-memory-architectures.md#pattern-3-reflective-memory-consolidation-pdf-pages-50-56); [Lecture 7: Pattern 4, memory maintenance](../lectures/07-agent-memory-architectures.md#pattern-4-memory-maintenance-pdf-pages-57-66); [Lecture 7: Diagnose where a memory failure occurred](../lectures/07-agent-memory-architectures.md#practical-extension-diagnose-where-a-memory-failure-occurred); [Lecture 7: Privacy and user control](../lectures/07-agent-memory-architectures.md#privacy-and-user-control-knowing-is-different-from-disclosing); [Memory updates and forgetting](../concepts/memory-updates-and-forgetting.md); [Observations and inferred memories](../concepts/observations-and-inferred-memories.md); [Retrieval evaluation and answer grounding](../concepts/retrieval-evaluation-and-grounding.md); [Shared state and task ownership](../concepts/shared-state-and-task-ownership.md)

## The system

[Wenlan](https://github.com/wenlan-app/wenlan) is an open-source wiki that runs on my machine. It compiles documents, notes, and AI conversations into pages. Each sentence on a compiled page carries a numbered marker that links to the source it came from. I can open, read, and edit every page.

I use it every day from Claude Code, Codex, and Cursor. All three reach the same pages through an MCP server. The project is early-stage, and this note describes my own workflow, not a population of users.

The [personal agent OS note](personal-agent-os-memory.md) and the [observation-to-rule note](observation-to-rule-promotion.md) describe how memories are consolidated and promoted. This note starts after that point. A page already exists, and one of the sources it was compiled from changes.

## One store, several agents

The MCP server does not hold memory itself. It is a thin client that forwards each tool call to one local daemon on a fixed loopback port ([`client.rs` lines 6 and 18][mcp-client]). The daemon opens one SQLite file ([`main.rs` line 458][server-main]). Every agent that starts the MCP server therefore reads and writes the same database. I found no per-agent store.

Agents are separated by a *space* label sent with each request, not by separate storage. Some tools read pages, such as `read_page`, `list_pages`, and `get_page_sources`. Others write memories, such as `capture`, or write pages, such as `write_page`. Accepting or dismissing a suggested revision is a write that is only available over the local transport, not remote HTTP ([tests in `tools.rs`][mcp-http-tests]).

If Codex captures a correction, Claude Code sees it in the page only after the recompile described below has run. I have not measured how long that gap usually is.

## When a source changes

Staleness is marked eagerly, inside the same database write that changes the source. When a source memory is updated or replaced, every page that depends on it is marked `stale_reason = 'source_updated'`, its source revision counter is bumped, and its stored citations are cleared ([`db.rs` lines 32370-32378][mark-stale]). When a source is deleted, the page's source list is rewritten and it is marked `source_removed` ([`db.rs` line 32099][source-removed]). A timestamp comparison between each source's last modification and the page's last compile catches changes that skipped that path.

Recompiling is separate from marking. A background worker picks up stale pages one at a time, and I can also trigger a recompile by hand. Both paths call the same refresh function. If no language model is configured, the sweep skips stale pages and they stay stale ([`refinery/mod.rs` lines 1436-1466][redistill]).

In the lecture's terms ([PDF page 24](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=24)), detecting the change is event-driven, and the recompile is a background worker with an on-demand fallback.

## Checking citations on the recompiled page

"Re-checking citations" is a loose description of what happens. The code is more specific, and the difference matters.

**Old citations are not re-verified. They are dropped.** The stale-marking write sets the page's citations to null. The old prose stays, but it no longer claims support from a source that changed.

**New citations are checked when the page is recompiled.** The model writes the new version with numbered markers. Each marked sentence is then scored against the union of the sources it cites ([`citations.rs` lines 192-318][citations]). If the sentence scores below 0.5, its paragraph is tried instead. Each citation is stored as `verified` or `unverified`.

**The check is lexical.** Support is the larger of two overlap ratios: the share of the sentence's content words found in the source, and the share of the source's content words found in the sentence ([`citations.rs` lines 126-145][bidirectional]). No model judges entailment at this step. The code comment records why both directions are used. In one manual test run on 2026-07-03, clearly supported claims scored between 0.11 and 0.44, and in the next run they scored between 0.65 and 0.71. The only difference was how verbose the output was.

**A recompile that fails the check is discarded.** If no citation is verified, or more are unverified than verified, the new version is thrown away and the page is left unchanged ([`distill.rs` line 1450][discard-gate]). The page then records a blocked-refresh reason, and the sweep skips it until the next real source change.

## Pages I edited by hand

A page counts as mine if I wrote it or edited it, either in the app or as the Markdown file on disk ([`page_update.rs` lines 114-115][human-owned]). When a recompile targets one of those pages, it does not overwrite the prose. It stages a revision card instead, and the change log says so in those words ([`page_update.rs` line 331][staged-card]). I accept or dismiss the card. Accepting is refused if the page or its sources moved on after the card was staged.

There is one exception. If I explicitly force a rebuild, the compiler may replace my edit.

Tests cover the user-edited path ([`re_distill_stale_pages_user_edited_stages_revision_card_not_source_conflict`][test-card]) and the discard path ([`refresh_page_discards_unfaithful_synthesis_leaving_page_unchanged`][test-discard]).

## Reading this against Lecture 7

**Memory roles.** Conversations and documents are episodic evidence. A compiled page is a derived, semantic claim built from them. When an agent calls the wiki over MCP, the returned text joins its working memory for that call. Keeping a marker on each sentence keeps the derived claim checkable, as [observations and inferred memories](../concepts/observations-and-inferred-memories.md) recommends.

**Maintenance, then a support check.** A-Mem revises related notes when new information arrives, and Mem0 chooses ADD, UPDATE, DELETE, or NOOP after comparing a candidate with similar memories ([PDF pages 61-64](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=61)). As presented in the lecture, both decide how memory should change. Neither checks afterward whether the rewritten text is still supported by its evidence. The step described here applies the answer-and-citation review from [retrieval evaluation and answer grounding](../concepts/retrieval-evaluation-and-grounding.md) at compile time instead of answer time.

**The same tradeoff appears in a different place.** The lecture's recap says that abstraction can introduce unsupported conclusions ([PDF page 66](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=66)). Discarding a failing recompile avoids writing a new unsupported page. It also means the old prose, whose source has changed, stays on the page. The page is flagged stale and loses its markers, and `list_pages` returns the stale reason to agents. I have not checked whether `read_page` shows it.

**Against #76.** The [observation-to-rule note](observation-to-rule-promotion.md#what-the-system-cannot-do-retire-a-rule) states source re-validation as an axiom and lists retirement as not yet designed. On the wiki side, the trigger from a source change to the dependent page is implemented in code, not left to an instruction. Retirement is still missing here too. A page whose support fails is kept, not retired.

**User control.** Lecture 7 Part 5 motivates letting users inspect and correct memories. Here a hand edit outranks the compiler. The compiler can propose a change, but it cannot overwrite mine.

**What a passing check does not establish.** It shows lexical overlap between a sentence and its cited source. It does not show that the sentence follows from the source. In my reading, a negated sentence can share most of its words with the source it contradicts, though I have not tested that case. A passing check also does not show that an agent retrieved the page, used it correctly, or completed its task. Those are later stages in the lecture's [diagnostic sequence](../lectures/07-agent-memory-architectures.md#practical-extension-diagnose-where-a-memory-failure-occurred).

## What I would change

- **Measure the check before trusting it more.** Build a small labeled set of supported, unsupported, and negated sentences from my own pages, and record verified and unverified counts per recompile. Today they only appear in logs.
- **Make stale text visible where agents read it.** An agent that reads a stale page should see that its source changed, not only a page without markers.
- **Decide what a repeatedly failing page should become.** Keeping old prose indefinitely is a retirement question, the same one #76 leaves open.

## Open questions

- If two agents read the same page and one of them causes a recompile, which version did the other agent act on? [Shared state and task ownership](../concepts/shared-state-and-task-ownership.md) raises the same question for task ledgers.
- Is a lexical floor the right first gate, with a model-based entailment check only for borderline sentences? The repository has a separate claim-entailment judge, but I have not traced whether it gates page writes.

## Evidence boundary

- Design details are read from the code at commit [`a3e101f`][commit]. Line links point to that commit.
- The 0.11-0.44 and 0.65-0.71 scores come from a code comment recording one manual run. They are not a measured distribution.
- Usage claims describe my own daily workflow across Claude Code, Codex, and Cursor. The project is early-stage, and this note makes no claim about other users.
- I have not measured check precision or recall, recompile cost, recompile delay, or how often a hand-edited page receives a revision card.

[commit]: https://github.com/wenlan-app/wenlan/tree/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8
[mcp-client]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-mcp/src/client.rs#L6-L24
[server-main]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-server/src/main.rs#L458
[mcp-http-tests]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-mcp/src/tools.rs#L5666-L5777
[mark-stale]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/db.rs#L32370-L32378
[source-removed]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/db.rs#L32099
[redistill]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/refinery/mod.rs#L1436-L1466
[citations]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/citations.rs#L192-L318
[bidirectional]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/citations.rs#L126-L145
[discard-gate]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/synthesis/distill.rs#L1450-L1460
[human-owned]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/post_write/page_update.rs#L114-L115
[staged-card]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/post_write/page_update.rs#L331
[test-card]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/refinery/mod.rs#L4791
[test-discard]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/synthesis/distill.rs#L2995
