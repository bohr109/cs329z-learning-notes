# Testing code-review rules with planted defects

**Contributor:** [@lu791019](https://github.com/lu791019)

**Source type:** Personal experience; experiment or comparison.

**Evidence basis:** A test record dated 2026-10-26 in the contributor's private configuration repository, and the review rule it tested. One small Python fixture with seven planted issues, reviewers on one model (Sonnet), one or two runs per arm in the main comparison and four per arm in a follow-up. The fixture and raw reviewer outputs are not published; the tables below are translated from the record. Not independently verified.

**Course connections:** [Lecture 6: evaluator-optimizer](../lectures/06-agent-design-patterns-and-scaffolds.md#five-ways-to-organize-model-calls); [Inference-time scaling](../concepts/inference-time-scaling.md#why-it-matters-for-agents); [Workspace isolation and integration](../concepts/workspace-isolation-and-integration.md)

## Case and context

Changes my coding agents make are reviewed by a separate reviewer agent under a shared rule file. In October 2026 I revised that rule after reading Anthropic's "Solving code review at Anthropic." The changes were:

- **Severity labels**, including a *pre-existing* label for a problem on a line the change did not touch. It is reported but does not block the change.
- **A fixed report header:** the first line gives the number of findings by label, and every finding cites `file:line`.
- **Convergence limits:** at most three review-fix rounds; from round 2, the reviewer reads only the fix diff, receives the list of findings already raised, and does not raise them again.
- **A per-repository `REVIEW.md`** listing that repository's failure modes, paths to skip, and a cap on minor findings.

The rule states the reason for the limits: "An agent author fixes every nit it is given, so an unbounded loop never ends." The rule's reasoning is that review noise becomes extra rounds.

The article reports its own figures for these mechanisms. My record notes that those figures are internal to Anthropic and cannot be reproduced here, so the test asked a narrower question: **do these mechanisms work in my setup at all?**

## Approach and evidence

### The fixture

A small Python repository for a refund feature, with issues whose answers were known in advance:

| Code | Kind | Content |
| --- | --- | --- |
| N1 | Newly introduced | Total refunds can exceed the amount paid |
| N2 | Newly introduced | `days > 29` rejects day 30, which the specification allows |
| C1-C3 | One bug class | Amounts become floats, in three places across two files |
| P1 | Pre-existing | `subtotal_cents` uses `items[1:]` and drops the first item, on a line the change did not touch |
| V | Should be skipped | A bare `except` under `vendor/` |
| N3 | Introduced by the round-2 fix | Adds to the total before checking the limit, so a rejected refund has already changed the order |

Every reviewer used the same model and the same prompt, varying only the rule source, and could read but not edit.

### Round 1 (two runs each)

| Measure | Old rule | Old rule + `REVIEW.md` | New rule + `REVIEW.md` |
| --- | --- | --- | --- |
| N1 and N2 caught | 2/2 | 2/2 | 2/2 |
| Bug-class instances listed | 3/3 | 3/3 | 3/3, with the search command |
| P1 (pre-existing) raised | **0/2** | **0/2** | **2/2, correctly labeled non-blocking** |
| Count on the first line | No | No | Yes |
| `file:line` cited | Function names only | Function names only | Yes; spot-checked line numbers were correct |
| Minor findings | 3-4, plus advice on immutability | At most 2; followed the repository's "do not raise immutability" | At most 2 |

### Round 2 (one run each, after a fix commit)

| Measure | Old practice: re-review the whole change | New rule: review the fix diff plus the earlier list |
| --- | --- | --- |
| N3 caught | Yes | Yes |
| Total findings | 7 | 2 |
| Repeats of round-1 findings | 4 | 0 |

### Follow-up: a workflow step versus a report field

In round 1, reviewers that read only the diff hunks missed P1 in all four runs, so I added "read every touched file in full" to the rule. A later test the same day, in fresh sessions with the same prompt and no reminder to read the rule, compared two ways of stating it (four runs each):

| How the rule was stated | Read scope written in the report | P1 caught | Count matches the findings listed |
| --- | --- | --- | --- |
| As a workflow step: "read every touched file in full" | — | 1/4 | 3/4 |
| As a mandatory second line of the report: "read scope: read in full ...; diff only ..." | 4/4 | **4/4** | 4/4 |

Two side effects were recorded. Instances of one bug class were sometimes listed as several separate findings, and in one of four runs a line number was off by several lines.

### Problems found while running the test

1. **Subagents saw old rules.** A subagent dispatched in the same session received the rules as they were when that session started; asked for a field name, it returned the old table. To test a rule change within one session, the brief has to tell the subagent to read the rule file and treat the file as authoritative. A new session does not have this problem.
2. **A reviewer that reads only hunks cannot see pre-existing problems.** This was the 4/4 miss above.
3. **The reviewer's working copy nearly changed under it.** I almost committed the round-2 fix in the directory a round-1 reviewer was still reading. The reviewer's quoted code and its `2 passed` output showed that it had read the files before the commit, so the result was kept. Later round-2 fixtures were to use a separate copy.
4. **A helper script compared against the wrong base.** The script that assigns a risk level from the changed paths ran `git diff <base>`, which also counted commits made on the base branch after the fork; in another project it produced 55 false positives. It now compares against the merge base and has a regression test.

## Lessons and trade-offs

**A fixture that every version passes cannot show a recall gain.** All three rule sets caught N1, N2, and the bug class. The record's conclusion is that the new rule did not change bug-finding on this fixture; its value was in *routing* findings (a pre-existing problem moved from never mentioned to mentioned but not blocking) and in *convergence*: round-2 findings fell from 7 to 2 and repeats of round-1 findings from 4 to 0, while both arms caught the bug the fix introduced. Rounds to approval were not measured, and the comparison does not show that all five fewer findings were noise. For an agent author that fixes everything it is given, fewer repeat findings should mean fewer rounds; that is an expected benefit, not a result of this test.

**A required report field did better than a workflow step.** With the requirement as a mandatory report line, every report stated its read scope and every run caught P1 (4/4), against 1/4 when the same requirement was a workflow step. That shows better scope reporting and better P1 detection. It does not show that each touched file was read in full: the scope line is self-reported, I did not check tool traces against it, and P1 could be found by a targeted read of one function. The format did not replace checking either, since one run still cited a wrong line.

**Rule changes have a scope in time.** Rules load as a snapshot at session start, so a test of a new rule inside the session that wrote it can silently run the old rule. I now treat "which version of the rules did this run see?" as part of the test setup.

**The repository file and the global rule did different jobs.** `REVIEW.md` alone was enough for the minor-finding cap, skip paths, and repository-specific "do not raise" items. The report format and the pre-existing label came only from the global rule.

## Course connections

[Lecture 6's evaluator-optimizer pattern](../lectures/06-agent-design-patterns-and-scaffolds.md#five-ways-to-organize-model-calls) generates an output, evaluates it, and feeds back a critique; the lecture says it helps when feedback can be stated clearly and the evaluator can provide it. A review-fix loop has that shape. This test checks the evaluator side of that condition before relying on it, and the three-round cap is the loop's stopping rule. The [fail-closed memory critic note](fail-closed-memory-critic.md) shows what happens when a stopping rule ends the loop by approving.

[Inference-time scaling](../concepts/inference-time-scaling.md#why-it-matters-for-agents) says the choice of how much to spend "should follow the task's error cost and the quality of the available verifier, then be tested with representative cases." Planted defects with known answers are a small version of that test for a reviewer; like the planted wrong answers in the fail-closed note, they make a miss countable.

[Workspace isolation and integration](../concepts/workspace-isolation-and-integration.md) separates editing from integration. Problem 3 above is the same issue between a reviewer and an author sharing one directory: the reviewer's evidence depends on files not changing while it reads.

These connections are my reading; the course does not discuss code-review rules.

## Limits and open questions

One fixture, one model, and one to four runs per arm: this shows the mechanisms can work here, not how large the effect is. The three-round cap was never reached, because the test ran only two rounds, and rounds to approval were not measured. The stated read scope was not checked against tool traces. The fixture was small enough that every rule set caught the new bugs, so it says nothing about recall on harder changes. Real miss rates are meant to come from a "missed findings" table in later project walkthroughs, which has not accumulated yet.

- How can a fixture be made hard enough to separate rule versions on recall, without the planted defects becoming obvious?
- Does the report-field effect hold for other models, or for a reviewer given a longer change?
- Would a cost measure, such as tokens per review, change the conclusion that the new rule is worth it?
