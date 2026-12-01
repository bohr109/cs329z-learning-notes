# What a separate plan reviewer asked me to change before any code existed, in 94 reviews of my own plans

**Contributor:** [@waynehacking8](https://github.com/waynehacking8)

**Source type:** Personal experience, with counts taken from my own Claude Code session logs.

**Evidence basis:** 106 `plan-verifier` subagent calls in 15 of my sessions between 2026-10-13 and 2026-11-16, 94 of them with a readable verdict. I read the 76 REVISE reports: 59 in full (119 blockers) and 17 cut off at 6,000 characters in my extraction (77 more blockers, partly visible). The original transcripts for those 17 could not be recovered. Claude Sonnet 5.5 subagents assigned each blocker one of six types (four batches) and grouped the calls into plan threads (one run). I checked 36 type labels and 8 thread groupings against the raw reports by hand. The logs are private and mostly concern internal training material, so readers cannot re-run the counts. The `plan-verifier` role definition and the orchestration rules mentioned below are not mine; they come from [Pilotfish v1.5.0](https://github.com/Nanako0129/pilotfish/tree/v1.5.0) by Nanako0129, which I installed.

**Course connections:** [Lecture 6: plan first, ReWOO and LLMCompiler](../lectures/06-agent-design-patterns-and-scaffolds.md#plan-first-rewoo-and-llmcompiler); [Lecture 15: a grader can make two different mistakes](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#a-grader-can-make-two-different-mistakes).

## Case and context

I use Claude Code with one main session that writes a plan and subagents that carry it out. Before a plan is approved, a fresh `plan-verifier` subagent reads it and returns READY or REVISE. It has only Read, Glob and Grep, so it can open the repository but cannot run anything or change anything. A REVISE is a set of blocks that each start with `Blocker:`, with the file and line that show the problem and the smallest change that would clear it.

[My earlier note on verifier rejections](verifier-agent-rejections-and-misses.md) counted these 106 calls and then followed the rejections of the verifier that runs after implementation. It did not read what the plan reviews said. This note answers the question I posted in [Issue #167](https://github.com/bohr109/cs329z-learning-notes/issues/167). **When a separate agent reviews a plan before implementation, what kinds of defects does it find, and how many review rounds does a plan need?**

These plans are not the run-time plans of ReWOO or LLMCompiler. I write each plan as a document, a reviewer reads it, and I approve it before any subagent edits code. Most of the plans cover an internal training site and its deployment. Examples are a login change, a rollout to a dev cluster, a hardening pass and a release script.

## Approach and evidence

### What I counted

I took the 106 `plan-verifier` calls from the same session search as the earlier note and read each reviewer's final message.

| Verdict | Calls |
| --- | --- |
| REVISE | 76 |
| READY | 18 |
| empty or no verdict word | 12 |

The 12 calls with no verdict ended with an empty message or a one-line comment, so I cannot say what the reviewer concluded. Of the 94 calls with a verdict, 76 (81%) were REVISE.

### Blocker types

A REVISE report lists blockers. I gave every blocker one type, using these definitions:

- **A, a check that cannot detect failure:** an acceptance step would pass when the work is wrong, or cannot pass when the work is right.
- **B, not executable as written:** a step needs a prerequisite, tool, permission, ordering or environment fact that is missing.
- **C, wrong or unsupported fact:** a claim in the plan is false, stale or has no evidence.
- **D, internal conflict:** two parts of the plan contradict each other.
- **E, missing gate:** a required review or approval step is missing, unfinished or out of order.
- **F, scope gap:** the plan leaves out a surface, case, owner, budget or rollback.

Claude Sonnet 5.5 subagents assigned the types, in four batches of 19 reports. I then drew 6 blockers per type A to F with a fixed seed from the complete reports and compared each label with the raw text. In 32 of the 36, I agreed with the label. In 4, the blocker fit a different type, or none of the six, about as well as the one it had. No label was clearly wrong, but I read each one with the label in view, so this bounds the error rate only loosely. The 4 show that the types overlap, so I do not treat small differences between types as meaningful.

| Type | Blockers (59 complete reports) | Reports with at least one |
| --- | --- | --- |
| A, check cannot detect failure | 34 | 28 |
| B, not executable as written | 25 | 21 |
| F, scope gap | 24 | 20 |
| D, internal conflict | 19 | 16 |
| E, missing gate | 8 | 8 |
| C, wrong or unsupported fact | 7 | 7 |
| other | 2 | 2 |
| Total | 119 | 59 |

I leave out the 17 cut-off reports from this table. The blockers after the cut are missing, so mixing them in would undercount some types. Across all 76 reports the classifier recorded 196 blockers visible in the text: B 46, A 45, F 43, D 28, C 17, E 13, other 4. A and B swap places there, which is another reason not to rank types closely.

### Rounds per plan

The same plan is often reviewed more than once, so I grouped the 106 calls into plan threads. A thread is a run of reviews of the same plan or slice. I grouped by the plan path, the slice name and the earlier blockers quoted in each review request. I checked 8 threads against the prompts, and all 8 were grouped correctly. This gave 43 threads of 1 to 4 calls each. A later check of the grouping found one thread that I had split in two, because it continued in a second session. I merged it and recounted.

| Thread outcome | Threads |
| --- | --- |
| first review READY | 3 |
| READY in round 2 | 6 |
| READY in round 3 | 9 |
| last review still REVISE (1 to 4 reviews) | 20 |
| only empty or no-verdict reviews | 5 |

## Lessons and trade-offs

### Half of the blockers were about whether the plan could be checked or carried out

Types A and B together are 59 of 119 blockers, 50%. Few blockers (7 of 119) were typed as a wrong, stale or unsupported fact. The A and B blockers said the acceptance step would not prove the idea, or that the step could not be run on the real setup. One acceptance step expected an HTTP 400 for an uppercase id. The unit-test database stub compared ids case-sensitively, so a correct build would return 404. A check for 404 would pass for any implementation. Another plan promised to roll back by moving the dev environment to the previous image. The previous image's migration runner refuses to start against a newer database, so the rollback could not have worked through the deploy tool the plan named.

I did not measure how many of these a careful read by me would have caught. They are the kind of problem that needs the repository open next to the plan, which leads to the next point.

### The reviews cited files, as the role definition requires

The role definition asks for an Evidence field with a file and line or an explicit evidence gap. The classifier labelled 116 of the 119 blockers as citing a file path, a line or a command output, and 3 as resting on the plan text or an explicit evidence gap. I did not separate citations of the plan file from citations of the code, so the number suggests that the reviewers followed the format. I did not hand-check these labels. It does not show that each blocker was checked against running code.

### A plan seldom passed on the first review

Of 38 threads with at least one verdict, 3 passed first time. 35 started with a REVISE, and 15 of those reached READY by the third review. The other 20 ended on REVISE. That is a count of reviewer verdicts on my plans, and it depends on how I write plans and how strict this reviewer's definition of a blocker is. The role definition allows REVISE only for P0 to P2 defects. These are defects that make a unit unsafe, unexecutable, ownership-conflicting, prerequisite-blocked, or unable to prove its outcome. A first-review pass needs a plan with none of them.

### A thread that ends on REVISE is not a failed plan

The orchestration rules I installed from Pilotfish say that after two REVISE verdicts on the same plan I stop resubmitting it. I decide each blocker as fix, defer or reject, narrow or split the plan, and allow one closing review. The 20 threads that ended on REVISE are consistent with that rule. The rule also caps most threads at about three reviews, so this table shows almost no plan that needed more than three rounds. Only one thread has four reviews. I did not trace what I did after the last review in each one. I cannot say how many of those plans were approved, narrowed or dropped.

### A few blockers held my plans to the process I had installed

Of the 6 type E blockers I read by hand, 5 say the plan covers security-sensitive work but has no completed security review, which the same Pilotfish rules require before approval. The role definition tells the reviewer to check for it. I read that as the reviewer holding my plan to the process I had installed.

## Course connections

[Lecture 6](../lectures/06-agent-design-patterns-and-scaffolds.md#plan-first-rewoo-and-llmcompiler) describes plan-first agents, where a planner writes the steps before the tools run. In my setup the plan is a document that another agent checks and I approve before any step runs. My interpretation, not the lecture's claim, is that the plan-first pattern gives a place to put a review. I suspect the review pays off mostly where the acceptance step and the environment are concrete enough to check, but I did not test that.

[Lecture 15](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#a-grader-can-make-two-different-mistakes) separates accepting a bad solution from rejecting a good one. My data can show the second direction only weakly. A REVISE is a request for a change, and I did not check each blocker for whether the request was needed. It cannot show the first direction at all, because I did not follow plans that got READY to see whether they went wrong later.

For the gate after implementation, see [What a separate verifier agent rejected, and what it missed](verifier-agent-rejections-and-misses.md). [Gates that keep coding agents from grading their own work](agent-pipeline-verification-gates.md) describes gates in a pipeline design. [Choosing a fixed workflow over a plan-first agent in production customer service](choosing-fixed-workflow-over-plan-first-agent.md) describes choosing a code-defined workflow instead of implementing a runtime planner. This note examines reviewing an implementation-plan document before execution.

## Limits and open questions

- **One person, one setup.** These are my plans between 2026-10-13 and 2026-11-16, mostly for an internal training site and its deployment, reviewed by one role definition on one model family. They say nothing about plan review in general.
- **Selection.** I call a plan reviewer for large or risky work under my orchestration rules, so the REVISE rate is for those plans, not for plans in general.
- **Truncated reports.** 17 of the 76 REVISE reports are cut at 6,000 characters in my extraction. The blockers after the cut are missing, so the 119 blockers are a floor for the whole set and the type counts describe only the 59 complete reports.
- **Model-judged labels.** The types and thread groupings come from subagents. I checked 36 type labels (4 borderline) and 8 groupings by hand. The other labels are unchecked.
- **Rejection accuracy is not established.** I did not test whether each blocker was justified. A blocker I accepted and fixed shows what I did, not that it was right. A reviewer-style check by someone else on a sample of blockers would be needed to say how many were unnecessary.
- **READY is not verified.** I did not pair READY plans with what happened during implementation, so I cannot say whether a READY plan was sound.
- **After the last REVISE.** I did not follow what I did next in the 20 threads that ended on REVISE.
- **Open question:** would a human reviewer reading the same plans raise the same blockers, and would the plans that got READY have gone as well with no review?
