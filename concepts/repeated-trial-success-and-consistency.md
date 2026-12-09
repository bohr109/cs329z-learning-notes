# Repeated-trial success and consistency

**Course source:** [Lecture 15: Handling nondeterminism](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#part-5-handling-nondeterminism-pdf-pages-83-88) | [PDF pages 83-88](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=83)

**Earlier course source:** [Lecture 4: Why repeat the same task?](../lectures/04-tool-use.md#why-repeat-the-same-task-passk)

## The question

Do we need one successful attempt within a budget, or consistent success across every attempt?

## State what is repeated

A **trial** is a complete attempt at the task under the stated evaluation conditions. An activity can retry several times inside one trial. Repeating whole trials and repairing one attempt using feedback are different protocols; see [evaluating long-running agents](evaluating-long-running-agents.md).

| Metric | Per-task question |
| --- | --- |
| Single-attempt success | How often does one attempt succeed? |
| `pass@k` | Does at least one of `k` attempts succeed? |
| `pass^k` | Do all `k` attempts succeed? |

Compute repeated-trial metrics per task before averaging across the task set. The caret notation in `pass^k` does not instruct us to raise the benchmark's overall average to a power.

## Estimate from observed trials

For a task with `n` recorded trials and `c` successes, and `1 <= k <= n`:

```text
estimated pass@k = 1 - C(n - c, k) / C(n, k)
estimated pass^k = C(c, k) / C(n, k)
```

`C(a, b)` counts unordered groups of `b` items selected from `a`, and is zero when `b > a`. At least one success excludes all-failure groups. All-success groups contain only successes. Both estimators equal `c/n` when `k = 1`.

**Practical extension: one shared example.** With five trials and two successes, there are ten pairs. Three pairs contain only failures, so estimated `pass@2 = 1 - 3/10 = 70%`. Only one pair contains two successes, so estimated `pass^2 = 1/10 = 10%`. This is arithmetic on observed trials, not a guarantee about future calls.

If a task's true single-attempt success probability is `p` and attempts are independent under fixed conditions, its population probabilities are `1 - (1 - p)^k` and `p^k`. Substituting a sample fraction into these expressions is not the same as the combination-based estimators. The [lecture's worked examples](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#why-the-slides-two-agents-have-the-same-average) explain why the observed four-trial example gives about 83% and 17%, while a hypothetical known 50% coin flip gives 75% and 25%.

## An average hides where failures occur

An agent that passes half its trials on every task and one that always passes half the tasks but always fails the rest can share the same average. Retries can help the former while doing little for the latter's unsolved tasks. An overall average loses that task-level structure.

More allowed attempts generally make at-least-one success easier and all-success consistency harder for a task with a nontrivial failure chance. Report `k`, `n`, task counts, grading rules, exclusions, and the cost of the whole procedure.

## Match the metric to deployment

`pass@k` is useful when candidates can be checked before one is selected, such as patches tested before integration. It does not measure the selector's ability to find the successful candidate. `pass^k` emphasizes consistency when attempts reach users or change the world, such as purchases or customer-service interactions.

Neither metric measures failure severity or grants authority to act. Both inherit the grader's mistakes. Adaptive retries, shared state, and correlated failures require the protocol to be described rather than silently treated as independent draws. See [benchmark tasks and evaluation protocols](benchmark-tasks-and-evaluation-protocols.md) and [evaluation uncertainty and cost](evaluation-uncertainty-and-cost.md).

## Connection to practice

The [nondeterministic-agent testing note](../field-notes/testing-non-deterministic-agents.md#handling-non-determinism-repeated-runs--a-pass-rate-gate) describes a deployed-system promotion gate based on average pass rate and explicitly distinguishes it from `pass^k`. This is a contributor's implementation choice, not evidence that the two metrics are interchangeable.

## Check your understanding

Why does finding one correct patch among five candidates answer a different question from executing five customer actions with one success? If later attempts receive earlier failures as feedback, what protocol are you actually measuring?
