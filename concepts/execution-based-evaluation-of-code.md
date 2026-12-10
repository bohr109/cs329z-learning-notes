# Execution-based evaluation of code

**Course source:** [Lecture 18: Evaluation I](../lectures/18-coding-and-software-agents.md#part-3-evaluation-i---from-code-similarity-to-real-software-tasks-pdf-pages-26-50) | [PDF pages 28-33](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=28), [46-49](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=46), and [80](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=80)

## The question

What does a passing test establish about generated code, and what can it leave unknown?

## Check behavior where it matters

Execution-based evaluation runs the submitted code and compares its observed behavior with a criterion. In the lecture's factorial example, a recursive implementation returns 120 for an input of 5. A candidate that looks more like the reference returns 24 because it skips the last factor. The test checks the required result directly. [PDF page 29](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=29)

| Benchmark | What executes | What a pass establishes |
| --- | --- | --- |
| **HumanEval** | A completed Python function. | The function produces the expected results on the tested cases. [Paper](https://arxiv.org/abs/2107.03374) |
| **SWE-bench** | A repository after the candidate patch is applied. | The patch addresses the tested issue behavior and preserves the existing behavior checked by the suite. [Paper](https://arxiv.org/abs/2310.06770) |
| **ProgramBench** | A built reimplementation of a reference executable. | The new program matches the reference on the behaviors exercised by the benchmark. [Paper](https://arxiv.org/abs/2605.03546) |

## Distinguish applying a patch from resolving the task

A patch that applies can be installed on the specified repository snapshot. **Fail-to-pass tests** should fail before the repair and pass after it, showing that the patch changed the targeted behavior. **Pass-to-pass tests** should pass both before and after, providing evidence against regressions on those cases. A patch can apply cleanly and still fail either group. [PDF pages 46-49](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=46)

Behavioral tests allow implementations that differ from the historical fix, as long as they satisfy the tested requirements. Coverage and fairness still matter. A suite can omit a regression or reject a valid solution by requiring something the task never specified. See [grader design and evidence](grader-design-and-evidence.md) and [verifiable tasks and environment synthesis](verifiable-tasks-and-environment-synthesis.md).

## Distinguish grading from feedback during the attempt

An execution-based grader can run after a single submission. In an interactive protocol such as InterCode, the model also sees execution results while working and can revise its next action. Two evaluations can use the same final check while giving the systems different chances to investigate and recover. Report the tools and turn budget when comparing their results. [PDF pages 34-41](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=34)

## Check your understanding

A patch applies and passes the test for the reported bug, but an existing behavior fails its regression test. What did each check establish? If two implementations pass the full suite, what would you test next to compare their performance?
