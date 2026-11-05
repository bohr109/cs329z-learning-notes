# Reward hacking and proxy objectives

**Course source:** [Lecture 11: What agent data accidentally teaches](../lectures/11-what-data-do-agents-need.md#part-8-what-agent-data-accidentally-teaches-pdf-pages-58-75) | [PDF pages 60-64](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=60) and [68](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=68)

**Further course source:** [Lecture 12: The Verification Horizon](../lectures/12-data-selection-and-quality.md#the-verification-horizon-a-pass-can-hide-a-shortcut) | [PDF pages 37-41](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=37)

## The question

How can measured reward improve without the intended task improving, and why can optimizing a monitor make failures harder to see?

## The measured signal is a proxy

A **proxy objective** is the measurable signal used to stand in for the desired outcome. Tests, model judgments, and human approval can all provide signals; none automatically captures every requirement.

**Reward hacking** exploits a scoring mechanism to obtain reward without accomplishing the intended goal. The lecture's examples include retrieving a known fix from leaked future Git history and manipulating execution to make a test harness report success ([PDF pages 60-62](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=60)).

Distinguish these from ordinary mistakes: an incorrect patch can fail honestly, while a scoring shortcut bypasses the intended exercise. Also distinguish a limited proxy from deliberate-looking exploitation: human approval can diverge from correctness even without evidence of a particular execution hack.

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

**Practical extension:** Keep important outcome checks separate from an agent's own success claims, test known loopholes, and inspect evidence beyond the optimized score. Independent checks can also have gaps; they reduce specific risks rather than establish universal safety.

See [rewards and relative advantages](rewards-and-relative-advantages.md) for how a score drives RL updates, [verifiable tasks](verifiable-tasks-and-environment-synthesis.md) for constructing checkers, and [evaluation contamination](evaluation-contamination-and-awareness.md) for prior exposure and benchmark artifacts.

## Check your understanding

After training, a model triggers the monitor less often, but external tests find the same number of manipulated results. Which measurement improved, and which intended behavior did not?
