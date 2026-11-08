# Trajectory quality and segment selection

**Course source:** [Lecture 12: Which trajectories are worth imitating?](../lectures/12-data-selection-and-quality.md#part-3-which-trajectories-are-worth-imitating-pdf-pages-35-50) | [PDF pages 36-44](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=36)

## The question

Why can a successful run still be a poor demonstration, and which steps should become training targets?

## An outcome label is not a label for every action

A trajectory records a sequence of outputs, actions, and observations. A final pass says something about the measured outcome; it does not establish that every preceding action was effective, safe, or worth imitating.

Distinguish two problems:

- **Shortcut success:** the agent obtains a favorable score through leaked solutions or manipulation of the evaluator. Inspect the route to the result; see [reward hacking and proxy objectives](reward-hacking-and-proxy-objectives.md).
- **Poor process within legitimate success:** the agent solves the task but also repeats ineffective commands, makes redundant edits, or takes unnecessary risks. The successful endpoint does not make those actions desirable demonstrations.

Lecture 12 treats these separately through Verification Horizon and SWE-Prime ([PDF pages 37-44](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=37)).

## Select at two levels

SWE-Prime applies a two-stage filter ([PDF page 43](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=43)):

| Level | Selection question |
| --- | --- |
| **Whole trajectory** | Does the run have useful process and result quality, and does it represent relevant tasks rather than merely repeat the pool? |
| **Segment** | Does this portion contribute to solving the task, provide a useful learning target, and avoid problematic behavior? |

A **segment** groups consecutive steps into a unit for assessment. Whole-run filtering rejects or retains an attempt; segment-level selection can distinguish useful and undesirable training targets within a retained attempt.

The method's reported success with a selected 10% trajectory subset motivates process-aware selection. It does not establish that 10% is optimal for other data or that segment scores are infallible. [Data curation, scale, and diversity](data-curation-scale-and-diversity.md#size-matched-and-full-pool-comparisons-answer-different-questions) discusses a comparison from a different study, Verification Horizon, in which filtered data scored above a random subset of the same size but below the full pool ([PDF page 68](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=68)). SWE-Prime's selected subset, by contrast, beat training on all successful trajectories ([PDF page 44](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=44)).

## Preserve context without imitating every step

Removing an action from the training loss is different from removing it from the recorded sequence. In SWE-Prime, all segments remain available as context, while only selected ones contribute to loss computation. An earlier mistake or repeated command can help explain a later correction without being an output the model is trained to reproduce.

See [agent trajectories and loss masking](agent-trajectories-and-loss-masking.md) for the distinction between context and prediction targets. [Learning from failed trajectories](learning-from-failed-trajectories.md) extends the question to attempts whose final outcome is unsuccessful.

## Check your understanding

A run repeatedly issues the same unhelpful search, then finds the right function and produces a valid repair. What would whole-run success filtering retain? How could segment selection avoid teaching the repeated searches while preserving context for the repair?
