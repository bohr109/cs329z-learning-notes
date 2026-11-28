# False greens in an eval harness: four ways tests misreport an AI agent rollout

**Contributor:** [@philipuchen](https://github.com/philipuchen)

**Source type:** Personal experience.

**Evidence basis:** My observations from enterprise AI agent rollouts. No customer data, conversation records, internal metrics, or system identifiers are included. Except for the address example in section 3, every example is a rewritten illustration and does not correspond to a single real incident. No controlled comparison was run; the conclusions are qualitative. Items marked as proposals have not been fully validated.

**Course connections:** [Reproducible and honest evaluation](../concepts/reproducible-and-honest-evaluation.md); [Evaluating tool use](../concepts/evaluating-tool-use.md); [User and environment simulation](../concepts/user-and-environment-simulation.md); [A voice agent's one-second budget](voice-agent-latency-budget.md).

## Case and context

The setting is a customer-service AI agent with both voice and text channels. Before launch, an eval harness runs regression suites: it simulates multi-turn conversations, checks tool calls, and uses an LLM judge to score response quality.

The problem: the harness reported a high pass rate, yet errors the harness should in principle have caught still appeared after launch. When we traced them back, most of the problems were not in the agent but in the harness. What it actually tested differed from what the team believed it tested.

## Approach and evidence

For each issue found only after launch, I asked the reverse question: why did the harness miss it? Grouping the answers produced the four kinds of test distortion below, plus two groups of process problems.

**Evidence boundary:** these are mechanisms I saw directly, not statistics. Each category occurred in at least one real case, but every example here except the address example in section 3 has been rewritten, so the details should not be cited as facts.

## Lessons and trade-offs

### 1. False greens: the harness manufactured the pass

This is the most expensive category, because it undermines every past passing result.

**The harness injected the signal under test.** To move the conversation forward, the test driver fed the agent's own lines directly into the input of a downstream logic component. In tests, that component could therefore always "see" what the agent said; in production, it never received that signal.

*Illustration:* a check that "the agent may only proceed after reading the confirmation sentence" always held in tests and failed on the first day in production.

*Principle:* label every input the harness supplies as a mock and exclude it from assertions about production behavior. At least one lane must use the real input path.

**The verdict came from the wrong source.** A pass/fail flag in the test tooling sometimes meant only "the run completed", not "the assertions passed". What I saw: nearly every test case passed overall while the individual checks inside those cases showed clear failures, and the totals at different aggregation points disagreed with each other.

*Principle:* take verdicts only from the most raw run-level artifact. Report whole-case results and individual-check results separately, and put the individual-check numbers on the first page of the report.

**A green case does not mean correct behavior.** A failed check on a single reply does not necessarily fail the whole case. If you only watch the case pass rate, these failures disappear.

### 2. The LLM judge decays

To improve precision, the judge's reference passages were pinned to knowledge-base document IDs. After the knowledge base was revised, those IDs went stale, and the judge scored new answers against old passages. It then marked rules that did exist in the new knowledge base as "fabricated".

The judge is a second source of truth, and it goes stale silently.

*Principles:*

- Split the judge into two labeled tiers. The tier pinned to reference passages is more precise but goes stale with the knowledge base; the rubric-only tier is less precise but does not depend on the knowledge-base version.
- When the knowledge base is revised, checking that the judge's reference passages still exist should be a standard CI step. Existence alone is not enough, though: an outdated passage can remain reachable under its original ID, so the check can pass while the judge still scores against obsolete rules. Record a version or content hash for each reference against the knowledge-base snapshot the suite targets, and flag every reference whose hash changes for review when the snapshot changes. *(Proposal; the existence check is what I observed in practice.)*

### 3. Assert on deterministic facts, not proxy signals

*Illustration:* a guard used a closed list of affirmative words to decide whether the user agreed. It produced two opposite errors. A user who answered correctly with a phrase outside the list was treated as not having answered and had to repeat themselves. A lone "OK", meanwhile, caused a read-back that had actually been interrupted to count as confirmed.

The system already recorded the deterministic state internally; the assertion simply did not read it.

Two related observations:

- **Not found is not "no".** "No record found" is a distinct third outcome. It needs its own result code and must not be folded into success or failure.
- **A positive tool assertion cannot prove absence.** An assertion that a tool was called proves only that it was called, not that no forbidden tool was called. Negative assertions have to read the full trace.

*Principle:* evaluators should first assert on engine state, tool calls, filled slots, and the current state-machine stage. In open-language domains, do not use word lists as the criterion.

**How precise an expected value should be is local knowledge.** Deterministic does not mean maximally detailed: an assertion can also fail by demanding more structure than anyone downstream uses. In a Japanese e-commerce deployment, callers often read addresses aloud as a run of numbers, such as "ichi no ichi no ichi" (1の1の1). Written down, the same address can appear as 1丁目1番1号, as 1-1-1, or with full-width digits. As non-native engineers, we spent effort deciding which number was the *chōme* and which the *banchi*, so the agent and the harness could capture the full structure. A Japanese PM on the team pointed out that this was unnecessary: a local mail carrier resolves "1-1-1" without the labels. We stored the address as 1-1-1 and wrote the expected values in that form.

Nothing had failed here. What changed was what we asserted; we did not fix a bug.

*Principle:* make an expected value as precise as its downstream consumer needs, not as precise as an outsider thinks is safe. Which differences matter is domain knowledge, and it often sits with people who know the locale rather than with the engineers writing the harness. Involve them when you define expected values and equivalence rules.

### 4. The transcript is not the truth

In a voice system, "sent" and "heard" are different events, and the transcript usually records only the first.

- An agent line interrupted by the user can appear in the record as fully delivered.
- Speech recognition can transcribe a nearly silent segment as a short filler word.
- The agent's own audio output can echo back and be recognized as user speech.

Any of this noise can become a "user turn" that downstream logic treats as agreement.

A debugging technique: when several processing components share the same error message, the transcript cannot tell you which one fired. Temporarily give each component's message a unique diagnostic marker; one run then identifies the source.

*Principles:*

- A suite that scores only from transcripts will systematically miss the class of errors where the question was never heard.
- You need a lane that compares what was actually sent against where the trace shows it was cut off. *(Proposal; not fully validated.)*
- Behavior added by the underlying platform, such as built-in safety filters, also belongs in the eval scope.

### 5. Process discipline: what tooling cannot fix

- **Three-way failure triage.** Attach evidence to every failure and classify it as a system defect, an error in the case itself, or a fixture that needs maintenance. Never weaken a case to turn it green. The only legitimate case change is fixing an assertion whose scope was written wrong; the change must target the fact and be signed off by the case owner.
- **Parallel sweeps find candidates; a focused run shows a concrete failure.** Parallel runs quickly surface suspicious cases and wash out some flakiness. A focused single run can then produce a trace that demonstrates a specific failure, but it cannot by itself establish a regression in stochastic behavior or attribute a difference to a version change: even one run per version can differ because of sampling or environment variation. When comparing versions, use matched conditions and repeated trials, and keep every outcome rather than selecting a favorable one.
- **Do not re-run until green.** A red case that passes on a re-run may still be a real regression that shows up only some of the time. Re-running or adjusting until every case passes also overfits the agent to the suite.
- **Do not pipe test CLI output directly into `head` or `tail`.** Some CLIs exit silently on a broken pipe, leaving a truncated result that looks like a partial pass.
- **Gate on latency too.** Latency thresholds are part of the suite, not a separate concern; open a dedicated performance lane when needed.
- **Make the launch bar explicit, and tier it.** A small set of critical assertions must pass every time (grounding, escalation to a human, privacy, prompt injection, and so on). Other failures can be accepted as long as they stay within an agreed pass rate.
- **Put the lock at the layer where the bug lives.** A probe added at a higher layer cannot see a problem caused by an override at a lower layer. This has the same structure as "a positive assertion cannot prove absence" in section 3.
- **Fixture hygiene (preventive rules).** Never copy production personal data into regression fixtures, and never put documents deliberately corrupted for testing into the production knowledge base.

### 6. The suite's lifecycle

- **Migrations silently swallow suites.** When an agent was moved to a new setup, its test suite did not move with it, but the test runner kept running other cases, so the total looked normal and nobody noticed. *Principle:* keep each agent's expected test count under version control, and include checking it in the migration checklist.
- **Format conversion loses information.** For example, round-tripping YAML can drop comments, including provenance markers. Every case must keep an ID that traces it to its source, and that ID must not be lost in conversion; keep it in a data field rather than only in a comment.
- **Reference other people's cases by ID; do not copy them.** Forks create multiple sources of truth. When a fix lands, add an acceptance case whose name includes the issue ID.

### Trade-offs

- **Deterministic assertions couple tests to the implementation.** Reading internal state is more accurate than reading the transcript, but tests break more easily during refactoring. Prefer stable interfaces, such as tool calls and state-machine stages, over internal variable names.
- **Two judge tiers add cost and maintenance.** With only one tier, however, you cannot tell "the answer is wrong" from "the judge is stale".
- **A real-input lane is slower and flakier than a mock.** Not everything needs the real path, but at least one lane should use it.
- **Strict process slows iteration.** Triage and sign-off take time; my judgment is that this costs less than discovering later that past pass rates cannot be trusted.

### If you can do only three things first (my recommendation)

1. **Audit verdict sources and false greens.** Confirm that verdicts come from raw artifacts, and find every case where the harness injects the signal under test.
2. **Rewrite assertions.** Replace assertions that depend on word lists or transcripts with assertions on deterministic state.
3. **Add a sent-versus-heard comparison lane.** Voice agents need this most.

## Course connections

These connections are my interpretation and are not claims made by the course pages.

- [Reproducible and honest evaluation](../concepts/reproducible-and-honest-evaluation.md): sections 1 and 5. A false green is fundamentally an honesty problem in evaluation: the reported numbers become detached from actual behavior.
- [Evaluating tool use](../concepts/evaluating-tool-use.md): section 3. A positive tool-match assertion cannot show that no unwanted call happened.
- [User and environment simulation](../concepts/user-and-environment-simulation.md): section 1. If the simulated environment hands the signal under test directly to the component under test, the simulation itself becomes the reason the test passes.
- Contrast with the field note [A voice agent's one-second budget](voice-agent-latency-budget.md): section 4 and the latency gate in section 5. Voice-channel distortion and the latency budget are two sides of the same set of constraints.

## Limits and open questions

- These are personal observations without a comparison group, and no data can be published. Apart from the address example in section 3, the examples are illustrations.
- Some recommendations are proposals that have not been fully validated: the division of labor between the two judge tiers, content-hash checks for judge references, and the sent-versus-heard comparison lane.
- Section 4 comes mainly from the voice channel. I have not observed whether text-only agents have matching distortions, such as interrupted streaming or front-end truncation.
- The address example in section 3 rests on a teammate's judgment about how addresses are used locally. I did not check whether any downstream system needed the labeled form.
- Open questions: can judge staleness be detected automatically, rather than relying on a check when the knowledge base is revised? Is there a better balance between deterministic assertions and implementation coupling than "assert on stable interfaces"?
