# One compiled wiki shared by several agents: what happens to a page when its sources change

**Contributor:** [@7xuanlu](https://github.com/7xuanlu)

**Source type:** Personal experience and open-source implementation study.

**Evidence basis:** I build and use this wiki with several coding agents. The mechanism below is traced through public code at commit [`a3e101f`][commit], not a new runtime experiment. I have not measured the citation check's accuracy, refresh latency, or effects on agent task success.

**Course connections:** [Lecture 7: Agent Memory Architectures](../lectures/07-agent-memory-architectures.md); [Retrieval evaluation and answer grounding](../concepts/retrieval-evaluation-and-grounding.md); [Shared state and task ownership](../concepts/shared-state-and-task-ownership.md)

## Case and context

### The system

[Wenlan](https://github.com/wenlan-app/wenlan) is an open-source wiki that runs on my machine. It compiles documents, notes, and AI conversations into pages. Numbered citation markers connect claims to source material; not every sentence has a marker. I can open, read, and edit the pages.

I use it every day from Claude Code, Codex, and Cursor. All three reach the same pages through an MCP server. The project is early-stage, and this note describes my own workflow, not a population of users.

The [personal agent OS note](personal-agent-os-memory.md) and the [observation-to-rule note](observation-to-rule-promotion.md) describe how memories are consolidated and promoted. This note starts after that point. A page already exists, and one of the sources it was compiled from changes.

## Approach and evidence

### One store, several agents

The MCP server is a thin client. Its default endpoint is `http://127.0.0.1:7878`, and a CLI URL can override it ([`client.rs` lines 6-24][mcp-client]). Agents pointed at the same daemon share its SQLite database ([`main.rs` line 458][server-main]). This is how the clients in my workflow share pages; launching an MCP client alone does not guarantee shared storage.

Agents are separated by a *space* label sent with each request, not by separate storage. Some tools read pages, such as `read_page`, `list_pages`, and `get_page_sources`. Others write memories, such as `capture`, or write pages, such as `write_page`. Accepting or dismissing a suggested revision is a write that is only available over the local transport, not remote HTTP ([tests in `tools.rs`][mcp-http-tests]).

If a correction changes a source on which a page depends, newly compiled prose is available only after a refresh lands. An agent that already read the old page does not automatically receive the new version. I have not measured that delay.

### When a source changes

In the update and replacement paths traced here, dependent pages are marked `stale_reason = 'source_updated'` in the source write, their source revision counters are bumped, and their stored citation records are cleared ([`db.rs` lines 32370-32379][mark-stale]). The old prose and any inline `[N]` markers remain. A timestamp comparison between each source's last modification and the page's last compile is a fallback ([`enqueue_changed_pages`][enqueue-changes]).

Recompiling is separate from marking. Background processing and a manual recompile use the same refresh function. The sweep selects `source_updated` pages; without an available language model, it skips them ([`refinery/mod.rs` lines 1436-1466][redistill]). Deletion marks a different state, `source_removed` ([`db.rs` line 32099][source-removed]); I am not treating it as the same sweep path.

In the lecture's terms ([PDF page 24](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=24)), detecting the change is event-driven, and the recompile is a background worker with an on-demand fallback.

### An illustrative trace

This is a fictional deployment-policy example, not a recorded run. Assume an ordinary compiled page, no concurrent writes, and that the updated source has already been stored in Wenlan. The diagram shows the code paths; I have not measured which citation-check outcome this wording would produce.

```text
Source v1: Every deployment needs approval.
    |
    v
Page P: "Deployment needs approval. [1]"

Source updated: staging may deploy automatically;
                production still needs approval.
    |
    v
P keeps its old prose; marked source_updated;
stored citation records cleared.
    |
    +-- read_page now --> old prose + stale metadata
    |
    +-- refresh --> candidate based on current sources
                       |
                       +-- passes --> eligible to replace P
                       |
                       +-- discarded --> old P remains;
                                         blocked reason recorded
```

A read can return the old policy before the refresh lands or after a candidate is discarded. Whether an agent notices the metadata and checks the current source is unmeasured. Fetching the page does not itself establish that the agent used it correctly.

### Checking citations on the recompiled page

"Re-checking citations" is a loose description of what happens. The code is more specific, and the difference matters.

**Old citation records are invalidated.** The stale-marking write sets `citations` to null. This does not strip markers from the saved prose or establish whether the old claims remain true.

**New citations are checked when the page is recompiled.** The model writes the new version with numbered markers. Each marked sentence is then scored against the union of the sources it cites ([`citations.rs` lines 192-318][citations]). If the sentence scores below 0.5, its paragraph is tried instead. Each citation is stored as `verified` or `unverified`.

**The check is lexical.** Support is the larger of two overlap ratios: the share of the sentence's content words found in the source, and the share of the source's content words found in the sentence ([`citations.rs` lines 126-145][bidirectional]). No model judges entailment at this step. The code comment records why both directions are used. In one manual test run on 2026-07-03, clearly supported claims scored between 0.11 and 0.44, and in the next run they scored between 0.65 and 0.71. The only difference was how verbose the output was.

**A recompile that fails the check is discarded.** If no citation is verified, or more are unverified than verified, the new version is thrown away and the page is left unchanged ([`distill.rs` line 1450][discard-gate]). The page then records a blocked-refresh reason. The automatic sweep skips it; a real source change or an explicit re-distill can clear the block ([`refinery/mod.rs` lines 1468-1484][blocked-retry]).

The gate permits some unverified citations: a tie passes if at least one is verified. Sentences with no markers are outside these citation counts. Passing therefore does not establish support for every claim.

### Pages I edited by hand

A page is human-owned when `user_edited` is set or its creation kind is `authored` ([`page_update.rs` lines 114-115][human-owned]). An automatic recompile of one of those pages stages a revision card instead of overwriting the prose ([`page_update.rs` line 331][staged-card]). I can accept or dismiss the card.

This is a rule for automatic recompilation, not a ban on all agent writes. An agent write with a matching `expected_version` may update a human-owned page directly. An explicitly forced rebuild may replace a user-edited compiled page, but an authored page still receives a card. A review lock gates every machine writer ([ownership gate][ownership-gate]).

Tests cover the user-edited path ([`re_distill_stale_pages_user_edited_stages_revision_card_not_source_conflict`][test-card]) and the discard path ([`refresh_page_discards_unfaithful_synthesis_leaving_page_unchanged`][test-discard]).

## Lessons and trade-offs

The refresh gate limits which replacements land, but it leaves a second problem: the old prose remains after its evidence changes. Clearing citation records and marking the page stale are useful signals, not retirement. `read_page` serializes page fields including `stale_reason`, `pending_rebuild`, and `refresh_blocked_reason` ([handler][read-page], [response type][page-response], [page fields][page-state]). I have not measured whether agents notice or act on them.

**What a passing check does not establish.** It shows lexical overlap at sentence or paragraph scope, not entailment. A negated claim can share most of its words with a source it contradicts; I have not tested that case here. A passing check also does not show that an agent retrieved the page, used it correctly, or completed its task.

Sharing one store also does not synchronize agents' working contexts. Two agents can act on different page versions even though their next reads use the same database.

## Course connections

### Reading this against Lecture 7

**Memory roles.** Conversation traces preserve episodes. A compiled page can serve as derived semantic knowledge; a source document may already contain semantic knowledge. When retrieved into a model call, either can also become working memory. These are roles, not separate storage requirements ([Lecture 7, memory types](../lectures/07-agent-memory-architectures.md#part-2-types-of-agent-memory-pdf-pages-14-22)). Source links help readers inspect the basis for a derived claim, as [observations and inferred memories](../concepts/observations-and-inferred-memories.md) recommends.

**Maintenance, then a support check.** The A-Mem and Mem0 diagrams on [PDF pages 61-64](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=61) describe evolving notes and deciding ADD, UPDATE, DELETE, or NOOP. Those diagrams do not show a separate post-update source-support check. This case examines a lexical check at compile time; it is not a claim that either system lacks other validation.

**Separate the evaluation stages.** The lecture warns that abstraction can introduce unsupported conclusions ([PDF page 66](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=66)). Here the citation gate targets one part of that risk. [Retrieval evaluation and answer grounding](../concepts/retrieval-evaluation-and-grounding.md) and the lecture's [diagnostic sequence](../lectures/07-agent-memory-architectures.md#practical-extension-diagnose-where-a-memory-failure-occurred) explain why source checks, retrieval, correct use, and task success need separate evidence.

**Against #76.** The [observation-to-rule note](observation-to-rule-promotion.md#what-the-system-cannot-do-retire-a-rule) states source re-validation as an axiom and lists retirement as not yet designed. On the wiki side, the trigger from a source change to the dependent page is implemented in code, not left to an instruction. Retirement is still missing here too. If a replacement fails the citation gate, the old page remains available with stale and blocked-refresh metadata. That failure does not establish whether the old prose is still supported.

The [nearer-store field note][nearer-store] measures confirmed page reads when two stores contain different versions of a fact. This case traces what one shared store makes available after a source update; agents' read choices and later use remain unmeasured here.

**User control.** [Lecture 7 Part 5](../lectures/07-agent-memory-architectures.md#privacy-and-user-control-knowing-is-different-from-disclosing) motivates inspection and correction. Revision cards give me control over automatic recompilation of a hand-edited page, within the ownership rules above.

## Limits and open questions

### What I would change

- **Measure the check before trusting it more.** Build a small labeled set of supported, unsupported, and negated sentences from my own pages, and collect verified and unverified counts across successful and discarded recompiles.
- **Test whether agents respect stale-state fields.** `read_page` exposes them. I would check whether an agent notices them, asks for current evidence, or reuses the old prose anyway.
- **Decide what a repeatedly failing page should become.** Keeping old prose indefinitely is a retirement question, the same one #76 leaves open.

### Open questions

- If two agents read the same page and one of them causes a recompile, which version did the other agent act on? [Shared state and task ownership](../concepts/shared-state-and-task-ownership.md) raises the same question for task ledgers.
- Would a model-based entailment check help on borderline sentences, and what extra cost and failure modes would it introduce?

### Evidence boundary

- Design details are read from the code at commit [`a3e101f`][commit]. Line links point to that commit.
- The 0.11-0.44 and 0.65-0.71 scores come from a code comment recording one manual run. They are not a measured distribution.
- Usage claims describe my own daily workflow across Claude Code, Codex, and Cursor. The project is early-stage, and this note makes no claim about other users.
- I have not measured check precision or recall, recompile cost, recompile delay, or how often a hand-edited page receives a revision card.

[commit]: https://github.com/wenlan-app/wenlan/tree/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8
[mcp-client]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-mcp/src/client.rs#L6-L24
[server-main]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-server/src/main.rs#L458
[mcp-http-tests]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-mcp/src/tools.rs#L5666-L5777
[mark-stale]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/db.rs#L32370-L32379
[source-removed]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/db.rs#L32099
[redistill]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/refinery/mod.rs#L1436-L1466
[blocked-retry]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/refinery/mod.rs#L1468-L1484
[citations]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/citations.rs#L192-L318
[bidirectional]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/citations.rs#L126-L145
[discard-gate]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/synthesis/distill.rs#L1450-L1460
[human-owned]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/post_write/page_update.rs#L114-L115
[staged-card]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/post_write/page_update.rs#L331
[test-card]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/refinery/mod.rs#L4791
[test-discard]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/synthesis/distill.rs#L2995
[enqueue-changes]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/refinery/mod.rs#L1415-L1429
[ownership-gate]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-core/src/post_write/page_update.rs#L118-L150
[read-page]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-mcp/src/tools.rs#L2540-L2571
[page-response]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-types/src/responses.rs#L508-L512
[page-state]: https://github.com/wenlan-app/wenlan/blob/a3e101fb66ec0b06ccddc5d09ccbe120481f56f8/crates/wenlan-types/src/pages.rs#L25-L44

[nearer-store]: https://github.com/bohr109/cs329z-learning-notes/blob/eeb5a7e580290a9517614348e2969a161571683c/field-notes/nearer-store-wins.md
