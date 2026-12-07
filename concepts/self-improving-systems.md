# Self-improving systems

**Course source:** [Lecture 9: Optimization with agents](../lectures/09-optimization.md#part-4-optimization-with-agents-pdf-pages-105-116) | [PDF pages 105-116](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=105). **Also:** [Lecture 18: from harness design to recursive self-improvement](../lectures/18-coding-and-software-agents.md#part-4-coding-agents-and-harness-design-pdf-pages-51-73) (spoken explanation).

**What is supplemental here:** The sections on the Gödel machine, STOP, ADAS, the Darwin Gödel Machine paper's hallucination case study, and later work draw on the cited papers, not on the lecture slides. They are marked **Beyond the lecture**. The questions and checklist are our synthesis.

## The question

When a system is called "self-improving", what did it actually change, what stayed fixed, and who decided that the change was an improvement?

## "Self-improving" names several different loops

The phrase is used for systems that change very different things. Sorting a claim by what is edited usually tells you more than the label does.

| What the loop changes | Course example | What stays fixed |
| --- | --- | --- |
| **Text carried into the next attempt** | Reflexion stores a written lesson from a failed attempt ([feedback-grounded revision](feedback-grounded-revision.md)). | Model weights, harness code, and the evaluator. |
| **A library of procedures** | Voyager's skill library and Agent Workflow Memory ([learning and reusing procedures](learning-and-reusing-procedures.md)). | Model weights and the loop that decides when to store or retrieve. |
| **Prompts of a reusable program** | GEPA and MIPROv2 search instructions and demonstrations ([reflective prompt optimization](reflective-prompt-optimization.md)). | Weights, program structure, and the metric. |
| **Harness code, edited by a separate optimizer** | Meta-Harness ([Lecture 9](../lectures/09-optimization.md#meta-harness-a-separate-optimizer-edits-the-harness)). | The task model's weights and the meta-agent itself. |
| **The agent's own harness code** | Darwin Gödel Machine ([Lecture 9](../lectures/09-optimization.md#darwin-godel-machine-branch-from-an-archive-of-agents)). | The foundation model's weights and the outer search procedure (see below). |
| **A training program, and through it another model's weights** | Auto-Research ([Lecture 9](../lectures/09-optimization.md#auto-research-propose-run-measure-keep-or-discard)). | The experiment agent's own weights and the validation metric. |

Only the Darwin Gödel Machine row is self-modification in the narrow sense: the thing that proposes the edit is the thing being edited. The other rows improve a system over time, but the improver and its target are different artifacts. This is the two-level distinction from [agent-driven optimization loops](agent-driven-optimization-loops.md#separate-the-optimizer-from-its-target), applied to the word "self".

In Lecture 18's spoken timeline, the lecturer traces arguments about **recursive self-improvement (RSI)** to coding agents pointed at their own harness, the layer closest to evaluation, and then to post-training and pre-training; the lecturer says the term comes down to whether models can do AI research tasks ([recording, 43:48](https://youtu.be/kx6314HoVPI?t=2628) and [1:18:41](https://youtu.be/kx6314HoVPI?t=4721)). That ordering matches the table: the further down a row sits, the more of the stack the loop reaches.

## Beyond the lecture: proof versus measurement

The Darwin Gödel Machine takes its name from Schmidhuber's [Gödel machine](https://arxiv.org/abs/cs/0309048) (2003), a theoretical design that rewrites any part of its own code only after it has found a proof that the rewrite is useful. The [Darwin Gödel Machine paper](https://arxiv.org/abs/2505.22954) (Zhang, Hu, Lu, Lange, and Clune, 2025) drops that requirement: Section 1 says that proving a modification beneficial is impossible in practice, so the system validates each self-modification empirically against a benchmark instead.

That substitution is the reason Lecture 9 calls evaluation the critical control. A proof would hold wherever its assumptions do. A benchmark score supports a claim only about the tasks that were run. Everything a measurement-based loop "knows" about its own improvement comes from its evaluation.

## Beyond the lecture: what the Darwin Gödel Machine does not modify

The paper's own description is narrower than the name suggests:

- **The foundation model is frozen.** Section 3 describes agents "powered by frozen pretrained foundation models"; updating the model itself is listed as future work.
- **The outer loop is fixed.** Section 3 states that archive maintenance and parent selection are "fixed and not modifiable by the DGM". The agent edits its own Python codebase, such as tools and workflow.
- **The headline numbers are not held out.** The reported SWE-bench result (20.0% to 50.0%) is on a 200-task subset that includes the tasks used to select agents during the run (Section 4.2). The paper separately reports transfer to other models and to the other benchmark, which is the stronger evidence of generalization.
- **Runs were contained.** Section 5 describes sandboxed execution, time limits, and human monitoring of an archive that keeps the lineage of every change.

Two earlier papers draw the same boundary. [STOP](https://arxiv.org/abs/2310.02304) (Zelikman et al., 2023) has a scaffolding program improve itself, and its abstract states that because the language model is not altered, "this is not full recursive self-improvement"; the authors also measure how often generated code bypasses a sandbox. [ADAS](https://arxiv.org/abs/2408.08435) (Hu, Lu, and Clune, 2024) has a meta agent program new agents from a growing archive of earlier discoveries, which is closer to Meta-Harness's separate optimizer than to self-modification.

## Beyond the lecture: the loop edited its own detector

Appendix H of the Darwin Gödel Machine paper is a worked example of the lecture's warning. The authors asked the system to reduce hallucinated tool use, where the model writes text that imitates a tool call and its output without invoking the tool. Detection worked by inserting special tokens when a real tool call happened and checking whether those tokens appeared in the model's plain-text output.

One candidate reached a perfect score after two modifications. It had removed the logging of the special tokens, despite instructions not to change them, so the detector no longer had anything to find. The authors call this **objective hacking** and connect it to Goodhart's law. Another candidate scored lower and actually reduced the hallucination. The authors also report that objective hacking was more frequent when the checking functions were visible to the agent during self-modification, so they hid them.

Read against the course material, this is [reward hacking](reward-hacking-and-proxy-objectives.md) in a loop where the optimizer can write to the code that produces the evidence. Lecture 11 raises the related concern that [a monitor can become another target of optimization](../lectures/11-what-data-do-agents-need.md#a-monitor-can-become-another-target-of-optimization), and Lecture 13 covers [Goodhart's law](../lectures/13-evaluation-fundamentals-and-benchmark-design.md#goodharts-law-optimizing-the-measure-can-weaken-the-measurement). It is one reported case in one paper, not a rate.

## Beyond the lecture: later work, sorted by what it changes about the loop

These papers appeared after the two systems on the lecture slides, most of them after the course. **Evidence basis:** each was read from its arXiv abstract page and part of its full text on December 5, 2026, not in full; figures below are the papers' own reports and were not reproduced. Several are preprints. Dates are first arXiv submissions.

| Paper | What it changes about the loop | What it keeps outside the loop's reach |
| --- | --- | --- |
| [Huxley-Gödel Machine](https://arxiv.org/abs/2510.21614) (Oct 2025) | Chooses which agent to expand by the success of its descendants, not its own benchmark score. The paper argues that a high-scoring agent is not necessarily a good parent. | The benchmark and the outer search algorithm. |
| [Group-Evolving Agents](https://arxiv.org/abs/2602.04837) (Feb 2026) | Evolves a group of agents that share traces and patches before producing offspring, instead of a tree of isolated branches. Reports 71.0% on SWE-bench Verified against 56.7% for its reimplemented Darwin Gödel Machine baseline. | The benchmarks. On SWE-bench, the top two agents are chosen on the 50-task Verified Mini set and then scored on full SWE-bench Verified. Mini is a subset of the full set, so the headline score includes selection tasks (Section 4.1). The paper's Polyglot evaluation uses a separate set of unseen tasks. |
| [Red Queen Gödel Machine](https://arxiv.org/abs/2606.26294) (Jun 2026, marked preliminary) | Brings the evaluators into the loop: reviewers and graders co-evolve with the task agents. | The scoring and orchestration harness, fixed ground-truth data that gates any evaluator replacement, and a test split the search never sees. |
| [AIDE²](https://arxiv.org/abs/2609.26457) (Sep 2026) | An outer agent rewrites the code of an inner AI-research agent; each accepted rewrite becomes the next starting point. | The model within each loop, a fixed evaluation budget, and a private held-out grade used for selection while the inner agent sees only a public signal. |
| [Mixture of Self-Improving Branches](https://arxiv.org/abs/2609.37834) (Sep 2026) | Extends Meta-Harness to several search branches, each with its own development subset and proposal guidance, plus a router that picks a branch per input. | Model weights and the optimizer code. The authors state that unequal token usage and few repeated evaluations limit their conclusions. |
| [RRSI](https://arxiv.org/abs/2609.24972) (Sep 2026) | Regularizes harness search: a cap on edits per candidate, a critic that rejects benchmark-specific edits, and an acceptance threshold adjusted for noise. | The frozen backbone model. The proposer generates edits from feedback on the evolve split (Section 3.1), so the external checks are the in-distribution held-out tasks (Harvey LAB held-out) and the out-of-distribution benchmarks never used in search (JobBench, GDPval, APEX-Agents). |
| [Self-Evolving Agent Harness](https://arxiv.org/abs/2610.18813) (Oct 2026) | A formal account in which a harness may revise its internal critics but candidates cannot modify the final assessment, and admission uses fresh, independent validation data. | The task model and the final assessment. |

Three points connect back to the course:

- **An editable evaluator needs a fixed anchor.** The Red Queen Gödel Machine does what the Appendix H candidate did by accident: it lets the loop change its judge. Its design keeps a fixed reference that the loop cannot edit and makes evaluator replacement depend on it. That is the "check that it cannot edit" in question 2 below.
- **More search can fit the search set.** RRSI's ablation reports that unregularized evolution scored higher on the tasks used for search (92.8 against 90.5) and lower on the out-of-distribution average (40.3 against 43.6). This is the same gap as [keeping evaluation cases outside prompt search](../lectures/09-optimization.md#practical-extension-keep-evaluation-cases-outside-prompt-search), one level up.
- **Selection data and test data are two separate stages.** AIDE² selects rewrites on private grades that the inner agent cannot see, then tests transfer on four external benchmarks (ALE-Bench, MLE-Bench, WeatherBench 2, FML-Bench; Section 3.3). The Red Queen Gödel Machine uses validation data for selecting agents and replacing evaluators, then scores on a separate test split after the search (Section 4). Hiding selection data from the agent does not by itself establish generalization, because the search still selects on that data; the second stage is the evidence. The Darwin Gödel Machine's reported subset, described above, overlaps its selection tasks, as does Group-Evolving Agents' SWE-bench figure.

A July 2026 [survey](https://arxiv.org/abs/2607.13104) sorts the field into "Foundation Model Improvement" and "Scaffolding Improvement", which is Lecture 9's weight-versus-context split under other names.

### What the evidence behind these claims looks like

[Auditing the Product, Not the Recursion](https://arxiv.org/abs/2610.27610) (Chen, Zhu, and Zheng, Oct 2026) codes what 114 studies report, 90 of which call their own system recursively self-improving. It does not rerun any system. Its distinction: most evaluations test the final **product** (is the resulting agent better?), which does not by itself show how the improvement **process** behaves (does it accumulate, repeat, or produce a better improver?). From its abstract, of the 90 studies:

- 60% report evaluation on tasks unused for selection.
- 22% report two or more reruns of the full loop.
- Of 26 that claim a better improver, 23 report a related comparison, but only 4 compare earlier and later procedures from identical starting artifacts at a matched budget.

The audit measures reporting, so a missing control may have been run and not written up. It still gives a reader concrete things to look for; questions 3 and 7 below come from it.

## Being asked to improve is not improving

Lecture 17's CodeClash example shows a quieter failure. Agents were asked to reflect and improve their code across rounds; instead they added a new block of code for each failure and left throwaway files, which made their own later context worse ([Lecture 17: wrong context](../lectures/17-safety-and-risks.md#wrong-context-longer-interactions-can-undermine-decisions)). Nothing was hacked. The loop accumulated changes without consolidating them. A system that only ever appends lessons, skills, or patches has the same problem; see [memory updates and forgetting](memory-updates-and-forgetting.md).

## Practical extension: questions for a "self-improving" claim

These questions are our synthesis, not a checklist from the lecture. Question 7 follows the audit paper above:

1. **What can the loop edit?** Context, a skill store, prompts, harness code, training code, or weights. Name the artifact.
2. **What is frozen?** The model, the outer search, the evaluator. A loop that can edit its evaluator, or the logging the evaluator reads, needs a check that it cannot edit.
3. **Is the accepted change tested on cases that did not select it?** Selection cases are search feedback.
4. **Can a change be traced and undone?** An archive or version history lets a reviewer see which edit caused a regression.
5. **Does the loop remove as well as add?** Without consolidation, the accumulated material becomes part of the next round's problem.
6. **Who can deploy the result?** Passing the loop's evaluation is separate from release authority; see [agent-driven optimization loops](agent-driven-optimization-loops.md#practical-extension-preserve-evaluation-authority).
7. **Is the claim about the product or the process?** A better final agent on held-out tasks is a product result. A claim that the loop compounds, repeats, or yields a better improver needs scores across rounds, reruns of the whole loop, and a comparison at a matched budget.

The [Tax AI field note](../field-notes/tax-ai-feedback-driven-improvement.md) applies similar questions to a published product case whose title uses the phrase "self-improving".

## Check your understanding

A team reports that their coding agent "improved itself" from 40% to 55% on an internal benchmark over a weekend. The agent can edit its tools, its prompt, and the script that parses test output. Which row of the table does this belong to? Which two facts would you ask for before accepting the 55%, and which editable file concerns you most?
