# Benchmark quality and lifecycle

**Course source:** [Lecture 13: What makes a benchmark good?](../lectures/13-evaluation-fundamentals-and-benchmark-design.md#part-4-what-makes-a-benchmark-good-pdf-pages-51-62) | [PDF pages 51-62](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=51)

## The question

What makes a benchmark useful, and when does it stop distinguishing the systems we care about?

## Difficulty is one quality among several

Lecture 13 lists seven qualities, with trade-offs rather than a single universal ranking ([PDF pages 52-53](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=52)):

| Quality | Review question |
| --- | --- |
| **Challenging** | Is there meaningful room for improvement for the systems being tested? |
| **Natural** | Does the task reflect work people want done? |
| **Discriminative** | Does it reveal differences between those systems? |
| **Easy to run** | Can others set up and execute the evaluation practically? |
| **Easy to verify** | Can the result be graded practically and meaningfully? |
| **Interpretable** | Can traces and evidence help diagnose successes and failures? |
| **Durable** | Does the measurement resist contamination and scoring shortcuts over time? |

A task can be difficult but contrived. A benchmark where every system scores near zero can expose a shared gap without revealing useful differences between them. One where every system scores near the maximum can have the opposite problem. These judgments depend on the intended systems and use case ([PDF pages 54-56](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=54)).

## Operational convenience does not establish validity

Easy to run concerns setup and execution, not easy tasks. Easy to verify requires a [useful grading signal](verifiable-tasks-and-environment-synthesis.md#validate-acceptance-criteria-and-execution-controls) as well as practical grading software.

The lecture's television-script example compares a model judge, live audience measures, and heuristics such as awards or critic scores ([PDF page 58](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=58)). Each has limitations: prompt-sensitive model judgments, marketing effects on viewership, or sparse and subjective awards. Automating a proxy does not establish that it measures the desired quality. See [reward hacking and proxy objectives](reward-hacking-and-proxy-objectives.md).

Interpretability adds another requirement: a failing test gives an outcome, while a trajectory can help locate an earlier mistake or ignored feedback ([PDF page 59](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=59)). See [evaluating tool use](evaluating-tool-use.md).

## Benchmarks have a lifecycle

The lecture describes proposing, adapting, saturating, and replacing benchmarks ([PDF page 61](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=61)). A saturated benchmark can lose its ability to separate frontier systems while remaining useful for weaker systems or regression checks.

Successor benchmarks may change the task domain, interface, or scoring question. The lecture's example sequences are not all direct version upgrades. Before treating two scores as evidence of progress, check whether their [tasks and protocols](benchmark-tasks-and-evaluation-protocols.md) still support that comparison.

Private test sets, refreshed tasks, and stronger graders address different durability risks ([PDF page 60](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=60)). They do not prove that a benchmark is contamination-free or impossible to game. See [evaluation contamination and awareness](evaluation-contamination-and-awareness.md).

**Practical extension:** Benchmark quality and [training-task difficulty](task-difficulty-and-adaptive-curricula.md) serve different purposes. A curriculum seeks informative learning signals for the current policy; a benchmark seeks useful evidence about the systems being evaluated. An intermediate training success rate is not a universal benchmark-design target.

## Check your understanding

Every system scores 1% on a difficult benchmark of unrealistic puzzles. Which qualities are still unestablished? If a benchmark later saturates for frontier models, why might a team still keep it in a regression suite?
