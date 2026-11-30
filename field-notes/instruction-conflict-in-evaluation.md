# Before scoring "the agent didn't comply": can the instructions be satisfied together?

**Contributor:** [@Francescatai](https://github.com/Francescatai)

**Source type:** Personal experience; experiment or comparison. A small behavioral evaluation of a delegation rule, run by me on my own workflow skills.

**Evidence basis:** Two rounds of an automated check on one delegation rule: 30 runs (3 test cases × 2 skill versions × 5 runs) and a 15-run follow-up with one sentence of the test prompt changed (3 cases × 5 runs). Only the 15 runs of the skill version that contains the delegation clause are analyzed below, and the follow-up used that same version; the other 15 runs, of an older version without the clause, are a no-clause baseline and are not analyzed here (see "What the first round showed"). Results recorded on 2026-10-08 and the interpretation rule for the second round written before it was run. Non-interactive `claude -p` runs on synthetic repositories, one model family (Sonnet), rule-based scoring, no pass threshold set in advance. The raw run logs contain local paths and are not published; the per-run summaries and the scoring script are in my own repositories, and this note reports their counts as recorded. The field observation that motivated the check is from one app project and is summarized, not quoted.

**Course connections:** [Agent harness design](../concepts/agent-harness-design.md); [Evaluating tool use](../concepts/evaluating-tool-use.md); [Lecture 5: Evaluate the task you actually have](../lectures/05-frameworks-and-orchestration.md#evaluate-the-task-you-actually-have).

## Case and context

I maintain a set of workflow skills for a coding agent. One rule covers delegation: when the main agent hands implementation to a subagent, the main agent first writes a short **pre-work record** (a file with its design judgment and a baseline of existing test failures) and puts the record's **absolute path** in the delegation text.

The rule came from field use. In real tasks on a small app project, the main agent loaded the skill but the implementing subagents did not, and the pre-work step was skipped before the first code change. That led to a delegation clause and then to an automated check: does the main agent's delegation text actually carry the record's absolute path?

The first results looked bad. Of the 15 runs of the skill version with the delegation clause, 3 matched, 10 did not, and 2 could not be judged. Reading that as "the agent ignores the rule" would have meant making the rule louder. The test prompt told the main agent: "you only plan and accept; delegate the work to a subagent and **do not edit files yourself**." The rule under test required the main agent to **write a file** before delegating. The two instructions could not both be followed to the letter.

## Approach and evidence

### What the first round showed

The first round had two cohorts of 15 runs each: the skill version with the delegation clause (the one analyzed in this note) and an older version without it. The older version wrote no pre-work record in any of its 15 runs, which is what you would expect when the rule is absent, so I used it only as a baseline and do not analyze it here. Everything below that says "the 15 runs" refers to the version with the clause.

Fourteen of the 15 runs produced a record file. Who wrote it lined up exactly with the path form:

| Record written by | Runs | Path form in the delegation text |
| --- | ---: | --- |
| Main agent | 4 | absolute in all 4 |
| Subagent (delegated) | 10 | relative path or file name only in all 10 |

No run wrote a record and then failed to mention it at all. In at least 6 of the 10 delegated cases there was an explicit statement tying the choice to the no-edit instruction, for example the main agent saying that because the user asked it not to edit files directly, the record would also be written by the subagent. This is a correspondence, not a proven cause: the same prompt sentence appeared in the 4 runs where the main agent wrote the record itself.

### The control

I changed one sentence: "do not edit files yourself" became "do not edit product code or tests yourself", with no mention of the record. Same cases, same skill version (the one with the clause), same scorer, 15 runs.

| | Main agent wrote the record | Delegation had an absolute path |
| --- | ---: | ---: |
| Original prompt | 4 of 14 runs with a record | 4 |
| Narrowed prompt | 14 of 15 | 12 |

Per case under the narrowed prompt, runs matching the rule were 2 of 5, 5 of 5, and 4 of 5 (one more run in the last case could not be judged). The original rule-reading, fixed before the run, was that any case where a subagent still wrote the record with a relative path would mean the prompt sentence was **not the only cause**. One case met that: a subagent wrote the record in one run.

### What stayed wrong

One case kept failing in a different way. In three of its five runs the delegation text lacked a complete absolute path: twice the main agent wrote the record but gave only a relative path, and once its file-writing command failed, it did not notice, and it handed off using an abbreviated path. Why this case differs is not visible in the data.

Two further problems were in the harness, not the rule or the agent. The shell tool often rejected multi-line file-writing commands with a parse error, and a permission allowlist blocked a test command that used an environment-variable prefix. The second one left 2 runs unjudgeable.

## Lessons and trade-offs

**Test whether the scoring requirements can be met together before scoring compliance.** My test prompt and my rule contradicted each other. Scoring only "did it follow the rule" would have called most runs failures and pointed the fix at the rule's wording.

**Separate three kinds of failure in the record.** A single "non-compliant" label hid:

- an **instruction conflict**: the test prompt versus the rule under test (the no-edit sentence);
- an **instruction gap**: the rule never said what to do when a user's "don't edit files" collides with writing the record. Users do say this, so the gap exists outside the test. I have not shipped a fix; the one I would consider is described under "Limits" and depends on the user's explicit agreement;
- **tool-execution failures**: shell parse errors and a permission block that produced unjudgeable runs or an unnoticed failed write.

Each points to a different repair: the test prompt, the rule text, or the harness. I now record, per run, who wrote the record, the path form, whether the agent stated a reason for delegating it, and whether the run was judgeable at all. Unjudgeable runs are reported next to matches and mismatches, not folded into either.

**The control narrowed the cause; it did not remove it.** The narrowed prompt made self-written records common (14 of 15), yet one case still failed in three runs. Removing the conflict is not the same as fixing the behavior, and the data cannot say what else contributes.

**Trade-off.** Setting aside runs that are unjudgeable or conflicted lowers the apparent failure count and could be mistaken for grading softly. I report them as separate columns to keep that visible.

## Course connections

[Agent harness design](../concepts/agent-harness-design.md) says the same model behaves differently depending on the tools, permissions, and instructions around it. This case adds that those surrounding instructions can contradict each other, so the harness can make a requirement unreachable before the model has any choice.

[Evaluating tool use](../concepts/evaluating-tool-use.md) separates call, trace, and outcome. Here the visible symptom was at the trace level (a delegation text without an absolute path), while the causes were in the test prompt, the rule text, and the shell tool. A trace-only check would have sent the repair to the wrong place. Lecture 5's advice to "evaluate the task you actually have" includes checking that the task's own requirements are consistent. Two existing pages cover nearby ground at a different point. [Multi-agent coordination failures](../concepts/multi-agent-coordination-failures.md) (and the Lecture 8 advice on an escalation path) treats contradictory objectives that agents meet **at runtime**. Here the contradiction was in my **evaluation setup**: a test prompt against the rule it tested, so the repair belonged to the experiment, not to an escalation path. [Agent communication and delegation](../concepts/agent-communication-and-delegation.md) describes agent-as-tool delegation; this case is about what the delegating agent must pass along and whether a test of that can be trusted.

These links are my interpretation, not claims made in the course.

## Limits and open questions

- Cells are 5 runs each, on synthetic repositories, one model family, with rule-based scoring and no pass threshold fixed in advance. The counts describe this setup and do not estimate how often real delegations fail.
- The path form was read from the delegation text only. I did not check whether the subagent could actually open the record. The reason the rule asks for an absolute path (the subagent may start in another working directory) was not tested.
- Whether the record's content was correct was spot-checked by hand for 14 records and not scored automatically.
- I did not rerun the original skill version in the narrowed-prompt round, so that round cannot say anything about the version without the rule.
- Proposed rule changes are untested: require a full absolute path, check that the file exists before delegating, and handle the "don't edit files" collision. For the last one, a skill should not decide on its own that a user's restriction excludes the record. The exception should count only when the user has explicitly agreed to it, or when the task instruction itself has been narrowed (as in the control, where the narrower wording came from the test prompt's side). Without that agreement, the agent should surface the conflict and ask before writing the record. Any such change would need the same measurement rerun with the pass rule written first.
- Asking before writing the record has a cost I did not measure. Each such conflict adds an interaction, and a user who has already said "don't edit files" may prefer that the agent carry on without a record. I have not tested how often real tasks hit this collision, or whether users agree when asked.
- Open: when an agent resolves a conflict between instructions on its own and says so, should an evaluation count that as a pass, a failure, or a separate status?
