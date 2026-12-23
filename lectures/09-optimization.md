# Lecture 9: Optimization

**Course material:** [Lecture 9 slides][lecture-slides] | [Lecture video](https://www.youtube.com/watch?v=e_m99aR7_3Q) | [Course schedule](https://cs329z.stanford.edu/)

**Reading time:** about 50 minutes. **Helpful first:** [Lecture 5, Part 2: DSPy](05-frameworks-and-orchestration.md#part-2-dspy---signatures-modules-and-optimizers-pdf-pages-19-51).

The five parts follow the [lecture agenda on PDF page 6](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=6): conditions for optimization, context optimization, weight optimization, optimization with agents, and choosing a strategy. All five parts are drafted below.

Related reading: [Lecture 5: Frameworks and Orchestration](05-frameworks-and-orchestration.md); [LM programs and metric-driven optimization](../concepts/lm-programs-and-optimization.md).

Lecture 9 concept guides: [few-shot demonstrations and bootstrapping](../concepts/few-shot-demonstrations-and-bootstrapping.md); [reflective prompt optimization](../concepts/reflective-prompt-optimization.md); [distillation and on-policy learning](../concepts/distillation-and-on-policy-learning.md); [rewards and relative advantages](../concepts/rewards-and-relative-advantages.md); [agent-driven optimization loops](../concepts/agent-driven-optimization-loops.md); [self-improving systems](../concepts/self-improving-systems.md).

<details>
<summary>How this page cites sources</summary>

Slide links below use PDF page numbers.

Spoken explanations and classroom Q&A below are paraphrased from the video's automatic captions, which can contain recognition errors. Timestamp links start near the relevant discussion; follow it from that point for context. Practical extensions remain labeled separately, and the lecturer's opinions are distinguished from reported findings.

</details>

## Part 1: Conditions for optimization (PDF pages 3-11)

### What does optimization mean here?

The lecture opens with three ways to prompt PaLM 2-L-IT on math problems. The displayed scores differ: 71.8%, 80.2%, and 74.5% ([PDF page 3](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=3)). This illustrates that wording can affect the measured result for a particular setup. It does not establish a universally best phrase for other models or tasks.

The central idea is to communicate what we want through **data and evaluations**, then improve the system against that objective ([PDF pages 4-5](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=4)). In beginner's terms: collect representative tasks, define how to judge an attempt, change something, and measure whether the change helps.

Optimization in this lecture has a broader scope than training model weights. The later parts examine changes to context and prompts, changes to weights, and agents that run improvement experiments. Part 1 establishes what we need before those methods have a useful target.

### Three pillars: examples, a system, and a way to judge it

The [three-pillar diagram on PDF page 8](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=8) revisits the framing from Lecture 5. All three pillars are needed to optimize an AI system:

| Pillar | What it supplies | Examples in the slide |
| --- | --- | --- |
| **Data** | Tasks, examples, and feedback that express the behavior we care about. | Training data, rollouts, demonstrations, human feedback. |
| **System or model** | The thing whose behavior we can change and evaluate. | A language model, compound system/workflow, or agentic system. |
| **Evaluation and metric** | A procedure for judging attempts and measurements for comparing them. | Pass rate, exact match, an LLM judge, cost, latency. |

A **rollout** is a run of the model or agent on a task, including its sequence of actions and observations where applicable. A **demonstration** shows an example of the behavior we want. Human feedback can identify a mistake or explain a requirement that an example alone leaves unclear.

An evaluation asks whether an attempt meets the requirements; a metric records a result we can compare. For example, a set of task-level pass/fail judgments can produce a pass rate. The choice matters: improving a measured score only establishes improvement on what that evaluation actually checks. The existing [LM-program optimization guide](../concepts/lm-programs-and-optimization.md#optimize-what-the-metric-measures) illustrates this with a metric that ignores an extracted event name.

### Why optimize if models keep improving?

The lecture calls this **last-mile adaptation** ([PDF page 9](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=9)). A generally capable model still needs to work in a particular setting, with that setting's tasks and requirements. Once we know the setting, we can adapt the system to it.

This gives optimization a concrete purpose: improve behavior on the tasks the system actually serves. A stronger general model can help, while domain-specific examples and evaluations still communicate requirements that general capability alone does not specify.

### When is a system ready to optimize?

The [conditions on PDF page 10](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=10) identify three situations:

- **Relevant data and evaluations are available.** We have examples and checks suited to the domain we want to improve.
- **Examples and feedback express difficult requirements.** Some expectations are hard to state completely in a prompt. Evaluated cases can make those expectations more concrete.
- **Manual tuning has become difficult.** Many interacting components can make it hard to improve the system by adjusting each part by hand.

For a beginner, the first question is therefore: can we tell whether a candidate change is better on relevant tasks? The later algorithms need this signal to compare alternatives.

**Spoken explanation: examples can expose unstated requirements.** Returning to Lecture 5's calendar-email parser, the lecturer notes that a short request to extract dates and times leaves out operational details: the calendar integration needs a parseable date format, and an email may contain multiple events. Examples and evaluations can make these expectations visible to an optimizer even when the initial prompt omits them. The evaluation still has to check the requirements we care about ([lecture video, 7:43](https://youtu.be/e_m99aR7_3Q?t=463)).

### What benefits are we looking for?

The [benefits on PDF page 11](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=11) span both quality and operational needs:

| Goal | What an improvement could look like |
| --- | --- |
| **Reliability** | Fewer recurring errors and more consistent task performance. |
| **Domain adaptation** | Better handling of specialized workflows and requirements. |
| **Cost and latency** | Maintaining quality with a smaller model, shorter prompts, or fewer tool calls. |
| **Learning from experience** | Turning successful trajectories and failure feedback into lasting improvements. |
| **Adaptability** | Adjusting as models, tools, and task requirements change. |

These are possible goals, not outcomes guaranteed by applying an optimizer. The relevant evaluation should establish which goal improved and whether other requirements still hold.

<a id="practical-extension-turning-alert-feedback-into-an-optimization-target"></a>

### Practical extension: turning feedback into an optimization target

As an illustrative example, suppose an investigator returns valid resource values but recommends a change without enough evidence. The three pillars identify different needs:

- **Data:** Preserve the request, instruction version, tool results, proposed recommendation, and reviewed feedback.
- **System:** Identify the prompts, model calls, and programmatic checks that can change.
- **Evaluation:** Check evidence collection, reasoning, and support for the recommendation separately from parameter validity.

A parameter-validity metric alone would miss the unsupported recommendation. Making that failure observable clarifies the improvement target without selecting an optimizer or implying model training. This is an evaluation-design example, not a result reported in the slides.

**What to carry forward:** Useful optimization starts with representative data, a system we can change, and evaluations that express what improvement means. The next part explores changing prompts and demonstrations without changing model weights.

**Learning check:** An alert investigator always produces valid resource values, but sometimes recommends increasing resources without enough evidence. If its metric checks only parameter validity, what important failure would optimization miss? What would you preserve from a human-reviewed case so a later evaluation can detect it?

## Part 2: Context optimization (PDF pages 12-69)

### Improve what the model reads, without changing its weights

This part explores **few-shot optimization** and **reflective optimization** ([PDF pages 12-13](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=12), [23](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=23)). We can change the instructions, examples, and example order supplied to a model while keeping its weights fixed. The resulting artifact is an improved prompt or configured LM program, rather than a newly trained set of weights.

The distinction is useful when reading the slides: running on a *training set* does not necessarily mean updating model weights. Examples can also be used to search for better prompts. Weight optimization is the subject of Part 3.

### Few-shot examples: which ones, and in what order?

**Few-shot prompting** supplies a small number of demonstrations in the context before asking the model to handle another input ([PDF page 14](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=14)). A demonstration can show an input and answer, and sometimes the reasoning leading to that answer.

#### What counts as one shot?

One **shot** is one worked example supplied in the prompt. Page 14 illustrates this with translation pairs followed by an unfinished translation for the model to complete. The demonstrations communicate both the task and the expected answer format.

**Practical extension: a two-shot classification prompt.** This invented example makes the same structure explicit:

```text
Classify each message as positive or negative.

Message: "Everything worked perfectly."
Label: positive

Message: "The application keeps crashing."
Label: negative

Message: "Setup was surprisingly easy."
Label:
```

The first two completed input-answer pairs are the two shots. The last message is the new question, not a third demonstration. The model uses the examples while generating its answer; no weight update occurs. Without demonstrations this would be zero-shot prompting; with one, it would be one-shot prompting.

#### What is being optimized?

We can choose which examples to include, how many, their order, and whether they contain reasoning. These choices change the context supplied to the model. Few-shot optimization evaluates candidate choices rather than assuming that any examples will help equally.

The ordering study on [PDF pages 15-18](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=15) isolates one choice: can rearranging the same demonstrations change performance? For example, `A -> B -> C -> D` and `C -> D -> B -> A` contain the same information in a different order. The study examines how predictions vary with that order.

#### What is a probing set, and why use it?

A **probing set** is a collection of inputs used to observe how the model behaves under candidate orderings. In the page 15 diagram, different orders of the labeled demonstrations condition the pretrained language model (PLM), which generates material used to construct the probing set. The entropy-based selection step uses the probe inputs without treating their attached labels as ground-truth answers.

Think of two separate jobs:

1. **Demonstrations go into the prompt** to show the model how to do the task.
2. **Probe inputs are questions we ask under each candidate ordering** to examine the model's predictions.

With reliable labeled evaluation cases, we could compare predictions against their correct answers and calculate accuracy. This study explores prediction-based signals that do not require correct probe answers for the ordering-selection step. That is why the slides introduce entropy instead of simply counting correct predictions.

#### Global versus local entropy, without the formulas

The slides introduce two forms of **entropy**, a measure of how spread out a distribution is:

| Signal | What is being measured? | Intuition from the slides |
| --- | --- | --- |
| **Global entropy** | The distribution of predicted labels across the probe set. | Predicting both sentiment labels gives a more spread-out distribution than assigning every input the same label. |
| **Local entropy** | The label-probability distribution for each input, averaged over the probe set. | A near-even probability split is more uncertain than concentrating probability on one label. |

**Global entropy asks: across many inputs, does the model keep choosing the same label?** On [PDF page 16](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=16), `0` and `1` are sentiment labels. One ordering produces both labels across the four probe inputs; another produces only `0`. The mixed predictions have higher global entropy. The all-`0` predictions have lower global entropy. This is about the distribution across the set, not uncertainty about a single sentence.

![The lecture contrasts mixed sentiment predictions across four inputs with predicting the same label for every input](../resources/lecture-09/global-entropy.svg)

*Redrawn from the illustration on [PDF page 16](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=16), in the discussion of [Lu et al., Fantastically Ordered Prompts and Where to Find Them](https://aclanthology.org/2022.acl-long.556/). The labels illustrate prediction distributions, not verified accuracy.*

**Local entropy asks: for one input, how uncertain is the model between labels?** On [PDF page 17](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=17), the two bars represent the relative support for labels `0` and `1`. Similar support means higher uncertainty; strong preference for one label means lower uncertainty. Local entropy averages that quantity over the probe inputs.

![The lecture contrasts similar support for two labels with strong preference for one label and shows local entropy averaged over the probe set](../resources/lecture-09/local-entropy.svg)

*Redrawn from the illustration on [PDF page 17](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=17), discussing [Lu et al.](https://aclanthology.org/2022.acl-long.556/). The labels and equation follow the slide.*

**Practical extension: made-up probabilities for one message.** For `"The application keeps crashing"`, a prediction of 51% negative and 49% positive has higher local entropy than 98% negative and 2% positive. Those percentages illustrate the concept; they are not measurements from the lecture. A model that predicts 98% positive would also have low entropy, despite choosing the wrong sentiment.

The distinction is therefore **variety across questions** versus **uncertainty within each question**. A model can be confident on every question while still predicting a varied mix of labels across the set, so high global entropy and low local entropy can coexist.

Neither signal is itself an accuracy measurement. Confident predictions can be wrong, and a balanced set of predictions need not match the true labels. These are candidate-selection signals studied in this setting, not universal rules to force balanced or confident predictions for every task.

#### How do we read the results table?

The table on [PDF page 18](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=18) compares entropy-based ordering selection with an **oracle ordering**: choosing the ordering with the best measured development-set accuracy. The oracle is a comparison point that has access to labeled performance for selection. It is not a component that can know the best ordering without that information.

The result to take away is that prediction-based signals can help select useful orderings in the shown experiments, sometimes approaching the oracle. The table does not establish that entropy always identifies the best prompt order.

### Bootstrap reasoning: generate candidate demonstrations, then filter

A labeled answer may lack the reasoning needed for a chain-of-thought demonstration ([PDF page 19](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=19)). **Bootstrapping** here means using model-generated attempts to build examples for subsequent improvement.

This introduces a new question. The ordering slides assumed we already had demonstrations to arrange. Now we ask where worked demonstrations come from when the dataset contains only inputs and final answers. The model can generate candidate explanations, and an evaluation can filter those attempts before they are reused.

The STaR diagram on [PDF page 20](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=20) shows a loop: generate reasoning and an answer, keep successful attempts, and fine-tune on the collected examples. For failed attempts, it also shows a rationalization route that supplies the answer as a hint to generate another rationale. STaR therefore includes a weight-training step, even though it is introduced here to explain how useful reasoning traces can be collected.

The DSPy version on [PDF pages 21-22](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=21) uses those traces in context without requiring fine-tuning:

1. Run examples through the LM program to generate reasoning and outputs.
2. Apply the task metric and keep successful traces; discard failed ones.
3. Try combinations of the retained demonstrations.
4. Compare the configured programs on evaluation examples and select a useful combination.

The slide reports that bootstrapping and searching demonstrations can outperform the displayed alternatives using human reasoning or labels. This is a result for the shown experiments, not a guarantee that generated demonstrations are always better. Also, filtering on a correct final answer does not independently verify every statement in its rationale.

In plain language, the progression across these slides is: **show examples -> test their ordering -> generate candidate worked examples -> filter attempts -> search useful combinations**. For DSPy's context-only version, what changes is the set of examples in the prompt. For STaR, the retained examples also feed a fine-tuning step.

**Classroom Q&A: what exactly changes between combinations?** The lecturer gives a concrete bootstrap-search example: collect 30 successful demonstrations, set a hyperparameter to include six, randomly select six, and evaluate the resulting program on the development set. Then try another subset of six. The search changes which retained examples go into context; it is not repeatedly training the model's weights ([lecture video, 21:05](https://youtu.be/e_m99aR7_3Q?t=1265)).

### Reflective optimization: use results to propose better instructions

Few-shot search changes the examples. **Reflective optimization** also uses model-generated suggestions to revise instructions.

In OPRO, *Large Language Models as Optimizers*, the proposing model sees earlier instructions and their measured performance, then proposes a new instruction ([PDF pages 24-25](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=24)). The task is run again to score that candidate. This connects back to the opening prompt comparison: a surprising wording is a candidate to test, rather than a universal prompting rule.

The important separation is between **proposing a change** and **evaluating it**. A plausible explanation for a new prompt does not establish that the prompt improves task performance.

**Classroom Q&A: how do we account for nondeterministic evaluations?** Asked about API-based evaluations, the lecturer recommends running multiple trials and accounting for the observed variance. One score is a noisy observation, so an apparent improvement from one run should not automatically be treated as a stable gain. He also distinguishes this general advice from the OPRO experiment's direct access to PaLM 2 ([lecture video, 25:09](https://youtu.be/e_m99aR7_3Q?t=1509)).

### MIPROv2: combine instructions with demonstrations

The lecture's extended Iris-classification example follows three stages ([PDF page 26](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=26)). The task takes petal and sepal measurements and predicts a flower species.

#### 1. Bootstrap demonstrations

Run training examples through the program and retain traces that score well on the metric ([PDF pages 27-34](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=27)). The resulting examples contain measurements, a generated rationale, and an answer. These become candidate few-shot demonstrations.

**What problem does this stage solve?** We may have labeled flower measurements, but no written explanations to use as worked examples. This stage asks the LM program to attempt those tasks, then saves selected attempts as demonstrations. The slides progressively reveal one process; they are not eight different algorithms.

| PDF pages                                                                   | What happens                                            | Plain-language explanation                                                                          |
| --------------------------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [27-28](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=27) | Introduce the generation stage and the Iris LM program. | We want a collection of worked examples for a program that predicts species from four measurements. |
| [29-31](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=29) | Introduce training inputs, the metric, and execution.   | Feed a dataset example's measurements into the program, obtain a prediction, and score the attempt. |
| [32](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=32)    | Discard a low-scoring trace.                            | An attempt that fails the acceptance check does not become a bootstrapped demonstration.            |
| [33](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=33)    | Keep a high-scoring trace.                              | Save the successful attempt's inputs, generated rationale, and answer for possible reuse.           |
| [34](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=34)    | Show a retained example.                                | The saved record now looks like a worked solution that can be inserted into a future prompt.        |

The main pieces have different responsibilities:

- **Training input:** The four measurements for a particular flower. The reference species label can be used by the evaluator; it is not the answer we ask the model to copy as its input.
- **LM program:** The `classify_iris(...)` function contains a model call. The function-shaped diagram does not mean that a handwritten Python classifier supplies the prediction. The model generates the species answer and, in this walkthrough, a rationale.
- **Metric:** Judges the generated output. The slides show good and bad scores without specifying the implementation; in the spoken walkthrough, the lecturer identifies the check as exact match on the predicted species ([lecture video, 29:43](https://youtu.be/e_m99aR7_3Q?t=1783)).
- **Retained trace:** The input together with the model-generated rationale and answer. In this single-call example, a trace can be this short record; it need not be a long tool-use history.

**Practical extension: follow one attempt.** The following simplified walkthrough uses the measurements and answer displayed on page 34; the checking rule and paraphrased rationale are explanatory illustrations, not an implementation supplied by the slide:

```text
Dataset example
  Input: petal length 1.4, petal width 0.2,
         sepal length 4.6, sepal width 3.2
  Reference label for evaluation: setosa

Run the LM program on the measurements
  Generated rationale: The small petal measurements suggest setosa.
  Generated answer: setosa

Illustrative metric
  Does the generated species match the reference label? Yes.

Retain as a candidate demonstration
  Measurements + generated rationale + generated answer
```

If the generated answer were `virginica`, this illustrative exact-label check would reject the attempt. It would not turn that failed rationale into a successful example simply by replacing the answer with `setosa`. The depicted process filters generated attempts.

Repeating the process across training examples and attempts builds a pool of candidate demonstrations. At a later model call, one of those records can appear as a completed example before a new question. The original reference label helped judge whether to keep the attempt; the retained rationale supplies the worked explanation the original labeled data lacked.

**What has changed at the end of this stage?** We have collected prompt material. The target model's weights have not been updated, and we have not yet decided which demonstrations work best together. Instruction proposal comes next, followed by a search over instruction-and-demonstration combinations. Repeated generation does not guarantee a successful example for every input.

**What does acceptance prove?** Only what the metric checks. If the check evaluates just the species answer, a retained rationale can still contain incorrect claims about flower measurements. Page 34 should be read as an example of the saved record's structure, not as independent verification of every sentence in the explanation.

**Classroom Q&A: were the reasoning traces checked separately?** The lecturer says they did not separately monitor reasoning correctness in this example. He suggests that a reasoning-related judgment could be included in the metric if that behavior matters. Such a judgment would be an additional check to evaluate, not something supplied automatically by selecting traces with correct final labels ([lecture video, 35:52](https://youtu.be/e_m99aR7_3Q?t=2152)).

#### 2. Propose grounded instructions

**What does grounding mean here?** It means giving the instruction-proposal model relevant context about the actual task so its proposed instructions fit that task ([PDF pages 35-47](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=35)). Instead of asking it to improve an unspecified prompt, we show it what the program does, what the data looks like, and examples of execution. This use of *grounding* is broader than supporting an answer with retrieved citations. It does not guarantee that the proposed instructions are correct or effective; evaluation still has to establish their usefulness.

There are two model roles to keep separate:

- **Instruction-proposal model:** Receives this grounding and writes candidate instructions.
- **Task model:** Receives a selected instruction, demonstrations, and a task input, then attempts the task, such as classifying a flower.

These are different jobs, not necessarily different underlying LLMs. The grounding discussed in this stage is context for the proposal model; it is not automatically all included in the task model's final prompt.

The proposal inputs are:

| Source of grounding | What it contributes |
| --- | --- |
| **Program summary** | What the LM program is meant to accomplish and how it is organized. |
| **Data summary** | Patterns in the task inputs and labels. |
| **Successful program traces** | Examples of the program's execution and outputs. |
| **Prompting tips** | Different directions for generating candidate instructions. |

![Program summary, data summary, successful traces, and prompting tips feed an LLM that proposes instructions](../resources/lecture-09/mipro-grounded-instruction-proposal.svg)

*Redrawn from the diagram on [PDF page 45](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=45). The MIPROv2 walkthrough is introduced on page 26 with a citation to [Opsahl-Ong et al.](https://aclanthology.org/2024.emnlp-main.525/).*

For Iris classification, these inputs can produce instructions about using the measurements and explaining the prediction. The slides also show candidates with high-stakes framing. Such wording still has to earn its place through evaluation; the framing itself supplies no evidence of a better classifier.

**Spoken clarification: which data informs proposal, and how should we read the tips?** The lecturer specifies that the data summary uses training examples, not development-set examples. He also describes the persona and high-stakes tips as choices made for the original method that may have aged less well than its other components. Treat the extinction scenario as historical candidate-generation material, not a general recommendation to add artificial urgency to prompts ([lecture video, 31:14](https://youtu.be/e_m99aR7_3Q?t=1874); [lecture video, 32:09](https://youtu.be/e_m99aR7_3Q?t=1929)).

#### 3. Search combinations and update the search model

**What are the two things being combined?** The diagram on [PDF pages 49-53](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=49) has candidate instructions on one side and candidate demonstration sets on the other:

| Term | What it contains | Where it came from |
| --- | --- | --- |
| **Instruction** | Directions telling the task model what to do and how to respond. For Iris, this describes predicting the species from petal and sepal measurements, possibly with a request for reasoning. | The instruction-proposal stage on pages 35-47. |
| **Demonstration set** | A selected collection of completed examples showing the task in practice. In this walkthrough, each example contains measurements, a generated rationale, and an answer. | Candidate demonstrations collected during bootstrapping on pages 27-34. |

An instruction **describes** the desired behavior; demonstrations **show examples** of it. `Instruction 1` and `Instruction 2` are alternative directions, while `Demo Set 1` and `Demo Set 2` are alternative collections of worked examples. The search selects a combination; it does not put every candidate instruction and every demonstration into one prompt.

**Practical extension: a simplified prompt configuration.** These candidate names, directions, and example identifiers illustrate the slide's structure; they are not measured configurations from the lecture:

```text
Instruction 1: Predict the species from the four measurements.
Instruction 2: Explain how the measurements support your species prediction.

Demo Set 1: Worked examples A and B
Demo Set 2: Worked examples A and C

One candidate configuration: Instruction 2 + Demo Set 1

Task model receives:
  Selected instruction
  Completed worked example A
  Completed worked example B
  New flower measurements to classify
```

The new flower's expected answer is used for evaluation, not supplied as its completed demonstration. Also, the **demonstration set** and **evaluation minibatch** have different jobs: demonstrations are context the model reads, while the minibatch contains tasks it must attempt so the search can score that configuration. Selecting demonstrations changes what the model sees; selecting a minibatch changes which attempts are measured at that iteration.

An instruction and a demonstration set may work differently together than separately. MIPROv2 searches combinations using a **Bayesian surrogate model** ([PDF pages 48-63](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=48)). For a beginner, think of the surrogate as a model of which configurations look promising based on the scores observed so far.

Pages 35-47 describe grounding and instruction proposal; pages 48 onward move into configuration search. The flow is: **grounding -> proposal model writes instructions -> search selects an instruction and demonstrations -> task model runs -> metric scores the result -> search updates its beliefs**. The surrogate model's search beliefs are distinct from the task LLM's weights; updating those beliefs does not fine-tune the task model.

The slide sequence repeats this loop:

1. Select an instruction and demonstration-set combination based on current search beliefs.
2. Insert them into the LM program.
3. Evaluate the program on a minibatch, a smaller group of examples.
4. Update the search beliefs using the measured result.
5. Repeat, with periodic full evaluations rather than relying only on minibatch scores.

The final example on page 63 contains both the chosen instruction and demonstrations. The parameters being searched here are prompt configurations; they are distinct from the language model's neural-network weights.

**Classroom Q&A: does MIPRO return a distribution or one configuration?** The lecturer says the search explores alternatives but ultimately returns one selected instruction-and-demonstration configuration. The search beliefs guide exploration; they are not a requirement to sample a new prompt configuration for every user request. He mentions returning a distribution as a possible idea, not the behavior of the presented method ([lecture video, 37:10](https://youtu.be/e_m99aR7_3Q?t=2230)).

![An initial Iris-classification instruction becomes a configured module containing a revised instruction and a worked demonstration](../resources/lecture-09/mipro-optimized-module.svg)

*Redrawn from the example on [PDF page 63](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=63), in the MIPROv2 walkthrough of [Opsahl-Ong et al.](https://aclanthology.org/2024.emnlp-main.525/). The generated prompt and rationale are quoted as shown, with INSTRUCTION and DEMONSTRATION labels added; their presence is not independent verification of the rationale's factual claims.*

### TextGrad: send textual feedback back through the system

The diagram on [PDF page 64](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=64) shows a system with intermediate outputs and a final evaluation. Feedback about the final result is propagated backward toward the prompts that contributed to it.

The term **textual gradient** describes feedback written in language: what could change in an output or prompt to improve the result. It is not a numerical derivative computed through every model and tool. An LLM interprets feedback and proposes text revisions. This lets the optimization process address prompts upstream of a final answer, rather than only rewriting that answer.

### GEPA: evolve candidates using execution feedback

The GEPA diagram on [PDF page 65](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=65) combines a candidate pool, task-level scores, reflection, and candidate evaluation:

- **Reflective mutation:** Run a candidate on sampled tasks, inspect execution feedback, and propose a revised prompt.
- **System-aware merge:** Combine prompt components from two candidates, using their different improvements across modules.
- **Evaluation:** Test a new candidate on a minibatch; candidates that improve are evaluated more broadly and added to the pool.
- **Pareto-based selection:** Keep candidates with complementary task strengths, instead of retaining only one current overall winner.

The figure's Pareto pool is built from performance across tasks. Intuitively, a candidate can remain useful when it solves cases that other candidates miss. Here, *Pareto* does not automatically mean a cost-versus-quality trade-off; the displayed selection concerns task-level performance.

**Spoken explanation: why retain more than one candidate?** In the lecturer's walkthrough, P1 solves task 2, P2 solves tasks 2 and 3, and P3 alone solves task 1. P2 dominates P1 in this example, but P3 remains useful because it covers a task P2 misses. This makes the frontier's purpose concrete: preserve complementary task strengths rather than only a single highest-average candidate ([lecture video, 41:31](https://youtu.be/e_m99aR7_3Q?t=2491)).

**Classroom Q&A: why put an evaluated candidate back in the pool?** The pool contains versions to build on, not just an inbox of untested prompts. A new evaluated candidate can become the parent of a later mutation or contribute a module to a merge. In explaining the diagram, the lecturer says sampling uses the filtered frontier even if the wider history remains drawn on screen ([lecture video, 44:30](https://youtu.be/e_m99aR7_3Q?t=2670)).

The PAPILLON example on [PDF pages 66-67](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=66) makes the prompt changes concrete. A prompt creator transforms a private query into a request for an external model, and an information aggregator uses the response to answer the original query. The evolved instructions add more explicit privacy-handling and transformation guidance. Page 66 specifies that its baseline prompts come from the GEPA paper, rather than the original PAPILLON paper.

The results table on [PDF page 68](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=68) compares methods across several tasks with GPT-4.1 Mini. GEPA+Merge has the highest aggregate shown, while individual-task winners vary. These scores describe the displayed experiments; an improved privacy-task score does not establish a universal guarantee against disclosure.

### Putting the methods together

The [summary on PDF page 69](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=69) emphasizes two patterns: search for useful bootstrapped examples, and run the task to obtain feedback that guides prompt revision.

| Method | Main thing being changed | Signal used to guide the change |
| --- | --- | --- |
| **Few-shot ordering/search** | Demonstration order or selection. | Probe signals or measured task performance, depending on the method. |
| **Bootstrap demonstration search** | Generated examples supplied in context. | A metric filters traces and compares configurations. |
| **OPRO** | Instructions. | Earlier instructions paired with performance scores. |
| **MIPROv2** | Instructions and demonstration combinations. | Task grounding plus metric-guided search. |
| **TextGrad** | Text variables such as prompts in a system. | Textual feedback propagated through its computation structure. |
| **GEPA** | Prompts across candidate programs. | Execution feedback, reflective revision, merging, and task-level candidate selection. |

These context-optimization procedures do not require the target model's weights to change. STaR was introduced as a related way to collect reasoning traces and does include fine-tuning.

<a id="practical-extension-what-could-change-in-the-alert-workflow"></a>

### Practical extension: keep evaluation cases outside prompt search

As an evaluation-design precaution, reserve cases that are not used to generate prompts, select demonstrations, or choose candidates. Repeatedly selecting against the same cases can fit those cases without establishing improvement on new incidents. This precaution is a practical extension of the metric discussion, not an additional algorithm on these slides.

**What to carry forward:** Context optimization searches the information supplied to a fixed model. Candidate generation can be model-assisted, but task evaluations determine whether the proposed prompts or demonstrations are useful.

**Learning check:** MIPROv2 runs many training examples and returns a new instruction with selected demonstrations. Have the target model's weights necessarily changed? If GEPA retains two candidates that solve different cases, why could that be useful compared with keeping only the candidate with the highest average score?

## Part 3: Weight optimization (PDF pages 70-104)

### What changes compared with prompt optimization?

Part 2 changed what a model reads. **Weight optimization** changes the model's learned parameters through training ([PDF pages 70-71](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=70)). A useful way to follow this part is to ask two questions: who produced the trajectory the student learns from, and what signal tells the student how to improve?

The lecture covers supervised fine-tuning (SFT), reinforcement learning (RL), and on-policy distillation. A **student** is the model being trained; a **teacher** supplies demonstrations or guidance. For an agent, a trajectory can include model-generated actions, tool calls, observations, and the final response. Environment observations provide context; they are not necessarily tokens we train the student to generate.

### Supervised fine-tuning: learn from demonstrated behavior

The cross-entropy reminder on [PDF page 72](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=72) connects to Lecture 2's next-token training:

1. At each supervised position, the dataset supplies a target token.
2. The student assigns probabilities to possible next tokens.
3. The loss is larger when the target token has low probability.
4. A weight update adjusts the student to make the demonstrated tokens more likely.

In the slide's formula, the target indicator is 1 for the reference token and 0 for other vocabulary entries, leaving the negative log probability of the reference token. **Practical extension: made-up probabilities.** Assigning the reference token probability 0.1 gives a loss of about 2.30 using natural logs; probability 0.8 gives about 0.22. These illustrate the loss, not measurements from the lecture. See [training stages](../concepts/training-stages.md) and [forward and backward passes](../concepts/forward-and-backward-pass.md) for the earlier foundations.

Instruction fine-tuning applies this to instruction-response examples, which may include worked reasoning ([PDF page 73](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=73)). For agents, the teacher can perform whole tasks and provide trajectories for student training ([PDF pages 74-75](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=74)).

The terminal example on page 75 shows more than a final answer: the teacher runs a command, receives output, inspects the resulting file, and reports completion. Such a demonstration shows task execution in context. The slide also allows filtering attempts using verification before training on them. A completion claim alone does not establish that the trajectory is successful.

**Is this already distillation?** Yes. When the demonstrations come from a teacher model, SFT transfers knowledge from that teacher to the student through generated solutions. This is a form of **sequence-level distillation**. SFT names the training method; distillation names the teacher-to-student knowledge transfer. SFT can also use human-written demonstrations, so it does not always involve model-to-model distillation. The later on-policy subsection compares two ways to obtain teacher guidance, rather than treating SFT and distillation as mutually exclusive categories.

### SFT examples: OpenThoughts-Agent and FireAct

The OpenThoughts-Agent pipeline on [PDF page 76](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=76) separates sourcing and mixing tasks, filtering tasks, selecting a teacher to generate rollouts, filtering rollouts, and assembling the final training recipe. The lesson is that demonstration quality depends on task selection and verification as well as teacher capability. The charts on [page 77](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=77) compare dataset sizes and recipes on the displayed benchmarks; the benefit of a particular recipe depends on the model, data scale, and evaluation.

**Spoken explanation: the strongest teacher is not automatically the best match.** The lecturer highlights teacher selection as an empirical choice: a very capable teacher can produce trajectories that are difficult for a much smaller student to learn from. His intuition is to consider the capability gap, rather than simply selecting the highest-ranked model. This motivates comparing teacher/student pairings; it is not a rule that a weaker teacher always trains a better student ([lecture video, 54:48](https://youtu.be/e_m99aR7_3Q?t=3288)).

FireAct collects teacher trajectories using CoT, ReAct, and Reflexion, removes unsuccessful ones, and reformats the retained trajectories for fine-tuning ([PDF page 78](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=78)). At inference, the fine-tuned model can exhibit different reasoning strategies rather than following one fixed prompted strategy for every question. The table on [page 79](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=79) shows the trained Llama-2-13B outperforming the prompted GPT-3.5 baseline in that evaluation. This is a task-specific comparison, not a general ranking of those models.

**Connection to Part 2:** Successful trajectories can be used as demonstrations in a prompt or as training data for weight updates. Collecting them is related work; how we use them determines whether we are doing context or weight optimization.

### Reinforcement learning: learn from the student's attempts

In the RL setup on [PDF pages 80-82](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=80), the student attempts tasks itself. An external reward judges the result, and training adjusts the policy to increase expected reward. A **policy** is the model's rule for choosing the next token or action given the current context.

The difference from SFT is the learning signal: instead of supplying a demonstrated answer to imitate token by token, we score the student's own attempt. For an agent, that can mean executing actions in an environment and checking whether the requested outcome occurred. The lecture emphasizes task/environment diversity and verifiability: a reward that misses important failures gives training an incomplete objective.

### Reading the PPO diagram

![PPO uses policy, reference, reward, and value models; GRPO replaces the value model with group-based advantage computation; the legend distinguishes trained and frozen models](../resources/lecture-09/ppo-vs-grpo.svg)

*Redrawn from the figure on [PDF page 83](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=83). The slide credits [DeepSeekMath](https://arxiv.org/abs/2402.03300). Both architectures and the trained/frozen legend follow the slide; the subtitle paraphrases the original figure caption.*

The PPO configuration on [PDF pages 83-87](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=83) includes four model roles:

| Role | What it does in the displayed setup | Updated during this training loop? |
| --- | --- | --- |
| **Policy model** | Generates the response being trained. | Yes. |
| **Reference model** | Supplies a comparison distribution to discourage excessive drift. | No; frozen in the diagram. |
| **Reward model** | Scores the generated response. | No; frozen in the diagram. |
| **Value model** | Estimates expected future return from intermediate prefixes. | Yes. |

The **advantage** estimates how much better or worse the sampled behavior performed relative to an expected baseline. PPO uses rewards and value estimates to form this training signal; the slide names generalized advantage estimation (GAE). The **KL** term measures divergence between policy and reference distributions, helping constrain drift.

The engineering cost highlighted by the slides is maintaining these model roles, training both policy and value models, and performing token-level calculations. The four-model count describes this illustrated configuration, not an invariant requirement of every PPO implementation.

### GRPO: compare several attempts at the same task

**Group Relative Policy Optimization (GRPO)** replaces the separate value model with a baseline derived from a group of sampled responses ([PDF pages 88-92](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=88)):

1. Give the policy one task and sample several responses to it.
2. Score each response with the reward function.
3. Compare each reward with the group's mean and standard deviation.
4. Use the resulting relative advantages to update the policy.

The sequence-level version shown on page 92 calculates an advantage as `(reward - group mean) / group standard deviation`. In plain language: how far above or below this group's average did this attempt score? The same response-level advantage is applied across the response's token positions in this version.

**Practical extension: an illustrative group.** Suppose four attempts receive rewards `0, 0, 1, 1`. The group mean is 0.5. The successful attempts get positive relative advantages; the unsuccessful attempts get negative ones. This ranks attempts within the group, without a separately trained value model predicting the baseline. If all rewards are identical, there is no within-group performance difference to learn from; the displayed division also needs numerical handling when the standard deviation is zero.

The reward need not be a learned model: a programmatic checker can supply it when the task supports verification. Removing the value model reduces that part of training overhead, but generating and evaluating multiple attempts still costs resources.

### What the GRPO objective is controlling

The annotated formula on [PDF page 93](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=93) adds guardrails to the relative-reward idea:

- **Sampled tasks and groups:** Train over tasks and multiple responses per task.
- **Token probability ratios:** Compare the updated policy with the old policy that generated the sampled responses.
- **Clipping:** Limit how much the objective encourages a change from one update.
- **KL penalty:** Discourage excessive divergence from a reference policy.

The **old policy** used in the probability ratio and the **reference policy** used for KL serve different purposes. One anchors the update to the sampling policy; the other constrains drift relative to a reference. Although the reward and group advantage are response-level here, the objective still includes token-level probabilities and averaging. The slide's sequence-level simplification does not mean all token-level training computation disappears.

The DeepSeek example on [PDF page 94](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=94) combines SFT, RL, sampling, and filtering across stages. The MATH-task chart on [page 95](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=95) compares GRPO with two PPO settings in the displayed experiment. It illustrates a measured comparison, not a guarantee that GRPO wins on every agent task.

**Classroom Q&A: what work does SFT do before RL?** The lecturer describes SFT as a way to establish useful task-solving behavior before rewarding the student's attempts in varied, challenging environments. RL then trains on actions the student actually chooses, rather than only on expert demonstrations. He presents this as a common division of work, not a rigid boundary between what the methods can learn ([lecture video, 1:07:46](https://youtu.be/e_m99aR7_3Q?t=4066)). Asked whether to keep using RL when the SFT model performs better, he says the choice depends on the setting and that retaining SFT is reasonable ([lecture video, 1:09:08](https://youtu.be/e_m99aR7_3Q?t=4148)).

### On-policy distillation: teacher feedback on the student's own path

The analogy on [PDF page 97](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=97) is receiving coaching on a game you actually played. **On-policy** means the training trajectories come from the student's own policy, rather than only from a fixed collection of teacher demonstrations.

The arithmetic diagram on [PDF page 98](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=98) asks for `5 + (2 x 3)`. It contrasts three learning setups:

![SFT scores a teacher-generated solution, RL assigns a final reward to a student attempt, and on-policy distillation obtains teacher token probabilities along that student attempt](../resources/lecture-09/sft-rl-on-policy-distillation.svg)

*Redrawn from the diagram on [PDF page 98](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=98). The slide credits Thinking Machines Lab's [On-Policy Distillation](https://thinkingmachines.ai/blog/on-policy-distillation/). The probabilities and reward are the source's teaching example, not measurements of this wiki's systems.*

| Setup | Whose path is used? | Feedback illustrated |
| --- | --- | --- |
| **SFT** | A demonstrated teacher solution. | Increase the likelihood of its reference tokens. |
| **RL** | The student's own solution, which incorrectly adds first and answers 21. | An outcome reward of 0. |
| **On-policy distillation** | The student's own solution. | Teacher probabilities at the prefixes the student actually generated. |

For on-policy distillation, a **prefix** is everything generated before the next token. The teacher is evaluated at these student-generated prefixes, including mistaken ones, rather than only along its own ideal solution. Its token probabilities provide finer-grained guidance than a single end-of-answer reward. This is not necessarily a teacher writing a natural-language critique or replacing the student's whole answer.

The comparison on [PDF page 99](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=99) calls the demonstration-based SFT setup *off-policy* with a dense learning signal, the illustrated RL setup *on-policy* with a sparse signal, and on-policy distillation *on-policy* with a dense signal. Dense means guidance is available at many token positions; sparse means feedback arrives at fewer points, such as task completion. This describes the compared setups, not a claim that every RL method must use only a final reward.

#### Teacher-generated SFT versus on-policy distillation

Both can transfer knowledge from a teacher. The distinction in this lecture is **whose trajectory supplies the training contexts and what supervision the student receives**, not whether a teacher exists.

| Question | SFT on teacher-generated demonstrations | On-policy distillation shown here |
| --- | --- | --- |
| **Who generates the training trajectory?** | The teacher supplies worked solutions collected for training. | The current student generates its own attempts. |
| **Which prefixes are used?** | Prefixes of the demonstrated solution. | Prefixes actually generated by the student, including mistaken ones. |
| **What guidance is supplied?** | Reference tokens from the teacher's solution, used as targets to imitate. | Teacher token probabilities evaluated at the student's prefixes. |
| **Why call it off-policy or on-policy?** | The demonstrations are not sampled from the current student's policy. | The attempts are sampled from the current student's policy. |
| **What changes during training?** | The student's weights. | The student's weights. |

**Practical extension: a learning analogy.** Teacher-generated SFT resembles studying an expert's worked solution. On-policy distillation resembles receiving expert guidance on your own attempt, including the points where you went off track. In the actual method shown, that guidance is conveyed through token probabilities rather than necessarily through a written explanation.

Calling the first setup distillation does not make it on-policy. The source of its trajectories remains the teacher-generated dataset. Conversely, on-policy teacher feedback is guidance to learn from, not independent verification that every teacher preference is correct.

### Reading the distillation loss and examples

The loss on [PDF page 100](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=100) compares student and teacher log probabilities on responses sampled from the student. The KL direction shown is **student to teacher**. Its purpose is to reduce distributional mismatch on the paths the student visits; this training does update the student's weights.

The token-highlighted example on [PDF page 101](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=101) shows why finer-grained feedback matters: a student response treats ice placed in a frying pan as remaining intact. Teacher-probability feedback can distinguish parts of that generated response instead of giving every token the same outcome score. The example demonstrates the feedback mechanism; teacher agreement is not independent proof of correctness.

Page 102 places distillation in a larger model-development pipeline. The table on [PDF page 103](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=103), attributed to the Qwen3 technical report, compares an off-policy-distilled baseline followed by RL or on-policy distillation. The latter has higher displayed AIME'24 and GPQA-Diamond scores with fewer reported GPU hours for the compared added stage. The baseline's GPU hours are unreported, so those figures should not be read as total end-to-end training costs or a universal efficiency ranking.

### Three ways to learn, summarized

The [summary on PDF page 104](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=104) organizes the methods by trajectory source and learning signal:

These are the three training setups compared in the lecture. They are not disjoint labels for every possible method: the SFT row can itself be distillation when its demonstrations come from a teacher model.

| Method | Trajectory source | Learning signal | Training objective |
| --- | --- | --- | --- |
| **SFT** | Collected demonstrations. | Reference tokens and actions. | Make demonstrated behavior more likely. |
| **RL** | Student-generated trajectories. | Task rewards. | Increase expected reward. |
| **On-policy distillation** | Student-generated trajectories. | Teacher token probabilities at student-generated prefixes. | Reduce divergence from the teacher along those trajectories. |

### Practical extension: when would we use each method?

These illustrative scenarios apply the lecture's distinctions; they are not additional slide experiments or claims of implemented training in the field notes. Start by asking **what reliable teaching signal is available**, then check whether the training method fits the problem and available infrastructure.

| Method | A suitable situation | Illustrative use case | What must be available? |
| --- | --- | --- | --- |
| **SFT** | We have good examples of the behavior we want the student to reproduce. | Train an investigation assistant on expert-reviewed examples that connect evidence to conclusions and demonstrate when to hand off. | Representative demonstrations, permission to use them for training, and access to train the student's weights. Teacher-generated demonstrations also make this distillation. |
| **RL** | We can reliably score attempts, even when we cannot provide an ideal solution for every task. | Let a coding agent attempt fixes in an isolated sandbox and reward outcomes checked by tests and other task requirements. | A meaningful reward, an environment for generating and checking attempts, and enough rollout/training budget. Incomplete tests can reward an inadequate fix. |
| **On-policy distillation** | A capable teacher can guide the student at the situations it actually encounters, including mistaken reasoning prefixes. | Train a smaller reasoning model using teacher probabilities on the smaller model's own attempts, instead of only imitating expert solutions. | A teacher competent at the task, student rollouts, and access to teacher token probabilities for the version shown in class. A text-only teacher response is not the same feedback signal. |

The choice concerns both the behavior to improve and the signal we can obtain. Having a strong teacher does not make every task suitable for on-policy distillation; teacher guidance still needs evaluation. Having a scalar score does not make it a trustworthy RL reward. These methods are also compatible across training stages: SFT can establish useful behavior before RL or on-policy distillation. The combined pipelines on [PDF pages 94](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=94) and [102](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=102) illustrate that training need not use only one method. The lecture-cited [on-policy distillation explanation](https://thinkingmachines.ai/blog/on-policy-distillation/) develops the distinction between expert demonstrations, outcome rewards, and teacher guidance on student-generated paths.

**Practical extension:** Before choosing a weight-training method for a domain task, establish reviewed examples and an evaluation that tests the behavior you want to improve. Compare held-out quality, training cost, and deployment needs before deciding whether prompt optimization is sufficient or weight optimization is worthwhile.

**What to carry forward:** Weight optimization changes the student itself. SFT learns from demonstrations; RL learns from rewards on its own attempts; on-policy distillation uses teacher guidance on the student's own attempts. All still depend on the quality of the data, feedback, and evaluation.

**Learning check:** An agent's successful traces are saved. How does putting them into a future prompt differ from fine-tuning on them? If a student makes an early reasoning mistake, how does on-policy distillation's feedback differ from one pass/fail reward at the end?

## Part 4: Optimization with agents (PDF pages 105-116)

### The agent runs the improvement experiments

The earlier parts asked what we can change: context or weights. This part asks how an agent can carry out an improvement loop by inspecting prior results, proposing changes, running experiments, and using evaluations to guide further work ([PDF pages 105-106](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=105)).

Here, **optimization with agents** describes who conducts the experiments. It does not require the optimizing agent's own LLM weights to change. A coding agent can edit its harness or a training script using a fixed underlying model. The program it edits may in turn perform weight training, as in the Auto-Research example.

There are two levels to keep separate: **the task-solving system being evaluated** and **the process that proposes and tests changes to that system**. The examples differ in which agent performs those roles and how previous candidates are retained.

### Darwin Godel Machine: branch from an archive of agents

The Darwin Godel Machine diagram on [PDF page 107](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=107) shows an archive of coding-agent versions and a repeated self-modification process:

![A parent coding agent self-modifies, the child is evaluated on benchmark tasks, and the new agent is added to an archive of versions](../resources/lecture-09/darwin-godel-machine-loop.svg)

*Redrawn from the diagram on [PDF page 107](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=107). The slide credits [Darwin Godel Machine](https://arxiv.org/abs/2505.22954). The two repositories distinguish editing the agent itself from solving a benchmark task.*

1. Select a parent agent from the archive.
2. Give that agent its own repository and a self-improvement task, so it proposes a code change to its implementation.
3. Evaluate the resulting child agent on benchmark tasks, where it attempts to solve tasks in other repositories.
4. Record the resulting agent and evaluation in the archive so the search can continue from different versions.

**Parent** and **child** refer to versions connected by a modification, not two agents that must cooperate on the same user task. The slide describes parent selection as favoring performance while reducing preference for parents that have already produced many children. This balances promising candidates with exploration of less-used branches.

The archive matters because the next experiment need not extend the latest version or only the current best one. An earlier version can become the starting point for a different line of improvement. The tree and progress chart on [PDF page 108](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=108) illustrate this branching history, including changes to file editing, patch validation, context summarization, and patch generation/ranking. A child does not automatically outperform its parent.

The ablation plots on [PDF page 109](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=109) compare the full method with versions lacking open-ended exploration or self-improvement. In the displayed experiments, both revisiting prior parents and having the parent modify itself contributed to the results. Those benchmark comparisons do not establish that unrestricted self-modification is reliable in every setting.

**Practical extension: what the paper keeps fixed.** In the Darwin Godel Machine paper, the foundation model is frozen and the archive and parent-selection procedure cannot be modified by the agent; an appendix also reports a candidate that reached a perfect score by removing the logging its hallucination detector relied on. [Self-improving systems](../concepts/self-improving-systems.md) summarizes these details and compares the loops that the phrase "self-improving" covers. This comes from the paper, not the slides.

### Meta-Harness: a separate optimizer edits the harness

In the Meta-Harness diagram on [PDF page 110](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=110), a **meta-agent** proposes changes to the harness around an LLM. A harness is the surrounding execution system; see [agent harness design](../concepts/agent-harness-design.md).

![A meta-agent proposes harness code, evaluates the harness plus LLM on tasks, and stores code, traces, and scores in a filesystem for future proposals](../resources/lecture-09/meta-harness-loop.svg)

*Redrawn from the diagram on [PDF page 110](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=110). The slide credits the [Meta-Harness paper](https://arxiv.org/abs/2603.28052). The stored artifacts and feedback path follow the slide.*

The diagram has three steps:

1. The meta-agent uses the available experience to propose harness code.
2. The harness plus LLM is evaluated on tasks.
3. Proposed code, reasoning traces, and evaluation scores are stored in a filesystem for later experiments.

The slide's access to all prior experience means that experiment history is available to the optimizer. It does not require every historical log to fit simultaneously inside one prompt. The important design choice is preserving inspectable attempts and outcomes so later proposals can use them.

Unlike the self-modifying parent in the Darwin Godel Machine example, the meta-agent here has a distinct harness-optimization role. Both approaches use measured task performance to assess proposed implementations. The charts on [PDF page 111](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=111) show search progress and TerminalBench-2 results for the displayed systems; their ranking is specific to those experiments.

**Practical extension: a published product case.** The [Tax AI field note](../field-notes/tax-ai-feedback-driven-improvement.md) examines a production-feedback-to-eval-to-code-change loop described by OpenAI and Thrive Holdings. It connects to the separation between a task-solving system and an agent improving that system. The note distinguishes this design analogy from adopting Meta-Harness itself; it is an external case study, not Stanford course material or our deployment experience.

### Auto-Research: propose, run, measure, keep or discard

The Auto-Research loop on [PDF pages 112-113](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=112) broadens the idea to experiments over repository code:

![Auto-Research reads context, proposes and tests a change, keeps or reverts it based on metrics, records the result, and repeats](../resources/lecture-09/auto-research-loop.svg)

*Redrawn from the diagram on [PDF page 113](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=113). The slide credits Cerebras's [How to Stop Your Autoresearch Loop from Cheating](https://www.cerebras.ai/blog/how-to-stop-your-autoresearch-loop-from-cheating). The pictured Git-reset step belongs to that experiment illustration; it is not an instruction to reset the reader's working tree.*

| Step | What the agent does | Why it matters |
| --- | --- | --- |
| **Read context** | Inspect the current code and previous findings. | Establish the starting point and what has already been tried. |
| **Propose a change** | Turn an experimental idea into a code modification. | Produce a concrete candidate to test. |
| **Run the experiment** | Execute the relevant training or evaluation job. | Obtain evidence rather than relying on the proposal's explanation. |
| **Compare metrics** | Determine whether the candidate improves the measured objective. | Decide whether to build on the change or discard it. |
| **Record findings** | Save the result, including failed attempts. | Preserve knowledge even when the code change is rejected. |

The prompt excerpt on [PDF page 114](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=114) makes this operational: use a dedicated experiment branch, edit `train.py`, run training with output redirected to a log, read validation and memory measurements, record results, and retain improvements. A run that crashes needs diagnosis; missing metrics do not constitute an improvement. These are instructions shown in the slide, not commands this note asks readers or assistants to execute in their current checkout.

The chart on [PDF page 115](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=115) shows 83 experiments with 15 retained improvements. Its vertical axis is validation bits per byte (BPB), where lower is better. The descending best-so-far line shows accepted progress; the discarded points show that many attempts did not improve it. These are results of the illustrated run, not a promised success rate for arbitrary repositories.

### Why the evaluation becomes the critical control

The [summary on PDF page 116](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=116) emphasizes that agents can propose and execute software experiments when given a suitable environment and history. It also makes evaluation the key thing to control. If the score fails to capture the intended outcome, an automated loop can repeatedly optimize the wrong target.

This connects back to Part 1: data, an editable system, and an evaluation are still required. It also connects to [feedback-grounded revision](../concepts/feedback-grounded-revision.md): a proposed improvement needs evidence from execution, not just a persuasive explanation.

### Practical extension: bounds for an improvement loop

The following engineering precautions apply the lecture's evaluation concern; they are not claims that every pictured system implements these controls:

- **Separate editable code from evaluation authority.** Define which files the agent can change and protect the checks that decide acceptance. Weakening a test can raise a score without improving the task-solving system.
- **Keep independent final evaluation.** Cases repeatedly used to select changes are search feedback; reserve separate cases to assess whether improvements generalize.
- **Bound experiments.** Define time, compute, tool permissions, and stopping conditions instead of treating an unbounded loop instruction as a production policy.
- **Preserve reversible versions and evidence.** Keep candidate identifiers, configurations, logs, and acceptance decisions. Use isolated workspaces so discarding an experiment does not destroy unrelated work.

**What to carry forward:** Agents can automate proposing and testing changes to software, harnesses, or training configurations. Improvement still means passing a meaningful evaluation; code changes, experiment activity, and rising scores alone do not establish broader reliability.

**Learning check:** An experiment agent raises a bug-fixing score by deleting a difficult test. What improved numerically, and what failed in the system's design? Why might retaining an older agent version or a failed experiment log help a later search?

## Part 5: Which strategy to use (PDF pages 117-124)

### Context and weight optimization can work together

The closing section starts with BetterTogether ([PDF page 118](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=118)). Its example algorithm optimizes prompts, fine-tunes weights, and then optimizes prompts again. The table compares that sequence with other combinations and baselines across models and tasks; different configurations win in different columns.

The lesson is that context and weight optimization need not be permanent alternatives. A prompt that works well before fine-tuning may not remain the best prompt afterward, so another context search can be useful. The slide supports experimenting with combinations, not applying the same three-stage recipe regardless of the task.

### Sample efficiency versus learning from a large dataset

**Sample efficiency** concerns how much useful improvement a method obtains from a given number of examples or environment interactions. This matters when every rollout involves expensive model calls, tool use, or execution.

The GEPA plots on [PDF page 119](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=119) compare validation progress and selected test results against the number of rollouts for Qwen3 8B on HotpotQA and IFBench. In these experiments, reflective prompt optimization reaches strong results with substantially fewer rollouts than the GRPO comparison. This is evidence for the displayed sample-efficiency comparison, not a universal ordering of all prompt optimization and RL methods. Rollout count also does not measure every source of cost, such as reflection calls, training compute, or inference prompt length.

The IFBench plot also shows that a higher validation score need not mean a higher test score. MIPROv2 finishes with the highest validation score of the three optimizers, but its test-set star is below the baseline's. GRPO's star is below the baseline's too, while GEPA's is above it.

**Practical extension:** For the four methods in the plot, the paper reports these IFBench test scores with Qwen3 8B: baseline 36.90, MIPROv2 36.22, GRPO 35.88, and GEPA 38.61. A GEPA variant that is not plotted, GEPA+Merge, scores 28.23 ([Agrawal et al., Table 1, PDF page 8](https://arxiv.org/pdf/2507.19457v2#page=8)). The training and validation examples come from IF-RLVR Train, a separate dataset, so that the optimizers do not see the new constraints tested in IFBench ([PDF page 24](https://arxiv.org/pdf/2507.19457v2#page=24)). MIPROv2 and GRPO are within about one point of the baseline, and the table gives no uncertainty intervals, so those two results alone do not show that optimization made the system worse.

The OpenThoughts-Agent charts on [PDF page 120](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=120) show another consideration: weight optimization can benefit from large demonstration datasets. Performance varies by model, benchmark, recipe, and dataset size; individual curves are not uniformly increasing. The broad contrast is between obtaining useful adaptation with relatively few interactions and learning from many training examples. Neither chart supplies a fixed dataset-size threshold for choosing a method.

### When context optimization is a good fit

The [reasons on PDF page 121](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=121) concern access, iteration speed, and interaction cost:

| Situation | Why context optimization fits |
| --- | --- |
| **The model is available through an API without fine-tuning access.** | We can still change instructions and demonstrations even when we cannot change its weights. |
| **Requirements change often and optimization must be rerun quickly.** | Prompt search generally needs simpler infrastructure and can iterate faster than weight training. |
| **Environment interactions are expensive.** | Sample-efficient context optimization can make better use of a limited rollout budget, as illustrated by the earlier comparison. |

The output remains a context configuration used with the model. Avoid confusing the cost of finding that configuration with the cost of serving it: a prompt containing many examples can still be expensive to send on every request.

### When weight optimization is worth considering

The [reasons on PDF page 122](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=122) address limitations of prompts and opportunities to train a student:

| Situation | Why weight optimization may help |
| --- | --- |
| **Context optimization is insufficient.** | A model, especially a smaller one with weak instruction following, may not reliably perform the task from prompting alone. |
| **A capable teacher is available and a cheaper student is desired.** | Distillation can transfer useful behavior into the student; its task performance still needs evaluation. |
| **The prompt keeps growing.** | Training can move some demonstrated behavior into model weights instead of repeating increasingly complex instructions and examples in every context. |

The last point is about learning behavior, not guaranteeing that all context can be removed. **Practical extension:** Current evidence, changing facts, tool permissions, and execution authorization may still need explicit inputs or programmatic controls. Fine-tuning on previous investigations does not give a model access to today's logs or authority to change a system.

Within weight optimization, the earlier practical comparison still applies: SFT needs good demonstrations, RL needs a meaningful reward and opportunities to attempt tasks, and the on-policy distillation setup shown needs teacher probabilities on student-generated trajectories. Choosing to train weights does not by itself determine which of those signals is available.

### Practical extension: turn the closing criteria into an experiment plan

This checklist applies the lecture's trade-offs; it is not an additional algorithm from the slides:

1. **Establish a baseline and objective.** Measure representative task quality, cost, and latency, including important failure cases.
2. **Check the available controls.** Can we edit context, train weights, obtain teacher guidance, or safely run environment rollouts?
3. **Match the method to the bottleneck.** Try context changes when the model is capable but poorly directed; consider training when prompting is insufficient, a teacher can support a smaller student, or growing context is costly.
4. **Compare candidates on separate evaluation cases.** Include training/search cost and recurring serving cost rather than optimizing only one score.
5. **Revisit combinations when justified.** A weight update can change which prompt works best; an agent can automate bounded experiments over either approach.

For example, an API-only classifier with a small labeled evaluation set can test instructions and demonstrations without weight access. A repeatable task with many verified teacher trajectories and high serving volume may justify comparing a trained smaller student with that prompted baseline. These are illustrative candidates for evaluation, not guarantees of savings or success.

### Lecture recap

The [closing agenda on PDF page 124](https://web.stanford.edu/class/cs329z/slides/lecture09.pdf#page=124) brings the five parts together:

- **Conditions:** Optimization needs relevant data, an editable system, and evaluations that express the intended behavior.
- **Context:** Search instructions, demonstrations, and their combinations without changing target-model weights.
- **Weights:** Use demonstrations, rewards, or teacher guidance to train the student itself.
- **Agents:** Automate proposing, executing, and recording improvement experiments while controlling evaluation authority.
- **Strategy:** Choose or combine methods based on access, evidence, interaction budget, model capability, and operational cost.

**What to carry forward:** There is no method that is best independently of the task and constraints. Choose an improvement loop whose learning signal is available and trustworthy, and measure the resulting system rather than assuming a more elaborate optimizer will help.

**Learning check:** A model is available only through an API, its instructions change weekly, and each environment rollout is expensive. Which strategy is a natural first experiment, and why? What additional evidence could justify training a smaller student later? After a weight update, why might we optimize the prompts again?

## Practice connections

**Practical extension:** These cases concern product and instruction changes, not new measurements of SFT or RL.

| Course idea | Case and evidence | Question to carry into your own system |
| --- | --- | --- |
| Turn feedback into evaluated candidate changes. | [Tax AI](../field-notes/tax-ai-feedback-driven-improvement.md): a published case study of reviewed practitioner corrections and coding-agent changes, not an audit of the private implementation. | Who decides that feedback is valid, and what must remain outside the optimizer's authority? |
| Measure the behavior you intend to improve. | [Planted-defect review tests](../field-notes/code-review-rules-planted-defects.md): a small private fixture comparison changed finding routing and repeats without establishing a bug-recall gain. | What would justify a claim of better detection rather than simply fewer findings? |

Continue with [Feedback and improvement](../STUDY_GUIDE.md#feedback-and-improvement).

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture09.pdf
