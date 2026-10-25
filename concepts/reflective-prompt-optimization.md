# Reflective prompt optimization

**Course source:** [Lecture 9: Context optimization](../lectures/09-optimization.md#part-2-context-optimization-pdf-pages-12-69) | [PDF pages 23-69](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=23); [Lecture 5: DSPy](../lectures/05-frameworks-and-orchestration.md#part-2-dspy---signatures-modules-and-optimizers-pdf-pages-19-51)

## The question

How can measured results and model-generated feedback improve reusable prompts, rather than only revise one answer?

## Propose, evaluate, and select

Reflective prompt optimization uses information from earlier attempts to propose candidate instructions, then runs the task to assess them. The target model's weights can remain fixed. A convincing explanation for a proposed prompt is not evidence that it works; evaluation supplies that signal. See [LM programs and metric-driven optimization](lm-programs-and-optimization.md).

The lecture contrasts several mechanisms:

| Method | How it proposes or selects changes |
| --- | --- |
| **OPRO** | A model sees prior instructions and their measured scores, then proposes another instruction ([pages 24-25](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=24)). |
| **MIPROv2** | Proposes grounded instructions and searches their combinations with bootstrapped demonstrations ([pages 26-63](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=26)). |
| **TextGrad** | Propagates textual feedback through a system toward prompts that contributed to its output ([page 64](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=64)). |
| **GEPA** | Revises candidates using execution feedback, preserves complementary task strengths, and can merge improvements across modules ([pages 65-69](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=65)). |

TextGrad's textual gradients are language-based feedback, not numerical derivatives through arbitrary tools. GEPA's illustrated Pareto selection concerns performance across tasks; it does not necessarily mean a cost-versus-quality frontier.

## Grounding and search beliefs in MIPROv2

**Grounding** means giving the instruction-proposal model relevant task context: program and data summaries, successful execution traces, and prompting tips. The proposal model writes instructions; the task model later receives the selected instruction, demonstrations, and a task input. These are different roles, even if they use the same underlying LLM.

An **instruction** describes the desired behavior. A **demonstration set** shows completed examples of it. The search evaluates their combinations, not just each instruction or example independently. See [few-shot demonstrations and bootstrapping](few-shot-demonstrations-and-bootstrapping.md).

**Search beliefs** are the optimizer's current estimates of which configurations are promising, based on observed scores. MIPROv2's Bayesian surrogate model guides the next experiments and is updated as evaluations arrive. These estimates are not the task LLM's weights or its confidence in an answer. Minibatch evaluations reduce the work per trial; periodic full evaluations provide broader comparisons.

## Bound the claim of improvement

The lecture's benchmark results are evidence for the displayed setups, not universal rankings. **Practical extension:** Separate proposal and selection cases from final evaluation, inspect failure categories as well as average scores, and account for search cost and recurring prompt length. An optimizer cannot establish requirements omitted from its metric.

For the difference between retrying one task and improving a reusable configuration, see [feedback-grounded revision](feedback-grounded-revision.md). For code-editing experiment loops, see [agent-driven optimization](agent-driven-optimization-loops.md).

## Check your understanding

An instruction-proposal model writes a fluent revision, but the task score falls. Which evidence determines whether to keep it? When the search updates its beliefs after that trial, have the task model's weights changed?
