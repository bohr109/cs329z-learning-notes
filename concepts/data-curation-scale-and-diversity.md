# Data curation, scale, and diversity

**Course source:** [Lecture 12: More data, or better data?](../lectures/12-data-selection-and-quality.md#part-4-more-data-or-better-data-pdf-pages-51-67) and [takeaways](../lectures/12-data-selection-and-quality.md#part-5-takeaways-pdf-pages-68-70) | [PDF pages 51-68](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=51)

## The question

How do we distinguish gains from better selection, more examples, or broader coverage?

## Three dimensions can change independently

| Dimension | What changes? | What count alone misses |
| --- | --- | --- |
| **Curation** | Which examples are retained and how their behavior is checked or annotated. | A successful trace may still contain undesirable steps. |
| **Scale** | How many training examples are used. | More examples may repeat existing behavior or add misleading signals. |
| **Diversity** | Coverage of tasks, environments, repositories, and behavior. | Equal-sized datasets can expose the learner to very different situations. |

Selection can improve quality while also reducing coverage. Increasing size can introduce new situations or mostly add near-duplicates. A useful comparison identifies which dimensions actually changed.

## Ask what each experiment holds fixed

The lecture's studies answer different questions:

- **LIMI:** demonstrates a small, intensively curated set, with important benchmark and environment qualifications. Few examples do not imply little curation effort ([PDF pages 53-57](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=53)).
- **Orchard:** keeps the model, SFT recipe, and harness fixed while varying size and selection strategy. Compare rows for selection at fixed size and columns for scale within one strategy ([PDF pages 58-60](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=58)).
- **AgentRefine:** investigates transfer and robustness using diverse synthesized environments and mistake-and-correction behavior ([PDF pages 61-64](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=61)).
- **SWE-smith:** holds trajectory count at 700 while varying repository coverage. This tests diversity beyond merely increasing the number of traces ([PDF pages 65-67](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=65)).

These findings do not imply that a selector named "diverse" always wins, or that either small curated datasets or large pools are universally best. The candidate pool, model, recipe, and evaluation target all affect the comparison.

## Size-matched and full-pool comparisons answer different questions

The [final comparison on PDF page 68](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=68) reports scores of 21.61 for 9,139 randomly selected examples, 23.52 for 9,139 filtered examples, and 24.75 for the full 19,050-example set.

Filtering helps at the matched count, while the full pool scores higher still. This can happen when filtering removes low-value examples but also discards useful information. The result neither makes filtering pointless nor establishes that all questionable data should be kept.

## Generalization depends on the evaluation target

**Held-in** evaluation covers familiar environment distributions; **held-out** evaluation tests transfer beyond those settings. Held-in need not mean the exact evaluation examples were used for training. Specializing in one repository can help there while reducing performance elsewhere.

**Practical extension:** When evaluating a selection change, record the candidate pool, rule, retained count, model, recipe, and evaluation setup. Hold other variables fixed where possible. Improving on an unchanged target is evidence about that target, not automatically evidence of broader generalization.

See [trajectory quality and segment selection](trajectory-quality-and-segment-selection.md) for behavioral quality and [task difficulty and adaptive curricula](task-difficulty-and-adaptive-curricula.md) for selecting practice relative to the current model.

## Check your understanding

A small filtered set beats an equally sized random subset but loses to the full pool. What does each comparison establish? How would you test whether a broader repository mix helps independently of trace count?
