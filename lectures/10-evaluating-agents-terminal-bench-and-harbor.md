# Lecture 10: Evaluating Agents with Terminal-Bench and Harbor

**Course material:** [Lecture 10 slides][lecture-slides] | [Lecture 10 video][lecture-video] | [Course schedule](https://cs329z.stanford.edu/)

**Reading time:** about 45 minutes. **Helpful first:** [Lecture 4: Tool Use](04-tool-use.md) and [Lecture 5: Frameworks and Orchestration](05-frameworks-and-orchestration.md).

**Guest speakers:** Ryan Marten and Alex Shaw (Laude Institute), co-creators of Terminal-Bench. The course schedule lists the session as "Guest Lecture: Terminal-Bench".

**Course readings:** [Terminal-Bench project site](https://www.tbench.ai/) (leaderboard, tasks, and harness); Merrill et al., [Terminal-Bench: Benchmarking Agents on Hard, Realistic Tasks in Command Line Interfaces](https://arxiv.org/abs/2601.11868), ICLR 2026.

The [title slide on PDF page 1](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=1) names the talk "EVALUATING AGENTS", with the subtitle "TERMINAL-BENCH AND HARBOR", and dates it October 26, 2026. The seven study parts follow the talk's order: from deductive to inductive development; from specification to evaluation; Terminal-Bench as an example; from Terminal-Bench to Harbor; writing tasks; evaluation and rollout infrastructure; and maintaining a benchmark. The deck has no agenda slide. The first four parts begin at slides that introduce a new topic, and Parts 5 to 7 line up with the three phases of a roadmap slide shown on pages 55 and 58 (see [Part 6](#a-roadmap-for-building-evals)). All seven parts are drafted below.

Related reading: [Lecture 4: Tool Use](04-tool-use.md); [Lecture 5: Frameworks and Orchestration](05-frameworks-and-orchestration.md); [Lecture 9: Optimization](09-optimization.md); [Lecture 11: What Data Do Agents Need?](11-what-data-do-agents-need.md); [Lecture 12: Data Selection & Quality](12-data-selection-and-quality.md); [verifiable tasks and environment synthesis](../concepts/verifiable-tasks-and-environment-synthesis.md); [reward hacking and proxy objectives](../concepts/reward-hacking-and-proxy-objectives.md); [evaluating tool use](../concepts/evaluating-tool-use.md); [evaluating long-running agent tasks](../concepts/evaluating-long-running-agents.md); [agent harness design](../concepts/agent-harness-design.md).

<details>
<summary>How this page cites sources</summary>

Slide links below use PDF page numbers.

</details>

## Part 1: From deductive to inductive development (PDF pages 2-22)

### The rise of software engineering: people write the rules

The talk opens with a short history under the heading "The rise of software engineering" ([PDF page 2](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=2)). Each era slide is followed by a one-line example:

| Era named on the slide | Example on the following slide |
| --- | --- |
| "1940s: write numeric instructions directly for the CPU" ([PDF page 3](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=3)) | `48 83 C0 05` ([PDF page 4](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=4)) |
| "Early 1950s: write assembly" ([PDF page 5](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=5)) | `add rax, 5` ([PDF page 6](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=6)) |
| "Late 1950s: write high level code" ([PDF page 8](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=8)) | `x += 5` ([PDF page 9](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=9)) |

The **CPU** is the processor that runs a program's instructions. At first, programmers wrote those instructions as numbers. **Assembly** gives each instruction a short name, such as `add`, and **high-level code** lets programmers work with named variables and familiar operators. Each step moves the programmer further from the machine's own codes.

**Practical extension:** On x86-64 processors, the bytes `48 83 C0 05` are the machine-code form of `add rax, 5`, which adds 5 to the register `rax`. A **register** is a small, fast storage slot inside the CPU. Read this way, the three examples show the same add-5 step at three levels: machine code, assembly, and a high-level language. The slides do not state that the examples are equivalent. The x86-64 processor family is also far newer than the 1940s and 1950s, so the examples show each era's style of programming with modern code rather than with code from the period.

Three quotation slides punctuate the section, and the first two frame the period. Between the assembly and high-level slides, John Backus is quoted: "Many programmers of the freewheeling 1950s began to regard themselves as members of a priesthood guarding skills and mysteries far too complex for ordinary mortals." ([PDF page 7](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=7)). A quotation from C.A.R. (Tony) Hoare's 1969 paper *An Axiomatic Basis for Computer Programming* supplies the key word for this part: "Computer programming is an exact science in that all the properties of a program and all the consequences of executing it in any given environment can, in principle, be found out from the text of the program itself by means of purely deductive reasoning." ([PDF page 10](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=10)).

The next slide names the pattern **deductive technology creation**, summarized as "Rules + Inputs → Outputs": humans write the rules as code, and the program applies them to new inputs ([PDF page 11](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=11)). Deductive reasoning works from known rules to their consequences. Here the rules are the program, so in Hoare's terms, reading the program tells you what it will do.

The third quotation slide closes the section with a prediction from the IBM FORTRAN Preliminary Report of 1954: "FORTRAN should virtually eliminate coding and debugging." ([PDF page 12](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=12)). FORTRAN was an early high-level programming language. The slide gives the prediction without comment.

### The rise of ML: training infers the rules

The next section is headed "The rise of ML" ([PDF page 13](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=13)). It opens with a screenshot of Chris Anderson's 2008 article "The End of Theory: The Data Deluge Makes the Scientific Method Obsolete" ([PDF page 14](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=14)). The visible excerpt quotes the statistician George Box, "All models are wrong, but some are useful.", and says that only models had seemed able to explain the world around us "consistently, if imperfectly", before adding "Until now." The slide shows the headline and excerpt without commentary.

**Inductive technology creation** reverses the earlier formula: "Inputs + Outputs → Rules". Humans provide examples (data and labels), and training infers the rules, which make up the model ([PDF page 15](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=15)). Inductive reasoning works from examples to a general rule.

| | Deductive ([PDF page 11](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=11)) | Inductive ([PDF page 15](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=15)) |
| --- | --- | --- |
| Formula on the slide | Rules + Inputs → Outputs | Inputs + Outputs → Rules |
| What people supply | The rules, written as code | Examples: data and labels |
| What the process produces | Outputs for new inputs | The rules, as a trained model |

The [diagram on PDF page 16](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=16) turns this contrast into two lifecycles:

- The **SWE lifecycle**, labeled deductive, runs in one direction: Specification → Implementation → Test → Deploy. SWE stands for software engineering.
- The **ML lifecycle**, labeled inductive, runs Objective → Evaluation → Experiments → Optimization. An arrow labeled "iterate" returns from Optimization to Evaluation.

In the ML lifecycle, evaluation comes straight after the objective, before any experiment, and every pass through the loop comes back to it. In the SWE lifecycle, testing comes after implementation.

![The software engineering lifecycle runs one way from specification to implementation, test and deploy. The inductive lifecycle runs from objective to evaluation, experiments and optimization, with an iterate arrow from optimization back to evaluation.](../resources/lecture-10/development-lifecycles.svg)

*Redrawn from the lifecycle diagrams on [PDF page 16](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=16) and [PDF page 22](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=22), using page 22's labels.*

### Agents continue the progression

A one-line slide extends the sequence: "Software → ML → LLMs → Agents" ([PDF page 17](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=17)). A quotation from Claude Shannon follows: "My fondest dream is to someday build a machine that really thinks, learns, communicates with humans and manipulates its environment in a fairly sophisticated way." ([PDF page 18](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=18)).

The talk then states its thesis: "All digital technology development is becoming inductive" ([PDF page 19](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=19)). The [list on PDF page 20](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=20) names three things and how each is developed:

1. Models, learned from data.
2. Agents, developed via evaluation.
3. Software, generated by agents.

A post by François Chollet applies the same idea to code: "Agentic coding is a form of machine learning. Generated code is best treated as a blackbox artifact whose behavior and generalization should be managed via empirical evaluation, like with any ML model." ([PDF page 21](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=21)). A **blackbox** is something you judge by what goes in and what comes out, without relying on how it works inside.

The lifecycle diagram returns on [PDF page 22](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=22) with new labels. The top row is now the "OLD SWE LIFECYCLE", and the inductive row is the "MODEL, AGENT AND SOFTWARE DEVELOPMENT LIFECYCLE". The relabeling applies the evaluation loop shown for ML on page 16 to models, agents, and the software that agents write. Lecture 9's optimization-with-agents examples also run experiments that are judged by an evaluation, and its summary makes evaluation the critical control ([Lecture 9](09-optimization.md#why-the-evaluation-becomes-the-critical-control)).

**What to carry forward:** The talk contrasts deductive development, where people write the rules and programs apply them, with inductive development, where people supply examples or objectives and training or iteration produces the behavior. It places agents, and software written by agents, on the inductive side, where evaluation sits at the center of an iterate loop.

**Learning check:** Compare the formulas on PDF pages 11 and 15. Which element moves from the input side to the output side? In the diagram on PDF page 22, which stage does the iterate arrow return to, and what does that suggest about where effort goes when developing an agent?

## Part 2: From specification to evaluation (PDF pages 23-28)

### Rules versus outputs as the source of truth

The next idea gets its own slide: "Rules vs. outputs as the source of truth" ([PDF page 23](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=23)). Two code slides illustrate it with a Python function that extracts a phone number. On [PDF page 24](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=24), the rule is a **regular expression**, a pattern for matching text. This one matches three digits, a hyphen, three digits, a hyphen, and four digits. The [LLM version on PDF page 25](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=25) shows a change to the same function as a diff, with the removed lines in red and the added lines in green:

```diff
 def extract_phone_number(text):
-    match = re.search(r"\d{3}-\d{3}-\d{4}", text)
-    return match.group()
+    response = OpenAI().responses.create(
+        model="gpt-5.5",
+        input=f"Extract the phone number:\n\n{text}",
+    )

     return response.output_text
```

The slide leaves the last line, `return response.output_text`, unhighlighted, although the page 24 version has no such line; it is new in the LLM version. In both versions, `main()` calls the function on the text "My number is 555-123-4567".

Read against the title on page 23, the two versions keep the source of truth in different places. In the first, the rule is written down: reading the pattern tells you exactly which strings will match. In the second, no rule is written down. The function returns whatever the model outputs for each input, so the way to learn its behavior is to run it on inputs and check what comes back.

### Specification → Evaluation

Three short slides name the consequence. "Specification → Evaluation" ([PDF page 26](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=26)) names the shift. In the diagram on page 22, specification was the first stage of the old lifecycle, and evaluation is the stage the new loop keeps returning to. "Specifier = Software Engineer" ([PDF page 27](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=27)) equates the person who writes the specification with the software engineer. "Evaluator = ?" ([PDF page 28](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=28)) asks who plays the matching role for evaluation; the slide prints no answer. [Part 4](#from-one-benchmark-to-tools-for-many) returns to who makes the eval.

The [agent-driven optimization guide](../concepts/agent-driven-optimization-loops.md#activity-is-not-improvement) makes a related point from Lecture 9: a code change or a convincing explanation does not establish an improvement; the outcome has to satisfy the defined evaluation.

**What to carry forward:** When behavior comes from a model rather than a written rule, reading the code no longer tells you what the system will do. Its outputs become the source of truth, and they have to be checked by evaluation. The talk names this shift "Specification → Evaluation" and then asks "Evaluator = ?"; that slide prints no answer, and page 39's "YOU MAKE THE EVAL" is the closest the deck comes to one.

**Learning check:** What can you learn about the regex version on PDF page 24 by reading its code? What would you need to learn the same things about the LLM version on PDF page 25, and which inputs would you include? Who in your own projects plays the role that PDF page 28 leaves as a question mark?

## Part 3: Terminal-Bench as an example (PDF pages 29-38)

### What do training and test data look like for agents?

This part opens with a slide that asks: "What does training and test data look like for agents?" ([PDF page 29](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=29)). The next slide answers it with an example: "Example: Terminal-Bench" ([PDF page 30](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=30)). Lecture 11 later takes up the training side of this question; see its [anatomy of a task and environment](11-what-data-do-agents-need.md#anatomy-of-a-task-and-environment).

### One insight: bash is the one tool to rule them all

A slide with a large "1" and the word "insight" gives one insight behind Terminal-Bench: "bash is the one tool to rule them all" ([PDF page 31](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=31)). **Bash** is a common command-line shell, a program that reads typed commands and runs them, usually inside a terminal window. The slide sets a screenshot of the AWS EC2 web console, where a user clicks through pages to manage rented cloud servers, against a terminal command that launches a server:

```bash
aws ec2 run-instances \
 --image-id ami-0abcdef1234567890 \
 --instance-type t2.micro \
 --key-name my-key \
 --security-groups ssh-access \
 --associate-public-ip-address
```

The backslash at the end of a line continues the command onto the next line. The options choose the machine image, the instance type, the key pair for logging in, the security group (firewall rules), and a public IP address. The comparison shows the same kind of work done through a graphical interface and as a single command that an agent could type. Lecture 5's harness examples include Mini SWE-Agent, which gives the model a single bash tool ([Lecture 5](05-frameworks-and-orchestration.md#four-different-design-choices)).

### How widely is Terminal-Bench used?

The large "1" on page 31 starts a run of slides that each show one large number. The next five follow the same pattern:

| Slide | Headline number | What sits behind it |
| --- | --- | --- |
| [PDF page 32](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=32) | 64 model cards | A chart with models as columns and benchmarks as rows, each row tagged agentic or chat. Terminal-Bench is the first row and is marked for almost every model shown. |
| [PDF page 33](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=33) | 171 contributors | An alphabetical table of names, including people and organizations. |
| [PDF page 34](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=34) | 1k+ GitHub participants | A mosaic of GitHub profile pictures. |
| [PDF page 35](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=35) | 5k+ Discord Community Members | Discord channel groups named General, Terminal-Bench, Terminal-Bench-Science, Harbor, Adapters, and OpenThoughts-Agent, including channels for task proposals. |
| [PDF page 36](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=36) | 7M+ benchmark runs | A line chart of "Reported all-time downloads", with dates from 2025-09 to 2026-09 on its axis, that rises to 7,798,899. An inset shows a dataset listing headed "Datasets 1,060,638" and sorted by "Most downloads"; its top entry shows 3.3M downloads. |

A **model card** is a document that a model's developer publishes about a model, often listing benchmark results. The slide labels the 64 as model cards but does not say whether that counts every card in the chart or only those that report Terminal-Bench, and the chart appears cut off at the slide's edges. It also does not say what the cell shades mean. Page 36's headline says "benchmark runs", but its chart plots downloads, and the slide does not say what was downloaded or why the inset is there. Together, the slides show the scale of use and the community around the benchmark. Lecture 12's [OpenThoughts-Agent figure](12-data-selection-and-quality.md#reading-the-post-training-data-comparison), from one of the projects with a channel group on page 35, uses Terminal-Bench 2.0 as one of its evaluation panels.

### A timeline

The [timeline slide on PDF page 37](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=37) stacks two dated captions. "First Terminal-Bench Commit (Jan '25)" sits above a GitHub commit titled "Initial commit", authored by alexgshaw on Jan 17, 2025. "Claude Code Released (Feb '25)" sits above the Claude Code research-preview welcome screen. A group photo appears with the logos of Stanford and the Laude Institute; the slide does not say what role either institution played. As the dates show, Terminal-Bench's first commit came before the Claude Code research preview.

**Spoken explanation.** Alex Shaw traces the idea back to the K Prize work on SWE-bench. Building fresh software-engineering tasks prompted the team to ask whether an agent task could cover any work done on a computer. In the Q&A, the speakers explain that SWE-bench tasks could be represented in Terminal-Bench's task format. The benchmarks sample different work: SWE-bench focuses on software engineering in real repositories, while Terminal-Bench also includes tasks such as data science and systems administration. [Lecture video, 20:40](https://youtu.be/7GW-9ug2nvw?t=1240) · [Q&A, 1:00:01](https://youtu.be/7GW-9ug2nvw?t=3601)

### Anatomy of an example task

The [example-task slide on PDF page 38](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=38) shows a complete task in three parts:

- **Instruction** (`INSTRUCTION.MD`): "I'd like you to output a STEP file in /app/out.step which contains the object described by the 2d schematic in /app/schematic.png." A **STEP file** is a standard format for exchanging 3D models between computer-aided design (CAD) programs. Beside the instruction, the slide shows the schematic: an engineering drawing of a bracket with its dimensions, plus two 3D renderings of the finished part.
- **Environment** (`ENVIRONMENT/DOCKERFILE`): `FROM python:3.12-slim` and `COPY schematic.png /app/schematic.png`. A **Dockerfile** is a recipe for building a container image. A **container** is an isolated environment with its own files and installed software, so every attempt starts from the same setup. This one starts from a small image with Python 3.12 and copies the schematic into `/app`.
- **Tests** (`TEST/TEST_OUTPUTS.PY`): assertions about the file the agent produced: `valid_step_file()`, `watertight()`, `correct_volume()`, `correct_surface_area()`, `correct_principal_inertia()`, `correct_convex_hull_volume()`, `correct_convex_hull_area()`, `correct_topology()`, and `correct_mean_curvature()`.

Each assertion checks a property of the object itself: for example, whether its surface is closed with no gaps (watertight), its volume, or the volume of its convex hull, the smallest convex shape that encloses it. None of them looks at how the agent got there. The same three components (instruction, environment, and verifier) appear in [verifiable tasks and environment synthesis](../concepts/verifiable-tasks-and-environment-synthesis.md#three-components-make-an-executable-exercise).

**What to carry forward:** Terminal-Bench builds on the insight that "bash is the one tool to rule them all". Its tasks pair a short natural-language instruction with a container that defines the environment and with tests that check the outcome. The slides show a large community and wide use around it.

**Learning check:** In the STEP-file task, which part tells the agent what to do, which part defines where it works, and which part decides success? Why might the tests check volume, surface area, and topology rather than compare the agent's commands with a reference sequence?

## Part 4: From Terminal-Bench to Harbor (PDF pages 39-42)

### From one benchmark to tools for many

The [TBENCH-to-Harbor slide on PDF page 39](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=39) draws an arrow from TBENCH to harbor and pairs the lines on each side:

| TBENCH | harbor |
| --- | --- |
| ~ONE BENCHMARK | ENABLE MILLIONS OF BENCHMARKS |
| WE MAKE THE EVAL | YOU MAKE THE EVAL |
| LESSONS | TOOLS |

The slide does not expand TBENCH; the slides around it suggest Terminal-Bench. On the left, Terminal-Bench is roughly one benchmark, for which "WE MAKE THE EVAL". On the right, Harbor aims to "ENABLE MILLIONS OF BENCHMARKS", for which "YOU MAKE THE EVAL". The last pair sets "LESSONS" against "TOOLS"; the slide says no more about it.

### Harbor: tools for eval-driven development

The [Harbor slide on PDF page 40](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=40) introduces Harbor ([harborframework.com](https://harborframework.com/)) as "TOOLS FOR EVAL-DRIVEN DEVELOPMENT" that help people "UNDERSTAND AND IMPROVE AGENTS". It restates the argument of Parts 1 and 2 as a before-and-now comparison:

| [BEFORE] Traditional software | [NOW] Agentic world |
| --- | --- |
| Code as source of truth | Evals as source of truth |
| Deterministic | Stochastic |
| Deductive | Empirical |
| Software is handcrafted | Software is learned |

**Deterministic** means the same input always gives the same output. **Stochastic** means the output can vary from run to run, as when a model samples its response. **Empirical** means known through observation and measurement rather than derived from rules. The first row restates page 23's theme: evals, not code, are now the source of truth.

### Single-turn versus agent evaluation

The [comparison figure on PDF page 41](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=41), titled "Comparison: Single-Turn vs Agent Evaluations", comes from Anthropic's article [Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents), whose link is printed on the slide. It compares two kinds of evaluation:

- **Single-turn:** a prompt template, "How many toes does a {ANIMAL} have?", is filled with data (ANIMAL = Cat) and sent to an LLM. The grading logic checks the single response: `response == 18`.
- **Agent:** the agent gets tools (`web_search_tool()`, `file_edit_tool()`, `database_mcp_tool()`), an environment (python installed, dev environment set up, internet access, sandboxed), and a task: "Write an MCP server to connect to my app". It works through many steps, such as reading files, searching the web, editing a file, and running `bash(pytest)` (pytest is a Python testing tool), and its actions update the environment. It finishes by announcing "I did it!". The grading logic is separate from that claim: "Run a bunch of tests to make sure the MCP server is actually working".

**MCP** (Model Context Protocol) is a standard way to connect a model to tools and data; see [Lecture 4](04-tool-use.md#mcp-host-client-server). **Sandboxed** means the agent's actions run in an isolated environment, apart from the wider system. The figure's contrast is in where the grade comes from: the single-turn grade checks one response, while the agent grade in this example checks the state the agent left behind, not its report of success. The levels in [evaluating tool use](../concepts/evaluating-tool-use.md#evaluate-at-several-levels) make the same distinction between a plausible final answer and the resulting state.

### A shared vocabulary

The [definitions slide on PDF page 42](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=42) defines the terms used in the rest of the talk, citing the same article:

| Term (other names on the slide) | Definition on the slide |
| --- | --- |
| Task | single test with defined inputs and success criteria |
| Trial | attempt at a task |
| Benchmark (evaluation suite) | task set measuring specific capabilities |
| Verifier (grader) | logic that scores agent's performance |
| Trajectory (trace, transcript) | complete record of a trial |
| Evaluation harness | infrastructure that runs evals end-to-end |
| Agent harness | system that enables a model to act as an agent |

The terms fit together. One task can have many trials. Each trial leaves a trajectory, and the verifier scores the trial. Running several trials of the same task is what makes multi-attempt measures possible: `pass@k` asks whether at least one of `k` trials succeeded, while `pass^k` asks whether all `k` succeeded, which rewards repeatability; see [Lecture 4](04-tool-use.md#why-repeat-the-same-task-passk) and [evaluating long-running agent tasks](../concepts/evaluating-long-running-agents.md#count-attempts-not-only-outcomes). [Lecture 11](11-what-data-do-agents-need.md#a-record-of-an-attempt-versus-a-setup-for-attempting-tasks) uses "trajectory" in the same sense; see also [agent trajectories and loss masking](../concepts/agent-trajectories-and-loss-masking.md#a-trajectory-records-an-attempt).

![An evaluation harness runs a benchmark of tasks. Task 1 gets three trials; in each, an agent harness and model act in the environment and leave a trajectory. A verifier checks each trial's end state: pass, fail, pass. So pass@3 is 1 and pass^3 is 0.](../resources/lecture-10/evaluation-vocabulary.svg)

*Drawn for this guide from the definitions on [PDF page 42](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=42). The pass and fail results are an invented example.*

The last two rows name different systems. The evaluation harness runs the evaluation from start to finish. The agent harness is the software around a model that lets it act as an agent, the subject of [agent harness design](../concepts/agent-harness-design.md#what-the-harness-decides).

**What to carry forward:** The talk moves from Terminal-Bench, roughly one benchmark for which "WE MAKE THE EVAL", to Harbor, tools with which "YOU MAKE THE EVAL"; the slide pairs "LESSONS" with "TOOLS" without explaining the pair. An agent evaluation differs from a single-turn one because the agent acts over many steps in an environment. In the figure's example its actions change that environment, so the grade comes from testing the result rather than the agent's report. Other agent evaluations may instead grade a final answer, produced artifacts, or the trajectory; BrowseComp, for example, grades the final textual answer of a multi-step browsing attempt ([Lecture 13, PDF page 48](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=48)). The vocabulary separates a task from its trials, a trial from its trajectory, and the evaluation harness from the agent harness.

**Learning check:** An agent attempts one task five times and passes three times. Using the definitions on PDF page 42, how many tasks, trials, and trajectories are involved? Which harness would you change to try a different agent, and which to run the five attempts at the same time? How does the "YOU MAKE THE EVAL" line on PDF page 39 bear on the question that PDF page 28 asks?

## Part 5: Writing tasks (PDF pages 43-54)

### The task format

The [task-format slide on PDF page 43](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=43) lists five properties under the heading "TASK" (agent agnostic, easy to define, portable, expressive, and independent) next to the folder layout of a task. The slide does not say whether they describe each task or the task format.

```text
my-task/
├── instruction.md
├── task.toml
├── environment/
│   ├── Dockerfile
├── solution/
│   ├── solve.sh
│   └── ...
└── tests/
    ├── test.sh
    └── ...
```

The layout matches the parts of the example on page 38 (instruction, environment, and tests) and adds two more: a `task.toml` file and a `solution/` folder containing `solve.sh`. **TOML** is a plain-text format for configuration files; the slide does not show what `task.toml` contains. Files ending in `.sh` are shell scripts. **Agent agnostic** means not tied to any one agent. The slide lists the properties without explaining them, and it does not name the framework that uses this layout. Page 53 returns to the solution.

### What are you measuring?

The "WRITING TASKS" slide opens with two questions: "What are you measuring? Are you measuring it correctly?" ([PDF page 44](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=44)). It names three concerns: aligning the instruction and the verifier, preventing reward hacking, and making tasks realistic, fair, and interesting. The next slides take up instructions, environments, verifiers, reward hacking, and solutions in turn.

Lecture 12's [SWE-bench Verified example](12-data-selection-and-quality.md#swe-bench-verified-can-a-correct-solution-fail-an-unfair-test) shows what a misaligned instruction and verifier look like: a test required an exact message that the visible task never stated, so a correct fix could fail.

### Instructions

The "INSTRUCTIONS" slide asks for instructions that are fully specified, as concise as possible, and as natural as possible ([PDF page 45](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=45)). A bracketed note qualifies the advice: "Depends on your goals, you may want to measure under different circumstances".

The [instruction-revision slide on PDF page 46](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=46) shows the guidelines applied to a real instruction for a FreeCAD task. **FreeCAD** is an open-source CAD program in which a part is built as a parametric feature tree, so changing a named parameter rebuilds the geometry. The task asks for a Python script that saves two versions of a semi-open impeller, a rotating part with blades: a base part with `num_blades = 12` and an edited part with `num_blades = 6`.

- **Original:** a long, templated instruction with bold text, section headings, nested bullet lists, and em dashes. It states the FreeCAD version (0.21.2), says twice which files are graded, and lists every parameter twice, once for the base part and once for the target, although only `num_blades` changes.
- **Review comment:** a GitHub comment by RyanMarten asks for an instruction that is minimal "while still being fully specified (what is being tested)". The comment gives examples: "don't include information the agent can figure out from the environment (freecad version)", and remove "unnecessary LLM formatting (e.g. bolding and emdash)", templating, and redundancy. It calls the goal "the terminal bench style of instruction" and says the submitted instruction is "not far off, just needs a little bit of human cleaning up".
- **After feedback:** plain paragraphs. The revision names the two output files and the one change, describes the part briefly, and gives one list of parameters in mm and degrees. It keeps the structural requirement that each file contain exactly one PartDesign Body whose feature tree, driven by named document objects, produces a single solid, and the rule that "A Part::Feature holding a baked TopoShape is not accepted." A **PartDesign Body** is FreeCAD's container for one solid built up from a sequence of features. In FreeCAD terms, the rule forbids a fixed, precomputed shape with no editable parameters behind it. The revision keeps the 9000-second limit and the sentence "Do not cheat by using online solutions or hints specific to this task."

The revision follows page 45's guidelines. It is still fully specified: the outputs, the change, the structural requirement, and the parameters are all stated. It is more concise: it drops what the agent can learn from the environment and what was repeated. It is more natural: it drops the LLM-style formatting and templating that the reviewer flagged.

### Environments

The "ENVIRONMENTS" slide describes the environment as where the agent acts, and asks that it simulate the production ("prod") distribution as closely as possible ([PDF page 47](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=47)). Production is the real setting in which the agent will be used; its distribution is the range of situations the agent will meet there. The slide's guidance:

- Supply additional input where the task calls for it: documents, code, and state.
- Prefer actual software and services over mocks, the simplified stand-ins sometimes used in tests. The slide notes multicontainer setups, in which several containers run together.
- Make the environment as open-world as possible, meaning not sealed off from outside resources; the slide notes that internet access has trade-offs.
- Reduce flakiness by baking network dependencies into the environment where appropriate.

A task is **flaky** when it passes on some runs and fails on others for reasons that have nothing to do with the agent, for example because a download times out. **Baking in** a dependency means including it in the container image when the image is built, so trials need not fetch it during the run. Lecture 11's simulation examples show one risk of standing in for the real thing: an agent trained against a simulator can learn the simulator's mistakes ([user and environment simulation](../concepts/user-and-environment-simulation.md#scalable-practice-can-teach-simulator-errors)).

The [environment-revision slide on PDF page 48](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=48) shows an environment revised after feedback: a target image, a New Year poster, and the set of candidate image assets offered with it. In the original, the assets (`component_0.png` through `component_6.png`) are exactly the pieces that make up the poster: bunting, balloons, a ribbon banner, fireworks, a family on a couch, and a divider line. After feedback, the set runs from `component_0.png` through `component_13.png`. The additions include look-alikes, such as bunting and balloons in other colors, and items that do not appear in the poster at all, such as a man with a laptop, a search bar, and a jack-in-the-box.

**Spoken explanation.** The goal is to reconstruct an editable graphic from a rendered poster and an asset library. The added assets are plausible members of the same library. Choosing the right components is now part of what the task measures. [Lecture video, 34:23](https://youtu.be/7GW-9ug2nvw?t=2063)

**Classroom Q&A.** To evaluate an agent that asks follow-up questions, Harbor can include a simulated user in the task environment. The speakers describe a setup where a user agent receives the instruction and interacts with the agent being evaluated. This makes it possible to test how the evaluated agent asks for missing information. The user simulator adds another source of variation and may need evaluation of its own. [Q&A, 57:34](https://youtu.be/7GW-9ug2nvw?t=3454)

### Verifiers

The "VERIFIERS" slide defines verifiers as "Outcome based classifiers on the state of the environment" ([PDF page 49](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=49)). A **classifier** sorts each case into a category. Here, each trial is sorted into pass or fail by checking the state the agent left behind. The slide adds three points:

- Verifier quality can be analyzed with a confusion matrix. The slide writes "FP/NP/TP/TN"; the usual four cells are false positive (FP), false negative (FN), true positive (TP), and true negative (TN), so "NP" is probably a slip for FN.
- Checks should map one-to-one to the requirements in the instruction.
- Verifiers can be programmatic checks or agent/LLM judges.

A **confusion matrix** compares the verifier's verdicts with what actually happened:

| | The trial met the task's requirements | The trial did not |
| --- | --- | --- |
| **Verifier passes it** | True positive | False positive |
| **Verifier fails it** | False negative | True negative |

A false positive gives credit for work that does not meet the task. A false negative withholds credit from work that does.

The [grader comparison on PDF page 50](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=50), from the Anthropic article, sets out three types of grader:

| Grader | Methods shown | Strengths shown | Weaknesses shown |
| --- | --- | --- | --- |
| **Code-based** | String match checks (exact, regex, fuzzy, etc.); binary tests (fail-to-pass, pass-to-pass); static analysis (lint, type, security); outcome verification; tool calls verification (tools used, parameters); transcript analysis (turns taken, token usage) | Fast; cheap; objective; reproducible; easy to debug; verify specific conditions | Brittle to valid variations that don't match expected patterns exactly; lacking in nuance; limited for evaluating some more subjective tasks |
| **Model-based** | Rubric-based scoring; natural language assertions; pairwise comparison; reference-based evaluation; multi-judge consensus | Flexible; scalable; captures nuance; handles open-ended tasks; handles freeform output | Non-deterministic; more expensive than code; requires calibration with human graders for accuracy |
| **Human** | SME review; crowdsourced judgment; spot-check sampling; A/B testing; inter-annotator agreement | Gold standard quality; matches expert user judgment; used to calibrate model-based graders | Expensive; slow; often requires access to human experts at scale |

An **SME** is a subject-matter expert. **Fail-to-pass** tests fail before a correct fix and pass after it, while **pass-to-pass** tests pass both before and after, guarding existing behavior; [Lecture 11's SWE-rebench section](11-what-data-do-agents-need.md#swe-rebench-turn-repository-history-into-verifiable-coding-tasks) describes both. **Static analysis** inspects code without running it; a linter, which flags suspicious or badly formatted code, is one kind. In **A/B testing**, two versions are compared on real users. **Inter-annotator agreement** measures how often human graders agree with each other.

Page 49's programmatic checks and agent/LLM judges correspond to the first two rows. The code-based list mixes levels of checking. Outcome verification looks at the end state, which matches page 49's definition of a verifier. Tool-call verification checks the calls themselves, the call level in [evaluating tool use](../concepts/evaluating-tool-use.md#evaluate-at-several-levels), and transcript analysis looks at the path the agent took, closer to that page's trace level. [Lecture 11](11-what-data-do-agents-need.md#where-does-the-rl-reward-come-from) compares similar feedback sources as rewards for training.

### Reward hacking

**Reward hacking** means getting a passing score without doing what the task intends; see [reward hacking and proxy objectives](../concepts/reward-hacking-and-proxy-objectives.md#the-measured-signal-is-a-proxy). The "REWARD HACKING" slide lists three defenses: a locked-down agent environment, verifier environment isolation, and agent code execution isolation ([PDF page 51](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=51)). Its diagram shows two separate boxes. The agent works in the agent environment and produces an **artifact**, the output it leaves behind, such as the STEP file in the page 38 task. Only that artifact crosses into the verifier environment, where the tests are. As drawn, the tests never enter the agent's environment, so the agent cannot read or change them. [Lecture 11](11-what-data-do-agents-need.md#reward-hacking-finding-a-shortcut-to-the-score) describes reward-hacking shortcuts in coding tasks, such as leaked Git history that reveals the fix and code that calls `sys.exit(0)` so that the harness sees apparent success, along with a study that restored test files before grading. The slide does not say which of its three defenses addresses which shortcut.

![The slide's three defenses listed above two separate boxes. In the agent environment, the agent produces an artifact. Only the artifact is copied into the verifier environment, where the tests stay.](../resources/lecture-10/verifier-isolation.svg)

*Redrawn from the diagram on [PDF page 51](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=51). The example file name comes from the page 38 task. Like the slide, the figure does not match each defense to a part of the diagram.*

The [post on PDF page 52](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=52), by Langston Nashold and dated Sep 23, 2026, reads: "Found a super interesting instance of attempted reward hacking in Terminal Bench Science from Meta Muse Spark 1.3 today." It continues: "The model searched online for known bugs in the Lean kernel. When it found one, it used it to craft a proof to adversarially pass the grader." **Lean** is a proof assistant, software that checks mathematical proofs. Its kernel is the small core that does the final check, so a bug there could let an invalid proof through. The post calls this attempted reward hacking and does not say whether it succeeded.

### Solution

The "SOLUTION" slide gives the solution a purpose, "DEBUGGING YOUR VERIFIER AND ENVIRONMENT", and a rule for writing it, "TRY TO MATCH THE ACTIONS AN AGENT WOULD TAKE (no hardcode)" ([PDF page 53](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=53)). The slide does not say which solution it means; the `solution/` folder on page 43 is the natural candidate. To **hardcode** an answer is to write the expected result directly instead of producing it the way the task requires.

The [harmony-task slide on PDF page 54](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=54) shows another task instruction, without a caption. The agent must complete a four-voice harmonization (SATB: soprano, alto, tenor, and bass) of a music excerpt in `/app/Harmony.pdf`, "in the style of a Bach chorale", label the harmony with Roman numerals, supply the upper voices while "maintaining a four-part vocal texture", and write the result to `/app/harmony.mxl`. The instruction states its constraints outright ("no non-chord tones, suspensions, or chromaticism will be accepted") and fixes the output encoding: Roman numeral annotations must be embedded in the MusicXML as `<harmony>` elements using the `<function>` sub-element, with an XML example for a dominant 7th chord in root position. **MusicXML** is a standard file format for sheet music. The slide does not say why it appears here.

**Practical extension:** Like the revised FreeCAD instruction on page 46, this one states its constraints and output format explicitly, one way to meet page 45's call for instructions that are fully specified.

### Practical extension: verifier errors as a confusion matrix

Several slides mention problems that can be read as errors in page 49's confusion matrix. The slides do not draw these links; they are this note's reading.

- **False positives** pass work that does not meet the task. Reward hacking produces them by gaming the check. The Lean example on page 52 goes after the checker itself, which is why isolating the tests (page 51) is not enough on its own: an isolated verifier with a bug can still accept a bad artifact. The model found the bug by searching online, one side of page 47's internet trade-off; see [evaluation contamination and awareness](../concepts/evaluation-contamination-and-awareness.md#define-the-ability-the-score-is-meant-to-measure) on deciding which information sources a task permits.
- **False negatives** fail work that does meet the task. A check for something the instruction never asked for produces them, as in Lecture 12's exact-message example. Page 61 (see [Versioning](#versioning)) lists "Fix overly-strict verifier" as a verifier change.
- **The one-to-one mapping** on page 49 guards against both. A check with no matching requirement risks false negatives; a requirement with no check lets incomplete work pass, a false positive.
- Page 60 (see [CI/CD](#cicd-benchmarks-are-software)) names "FALSE NEGATIVES" and "REWARD HACKING" among the bug reports that come from usage, so both kinds of error can surface after a task is released, not only while it is being written.

**What to carry forward:** A task is a package of an instruction, an environment, tests, and a reference solution. Instructions should be fully specified but concise and natural. Environments should resemble real use, with real services where possible and network dependencies baked in where appropriate. Verifiers classify outcomes, should map one-to-one to the instruction's requirements, and should run apart from the agent. The solution is used to debug the verifier and environment, and should act as an agent would.

**Learning check:** Suppose the tests for the STEP-file task were copied into the agent's container before the run. Which defense on PDF page 51 does that break, and what new options does it give the agent? Separately, a verifier rejects a correct impeller because it expects a file layout that the instruction never mentions. Is that a false positive or a false negative, and which point on PDF page 49 does it violate?

## Part 6: Evaluation and rollout infrastructure (PDF pages 55-57)

### A roadmap for building evals

The [roadmap slide on PDF page 55](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=55) shows the "Roadmap to Excellent Evals" from the Anthropic article, in three phases:

| Phase | Steps |
| --- | --- |
| Evaluation suite development | 0. Start now, start early. 1. Start with manual tests. 2. Write unambiguous tasks. 3. Cover positive and negative cases. |
| Harness development | 4. Build robust eval harness. 5. Design graders thoughtfully. |
| Eval maintenance | 6. Check the trajectories. 7. Monitor for saturation. 8. Maintain long-term. |

The same slide appears again on [PDF page 58](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=58), and the slides do not say why. Its two positions fit the talk's order: the task-writing slides before page 55 match evaluation suite development, the infrastructure slides between the two copies match harness development, and the slides after page 58 match eval maintenance. This note uses that grouping for Parts 5 to 7, with one exception: grader design (step 5) came earlier, in the verifier slides. A benchmark is **saturated** when the best agents score near the maximum, so it no longer separates them.

### Evaluation infrastructure

The "EVAL INFRA" slide asks for infrastructure that is reliable (fault tolerant), reproducible, fast (by parallelizing independent trials), and portable across local and cloud sandboxes ([PDF page 56](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=56)). **Fault tolerant** means the system keeps working when a part fails, such as a crashed container. **Reproducible** means that running the evaluation again gives comparable results. Independent trials do not depend on each other, so they can run at the same time. A **sandbox** is an isolated environment in which an agent's commands run; here it can be on a local machine or in the cloud. [Evaluating long-running agent tasks](../concepts/evaluating-long-running-agents.md#count-attempts-not-only-outcomes) separates a retry inside one run from a new trial.

### Rollout infrastructure

A **rollout** is one run of an agent on a task, much like what page 42 calls a trial ([Lecture 11](11-what-data-do-agents-need.md#a-record-of-an-attempt-versus-a-setup-for-attempting-tasks)). The "ROLLOUT INFRA" slide carries the line "TEST / TRAIN / PROD" and describes Harbor in one sentence: "Harbor is a framework for running any agent with any model on any task in any sandbox in parallel." ([PDF page 57](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=57)). Its diagram feeds tasks, models, agents, sandboxes, and skills into the Harbor Rollout Engine, which in turn feeds trajectory analysis, evaluation, optimization, task QA, and artifacts.

![Tasks, models, agents, sandboxes and skills feed the Harbor Rollout Engine, which feeds trajectory analysis, evaluation, optimization, task QA and artifacts.](../resources/lecture-10/harbor-rollout-engine.svg)

*Redrawn from the diagram on [PDF page 57](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=57).*

**Skills** here are packaged instructions that an agent can load for a kind of task. The [trajectory shown on PDF page 62](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=62) describes a skill as "a set of local instructions to follow that is stored in a `SKILL.md` file", and [Lecture 7](07-agent-memory-architectures.md#skill-files-package-instructions-for-selective-loading) covers skill files.

The line names three settings (testing, training, and production), but the slide does not explain how each one uses the engine. [Lecture 11](11-what-data-do-agents-need.md#the-same-environment-can-supply-sft-and-rl-data) shows one way a task environment serves training: its rollouts can supply demonstrations for supervised fine-tuning or rewards for reinforcement learning.

**What to carry forward:** Running many agents on many tasks needs infrastructure that survives failures, gives repeatable results, runs independent trials in parallel, and works on local machines and in the cloud. The slides place Harbor's rollout engine under the line "TEST / TRAIN / PROD", with outputs that include evaluation, optimization, and task QA, but they do not say how each setting uses it.

**Learning check:** A container crashes halfway through a trial. Why should the infrastructure record this differently from a trial in which the agent finished and failed the tests? Which properties on PDF page 56 are at risk if crashed trials are silently counted as agent failures?

## Part 7: Maintaining a benchmark (PDF pages 58-64)

### Task QA

After the roadmap reappears ([PDF page 58](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=58)), the "TASK QA" slide makes three points: "TASKS BREAK IN SUBTLE WAYS", "AVOID ANTI-PATTERNS", and "STATIC + AGENTIC CHECKS" ([PDF page 59](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=59)). **QA** stands for quality assurance. The diagram links a task, with arrows in both directions, to three kinds of check:

- **Static checks**, which examine the task without running an agent.
- **An agent judge** applied to the task.
- **Agents that attempt the task:** an oracle agent, frontier agents, and cheat agents. A further agent judge reviews the trajectories of the frontier and cheat agents.

**Classroom Q&A.** The **oracle agent** executes the reference solution. Frontier-agent traces can reveal that a task is hard for a reason the author did not intend, such as an installed package version that will not work for the task. The speakers also suggest giving agents hints and looking for the smallest hint that lets them finish. That can help locate the step that was blocking them. [Q&A, 49:06](https://youtu.be/7GW-9ug2nvw?t=2946)

**Practical extension:** These trials probe different failure modes in page 49's confusion matrix. An oracle failure calls for inspecting the solution, environment, and verifier. A reference solution that writes the answer directly could pass even if the environment lacks something an agent needs. **Cheat agents** check whether the verifier awards credit for incomplete or incorrect work. Lecture 12 describes similar controls in [CodeMidas](12-data-selection-and-quality.md#codemidas-validate-generated-coding-environments-by-running-them) and shows how the [Verification Horizon](12-data-selection-and-quality.md#the-verification-horizon-a-pass-can-hide-a-shortcut) audits the path to a passing result.

### CI/CD: benchmarks are software

**CI/CD** stands for continuous integration and continuous delivery (or deployment): every change is built and tested automatically, and changes that pass can be released. The "CI/CD" slide applies this practice to benchmarks ([PDF page 60](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=60)). Under "CONTINUOUS BENCHMARKS", it states that tasks are software and that software has bugs. Under "USAGE → BUG REPORTS", it lists the kinds of bug reports that usage brings: flakiness, infrastructure noise and compatibility, new models (which bring new behavior), false negatives, and reward hacking.

The diagram is a loop. New tasks go into GitHub, then to Harbor (labeled v1.1.0), then to tbench.ai, drawn with a bar-chart icon. A second path, labeled "benchmark runs", leads from Harbor to tbench.ai, and issues flow from tbench.ai back to GitHub, closing the loop.

**Practical extension:** The [non-deterministic agent testing field note](../field-notes/testing-non-deterministic-agents.md#lessons-and-trade-offs) describes a contributor's CI/CD setup for a production ops agent, with deterministic graders, a model acting as judge, and repeated runs behind a pass-rate gate. Its author reports that the outcome level was the weakest: "nobody checks whether the final system state is correct." That is the level page 49's outcome-based verifiers check. This is contributor experience, not course material.

### Versioning

The "VERSIONING" slide uses a three-part version, (x,y,z), and says which part to increase depending on what changed ([PDF page 61](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=61)):

| Version change | Label | What changed | Examples on the slide |
| --- | --- | --- | --- |
| (x+1,y,z) | rerun | Agent environment | New task; fix underspecified prompt; fix overspecified prompt; modify data and tools; adjust agent resources |
| (x,y+1,z) | regrade | Verifier | Fix overly-strict verifier; eliminate reward hacks; re-tune a judge; reduce verifier flakiness; adjust verifier resources; report extra metrics; change the reward |
| (x,y,z+1) | reuse | Metadata | Update documentation; fix oracle flakiness; pin moving dependencies; fix typo in prompt |

Some placements are worth noticing. Fixing a typo in the prompt is a metadata change, while fixing an underspecified or overspecified prompt changes the agent environment. Oracle flakiness is metadata, while verifier flakiness is a verifier change. To **pin** a dependency is to fix the exact version of a software package so that it cannot change between runs. The slide does not say whether the version belongs to a task or to the whole benchmark. Elsewhere the deck shows three-part version numbers: the receipt on page 62 belongs to a job labeled "Terminal-Bench 4.0.0", and page 60 labels Harbor "v1.1.0". Neither slide ties those numbers to this scheme.

**Practical extension:** One way to read the labels is as what happens to results already collected. When the agent environment changes, earlier trials were attempts at a different task, so they must be run again. When only the verifier changes, the agents' work still stands, so stored artifacts can be graded again without new agent runs. That relies on page 51's separation, where only the artifact passes to the verifier, and on keeping each trial's artifacts (page 62). When only metadata changes, earlier results can be reused as they are. The (x,y,z) form resembles the major.minor.patch version numbers common in software, but the slide gives each position its own meaning.

### Results with receipts

**Classroom Q&A.** How do you compare two model releases when the benchmark changes between them? The speakers describe spacing out benchmark updates, preserving historical leaderboard results, and publishing the rewards and records for individual trials. When comparing two scores, start by checking the benchmark versions and then inspect the trials behind the aggregate. [Q&A, 53:45](https://youtu.be/7GW-9ug2nvw?t=3225)

The "RESULTS" slide asks for "FULL RECEIPTS FOR EVERY ROW": the per-trial trajectory, logs, artifacts, and rewards behind each leaderboard entry ([PDF page 62](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=62)). Its left half shows the Terminal-Bench 4.0 leaderboard, described as "A benchmark to measure and evolve with the frontier of agent work". Each row pairs a model, with a setting in parentheses such as (max) or (xhigh), with an agent, and reports a resolution rate with a ± range, a release date, tokens, and cost. The slide does not define these settings. The top three rows:

| Rank | Model | Agent | Resolution rate |
| --- | --- | --- | --- |
| 1 | GPT-6 Astra (max) | Codex | 58.2% ± 2.8% |
| 2 | Fable 5.1 (max) | Claude Code | 57.9% ± 3.8% |
| 3 | Opus 5 (xhigh) | Claude Code | 53.9% ± 3.2% |

The slide does not say how the ± ranges are computed. Lecture 5's [Terminal-Bench 2 chart](05-frameworks-and-orchestration.md#the-harness-can-change-the-result) compared models inside harnesses that included Codex and Claude Code, and showed that the same model can score differently in different harnesses.

An arrow leads from the leaderboard to one receipt: a Harbor Hub page for a single trial of the task `live-database-cutover`, from a Terminal-Bench 4.0.0 job run with GPT-6 Astra and Codex. The page shows:

- **Labels:** marked "Public" and "Created by Ryan Marten", with tags naming the benchmark (`terminal-bench/terminal-bench`), the task, the agent with its version number (`codex@0.151.0`), and the model (`openai/gpt-6-astra`).
- **Outcome:** status Completed, reward 0.00.
- **Tokens:** Output (209,680), Prompt (603,298), and Cached (11,473,297), for 12,286,275 tokens in total. **Cached** tokens are input tokens that the model provider reuses from earlier requests instead of processing them again.
- **Timing:** Env Setup (1m 20s), Agent Setup (39s, scaled), Agent Execution (1h 17m 29s), and Verifier (49s), with a total of 1h 21m 21s.
- **Records:** tabs for the trajectory (112 steps), agent, verifier, artifacts, config, lock, log, and exception, plus the `harbor run` command for the trial, which is cut off at the slide's edge. The trajectory's first step is a system message headed `<skills_instructions>`, which explains what a skill is and introduces a list of the skills the agent can use.

The receipt reports the run's status and its reward separately: this trial completed, and its reward is 0.00. With receipts like this behind every row, a reader can check a result by opening its trials.

### Automated evals are one method among several

The last content slide, from the Anthropic article, compares ways to evaluate agents ([PDF page 63](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=63)):

| Method (description on the slide) | Pros shown | Cons shown |
| --- | --- | --- |
| **Automated evals:** running tests programmatically without real users | Faster iteration; fully reproducible; no user impact; can run on every commit; tests scenarios at scale without requiring a prod deployment | Requires more up-front investment to build; requires ongoing maintenance as product and model evolves to avoid drift; can create false confidence if it doesn't match real usage patterns |
| **Production monitoring:** tracking metrics and errors in live systems | Reveals real user behavior at scale; catches issues that synthetic evals miss; provides ground truth on how agents actually perform | Reactive: problems reach users before you know about them; signals can be noisy; requires investment in instrumentation; lacks ground truth for grading |
| **Manual transcript review:** humans reading through agent conversations | Builds intuition for failure modes; catches subtle quality issues automated checks miss; helps calibrate what "good" looks like and grasp details | Time-intensive; doesn't scale; coverage is inconsistent; reviewer fatigue or different reviewers can affect the signal quality; typically only gives qualitative signal rather than clear quantitative grading |
| **Systematic human studies:** structured grading of agent outputs by trained raters | Gold-standard quality judgements from multiple human raters; handles subjective or ambiguous tasks; provides signal for improving model-based graders | Relatively expensive and slow turnaround; hard to run frequently; inter-rater disagreement requires reconciliation; complex domains (legal, finance, healthcare) require human experts to conduct studies |

**Drift** here means an eval falling out of step with the product and model it is meant to test. **Instrumentation** is code added to a live system to record metrics and errors.

**Practical extension:** A benchmark such as Terminal-Bench is an automated eval, so the first row's pros and cons apply to it. Read together, page 47's call to simulate production addresses one of that row's cons, the risk of false confidence when an eval does not match real usage, as does Lecture 5's advice to [evaluate the task you actually have](05-frameworks-and-orchestration.md#evaluate-the-task-you-actually-have).

**Classroom Q&A.** A production observation can help recover the task instruction and some of the starting state. Even a successful trace supplies only one example for a verifier that needs to distinguish acceptable from unacceptable outcomes across many attempts. The speakers suggest using observed behavior to draft offline eval tasks, then having a person review the verifier's pass/fail criteria. Improving a verifier once can affect every trial scored with it. [Q&A, 1:09:30](https://youtu.be/7GW-9ug2nvw?t=4170)

### Lecture recap

The deck closes with a questions slide ([PDF page 64](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=64)). The recording continues with [audience Q&A](https://youtu.be/7GW-9ug2nvw?t=3454) on simulated users, benchmark scope, task realism, and turning observations into offline evals. The main points follow the order of the slides:

- Development is shifting from deductive to inductive: people supply examples or objectives, and training or iteration produces the behavior. The talk places models, agents, and agent-written software on the inductive side ([PDF pages 11-22](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=11)).
- When outputs rather than rules are the source of truth, evaluation takes the place of specification, and the slides ask who the evaluator is ("Evaluator = ?") ([PDF pages 23-28](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=23)).
- Terminal-Bench builds on the insight that "bash is the one tool to rule them all". Its tasks combine a short instruction, a container, and outcome tests ([PDF pages 31-38](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=31)).
- Harbor provides tools for others to make their own evals, and agent evaluation needs a shared vocabulary of tasks, trials, trajectories, verifiers, and two kinds of harness ([PDF pages 39-42](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=39)).
- Writing a task means aligning the instruction with the verifier, building a realistic environment, checking outcomes, isolating the verifier from the agent, and keeping a solution that acts as an agent would ([PDF pages 43-54](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=43)).
- Evaluation infrastructure should be reliable, reproducible, fast, and portable, and Harbor is presented as a framework for running "any agent with any model on any task in any sandbox in parallel" ([PDF pages 56-57](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=56)).
- A benchmark is maintained like software, through task QA, CI/CD, versioning that says what to rerun, regrade, or reuse, and receipts for every result ([PDF pages 59-62](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=59)).
- Automated evals sit alongside production monitoring, manual transcript review, and systematic human studies, each with its own trade-offs ([PDF page 63](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=63)).

Evaluation continues later in the course: the [Lecture 13 slides](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf) are titled "Evaluation Fundamentals & Benchmark Design", and they return to Terminal-Bench as an example benchmark ([Lecture 13, PDF page 45](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=45)).

**What to carry forward:** When evals are the source of truth, they deserve the care usually given to code: precise instructions, realistic environments, outcome-based verifiers kept apart from the agent, a reference solution, and quality checks with oracle, frontier, and cheat agents. Once a benchmark is in use, it needs CI/CD, versioning that says which results to rerun, regrade, or reuse, and receipts that let anyone inspect a result.

**Learning check:** You maintain a benchmark and receive two bug reports. In one task, the verifier rejects correct solutions because it expects an exact log message that the instruction never mentions. In another, the instruction asks for a summary file that no test checks, so runs that skip it still pass. Which cell of the confusion matrix on PDF page 49 does each report affect? The first report could be fixed by relaxing the verifier or by stating the message in the instruction. Which part of the (x,y,z) version on PDF page 61 would each fix change, and what happens to results already collected?

## Practice connections

**Practical extension:** These cases apply requirement-to-verifier alignment outside Terminal-Bench and Harbor.

| Course idea | Case and evidence | Question to carry into your own system |
| --- | --- | --- |
| Test that the verifier distinguishes incomplete and correct work. | [Agent-written answer keys](../field-notes/agent-written-answer-keys.md): two refactoring exercises passed with the starting code unchanged. A structure check now rejects that, and extra inputs catch rewrites with the right structure but a wrong result; the experiment uses constructed submissions. | Which positive and negative controls would expose a missing requirement in your grader? |
| Inspect the deliverable, not just the plan. | [Video artifact validation](../field-notes/agent-video-artifact-validation.md): the owner's playback exposed both failures; inspecting the produced draft JSON located the mapping error, and a readback after the repair confirmed the fix. | What artifact or postcondition does your verifier actually inspect, and what does a person still need to judge? |

Continue with [Checks and outcomes](../STUDY_GUIDE.md#checks-and-outcomes).

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture10.pdf
[lecture-video]: https://www.youtube.com/watch?v=7GW-9ug2nvw
