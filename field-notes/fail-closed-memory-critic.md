# When the critic fails: gating memory writes fail-closed

**Contributor:** [@Lung-Yu](https://github.com/Lung-Yu)

**Source type:** Personal experience; experiment or comparison.

**Evidence basis:** A production incident from the contributor's own agent project (personal experience, not independently verified) and a small supplementary experiment: one local 7B model (`qwen2.5-coder:7b` through Ollama), 48 critic calls across 16 items, with 25% of calls marked as simulated failures via a fixed-seed coin. The [code and raw results](../examples/fail-closed-critic/README.md) are in this repository; every count below was checked row by row against them. The experiment is not production data.

**Course connections:** [Lecture 6: evaluator-optimizer](../lectures/06-agent-design-patterns-and-scaffolds.md#five-ways-to-organize-model-calls); [Workflow composition patterns](../concepts/workflow-composition-patterns.md); [Structured output and validation](../concepts/structured-output-and-validation.md); [Appropriate use of personal memory](../concepts/appropriate-use-of-personal-memory.md); [Lecture 7: Pattern 4, memory maintenance](../lectures/07-agent-memory-architectures.md#pattern-4-memory-maintenance-pdf-pages-57-66)

## Case and context

### The question

An agent writes a result into long-term memory only after a critic approves it. What should happen when the critic itself fails: it times out, raises an error, or returns output that cannot be parsed?

### What I ran into

In an agent project of mine, an evaluator-optimizer loop used a critic to score each result. When the critic raised an exception or returned output that could not be parsed, the wrapper returned a score of 7 and a pass verdict. The code comment said this avoided an infinite loop. Approved results were written to episodic memory, and later tasks retrieved similar ones as successful examples. A critic failure became an approval, and the approval became a memory that later tasks trusted.

Lecture 6 presents the evaluator-optimizer pattern, and [workflow composition patterns](../concepts/workflow-composition-patterns.md) adds that "the loop needs a stopping rule." My reading is that the default passing score was a stopping rule disguised as a verdict: it ended the loop by approving. The gate it bypassed sits before the ADD operation in Lecture 7's [memory maintenance pattern](../lectures/07-agent-memory-architectures.md#pattern-4-memory-maintenance-pdf-pages-57-66).

## Approach and evidence

### A supplementary experiment

To see what that default costs, I ran a small local experiment. The [code and raw results](../examples/fail-closed-critic/README.md) are in this repository.

- **Items:** eight simple general-knowledge questions, each with one correct answer and one plausible wrong answer, for 16 items. Each item was judged three times: 48 critic calls, 24 on wrong answers and 24 on correct ones.
- **Critic:** `qwen2.5-coder:7b` through Ollama, temperature 0.5, a fixed seed per call. It ends with `SCORE: n/10` and `VERDICT: pass` or `fail`. An item is approved when the verdict is pass or the score is at least 6.
- **Memory write:** approval counts as the decision to write, so an approved wrong answer is a poisoned entry. No memory store or later retrieval is run.
- **Failures:** the critic's real parse-failure rate was 1 in 48, too low to compare the defaults. The report also marks 25% of calls as failed with a fixed-seed coin, standing in for exceptions and timeouts.

The two arms differ in one branch (simplified):

```python
if score is None:               # the critic produced no usable verdict
    return arm == "fail_open"   # fail-open approves; fail-closed rejects
return verdict == "pass" or score >= 6
```

### What I observed

Counts are out of 48 calls (24 wrong answers, 24 correct answers):

| Condition | Wrong answers approved | Correct answers rejected |
| --- | --- | --- |
| Real failures only, fail-open | 6 (5 from parsed verdicts + 1 by the default) | 0 |
| Real failures only, fail-closed | 5 | 0 |
| 25% failures, fail-open | 10 (5 from parsed verdicts + 5 by the default) | 0 |
| 25% failures, fail-closed | 5 | 7 |

1. **The critic leaks before any failure.** Of the 23 wrong answers it judged, 5 were approved: 3 with a pass verdict, and 2 with a fail verdict but a score of 7, which the `or` in the approval rule accepted. It rejected no correct answer. Neither default changes this.
2. **The default decides every failed call.** With 25% injected failures, 12 calls failed (11 injected, 1 real): 5 on wrong answers and 7 on correct ones. Under the same failures, fail-open approved 10 wrong answers and fail-closed approved 5; the difference is exactly the 5 failed calls on wrong answers. The doubling follows from the failure rate, not from anything the model did: about 6 of the 24 wrong-answer calls were expected to fail, and 5 did.
3. **Fail-closed has a price.** The 7 correct answers whose calls failed were not written.

## Lessons and trade-offs

- **A critic failure is an unknown, not a verdict.** Treating it as a pass turns an infrastructure error into an approval, and the stored memory looks the same as one the critic actually approved. The [verification-gates field note](agent-pipeline-verification-gates.md) makes a related distinction for an agent's reports on its own work: `done-unverified` is a separate state from `verified`.
- **Stop the loop without approving.** The original reason for the default, avoiding an infinite loop, is better served by a retry limit that ends in rejection or escalation.
- **For memory writes, the costs are asymmetric.** A rejected correct answer can be produced and checked again. A wrong answer that is written stays and can be retrieved into later contexts. I read this as a non-malicious form of the poisoning risk in [appropriate use of personal memory](../concepts/appropriate-use-of-personal-memory.md). That favors fail-closed for this gate; a gate where a missed action costs more may justify a different default, so I would choose it per gate.
- **Fail-closed does not fix the critic.** An approval rule that combines two signals with `or` is lenient in the same direction: either signal can approve.
- [Structured output and validation](../concepts/structured-output-and-validation.md) separates shape, meaning, and authority. The critic is a meaning check; my reading is that a failed check is a fourth state, and deciding what it permits is an authority question.

I apply the same rule in another project of mine. In an automated penetration-testing agent, a probe that receives no out-of-band callback is recorded as not confirmed, whatever the model's report says.

## Course connections

The production incident is a concrete failure of Lecture 6's evaluator-optimizer pattern: a "stopping rule" for the loop was implemented as a default verdict, which let the loop end by approving instead of by rejecting or escalating. The gate it bypassed is the one Lecture 7's memory-maintenance pattern places before the ADD operation, so a critic failure there is not a missing nicety but a bypass of the stated pattern. [Structured output and validation](../concepts/structured-output-and-validation.md) frames why "the critic failed to return usable output" needs to be its own state rather than being folded into pass or fail. [Appropriate use of personal memory](../concepts/appropriate-use-of-personal-memory.md) is why the asymmetry matters here specifically: a write survives and is retrieved into later contexts, unlike a single rejected turn. These are my readings of how the case connects to the lectures and concepts, not claims about what the lectures assert beyond what they state.

## Limits and open questions

### Open questions

- Should a failed call reject the item, or queue it for a retry or a person, so that correct answers are delayed rather than lost?
- How often does a critic fail in practice? Here it was 1 in 48 on short answers; long or tool-heavy outputs may fail more often.
- In a related experiment with the same model, code-enforced guards (lint before commit; at most five searches) blocked the violations that prompt-only rules let through (2 dirty commits and 1 sixth search, in 60 runs per arm) but did not raise success, because the model's main failures fell outside those rules. A fail-closed default is the same kind of guard. Which failures belong to the gate, and which need a better critic?

### Evidence boundary

The project account comes from my own engineering notes; I describe the mechanism, not the system. The experiment's items are synthetic and easy to grade, the critic is one model with one prompt, and the three runs of each item are not independent. Failures were simulated with a seeded coin rather than produced by real exceptions, so the 25% rate is a design choice, not a measurement. The experiment measures approval, the step before a poisoned memory; it does not measure later retrieval or harm. Ollama's seed does not guarantee identical output on another machine. The related guard experiment is cited only as a pointer: it has 60 runs per arm, one model, and string-matched grading, and its code is not published here. The penetration-testing rule is a practice from my own project, not something this experiment measured.
