# Lecture 18: Coding & Software Agents

**Course material:** [Lecture 18 slides][lecture-slides] | [Lecture recording][lecture-video] | [Course schedule](https://cs329z.stanford.edu/)

**Reading time:** about 45 minutes. **Helpful first:** [Lecture 6: ReAct](06-agent-design-patterns-and-scaffolds.md#react-think-act-observe-repeat) and [Lecture 13: Evaluation Fundamentals & Benchmark Design](13-evaluation-fundamentals-and-benchmark-design.md).

The [lecture roadmap on PDF page 2](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=2) has five parts: what a coding agent is, a brief history of machines that code, early evaluation, coding agents and harness design, and newer benchmarks.

**Spoken explanation: how to read this lecture.** The lecturer notes that the class already knows benchmarks such as HumanEval, SWE-bench and Terminal-Bench from the homework ([recording, 1:22](https://youtu.be/kx6314HoVPI?t=82)), and asks students to read the lecture less as new material than as the overarching research thesis and how it evolved, which explains why one benchmark followed another. The simple harness students use now, mini-SWE-agent, does not mean complex harnesses were never tried: many variations of SWE-agent tooling were explored, and arriving at the simple harness was intentional.

Related reading: [Lecture 6 on ReAct](06-agent-design-patterns-and-scaffolds.md#react-think-act-observe-repeat), [agent harness design](../concepts/agent-harness-design.md), and [benchmark tasks and evaluation protocols](../concepts/benchmark-tasks-and-evaluation-protocols.md).

Concept references: [execution-based evaluation of code](../concepts/execution-based-evaluation-of-code.md) and [agent-computer interfaces for coding](../concepts/agent-computer-interfaces-for-coding.md).

<details>
<summary>How this page cites sources</summary>

The recording title says "Lecture 15." This note follows the course slide numbering.

Slide links use PDF page numbers.

Some points come from what the lecturer said rather than from the slides. These cite the [lecture recording][lecture-video] with a timestamp link, such as "recording, 47:38". A citation marks where the cited stretch of speech begins, and the passage follows the lecturer from there until another citation appears; a phrase quoted from the lecturer carries its own citation. Each timestamp is the start of an automatic caption line (lines start about 8 seconds apart, and never more than 13 after a cited line), so the stretch begins within 13 seconds after the linked time. Because the captions are machine-generated and contain recognition errors, spoken content is paraphrased, and only short, unambiguous phrases are quoted. The lecturer's opinions and hedged remarks are attributed as such, not presented as reported findings.

</details>

## Part 1: What is a coding agent? (PDF pages 3-11)

### From generating code to working in an environment

The [opening slides on PDF pages 3-4](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=3) start with a category that includes tools such as OpenHands, Claude Code, Codex, and Cursor. The lecture then narrows its focus to the behavior it will study: a model can act in a working environment, see the result, and use that result to decide what to do next.

[PDF pages 5-6](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=5) revisit **ReAct**. In the search example on page 5, the result of one search shapes the next query. The diagram on page 6 shows the same idea more generally: the agent sends an action to the environment, and the environment returns an observation. In coding, a search for information becomes one of many possible actions alongside reading files, editing them, or running a test.

[![A language agent acts on its environment and receives observations that inform its next action](../resources/lecture-18/coala-action-observation.png)](../resources/lecture-18/coala-action-observation.png)

*Theodore R. Sumers et al., [CoALA, Figure 1B, PDF page 2](https://arxiv.org/pdf/2309.02427v3#page=2), shown on Lecture 18 PDF page 6. Reused under [CC BY 4.0][cc-by-4]. Panel B cropped and rasterized from the original paper.*

### What the terminal-based definition includes

[PDF page 7](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=7) defines a coding agent for this lecture as a version of the ReAct setup that operates through a terminal and takes actions expressed in Bash. Here is how to read its SWE-agent diagram:

[![SWE-agent exchanges commands and feedback with a computer through an agent-computer interface](../resources/lecture-18/swe-agent-interface.png)](../resources/lecture-18/swe-agent-interface.png)

*John Yang et al., [SWE-agent, Figure 1, PDF page 1](https://arxiv.org/pdf/2405.15793v3#page=1), shown on Lecture 18 PDF page 7. Reused under [CC BY 4.0][cc-by-4]. Cropped and rasterized from the original paper.*

| Component | Role in the loop |
| --- | --- |
| **Model** | Chooses the next action using the task and observations so far. |
| **Agent-computer interface (ACI)** | Provides commands for actions such as navigating the repository, searching, viewing, and editing files. It also determines how feedback is presented to the model. |
| **Environment** | Holds the terminal, files, and programs on which commands operate. An edit can change what a later command reads or runs. |

This is the lecture's research setup. The ACI makes the terminal usable by the model and gives researchers something they can vary when comparing agents. Part 4 returns to why command design and feedback formatting matter. The tasks introduced on [PDF page 8](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=8) range from fixing an issue in an existing repository to building a program from scratch.

**Spoken explanation: the definition fixes the setting, not the task.** The lecturer describes ReAct as a conceptual framework that does not dictate what the environment, actions or observations are ([recording, 4:41](https://youtu.be/kx6314HoVPI?t=281)). A coding agent, in the lecturer's definition, is ReAct instantiated for the terminal: the environment is a command line, actions are Bash commands, observations are standard output, and the model can look around to see which files changed. The tasks started narrower, with function completion and traditional software engineering such as writing code to make unit tests pass. Because the terminal setting accommodates many kinds of task, the scope later grew to many more domains.

### Read a ProgramBench trace one step at a time

[PDF pages 9-11](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=9) show three successive actions in a ProgramBench run. The agent lists the workspace and finds a README, assets, and an executable. It then reads project material to learn what the program does. After that, it queries the executable's help and version information to learn more about its interface. The slides show the exploration steps at the beginning of the run.

The distinction between **observation** and **state change** matters. A directory listing or help message gives the model information. A command that writes a file also changes the workspace that later commands operate on. In both cases, the next decision can depend on what the previous action revealed or changed.

**What to carry forward:** A coding agent uses feedback from its environment to choose what to do next. The interface shapes what actions it can take and what evidence comes back. Those details matter when evaluating the agent as a system.

**Learning check:** An agent runs a test, sees a failure, edits a file, and runs the test again. Which steps are actions, which results are observations, and which step changes the environment? What can the second test result tell you about the edit?

## Part 2: A brief history of machines that code (PDF pages 12-25)

### From compiling a program to synthesizing one

The [historical overview on PDF pages 12-15](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=12) begins with compilers as an early form of automatic programming. A compiler takes a program someone has written in a higher-level language, such as Fortran, and translates it into a lower-level representation, such as assembly. **Program synthesis** starts with a description of the behavior wanted and produces a program that satisfies the description. The kind of description determines what the system has to infer and how it can check its result.

### Inductive and deductive synthesis

| | Inductive synthesis | Deductive synthesis |
| --- | --- | --- |
| **Core principle** | Search for a program that fits examples. | Derive a program from a formal specification. |
| **What the system gets** | Input/output examples, such as `1 → 2`, `2 → 5`, and `3 → 10`. | A formal specification, such as “For every integer `x`, return `x*x + 1`.” |
| **How it produces a program** | Search a space of possible programs and check candidates against the examples. | Use proofs or correctness-preserving rewrites to guide the derivation. |
| **What it guarantees** | The program matches the given examples. | A valid derivation shows that the program satisfies the specification. |
| **Challenge** | Examples may not fully express the intended behavior. | The formal specification itself may not correctly express the intended behavior. |

In **inductive synthesis**, the specification consists of input/output examples. The system searches a space of possible programs and checks candidates against the examples. The [sequence on PDF pages 16-18](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=16) starts with recursive Lisp programs, shows a related use of genetic programming for patch search, and then illustrates how combining pieces of two candidates can produce a better one.

On [PDF page 18](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=18), the target pairs are `1 → 2`, `2 → 5`, and `3 → 10`. The candidates `x*x + x` and `x + 1` each match only the first pair. The diagram takes the squared term from the first candidate and the constant from the second to produce `x*x + 1`, which matches all three. This illustrates search guided by a score: keep promising candidates, vary their structure, and check them again. Matching the examples establishes how the program behaves on those inputs. Other programs could fit those same examples and behave differently on new inputs.

On [PDF page 19](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=19), **deductive synthesis** starts with formal requirements, such as constraints or invariants. An invariant is a property that must stay true at designated points in a computation. Proofs or correctness-preserving rewrites guide the derivation. **Correct by construction** means correctness follows from that derivation with respect to the stated specification and assumptions. The specification still has to capture the behavior the user wants.

**Spoken explanation: where deductive synthesis still matters.** The lecturer's analogy is writing a proof in Lean or setting up the constraints of an optimization problem ([recording, 10:57](https://youtu.be/kx6314HoVPI?t=657)): establish the constraints, then find a program and prove that it satisfies them. In the lecturer's view, deductive synthesis still persists in mathematics and other formal settings, and in high-precision programming such as sending a satellite to the moon ([recording, 12:48](https://youtu.be/kx6314HoVPI?t=768)). There one cannot afford input/output pairs that fail to cover the intended behavior exhaustively, and the program should be provably correct, meaning no input in the space is handled wrongly. The lecturer notes that the formal methods behind this are not covered further in the lecture.

### Natural language and neural models broaden the coding tasks

[PDF pages 20-21](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=20) introduce natural language as a way to describe desired behavior and distinguish two roles for neural models. In the lecture's framing, **neural program induction** learns to behave like a program, such as producing the expected output for a new input. **Neural program synthesis** produces an explicit program that can be inspected and run.

**Spoken explanation: the "naturalness of software" argument.** The lecturer introduces a paper from before language models, when neural methods were taking off mainly in computer vision, and calls it a fun idea ([recording, 13:45](https://youtu.be/kx6314HoVPI?t=825)). Its concept was "the naturalness of software" ([recording, 14:02](https://youtu.be/kx6314HoVPI?t=842)): over decades, programming languages moved from what suits the machine toward what suits people, with software best practices, documentation, and languages such as Python and JavaScript designed for readability. As the lecturer tells it, the paper argued that natural language as a specification may not be far off, and the open question was closing the last layer, where a software engineer translates a natural-language specification into a working program.

The next four slides illustrate several tasks researchers explored as language-model methods reached code:

| Example | What it does |
| --- | --- |
| [code2vec, PDF page 22](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=22) | Learns a numerical representation of a method body and uses it to predict the method name. The slide shows a method that reverses an array. [Paper](https://arxiv.org/abs/1803.09473) |
| [NL2Bash, PDF page 23](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=23) | Maps English descriptions to shell commands. The slide shows multiple command forms for some requests. [Paper](https://arxiv.org/abs/1802.08979) |
| [CodeBERT, PDF page 24](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=24) | Learns representations of natural language and code that support tasks such as finding code from a text query. The slide pairs a function with its documentation. [Paper](https://arxiv.org/abs/2002.08155) |
| [CodeBLEU, PDF page 25](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=25) | Scores generated code against reference code using token overlap, syntax structure, and how values flow through the program. [Paper](https://arxiv.org/abs/2009.10297) |

**Spoken explanation: what the early neural papers tried.** According to the lecturer, the earliest papers used task-specific models ([recording, 15:40](https://youtu.be/kx6314HoVPI?t=940)), for example a classifier that labels code by language or predicts what kind of entity comes next (a type definition, a variable name, an assignment), benchmarked against heuristics. When BERT and ELMo arrived around 2017 to 2018, the natural question was that code is also text, so what happens if the same objectives are run on code, for example to make code retrieval easier. The lecturer points out that code2vec takes its idea from word2vec.

**Spoken explanation: NL2Bash was still one-shot.** NL2Bash went end to end from a natural-language request to a Bash command ([recording, 17:42](https://youtu.be/kx6314HoVPI?t=1062)), but the lecturer stresses that this is still the sequence-to-sequence era, nowhere near agents. The model does not try anything against an environment: it generates once, and its output is graded by fuzzy text matching against commands the authors wrote.

**Spoken explanation: encoders, decoders, and how the metric was justified.** Encoder models turn code and natural language into vectors ([recording, 18:36](https://youtu.be/kx6314HoVPI?t=1116)) and ask whether similarity in embedding space retrieves code better than text matching; the lecturer says the papers of that period generally found that it does. Decoder and encoder-decoder models explored filling a blank in a program. The lecturer points to a paper by Daniel Fried, written at Meta, on fill-in-the-middle as a training objective: unlike causal language modeling, which predicts the next token, the model uses the code before and after the gap, and code was a good place to show that the objective works. CodeBLEU adapts BLEU as a weighted combination of several similarity measures ([recording, 20:08](https://youtu.be/kx6314HoVPI?t=1208)), and such a metric is justified by showing that it scores high on pairs that a human oracle or execution says are aligned and low on pairs that do not do the same thing.

**What to carry forward:** A program can fit examples, satisfy a formal specification, or resemble a reference. Each tells us something different about its behavior. Part 3 asks what changes when benchmarks execute generated code and check its results.

**Learning check:** Two programs match all three examples on page 18. One uses a formula, and the other looks up the three inputs in a table. What can the examples tell you about the two programs? What additional evidence would help you distinguish them?

## Part 3: Evaluation I - from code similarity to real software tasks (PDF pages 26-50)

The [setup on PDF pages 26-27](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=26) picks up where Part 2 ended. Neural models could generate programs, and one way to grade those programs was to compare them with reference code. The lecture then asks three questions. Does the code behave correctly? Can the model improve it using feedback? Can it do this inside an existing repository?

### Observation 1: Execute the code to check its behavior

On [PDF page 29](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=29), a recursive factorial solution looks quite different from the loop-based reference and still returns `120` for `factorial(5)`. Another candidate closely resembles the reference, but its loop skips the final factor and returns `24`. An execution check catches the difference a similarity score can miss.

**Spoken explanation: coding like a human versus solving the task.** The lecturer says the factorial example also raises a question worth revisiting when using tools such as Claude Code and Codex ([recording, 23:38](https://youtu.be/kx6314HoVPI?t=1418)): do you want the model to code the way a human developer would, or to solve the problem? In the lecturer's view there is no single correct answer. The lecturer's example is a complaint about Claude Code from about a year earlier, that it added too many try/except statements; the hypothesis the lecturer reports is that post-training in a reinforcement-learning setting rewarded not surfacing errors, which suppresses errors without solving the problem. The lecturer describes a pendulum between optimizing for human code style and readability and optimizing for solving the problem, with good arguments on both sides.

**HumanEval** applies this idea to 164 standalone Python tasks. A model completes a function from a prompt that includes a docstring, and a test suite runs the resulting code. A passing solution satisfies the tested cases. The suite's coverage determines how much more we can infer about the implementation. [PDF pages 30-32](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=30) · [HumanEval paper](https://arxiv.org/abs/2107.03374)

**Spoken explanation: Codex was a model before it was a harness.** The lecturer places the paper in 2021, by OpenAI authors ([recording, 25:24](https://youtu.be/kx6314HoVPI?t=1524)), and notes that Codex today names a coding harness but in 2021 named a coding model, with HumanEval released as its benchmark. The problems look like LeetCode, are quite simple, and are few. In the lecturer's telling, the big pivot was grading by execution on input/output pairs instead of BLEU-style similarity.

A model can produce different candidates for the same prompt. [PDF page 33](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=33) introduces `pass@k` for this setting. It asks how likely at least one of `k` sampled candidates is to pass. Each sample is a fresh candidate in this protocol. The next section changes the setup by letting later actions use earlier feedback. See [Lecture 15 for the estimator](15-llm-as-judge-and-evaluation-infrastructure.md#passk-count-groups-with-at-least-one-success).

**Spoken explanation: why sample more than once.** The lecturer says the reason the homework runs a model on a problem several times is not that it is an agent ([recording, 26:29](https://youtu.be/kx6314HoVPI?t=1589)); the practice comes from language modeling. Neural methods vary from run to run where symbolic methods are close to deterministic, so one generated solution has too much variance. The authors generated many solutions per problem, and pass@k is computed so that the order of the samples does not affect the result: in the lecturer's description, an order-agnostic metric of how likely a model is to solve the task within k rollouts.

### Observation 2: Let the model use feedback while it works

The [contrast on PDF pages 34-39](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=34) moves from grading one final submission to evaluating a write, execute, and revise loop. **InterCode** treats code as an action and the result of executing it as an observation. In the SQL example, the single-turn model submits one command. An interactive model can use what a command returns to decide which command to try next, within a turn budget.

[![InterCode compares Single Turn, Try Again, ReAct, and Plan and Solve, with different ways to use execution feedback and stop](../resources/lecture-18/intercode-prompting-strategies.png)](../resources/lecture-18/intercode-prompting-strategies.png)

*John Yang et al., [InterCode, Figure 2, PDF page 6](https://arxiv.org/pdf/2306.14898v3#page=6). The Single Turn and ReAct panels appear on Lecture 18 PDF pages 38-39. Reused under [CC BY 4.0][cc-by-4]. Cropped and rasterized from the original paper.*

**Spoken explanation: what InterCode had to build.** InterCode took existing static, single-turn benchmarks, gave the model a terminal and ran a ReAct loop on top ([recording, 29:16](https://youtu.be/kx6314HoVPI?t=1756)). Speaking from experience, the lecturer says the hard part was the wiring: piping a model call into a terminal was not straightforward then, though Docker-based setups such as Harbor make it look obvious now. The building blocks introduced there were a ReAct loop, a Dockerfile that defines the environment, and a container spun up as that environment.

**Classroom Q&A: how do you reward a multi-turn interaction?** The lecturer frames the answer as process rewards versus outcome rewards ([recording, 31:03](https://youtu.be/kx6314HoVPI?t=1863)). An outcome reward only checks that the final solution is good; a process reward also asks that it was reached the right way, for example by grading the trajectory. In coding, outcome rewards have so far been more popular, and the lecturer's explanation is that a process reward under enough reinforcement-learning pressure invites odd behavior: reward documentation by line count, and the model writes a paragraph to collect it. The lecturer still calls process rewards an enticing idea for those who want the model's code to be readable and human-like, but sums up that it is mostly outcome rewards now.

**Classroom Q&A: a follow-up on designing rewards.** In reply to a follow-up whose wording is not in the captions, the lecturer points to τ-bench as a setting for this ([recording, 33:04](https://youtu.be/kx6314HoVPI?t=1984)) and says it still uses outcome rewards: check whether the request was satisfied by looking at the database the agent operates on, so that if a customer wanted an order cancelled, the order's status should be cancelled, which can be expressed as unit tests. The [τ-bench paper (§3)](https://arxiv.org/html/2406.12045#S3) defines the reward as two checks that must both pass: the database at the end of the conversation must match the annotated goal state, and, when the task requires the agent to give the user information, the agent's responses must contain it. Both checks grade the outcome. According to the lecturer, τ-bench does not add requirements such as finishing within ten turns or being nice to the customer. The lecturer has not seen such requirements in the more popular benchmarks and suggests that people dislike a benchmark that is too prescriptive about how to get the task done.

The results on [PDF pages 40-41](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=40) use InterCode's **Try Again** setup, which gives the model execution feedback and up to ten turns. GPT-4's overall Bash success rate rises from 34.0% in the single-turn setup to 48.5% in Try Again. The plots show that gains vary with model, task, and turn budget. InterCode evaluates ReAct prompting separately. The displayed comparison tests an interactive protocol with more opportunities to act as well as feedback. [InterCode paper, §5](https://arxiv.org/html/2306.14898#S5)

**Spoken clarification: why the setup is called Try Again.** The lecturer calls Try Again, in hindsight, a poorly named version of the ReAct setting ([recording, 34:39](https://youtu.be/kx6314HoVPI?t=2079)). It got a different name because the model received a hint: it was told that its solution was incorrect and that it should keep working, without being told how the code failed. The lecturer adds that a careful reviewer would see this as a small information leak that is somewhat unfair. In the [InterCode paper, §4](https://arxiv.org/html/2306.14898#S4), a Try Again episode continues until the reward reaches 1 or the turns run out, while under ReAct and Plan & Solve the agent itself decides when to stop, and the paper reports them as separate strategies.

**Spoken explanation: the models were not yet trained for this.** Because the gains were real but far from complete, one takeaway the lecturer draws is that models of that time were not fully ready for an interactive setting ([recording, 35:37](https://youtu.be/kx6314HoVPI?t=2137)). Referring back to the SWE-bench guest lecture, the lecturer recalls that building SWE-agent needed a lot of massaging of prompts and observations so that terminal output looked more conversational, because the models had been trained as chat models. In the lecturer's telling, benchmarks like these exposed the gap and motivated frontier labs to train for such settings, after which the problem went away.

**Spoken explanation: an early test-time compute chart.** The lecturer reads the success-versus-turns plot as an early test-time compute chart ([recording, 36:32](https://youtu.be/kx6314HoVPI?t=2192)): the more turns a model gets, how much better does it do? Weaker models flattened out at some point, while the lecturer found GPT-4's trend particularly exciting; the [InterCode paper, §5](https://arxiv.org/html/2306.14898#S5) also describes success rates plateauing. The lecturer suggests that curves like this were an early inspiration for the later interest in reinforcement-learning methods for these tasks: if a model solves a task in some of a hundred rollouts but not others, perhaps its weights can be shifted toward the correct solutions.

### Observation 3: Put the model in a real repository

[PDF pages 42-45](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=42) widen the task from completing a function to maintaining software. A repository may have a large API surface, interdependent files, and conventions that a patch must respect. The agent must locate the relevant code and understand the surrounding behavior before it can make and check an edit.

**Spoken example: early agents wandered.** With a whole codebase instead of one file ([recording, 41:18](https://youtu.be/kx6314HoVPI?t=2478)), the lecturer recalls early models spending most of a trajectory (by the lecturer's rough figure, 90%) looking around aimlessly without finding what was needed. Finding the right files in the first place, called localization, is a subproblem that did not exist in function completion.

**SWE-bench** turns historical GitHub issues and their merged pull requests into evaluation tasks. The model gets the issue and a snapshot of the repository from before the fix. It produces a patch, and the benchmark runs tests against the patched repository. **Fail-to-pass** tests check the targeted behavior, and **pass-to-pass** tests check selected behavior that was already working. The historical fix helps construct the benchmark, while a candidate can pass by satisfying the tests through a different implementation. [PDF pages 46-47](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=46) · [SWE-bench paper](https://arxiv.org/abs/2310.06770)

**Spoken explanation: SWE-bench was also chosen because it scales.** The lecturer re-emphasizes the motivation: finding a natural test bed that fits the setting is a big advantage ([recording, 39:38](https://youtu.be/kx6314HoVPI?t=2378)). Writing tasks by hand works, and the lecturer says that is the Terminal-Bench approach and there is nothing wrong with it, but benchmarks of the time such as MMLU and SuperGLUE had hundreds to thousands of tasks, and writing a thousand by hand would take very long. Issue and pull-request pairs already exist naturally, so an environment can be built around them at scale. The lecturer thinks this scalability point gets a little lost today.

[![SWE-bench gives the model a GitHub issue and repository snapshot, then checks its patch with unit tests](../resources/lecture-13/swe-bench-overview.png)](../resources/lecture-13/swe-bench-overview.png)

*Carlos E. Jimenez et al., [SWE-bench, Figure 1, PDF page 1](https://arxiv.org/pdf/2310.06770v3#page=1), shown on Lecture 18 PDF page 46. Reused under [CC BY 4.0][cc-by-4]. Cropped and rasterized from the original paper.*

The [SymPy example on PDF page 47](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=47) shows the parts of a task side by side. The issue reports an incorrect result involving an identity matrix. The test patch encodes expected behavior, and the gold patch records the historical implementation. The model's job is to infer the repair from the issue and codebase, with the tests used to judge what it submits.

The [dataset and early results on PDF pages 48-49](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=48) illustrate the jump in scale. The original benchmark drew 2,294 tasks from 12 Python repositories. In the historical table on page 49, Claude 3 Opus generated patches that applied on 46.56% of tasks but resolved 3.79%. A patch that applies fits the repository snapshot mechanically. The resolved column measures whether the patched code passes the benchmark's checks.

**What to carry forward:** The [recap on PDF page 50](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=50) follows a progression from comparing generated code with a reference to evaluating work done inside an execution environment. HumanEval changes the grading rule, InterCode changes what feedback the model can use during the attempt, and SWE-bench changes the scope of the task.

**Learning check:** A model can write a correct standalone function. On a repository task it produces a patch that applies, but the regression tests fail. What did each result establish? What could an interactive loop let the model do before it submits?

## Part 4: Coding agents and harness design (PDF pages 51-73)

**Spoken explanation: from harness design to recursive self-improvement.** In the lecturer's timeline, 2024 was the year the coding-agent harness was born ([recording, 43:48](https://youtu.be/kx6314HoVPI?t=2628)), with exploration of what a harness should look like and which tools it should have. The question in 2025 was what happens if the harness is pointed at itself (the lecturer names Darwin Gödel Machine and Meta-Harness), and that year also generated many traces for models to learn from. The lecturer traces arguments about RSI (recursive self-improvement) back to this: they rest on coding agents, and began with recursively improving the harness, the layer closest to evaluation, then moved back to post-training, with evaluations such as PostTrainBench, and now to pre-training. Elsewhere in the lecture, the lecturer says the term comes down to whether models can do AI research tasks ([recording, 1:18:41](https://youtu.be/kx6314HoVPI?t=4721)), such as running a pre-training run properly, making algorithm or data edits that lower the loss, or post-training a model to do better on a benchmark.

### From retrieving files to exploring a repository

The [early SWE-bench baseline on PDF pages 51-53](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=51) used retrieval to select files relevant to the issue and supplied those files to the model to produce a patch. In an interactive setup, the model can follow a clue from one file into another, inspect the effect of an edit, or run a test before deciding what to do next.

**Spoken explanation: why the retrieval baseline was weak.** The baseline reused InterCode's infrastructure but was not agentic ([recording, 46:07](https://youtu.be/kx6314HoVPI?t=2767)). Unlike the agent students built in homework one, which used an index as a tool, here BM25 retrieval only picked the files most relevant to the issue, and the model edited them once to produce a patch, with no chance to iterate; the lecturer calls it a very weak baseline in hindsight. The lecturer adds that the original setup asked the model to generate the patch itself ([recording, 1:02:22](https://youtu.be/kx6314HoVPI?t=3742)), in the plus-and-minus format that `git diff` prints, which is a tricky format; with SWE-agent, the model edits files and the diff is taken for it. The [SWE-agent paper, §4](https://arxiv.org/html/2405.15793v3#S4) likewise describes this baseline as BM25 retrieval followed by asking the model to directly generate a patch file.

The [raw-terminal comparison on PDF pages 54-57](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=54) asks why issuing Bash commands and returning their output was difficult for early text-based agents. A long file dump can crowd out useful context, and an edit command may return nothing even when it succeeds. **SWE-agent** applies the interactive loop from Part 3 to SWE-bench and redesigns the commands and feedback for the model. The paper calls that layer the **agent-computer interface (ACI)**. A harness can also manage the broader execution loop and decide which observations remain in context. [SWE-agent paper](https://arxiv.org/abs/2405.15793)

**Spoken example: silence read as a silent user.** Putting a much harder problem, a whole codebase instead of one file, into the InterCode setting exposed new failure modes ([recording, 47:38](https://youtu.be/kx6314HoVPI?t=2858)). A command such as `rm` prints nothing, and when the empty output was passed straight back, a chat-trained model treated it as a user who said nothing; the lecturer recalls one early trace in which the model concluded the user must be upset, kept trying to remove the same file, and ten turns later was still blaming itself. The lecturer's general lesson is that a language model tried in a new setting usually lacks the right actions or does not take in the observation properly, and the harness is "the first level of defense" ([recording, 49:04](https://youtu.be/kx6314HoVPI?t=2944)), where interventions are applied first. The fix here was to say explicitly that there was no output; the [SWE-agent paper, §3](https://arxiv.org/html/2405.15793v3#S3) gives the message as "Your command ran successfully and did not produce any output".

### Make edits and search results easier to interpret

**[Edit with feedback, PDF page 58](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=58).** Show the affected region around an edit. If the proposed edit introduces a syntax error, explain where it occurred and leave the original file in place so the model can retry.

[![SWE-agent compares shell-only editing, a dedicated edit command, and an edit command that rejects syntax errors](../resources/lecture-18/swe-agent-edit-interfaces.png)](../resources/lecture-18/swe-agent-edit-interfaces.png)

*John Yang et al., [SWE-agent, Figure 6, PDF page 7](https://arxiv.org/pdf/2405.15793v3#page=7), adapted on Lecture 18 PDF page 58. Reused under [CC BY 4.0][cc-by-4]. Cropped and rasterized from the original paper.*

**Spoken explanation: why the editor needed a linter.** Without an editor, the model has to edit files from the terminal with `sed` ([recording, 49:36](https://youtu.be/kx6314HoVPI?t=2976)), a find-and-replace command that is very finicky about spacing and delimiters, and models of the time were neither good at Bash nor trained to isolate the right part of a long file. An edit command that takes a start line, an end line and the replacement text made edits succeed more often, but models got confused about whether the end line was included, and that confusion introduced new bugs. Hence the linter that runs on the edited file, blocks an edit that would introduce an error, and tells the model so. The lecturer also recalls the failure mode of this design: a trajectory with 17 closing braces in a row, the model making the same mistake over and over.

**[Summarize search results, PDF page 59](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=59).** Return matches with file locations in one response when the result set fits. If there are too many, ask the model to narrow the query. This saves turns compared with stepping through matches one by one.

[![SWE-agent compares shell-only search, paging through individual matches, and a summarized list of matches](../resources/lecture-18/swe-agent-search-interfaces.png)](../resources/lecture-18/swe-agent-search-interfaces.png)

*John Yang et al., [SWE-agent, Figure 5, PDF page 7](https://arxiv.org/pdf/2405.15793v3#page=7), adapted on Lecture 18 PDF page 59. Reused under [CC BY 4.0][cc-by-4]. Cropped and rasterized from the original paper.*

**[Manage observation history, PDF page 60](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=60).** The slide shows older observations collapsed, old format errors removed from the model's context, and an explicit message when a command produces no output. The aim is to keep an earlier mistake from obscuring the evidence needed for the next action.

**Spoken explanation: keep the mistake in context, or remove it?** The lecturer raises a design question about memory management ([recording, 52:49](https://youtu.be/kx6314HoVPI?t=3169)): if the model takes a wrong action and then recovers, should the mistake and the recovery stay in context? The lecturer gives both arguments: keeping them lets the model refer back and know it made a mistake there, while removing them avoids the model overfitting to the pattern, as if the right way were to make a mistake first and then correct it. The lecturer says models have improved so much that this is no longer an issue, but that design choices of this kind are what gets baked into a harness.

A syntax check can prevent an invalid edit from becoming the starting point for the next action. The benchmark still needs behavioral tests to see whether the repair works.

### Compare harness changes and inspect the traces

In the [historical SWE-bench Lite comparison on PDF page 61](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=61), GPT-4 Turbo resolves 2.67% of tasks with the retrieval baseline, 11.00% with the shell-only agent given a demonstration, and 18.00% with SWE-agent. The table compares complete setups. The [ablations on PDF page 62](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=62) change one component at a time to see which interface choices matter. In that setup, using iterative search in place of summarized search reduces resolution from 18.0% to 12.0%, and returning an entire file instead of a 100-line window reduces it to 12.7%. These results are specific to the model, benchmark, and interface tested.

**Spoken explanation: the full-benchmark numbers.** The lecturer quotes the full benchmark instead of the Lite split ([recording, 53:50](https://youtu.be/kx6314HoVPI?t=3230)): the same model goes from solving 1.31% of the 2,294 problems to 12.47%, figures that match the full SWE-bench column of Table 1 in the [SWE-agent paper](https://arxiv.org/html/2405.15793v3) (RAG 1.31%, SWE-agent 12.47%). This was early 2024, Devin had come out just before, and the lecturer marks it as the moment coding agents really took off.

**Spoken explanation: a window neither too small nor too large.** On the file-viewer ablation, the lecturer says there was a Goldilocks number at the time ([recording, 55:05](https://youtu.be/kx6314HoVPI?t=3305)): showing too little of a file is not enough, but a model that prints an entire thousand-line file overwhelms itself. The lecturer points out that today's models make the same decision in their own commands, counting a file's lines first or printing only a chunk with `head` and `tail`. The lecturer reads this as harness-level design decisions ending up in the model's own behavior once models are post-trained on the harness.

**Classroom Q&A: how do you run the main results and the ablations properly?** The student's wording is garbled in the captions, but the lecturer restates the question ([recording, 56:50](https://youtu.be/kx6314HoVPI?t=3410)) and answers: do the main results first, and for agent experiments run three to five times so readers can see how much a rerun varies. Ablations vary the main setup in meaningful ways and can be run on part or all of the test set. The lecturer says these ablations used a smaller subset simply because the full set was too expensive and, as the lecturer remembers it, were run five times on a subset of about 300 tasks to show that the gains were not due to chance. The [SWE-agent paper, §4](https://arxiv.org/html/2405.15793v3#S4) states that ablations and analysis are on SWE-bench Lite, which has 300 instances.

The [trace analysis on PDF page 63](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=63) counts which commands were used over time in successful runs. For unresolved runs, it uses a language model to label failures such as an incorrect implementation or failing to recover after an edit. These are diagnostic labels drawn from trajectories. They help explain where to investigate beyond the aggregate resolve rate.

**Spoken explanation: what the first turn shows.** The lecturer recommends trajectory analysis ([recording, 58:25](https://youtu.be/kx6314HoVPI?t=3505)) as a way to validate that a task is interesting and that the model is doing something structured, not acting at random. In these runs the first turn is typically one of two things: a search to find where the problem is, or `create`, a shorthand command for making a new file, used because some issues include reproduction code that the model puts into a new file and runs to reproduce the problem; the [SWE-agent paper, §5.2](https://arxiv.org/html/2405.15793v3#S5) likewise reports that trajectories begin with either `create` (reproduction) or `find_file`/`search_dir` (localization). The lecturer also raises an open question: this analysis was tractable with about 2,000 trajectory files, but how would trajectories be monitored at scale when evaluation or training produces millions of rollouts a day, which matters for safety as well as capability?

### Later systems move the boundary between the model and the harness

[PDF pages 64-73](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=64) compare approaches that vary how much of the workflow is fixed, how much search happens at run time, and what tools are available.

| System | What it changes |
| --- | --- |
| [AutoCodeRover, PDF page 66](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=66) | Constrains how the model searches the codebase to localize the issue. |
| [OpenHands, PDF page 67](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=67) | Extends interactive coding with a broader toolkit and evaluation across more kinds of tasks. |
| [Agentless, PDF page 68](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=68) | Fixes the high-level order as localize, repair, then validate. The model still contributes within those stages. |
| [SWE-search, PDF page 69](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=69) | Spends additional compute to explore alternative trajectories and backtrack from dead ends. |
| [mini-SWE-agent, PDF page 70](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=70) | Uses a small Bash-centered scaffold to test how much capable models can do with a simpler interface. |
| [live-SWE-agent, PDF page 71](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=71) | Lets the model create tools during a task as it encounters a need for them. |

**Spoken explanation: how much of the plan to prescribe.** SWE-agent leaves the plan to the model ([recording, 1:00:42](https://youtu.be/kx6314HoVPI?t=3642)): it is not told to reproduce first or search first, but gets a terminal and decides. A workflow-based system tells the model what each phase should do. AutoCodeRover, which came right after SWE-agent, took the workflow side; in the lecturer's summary, its premise was that models were not yet capable of deciding the overall plan but could do specific things when given the right information. The lecturer says there was some debate at the time and that agent-based systems became much more popular as models improved.

**Spoken explanation: coding agents as generalist agents.** The lecturer credits OpenHands with showing how much infrastructure can be built at the harness layer ([recording, 1:03:08](https://youtu.be/kx6314HoVPI?t=3788)), with plumbing for plugging in tools such as web browsing and image inspection. Giving a model a new tool reveals what it can do with it, and that in turn motivated benchmarks beyond the original scope; the lecturer's example is SWE-bench Multimodal, where the issue is visual. This hinted that coding agents are generalist agents, since many kinds of benchmark can be brought into the terminal setting, and the lecturer says that idea has played out over the last two years.

**Spoken explanation: the workflow paper the lecturer would read.** If reading one paper on the workflow approach, the lecturer would choose Agentless ([recording, 1:04:54](https://youtu.be/kx6314HoVPI?t=3894)), from a group at UIUC led by Lingming Zhang with a background in programming-languages research, and finds it interesting for how it brings more traditional programming-languages techniques into the pipeline. In the lecturer's view, Agentless performs very well ([recording, 1:06:00](https://youtu.be/kx6314HoVPI?t=3960)), and for a long time OpenAI ran its reasoning models with workflow-oriented approaches of this kind, which constrain the problem-solving space, instead of agentic harnesses. The lecturer adds that the approach has since faded in favor of more hands-off harnesses.

**Spoken explanation: pass@k at inference time.** The lecturer connects SWE-Search and CodeMonkeys to pass@k ([recording, 1:06:30](https://youtu.be/kx6314HoVPI?t=3990)): if a model solves a task in at least one of many rollouts, generate many rollouts at inference time and add a step that picks among them. The lecturer introduces CodeMonkeys through its authors at Stanford; the [CodeMonkeys paper](https://arxiv.org/abs/2501.14723) is a collaboration between Stanford and the University of Oxford. The picking step is where the analogy needs care. pass@k counts a task as solved when any candidate passes, which the paper calls coverage. The system still has to submit one edit without seeing the benchmark's verdict, so CodeMonkeys votes with tests the model wrote and then runs a trajectory dedicated to selection ([§2.3](https://arxiv.org/html/2501.14723#S2.SS3)). The paper reports 69.8% coverage on SWE-bench Verified and 57.4% of issues resolved by the edits it submits, so the selected result falls short of coverage. In the lecturer's account, these papers showed that the more test-time compute and tokens are spent on a problem, the better the performance, and that this leads naturally to the idea of trying post-training.

**Spoken explanation: the model absorbs the harness.** The lecturer describes a return to simplicity over the past one or two years ([recording, 1:07:51](https://youtu.be/kx6314HoVPI?t=4071)). One concern had been that a harness with a particular set of tools and prompts might be overfit to one family of models. The lecturer thinks that what happened inside frontier labs is that they wanted a model that works well with anybody's harness, so models are post-trained to solve the same problems through many different harnesses. The effect, in the lecturer's view, is that the model comes to absorb the harness: a harness is a stopgap for something the model does not do well, and once enough post-training removes the weakness, the harness can be made simpler. For coding agents, the lecturer says, a model that can write Bash and reach the internet has most of what it needs ([recording, 1:11:24](https://youtu.be/kx6314HoVPI?t=4284)).

**Spoken explanation: what the two small harnesses show.** The lecturer presents mini-SWE-agent, a direct descendant of SWE-agent, as showing that a harness can be about 100 lines, simple and customizable ([recording, 1:11:40](https://youtu.be/kx6314HoVPI?t=4300)), and notes that many benchmarks use it now. Live-SWE-agent runs mini-SWE-agent with an added instruction: if the model finds it would benefit from a tool, for example because it keeps repeating actions, it should write a script that does several turns of work in one. The [Live-SWE-agent paper](https://arxiv.org/abs/2511.13646) describes this as modifying the initial prompt and appending a reflection message after each environment feedback, without changing the agentic loop. The lecturer reports that it performs better than mini-SWE-agent and reads this as a sign that building tools may not need human inductive bias.

**What to carry forward:** The [recap on PDF pages 72-73](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=72) describes models and scaffolds improving together. Interface design can help a model complete tasks it previously struggled with. As models improve, they may be able to handle work that once required a specialized interface. Compare model and harness combinations on the tasks you care about.

**Learning check:** An agent spends several turns paging through search results, then submits an edit with a syntax error. Which two SWE-agent design choices address those problems? How would you test the effect of each change while keeping the model and tasks fixed?

## Part 5: Evaluation II - what newer benchmarks measure (PDF pages 74-82)

### Better evaluations expose new gaps

The [cycle on PDF pages 74-75](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=74) starts by finding realistic tasks on which current agents struggle. Researchers create similar environments and tasks at scale and use them for post-training. As agents improve, new evaluations look for capabilities the earlier ones missed. Training tasks can resemble an evaluation in the skills they require while the evaluation instances stay held out. See [Lecture 13 on keeping test feedback separate from optimization](13-evaluation-fundamentals-and-benchmark-design.md#honest-keep-testing-distinct-from-optimization).

The [timeline on PDF page 76](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=76) places HumanEval, SWE-bench variants, and Terminal-Bench versions alongside model generations. Read it as a history of which evaluations were in use. The rows represent different tasks and protocols, so they do not form one continuous performance scale.

**Spoken explanation: is there still room for coding evaluations?** The lecturer calls the basic GitHub-issue task setting "borderline solved" ([recording, 1:13:45](https://youtu.be/kx6314HoVPI?t=4425)) and asks whether there is still room for a coding evaluation ([recording, 1:14:08](https://youtu.be/kx6314HoVPI?t=4448)). The lecturer's answer is yes, though good problems are much harder to come up with now because models are superhuman in many ways. The lecturer reads the timeline as showing when each evaluation was reported on model cards, and draws from it the advice that building a good evaluation is a good place to start for someone who wants to work close to the frontier.

### Compare benchmarks by the work they ask agents to do

**[Broader repository repair, PDF page 77](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=77).** SWE-bench Verified uses a human-validated subset, while other follow-ups broaden the languages, repositories, or kinds of issues covered. The slide also points to work on collecting fresh tasks.

**[Terminal work, PDF page 78](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=78).** Terminal-Bench covers a collection of curated command-line tasks beyond editing a repository. The agent works in a prepared environment, and task-specific tests check its result. See [Lecture 10 on Terminal-Bench and Harbor](10-evaluating-agents-terminal-bench-and-harbor.md).

[![Terminal-Bench gives an agent instructions and a container, then runs task-specific tests on the resulting work](../resources/lecture-13/terminal-bench-overview.png)](../resources/lecture-13/terminal-bench-overview.png)

*Mike A. Merrill et al., [Terminal-Bench, Figure 2, PDF page 3](https://arxiv.org/pdf/2601.11868v1#page=3), shown on Lecture 18 PDF page 78. Reused under [CC BY 4.0][cc-by-4]. Cropped and rasterized from the original paper.*

**Spoken explanation: how Terminal-Bench's tasks changed.** The lecturer credits Terminal-Bench with introducing versioning ([recording, 1:15:29](https://youtu.be/kx6314HoVPI?t=4529)), the idea that a benchmark is living and needs its holes plugged, such as reward hacks or problems with tasks. It is hand-curated; the lecturer considers it debatable how far handwriting problems remains the future, and says even Terminal-Bench is now more about co-designing tasks with AI. The lecturer encourages comparing the first version with later ones (naming versions 2 and 4), recalling a table in the first paper that showed a majority of software-engineering problems, while later versions are less about "software for the sake of better software" ([recording, 1:16:49](https://youtu.be/kx6314HoVPI?t=4609)) and more about whether models can handle large artifacts. The thesis the lecturer offers is that any artifact that exists digitally and can be reached through code is a potential evaluation, with code as the action space; the lecturer's examples are a movie made with Blender, a painting, and a Mac app built from scratch.

**[ML engineering and research, PDF page 79](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=79).** MLE-bench grades submissions to offline Kaggle tasks, PaperBench evaluates attempts to reproduce research, and PostTrainBench gives an agent a base model and measures what it achieves through post-training under a compute budget.

**[Building a program, PDF page 80](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=80).** Commit0 supplies a starter repository and checks whether the completed library passes its tests. NL2Repo evaluates repository generation. ProgramBench supplies an executable and documentation, then checks the behavior of the agent's reimplementation.

[![ProgramBench gives an agent a program and its documentation, then compares the original program's behavior with the agent's implementation](../resources/lecture-18/programbench-overview.png)](../resources/lecture-18/programbench-overview.png)

*John Yang et al., [ProgramBench, Figure 1, PDF page 1](https://arxiv.org/pdf/2605.03546v1#page=1), shown on Lecture 18 PDF page 80. Reused under [CC BY 4.0][cc-by-4]. Cropped and rasterized from the original paper.*

**Spoken explanation: from benchmarking vibe coding to large artifacts.** The lecturer personally likes the coding-from-scratch line of work (Commit0 in 2024, NL2Repo in 2025, ProgramBench in 2026) ([recording, 1:19:09](https://youtu.be/kx6314HoVPI?t=4749)), which asks at increasing difficulty whether a model can write a codebase from scratch. The original motivation was whether vibe coding could be benchmarked. The lecturer now reads ProgramBench as hinting that models may be able to create large artifacts in general, as long as they can be represented in code.

**[Security evaluation, PDF page 81](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=81).** CyBench and CyberGym measure capabilities on cybersecurity tasks in benchmark environments. Their scores answer a different question from general repository-repair scores.

**Spoken explanation: why security suits competitive evaluation.** What the lecturer likes about cybersecurity is its competitive component ([recording, 1:20:04](https://youtu.be/kx6314HoVPI?t=4804)): instead of a unit-test metric, an evaluation can pit models against each other, one maintaining a website and another attacking it. As discussed a couple of weeks earlier in the course, competitive evaluations saturate much less quickly, and the lecturer thinks cybersecurity has some of that quality.

**[Bug discovery and repair, PDF page 82](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=82).** SWE-sweep and SWEeper-Bench leave the specific bug for the agent to discover. The diagrams compare looking for a problem proactively with beginning from an issue someone has already reported.

[![SWE-sweep gives the agent a repository to explore and asks it to submit a patch for any bugs it discovers](../resources/lecture-18/swe-sweep-overview.png)](../resources/lecture-18/swe-sweep-overview.png)

*Kilian Lieret et al., [SWE-sweep, Figure 1, PDF page 2](https://arxiv.org/pdf/2611.35250v1#page=2), shown on Lecture 18 PDF page 82. Reused under [CC BY 4.0][cc-by-4]. Cropped and rasterized from the original paper.*

**Spoken explanation: proactivity as part of the task.** The lecturer describes SWE-sweep, a colleague's paper, as a SWE-bench-style benchmark whose problems are vetted so that a model can meaningfully be expected to identify the problem without a problem statement ([recording, 1:20:50](https://youtu.be/kx6314HoVPI?t=4850)), so it has to go looking in the codebase. The [SWE-sweep paper](https://arxiv.org/html/2611.35250v1) builds its own dataset: it collects issue and pull-request pairs from 100 repositories in 22 languages, starts each task at the commit where the most bugs are present at once, and tells the agent nothing about any bug's location, description, or tests. The lecturer's picture of current practice is a workhorse that people keep nudging forward with one prompt after another. The open question the lecturer raises is how to build well-motivated proactive evaluations in which deciding what to fix is part of the problem.

These tasks differ in what the agent starts with and what the verifier can observe. In SWE-bench, the issue already describes a symptom. In SWE-sweep, discovery is part of the task. In ProgramBench, the executable provides examples of behavior the agent must reproduce. A benchmark score is most useful when the tested behavior matches the work you intend to delegate.

### Lecture recap

The [closing summary on PDF pages 83-84](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=83) connects three changes. Tests made program behavior central to evaluation. Interactive environments let models use feedback before submitting. Repository and terminal tasks broadened the work agents could be assessed on. Harnesses improved alongside models, and benchmarks expanded as earlier tests became less informative.

**What to carry forward:** When reading a coding-agent result, ask what the agent was given, how it could act and revise, and what evidence counted as completion. Those details determine what the score supports.

**Learning check:** A team wants an agent to inspect an unfamiliar codebase and repair problems that nobody has reported yet. Which benchmark family is closest to that job? What would you need to measure separately if the agent should also build new command-line tools from documentation?

## Practice connections

**Practical extension:** These contributor cases apply the lecture's questions about harness design and verification to coding workflows.

| Course idea | Case and evidence | Question to carry into your own system |
| --- | --- | --- |
| Separate an implementation attempt from its acceptance checks. | [Coding-agent verification gates](../field-notes/agent-pipeline-verification-gates.md): firsthand experience running a staged development pipeline with independent re-verification. The note reports incidents and design choices without a controlled comparison of the gates. | When the authoring agent says the patch is ready, what should the harness or a separate verifier check directly? |
| Use known outcomes to evaluate a change to the harness. | [Testing code-review rules with planted defects](../field-notes/code-review-rules-planted-defects.md): a small fixture compared versions of a review rule with seven known issues. It showed changes in how findings were routed and repeated, with limited evidence about recall. | Which outcomes would distinguish better defect detection from better reporting of the same defects? |
| Use observed behavior as the reference for a rewrite. | [Black-box contract tests](../field-notes/black-box-contract-tests-as-an-oracle.md) describes a firsthand service rewrite. The team ran the same contract suite against the legacy and rewritten services. The suite covers selected behaviors and the underlying records are private. | Which responses and side effects would you capture from the original service before the agent starts implementing its replacement? |

Continue with [Checking an improvement](../PRACTICE_PATHS.md#checking-an-improvement) for a related evaluation exercise.

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture18.pdf
[lecture-video]: https://www.youtube.com/watch?v=kx6314HoVPI
[cc-by-4]: https://creativecommons.org/licenses/by/4.0/
