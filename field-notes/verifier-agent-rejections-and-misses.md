# What a separate verifier agent rejected, and what it missed, in 368 checks of my own agents' work

**Contributor:** [@waynehacking8](https://github.com/waynehacking8)

**Source type:** Personal experience, with counts taken from my own Claude Code session logs.

**Evidence basis:** 368 verifier and 106 plan-verifier subagent calls in 34 of my sessions between 2026-10-13 and 2026-11-17. Verdicts were read mechanically from each subagent's final message. What happened after each of the 150 rejections was classified by Claude Opus subagents reading the session logs; I checked 19 of those classifications against the logs by hand and one missed-defect case against git history. The logs are private and mostly concern internal training material, so readers cannot re-run the counts. The verifier role definitions are not mine; they come from [Pilotfish v1.5.0](https://github.com/Nanako0129/pilotfish/tree/v1.5.0) by Nanako0129.

**Course connections:** [Lecture 15: a grader can make two different mistakes](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#a-grader-can-make-two-different-mistakes); [Agent-as-a-Judge](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#agent-as-a-judge-let-the-evaluator-gather-evidence); [Grader design and evidence](../concepts/grader-design-and-evidence.md).

## Case and context

I use Claude Code with one main session that plans and integrates, and subagents that do the edits. A subagent would report the work as done, and when I looked, it was not done right. So I stopped accepting "done" from the agent that did the work. A separate `verifier` subagent re-checks the result before I count it.

This note answers the question I posted in [Issue #162](https://github.com/bohr109/cs329z-learning-notes/issues/162). **When a separate verifier rejects my agents' work, how often is the rejection real, how many rounds does the fix take, and what does it confirm that is still wrong?**

Most of the work in this sample is documentation, not application code: lessons and runbooks for an internal training course, a slide deck with measured numbers, and a few deployment and site checks. The "acceptance" a verifier checks is usually a claim like "every step in this lesson matches what the install script does" or "the rewrite dropped no fact".

### Who built which part

- **Role definitions (not mine).** The `verifier` and `plan-verifier` agents come from [Pilotfish v1.5.0](https://github.com/Nanako0129/pilotfish/blob/v1.5.0/templates/agents/verifier.md). My installed `plan-verifier.md` is identical to the v1.5.0 template; my `verifier.md` differs in one line: I switched its model from Opus to Sonnet on 2026-11-02.
- **My own rules.** I added three rules to my global instructions. Substantive work gets at least two independent verification rounds. Subagent output is a hypothesis, not ground truth. High-stakes findings are re-checked first hand against the primary source.

## Approach and evidence

### How the gate works

The verifier gets the exact claim, the acceptance conditions and the relevant paths or diff. It starts in a fresh context. Its definition blocks the Write, Edit, NotebookEdit, Agent and Workflow tools. It keeps Bash so it can run checks. That means "do not edit" is an instruction, not something the harness enforces. The plan-verifier is stricter: it only has Read, Glob and Grep. The verifier returns one verdict:

- **CONFIRMED:** every acceptance condition has evidence produced in that session.
- **REFUTED:** at least one reproducible finding of priority P0 to P2 breaks the claim. P3 and P4 items are advisories and cannot cause REFUTED on their own.
- **INCONCLUSIVE:** evidence or environment is missing.

The main session then decides what to do with each finding: fix it, defer it, or reject it with evidence. The verifier is told never to fix anything.

### What I counted

I searched all 1,061 session logs on my machine for subagent calls of type `verifier` or `plan-verifier` and read the verdict word from each subagent's final message. The parser looks for an explicit `Verdict:` label first, then the opening, then the first 400 characters.

| Role | Verdict | Calls |
| --- | --- | --- |
| verifier | CONFIRMED | 186 |
| verifier | REFUTED | 150 |
| verifier | INCONCLUSIVE | 2 |
| verifier | no verdict word found | 30 |
| plan-verifier | REVISE | 76 |
| plan-verifier | READY | 18 |
| plan-verifier | no verdict word found | 12 |

Of the 338 verifier calls with a readable verdict, 150 (44%) were REFUTED. The model that actually ran: 315 verifier calls on Claude Opus 5.5 and 53 on Claude Sonnet 5.5; all 106 plan-verifier calls on Opus 5.5.

For the 150 rejections, I asked five Opus subagents (30 cases each) to read what the main session did next. A sixth looked for the opposite error: a CONFIRMED that was later shown wrong on the same artifact.

| After a REFUTED, the main session... | Count |
| --- | --- |
| fixed the findings | 139 |
| fixed some, rejected or deferred others with a reason | 6 |
| rejected or knowingly kept the issue | 3 |
| handed the fix to another session | 1 |
| unclear | 1 |

| How did the rejection end? | Count |
| --- | --- |
| Fixed, then a later verifier on the same artifact returned CONFIRMED | 99 |
| Main session accepted the finding, but no later CONFIRMED (for at least 9 of these the only evidence is the main session saying it fixed the issue; some were re-checked and failed again) | 47 |
| Left unfixed by my decision (pre-existing, outside this round, or a stated exception) | 3 |
| Handed to another session | 1 |

The subagents also labelled each finding as real, not real or unknown. I did not use that label for the table. In my hand check of 6 cases labelled unknown, the main session had fixed 5 of them, saying in 3 that the finding was real. The subagents labelled the same situation real elsewhere. So the table uses only what the main session did and whether a later CONFIRMED came on the same artifact. Only the first row (99) rests on a later CONFIRMED; the second row (47) rests on the main session's own judgment.

99 of the 150 rejections were followed by a CONFIRMED on the same artifact in the same session. 51 never reached a later CONFIRMED, 46 of them after a fix; some of those were re-checked and failed again. Counted from each rejection up to the first CONFIRMED, most chains closed in 2 verifier calls (65 cases), and the longest took 6. A chain with several rejections contributes one count per rejection, so these numbers are not independent chains.

### What slipped through

Of 130 candidate pairs (a CONFIRMED followed later in the same session by a REFUTED), 117 were about different artifacts. Among the 13 same-artifact pairs, the classifier marked 3 as missed defects: one high, one medium and one low confidence.

The high-confidence one I checked in git myself. An upgrade lesson told the engineer: when the plan shows a "no API key" warning, set the key and then answer `y`. The script had already read its config before that prompt, so following the lesson would deploy the new version and then stop at the API-key check. A batch verifier had CONFIRMED that lesson. A later, wider verification flagged the same sentence as a pre-existing P2, and the fix (answer `n`, set the key, re-run) was committed on 2026-10-21.

## Lessons and trade-offs

### A rejection usually led to a fix, which is not the same as being right

For 99 of the 150 rejections, the fix was re-checked and passed. The main session accepted 47 more findings without a passing re-check. In this sample, I acted on a REFUTED far more often than I argued with it.

That is a count of what I did, not a measure of how often the verdict was correct. I did not separate two questions for the 147 rejections I acted on: does the reported defect exist, and does it break the exact acceptance claim I submitted? The pinned [verifier rubric](https://github.com/Nanako0129/pilotfish/blob/v1.5.0/templates/agents/verifier.md) asks for a reproducible issue that blocks the claim, so a real but unrelated defect could still have produced a wrong REFUTED. A fix, or a later CONFIRMED from another model call, shows that I changed something and a verifier was then satisfied. It does not show that the first rejection was justified, so I do not treat those counts as an accuracy rate.

I did read the 3 findings I left unfixed against the verifier's own reports. In all 3, the report says a stated acceptance condition failed. Two were P2 failures on a site check: release numbers visible and a console error on software-course pages, and an admin page returning HTTP 500 that was already broken before the release. The third was a real network ID in lesson captions, which I allowed as a stated exception. So these were not out-of-scope advisories under the written claim. I overrode them because I judged the condition out of scope for that release or accepted an exception, and the verifier could not know that. I did not check whether the other 147 findings were this clear.

### The errors it caught were ordinary

The classifiers' labels repeat: a claim with no source behind it, a rewrite that silently dropped or added a fact, a step that contradicts what the script does, a missing data-loss warning, a misread number, a quiz item that leaks its answer. None of these show up when the agent that did the work says it is done.

### A CONFIRMED was not a guarantee, even with the evidence in front of it

The upgrade step was inside that verifier's brief, and its log shows it read the lesson and the relevant lines of the install script. It still confirmed. A later, wider check caught it. Reading the right evidence did not mean it drew the right conclusion.

### The re-check is part of the cost

Of the 99 rejections that ended in a CONFIRMED, 65 passed on the next verifier call; some took four to six. A third of rejections (51) never reached a CONFIRMED. If I want the outcome table to mean something, the fix has to be re-checked until it passes.

### The main session still decides

Ten rejections were partly or wholly left unfixed for stated reasons such as scope or a deliberate exception, and one fix was rolled back. Treating every REFUTED as an order would have been wrong in some of those cases.

## Course connections

Lecture 15 frames a grader by its [two error directions](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#a-grader-can-make-two-different-mistakes) (PDF page 8): accepting an invalid solution and rejecting a valid one. My verifier is a grader in that sense. I did not measure false rejections. The 3 findings I did not act on each broke a written acceptance condition and were overridden by my own scope or exception call, and I did not test whether the other 147 rejections were justified against the exact claim. The missed upgrade step is a false acceptance. Unlike the lecture's SWE-bench example, where the grader's tests did not cover a requirement, this requirement was in scope and the verifier read the relevant script; it still judged wrongly. The concept page's advice to [evaluate the criterion and evidence, not just the strictness of the grader](../concepts/grader-design-and-evidence.md#distinguish-the-graders-two-error-directions) matches what I see. The useful property was that its rejections were reproducible, not that it rejected often.

The verifier is also closer to [Agent-as-a-Judge](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#agent-as-a-judge-let-the-evaluator-gather-evidence) (PDF pages 64 to 66) than to a judge reading a summary: it opens files, runs scripts and diffs commits before deciding. My interpretation, not the lecture's claim, is that this is why its findings came with evidence I could check. The wiki's Lecture 15 note adds that giving a judge tools does not guarantee it verifies every requirement correctly, which is what the missed upgrade step shows.

The Lecture 15 note's [practical extension on validating a judge](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#practical-extension-validate-a-judge-before-using-it-as-a-gate), a proposed workflow rather than a slide claim, asks for human reference judgments. I did not have those. My outcome table rests on later re-checks, which are themselves model judgments, plus my hand checks.

For a different angle on the same idea, [Gates that keep coding agents from grading their own work](agent-pipeline-verification-gates.md) describes gate design inside a multi-agent development pipeline. It reports another author's figure that adversarial rounds overturned about 37% of examined conclusions. This note instead counts one person's verifier verdicts over five weeks and follows each rejection to its outcome.

## Limits and open questions

- **One person, one setup, mostly documentation.** These rates describe my sessions between 2026-10-13 and 2026-11-17, not verifiers in general, and not code-heavy work.
- **Selection.** The orchestration rules I run call a verifier mainly for risky or substantive work, so the rejection rate is for that work, not for everything the agents did.
- **Model-judged labels.** Verdict words were parsed by script; the follow-up classification was done by Opus subagents. I checked 19 distinct cases by hand: 2 picked first, then 18 drawn at random, 6 each from the cases the subagents labelled real with a later CONFIRMED, real without one, and unknown (one random draw repeated an earlier case). One of the first 2 was mislabeled (a hand-off recorded as a rejection) and is corrected above; after that, what the main session did matched the logs in every case. The real-or-unknown label was inconsistent, so the table does not use it.
- **Rejection accuracy is not established.** Fixes and later CONFIRMED verdicts show what I did next, not that each REFUTED was justified against its exact claim. I checked that only for the 3 findings I left unfixed. A reviewer-style check of that kind on all 150 would be needed to say how often a rejection was wrong.
- **The missed-defect count is a floor.** A miss is only visible when something checked the same artifact again. I cannot estimate how many CONFIRMED results were wrong and never re-examined.
- **No baseline.** I did not run the same work without a verifier, so I cannot say how many of these errors would have reached readers anyway.
- **Mixed models.** Most calls ran on Opus and some on Sonnet; the sample is too uneven to compare them.
- **Open question:** would a small set of human-labelled verdicts, as the wiki's Lecture 15 note suggests, find false rejections that my re-checks did not?
