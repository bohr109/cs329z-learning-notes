# Lecture 15: LLM-as-Judge & Evaluation Infrastructure

**Course material:** [Lecture 15 slides][lecture-slides] | [Lecture recording][lecture-video] | [Course schedule](https://cs329z.stanford.edu/)

The recording title says “Lecture 13.” This note follows the course slide numbering.

Slide links below use PDF page numbers. The five study parts follow the [lecture roadmap on PDF page 2](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=2): motivation, grader types, LM-as-a-judge, biases and validating judgment, and handling nondeterminism. All five parts are drafted below.

Some points come from what the lecturer said rather than from the slides. These cite the [lecture video](https://youtu.be/J61-q-mk9y0) with a timestamp link, such as "lecture video, 9:30". On YouTube the video is titled Lecture 13; these notes keep the slide file's numbering, Lecture 15. The timestamps come from the video's automatic captions, grouped into one line per 30 seconds, so a cited point begins within 30 seconds after the linked time. Because the captions are machine-generated and contain recognition errors, spoken content is paraphrased, and only short, unambiguous phrases are quoted. The lecturer's opinions and hedged remarks are attributed as such, not presented as reported findings.

Related reading: [Lecture 13: Evaluation Fundamentals & Benchmark Design](13-evaluation-fundamentals-and-benchmark-design.md); [benchmark tasks and evaluation protocols](../concepts/benchmark-tasks-and-evaluation-protocols.md); [evaluating tool use](../concepts/evaluating-tool-use.md); [evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md).

Concept references: [grader design and evidence](../concepts/grader-design-and-evidence.md); [model-based judging](../concepts/model-based-judging.md); [judge biases and validation](../concepts/judge-biases-and-validation.md); [repeated-trial success and consistency](../concepts/repeated-trial-success-and-consistency.md).

## Part 1: Motivation (PDF pages 3-11)

### Zoom in on verification

Lecture 13 described how to formulate a benchmark task and specify the conditions under which an agent attempts it. This lecture focuses on **verification**: how to judge the work the agent produces, and how much confidence to place in that judgment.

The [recap on PDF pages 4-5](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=4) shows three components: a **problem statement**, an **environment**, and **verification**. An agent receives the request, acts in an environment such as a terminal or browser, and submits work that is graded. Page 5 highlights the verification component as this lecture's focus.

A **grader** is the mechanism that evaluates an attempt against specified criteria. It can inspect an answer, a changed artifact, the environment's final state, or the actions taken along the way. A **verdict** is the resulting judgment, such as pass/fail or a score. A grader's verdict is evidence under its criteria, not an automatic guarantee that the user's whole request was satisfied.

### What can we check with code?

The [examples on PDF page 6](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=6) start with expected behavior encoded as deterministic checks:

| Task | Slide example | What the illustrated check asks |
| --- | --- | --- |
| Find a fact | BrowseComp | Does the answer equal the reference answer? |
| Fix a bug | SWE-bench | Do the required tests pass? |
| Place an order | Tau-bench | Does the expected order exist in the database? |

These are simplified verification examples, not complete descriptions of those benchmarks' official graders. Their common idea is to turn an expected outcome into something code can inspect. Checking the database asks whether the order exists; checking that the agent *said* it placed the order would test a different thing.

**Deterministic** describes how the check behaves on fixed inputs. It does not establish that the check covers every requirement. A consistently applied incomplete test can consistently produce the wrong conclusion about task success.

### Why passing the checks may not settle the task

The [spectrum on PDF page 7](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=7) moves from finding a fact and fixing a bug toward writing a paper, improving code readability, and making a compelling TV show. As tasks become more open-ended, specifying one acceptable output becomes harder.

The lecture identifies four things unit tests might miss:

| What may be missed | Why it matters |
| --- | --- |
| **Multiple valid answers** | A correct alternative can differ from the stored reference. |
| **Process, beyond outcome** | The final result alone may not show whether required steps or constraints were respected. |
| **Quality, beyond correctness** | An answer can be correct while its clarity or usefulness still needs judgment. |
| **Partial credit, beyond pass/fail** | A single binary verdict can hide which parts were completed or how close an attempt came. |

This motivates choosing a grader that matches the property being assessed. It does not mean code can never check process or award partial credit: a script can inspect a tool trace or score several requirements separately when those criteria can be specified. Part 2 compares code, human, and model-based graders and their trade-offs.

**Spoken explanation: the right answer can change over time.** The lecturer adds a further reason a fixed check can fall short: for some tasks the answer itself changes. If a task involves web browsing, the same search query run today and four years ago returns different results. The environment can sometimes be adjusted so that the search engine's output stays fixed, but the lecturer notes that this can be quite difficult, so grading should be robust to such changes ([lecture video, 7:30](https://youtu.be/J61-q-mk9y0?t=450)).

### A grader can make two different mistakes

The [matrix on PDF page 8](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=8) separates whether a solution actually satisfies the task from whether the grader accepts it. Here, **positive** means the grader calls the attempt successful:

| Actual task outcome | Grader accepts | Grader rejects |
| --- | --- | --- |
| Correct | **True positive:** accepts a valid solution. | **False negative:** rejects a valid solution. |
| Incorrect | **False positive:** accepts an invalid solution. | **True negative:** rejects an invalid solution. |

The slide gives two examples:

- **False negative:** a tau-squared-bench example in which Claude Opus 4.5 found a better solution that the grader had not accounted for. The lecture attributes this to an Anthropic blog.
- **False positive:** a SWE-bench example in which a patch passes the fail-to-pass tests but fails unregistered pass-to-pass tests. The lecture attributes this to Wang (2025).

**Fail-to-pass (F2P)** tests fail before the repair and should pass afterward. **Pass-to-pass (P2P)** tests already pass and should continue to pass, checking for regressions. Passing the first group can show that the targeted bug was fixed while leaving a regression elsewhere undetected. These are examples reported by the slide, not experiments reproduced for this note.

**Spoken explanation: why would a grader run only some of the tests?** The lecturer explains that SWE-bench's task construction does not always run a repository's whole test suite: running everything can take a very long time, and some of the repository's own tests are flaky or tied too closely to details of the repo. When the grader runs only a partial set, an incorrect solution can be marked as passing. According to the lecturer, the paper cited on slide 8 found that running proposed solutions against all the tests exposes such failures ([lecture video, 9:30](https://youtu.be/J61-q-mk9y0?t=570)). This is the lecturer's account of how the false positive arises, not a description of how every task selects its tests.

False positives can inflate a benchmark score; false negatives can deflate it. The remedy depends on the error: rejecting valid alternatives calls for reviewing the acceptance criteria, while accepting broken solutions calls for checking what evidence or requirements the grader omitted. A stricter grader is not automatically a better-calibrated one.

### One task, five attempts, three different summaries

An agent can produce different outcomes on repeated attempts at the same task. A **rollout** or **trial** is one such attempt, including its actions and observations. The [example on PDF pages 9-10](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=9) gives five outcomes:

```text
fail, pass, fail, fail, pass
```

| Summary | Result for these trials | What it tells us | What it leaves out |
| --- | --- | --- | --- |
| **Average success** | 2/5 = 40% | The observed fraction of attempts that passed. | Variation between tasks and uncertainty about future attempts. |
| **At least one success** | Yes | A successful attempt occurred within this five-trial budget. | Failed attempts, retry costs, and whether a deployed system can identify the successful result. |
| **Every attempt succeeds** | No | This set of trials did not achieve consistent success. | How many failures occurred and whether they came from task behavior or infrastructure problems. |

The observed 40% is not proof that every future attempt has exactly a 40% chance of success. Likewise, succeeding once does not show that the agent can be relied on for a single user-facing attempt.

**Spoken explanation: why repeat attempts, and when does an average hide more?** The lecturer stresses that turning the temperature to zero does not make an agent on a multi-turn, long-horizon task arrive at the same solution every time; there will still be some level of nondeterminism. The lecturer leaves the reason to more theory-focused language modeling courses and works from that abstraction ([lecture video, 11:00](https://youtu.be/J61-q-mk9y0?t=660)). The lecturer also notes that the average works quite well when the task reward is binary. With a continuous reward between 0 and 1, a 40% average could mean that every run scored 0.4, or that two runs scored 1 and three scored 0 ([lecture video, 12:00](https://youtu.be/J61-q-mk9y0?t=720)).

Across a collection of tasks, an average can also hide whether the agent is inconsistent on each task or consistently solves some tasks and fails others. Reporting success at least once tends to become easier as the attempt budget grows, while requiring every attempt to pass becomes harder. Neither summary is meaningful without the number of attempts and the evaluation conditions. Part 5 develops these questions through `pass@k` and `pass^k`.

### The questions the rest of the lecture will answer

The [motivation recap on PDF page 11](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=11) sets up four questions:

1. **Grader types:** Which mechanisms can evaluate the work, and when should each be used?
2. **LM-as-a-judge:** When is model judgment useful, and how is it set up?
3. **Biases and validation:** What evidence makes the verdict trustworthy?
4. **Nondeterminism:** How should results from repeated attempts be summarized?

**What to carry forward:** Evaluate both the agent and the measurement used to judge it. A passing check can miss a failure, a rejected answer can be valid, and one success rate can hide very different patterns across repeated attempts.

**Learning check:** A patch fixes the reported bug but breaks an existing feature, and the grader still accepts it. Is that a false positive or a false negative? If an agent passes twice in five attempts, what does that establish, and what additional information would you want before deploying it for a task where every attempt changes the system?

## Part 2: Grader types (PDF pages 12-23)

Reusable reference: [grader design and evidence](../concepts/grader-design-and-evidence.md).

### Who judges, and what do they inspect?

The [comparison on PDF page 13](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=13) introduces three grader types. The table describes broad trade-offs, not measured costs or guarantees for every implementation:

| Grader | Cost and speed | Main strength | Main limitation |
| --- | --- | --- | --- |
| **Code** | Usually cheap and fast; scales well. | Repeatable checks of explicit criteria. | Limited to the properties encoded in the checks. |
| **Human** | Expensive and slow; harder to scale. | Flexible judgment, domain knowledge, and nuance. | Disagreement and difficulty reproducing the same evaluation conditions. |
| **LM judge** | Moderate cost, fast, and scalable. | Flexible assessment using natural-language criteria. | Variable verdicts, biases, and a need for validation against human judgment. |

Each type can inspect a **final environment state** or a **trajectory**. The final state asks what exists after the attempt: a patch, an order record, or a saved file. The trajectory asks what happened along the way: tool calls, observations, and intermediate actions. This is a separate choice from who does the grading. A code grader can inspect a trace, and a human or model grader can inspect a final artifact.

The slide labels code grading reliable. Read that alongside Part 1's false-positive and false-negative examples: repeatability of a check is different from completeness or validity of its success criterion.

### Code graders: turn a requirement into an executable check

A **code-based grader** runs a script against the environment or transcript. The [examples on PDF page 14](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=14) include string or regular-expression matches, unit tests, environment-state checks, static analysis, and checks for particular tool calls. **Static analysis** inspects code without executing the application; it can check properties such as syntax or compliance with specified coding rules.

**Spoken explanation: why the lecturer likes unit tests.** The lecturer personally really likes unit testing because it is cheap and fast: unlike a human or model grader, a test does not need to be paid again to regrade; it is simply rerun ([lecture video, 5:30](https://youtu.be/J61-q-mk9y0?t=330); [lecture video, 17:00](https://youtu.be/J61-q-mk9y0?t=1020)). A test can also be strict or loose. In an example the lecturer says is improvised, a biology task that outputs a DNA sequence could be tested for one exact sequence, or only for a pattern that must occur a certain number of times ([lecture video, 16:00](https://youtu.be/J61-q-mk9y0?t=960)). Tests no longer have to be found in the wild, as SWE-bench's were, or written by people, as Terminal-Bench's were: the lecturer adds that language models are now good enough to generate tests against the expected artifact, and those tests need generating only once ([lecture video, 17:30](https://youtu.be/J61-q-mk9y0?t=1050)).

The [benchmark comparison on PDF page 15](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=15) shows different inspection targets:

| Benchmark | What the lecture says its checks inspect |
| --- | --- |
| **SWE-bench** | The repository's fail-to-pass and pass-to-pass tests. |
| **Terminal-Bench** | Task-specific tests executed in the container. |
| **Tau-bench** | Final database state compared with the expected state. |
| **OSWorld** | Task-specific scripts inspecting files, configuration, or application state. |

These checks answer different questions. A recorded tool call shows that the call occurred; by itself, it does not establish that the requested operation succeeded or produced the intended state. See [evaluating tool use](../concepts/evaluating-tool-use.md) for the distinction between calls, traces, and outcomes.

### Three limits of code-based grading

The [warning on PDF page 16](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=16) names three limitations:

| Limitation | How to interpret it |
| --- | --- |
| **Prescriptive** | A test that requires a particular function, class, or structure may reject an alternative implementation that satisfies the user's request. |
| **Static** | A fixed test suite does not automatically acquire new requirements or recognize new failure modes. |
| **Reductive** | Requirements omitted from the suite do not affect its passing verdict. |

The point is about the specification embodied in the tests. Tests can be revised, and sometimes a particular interface is itself required. An unchecked property is also not literally proven correct: it is simply absent from the evidence supporting the pass. Code checks are useful when the encoded criteria match what we need to know.

**Spoken example: move the check up one level of abstraction.** For *prescriptive*, the lecturer contrasts a test that inspects whether a specific function, class, or method header exists, for instance in a Fibonacci implementation, with a benchmark the lecturer calls ProgramBench, which is not on the slides. As the lecturer describes it, the model re-implements an existing command-line program (FFmpeg, jq, and ripgrep are named as the kind of tool), its codebase is compiled into an executable, and the tests invoke that executable on inputs with flags and check the output. Both are unit tests, but the second checks what the code compiles into rather than what the codebase looks like. The lecturer offers this as a way out when a hard task's verification would otherwise be so fine-grained that it constrains the solution space: go one level of abstraction up in where the verification sits ([lecture video, 19:30](https://youtu.be/J61-q-mk9y0?t=1170)). The lecturer then adds that this is still prescriptive. Tests against executable invocations still require, for example, that the program accept a particular input file type and that a flag have an exact name: whatever level the check sits at, that interface becomes a requirement ([lecture video, 22:00](https://youtu.be/J61-q-mk9y0?t=1320)).

**Spoken explanation: static and reductive in practice.** On *static*, the lecturer lists SWE-bench Verified, SWE-bench Multilingual, Terminal-Bench 1.0, and WebArena as fully saturated at the time of the lecture, and attributes much of this to their unit-test grading: once a model passes everything in the suite, those tests stop being useful. The lecturer likens such tests to fossil fuel, readily available and easy to generate but spent once used: they no longer give RL signal in training, or the discriminating signal a benchmark needs ([lecture video, 18:00](https://youtu.be/J61-q-mk9y0?t=1080)). On *reductive*, the lecturer's example is Fibonacci: tests can check the first 1,000 numbers while nothing checks the 1,001st, so the tests may not cover the whole solution space. Formal methods are mentioned only in passing ([lecture video, 23:00](https://youtu.be/J61-q-mk9y0?t=1380)).

### Human graders: choose people suited to the question

The [setups on PDF page 17](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=17) include expert review, crowd voting, pairwise comparisons, and ratings after live use. **Pairwise** means comparing two outputs, rather than scoring each independently.

The [examples on PDF page 18](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=18) show why the rater population matters:

| Evaluation | Who judges | What they assess |
| --- | --- | --- |
| **Chatbot Arena** | Anonymous crowd participants. | Preference between anonymous model replies, aggregated into ratings. |
| **GDPval** | Occupational experts across 44 occupations. | Blind comparisons of model and human-expert deliverables, reported as win rates against experts. |
| **Co-Gym (Real)** | Real users working on their own tasks. | Both the outcome and the collaboration process in a shared workspace. |

**Spoken explanation: why GDPval uses human graders.** The lecturer notes that many GDPval tasks involve spreadsheets, slide decks, and other office documents, for which unit tests are hard to write: what matters is whether the work answers the question, not whether column A holds a particular value ([lecture video, 24:30](https://youtu.be/J61-q-mk9y0?t=1470)). One could force unit tests to work by making the problem statement super explicit, for example by fixing the output file's name and the layout of its columns, but then the problem statement becomes prescriptive. The lecturer describes this as a tug of war between a prescriptive problem statement and comprehensive unit tests, and presents a human judge as a way out, since people are treated as the "oracles" of what they want done ([lecture video, 25:30](https://youtu.be/J61-q-mk9y0?t=1530); [lecture video, 26:30](https://youtu.be/J61-q-mk9y0?t=1590)). Here "oracle" is the lecturer's word for human judgment as the reference; it is not the benchmark-provided oracle metric discussed in Part 3.

The lecture treats human judgment as an important reference for what people value, while [PDF page 19](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=19) emphasizes its costs and variability. New evaluations require more rater time; two people can disagree; and later evaluations may involve different people or contexts. **Inter-annotator agreement** measures how consistently raters judge the same items. Reporting it helps readers interpret the reference labels rather than assuming every human verdict is unanimous.

**Spoken explanation: disagreement within one rater.** To the lecturer, disagreement is the bigger potential issue with human grading, beyond cost ([lecture video, 26:30](https://youtu.be/J61-q-mk9y0?t=1590)). A test, barring flakiness, gives the same verdict on every run, but even the same human grader may not be consistent: one day a rater rereads the rubric and interprets it a little differently ([lecture video, 27:00](https://youtu.be/J61-q-mk9y0?t=1620)). The lecturer does not treat this as an Achilles heel; the expectation is that human grading comes with confidence intervals or statistical testing showing it is reliable and reproducible, which is itself costly and hard to rerun ([lecture video, 27:30](https://youtu.be/J61-q-mk9y0?t=1650)).

**Spoken explanation.** Consider a task that asks for a spreadsheet analyzing a company filing. A fixed filename and column order would make the artifact easier to test, but those requirements would also narrow what counts as a valid deliverable. A domain expert can assess whether different layouts answer the original question. The lecturer also notes that even the same human grader can give different verdicts at different times. [Recording, 25:50](https://youtu.be/J61-q-mk9y0?t=1550)

### LM judges: specify what judgment is being delegated

An **LM-as-a-judge** uses a language model to assess work according to a prompt and a **rubric**, an explicit set of grading criteria. The [four formats on PDF page 20](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=20) ask different questions:

| Format | Question asked of the judge |
| --- | --- |
| **Reference-based** | Is the response equivalent to the reference answer under the task's criteria? |
| **Rubric scoring** | How well does this response meet specified criteria, such as on a 1-10 scale? |
| **Pairwise preference** | Which of two responses is better under the criteria? |
| **Assertions** | Is a specified statement about the output true? |

**Spoken explanation: four formats, two forms.** The lecturer groups the four formats into two basic forms. In reference-based, rubric, and assertion checks, the model applies a rubric, checklist, or reference text to one solution. In pairwise judging, the model chooses between two solutions or ranks them, as in Chatbot Arena, and a rubric can still be included in that comparison ([lecture video, 28:00](https://youtu.be/J61-q-mk9y0?t=1680)).

The [examples on PDF page 21](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=21) range from BrowseComp and Humanity's Last Exam, where a judge compares a response with a reference, to MT-Bench's conversation scoring or comparisons and AlpacaEval's preference comparisons with length-controlled reporting. A reference answer in a preference comparison is a comparison response, not necessarily the only correct answer.

These formats should not be conflated. A preferred response is not automatically factually correct, and a score of 8/10 is not an 80% probability that the task succeeded. The rubric and the evidence supplied to the judge determine what it is being asked to assess.

### Model judgment still needs validation

The [limitations on PDF page 22](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=22) connect back to Part 1:

- **Nondeterminism:** the same input can receive different verdicts. Multiple samples or judges can expose variation, but do not by themselves establish which verdict is correct.
- **Bias:** answer order, verbosity, or similarity to the judge's own style can influence the result instead of the intended quality criterion.
- **Calibration:** the evaluator needs to be checked against human judgments for the task it will grade. In this section, calibration means aligning the judgments with that reference, not assuming the model's numeric scores are calibrated probabilities.

A model can scale the collection of judgments while also scaling a systematic mistake. Parts 3 and 4 examine how model judges developed and how to make their judgments more trustworthy.

### Combine graders without hiding their responsibilities

The [summary on PDF page 23](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=23) recommends code checks where feasible, model judgment where needed, and selective human involvement. It gives three ways to use the results:

| Approach | How it works | What to keep explicit |
| --- | --- | --- |
| **All must pass** | Require both executable checks and a rubric judgment to pass. | Which criteria are mandatory, and which grader checks each one. |
| **Weighted score** | Combine scores and compare the total with a threshold. | Weights, thresholds, and whether a strong score can compensate for another failure. |
| **Human calibration** | People spot-check model verdicts to assess and maintain agreement. | Which cases were reviewed and what disagreements reveal about the evaluator. |

Human calibration validates the grading mechanism; it does not have to be an extra score added to every task's total.

**Practical extension:** For an agent that drafts and sends a customer email, code could check the recorded recipient and whether sending occurred after approval, a model could assess the draft's clarity against a rubric, and a person could review ambiguous cases and samples of the model's verdicts. A high clarity score should not compensate for sending to the wrong recipient. This is an illustrative grading design, not a system or experiment reported by the slides.

**What to carry forward:** Choose the evidence and grading method for each requirement. Deterministic checks, human expertise, and model rubrics provide different kinds of evidence; combining them helps only when their responsibilities, limitations, and aggregation rules remain visible.

**Learning check:** A code grader confirms that a file was saved, and an LM judge rates the agent's final message as clear and helpful. What evidence is still missing if the task required the saved file to contain correct calculations? Would averaging the two scores establish success? Where could human review help validate the evaluator?

## Part 3: LM-as-a-judge (PDF pages 24-68)

Reusable reference: [model-based judging](../concepts/model-based-judging.md).

### Three phases, three evaluation questions

The [overview on PDF page 25](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=25) organizes the development of model-based evaluation into three phases:

| Phase | Main question | What needs to be assessed |
| --- | --- | --- |
| **NLP metrics** | Can a model evaluate generated text better than traditional text metrics? | Properties such as coherence, consistency, and fluency. |
| **Human preferences** | Can a model approximate which response a person would prefer? | Comparisons and rubric judgments aligned with human labels. |
| **Human actions** | Can a model evaluate an agent's actions and their effects? | Trajectories, screenshots, artifacts, and workspace state. |

These phases are the lecture's organizing framework, not mutually exclusive implementations. Some evaluators are prompted general-purpose models; others are trained specifically to judge. Some produce a rating, while others inspect evidence through tools before deciding.

### Phase 1: NLP metrics (PDF pages 26-35)

#### G-Eval: generate evaluation steps, then score

Traditional metrics such as ROUGE compare text with references using word-sequence overlap. Similar wording is only a proxy for qualities such as whether a summary is coherent or faithful to its source. **G-Eval**, introduced on [PDF pages 27-29](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=27), asks whether a language model can assess these qualities more directly.

**Spoken analogy: the same weakness as lexical retrieval.** The lecturer compares n-gram overlap grading with BM25 from the course's retrieval material: a query containing "queen" will not match text that says "empress", although the meanings are close. Overlap-based summary grading has the same blind spot for wording that differs while the meaning stays similar ([lecture video, 33:00](https://youtu.be/J61-q-mk9y0?t=1980); compare [Lecture 3 on BM25](03-rag-and-agents.md#bm25-a-strong-exact-term-baseline)).

Read the [method diagram on PDF page 28](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=28) in three steps:

1. Supply the task description and evaluation criterion, such as summary coherence.
2. Have the model generate detailed evaluation steps for that criterion. These steps become part of the evaluation prompt.
3. Supply the relevant source and candidate text, and fill the evaluation form with a rating. Refine the rating using the probabilities assigned to possible score tokens.

For a 1-5 criterion, the scoring idea is a probability-weighted sum: `score = sum(s * p_s)` for scores `s` from 1 to 5, with the score probabilities normalized over the supported values. The weights describe the model's distribution over ratings, not the probability that the candidate is correct. The [G-Eval paper](https://aclanthology.org/2023.emnlp-main.153/) describes the evaluation-step generation and probability weighting.

**Practical extension: illustrative arithmetic.** If the only nonzero normalized rating probabilities were 0.25 for score 3 and 0.75 for score 4, the weighted score would be `3 * 0.25 + 4 * 0.75 = 3.75`. This gives finer resolution than returning only the most likely integer, 4. It does not make 3.75 a verified fact about quality.

The slide reports **0.514 Spearman correlation** with human summarization judgments and warns of a possible preference for model-generated text. **Spearman correlation** measures how similarly two sets of scores rank the evaluated items. It is not the fraction of examples graded correctly, so 0.514 does not mean 51.4% accuracy.

**Spoken explanation: weighting as a response to variance, and validation by correlation.** The lecturer emphasizes the paper's observation that the model does not give the same score every time it rates the same pair of reference and candidate. In the lecturer's account, the paper handles that variance by doing multiple rollouts and taking the weighted average of the resulting score distribution, which the lecturer connects to the repeated-attempt questions of Part 5 ([lecture video, 34:00](https://youtu.be/J61-q-mk9y0?t=2040)). The steps above describe the weighting through probabilities of the score tokens; the spoken account describes the distribution as coming from repeated samples. The lecturer also highlights how the result is validated: each metric is judged by how well it correlates with human scores on the same dimension. Showing alignment with human judgment in order to replace a traditional metric is, in the lecturer's words, a pattern echoed "again and again" through this part ([lecture video, 35:30](https://youtu.be/J61-q-mk9y0?t=2130)).

#### GPTScore: score the candidate's likelihood under an instruction

**GPTScore**, on [PDF pages 30-32](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=30), uses a different scoring mechanism. Describe the task and desired quality in natural language, then evaluate how probable the candidate text is as a continuation under that instruction.

The distinction from G-Eval is what receives a probability:

| Method | What the scoring mechanism uses |
| --- | --- |
| **G-Eval** | Probabilities of the possible rating tokens after an evaluation prompt. |
| **GPTScore** | Conditional likelihood of the candidate text under a task-and-quality instruction. |

GPTScore therefore does not simply ask the model to write a number from 1 to 5. Its [paper](https://aclanthology.org/2024.naacl-long.365/) studies 19 models, from 80M to 175B parameters, across four generation tasks, 22 evaluation aspects, and 37 datasets. The lecture highlights that specifying the task and aspect improves the usefulness of the scores. A high likelihood under a prompt remains a proxy to validate against the intended quality criterion.

#### Give models the same questionnaire as human raters

The study by Chiang and Lee on [PDF pages 33-35](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=33) asks whether a model can follow the same evaluation instructions, inspect the same samples, and answer the same questions as expert human raters.

The [paper](https://aclanthology.org/2023.acl-long.870/) examines story generation and adversarial attacks. The lecture highlights alignment with expert rankings and stability under the studied instruction and sampling changes, alongside greater leniency toward unnatural text. The result supports studying model judges as human-evaluation proxies in those settings; it does not establish that human review can be removed from every task.

**Spoken aside: self-preference is a separate research line.** The lecturer says the leniency finding hints at a separate line of papers that this lecture does not cover: if several models generate summaries but one of them also does the grading, does the grader favor its own outputs? The lecturer's summary is that models, at least a year or two before the lecture, tended to prefer their own generations ([lecture video, 41:00](https://youtu.be/J61-q-mk9y0?t=2460)). Part 4's self-preference row names the same concern.

**Classroom Q&A: what does "unnatural text" mean?** The lecturer answers with a simple reward hack related to the length bias discussed in Part 4. If summary length is unconstrained and the rubric does not account for it, a summarizer could learn to repeat the same sentence several times, and a model judge could grade the repetition above the single sentence ([lecture video, 43:30](https://youtu.be/J61-q-mk9y0?t=2610)). The lecturer acknowledges that "unnatural" is a gray term that could mean different things to different people, and reads the paper's usage as text everyone would agree is strange, such as a summary that repeats one sentence ten times ([lecture video, 44:30](https://youtu.be/J61-q-mk9y0?t=2670)). This is the lecturer's interpretation given in answer to the question, not a definition quoted from the paper.

**Classroom Q&A.** What might “unnatural text” look like to a grader? The lecturer gives an illustrative summary that repeats the same sentence several times. A judge that favors longer answers could reward the repetition even though the summary conveys the same information. This example also shows how a preference bias can become a training incentive if the judge supplies rewards. [Q&A, 43:35](https://youtu.be/J61-q-mk9y0?t=2615)

### Phase 2: Human preferences (PDF pages 36-53)

#### A judge can measure performance or supply a training reward

The [phase introduction on PDF page 37](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=37) separates three questions: can a judge learn from human preferences, can a prompted model stand in for people, and can we improve its trustworthiness? The [primer on PDF page 38](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=38) connects preference learning to Christiano et al.'s earlier work on reinforcement learning from human feedback.

A **reward model** learns a score intended to predict human preference. Its role differs from the model producing the answer, also called the **policy** in reinforcement learning:

| Use of a judge | What happens to its score |
| --- | --- |
| **Evaluation** | The score is used to compare or report system behavior. |
| **Training** | The score becomes a reward used to update the policy. |

Training a reward model to judge and training a policy using that reward are two different optimization steps. A reward model also need not generate a natural-language critique. This connects to [Lecture 9's weight optimization section](09-optimization.md#part-3-weight-optimization-pdf-pages-70-104).

#### Learning to summarize from human feedback

On [PDF pages 39-41](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=39), the lecture introduces a pipeline from Stiennon et al.:

1. Collect human comparisons between candidate summaries.
2. Train a reward model to predict which summary people prefer.
3. Fine-tune the summarization policy with reinforcement learning using that reward.

The [study](https://arxiv.org/abs/2009.01325) reports summaries preferred over the dataset's human references and larger supervised models in the tested setting, as well as transfer to news summarization. Preference against a particular reference is a comparison under that evaluation, not proof that the generated summary is better than every human-written summary.

The key change is the target: learning to imitate a reference summary and learning to produce summaries that receive high human-preference rewards are different objectives.

**Spoken explanation: taking people out of the training loop.** The lecturer points out that in principle the reward could come from people: an imagined army of 10,000 annotators, ready to rate each generation as it arrives and send the reward back. That does not work for reasons of cost and technical feasibility, so the trained reward model stands in for the human and removes people from the training loop ([lecture video, 49:00](https://youtu.be/J61-q-mk9y0?t=2940); [lecture video, 49:30](https://youtu.be/J61-q-mk9y0?t=2970)).

#### InstructGPT: demonstrations, comparisons, then reinforcement learning

**InstructGPT**, on [PDF pages 42-44](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=42), applies this broad approach beyond summarization. The [diagram on PDF page 43](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=43) distinguishes three training stages:

| Stage | Data or signal | What is trained |
| --- | --- | --- |
| **Supervised fine-tuning** | Human demonstrations of desired responses. | A policy that imitates the demonstrations. |
| **Reward-model training** | Human rankings of multiple model responses. | A model that predicts preferences. |
| **Reinforcement learning** | Rewards for responses generated by the policy. | The policy, optimized using PPO in this study. |

The lecture reports that raters preferred a **1.3B-parameter InstructGPT** over the original **175B-parameter GPT-3** on the evaluated prompts, with improvements in truthfulness and reduced toxicity. The [paper](https://arxiv.org/abs/2203.02155) bounds that claim to its prompt distribution and human evaluation. The lesson is that training objectives and feedback can matter substantially; it is not a universal ranking of small models above large ones.

#### MT-Bench and Chatbot Arena: validate a prompted judge

On [PDF pages 45-48](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=45), the question changes from training a preference model to testing whether an existing model can judge chat responses. The study uses MT-Bench's 80 multi-turn questions and human preferences from Chatbot Arena.

The [three formats on PDF page 46](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=46) are:

- **Pairwise comparison:** compare two answers and select a winner or a tie.
- **Single-answer grading:** assign a score to one answer.
- **Reference-guided grading:** supply a reference solution when useful, such as for a math question. This can be combined with the other formats.

The [paper](https://arxiv.org/abs/2306.05685) and lecture report over **80% agreement** between strong model judges such as GPT-4 and human preferences, comparable to human-human agreement in the studied comparisons. They also identify position, verbosity, and self-enhancement biases. Agreement is agreement with the reference raters on these judgments, not universal factual accuracy or a guarantee for a different application.

**Spoken explanation: a data fix for position bias.** Discussing the position bias found in this study, the lecturer thinks the intervention to suppress such preferences is, in many cases, "quite simple": build a dataset of questions, present the same question with the answers in a mixed-up order, and use that data to train the behavior out, which the lecturer likens to whack-a-mole ([lecture video, 55:00](https://youtu.be/J61-q-mk9y0?t=3300)). This is a training-data remedy offered as the lecturer's view; Part 4 covers evaluation-time strategies such as balanced position calibration.

#### Prometheus: train a rubric-following evaluator

**Prometheus**, on [PDF pages 49-51](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=49), asks whether an open model can be trained specifically for detailed rubric-based evaluation.

The lecture describes fine-tuning Llama-2-Chat-13B on the Feedback Collection: approximately 1,000 rubrics, 20,000 instructions, and 100,000 GPT-4 feedback examples. Evaluation inputs include a rubric and reference answer. The system learns to produce feedback and a score, rather than learning to perform every task it grades.

[![Prometheus receives an instruction, candidate response, customized rubric, and reference answer, then returns feedback and a score](../resources/lecture-15/prometheus-feedback-collection.png)](../resources/lecture-15/prometheus-feedback-collection.png)

*Seungone Kim et al., [Prometheus, Figure 2, PDF page 4](https://arxiv.org/pdf/2310.08491v2#page=4), also shown on [Lecture 15 PDF page 50](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=50). Reused under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped and rasterized from the original paper; surrounding text omitted, figure content unchanged.*

The slide and [paper](https://openreview.net/pdf/e1025a2fb9ebc79023236cdbf04c36cd0c044184.pdf) report **0.897 Pearson correlation** with human scores on 45 customized rubrics, compared with 0.882 for GPT-4 and 0.392 for GPT-3.5. **Pearson correlation** measures linear association between numeric scores; it is not exact rating agreement. These figures describe the tested evaluation setup, not that Prometheus is correct on 89.7% of all judgments.

#### Pointwise versus pairwise: make the criterion explicit

The [example on PDF page 52](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=52) asks for an explanation of why the sky is blue **for a ten-year-old**. One response uses technical physics terminology; the other explains the idea in simpler language.

**Pointwise** evaluation scores each response against a rubric. **Pairwise** evaluation asks which response better satisfies the request. In either case, the intended audience belongs in the criterion: technical detail alone does not establish suitability for a child. A pairwise preference identifies the better of the supplied alternatives, which can both still fall short of the task.

**Spoken explanation: neither format is known to be better.** The lecturer has not seen a paper that clearly shows pointwise or pairwise judging to be better than the other. In the lecturer's view, researchers propose these different formats largely to show that the downstream training objective can take in preferences presented in a variety of ways ([lecture video, 59:00](https://youtu.be/J61-q-mk9y0?t=3540)).

The [phase recap on PDF page 53](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=53) ties these approaches together: preference-trained reward models, prompted judges validated against people, and specialized rubric-following evaluators are related ways to approximate human judgment.

### Phase 3: Human actions (PDF pages 54-68)

#### From assessing an answer to assessing what happened

The [introduction on PDF page 55](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=55) moves beyond dialogue. An agent can claim success while leaving the workspace unchanged or taking an incorrect action. Evaluating its work requires evidence about the environment and trajectory, not just the final message.

The lecture asks whether a model can recognize success from a recorded trajectory, whether the judge can inspect the environment itself, and how closely these judgments agree with experts. Here, a **vision-language model (VLM)** processes both images and text, enabling it to assess screenshot evidence.

#### WebVoyager: judge a web trajectory using screenshots

**WebVoyager**, on [PDF pages 56-59](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=56), addresses tasks on live websites where a simple answer key or accessible database check may be unavailable. The automatic evaluator receives the task, the agent's response, and screenshots from its navigation; human judgments provide a reference for checking the evaluator.

Keep two measurements separate:

| Measurement | Reported result | What it measures |
| --- | --- | --- |
| **Agent task success** | 59.1% for WebVoyager versus 40.1% for the text-only baseline. | How often the agent completed tasks under human evaluation. |
| **Evaluator agreement** | 85.3% agreement with humans; kappa of 0.70. | How often the automatic verdict matched the human reference. |

**Kappa** adjusts agreement for the agreement expected from the label frequencies. It is a different statistic from raw percentage agreement. The figures above are reported by the slides; the [paper's results](https://arxiv.org/html/2401.13919v4#S5) distinguish human evaluation from automatic evaluation.

The lecture also reports an automatic aggregate success estimate of about **57.1%**, close to the human-rated 59.1%, while individual websites can differ by over ten percentage points. Similar overall rates do not imply that the graders agreed on every task: false positives and false negatives can offset one another. The practical question is both how well the judge tracks outcomes overall and where its errors concentrate.

**Spoken explanation: decide which artifacts the judge receives.** The lecturer points to the paper's ablations, which swap the judge model or withhold part of the evidence, such as giving the judge only text without the visual components, to see how grading changes. The lesson the lecturer draws is that when using a model as a grading agent, it is worth deciding which artifacts from the task's rollout to give it before asking for a score ([lecture video, 1:06:00](https://youtu.be/J61-q-mk9y0?t=3960)).

**Spoken explanation.** Treat the evidence supplied to the judge as an evaluation variable. Comparing verdicts on the same runs with and without screenshots can show whether visual evidence helps the judge assess task completion. If the verdicts change, check both against the human reference to see which evidence helps. [Recording, 1:06:06](https://youtu.be/J61-q-mk9y0?t=3966)

#### Autonomous evaluation and refinement: use verdicts as feedback

On [PDF pages 60-63](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=60), Pan et al. evaluate digital agents from task instructions and screenshots of their trajectories. The evaluator predicts success or failure. An **oracle metric** here is a benchmark-provided reference check, not a claim of an infallible judge for arbitrary tasks.

**Spoken explanation: replacing hand-written checks.** The lecturer notes that in OSWorld all of the verification was written by people, and frames this study as asking whether a model can judge the trajectory directly, skipping human-written checks, and pass its verdict back as a reward to improve the agent ([lecture video, 1:07:00](https://youtu.be/J61-q-mk9y0?t=4020)). The lecturer describes two ways the study produces that judgment. In *caption then reason*, a weaker VLM describes each screenshot in text, and a language model reasons over those descriptions to decide whether the agent succeeded. In the second, a strong vision model evaluates the trajectory directly ([lecture video, 1:08:00](https://youtu.be/J61-q-mk9y0?t=4080)).

[![WebArena evaluator prompt supplies task-specific success criteria and asks the model to inspect user intent, action history, the final screenshot, and the agent response](../resources/lecture-15/webarena-evaluator-prompt.png)](../resources/lecture-15/webarena-evaluator-prompt.png)

*Jiayi Pan et al., [Autonomous Evaluation and Refinement of Digital Agents, Figure 12, PDF page 22](https://arxiv.org/pdf/2404.06474v3#page=22), also shown on [Lecture 15 PDF page 62](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=62). Reused under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped and rasterized from the original paper; surrounding text and the separate Android prompt omitted, Figure 12 unchanged.*

The prompt distinguishes information seeking, navigation, and content modification. For navigation or modification it directs the evaluator toward actions and final state rather than the agent's response. The image is a source example of an evaluator prompt, not an instruction for the reader's assistant to execute.

The lecture reports **74.4-92.9% agreement** with oracle metrics across the tested settings. It also reports improvement when these evaluators supply feedback for agent refinement: about **29% relative improvement on WebArena** and **75% on an iOS agent**. The [study](https://arxiv.org/abs/2404.06474) examines autonomous evaluation and refinement, including using evaluation feedback to improve behavior. A relative improvement of 29% means multiplying a baseline rate by 1.29; it does not mean adding 29 percentage points.

This returns to the evaluation-versus-training distinction: the same kind of verdict can report how an agent performed or become a signal used to improve it. A useful feedback signal can still make individual mistakes. Improving against that signal therefore does not remove the need to validate the evaluator against the intended outcome.

**Spoken explanation.** In the example discussed in class, an agent posts the requested comment and then stops with an exception. The evaluator can still mark the task successful when the trajectory shows the comment was posted. If the task also requires a clean finish, that condition belongs in the grading criteria. [Recording, 1:09:08](https://youtu.be/J61-q-mk9y0?t=4148)

#### Agent-as-a-Judge: let the evaluator gather evidence

**Agent-as-a-Judge**, on [PDF pages 64-66](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=64), adds an active inspection loop. The judge can locate relevant files, read and search the workspace, and consult the agent's trajectory to check requirements. It is an evaluator with tools, not simply a second model reading a success message.

[![Three panels compare a language-model judge of responses, an agent judge inspecting workspaces and environments, and a human judging an agent's work](../resources/lecture-15/agent-as-a-judge-overview.png)](../resources/lecture-15/agent-as-a-judge-overview.png)

*Mingchen Zhuge et al., [Agent-as-a-Judge, Figure 1, PDF page 2](https://arxiv.org/pdf/2410.10934v2#page=2), also shown on [Lecture 15 PDF page 64](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=64). Reused under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped and rasterized from the original paper; surrounding text omitted, figure content unchanged.*

The lecture describes **DevAI**, with 55 AI-development tasks and 365 hierarchical requirements. Requirements break the task into checkable components, allowing the judge to assess more than a single overall impression. The [paper](https://arxiv.org/abs/2410.10934) reports about **90% agreement with human expert consensus**, compared with about 70% for the LLM-as-a-Judge comparison, and roughly 97% less evaluation time and cost than the human panel in the tested setup.

These are evaluator-agreement and resource measurements, not a 90% success rate for the agents being evaluated. Nor does giving a judge tools guarantee that it finds every relevant file or verifies every requirement correctly. The change is that it can gather evidence instead of relying only on the material placed in a fixed prompt.

The [recap on PDF pages 67-68](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=67) highlights both the promise and the remaining gaps. Screenshot-based evaluation can approximate human judgments; active inspection can improve agreement; and evaluator feedback can support improvement. Aggregate agreement still needs to be read alongside task-specific errors and the evidence available to the judge.

**Spoken caveat:** The lecturer's assessment is more cautious than page 68's "good enough to train with". The lecturer says the autonomous-evaluation study, and some coding-agent trajectories as well, showed that models are not particularly good out of the box at deciding from a trajectory whether an agent succeeded: judging against trajectories "did not work as well" as first expected ([lecture video, 1:09:30](https://youtu.be/J61-q-mk9y0?t=4170)). Read the slide's training result alongside this caveat about out-of-the-box judgment.

### Read the reported numbers as different kinds of evidence

| Statistic | Question it answers | What it does not establish |
| --- | --- | --- |
| **Spearman correlation** | Do model and human scores rank items similarly? | Exact agreement on each score or verdict. |
| **Pearson correlation** | Do their numeric scores move together linearly? | Identical scales or correct judgments on every item. |
| **Verdict agreement** | How often do two evaluators assign the same label? | Whether both evaluators are right about the underlying task. |
| **Task success rate** | What fraction of agent attempts pass the stated task criteria? | The independent reliability of the grader producing those labels. |

The research results in this section come from different tasks, models, reference labels, and protocols. Their numbers should not be read as one leaderboard of interchangeable evaluators.

**Practical extension:** If an agent is asked to update a report, a judge reading only its final response can assess the response's wording. A judge inspecting the report can check the artifact. A judge with access to the source data can additionally compare the report's claims with that data. These are different evidence scopes; none guarantees that the judge interprets the evidence correctly. This is an illustrative application of the lecture's progression, not an additional study.

**What to carry forward:** Model-based evaluation ranges from scoring text to learning preferences and inspecting an agent's environment. Identify what the judge sees, how it produces a score, whether that score is used for evaluation or optimization, and which human or executable reference validates it. Part 4 examines biases and validation in more detail.

**Learning check:** How does GPTScore's scoring mechanism differ from G-Eval's? Why does 85.3% evaluator-human agreement not mean that the evaluated agent succeeds 85.3% of the time? If a judge can read workspace files, what further evidence would you want before trusting its verdict that every task requirement was met?

## Part 4: Biases and validating judgment (PDF pages 69-82)

Reusable reference: [judge biases and validation](../concepts/judge-biases-and-validation.md).

### Consistent judgment can still be systematically wrong

The [introduction on PDF page 70](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=70) asks whether answer order or answer length changes a model judge's verdict, and how to build an evaluator that matches human judgment for a particular task.

**Bias** here means a systematic influence on judgment that is not justified by the intended criterion. It differs from verdict variation across repeated calls. Repeating a biased evaluation can produce a stable estimate of that evaluator's preferences while leaving the bias intact.

The [recap on PDF page 82](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=82) names three concerns:

| Bias | What can influence the verdict | What should determine it instead |
| --- | --- | --- |
| **Position** | Whether an answer is presented first or second. | Its quality under the task's criteria. |
| **Length or verbosity** | More words can look more thorough even without useful added content. | The detail needed to satisfy the request. |
| **Self-preference** | The judge favors its own outputs or characteristic style. | The same criteria applied to all candidates. |

A longer answer can genuinely be better, and a model can genuinely produce the better response. The concern is favoring these properties beyond what the task justifies. Collecting more judgments with the same confound does not automatically remove it.

### Position bias: swap the answers without changing their content

**Large Language Models are not Fair Evaluators**, introduced on [PDF page 71](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=71), investigates whether changing presentation order changes the ranking of the same responses.

**Source clarification:** The prose on PDF pages 72-74 repeats the DevAI method and Agent-as-a-Judge results from Part 3. Those statements do not describe the position-bias paper. The figure on page 72 does show its calibration framework and order-swap results. The explanation below follows that figure and the [cited Wang et al. paper](https://aclanthology.org/2024.acl-long.511/), rather than attributing the repeated DevAI claims to it. The lecturer notices the slide aloud ("repeating the text from before") and summarizes the paper only briefly: swap the order of the responses, check whether the judge stays consistent, and calibrate it to be more consistent ([lecture video, 1:11:30](https://youtu.be/J61-q-mk9y0?t=4290)).

In the page 72 table, GPT-4 judging Vicuna-13B against ChatGPT gives Vicuna a 51.3% win rate when placed first and 23.8% when placed second; 37 of 80 comparisons conflict across the two orders. These figures concern the tested models and prompts, not every judge.

**Practical extension: read an order swap correctly.** Suppose response A is initially shown first and wins. After swapping presentation positions, response B is shown first and wins. The selected content changed even though both responses stayed the same. If A still wins when shown second, that pair is order-consistent. Tracking the response identity matters more than comparing labels such as "Assistant 1."

The paper's three calibration strategies, also shown on page 72, address different parts of the problem:

| Strategy | What it changes |
| --- | --- |
| **Multiple evidence calibration** | Ask the evaluator to produce evaluation evidence before assigning ratings. |
| **Balanced position calibration** | Evaluate responses in different presentation orders and aggregate the results. |
| **Human-in-the-loop calibration** | Use disagreement across balanced-position judgments to identify difficult cases for human assistance. |

These reduce dependence on one presentation order; they do not prove that every remaining judgment is correct. A rationale can still be mistaken, and consistent verdicts can still disagree with the task's criteria.

### Length-controlled AlpacaEval: adjust the preference estimate

On [PDF pages 75-78](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=75), **Length-Controlled AlpacaEval** addresses evaluators that reward verbosity. The question is counterfactual: what preference would the evaluator predict if the candidate and baseline responses had equal length?

The [method on PDF page 76](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=76) and the [paper](https://arxiv.org/abs/2404.04475) describe two steps:

1. Fit a regression model that predicts the judge's preference using factors including model identity, the instruction, and response-length difference.
2. Predict preferences with the length difference set to zero, then aggregate those predictions into a length-controlled win rate.

**Regression** learns how the supplied factors relate to observed judgments. Setting one factor to a chosen value produces an adjusted estimate under that fitted model. The method does not literally shorten the answers or ask the generator to rewrite them to identical lengths.

The lecture reports greater resistance to verbosity manipulation and an increase in **Spearman correlation with Chatbot Arena from 0.94 to 0.98**. This compares system rankings in that study; it is not a 98% per-answer accuracy claim. Controlling one known influence also does not remove all possible judge biases or establish that brevity is always better.

[![Win rates under concise, standard, and verbose prompting vary more in AlpacaEval than in length-controlled AlpacaEval](../resources/lecture-15/alpacaeval-length-control.png)](../resources/lecture-15/alpacaeval-length-control.png)

*Yann Dubois et al., [Length-Controlled AlpacaEval, Figure 3, PDF page 6](https://arxiv.org/pdf/2404.04475v2#page=6), also shown on [Lecture 15 PDF page 77](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=77). Reused under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped and rasterized from the original paper; surrounding text omitted, figure content unchanged.*

Read across each row before and after length control. For example, the first model's reported win rates range from 22.9 to 64.3 under ordinary AlpacaEval and from 41.9 to 51.6 after control. The reduced spread illustrates lower sensitivity to the verbosity instruction, not identical scores or the elimination of all bias.

### AutoMetrics: learn an evaluator from a small human-labeled set

**AutoMetrics**, on [PDF pages 79-81](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=79), starts from a different problem: human feedback is valuable, but a new application may have only a small labeled sample. How can that sample inform an automatic evaluator?

The slide's core pipeline combines candidate metrics and learns how to weight them:

1. Generate task-specific model-judge criteria.
2. Retrieve relevant existing metrics from **MetricBank**, a collection of 48 metrics.
3. Fit a regression against human labels to select and combine useful signals.

In plain language, instead of assuming one generic judge captures quality, the system builds an evaluator whose component scores predict the available human feedback. A **metric** is a computable measure; the learned combination is itself the resulting evaluation metric.

**Spoken explanation: a judge tailored to a task and its raters.** The lecturer motivates AutoMetrics with cost. Some open-ended tasks are easy enough to grade without an expert, but for new tasks, collecting many human preference votes is expensive, so the question is whether a handful of human labels can bootstrap a judge that mimics them; the lecturer compares this to few-shot learning ([lecture video, 1:13:30](https://youtu.be/J61-q-mk9y0?t=4410)). The lecturer's simplified reading is that, starting from a bank of metrics, the method quickly builds customized metrics for particular types of task and particular populations of human graders ([lecture video, 1:15:00](https://youtu.be/J61-q-mk9y0?t=4500)).

[![AutoMetrics generates candidate metrics, retrieves candidates from those and MetricBank, fits weights to human data, and reports a combined metric](../resources/lecture-15/autometrics-pipeline.png)](../resources/lecture-15/autometrics-pipeline.png)

*Michael J. Ryan et al., [AutoMetrics, Figure 2, PDF page 3](https://arxiv.org/pdf/2512.17267v1#page=3), also shown on [Lecture 15 PDF page 80](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=80). Reused under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped and rasterized from the original paper; surrounding text omitted, figure content unchanged.*

**Source detail:** The [authors' project page](https://auto-metrics.tech/) expands this into Generate, Retrieve, Regress, and Report stages, using partial least squares regression and producing a report of the resulting metrics and weights. These are implementation details from the source, beyond the slide's short description.

The [paper](https://arxiv.org/abs/2512.17267) reports **up to 33.4% improvement in Kendall correlation** with human ratings over LLM-as-a-Judge across five studied tasks, using fewer than 100 feedback points. The slide's shorthand omits "up to"; the reported gain is not uniform across tasks. **Kendall correlation** measures agreement in the relative ordering of items. A relative improvement in correlation is neither 33.4 percentage points of accuracy nor a guarantee for a new application.

The lecture also highlights using the learned metric as a proxy reward during optimization. That is evidence about the reported experiment, not that human-aligned metrics and executable outcome checks are interchangeable for every task. See [reward hacking and proxy objectives](../concepts/reward-hacking-and-proxy-objectives.md) for why optimizing a signal requires checking what it actually rewards.

**Spoken explanation.** Think of AutoMetrics as a bank of candidate measures. A small labeled set helps identify which measures track the judgments of a particular group of raters for a particular task. When the task or rater population changes, the selected measures may need to change too. [Recording, 1:15:06](https://youtu.be/J61-q-mk9y0?t=4506)

### Practical extension: validate a judge before using it as a gate

The following checklist applies the lecture's ideas; it is a proposed engineering workflow, not another experiment from the slides:

1. **Define the criterion and evidence.** State what the judge should assess and what artifact, source, state, or trajectory it can inspect.
2. **Create human reference judgments.** Include representative successes, failures, and ambiguous cases; record disagreements and how they were resolved.
3. **Probe known influences.** Swap answer order and inspect verbosity or style effects without treating every difference as proof of bias.
4. **Separate fitting from validation.** If labels tune a prompt, choose metrics, or fit weights, evaluate the result on held-out judgments rather than reporting only fit to those labels.
5. **Inspect errors, not only a summary score.** Review false positives, false negatives, and important task slices. Decide which uncertain cases should go to a person.

A small human-labeled set can make evaluator design more informed. Its size, coverage, and independence still limit the conclusions. Consistent agreement with a narrow sample does not establish reliability on cases absent from it.

**What to carry forward:** Repetition measures variation, while controlled comparisons and human reference labels help expose systematic bias. Order balancing, length control, and learned metric combinations address different problems. Validate the resulting judge against the task and evidence it will actually encounter.

**Learning check:** A judge picks whichever answer is shown first, even after the answers are swapped. What would repeating the original order 100 times tell you, and what would it fail to fix? Does length-controlled evaluation require truncating both answers? If human labels were used to choose and weight metrics, why should final agreement be measured on separate examples?

## Part 5: Handling nondeterminism (PDF pages 83-88)

Reusable reference: [repeated-trial success and consistency](../concepts/repeated-trial-success-and-consistency.md).

### Capability under retries and consistency across attempts

The [recap on PDF page 84](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=84) returns to five attempts with two successes. The average, success at least once, and success every time summarize different properties. The final section formalizes the last two:

| Metric | Question for one task |
| --- | --- |
| **`pass@k`** | What is the probability that at least one of `k` attempts succeeds? |
| **`pass^k`** | What is the probability that all `k` attempts succeed? |

The caret in `pass^k` means the all-success consistency metric; it does not mean raising the benchmark's overall average success rate to a power. The formulas below are computed per task and then averaged across tasks under the evaluation's aggregation rule.

### The three quantities in the slide formulas

The [formulas on PDF pages 85-86](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=85) use:

- **`n`:** how many trials were actually run for a task.
- **`c`:** how many of those trials passed the grader.
- **`k`:** the number of attempts whose at-least-one or all-success probability we want to estimate, with `1 <= k <= n`.

`C(a, b)`, read "a choose b," counts the ways to select `b` distinct items from `a` items without regard to order. For these formulas, it is zero when `b > a`. The combinations are subsets of recorded trials, not additional agent executions.

**Source clarification:** Page 85 cites the HumanEval work as Chen et al. (2023); the linked [Evaluating Large Language Models Trained on Code](https://arxiv.org/abs/2107.03374) was initially released in 2021. Page 86's heading and formula describe `pass^k`, although its introductory sentence says `pass@k`. The notes use the heading and formula, consistent with the [tau-bench paper](https://arxiv.org/abs/2406.12045).

**Spoken clarification:** The lecturer qualifies page 85's "Introduced in HumanEval" aloud: earlier coding work already looked at `pass@k`, and HumanEval is where it was made explicit ([lecture video, 1:16:00](https://youtu.be/J61-q-mk9y0?t=4560)).

### pass@k: count groups with at least one success

The per-task estimator on [PDF page 85](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=85) is:

```text
estimated pass@k = 1 - C(n - c, k) / C(n, k)
```

There are `C(n, k)` possible groups of `k` trials. A group fails the at-least-one criterion only when all its trials come from the `n - c` failures. Count those groups, divide by all groups, and subtract from one.

The slide uses `n = 5`, `c = 2`, and `k = 3`:

```text
All groups of three:       C(5, 3) = 10
Groups with no successes:  C(3, 3) = 1
Estimated pass@3:          1 - 1/10 = 90%
```

Nine of the ten three-trial groups contain a success. This is an estimate based on the five observed trials; it does not establish a guaranteed 90% future success rate.

`pass@k` counts whether a successful candidate exists among the attempts. It does not measure whether a deployed system can identify and select that candidate. The lecture's coding example assumes a check can pick a passing solution; a flawed selector or grader can make the usable result worse than the at-least-one-success figure suggests.

### pass^k: count groups where every trial passes

The per-task estimator on [PDF page 86](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=86) is:

```text
estimated pass^k = C(c, k) / C(n, k)
```

A group meets this criterion only if all `k` trials come from the `c` successes. The page uses a different example from page 85: `n = 5`, **`c = 3`**, and `k = 2`:

```text
All groups of two:         C(5, 2) = 10
Groups with all successes: C(3, 2) = 3
Estimated pass^2:          3/10 = 30%
```

This is not the probability of finding one successful attempt in a batch. It asks for consistent success across the selected attempts. At `k = 1`, both estimators reduce to the ordinary observed pass rate, `c/n`.

### Why the slide's two agents have the same average

The [example on PDF page 87](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=87) shows four tasks with four trials each:

| Agent | Recorded outcomes | Average | Estimated `pass@2` | Estimated `pass^2` |
| --- | --- | --- | --- | --- |
| **A** | Two passes and two failures on every task. | 50% | About 83%. | About 17%. |
| **B** | All four trials pass on two tasks; all fail on the other two. | 50% | 50%. | 50%. |

For A, each task has six possible pairs. Only one pair contains two failures, so `pass@2 = 1 - 1/6 = 5/6`. Only one pair contains two successes, so `pass^2 = 1/6`. Averaging across the four identical count patterns preserves those values.

For B, both metrics are 100% on its two fully solved tasks and 0% on its two unsolved tasks. Their averages are therefore 50%. The recorded patterns suggest different engineering questions: can A be made more consistent, and what prevents B from solving the other tasks? They do not prove that either agent will keep exactly the same pattern forever.

**Why not 75% and 25% for A?** The slide calls A a coin flip, but its numbers come from the finite-sample estimators above. If a task's true per-attempt success probability were known to be `p = 0.5`, with independent attempts under fixed conditions, the population probabilities would be:

```text
pass@2 = 1 - (1 - p)^2 = 75%
pass^2 = p^2           = 25%
```

The four-trial sample with exactly two successes produces estimates of 83% and 17%; it does not change those hypothetical population probabilities. Likewise, substituting the sample fraction `c/n` into the power formulas is not the same estimator as counting combinations. The HumanEval formulation uses the combination-based estimator to avoid the bias of the simple plug-in estimate.

The population formulas also apply per task. A benchmark average of 50% does not mean every task has success probability 0.5, as B illustrates. Raising that overall average to `k` loses the task-level differences.

### Match the metric to how attempts reach the world

The [closing slide on PDF page 88](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=88) gives deployment-oriented examples:

| Situation | Useful emphasis | What must remain visible |
| --- | --- | --- |
| Generate several patches, then select one that passes checks. | `pass@k`: at least one candidate works. | Generation and checking cost, and the selector's reliability. |
| Search or research where one verified finding is sufficient. | `pass@k`: one successful discovery may satisfy the task. | How the finding is verified and the attempt budget. |
| Customer-service attempts delivered directly to users. | `pass^k`: consistency across attempts matters. | Per-attempt success, failure types, and which cases the evaluation covers. |
| Actions such as purchases or outgoing emails. | `pass^k`: failures cannot simply be discarded after execution. | Consequences of a failure and controls before the action. |

These are reasons to emphasize one metric, not a prohibition on reporting both. Neither metric measures the severity of a failure, and a consistency score alone does not authorize an irreversible action.

**Spoken example: when one success is enough.** The lecturer's example for `pass@k` is a very hard problem such as the Navier-Stokes Millennium problem: whether it is solved 40% of the time hardly matters, because solving it once would already be remarkable ([lecture video, 12:30](https://youtu.be/J61-q-mk9y0?t=750)). The lecturer returns to the same contrast at the end: for a very hard math problem you may be willing to spend a lot of compute and care only that it is solved once, while `pass^k` is for when reliability matters ([lecture video, 1:19:00](https://youtu.be/J61-q-mk9y0?t=4740)).

Report **both `k` and `n`**, along with task coverage, success criteria, and the conditions for each trial. More allowed attempts generally raise the at-least-one probability and lower the all-success probability for a task with a nontrivial failure chance, so changing `k` changes the question being asked.

**Practical extension: make trials comparable.** The estimators target repeated attempts drawn under the stated task conditions. Resetting the environment, fixing the harness and grader versions, and recording infrastructure errors separately help interpret them. An adaptive repair loop that gives later attempts earlier failures is a different protocol from independent trials; describe and evaluate that loop explicitly rather than silently treating its steps as independent samples. Correlated failures, shared mutable state, and grader mistakes remain possible even when the formulas are calculated correctly.

**What to carry forward:** `pass@k` describes capability under an attempt budget, while `pass^k` emphasizes consistency. Calculate them per task, distinguish estimates from population probabilities, and report the grader, trial count, and retry or selection protocol that give the numbers meaning.

**Learning check:** With five recorded trials and two successes, what are estimated `pass@2` and `pass^2`? Why is finding one correct patch among five candidates different from executing five customer actions and having only one succeed? If later attempts receive feedback from earlier ones, what must change in how you describe the evaluation?

### Connect the five parts

The lecture moves from defining the verification problem to selecting graders, building model-based judges, validating their biases, and summarizing repeated trials. Each step constrains what a reported score establishes: the criteria define success, the evidence determines what the judge can inspect, the judge can make mistakes, and the aggregation determines which reliability question the final number answers.

## Practice connections

**Practical extension:** These contributor cases illustrate grading and reliability choices. They are not experiments reported by the course or a comparison of evaluator models.

| Course idea | Case and evidence | Question to carry into your own system |
| --- | --- | --- |
| Check item-level coverage before accepting an overall pass. | [Missing judge verdict](../field-notes/missing-judge-verdict.md): a private multi-round QA incident review found a worker-reported check that the judge never assessed, yet the ticket was marked verified. The repair distinguishes never-judged items from carried verdicts; the original QA records are private. | Which items were due for judgment, and does each have a current or eligible earlier verdict? |
| Separate an evaluator's verdict from its availability and the gate's policy. | [Fail-closed memory critic](../field-notes/fail-closed-memory-critic.md): a firsthand incident and a small local 7B experiment with simulated failures separate default approvals from incorrect parsed verdicts. No downstream memory retrieval was run in the experiment. | When a judge times out or returns unusable output, is the result unknown, and what may the system do next? |
| Match repeated-run aggregation to the deployment question. | [Testing a nondeterministic agent](../field-notes/testing-non-deterministic-agents.md): a builder describes integration graders and an average-pass-rate promotion gate, explicitly distinguishing it from `pass^k`; final-state comparison is planned. | Does your gate measure average success, at least one success, or all-attempt consistency, and what evidence does each passing trial require? |

Continue with [Checks and outcomes](../PRACTICE_PATHS.md#checks-and-outcomes).

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture15.pdf
[lecture-video]: https://www.youtube.com/watch?v=J61-q-mk9y0
