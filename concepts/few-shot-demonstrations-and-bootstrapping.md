# Few-shot demonstrations and bootstrapping

**Course source:** [Lecture 9: Context optimization](../lectures/09-optimization.md#part-2-context-optimization-pdf-pages-12-69) | [PDF pages 13-22](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=13) and [27-34](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=27)

## The question

How can we choose useful worked examples for a model, and where can those examples come from when our dataset contains only final answers?

## Demonstrations are context, not weight updates

A **shot** is one completed example in the prompt. An input-answer pair shows the task and response format; a worked example may also contain generated reasoning. The new question to answer is not another demonstration. Few-shot prompting uses these examples during generation without changing the target model's weights ([PDF page 14](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=14)).

Example selection and ordering are design choices. The same demonstrations in a different order can produce different predictions. The lecture's ordering study compares candidate orders using a probing set, rather than assuming that all arrangements work equally well ([PDF pages 15-18](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=15)).

The study distinguishes **global entropy**, the spread of predicted labels across probe inputs, from **local entropy**, uncertainty between labels for an individual input averaged over the set. Its ordering-selection signal does not use the probe labels as correct answers. These prediction-based signals are not accuracy itself: a confident answer can be wrong, and varied predictions need not be correct. See the [lecture walkthrough](../lectures/09-optimization.md#global-versus-local-entropy-without-the-formulas) for examples.

## Bootstrap candidate worked examples

The DSPy/MIPROv2 pattern generates reasoning and outputs, then filters attempts using a task metric ([PDF pages 21-22](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=21), [27-34](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=27)):

1. Run an input through the [LM program](lm-programs-and-optimization.md).
2. Score the generated output against the task's requirements.
3. Retain accepted inputs, rationales, and answers as candidate demonstrations.
4. Search combinations of demonstrations and evaluate the resulting program.

For example, the Iris walkthrough retains a record containing flower measurements, a generated rationale, and a species answer. The original label helps evaluate the attempt; the generated rationale provides the worked explanation missing from a label-only dataset.

Acceptance establishes only what the metric checks. A correct species answer does not verify every statement in its rationale. Also distinguish demonstrations read inside a prompt from evaluation inputs on which the configured program is scored.

## What happens to a retained trace?

A successful trace can become prompt context or training data. DSPy's context-only use keeps the model weights fixed. STaR, introduced on [PDF page 20](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=20), also uses collected examples for fine-tuning. See [distillation and on-policy learning](distillation-and-on-policy-learning.md) for that distinction and [reflective prompt optimization](reflective-prompt-optimization.md) for searching instructions alongside demonstrations.

**Practical extension:** Reserve independent evaluation cases rather than using every case to generate or select demonstrations. Better performance on cases repeatedly used for selection does not establish generalization.

## Check your understanding

A generated explanation reaches the correct final answer through a false intermediate claim. Would an answer-only metric retain it? What would change if that retained trace were inserted into a prompt versus used for SFT?
