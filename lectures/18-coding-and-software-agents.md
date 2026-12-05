# Lecture 18: Coding & Software Agents

**Course material:** [Lecture 18 slides][lecture-slides] | [Course schedule](https://cs329z.stanford.edu/)

Slide links use PDF page numbers. The [lecture roadmap on PDF page 2](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=2) has five parts: what a coding agent is, a brief history of machines that code, early evaluation, coding agents and harness design, and newer benchmarks.

Related reading: [Lecture 6 on ReAct](06-agent-design-patterns-and-scaffolds.md#react-think-act-observe-repeat), [agent harness design](../concepts/agent-harness-design.md), and [benchmark tasks and evaluation protocols](../concepts/benchmark-tasks-and-evaluation-protocols.md).

Concept references: [execution-based evaluation of code](../concepts/execution-based-evaluation-of-code.md) and [agent-computer interfaces for coding](../concepts/agent-computer-interfaces-for-coding.md).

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

### Natural language and neural models broaden the coding tasks

[PDF pages 20-21](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=20) introduce natural language as a way to describe desired behavior and distinguish two roles for neural models. In the lecture's framing, **neural program induction** learns to behave like a program, such as producing the expected output for a new input. **Neural program synthesis** produces an explicit program that can be inspected and run.

The next four slides illustrate several tasks researchers explored as language-model methods reached code:

| Example | What it does |
| --- | --- |
| [code2vec, PDF page 22](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=22) | Learns a numerical representation of a method body and uses it to predict the method name. The slide shows a method that reverses an array. [Paper](https://arxiv.org/abs/1803.09473) |
| [NL2Bash, PDF page 23](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=23) | Maps English descriptions to shell commands. The slide shows multiple command forms for some requests. [Paper](https://arxiv.org/abs/1802.08979) |
| [CodeBERT, PDF page 24](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=24) | Learns representations of natural language and code that support tasks such as finding code from a text query. The slide pairs a function with its documentation. [Paper](https://arxiv.org/abs/2002.08155) |
| [CodeBLEU, PDF page 25](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=25) | Scores generated code against reference code using token overlap, syntax structure, and how values flow through the program. [Paper](https://arxiv.org/abs/2009.10297) |

**What to carry forward:** A program can fit examples, satisfy a formal specification, or resemble a reference. Each tells us something different about its behavior. Part 3 asks what changes when benchmarks execute generated code and check its results.

**Learning check:** Two programs match all three examples on page 18. One uses a formula, and the other looks up the three inputs in a table. What can the examples tell you about the two programs? What additional evidence would help you distinguish them?

## Part 3: Evaluation I - from code similarity to real software tasks (PDF pages 26-50)

The [setup on PDF pages 26-27](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=26) picks up where Part 2 ended. Neural models could generate programs, and one way to grade those programs was to compare them with reference code. The lecture then asks three questions. Does the code behave correctly? Can the model improve it using feedback? Can it do this inside an existing repository?

### Observation 1: Execute the code to check its behavior

On [PDF page 29](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=29), a recursive factorial solution looks quite different from the loop-based reference and still returns `120` for `factorial(5)`. Another candidate closely resembles the reference, but its loop skips the final factor and returns `24`. An execution check catches the difference a similarity score can miss.

**HumanEval** applies this idea to 164 standalone Python tasks. A model completes a function from a prompt that includes a docstring, and a test suite runs the resulting code. A passing solution satisfies the tested cases. The suite's coverage determines how much more we can infer about the implementation. [PDF pages 30-32](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=30) · [HumanEval paper](https://arxiv.org/abs/2107.03374)

A model can produce different candidates for the same prompt. [PDF page 33](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=33) introduces `pass@k` for this setting. It asks how likely at least one of `k` sampled candidates is to pass. Each sample is a fresh candidate in this protocol. The next section changes the setup by letting later actions use earlier feedback. See [Lecture 15 for the estimator](15-llm-as-judge-and-evaluation-infrastructure.md#passk-count-groups-with-at-least-one-success).

### Observation 2: Let the model use feedback while it works

The [contrast on PDF pages 34-39](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=34) moves from grading one final submission to evaluating a write, execute, and revise loop. **InterCode** treats code as an action and the result of executing it as an observation. In the SQL example, the single-turn model submits one command. An interactive model can use what a command returns to decide which command to try next, within a turn budget.

[![InterCode compares Single Turn, Try Again, ReAct, and Plan and Solve, with different ways to use execution feedback and stop](../resources/lecture-18/intercode-prompting-strategies.png)](../resources/lecture-18/intercode-prompting-strategies.png)

*John Yang et al., [InterCode, Figure 2, PDF page 6](https://arxiv.org/pdf/2306.14898v3#page=6). The Single Turn and ReAct panels appear on Lecture 18 PDF pages 38-39. Reused under [CC BY 4.0][cc-by-4]. Cropped and rasterized from the original paper.*

The results on [PDF pages 40-41](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=40) use InterCode's **Try Again** setup, which gives the model execution feedback and up to ten turns. GPT-4's overall Bash success rate rises from 34.0% in the single-turn setup to 48.5% in Try Again. The plots show that gains vary with model, task, and turn budget. InterCode evaluates ReAct prompting separately. The displayed comparison tests an interactive protocol with more opportunities to act as well as feedback. [InterCode paper, §5](https://arxiv.org/html/2306.14898#S5)

### Observation 3: Put the model in a real repository

[PDF pages 42-45](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=42) widen the task from completing a function to maintaining software. A repository may have a large API surface, interdependent files, and conventions that a patch must respect. The agent must locate the relevant code and understand the surrounding behavior before it can make and check an edit.

**SWE-bench** turns historical GitHub issues and their merged pull requests into evaluation tasks. The model gets the issue and a snapshot of the repository from before the fix. It produces a patch, and the benchmark runs tests against the patched repository. **Fail-to-pass** tests check the targeted behavior, and **pass-to-pass** tests check selected behavior that was already working. The historical fix helps construct the benchmark, while a candidate can pass by satisfying the tests through a different implementation. [PDF pages 46-47](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=46) · [SWE-bench paper](https://arxiv.org/abs/2310.06770)

[![SWE-bench gives the model a GitHub issue and repository snapshot, then checks its patch with unit tests](../resources/lecture-13/swe-bench-overview.png)](../resources/lecture-13/swe-bench-overview.png)

*Carlos E. Jimenez et al., [SWE-bench, Figure 1, PDF page 1](https://arxiv.org/pdf/2310.06770v3#page=1), shown on Lecture 18 PDF page 46. Reused under [CC BY 4.0][cc-by-4]. Cropped and rasterized from the original paper.*

The [SymPy example on PDF page 47](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=47) shows the parts of a task side by side. The issue reports an incorrect result involving an identity matrix. The test patch encodes expected behavior, and the gold patch records the historical implementation. The model's job is to infer the repair from the issue and codebase, with the tests used to judge what it submits.

The [dataset and early results on PDF pages 48-49](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=48) illustrate the jump in scale. The original benchmark drew 2,294 tasks from 12 Python repositories. In the historical table on page 49, Claude 3 Opus generated patches that applied on 46.56% of tasks but resolved 3.79%. A patch that applies fits the repository snapshot mechanically. The resolved column measures whether the patched code passes the benchmark's checks.

**What to carry forward:** The [recap on PDF page 50](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=50) follows a progression from comparing generated code with a reference to evaluating work done inside an execution environment. HumanEval changes the grading rule, InterCode changes what feedback the model can use during the attempt, and SWE-bench changes the scope of the task.

**Learning check:** A model can write a correct standalone function. On a repository task it produces a patch that applies, but the regression tests fail. What did each result establish? What could an interactive loop let the model do before it submits?

## Part 4: Coding agents and harness design (PDF pages 51-73)

### From retrieving files to exploring a repository

The [early SWE-bench baseline on PDF pages 51-53](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=51) used retrieval to select files relevant to the issue and supplied those files to the model to produce a patch. In an interactive setup, the model can follow a clue from one file into another, inspect the effect of an edit, or run a test before deciding what to do next.

The [raw-terminal comparison on PDF pages 54-57](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=54) asks why issuing Bash commands and returning their output was difficult for early text-based agents. A long file dump can crowd out useful context, and an edit command may return nothing even when it succeeds. **SWE-agent** applies the interactive loop from Part 3 to SWE-bench and redesigns the commands and feedback for the model. The paper calls that layer the **agent-computer interface (ACI)**. A harness can also manage the broader execution loop and decide which observations remain in context. [SWE-agent paper](https://arxiv.org/abs/2405.15793)

### Make edits and search results easier to interpret

**[Edit with feedback, PDF page 58](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=58).** Show the affected region around an edit. If the proposed edit introduces a syntax error, explain where it occurred and leave the original file in place so the model can retry.

[![SWE-agent compares shell-only editing, a dedicated edit command, and an edit command that rejects syntax errors](../resources/lecture-18/swe-agent-edit-interfaces.png)](../resources/lecture-18/swe-agent-edit-interfaces.png)

*John Yang et al., [SWE-agent, Figure 6, PDF page 7](https://arxiv.org/pdf/2405.15793v3#page=7), adapted on Lecture 18 PDF page 58. Reused under [CC BY 4.0][cc-by-4]. Cropped and rasterized from the original paper.*

**[Summarize search results, PDF page 59](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=59).** Return matches with file locations in one response when the result set fits. If there are too many, ask the model to narrow the query. This saves turns compared with stepping through matches one by one.

[![SWE-agent compares shell-only search, paging through individual matches, and a summarized list of matches](../resources/lecture-18/swe-agent-search-interfaces.png)](../resources/lecture-18/swe-agent-search-interfaces.png)

*John Yang et al., [SWE-agent, Figure 5, PDF page 7](https://arxiv.org/pdf/2405.15793v3#page=7), adapted on Lecture 18 PDF page 59. Reused under [CC BY 4.0][cc-by-4]. Cropped and rasterized from the original paper.*

**[Manage observation history, PDF page 60](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=60).** The slide shows older observations collapsed, old format errors removed from the model's context, and an explicit message when a command produces no output. The aim is to keep an earlier mistake from obscuring the evidence needed for the next action.

A syntax check can prevent an invalid edit from becoming the starting point for the next action. The benchmark still needs behavioral tests to see whether the repair works.

### Compare harness changes and inspect the traces

In the [historical SWE-bench Lite comparison on PDF page 61](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=61), GPT-4 Turbo resolves 2.67% of tasks with the retrieval baseline, 11.00% with the shell-only agent given a demonstration, and 18.00% with SWE-agent. The table compares complete setups. The [ablations on PDF page 62](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=62) change one component at a time to see which interface choices matter. In that setup, using iterative search in place of summarized search reduces resolution from 18.0% to 12.0%, and returning an entire file instead of a 100-line window reduces it to 12.7%. These results are specific to the model, benchmark, and interface tested.

The [trace analysis on PDF page 63](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=63) counts which commands were used over time in successful runs. For unresolved runs, it uses a language model to label failures such as an incorrect implementation or failing to recover after an edit. These are diagnostic labels drawn from trajectories. They help explain where to investigate beyond the aggregate resolve rate.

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

**What to carry forward:** The [recap on PDF pages 72-73](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=72) describes models and scaffolds improving together. Interface design can help a model complete tasks it previously struggled with. As models improve, they may be able to handle work that once required a specialized interface. Compare model and harness combinations on the tasks you care about.

**Learning check:** An agent spends several turns paging through search results, then submits an edit with a syntax error. Which two SWE-agent design choices address those problems? How would you test the effect of each change while keeping the model and tasks fixed?

## Part 5: Evaluation II - what newer benchmarks measure (PDF pages 74-82)

### Better evaluations expose new gaps

The [cycle on PDF pages 74-75](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=74) starts by finding realistic tasks on which current agents struggle. Researchers create similar environments and tasks at scale and use them for post-training. As agents improve, new evaluations look for capabilities the earlier ones missed. Training tasks can resemble an evaluation in the skills they require while the evaluation instances stay held out. See [Lecture 13 on keeping test feedback separate from optimization](13-evaluation-fundamentals-and-benchmark-design.md#honest-keep-testing-distinct-from-optimization).

The [timeline on PDF page 76](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=76) places HumanEval, SWE-bench variants, and Terminal-Bench versions alongside model generations. Read it as a history of which evaluations were in use. The rows represent different tasks and protocols, so they do not form one continuous performance scale.

### Compare benchmarks by the work they ask agents to do

**[Broader repository repair, PDF page 77](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=77).** SWE-bench Verified uses a human-validated subset, while other follow-ups broaden the languages, repositories, or kinds of issues covered. The slide also points to work on collecting fresh tasks.

**[Terminal work, PDF page 78](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=78).** Terminal-Bench covers a collection of curated command-line tasks beyond editing a repository. The agent works in a prepared environment, and task-specific tests check its result. See [Lecture 10 on Terminal-Bench and Harbor](10-evaluating-agents-terminal-bench-and-harbor.md).

[![Terminal-Bench gives an agent instructions and a container, then runs task-specific tests on the resulting work](../resources/lecture-13/terminal-bench-overview.png)](../resources/lecture-13/terminal-bench-overview.png)

*Mike A. Merrill et al., [Terminal-Bench, Figure 2, PDF page 3](https://arxiv.org/pdf/2601.11868v1#page=3), shown on Lecture 18 PDF page 78. Reused under [CC BY 4.0][cc-by-4]. Cropped and rasterized from the original paper.*

**[ML engineering and research, PDF page 79](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=79).** MLE-bench grades submissions to offline Kaggle tasks, PaperBench evaluates attempts to reproduce research, and PostTrainBench gives an agent a base model and measures what it achieves through post-training under a compute budget.

**[Building a program, PDF page 80](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=80).** Commit0 supplies a starter repository and checks whether the completed library passes its tests. NL2Repo evaluates repository generation. ProgramBench supplies an executable and documentation, then checks the behavior of the agent's reimplementation.

[![ProgramBench gives an agent a program and its documentation, then compares the original program's behavior with the agent's implementation](../resources/lecture-18/programbench-overview.png)](../resources/lecture-18/programbench-overview.png)

*John Yang et al., [ProgramBench, Figure 1, PDF page 1](https://arxiv.org/pdf/2605.03546v1#page=1), shown on Lecture 18 PDF page 80. Reused under [CC BY 4.0][cc-by-4]. Cropped and rasterized from the original paper.*

**[Security evaluation, PDF page 81](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=81).** CyBench and CyberGym measure capabilities on cybersecurity tasks in benchmark environments. Their scores answer a different question from general repository-repair scores.

**[Bug discovery and repair, PDF page 82](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=82).** SWE-sweep and SWEeper-Bench leave the specific bug for the agent to discover. The diagrams compare looking for a problem proactively with beginning from an issue someone has already reported.

[![SWE-sweep gives the agent a repository to explore and asks it to submit a patch for any bugs it discovers](../resources/lecture-18/swe-sweep-overview.png)](../resources/lecture-18/swe-sweep-overview.png)

*Kilian Lieret et al., [SWE-sweep, Figure 1, PDF page 2](https://arxiv.org/pdf/2611.35250v1#page=2), shown on Lecture 18 PDF page 82. Reused under [CC BY 4.0][cc-by-4]. Cropped and rasterized from the original paper.*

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
[cc-by-4]: https://creativecommons.org/licenses/by/4.0/
