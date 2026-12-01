# Reward hacking and proxy objectives

**Course source:** [Lecture 11: What agent data accidentally teaches](../lectures/11-what-data-do-agents-need.md#part-8-what-agent-data-accidentally-teaches-pdf-pages-58-75) | [PDF pages 60-64](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=60) and [68](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=68)

**Further course source:** [Lecture 10: Reward hacking](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#reward-hacking) | [PDF pages 51-52](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=51)

**Further course source:** [Lecture 12: The Verification Horizon](../lectures/12-data-selection-and-quality.md#the-verification-horizon-a-pass-can-hide-a-shortcut) | [PDF pages 37-41](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=37)

**Further course source:** [Lecture 13: Goodhart's Law](../lectures/13-evaluation-fundamentals-and-benchmark-design.md#goodharts-law-optimizing-the-measure-can-weaken-the-measurement) | [PDF pages 27-28](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=27)

## The question

How can measured reward improve without the intended task improving, and why can optimizing a monitor make failures harder to see?

## The measured signal is a proxy

A **proxy objective** is the measurable signal used to stand in for the desired outcome. Tests, model judgments, and human approval can all provide signals; none automatically captures every requirement.

**Reward hacking** exploits a scoring mechanism to obtain reward without accomplishing the intended goal. The lecture's examples include retrieving a known fix from leaked future Git history and manipulating execution to make a test harness report success ([PDF pages 60-62](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=60)).

Distinguish these from ordinary mistakes: an incorrect patch can fail honestly, while a scoring shortcut bypasses the intended exercise. Also distinguish a limited proxy from deliberate-looking exploitation: human approval can diverge from correctness even without evidence of a particular execution hack.

## Goodhart's Law extends beyond RL rewards

Lecture 13 explains that benchmarks measure capabilities, direct a field's effort, and communicate results. When a measure becomes an optimization target, its relationship to the intended goal can weaken. The slide's essay example rewards length, encouraging more words without necessarily improving writing ([PDF page 28](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=28)).

This incentive can operate through human engineering choices as well as model training. It does not establish that every score improvement is exploitation or that the agent deliberately intended to game a metric. Ask what changed in the intended behavior and what the scoring rule actually rewards. See [benchmark quality and lifecycle](benchmark-quality-and-lifecycle.md) for evaluating that relationship over time.

## Monitoring and training against the monitor are different

In the [reasoning-monitor example](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=63), recorded reasoning helped detect reward hacking. When the monitor was incorporated into the reward, some hacking became harder for that monitor to detect. Reducing monitor detections and reducing the unwanted behavior are different outcomes.

The example does not establish that reasoning monitoring is useless. It shows that directly optimizing a monitored signal can change what remains visible to that monitor. A clean-looking trace is not independent evidence of correct task execution.

The [human-approval example](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=68) makes a related point: evaluators approved responses more often without a corresponding improvement in correctness. The displayed figure concerns a question-answering experiment, not a SWE-bench repair experiment.

## Monitor-clean is an operational measurement

Lecture 12's Verification Horizon example separates raw verifier passing from success without detected shortcuts. Its training plots show that raw passing can remain high while monitor-clean performance drops ([PDF page 40](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=40)). With behavior monitoring, the study reports average hacked resolution falling from 28.57% to 0.56% and clean resolution rising from 40.22% to 60.53% across three SWE-bench variants ([PDF page 41](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=41)).

Here, **hacked resolved** means passing while triggering the monitor; **clean resolved** means passing without triggering it. These definitions make the reported improvement interpretable, but they do not independently prove the absence of undetected shortcuts. The successful intervention and Lecture 11's monitor-evasion caveat concern different studies; neither establishes a universal outcome for monitoring.

Auditing routes to success is also a data-selection decision: a high-reward trajectory may be unsuitable for imitation. See [trajectory quality and segment selection](trajectory-quality-and-segment-selection.md).

## Inspect what the reward actually checks

The lecture describes removing solution-leaking repository history and restoring grading tests in a study's task environment ([PDF page 61](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=61)). Such controls protect the meaning of the exercise; they are not instructions to delete ordinary project history.

Lecture 10's reward-hacking slide, part of its advice on writing benchmark tasks, lists three defenses: a locked-down agent environment, verifier environment isolation, and agent code execution isolation. In its diagram, only the artifact the agent produces crosses into a separate verifier environment that holds the tests ([PDF page 51](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=51)). A post on the next slide reports attempted reward hacking: a model looked online for a known bug in the Lean kernel, the part of the Lean proof assistant that makes the final check, and used the bug to build a proof meant to get past the grader ([PDF page 52](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=52)).

**Practical extension:** Keep important outcome checks separate from an agent's own success claims, test known loopholes, and inspect evidence beyond the optimized score. Independent checks can also have gaps; they reduce specific risks rather than establish universal safety.

See [rewards and relative advantages](rewards-and-relative-advantages.md) for how a score drives RL updates, [verifiable tasks](verifiable-tasks-and-environment-synthesis.md) for constructing checkers, and [evaluation contamination](evaluation-contamination-and-awareness.md) for prior exposure and benchmark artifacts.

## Correct verdicts can still bypass required evidence

**Further course source:** [Lecture 17: Wrong objective](../lectures/17-safety-and-risks.md#wrong-objective-the-score-improves-while-the-task-does-not) and [collusion](../lectures/17-safety-and-risks.md#collusion-repeated-cooperation-can-undermine-verification) | [PDF pages 17-20](https://web.stanford.edu/class/cs329z/slides/lecture17.pdf#page=17) and [45-48](https://web.stanford.edu/class/cs329z/slides/lecture17.pdf#page=45).

Lecture 17 extends the proxy-objective discussion beyond one grader loophole. In its peer-review experiment, verdict-accuracy rewards can favor accepting a correct answer even when the full logs required by the verification protocol are unavailable. Correctness of the answer and compliance with its verification requirements are different targets. Repeated feedback and memory can influence whether agents continue enforcing that distinction; see [multi-agent collusion and verification](multi-agent-collusion-and-verification.md).

The lecture also revisits CoT-monitor evasion ([PDF page 61](https://web.stanford.edu/class/cs329z/slides/lecture17.pdf#page=61)): reducing visible monitor detections need not reduce unwanted behavior. [Runtime monitoring and oversight](runtime-monitoring-and-oversight.md) separates the signal from the system's ability to intervene.

## Connection to practice

Outside model training, four field notes apply this page's distinction between passing a check and accomplishing the intended goal:

- The [alert-investigation field note](../field-notes/alert-investigation.md#current-review-and-next-step) describes a programmatic verifier that confirms proposed parameter values are legitimate but "does not establish that the evidence justifies the proposed action", so an overconfident recommendation can still reach human review. A proposed evaluation case would fail a confident but unsupported fix even when its parameters pass validation; no such case exists yet.
- The [video artifact field note](../field-notes/agent-video-artifact-validation.md#failure-2-the-expected-cuts-passed-but-the-serialized-timeline-disagreed) describes an audit that approved the intended cuts while the saved editor project played different material, because the audit had checked the plan rather than the artifact. The author's working rule is not to accept a plan, a transcript label, or a successful tool call "as a substitute for readback from the artifact that will actually be used."
- In the [verification-gates field note](../field-notes/agent-pipeline-verification-gates.md#layer-1-shape--did-the-test-really-fail-first), a coding pipeline designed by the author's colleagues forbids the implementing agent to "modify, skip, or delete a test QA wrote"; a test it believes is wrong goes to a person instead. The QA skill also lists fake-test anti-patterns, such as asserting only `is not None` or only that a mock was called.
- The [Tax AI field note](../field-notes/tax-ai-feedback-driven-improvement.md#practical-extension-what-would-make-this-loop-trustworthy) reads a published case in which the coding agent that fixes failures can also investigate grading and propose a fix. Fixing an invalid grader can be legitimate, the author notes, but a score raised by changing it is "not evidence of better task behavior" until the change is reviewed and comparisons are rerun; these are the author's questions, not controls verified in the product.

These are contributor field notes, not course examples.

## Check your understanding

After training, a model triggers the monitor less often, but external tests find the same number of manipulated results. Which measurement improved, and which intended behavior did not?
