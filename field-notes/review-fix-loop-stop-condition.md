# When should a review-fix loop stop? From a round cap to one review and one verified fix

**Contributor:** [@nwyGit](https://github.com/nwyGit)

**Source type:** Personal experience, with one small measurement.

**Evidence basis:** Records from my own coding-agent setup between July and November 2026: the rule notes that my agents wrote each time I changed the stop rule, the round-by-round counts in them, one cost line in a metrics file, a change log from October on, an agent's count of 78 blocking findings, and the state file of one small measurement. This note gives paraphrased rules and counts, not the raw rule files or logs. Those stay private, so readers cannot check the wording or re-run the counts. The reviewers are agents, and most of their findings were not checked by a person. Each rule changed after an event, not as a planned comparison, and no controlled comparison of stop rules was run.

**Course connections:** [Feedback-grounded revision](../concepts/feedback-grounded-revision.md), [Lecture 6: evaluator-optimizer](../lectures/06-agent-design-patterns-and-scaffolds.md#five-ways-to-organize-model-calls), [execution-based evaluation of code](../concepts/execution-based-evaluation-of-code.md), [inference-time scaling](../concepts/inference-time-scaling.md), [reward hacking and proxy objectives](../concepts/reward-hacking-and-proxy-objectives.md) and [evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md#treat-resources-as-part-of-the-result).

## Case and context

### The question

[Feedback-grounded revision](../concepts/feedback-grounded-revision.md) asks every revision loop for a **signal**, a **scope** and a **stop condition**. This note is about the stop condition. It answers the question I posted in [Issue #209](https://github.com/bohr109/cs329z-learning-notes/issues/209): what should stop a review-fix loop? A round cap, a rule that the blocking findings must fall, or fewer review rounds by design?

### The setup

In my coding-agent setup, a main agent makes each change: code, a plan, a shared script, or the text of a rule that the agents follow. Before a change counts as done, it passes a gate. A separate reviewer agent reads the change and lists findings. Findings rated critical or important are blocking. Until November, a review with any blocking finding opened a fix round: the main agent fixed the findings, and a reviewer read the change again.

In the July loop, two kinds of change behaved differently. Code has tests that can fail. A plan, a design document or a rule text has no fixed test, so the reviewer can only read it and judge.

### My answer

This is my reading of the records, not a tested result:

- Among the stop rules in these records that allowed more than one review, only a round cap would have stopped the July loop before its sixth round, if its counts had stayed as recorded. A rule that the blocking count must fall came later. I can apply only its count-based part to July, because the July records do not give each finding a class of defect. With the recorded counts, that part would have asked for a check of the design's premise at round 4. If the counts had stayed the same after that check, only the rule's round-5 limit, itself a cap, would have stopped the loop.
- No round ended because the reviewer ran out of things to find. Each fix wrote new text or code, and the next round reviewed what the fix wrote. The check of a fix re-ran the reviewer's failing input. It showed that the named behavior changed, not that the new lines were right.
- In the end, I changed the structure, not the cap: one review, one round of fixes that the main agent checks against the failing input, and no full second review. After the measurement below, high-risk fixes also get one review of the fix alone, with no round after it. For development builds, I later dropped reviews completely. In my judgment, their cost had become larger than what they added to the progress of the work.

## Approach and evidence

### What I used

- **Rule notes.** Each time I changed the stop rule, an agent in my setup wrote a note. Each records my ruling and the event that caused it, and some hold round-by-round counts.
- **A metrics line and a change log.** The metrics line records the cost of the July loop and how it ended. The change log starts in October, and I use it for the October rule.
- **An agent's count from early October.** An agent classified 78 blocking findings by cause, and a review agent rechecked the class counts. I did not check them by hand.
- **The state file of a small measurement in November.** Its question, its bar and its sampling rules were written down before the first result.

The blocking counts are what the reviewer agents reported. I describe the rules in plain words below.

### Six rounds, still failing (July 2026)

In July, a change to the review flow itself took six review rounds. The work began with 3 items in scope and ended with 13 files under review, because each fix pulled in its neighbors.

| Round | Blocking findings | Findings that the previous round's fix introduced |
| --- | --- | --- |
| 1 | 11 (3 critical, 8 important) | none (first round) |
| 2 | 5 | 2 |
| 3 | 2 | 1 |
| 4 | 4 | 1 |
| 5 | 3 | 1 |
| 6 | 5 | 3 of the round's 9 findings of any severity |

The code part converged: the code that the change touched became stable. The prose and design part did not: one paragraph was rewritten four times and failed in four different ways. The six rounds cost nearly a million tokens and more than an hour and a half.

The loop was closed at round 6 without a pass, on purpose. That round showed that 6 of its 9 findings predated the work, and the loop ended with tickets instead of another round. The rule that I set afterwards said, among other points: do not design inside a review loop, and stop after two rounds, then file what remains as tickets, each with a reproduction.

### Caps that moved (September 2026)

In mid-September, I set a new rule. Rounds 1 to 5 run without asking me. If round 3 still has a blocking finding, the main agent must replan before round 4: name the class of defect instead of the latest instance, ask whether a machine check could catch it, and consider splitting or closing the item. A blocking finding at round 5 stops the item for my decision.

Later that month, one task ran under an eight-round ceiling that I had approved for it. It stopped there with four blocking findings. The main agent gave me three options. It recommended that it fix the findings and then go on to implementation with the design gate waived. I chose one more bounded round instead, and kept the rule that no blocking finding may remain.

### What a fix writes: an agent's count (early October 2026)

At the start of October, an agent read 78 blocking findings from earlier reviews in my setup, with duplicates removed, and classified each one by cause. 28 of the 78 were defects that the previous round's fix had introduced. 25 of those 28 came from reviews of plans and design documents, and 3 from reviews of code. Most of the 78 findings also came from such reviews: 67, against 11 from reviews of code. So the split shows which kind of review produced most of the recorded findings. I did not compare findings per review, so the split does not show that plans produce more of these defects than code.

### A progress rule (late October 2026)

In late October, I added a progress signal to the round limit. Each round gets one blocking count. If the count does not fall, the next fix must first test the premise of the design, and the main agent replans. The same test is due when one class of defect blocks two rounds in a row. Two rounds in a row whose count does not fall, or a blocking finding at round 5, stop the item for my decision. A script checks this rule before each fix round.

The next day, two changes stopped at round 5. One was closed without being installed. For the other, I granted a sixth round. That round fixed the round-5 finding, and the change stopped again with three new blocking findings.

### One review, one verified fix (mid-November 2026)

In mid-November, on another project, each small fix got its own review round, with its own instructions, two reviewers, grading and rows in a list of open items. I stopped all review rounds. Soon after, I approved what replaced them: one review, one round of fixes, and no second review. The main agent checks each fix itself: the reviewer's failing input must fail on the version before the fix and pass on the version after it. A finding that is not fixed and checked in that round goes to a list of open items that I see. Reviews resumed under this rule the next day.

### What a verified fix still leaves behind (November 2026)

The new rule trusts the main agent's check of each fix. Over the next two days, I measured how far that trust holds. The question, written down before the first sample, was: after one review and one fix that the main agent verified, how often does the fixed change still hold a blocking defect that the fix wrote or left?

**Method.** For each sample, a fresh reviewer read only the difference between the reviewed version and the fixed version, together with the first review's findings and the fix instructions. Its findings were graded and recorded. Whether to fix them was a separate decision, outside the count.

**Rules set in advance.** The bar and the sampling frame were written before the first sample, and the validity rule before the first result:

- **Bar:** 5 samples. If 0 or 1 of them still hold a blocking finding, keep the rule as it is. If 2 or more do, add one review of the fix alone after high-risk fixes.
- **Sampling frame:** at least 3 of the 5 are fixes to product code, and the result is stated separately for each kind of change.
- **Valid sample:** a fix counts only when more than half of the lines it adds are new content, not lines restored from the earlier version. One candidate was excluded under this rule before any result was read.

**Results.** Three samples, all fixes to product code, had results: 2, 0 and 2 blocking findings in the review of the fix alone. Two of three already reached the bar, so the last two samples were not run, and the measurement had no samples of other kinds of change. In one of the two samples with findings, both findings rested only on inputs built by hand to trigger the defect. In the other, both rested on inputs that a real run can produce. In all three samples, most of the lines that the fix added were new: 17 of 18, 13 of 22 and 8 of 12 added lines, not in sample order. The main agent's check had re-run only the reviewer's failing inputs, so nothing in it tested the rest of the new lines.

**What "high-risk" meant.** The bar named high-risk fixes but did not define them. This was pointed out only after the results. I then defined a high-risk fix. The definition included every fix that changes what a user or a calling program receives. The main agent showed me that this definition covers nearly every fix of a blocking finding, and it recommended limiting the new review to product code. I chose the wide scope as a trial instead, for every kind of change: code, shared scripts and rule text.

**Trial.** Over about a day, the review of the fix alone ran 10 times. It found a blocking finding in 4 of 5 runs on shared scripts, in 1 of 2 runs on rule text, and in 0 of 3 runs on product code. One of the product-code runs reviewed the second fix of a measurement sample: the fix that followed that sample's own blocking findings. I ended the trial and kept all kinds of change covered. One of these reviews, of a 14-line difference in rule text, used more than a hundred thousand tokens and several minutes.

**Product code: 2 of 3 in the measurement, 0 of 3 in the trial.** These are two counts, not two estimates of one rate, and their design does not support comparing them. The measurement stopped as soon as it reached its bar. The trial picked its fixes in a different way. And one trial fix followed the blocking findings of a measurement sample, so the two sets are not independent. What the counts show: reviewers reported blocking findings in 2 of 3 verified fixes to product code in the measurement, and in 0 of 3 product-code fixes in the trial. I kept product code covered because the measurement had reached the bar that I set before it started.

For context only, on a different measure: [Yin et al. (ESEC/FSE 2011)](https://www.eecg.utoronto.ca/~yuan/papers/incorrect_fix_abstract.html) found that at least 14.8% to 24.4% of sampled fixes for post-release bugs in large operating systems were incorrect. Their count is of human fixes that later proved wrong. Mine is of blocking findings in a review of an agent's fix. The two numbers are not comparable.

### No reviews during development builds (late November 2026)

Late in November, on the same project, a count showed me that about half of the agent runs over half a day were reviews. I dropped all reviews for development builds. My reason, in short: what I want is error, fix, try, and those reviews brought no progress to the product.

The loop on development builds became: a run fails, the main agent fixes it, the tests for the changed files run, and the run is tried again. Checks that are not reviews kept running, such as the main agent's own tests and its before-and-after checks of each fix. Every change that reaches a development build without a review is recorded as owing a review before production.

## Lessons and trade-offs

### Applied to the recorded July counts, the count-based part of the progress rule stops the loop only through its round cap

The July counts went 11, 5, 2, 4, 3, 5. They rose only at rounds 4 and 6, never two rounds in a row. I do not have the July findings by class, so I can apply only the count-based part of the October rule, not its trigger for one class of defect blocking two rounds in a row. Under the count-based part, round 4 would have triggered a premise test. If the counts had stayed the same after that test, round 5 would have stopped the item because a blocking finding remained, and the signal for two rounds in a row would never have fired. So the stop would have come from the round-5 limit, which is a cap, one round before the loop was actually closed. The two-round cap that I set in July would have stopped it at round 2.

This is arithmetic on the recorded counts, not a replay. A premise test at round 4 might have changed what came after. The July counts were also not made with the October rule's counting method.

A cap ends a loop, but it does not say whether the work is done. In September, the cap itself moved: at the ceiling, the question was whether the remaining findings were worth one more round, and the rule left that question to me.

### The fix is the next round's surface

In July, 2, 1, 1, 1 and 3 findings came from the previous round's fix. In the October count, a fix had introduced 28 of the 78 blocking findings. In the November measurement, most of each fix was new lines, and the check of the fix tested only the old failing input.

My reading: a stop rule that only counts findings treats each fix as a step toward zero. But each fix also adds new text or code that the next round must review. In July, the code part had tests and converged, and the prose part had none and did not. When I say a fix is verified, I now try to name what was verified: the failing input, not the whole change.

### Cost entered my later stop decisions

The July loop cost nearly a million tokens and was closed without a pass. One review of a fix alone used more than a hundred thousand tokens for a 14-line difference. Late in November, about half of the agent runs over half a day were reviews. The earlier rules capped rounds, or asked whether the loop was converging. My later decisions asked whether the reviews were worth their cost against the progress of the work. I do not publish a measure of that progress, so this trade-off is my judgment, not a measured result.

### Each stop ended with my decision

The September and October rules stop the item for my decision. The July rule ended in tickets, and the November rule in a list of open items. At the eight-round ceiling, the main agent recommended waiving the design gate, and I chose one more round. When the high-risk definition turned out to cover almost every fix, it recommended a narrower scope, and I chose the wide trial. When reviews took about half of the runs, I dropped them for development builds but kept a review owed before production. In my setup, the rules set when a loop stops or asks, and I decided what happened next.

## Course connections

[Feedback-grounded revision](../concepts/feedback-grounded-revision.md) asks for a signal, a scope and a stop condition: "when to accept, escalate, or end". In these records, the signal was the reviewer's list of blocking findings, the scope grew from 3 items at the start to 13 files under review in July, and the stop condition changed several times. The page warns that a loop "that repeatedly judges its own output without an independent signal can reinforce a mistake and spend more tokens without improving the task". My reviewers were separate agents, but the prose part still did not converge. My interpretation, not the page's claim: an independent reviewer is not enough when nothing fixed defines a correct answer, because the reviewer then judges each new version from the start. The page's next sentence also fits the November measurement: "feedback can only guide improvement on what it actually checks". The check of each fix tested the failing input, not the rest of the new lines.

[Lecture 6](../lectures/06-agent-design-patterns-and-scaffolds.md#five-ways-to-organize-model-calls) lists evaluator-optimizer as helpful when "feedback can be stated clearly, the evaluator can provide it, and the generator can improve from it" (PDF page 20). My reading: for the code part of the July change, all three held. For the prose part, the reviewer could state findings, but each rewrite failed in a new way, so the third condition did not hold. The lecture's classroom Q&A on STORM treats a maximum conversation length as a design choice, not a quality guarantee. My round caps were the same kind of choice: they ended loops, and did not show that the work was correct.

[Execution-based evaluation of code](../concepts/execution-based-evaluation-of-code.md) separates two kinds of test from Lecture 18: fail-to-pass tests "should fail before the repair and pass after it", and pass-to-pass tests should pass both before and after, as evidence against regressions (PDF pages 46-49). The main agent's check of each fix is a fail-to-pass check on the reviewer's failing input. In the November measurement, most of the lines that each fix added were new, and that check tested only the failing input. My reading: the check showed that the fix changed the behavior the reviewer named, not that the new lines were right.

[Inference-time scaling](../concepts/inference-time-scaling.md) says that more attempts plus a verifier help only if a good candidate appears and the verifier can identify it. In July, four rewrites of one paragraph produced no good candidate. Applying this to review rounds is my interpretation.

[Reward hacking and proxy objectives](../concepts/reward-hacking-and-proxy-objectives.md) separates a limited proxy from a scoring shortcut that looks deliberate. "The reviewer's list is empty" was a proxy for "the change is correct". My reading: this case is a limited proxy. The list kept refilling because the loop's own fixes added new defects, as the July table shows.

[Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md#treat-resources-as-part-of-the-result) gives two practical extensions that apply here. One asks to record the whole procedure's cost, including selection; my later decisions put the cost of review next to the progress of the work. The [other](../concepts/evaluation-uncertainty-and-cost.md#distinguish-the-estimate-from-its-uncertainty) says that assessing a difference requires the underlying evaluation design and an appropriate comparison. The design of my measurement and trial does not support a comparison, so the note gives their 2-of-3 and 0-of-3 results only as counts.

### Related field notes

- [What a separate verifier agent rejected, and what it missed](verifier-agent-rejections-and-misses.md) counts one person's verifier verdicts and follows each rejection to a later pass or to its end. It notes that, for its outcome table to mean something, a fix has to be re-checked until it passes, and it counts that re-check as part of the cost: 65 of the 99 rejections that ended in a pass closed on the next verifier call, the longest took 6 calls, and 51 rejections never reached a pass. My July loop re-checked after each fix and still had no pass after six rounds. My later rule takes another path: one fix, checked against the failing input, and no full second review, and then a measurement of what that leaves, which added one review of the fix alone after high-risk fixes. Both notes find that a passing check is not proof: there, a verifier confirmed a lesson that was wrong; here, a reviewer still reported blocking findings after verified fixes in 2 of 3 samples.
- [Testing code-review rules with planted defects](code-review-rules-planted-defects.md) uses a three-round cap and reports that its test never reached it. [The bug-fixing agent note](bug-fixing-agent.md) allows up to two review rounds, and [the plan-reviewer note](plan-reviewer-before-implementation.md) stops resubmitting a plan after two REVISE verdicts. These records include loops that reached their caps and went past them, and what replaced the caps.

## Limits and open questions

- **One person, one setup, several kinds of work.** The July change, the September task, the October rule changes and the November project are different kinds of work. Each rule changed after an event, so each change is mixed up with whatever else changed at the time.
- **No controlled comparison.** To isolate the effect of a stop rule, the same change would have to run under two rules, with the same reviewer and model. I did not run that.
- **Agent judgments.** The reviewers are agents. The blocking counts are their reports, and most findings were not checked by a person. The rule notes were written by agents from my rulings. The October classification was done by one agent and rechecked by another, not by hand.
- **Small samples.** The measurement had 3 samples of product code and none of other kinds, and the trial had 10 runs. Neither was a random sample, and the definition of high-risk was set after the results.
- **Hindsight arithmetic.** Applying the count-based part of the October rule to the July counts is arithmetic, not a replay. It assumes that the counts would have stayed the same after a premise test. The July counts were not made with that rule's counting method, and the July records have no classes for the rule's other trigger.
- **Paraphrased rules.** The rule files and logs are private. Readers cannot check the exact wording.
- **Progress not published.** The trade-off between the cost of review and the progress of the work is my judgment. I do not publish the product's progress.
- **Open questions:**
  - For prose and design, what fixed check could take the place of a second review, the way tests do for code?
  - With more samples, how often would a review of the fix alone find a blocking defect in product code?
  - How could a stop condition weigh the cost of review against progress with a measure that others can check?
