# Distillation and on-policy learning

**Course source:** [Lecture 9: Weight optimization](../lectures/09-optimization.md#part-3-weight-optimization-pdf-pages-70-104) | [PDF pages 74-79](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=74) and [96-104](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=96)

## The question

How does imitating a teacher's demonstrated solutions differ from receiving teacher guidance on the student's own attempts?

## SFT and distillation overlap

**Supervised fine-tuning (SFT)** trains on reference tokens or actions from demonstrations. **Distillation** transfers behavior from a teacher model to a student. SFT on teacher-generated solutions is therefore a form of sequence-level distillation. SFT can also use human-written examples, so model-to-model distillation is not inherent to all SFT.

OpenThoughts-Agent and FireAct illustrate collecting and filtering teacher trajectories for student fine-tuning ([PDF pages 74-79](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=74)). Their examples can include reasoning and tool-use sequences. Using the same records as few-shot prompt examples instead would not update weights; see [demonstrations and bootstrapping](few-shot-demonstrations-and-bootstrapping.md).

## Whose trajectory produces the training context?

A **policy** chooses the next token or action given context. **On-policy** learning samples attempts from the student's current policy. **Off-policy** demonstration training uses trajectories from another source, such as a teacher, rather than the current student.

| Setup shown in the lecture | Trajectory source | Feedback |
| --- | --- | --- |
| **Teacher-generated SFT** | Collected teacher solutions. | Reference tokens to imitate. |
| **RL** | Student attempts. | Task rewards; see [rewards and relative advantages](rewards-and-relative-advantages.md). |
| **On-policy distillation** | Student attempts. | Teacher token probabilities at student-generated prefixes. |

A **prefix** is the generated history before a token. In on-policy distillation, the teacher evaluates tokens conditioned on the student's history, including mistakes the teacher might not make in its own solution ([PDF pages 97-100](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=97)). This provides guidance at the states the student actually visits.

The shown loss compares student and teacher probabilities on student-sampled responses using student-to-teacher KL divergence. It updates student weights. A text-only teacher critique is a different signal from the token probabilities used by this setup.

## Why the distinction matters

**Practical extension: a learning analogy.** Teacher-generated SFT resembles studying an expert's worked solution; on-policy distillation resembles expert guidance on your own attempt. Both transfer knowledge, but only the latter uses the student's current attempts as the trajectory source in this comparison.

The lecture's arithmetic example contrasts one final RL reward with teacher guidance at many token positions ([PDF pages 98-99](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=98)). Dense guidance can distinguish local decisions, but teacher probability is not independent proof of factual correctness. The lecture's reported efficiency comparison is specific to its experiments, not a universal ranking.

The [lecture-cited explanation](https://thinkingmachines.ai/blog/on-policy-distillation/) develops this mechanism. For training-stage context, see [training stages](training-stages.md); for choosing methods, see [LM programs and optimization](lm-programs-and-optimization.md).

## Teacher performance and teaching value are different

The [teacher ablation in Lecture 11](../lectures/11-what-data-do-agents-need.md#training-trends-specialization-collapse-and-teacher-choice) compares students trained on different teachers' trajectories ([PDF page 74](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=74)). In that setup, GPT-5.3-Codex demonstrations produce weaker student results than GLM-4.7 demonstrations, despite the former's stronger solving performance. The table measures downstream student behavior, not just teacher accuracy.

Selecting a teacher therefore requires measuring what the student learns from its demonstrations. The reported ordering does not establish a universal best teacher or the cause of the difference. Keep this separate from the on-policy/off-policy distinction: teacher choice and the source of training prefixes answer different questions. See [synthetic demonstrations and data provenance](synthetic-demonstrations-and-data-provenance.md) for how examples and annotations are produced.

## Check your understanding

A teacher generates 10,000 solutions before student training begins. Does SFT on those solutions become on-policy merely because it is distillation? What changes when the teacher instead scores tokens at prefixes generated by the current student?
