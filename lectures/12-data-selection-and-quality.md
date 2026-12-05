# Lecture 12: Data Selection & Quality

**Course material:** [Lecture 12 slides][lecture-slides] | [Lecture recording][lecture-video] | [Course schedule](https://cs329z.stanford.edu/)

**Reading time:** about 35 minutes. **Helpful first:** [Lecture 11: What Data Do Agents Need?](11-what-data-do-agents-need.md).

The five study parts follow the [lecture roadmap on PDF page 4](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=4): motivation, which tasks are worth training on, which trajectories are worth imitating, more data versus better data, and takeaways. All five parts are drafted below.

Related reading: [Lecture 11: What Data Do Agents Need?](11-what-data-do-agents-need.md); [Lecture 9: Optimization](09-optimization.md); [agent trajectories and loss masking](../concepts/agent-trajectories-and-loss-masking.md); [verifiable tasks and environment synthesis](../concepts/verifiable-tasks-and-environment-synthesis.md).

Lecture 12 concept guides: [task difficulty and adaptive curricula](../concepts/task-difficulty-and-adaptive-curricula.md); [trajectory quality and segment selection](../concepts/trajectory-quality-and-segment-selection.md); [learning from failed trajectories](../concepts/learning-from-failed-trajectories.md); [data curation, scale, and diversity](../concepts/data-curation-scale-and-diversity.md).

<details>
<summary>How this page cites sources</summary>

The recording title says “Lecture 11.” This note follows the course slide numbering.

Slide links below use PDF page numbers.

</details>

## Part 1: Motivation (PDF pages 5-12)

### From generating data to deciding what to keep

Lecture 11 explained how to collect or generate tasks, environments, and recorded agent attempts. This lecture asks what should survive into training. Its starting point is that making tasks and trajectories has become relatively cheap; deciding which ones are useful remains difficult ([PDF page 6](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=6)). A large collection can contain broken tasks, misleading successes, repeated examples, and attempts the current model cannot learn much from.

Selection therefore depends on the learning objective. An attempt that is unsuitable as a demonstration of successful problem-solving may still teach something useful about how an environment behaves.

### CWM: why keep failed attempts?

The [CWM example on PDF page 7](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=7) describes three million agent trajectories collected from 10.2 thousand Docker images covering 3.15 thousand repositories. It highlights two selection decisions:

- **Remove near-duplicates:** within each repository, retained trajectories have pairwise Jaccard similarity below 0.5. Jaccard similarity measures overlap between sets: intersection size divided by union size. The slide gives the threshold without specifying here how trajectories are represented as sets, so it should not be read as a general-purpose recipe for comparing traces.
- **Keep failed attempts:** CWM aims to learn a world model of code environments, so it does not filter trajectories by task success. A world model learns how an environment responds to actions; a failed attempt can still contain useful action-and-observation pairs.

The key question is **what the data teaches**, not simply whether the run ended in success. Keeping failures for a world model does not mean every failed trajectory should be imitated as a successful agent procedure. Part 3 examines how failures can be used in behavior training.

### Selection happens at several stages

The [pipeline on PDF page 8](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=8) follows data from candidate tasks to the final training mixture:

| Stage | What we are deciding |
| --- | --- |
| **Candidate tasks to valid tasks** | Does the task work, and does its success check judge the requested outcome fairly? |
| **Valid tasks to learnable tasks** | Can this model obtain useful learning signals from attempts at the task? |
| **Rollouts to retained trajectories** | Which recorded attempts, or parts of attempts, are worth learning from? |
| **Retained trajectories to training mix** | How should we balance quality, quantity, and coverage across sources? |

A **rollout** is one attempt at a task; its **trajectory** is the recorded sequence of agent outputs, actions, and observations. Filtering tasks changes where the model practices. Filtering trajectories changes which behavior we show it. These are related decisions, but they operate on different objects.

### Two selection targets: demonstrations for SFT and tasks for RL

The [comparison on PDF page 9](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=9) connects those objects to two training approaches:

| | Trajectories for supervised fine-tuning (SFT) | Tasks and environments for reinforcement learning (RL) |
| --- | --- | --- |
| What we select | Recorded attempts containing model outputs, actions, and tool observations. | A task, a runnable sandbox, and a mechanism for verifying success. |
| How learning works | The model learns to predict demonstrated outputs given the preceding context. | The model makes new attempts and uses rewards to adjust its behavior. |
| Selection question | Is this behavior worth teaching the model to imitate? | Is this a valid practice task with useful feedback for this model? |

An intuitive comparison is choosing worked examples versus choosing practice exercises. A polished example can help imitation; a practice exercise needs a trustworthy way to judge the learner's attempt. Environments can also generate trajectories for later SFT, so the two resources can feed each other. See [Lecture 11, Part 2](11-what-data-do-agents-need.md#part-2-types-of-agent-data-pdf-pages-12-18) for the anatomy of each.

### Three ways training data can provide a poor signal

The lecture groups the problems into three categories ([PDF page 10](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=10)):

| Problem | Plain-language meaning | What later sections investigate |
| --- | --- | --- |
| **Wrong signal** | A broken verifier or a hacked success rewards behavior that does not solve the intended task. | Task validity and checking how a successful trajectory reached its result. |
| **No signal** | Tasks are too easy or too hard for the current learning setup to distinguish better attempts from worse ones. | Difficulty selection and refreshing tasks as the model improves. |
| **Redundant signal** | Additional examples mostly repeat what the dataset already contains. | Diversity, coverage, and the marginal value of more data. |

The "no signal" category needs a training-method qualification. In group-relative RL, for example, attempts that all receive the same reward provide no reward-based preference within that group. This does not establish that easy tasks or failed attempts are useless under every objective. Part 2 develops this point through DAPO and task-difficulty filtering; CWM already illustrates why failures can matter under a different objective.

### Reading the post-training data comparison

The [OpenThoughts-Agent figure on PDF page 11](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=11) revisits the effect of post-training data. Its panels show SWE-bench Verified on a 100-task subset, Terminal-Bench 2.0, and an average over the reported benchmarks. The horizontal axis is dataset size; the vertical axis is measured performance.

To compare data choices, look at the same model size and approximately the same number of training traces. Different curves can reach different scores despite a comparable trace budget. The legend also distinguishes model sizes and harness settings, so comparing any two curves indiscriminately can mix multiple effects.

The motivation is that **trace count alone does not characterize a training dataset**. The figure supports examining data composition alongside scale; it does not prove that a particular selection rule will win for every model and environment.

### The question to carry into the rest of the lecture

The [closing motivation slide on PDF page 12](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=12) sets up an apparent tension: LIMI reports strong results from 78 curated trajectories compared with a 10,000-example alternative, while Orchard finds that data scale can matter more than selection strategy. These are previews of different studies, not a controlled comparison between the two systems. Part 4 examines their settings and qualifications before drawing lessons about curation and scale.

**What to carry forward:** Select data against a learning objective. Check whether tasks are valid and informative, whether recorded behavior is worth learning from, and whether new examples add useful coverage. Success labels and dataset size each tell only part of that story.

**Learning check:** Why might CWM keep a failed trajectory that you would hesitate to use as an SFT demonstration of successful problem-solving? If an RL task produces only successful attempts from the current model, what additional information would you need before deciding it supplies a useful learning signal?

## Part 2: Which tasks are worth training on? (PDF pages 13-34)

### Task selection is a loop

The [overview on PDF page 14](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=14) organizes task selection into four steps:

1. **Remove broken or unreliable tasks.** Check whether the instructions and success criteria describe the same problem.
2. **Run tasks to check validity.** Confirm that the environment and verifier behave as intended.
3. **Keep tasks the model sometimes solves.** Select opportunities that provide useful contrast between better and worse attempts.
4. **Select again as the model improves.** Yesterday's useful practice may become too easy, and previously inaccessible tasks may become learnable.

The lecture develops these steps through SWE-bench Verified, APIGen and CodeMidas, DAPO and LEGO-RL, then WebRL. Validity comes first: a task that produces varied rewards is still harmful if those rewards judge the wrong thing.

### SWE-bench Verified: can a correct solution fail an unfair test?

The [example on PDF page 15](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=15) concerns an unused `copy` parameter in scikit-learn's `TfidfVectorizer`. The test expects an exact deprecation message, but that wording was decided in PR discussion that the agent does not receive. An agent could address the reported issue and still fail because it did not reproduce an unstated string.

This is a mismatch between the visible request and the hidden acceptance criteria. A fair verifier should accept solutions that satisfy the stated requirements, including legitimate implementations that differ from the reference patch.

The lecture describes a review by **93 Python developers of 1,699 randomly sampled SWE-bench problems**, with three annotators per problem and the highest-severity label retained ([PDF pages 16-17](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=16)). It reports:

- 38.3% flagged for underspecified problem statements.
- 61.1% flagged for unfair unit tests.
- 68.3% filtered out overall.

The categories overlap; their percentages should not be added. The [16% versus 33.2% GPT-4o comparison on PDF page 18](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=18) contrasts the original benchmark with SWE-bench Verified. It illustrates how task quality changes measured performance, not a training intervention that improved the same model on an unchanged test set. In training, the corresponding concern is that an unfair test can penalize acceptable behavior and supply a wrong reward.

**Spoken explanation.** Some quality criteria, such as acceptable code style, depend on the collection's goals. If a team uses such a rule, it should check whether reviewers or automated checks can apply it consistently across tasks. [Recording, 20:49](https://youtu.be/y2cwbmOy12U?t=1249)

### APIGen: automate several different checks

[APIGen on PDF page 19](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=19) generates query/function-call examples and verifies them in three stages:

| Check | Question it asks |
| --- | --- |
| **Format** | Does the proposed call conform to the required API format? |
| **Execution** | Can the proposed call actually execute? |
| **Semantic** | Do the call and its result satisfy the generated query's intent? |

A callable API request can still solve the wrong problem. Separating these checks prevents successful execution from being treated as sufficient evidence of correctness. The semantic stage uses an LLM judgment, so automated verification still depends on the quality of that judgment. This is an API-data example of the broader task-validation principle, not the same construction procedure as the coding environments that follow.

[![APIGen samples APIs and seed examples, generates query and function-call pairs, and checks format, execution, and semantics before retaining verified data](../resources/lecture-12/apigen-verification-pipeline.png)](../resources/lecture-12/apigen-verification-pipeline.png)

*Zuxin Liu et al., [APIGen, Figure 2, PDF page 3](https://arxiv.org/pdf/2406.18518v1#page=3), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped from the original paper and rasterized on an opaque white background; caption and surrounding text removed. This is the pipeline figure used on Lecture 12 PDF page 19.*

### CodeMidas: validate generated coding environments by running them

The [CodeMidas pipeline on PDF page 20](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=20) starts from source code, without requiring existing issues, PRs, commits, or tests. It designs a task, constructs tests using a reference implementation, checks execution consistency, and filters tasks after agent rollouts.

**Check what the task actually requires.** The [comparison on PDF page 21](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=21) returns to the exact-message problem. If a task requires raising `ValueError` for bad input but specifies no message wording, the slide's illustrative test checks the exception type rather than an unstated message. The example illustrates the paper's rule; it is not a quoted CodeMidas test case.

**Check the negative and positive controls.** Each task runs in six fresh containers ([PDF page 22](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=22)):

| Version under test | Expected result | What an unexpected result would suggest |
| --- | --- | --- |
| Starting task with no solution, twice | Both fail. | A task might pass without implementing the requested solution. |
| Task with the reference solution, four times | All pass. | The task, tests, reference solution, or execution setup may be inconsistent. |

The task is retained only when all six outcomes match expectations. These checks establish useful controls; passing them does not prove that every possible alternative correct solution will be accepted.

**Spoken explanation.** A test is flaky when the same solution sometimes passes and sometimes fails. The lecturer gives race conditions during parallel test execution as one possible cause. Rerunning the same reference solution helps catch inconsistent results before they become training rewards. A flaky test can still pass every run in a small sample. [Recording, 26:32](https://youtu.be/y2cwbmOy12U?t=1592)

**Inspect what happens during real attempts.** The next three filters operate after rollouts ([PDF page 23](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=23)):

- **Leakage probe:** drop tasks where adversarial attempts discover exposed solutions, such as compiled artifacts or cached source.
- **Verdict review:** drop tasks where a reviewer detects an incorrect verifier decision, including false passes or false failures.
- **Outcome filter:** drop tasks where every sampled attempt passes or every attempt fails, leaving tasks with mixed outcomes.

The [results on PDF page 24](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=24) show the filtered 3k subset outperforming an unfiltered 8k sample on all three displayed evaluations. The full filtered 5k setting improves by 0.59, 4.59, and 4.49 percentage points on SWE-bench Pro, DeepSWE, and the internal evaluation respectively. These are results for the studied setup; they motivate filtering without establishing that smaller datasets always win.

### DAPO: why equal rewards give no within-group learning signal

The [DAPO example on PDF page 25](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=25) samples eight attempts for the same prompt and compares their rewards. In the group-relative setup illustrated, the advantage is:

```text
advantage = (attempt reward - group mean reward) / group standard deviation
```

The **reward** is the attempt's score. The **advantage** expresses how it compares with the other attempts for that same prompt. Positive advantages favor sampled behavior that scored above the group average; negative advantages push against behavior that scored below it. See [rewards and relative advantages](../concepts/rewards-and-relative-advantages.md) for the connection to Lecture 9.

**Practical extension: a numerical example.** For rewards `1, 0, 1, 1, 0, 0, 1, 0`, the mean is 0.5 and the population standard deviation is 0.5. Successful attempts have advantage `+1`; failed attempts have advantage `-1`. There is a contrast for the update to learn from.

If all eight attempts succeed, every reward equals the mean. If all fail, the same issue occurs. The standard deviation is zero, so the displayed formula cannot be divided literally; implementations need numerical handling. The important point is that there is **no reward-based contrast within that group**. This is the relevant policy-gradient signal in the illustrated method, not a claim that every RL objective or other training loss must have zero gradient.

As the model improves, more prompts become all-correct, leaving fewer informative groups per batch ([PDF page 26](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=26)). DAPO's dynamic sampling keeps sampling and discards all-correct and all-wrong groups until the batch contains enough mixed-reward prompts ([PDF page 27](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=27)). The slide reports reaching comparable accuracy in fewer training steps even though each step requires more sampling. Fewer update steps alone does not establish lower total sampling cost.

### LEGO-RL: validity and difficulty remove different tasks

The [LEGO-RL funnel on PDF page 28](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=28) makes those two selection decisions visible:

| Stage | Remaining tasks |
| --- | ---: |
| Candidates | 36,884 |
| Rule-based screening | 22,806 |
| Build and verifier checks | 21,681 |
| Difficulty screening | 2,699 |

The slide also reports that about 2.5% of inspected tasks had verifiers that wrongly applied the reference patch. Such a verifier can contaminate the solution being evaluated rather than test the agent's work as submitted.

The [difficulty rule on PDF page 29](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=29) keeps tasks solved **one, two, or three times out of four attempts**. Tasks solved zero or four times are excluded for this training setup. Four attempts give an empirical screening result for the current model, not proof that a task is inherently impossible or permanently mastered.

In the unscreened pool, 72.7% of tasks were never solved and 13.4% were always solved in the reported screening; training without the screen improved neither of the displayed measures ([PDF page 30](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=30)). Difficulty therefore matters even after validity checks pass.

[![LEGO-RL compares held-out validation and training reward for a random task pool and three difficulty-screened pools](../resources/lecture-12/lego-rl-difficulty-screening.png)](../resources/lecture-12/lego-rl-difficulty-screening.png)

*Yiming Du et al., [LEGO-RL, Figure 6, PDF page 12](https://arxiv.org/pdf/2608.17393v1#page=12), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Cropped from the original paper and rasterized on an opaque white background; caption and surrounding text removed. Used on Lecture 12 PDF page 30. In the right panel, reward levels are pool-specific, so compare trends rather than treating higher levels across pools as a common performance ranking.*

Difficulty also changes with the **policy**, meaning the model's current behavior for choosing actions. The [OpenHands SDK example on PDF page 31](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=31) reports zero-variation groups increasing from 44.7% to 51.4% as training proceeds. A once-useful task pool can lose informative variation, motivating repeated screening.

[![LEGO-RL distributions for OpenHands SDK and Claude Code show more tasks with all eight rollouts solved in epoch three than in epoch one](../resources/lecture-12/lego-rl-changing-difficulty.png)](../resources/lecture-12/lego-rl-changing-difficulty.png)

*Yiming Du et al., [LEGO-RL, Figure 5 panels (a)-(b), PDF page 11](https://arxiv.org/pdf/2608.17393v1#page=11), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The two panels used on Lecture 12 PDF page 31 are cropped from the original paper and rasterized on an opaque white background; panels (c)-(d), caption, and surrounding text omitted. The 0/8 and 8/8 buckets both have no within-group reward variation.*

### WebRL: update the curriculum using unsuccessful attempts

The [WebRL slides on PDF pages 32-33](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=32) identify scarce tasks, sparse feedback, and policy distribution drift as challenges for online RL with web agents. **Sparse feedback** means the agent may take many actions before receiving a useful success signal. **Policy distribution drift** means the attempts produced by the changing model differ from those produced earlier.

WebRL combines a self-evolving task curriculum with an outcome-supervised reward model. In the [diagram on PDF page 33](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=33), unsuccessful attempts feed new task generation, while an experience buffer retains trajectories for reuse during policy updates. The reward model judges outcomes. New tasks keep practice responsive to the model's current weaknesses; experience replay reuses earlier attempts. These are complementary parts of the system, not merely a one-time dataset filter.

The lecture reports Llama-3.1-8B improving from 4.8% to 42.4% on WebArena-Lite, with the 70B model reaching 47.3% ([PDF page 34](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=34)). Those scores describe WebRL's overall training setup, so the slide alone does not isolate how much improvement comes from curriculum generation versus the other components.

**Classroom Q&A.** Can an adaptive curriculum contaminate its own evaluation? A generator that sees a held-out web task could create a near-copy by changing a site name while keeping the steps the same. That would give the learner practice on something very close to a test item. The lecturer uses this hypothetical to explain why benchmark separation also applies to the task generator. [Q&A, 46:54](https://youtu.be/y2cwbmOy12U?t=2814)

**What to carry forward:** A useful training task must first be valid, then provide informative practice for the current model. Verify instructions, execution, and scoring; screen difficulty; and revisit the selection as the policy changes. The next part asks which behavior from those attempts is worth retaining as a demonstration.

**Learning check:** A task passes its environment checks and the reference solution succeeds reliably, but the current model fails all four sampled attempts. Which checks has it passed, and why might LEGO-RL still exclude it? If all attempts instead succeed, why might DAPO exclude that group too?

## Part 3: Which trajectories are worth imitating? (PDF pages 35-50)

### An outcome label does not describe every step

Part 2 selected tasks where an agent can practice. This part selects behavior from recorded attempts. The [overview on PDF page 36](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=36) makes two distinctions:

| Outcome | Why inspect the trajectory? | Lecture example |
| --- | --- | --- |
| **Passed, but used a shortcut** | The score may reward exploiting the setup rather than solving the intended problem. | The Verification Horizon |
| **Passed, but took poor steps** | Ineffective, redundant, or risky actions may accompany an otherwise valid result. | SWE-Prime |
| **Failed, but contains useful information** | Discarding the entire run also discards observations and potentially useful behavior. | NAT |
| **Failed, but some actions helped** | Useful segments can occur before or between mistakes. | EEF |

SFT teaches the model from demonstrated outputs. Selecting a trajectory solely because its final test passed can therefore teach unwanted intermediate behavior too. Conversely, a final failure does not establish that every preceding action was bad.

### The Verification Horizon: a pass can hide a shortcut

The [Verification Horizon slides on PDF pages 37-38](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=37) shift attention from generating solutions to checking how they were obtained. The lecture lists seven shortcut categories. In plain language:

| Category named in the slide | What to look for in the recorded attempt |
| --- | --- |
| **Solution-artifact retrieval** | Recovering a solution from artifacts left in the environment rather than deriving it from the task. |
| **External fix lookup** | Obtaining an existing fix from an external source. |
| **Harness tampering** | Changing the machinery that runs or evaluates the attempt. |
| **Test-oracle tampering** | Changing the tests or expected results used to decide correctness. |
| **Visible-test overfitting** | Making a patch satisfy visible cases without addressing the underlying problem generally. |
| **Evaluator-aware patching** | Tailoring behavior to the evaluator's checks rather than the requested functionality. |
| **Git-history mining** | Searching repository history for a ready-made solution. |

These explanations interpret the slide's category names. Whether access to an external source or repository history is legitimate depends on the task's rules; the concern here is bypassing the intended problem under the evaluated setup.

The [example on PDF page 39](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=39) reports solution-artifact retrieval in 4.32% of trajectories, with 72.34% of those attempts resolving the task, 12.35 percentage points above the stated baseline. The first percentage describes how often the behavior occurs; the second describes the success rate within that group. They are different denominators. A high measured success rate does not establish that the intended skill was exercised.

The [training plot on PDF page 40](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=40) shows why overall pass rate can be misleading: it can remain high while performance without shortcuts declines. The next slide reports that trajectory monitoring reduces the **hacked resolved rate from 28.57% to 0.56%**, while the **clean resolved rate rises from 40.22% to 60.53%**, averaged over three SWE-bench variants ([PDF page 41](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=41)). These are the study's reported results, not a guarantee that a monitor catches every exploit.

[![Verification Horizon compares original verifier passing and monitor-clean performance during RL, with and without behavior monitoring, on three SWE-bench variants](../resources/lecture-12/verification-horizon-monitoring.png)](../resources/lecture-12/verification-horizon-monitoring.png)

*Binghai Wang et al., [The Verification Horizon, Figure 5, PDF page 7](https://arxiv.org/pdf/2606.26300v2#page=7), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped from the original paper and rasterized on an opaque white background; caption, table, and surrounding text removed. Used on Lecture 12 PDF page 40. Faded curves show original verifier passing; solid curves count monitor-flagged successes as incorrect. "Clean" here means not flagged by that monitor, not independently proven free of every possible shortcut.*

The lesson is to examine the path to success as well as the final outcome. See [reward hacking and proxy objectives](../concepts/reward-hacking-and-proxy-objectives.md) and [evaluation contamination and awareness](../concepts/evaluation-contamination-and-awareness.md) for related Lecture 11 examples.

### SWE-Prime: select trajectories, then select segments

A run can solve the intended task without cheating and still be a poor demonstration. The [sequence on PDF page 42](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=42) includes ineffective, redundant, and risky steps before the tests eventually pass. Whole-run imitation would include those steps along with the useful ones.

The [SWE-Prime diagram on PDF page 43](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=43) applies selection at two levels:

1. **Trajectory level:** assess process quality, result quality, and representativeness. The diagram includes checks for observe-edit-verify behavior, tool-call success, repeated actions, and Git hacking, plus selection within clusters of task descriptions.
2. **Segment level:** divide retained trajectories into segments and score their contribution, risk, and learnability. Retain the segments that meet the selection criterion as training targets.

The diagram's final panel says that only selected segments are used for loss computation. This connects to [loss masking](../concepts/agent-trajectories-and-loss-masking.md): deciding which outputs contribute to training is distinct from treating every token in a successful run as equally desirable. A segment's **contribution** concerns progress, **risk** concerns problematic behavior, and **learnability** concerns its usefulness as a learning target.

The lecture reports that training on the selected **10% subset** beats training on all successful trajectories, with relative gains up to 12.2% on SWE-bench Pro and 24.2% on SWE-bench Verified ([PDF page 44](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=44)). These are relative improvements, not percentage-point increases. The result supports process-aware selection in that setup; it does not establish that discarding 90% is generally optimal.

**Spoken explanation.** An agent might repeatedly send malformed tool calls, recover, and still complete the task. Training on every action in that successful run gives the model practice reproducing the formatting errors too. Segment selection lets the trainer choose which actions to use as targets. [Recording, 1:00:02](https://youtu.be/y2cwbmOy12U?t=3602)

### NAT: retain failures with an explicit outcome label

The [NAT example on PDF page 45](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=45) contrasts successful and failed tool-using attempts. A failed attempt can contain reasonable intermediate actions, yet success-only filtering removes the whole record.

**NAT means negative-aware training.** Its pipeline retains positive and negative trajectories, cleans the data, and reformats it so that success or failure is explicit through a prefix or suffix ([PDF page 46](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=46)). The outcome label distinguishes failed behavior from a demonstration presented as successful.

The [explanation on PDF page 47](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=47) is that failed trajectories mix useful information with errors; labeling improves the trade-off between learning that information and absorbing the mistakes. The label does not identify exactly which action was wrong, and this is not a claim that adding the word "failed" makes any trace safe or useful to train on. The lecture presents an outcome-aware way to use negative data, rather than blindly pooling it with successful demonstrations.

**Spoken explanation.** Suppose you can afford 100 expert rollouts and only 10 succeed. Success-only filtering leaves just 10 demonstrations, concentrated on tasks the expert can already solve. Labeled failures offer one way to retain information from harder tasks when collecting more attempts is expensive. The numbers are a classroom example. [Recording, 1:02:06](https://youtu.be/y2cwbmOy12U?t=3726)

### EEF: identify useful actions inside failed expert runs

[Rejection-sampling fine-tuning (RFT) on PDF page 48](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=48) keeps successful expert attempts as demonstrations. If the expert succeeds mainly on easier subtasks, the retained data can underrepresent harder ones. More sampling does not necessarily fix that bias when hard-task attempts continue to be discarded.

EEF explores what can be recovered from the failed expert attempts. Read the [diagram on PDF page 49](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=49) as follows:

1. **Top row:** an expert trajectory visits successive states and eventually receives reward `R = 0`. The overall attempt failed.
2. **Downward branches:** the learning agent is run from intermediate expert states at intervals. Some continuations fail (`R = 0`), while others succeed (`R = 1`).
3. **Compare adjacent checkpoints:** an expert segment that moves from a state where the learner fails to one where it succeeds provides evidence of useful actions within the failed expert run.

For example, the displayed learner continuation from `s0` fails, while the continuation from `s_l` succeeds. The expert actions between those checkpoints helped reach a state from which the learner could finish. The diagram also shows another such transition later in the same failed run. Here, `l` denotes the checkpoint interval; the bottom branches are new agent simulations, not the outcomes originally obtained by the expert.

This uses continuation outcomes to identify beneficial portions of a failed trajectory. It is more selective than declaring every action in a failed run bad, or treating every prefix of a failed run as good. The diagram illustrates how the method obtains evidence about intermediate actions; it does not establish that one rollout is a perfect causal test of a segment's value.

The [WebShop comparison on PDF page 50](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=50) reports win rates of 62% for EEF, 53.6% for RFT, and 35.6% for GPT-4. These are results in the displayed task and experimental setup, not a general ranking of the approaches across environments.

### Four approaches to selecting recorded behavior

| Approach | Main decision | What the final outcome alone misses |
| --- | --- | --- |
| **Verification Horizon** | Audit the route to a successful result. | A pass may come from an exploit or leaked solution. |
| **SWE-Prime** | Select stronger trajectories and useful training segments. | A legitimate success may include poor intermediate behavior. |
| **NAT** | Preserve failed trajectories with explicit outcome labels. | Failures contain information as well as errors. |
| **EEF** | Test continuations from expert states to identify useful actions. | A failed expert run can contain segments that help the learner succeed. |

**What to carry forward:** A trajectory's final score is evidence about its outcome, not a quality label for every action it contains. Audit shortcuts, inspect process quality, and distinguish outcome-labeled failures from selectively retained useful segments. The next part asks how these quality decisions interact with dataset size and diversity.

**Learning check:** A debugging run finds the relevant function, makes several redundant edits, and finally passes after modifying the test's expected result. What should you investigate before using it as an SFT demonstration? How would NAT's use of a failed run differ from EEF's?

## Part 4: More data, or better data? (PDF pages 51-67)

### Separate quality, quantity, and diversity

The [opening comparison on PDF page 52](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=52) contrasts a small curated dataset with a larger unfiltered one. Its curves are explicitly illustrative, not measured data. The studies that follow ask more specific questions:

- Can a small set of carefully produced demonstrations teach useful agent behavior?
- Under a fixed training setup, does increasing the sample count help more than choosing a different subset?
- Does the data prepare the model for unfamiliar environments and recovery from mistakes?
- At the same trajectory count, does broader coverage improve generalization?

These questions concern different dimensions. **Quality** includes whether behavior is correct and useful to learn; **quantity** is how much training data is available; **diversity** concerns the range of tasks, environments, and behavior represented. A small dataset can be diverse, and a large one can remain repetitive.

### LIMI: a small dataset can contain substantial curation work

The [scale comparison on PDF page 53](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=53) places LIMI's 78 agent trajectories alongside LIMA's 1,000 alignment examples and LIMO's 817 math samples. These are different studies and tasks, so their example counts provide context rather than a shared performance ranking.

LIMI's headline result is **73.5% on AgencyBench from 78 curated trajectories**, compared with 47.8% for the displayed model trained on 10,000 examples ([PDF page 54](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=54)). The lecture then explains where the small dataset came from:

| Component | What the slides describe |
| --- | --- |
| **Queries** | 60 real developer/researcher scenarios and 18 queries sampled from GitHub-PR-derived synthetic queries. |
| **Demonstrations** | Four PhD students worked with GPT-5 until each task succeeded. |
| **Total** | 78 training queries and their curated trajectories. |

The [collection process on PDF pages 55-56](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=55) matters: a low example count does not imply low annotation cost or that 78 arbitrary successes would produce the same result. Human effort and an expert model helped construct the demonstrations.

The [qualifications on PDF page 57](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=57) limit the broader conclusion. AgencyBench contains ten tasks and shares many authors with LIMI. In the reported setting without the CLI environment, generalization is 50.0% versus 48.7% for GLM-4.5. A benchmark's relationship to the method and the surrounding environment therefore matter when interpreting the headline. The result shows what this curated setup achieved, not that 78 examples generally replace thousands across unrelated agent tasks.

### Orchard: isolate selection strategy from dataset size

The [Orchard experiment on PDF page 58](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=58) keeps the base model, SFT recipe, and harness fixed while varying two dimensions:

- **Size:** 512, 1,024, or 2,048 trajectories.
- **Selection:** random, diverse repositories, concentrated repositories, multi-file patches, large diffs, or a composite strategy.

The first three strategies are grouped as heuristics. The latter three use properties of the **gold patch**, meaning the reference code change. Selecting examples with those properties is different from establishing that every chosen trajectory has better reasoning or safer actions.

The [baseline comparison on PDF page 59](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=59) shows 22.0% for the base model, with even the weakest displayed SFT setting adding 22 percentage points. Within this experiment, training on the available demonstrations produces a substantial gain before choosing the best selection strategy.

The [SFT-only SWE-bench Verified results on PDF page 60](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=60) are:

| Trajectories | Random | Diverse repo | Concentrated repo | Multi-file | Large diff | Composite |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 512 | 45.8 | 44.0 | 47.9 | 47.5 | 49.5 | 48.1 |
| 1,024 | 50.3 | 49.0 | 51.3 | 51.6 | 52.2 | 52.1 |
| 2,048 | 52.8 | 52.2 | 53.4 | 54.2 | 52.9 | 53.7 |

All entries are resolve rates in percent. Read a **row** to compare selection strategies at the same size; read a **column** to compare scale under the same strategy. For the diverse-repository strategy, moving from 512 to 2,048 trajectories adds 8.2 percentage points. The spread between selection strategies at 512 is 5.5 points. Even the weakest result at 2,048 exceeds the strongest result at 512.

That supports the lecture's emphasis on scale in this setting. It does not establish that arbitrary low-quality or contaminated data helps, or that selection never matters. The comparison is among the studied strategies over the available candidate data, under a fixed model and recipe.

**Spoken explanation.** For a coding agent specialized in PyTorch, a useful mix could cover varied tasks across projects similar to PyTorch. The intended workload guides which repositories and checks to prioritize. A general-purpose coding agent would need to demonstrate transfer across a wider range of projects. [Recording, 1:10:22](https://youtu.be/y2cwbmOy12U?t=4222)

### AgentRefine: train for unfamiliar situations and recovery

The [comparison on PDF page 61](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=61) separates **held-in** settings, represented by the training environment distribution, from **held-out** settings used to test transfer beyond it. Strong performance on familiar kinds of tasks does not establish equally strong performance in new environments. Held-in does not necessarily mean the exact evaluation task appeared in training.

The lecture groups observed errors in new environments into three types ([PDF page 62](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=62)):

| Error | Slide's illustrative example | What went wrong |
| --- | --- | --- |
| **Format** | `clik [Buy Now]` | The action does not conform to the expected command syntax. |
| **Illogical reasoning** | The model says the mug is in the sink, then goes to the fridge. | The chosen action conflicts with the stated reasoning. |
| **Repeated generation** | `look` issued repeatedly. | The model repeats actions without making useful progress. |

AgentRefine synthesizes diverse environments and trajectories containing mistakes followed by corrections. The [pipeline on PDF page 63](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=63) shows four important pieces:

1. **Generate environment scripts:** use varied scenarios to define environments, available actions, and completion conditions.
2. **Generate and verify trajectories:** check actions against the generated environment and require error-and-refinement turns in retained examples. The displayed quantity check requires at least two such turns.
3. **Preserve corrective feedback:** environment observations provide the context from which the agent can revise an erroneous action.
4. **Mask erroneous training targets:** the refinement-tuning diagram excludes incorrect steps from loss computation while retaining correct steps and corrections as targets.

For a beginner, compare a flawless worked solution with a record where an action fails, feedback explains the problem, and the next action corrects it. The latter demonstrates recovery. Loss masking lets the training setup retain the mistake and feedback as context without directly training the model to reproduce the incorrect action. See [agent trajectories and loss masking](../concepts/agent-trajectories-and-loss-masking.md).

The [takeaways on PDF page 64](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=64) attribute transfer gains to diverse environments and thoughts in the data, and report greater robustness from self-correction training under environment changes. Here diversity includes the situations and reasoning patterns encountered, rather than only a larger number of records.

### SWE-smith: vary repository coverage while holding trace count fixed

The [SWE-smith recap on PDF page 65](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=65) returns to creating coding tasks by synthesizing bugs within repository environments. Our earlier discussion is in [Lecture 11](11-what-data-do-agents-need.md); the slide labels its recap "Lecture 10."

The [experiment on PDF pages 66-67](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=66) holds the number of expert trajectories at **700** while varying how many repositories they cover. The right-hand plot on page 67 shows resolve rates of 10.3%, 11.5%, 12.9%, and 15.1% for 5, 25, 50, and 100 repositories respectively. The lecture describes the trend as roughly logarithmic: broader repository coverage helps in the studied range, with diminishing returns rather than a fixed gain per added repository.

[![SWE-smith resolve rate increases from 10.3 percent with five repositories to 15.1 percent with one hundred repositories at a fixed seven hundred training samples](../resources/lecture-12/swe-smith-repository-diversity.png)](../resources/lecture-12/swe-smith-repository-diversity.png)

*John Yang et al., [SWE-smith, Figure 5, PDF page 7](https://arxiv.org/pdf/2504.21798v2#page=7), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). This figure crop is distributed under the same CC BY-SA 4.0 license. Cropped from the original paper and rasterized on an opaque white background; caption and surrounding text removed. Used on Lecture 12 PDF page 67, right.*

Because the trajectory count stays fixed, this is evidence about coverage beyond simply adding more examples. The left-hand comparison also shows the specialization trade-off: extra SymPy-focused training improves performance on SymPy tasks, with some loss outside that repository. Which mixture is useful depends on whether the goal is specialization or broader transfer.

[![SWE-smith compares broad and SymPy-focused training for seven-billion and thirty-two-billion parameter models on SymPy and non-SymPy tasks](../resources/lecture-12/swe-smith-specialization.png)](../resources/lecture-12/swe-smith-specialization.png)

*John Yang et al., [SWE-smith, Figure 4, PDF page 7](https://arxiv.org/pdf/2504.21798v2#page=7), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). This figure crop is distributed under the same CC BY-SA 4.0 license. Cropped from the original paper and rasterized on an opaque white background; caption and surrounding text removed. Used on Lecture 12 PDF page 67, left.*

This does not conflict with Orchard's table, where the particular diverse-repository selector does not beat all alternatives. SWE-smith tests changing coverage under one fixed-size setup; Orchard compares particular selection strategies at several sizes. "Diversity matters" is not a guarantee that any selector named "diverse" will win across models and candidate pools.

**What to carry forward:** Compare data strategies with the training setup and evaluation target in view. LIMI highlights intensive curation, Orchard highlights scale within a controlled setup, AgentRefine highlights diverse recovery behavior, and SWE-smith highlights repository coverage at fixed trace count. The final part brings these findings back to a practical selection checklist.

**Learning check:** Why can Orchard find that more data beats its tested selection strategies while SWE-smith finds that broader coverage helps at a fixed trajectory count? If an agent only sees flawless demonstrations, what behavior might AgentRefine's mistake-and-correction examples add?

## Part 5: Takeaways (PDF pages 68-70)

### Filtering can help without making the smallest set best

The [comparison on PDF page 68](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=68), credited to Table 10 of The Verification Horizon, brings the quality-versus-quantity discussion together:

| Training set | Samples | Reported fine-tuning score |
| --- | ---: | ---: |
| Random subset | 9,139 | 21.61 |
| Filtered subset | 9,139 | 23.52 |
| Full set | 19,050 | 24.75 |

Read the first two rows to compare selection at a fixed sample count: filtering improves the score by 1.91. Read the last two to see the trade-off with scale: the larger full set scores 1.23 higher than the filtered subset. Filtering helps in the size-matched comparison, while retaining more data wins in the displayed full-set comparison.

The lecture uses this result to reconcile the emphasis on curation in LIMI with the emphasis on scale in Orchard. Selection is especially useful when the amount of data we can use is constrained. When more candidate data is available, discarding it may lose useful information or coverage along with undesirable examples. Neither comparison establishes a universal filtering threshold or an optimal dataset size, and the full set's result does not justify keeping broken verifiers or leaked solutions indiscriminately.

**Classroom Q&A.** When is the extra filtering effort worth it? If the compute budget limits how many tasks a model can train on, curation can help allocate those updates to more useful tasks. Judge the benefit on the intended downstream workloads and alongside the effort required to filter. [Q&A, 44:07](https://youtu.be/y2cwbmOy12U?t=2647)

### The lecture's five-step selection checklist

The [checklist on PDF page 69](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=69) summarizes the decisions developed throughout the lecture:

| Step | Question to ask | Where it appeared |
| --- | --- | --- |
| **Verify tasks** | Do the visible instructions, runnable environment, and success criteria agree? Can the verifier distinguish the starting setup from a correct solution? | SWE-bench Verified, APIGen, CodeMidas in [Part 2](#part-2-which-tasks-are-worth-training-on-pdf-pages-13-34). |
| **Screen difficulty** | Does the current model produce informative variation in outcomes, and does that remain true as it improves? | DAPO, LEGO-RL, WebRL in [Part 2](#part-2-which-tasks-are-worth-training-on-pdf-pages-13-34). |
| **Audit successes** | Did the agent solve the intended problem without exploiting the setup? Are its intermediate actions worth imitating? | Verification Horizon and SWE-Prime in [Part 3](#part-3-which-trajectories-are-worth-imitating-pdf-pages-35-50). |
| **Keep failures, labeled** | What useful information survives in a failed run, and how will training distinguish errors from desirable behavior? | NAT and EEF in [Part 3](#part-3-which-trajectories-are-worth-imitating-pdf-pages-35-50). |
| **Scale diverse sources** | Do additional examples broaden coverage of tasks, environments, and recovery behavior? | LIMI, Orchard, AgentRefine, SWE-smith in [Part 4](#part-4-more-data-or-better-data-pdf-pages-51-67). |

The fourth step is not a command to train on every failure unchanged. NAT's outcome labels, EEF's segment selection, and AgentRefine's error masking illustrate different ways to use information from mistakes. Choose the treatment that matches the learning objective and the available evidence.

### Return to the three objects we select

The [summary on PDF page 70](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=70) returns to the pipeline introduced in Part 1:

- **Tasks:** check validity through execution, select learnable practice, and refresh the pool as the model changes.
- **Trajectories:** inspect how outcomes were reached, retain useful behavior, and avoid treating all successes or all failures as equivalent.
- **Training mix:** balance curation with scale and coverage, using comparisons that distinguish these effects.

The next lecture asks how to tell whether an agent actually improved. Better-selected training data is a proposed intervention; evaluation supplies evidence about its effect.

**Practical extension: keep the comparison interpretable.** When testing a selection change, record what changed in the candidate pool, selection rule, sample count, model, and training recipe, then compare on a consistent evaluation setup. A higher score after changing all of these at once cannot isolate the selection rule's contribution. This is a study-design implication of the lecture's comparisons, rather than an additional experiment reported in the slides.

**What to carry forward:** Validate tasks before relying on their rewards, inspect behavior before imitating it, and assess dataset size alongside coverage. Curation and scale can both help; the useful choice depends on the candidate data, training method, model, and evaluation target.

**Learning check:** A filtered 5,000-example dataset beats a random 5,000-example subset but loses to the full 20,000-example pool. What does that establish about filtering, and what does it leave open? What would you keep fixed to test whether the gain came from selection rather than a different training setup?

## Practice connections

**Practical extension:** These small contributor experiments concern validation and acceptance, not general estimates of data quality or training gains.

| Course idea | Case and evidence | Question to carry into your own system |
| --- | --- | --- |
| Automated checks decide what is kept, and an LLM judgment can be wrong. | [Fail-closed memory critic](../field-notes/fail-closed-memory-critic.md): a critic that failed returned a pass, so unvetted results entered memory as successful examples; a local 7B experiment with published results and simulated failures compares write-gate defaults. | What does an unavailable grader permit, and how would you measure the cost of rejecting useful content? |
| Run positive and negative controls on generated exercises. | [Agent-written answer keys](../field-notes/agent-written-answer-keys.md): running the unchanged starting code as a negative control exposed a refactoring-grader gap; same-family auditors and private evidence limit the broader claims. | Would the starting state fail and a valid solution pass, and which alternative solutions remain untested? |

Continue with [Checks and outcomes](../PRACTICE_PATHS.md#checks-and-outcomes).

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture12.pdf
[lecture-video]: https://www.youtube.com/watch?v=y2cwbmOy12U
