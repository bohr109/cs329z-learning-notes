# Benchmark tasks and evaluation protocols

**Course source:** [Lecture 13: Agent benchmarks](../lectures/13-evaluation-fundamentals-and-benchmark-design.md#part-3-agent-benchmarks-task-definition-and-evaluation-protocol-pdf-pages-29-50) | [PDF pages 29-50](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=29)

## The question

What does a benchmark define, and how do budgets, tools, attempts, and stopping rules change the comparison?

## Separate the task from the attempt conditions

An agent benchmark combines a **task formulation** with an **evaluation protocol**. Knowing the task set alone does not tell us how a system was allowed to solve it.

| Layer | What it specifies | Example |
| --- | --- | --- |
| **Problem statement** | Goal, constraints, and expected deliverable. | Repair the bug described in an issue. |
| **Environment** | Initial state, assets, available actions, and observations. | A repository snapshot, dependencies, and terminal access. |
| **Verification** | What counts as success or earns partial credit. | Tests of the repair and existing behavior. |
| **Evaluation protocol** | How the system attempts tasks and how results are aggregated. | Attempts per issue, time limit, model settings, tool access, and reporting rules. |

The first three define the task formulation ([PDF pages 32-36](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=32)). The protocol supplies the conditions of the experiment ([PDF page 37](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=37)). See [verifiable tasks and environment synthesis](verifiable-tasks-and-environment-synthesis.md) for constructing executable exercises.

[Lecture 18's comparison of coding benchmarks](../lectures/18-coding-and-software-agents.md#compare-benchmarks-by-the-work-they-ask-agents-to-do) illustrates how the problem statement changes what the score means. SWE-bench gives the agent a reported issue. SWE-sweep gives it a repository and asks it to discover and repair unspecified bugs. The second setup measures discovery alongside repair. Compare scores in light of which clues the task supplies and what the verifier counts as a successful fix. [PDF page 46](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=46) · [PDF page 82](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=82)

## Grade the evidence the task requires

A text-response evaluation can grade a returned answer. An interactive evaluation may also need submitted files, final environment state, or the trajectory ([PDF pages 30-31](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=30)). A final claim that an order changed does not establish that the database changed.

An agent's deliverable can still be text, as in BrowseComp. Nor must every verifier inspect every action: the relevant evidence depends on the task's requirements. [Evaluating tool use](evaluating-tool-use.md) separates call, trace, outcome, and repeatability checks.

## A stopping rule is not a success rule

A run can end because the agent submits, a turn limit is reached, or a time or compute budget is exhausted. Those conditions determine when the attempt stops. The verifier determines how to score the work produced.

Similarly, one complete trial can contain several tool retries. Repeating whole trials and retrying an activity inside a trial are different operations; see [evaluating long-running agents](evaluating-long-running-agents.md).

## State which system is being compared

A fixed-harness comparison and a bring-your-own-harness comparison answer different questions. The latter can intentionally compare complete systems with different scaffolds. Neither permits an unexplained change in the declared resource or access rules.

**Practical extension:** If one system gets one attempt and another gets five plus a submission-selection mechanism, a higher score measures performance under that expanded procedure. It does not isolate an improvement in the base model. Report selection and resource use as part of the system being evaluated. See [agent harness design](agent-harness-design.md), [reproducible and honest evaluation](reproducible-and-honest-evaluation.md), and [evaluation uncertainty and cost](evaluation-uncertainty-and-cost.md).

## Connection to practice

The [reference-answer field note](../field-notes/extraction-scores-and-changing-ground-truth.md#course-connections) applies Lecture 13's task formulation to a document-extraction evaluation scored against a customer-supplied reference table. Review found expected values copied from the document, a value supplied by a business convention, and addresses held in back-office records but absent from the document. The author reads the request, environment, and verification rule as the choices that "determine whether a value should be read, derived, or obtained from another source", and notes that scoring a task with or without an agreed filling rule "requires that distinction to be settled first." This is contributor experience, not a course example.

## Check your understanding

Two systems use the same issue set and tests, but only one can browse the internet and retry whole tasks. Which parts of their task formulation match, which protocol conditions differ, and what claim would their score comparison support?
