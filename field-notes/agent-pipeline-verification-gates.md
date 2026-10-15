# Gates that keep coding agents from grading their own work

**Contributor:** [@lu791019](https://github.com/lu791019)

**Type:** Firsthand experience building and operating an internal multi-agent development pipeline; one adopted skill written by a teammate, with that author's measurements reported as theirs

**Course connections:** [Structured output and validation](../concepts/structured-output-and-validation.md); [Evaluating tool use](../concepts/evaluating-tool-use.md); [Agent harness design](../concepts/agent-harness-design.md); [Workflows versus agents](../concepts/workflows-vs-agents.md); [Observations and inferred memories](../concepts/observations-and-inferred-memories.md); [Agentic retrieval and stopping](../concepts/agentic-retrieval-and-stopping.md); [Inference-time scaling](../concepts/inference-time-scaling.md); [Lecture 2: Language model inference](../lectures/02-llms-for-builders.md#part-4-language-model-inference-slides-119-148)

## The system

At work I run a fixed chain of four coding agents on internal projects: **PM** turns a requirement into an event-storming document and business-language Gherkin, **SA** scans the real codebase and rewrites the Gherkin in technical terms with a pytest skeleton, **PG** implements, and **QA** writes and runs the tests. A fifth agent handles MLOps quality gates. Each is a Claude Code agent definition plus a set of Markdown skill files it must read before acting.

The chain has run on five to ten internal projects in two-week sprints. Work items are pulled from the internal tracker, pushed through the chain, and written back with hours and token usage. The first version targeted C# and .NET; I rewrote it for Python and FastAPI for a different project, then generalized it so each project supplies its own `PROJECT_PROFILE.md` (stack, paths, test commands, glossary) instead of hard-coding one product line.

This note is about one design question that kept coming back: **how do I stop an agent from being the judge of its own output?** The rules below were added in three layers. In hindsight they map onto the three checks in [structured output and validation](../concepts/structured-output-and-validation.md): shape, meaning, and authority.

## Layer 1: shape — did the test really fail first?

The first rules were about the artifacts each role produces.

- **Write-path whitelists.** PM may write only to `pm/`, SA to `sa/`, QA to `qa/`. QA may not modify production code. PG may not modify, skip, or delete a test QA wrote; if PG thinks a test is wrong, it reports to a person.
- **No invention.** Every role has a list of allowed evidence sources (the upstream role's files, the scanned codebase, the user's explicit answers). "Common practice in the training data" is named as a forbidden source. When a fact is missing, the agent must stop and list questions in a fixed format rather than fill in a plausible value.
- **Red gate.** Before PG writes production code, it reruns QA's failing test itself. The failure must be an `AssertionError` or an import error for the not-yet-written symbol. An environment error does not count as red.
- **Mutation check.** Before QA delivers a test set, it breaks one line of production code at random and confirms a test goes red. All-green after mutation means the tests are fake and get rewritten. A list of ten "fake test" anti-patterns (asserting only `is not None`, asserting only that a mock was called, tests that were never red) is part of the skill.

These checks are about the shape of the evidence: a red run exists, a green run exists, the test can distinguish broken code from working code.

## Layer 2: meaning — is the conclusion grounded, and was the verification actually run?

When I generalized the agents into profile-driven skills, the rules shifted from "did the artifact get produced" to "does the artifact rest on evidence." The questioning round described below started as optional and was later made mandatory at the PM and SA stages, because a requirement left undecided at those stages reappeared as an implementation assumption downstream.

- **"(none)" is a legal answer.** `PROJECT_PROFILE.md` fields may say "(none)": no E2E tool, no coverage threshold. A blank field is different: the skill stops and asks. This separates "the project decided not to" from "nobody said."
- **Look it up before asking.** A questioning round (`grill`) must list every undecided branch of a feature (scope, data model, value ranges, permissions, legacy data, UI behavior, error handling). A question may be asked only after the agent has checked the codebase, the profile, prior decision records, and, when a read-only connection is provided, the real database. Each question carries a suggested answer and a record of what was checked. A round ends only when every branch is in one of three states: **decided** by the user, **verified** with cited evidence, or **transferred** to a non-engineering owner. A suggested answer is never a decision; undecided items stay marked `[pending]` in every downstream file.
- **Bounded interviews.** A clarification skill may ask at most three questions per round and five per session, ordered by impact on scope, data model, and acceptance criteria. If five questions do not converge, it reports the remaining risk instead of continuing.
- **Evidence versus inference.** The entity-analysis skill requires its decision log to separate what the API specification states from what was inferred to make a schema work, and to record a reason for every rejected candidate entity.
- **Three-state reporting.** Every claim in a handoff is marked `verified`, `done-unverified`, or `blocked`. The skill text says the largest losses were never wrong code: they were "changed the right thing but verified the wrong thing" and "an environment problem misread as a code problem." *Done-unverified is a legal state; hiding it is not.*
- **Four end-to-end gates before QA may say "pass".** (1) Each mocked dependency is shown to exist with one real command. (2) Each write path has at least one test that ran without mocking the key dependency. (3) The number of collected tests is compared, layer by layer, against the test plan, because most frameworks silently skip files that do not match a pattern, so "all green" can mean "fewer ran." (4) One mutation check per new test group. A test that fails any gate may be reported only as `done-unverified` or `blocked`.

### What a questioning record looks like

Company records cannot be shared, so the excerpts below come from my own side projects, run with the same skills in Claude Code. Translated from Chinese; platform names and numeric identifiers removed.

A 36-line record for a small change to a community server (seven questions, one evening) has this shape:

```text
## 1. Scope and inputs
- Input documents: HANDOFF.md "waiting on Dex" item 2; the server planning note
- Sources actually checked: the chat platform's API (bot, server id); the app
  repository (migrations, org router, community page, seed); the agent-os
  repository (notifiers, .env, schedules)
- Decision-tree branches: scope (Q-01/02/03), data model (verified), value
  ranges (Q-02a/03a), permissions (Q-05a + an existing to-do), i18n (N/A:
  channel names are Chinese-only), legacy data (verified: the server has only
  two members and the template channels have zero messages), UI behavior
  (Q-03/03a), errors and edge cases (degradation alert; execution details
  not asked)

## 2. Questions
- Q-02a = Push by hand for one week, three posts a day, to check the persona's
  tone in front of students before scheduling it (Dex / 2026-10-07)
...

## 3. Decided or verified (for downstream use)
4. Producer role: an existing HANDOFF to-do (not re-asked) ...
5. Invite link into orgs.settings: the key is already wired end to end.
   **The planning document's SQL was wrong**: the orgs table has no slug
   column; the primary key is id (prod has one org). ...
2. ... Degradation alert: a fallback must raise an alert (global lesson: the
   lite pipeline once degraded silently for two months).

## 4. Open items
### 4.1 Transferred: (none)
### 4.2 Needs a prototype: (none; channel-name wording will be judged by
    real student feedback in the first week, an agreed verification method)
```

Three things in this record are the rules working as intended. The agent checked the real migration and found that the planning document named a column that does not exist, so the question was never asked. An item already in the handoff file was marked "not re-asked." And the operational lesson about silent degradation was carried into the decision as a required alert.

Two other records show the rules bending. One opens with "this project has no `PROJECT_PROFILE.md`; record kept in this folder for now": the skill says to stop and ask, and I instead noted the gap and continued. In the same record, one question is first marked "planned by Claude, awaiting Dex" and only later "Dex agreed," so the suggestion-versus-decision line held even when the profile rule did not. A third record continues its numbering from the previous record's last question (Q-24 to Q-25), marks one answer "overturned the suggestion," and lists a transferred item with an owner, a sent date, and a due date, which was later filled in when the research came back.

## Layer 3: authority — who is allowed to say "done"?

The third layer came from running agents in parallel. I remember two or three incidents, and each became a rule:

1. **Two parallel agents overwrote each other's files.** Each had its own test file, but both temporarily mutated and restored the same production file for a negative check, and one agent's `git checkout` erased the other's work.
2. **`git stash` bounced between agents.** The stash is shared across the whole repository, including worktrees, so one agent's stash and pop pulled in another agent's uncommitted changes.
3. **Leftover intermediate files nearly shipped.** An agent left scratch files in the working tree, and they were almost included in a deployment.

After these, I adopted a teammate's "dispatch round" skill as-is. Its rules fix the authority boundary:

- The main conversation plans, adjudicates, re-verifies, and commits. A subagent performs one red-to-green round and does not commit. **The main thread does not accept the subagent's self-reported numbers**: it runs `git status` to confirm only the whitelisted files changed, reviews the diff, runs the build and tests itself, compares failing test names rather than counts, and re-runs one mutation check on the new tests.
- Parallel dispatch is allowed only when the agents' file sets are disjoint, **including the files they will temporarily mutate**. `git stash` is forbidden for parallel agents (backups use `git diff > backup.patch`). While agents run, the main thread commits only with explicit paths. Before closing, the main thread sweeps `git status` for leftover files.
- Every deviation a subagent reports must be adjudicated: either adopted into the next brief as a fact or sent back for correction. Silently noting it is not allowed.
- Any inventory, investigation, or guard-completion round whose conclusions will be relied on later must be followed by an **adversarial round**: a second agent is asked to overturn each conclusion with independent evidence, not to restate it.
- **Circuit breaker.** If a subagent has made forty tool calls without reaching the red-test stage, it must stop and report what it has confirmed and what fact it is missing. The skill treats this as a quality device before a cost device: an agent that has read a thousand files without writing a failing test has almost certainly built a wrong assumption.

## What the gates cost me

The rules did not make the pipeline slow to a stop. The one cost I notice every sprint is that **more judgment calls come back to me**: question rounds, plan confirmations, three-state reports, and deviation adjudication all require reading and answering. The agents invent less because they ask more. I have not measured this cost; it is a daily impression.

Rule violations in the sequential chain have been rare in my experience. The parallel-agent incidents above are the ones I remember.

## Numbers I did not measure

The dispatch-round skill includes a cost model. Those figures were measured by the skill's original author on their own session logs (about 2,800 sessions from mid-2026, priced at API-equivalent rates), and the skill itself says absolute values need re-measuring after a model change. I report them because they shaped the rules, not as my own results:

- Tokens per tool call were close to a constant, about 2.5k. Cost tracked how many files an agent read, not how hard it thought.
- A tightly written brief (what to change, with line anchors, and which existing tests will go red) used 147k tokens over 49 tool calls; a brief that only gave direction used 267k over 100 calls for comparable work.
- About 91% of spend was context in and out; output was about 9%. Subagents read roughly a thousand cached tokens per token they produced. This is the prefill cost from [Lecture 2](../lectures/02-llms-for-builders.md#part-4-language-model-inference-slides-119-148) showing up as a bill.
- The orchestrating thread accounted for about 59% of total cost, because re-verification and adjudication live there.
- Subagent sessions had a long tail: median about $19, maximum about $462, and the most expensive one made 1,560 tool calls and returned a conclusion that had to be redone.
- Adversarial rounds overturned about 37% of the conclusions they examined.

These numbers are why the skill defaults subagents to a mid-tier model and requires a written reason for a top-tier one, and why the circuit breaker exists.

## Connections to the course

| Rule in the pipeline | Course idea |
| --- | --- |
| Whitelists, red gate, mutation check | **Shape**: the artifact exists and can fail ([structured output and validation](../concepts/structured-output-and-validation.md)) |
| Look-it-up-before-asking, three terminal states, four end-to-end gates | **Meaning** and the [outcome level](../concepts/evaluating-tool-use.md): a green suite is a claim to verify, not a result |
| Main thread re-verifies, subagent does not commit, "done-unverified is legal" | **Authority**: who may assert completion; a [harness](../concepts/agent-harness-design.md) decision, not a model property |
| Fixed PM → SA → PG → QA order; each role decides only within its stage | [Workflows versus agents](../concepts/workflows-vs-agents.md): the sequence lives in files, the judgment lives in the model |
| Evidence versus inference in the decision log; rejected candidates keep a reason | [Observations and inferred memories](../concepts/observations-and-inferred-memories.md): keep the basis for a conclusion |
| Question rounds that must check sources first and stop at five questions | [Agentic retrieval and stopping](../concepts/agentic-retrieval-and-stopping.md), applied to asking people rather than searching |
| Adversarial round, mutation check | [Inference-time scaling](../concepts/inference-time-scaling.md): a second attempt helps only when the verifier can tell good from bad |
| Circuit breaker, mid-tier default, line anchors in briefs | Budget allocation under the prefill cost in [Lecture 2](../lectures/02-llms-for-builders.md#part-4-language-model-inference-slides-119-148) |

Where the table applies a course idea beyond what the lecture says, that is my reading, not the course's claim.

## Open questions

- The circuit-breaker threshold of forty tool calls was reverse-engineered from the long tail, not measured. What would a principled way to set it look like?
- The adversarial round costs a full extra dispatch. Is there a cheaper check that catches most of the 37%, or is independent re-derivation the point?
- "Done-unverified" is honest, but it moves work to a person. At what rate of unverified claims does a pipeline stop being worth running autonomously?

## Evidence boundary

The agent definitions, skill files, and rule documents described here exist and I can quote them; the projects, work items, and session logs are internal and cannot be shared. The questioning-record excerpts are from my own side projects, not from the internal pipeline, and are translated. The three parallel-agent incidents are from memory, without logs. The cost figures are the skill author's, not mine, and were measured on earlier model versions. I have not run a controlled comparison of the pipeline with and without any of these gates.
