# Lecture 13: Evaluation Fundamentals & Benchmark Design

**Course material:** [Lecture 13 slides][lecture-slides] | [Lecture recording][lecture-video] | [Course schedule](https://cs329z.stanford.edu/)

**Reading time:** about 35 minutes. **Helpful first:** [Lecture 1: The agent loop](01-introduction-to-agentic-systems.md#the-agent-loop-and-its-components) and [Lecture 4: What happens in a tool call?](04-tool-use.md#what-happens-in-a-tool-call).

The five study parts follow the [lecture roadmap on PDF page 2](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=2): what a benchmark is, why benchmarks matter, agent benchmarks, what makes a benchmark good, and what makes a score trustworthy. All five parts are drafted below.

Related reading: [Lecture 2: LLMs for Builders](02-llms-for-builders.md); [Lecture 12: Data Selection & Quality](12-data-selection-and-quality.md); [evaluating tool use](../concepts/evaluating-tool-use.md); [verifiable tasks and environment synthesis](../concepts/verifiable-tasks-and-environment-synthesis.md).

Concept references: [benchmark tasks and evaluation protocols](../concepts/benchmark-tasks-and-evaluation-protocols.md); [benchmark quality and lifecycle](../concepts/benchmark-quality-and-lifecycle.md); [reproducible and honest evaluation](../concepts/reproducible-and-honest-evaluation.md); [evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md).

<details>
<summary>How this page cites sources</summary>

The recording title says “Lecture 12.” This note follows the course slide numbering.

Slide links below use PDF page numbers.

</details>

## Part 1: What is a benchmark? (PDF pages 3-24)

### How do we know our changes helped?

The lecture opens by connecting evaluation to the systems and training methods studied so far ([PDF page 4](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=4)). We can change a framework, memory system, multi-agent design, prompt, or training dataset. Each change raises the same question: did it improve the behavior or capability we care about?

A **benchmark** supplies tasks or prompts and a way to grade and report performance. It makes an improvement claim testable against a defined set of cases. Different benchmarks ask different questions, so a score needs to be read alongside the tasks and grading procedure that produced it.

### Training loss does not answer every capability question

The [recap on PDF pages 5-6](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=5) returns to language modeling and its training objective. Lower prediction loss means that the model assigns more probability to the target tokens under that objective. It does not directly answer whether the model can perform a particular real-world task.

For a beginner, distinguish two questions:

- **Training objective:** how well does the model predict the examples it is trained or evaluated on under its token-level objective?
- **Task evaluation:** does the model give the right answer, produce a useful response, respect a constraint, or accomplish a requested action?

These measurements can be related, but they are not interchangeable. A benchmark specifies observable task behavior to evaluate beyond simply driving the training loss lower. [Lecture 12](12-data-selection-and-quality.md) examined which data to train on; this lecture asks how to measure what the resulting system can do.

### Start with a prompt, a response, and a grading rule

The first examples use the simplified formulation `response = LM(prompt)` ([PDF pages 7-9](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=7)):

| Slide example | What the model receives | What it returns | How the example is scored |
| --- | --- | --- | --- |
| **SQuAD-style extractive question answering** | A passage about the Golden Gate Bridge and a question about its opening year. | The answer span, `1937`. | Exact match and token-level F1 against reference answers. |
| **MultiNLI-style natural-language inference** | A premise and a hypothesis about a museum's attendance or opening hours. | Entailment, neutral, or contradiction. | Classification accuracy. |
| **T5 text-to-text framing** | A task expressed as text, such as a translation, classification, similarity, or summarization request. | Text representing the task's output. | A metric appropriate to the task. |

The first two are the teaching examples shown on the slides, not a claim that those exact passages are official dataset records. In extractive QA, **exact match** asks whether the answer matches a reference after the evaluator's normalization; **token-level F1** measures overlap between predicted and reference answer tokens. For inference, **entailment** means the premise supports the hypothesis, **contradiction** means it conflicts with it, and **neutral** means the premise does not settle it.

T5 illustrates that a shared text-in/text-out interface can cover several tasks. Sharing an interface does not make translation quality, classification accuracy, and answer overlap the same measurement.

### Collections broaden the questions we can ask

The [overview on PDF page 10](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=10) introduces larger evaluation collections and frameworks, including BIG-bench, MMLU, GLUE, SuperGLUE, HELM, and SQuAD. Their tasks and scoring choices differ. Their role in the lecture is to show how evaluation expanded beyond one task or one example type.

The [next slide on PDF page 11](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=11) distinguishes examination, chat, safety, and agent benchmarks. The rest of Part 1 briefly surveys the first three; Part 3 develops the agent-specific framework.

### Examination benchmarks: answers with correctness criteria

The [exam benchmark slides on PDF pages 13-17](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=13) progress through increasingly demanding question sets:

| Benchmark | What the lecture highlights |
| --- | --- |
| **MMLU** | Multiple-choice knowledge questions covering 57 domains. |
| **MMLU-Pro** | Expands the answer choices from four to ten and removes noisy questions. |
| **GPQA** | Graduate-level questions written by PhD-level experts, designed to be difficult even with access to ordinary search. |
| **Humanity's Last Exam** | A harder question collection including both multiple-choice and short-answer items. |

The common framing is to assess answers against correctness criteria. These benchmarks probe the knowledge and reasoning demanded by their questions. Success on them alone does not show that an agent can choose tools, recover from execution failures, or complete a multi-step task in an environment.

### Chat benchmarks: compare response preferences

Open-ended requests often admit several reasonable answers. The [chat evaluation slides on PDF pages 18-20](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=18) therefore introduce comparisons rather than only a single reference answer:

- **AlpacaEval:** evaluates instruction-following responses through comparisons; the displayed leaderboard includes win rates and length-controlled win rates, using an automatic evaluator.
- **ChatbotArena:** collects comparisons on live, in-the-wild prompts, with users comparing responses. The slide shows choices for preferring either response or indicating that both are good or bad.

The lecture names **win rate** and **Elo** as common chat-evaluation metrics. A win rate summarizes how often one response is preferred over its comparison response under the evaluation's rules. Elo-style ratings summarize relative strength from pairwise outcomes. Neither is a percentage of universally correct answers: the opponents, prompt distribution, judges, and comparison rules affect what the number means. Details of judge design belong to the later evaluation-infrastructure lecture.

### Safety benchmarks: test specified unwanted behavior

The [safety slides on PDF pages 21-23](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=21) introduce two examples:

| Benchmark | Question emphasized in the slides |
| --- | --- |
| **HarmBench** | How often can red-teaming attacks elicit harmful responses? |
| **AIR-Bench** | Does the model refuse requests across the benchmark's risk categories? The slide describes 5,694 prompts spanning 314 categories. |

**Red teaming** deliberately probes for unwanted behavior. In this setting, the evaluator must specify which responses count as harmful or which requests should be refused. A refusal-oriented score evaluates the included risk cases; it does not establish every aspect of safe behavior or that the model remains useful on legitimate requests.

### What these benchmark families have in common

The [summary on PDF page 24](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=24) returns to a broad definition: benchmarks measure behavior or capability using prompts and performance metrics, with different task types, expected responses, and grading methods.

For the examples above, a useful reading habit is to identify three things: **what cases are presented, what behavior is expected, and how the result is scored**. An accuracy, preference rating, and harmful-response rate answer different questions even if each appears as one leaderboard number.

**What to carry forward:** A benchmark turns a capability claim into a defined evaluation task and measurement. Lower training loss, stronger exam answers, preferred chat responses, and safer behavior are distinct claims. Agent benchmarks add interactions with an environment, which Part 3 will examine after Part 2 explains why benchmarks shape the field.

**Learning check:** A model's training loss falls, its MMLU accuracy rises, and users prefer its chat responses. What evidence is still missing before concluding that it can reliably complete a tool-using workflow? Why would a chat win rate of 70% not mean that 70% of its answers are factually correct?

## Part 2: Why benchmarks matter (PDF pages 25-28)

### Three roles beyond a leaderboard

Benchmarks are used across computer vision, recommender systems, robotics, and scientific machine learning, not only language modeling ([PDF page 26](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=26)). The lecture identifies three reasons they matter ([PDF page 27](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=27)):

| Role | What it enables | Question for an agent builder |
| --- | --- | --- |
| **Measurement** | Empirical comparisons between models, prompts, and scaffolds. | Did the change improve performance on the cases and behavior being measured? |
| **Direction** | A shared set of problems that organizes a field's work. | Which capabilities does this benchmark encourage us to improve, and which does it leave out? |
| **Communication** | A common language for reporting and comparing results. | Does a claimed gain mean the same thing under both systems' evaluation conditions? |

These roles are connected. A measurement becomes useful for communication when others understand and can reproduce its conditions. Once a benchmark becomes a common target, it also directs engineering and research effort toward the problems it contains.

The communication role does not make every pair of leaderboard numbers comparable automatically. The task version, scoring rules, and conditions under which the system runs still matter. Parts 3 and 5 develop those requirements through evaluation protocols and trustworthy reporting.

**Classroom Q&A.** What should you do when a model scores poorly? Start by inspecting individual results. If the benchmark surfaces a real behavior gap, the traces can help you decide whether to change the training data or the system around the model, such as its prompts or tool access. If the failures come from an unrealistic task formulation, revisit the evaluation itself. [Q&A, 26:01](https://youtu.be/_iVIugwpiUI?t=1561)

### Goodhart's Law: optimizing the measure can weaken the measurement

The [warning on PDF page 28](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=28) is Goodhart's Law: when a measurement becomes an optimization target, it can lose its usefulness as a signal of the underlying goal.

The slide illustrates this with essay grading. If length is the criterion, writers are encouraged to produce longer essays; the extra words do not necessarily improve the writing. Length may have correlated with quality before people optimized for it, but rewarding length directly changes the behavior that produces the measurement.

For agent evaluation, the corresponding distinction is between **improving the reported score** and **improving the intended capability**. The two can coincide, but a metric can omit requirements or reward shortcuts. This connects to [reward hacking and proxy objectives](../concepts/reward-hacking-and-proxy-objectives.md) and [Lecture 12's audits of successful trajectories](12-data-selection-and-quality.md#the-verification-horizon-a-pass-can-hide-a-shortcut).

This warning does not establish that benchmarks are useless or that any score improvement is suspicious. It asks us to check whether the gain reflects the intended behavior, especially after sustained optimization against the measure. A benchmark both measures behavior and creates incentives around its scoring rule.

**Classroom Q&A.** What can over-optimizing a coding benchmark look like? The lecturer gives the example of generated code wrapping many operations in broad exception handlers. A run may look clean because exceptions are suppressed, even though the underlying errors still occur. He also points out that gains after coding-heavy post-training can coexist with weaker instruction following or browsing. [Q&A, 31:34](https://youtu.be/_iVIugwpiUI?t=1894)

### Practical extension: choose what to count carefully

Suppose a coding agent is rewarded for the number of tests that pass. It could raise the count by adding many trivial tests while leaving the reported bug unresolved. A check of the requested behavior asks a different question from a count of green tests. This is an illustrative application of the slide's argument, not an experiment reported by the lecture.

The same benchmark can remain useful for a narrow claim while leaving a broader claim unsupported. A score for one kind of task should be reported as evidence about that setting, with the remaining requirements evaluated separately.

**What to carry forward:** Benchmarks support experiments, give a field shared problems, and make results communicable. Their influence also creates pressure to optimize the score. Check what the metric rewards and what evidence connects a gain to the capability you intended to improve.

**Learning check:** A benchmark rewards completing tasks in fewer tool calls. An agent's call count drops, but it now skips a required verification step. Which measurement improved, and what evidence is missing before calling the change an improvement? How could that benchmark influence future system design?

## Part 3: Agent benchmarks: task definition and evaluation protocol (PDF pages 29-50)

### From grading a response to grading an interactive attempt

An agent benchmark asks a system to accomplish a task through actions and observations in an environment ([PDF pages 30-31](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=30)). Its evaluation can inspect the resulting trajectory, submitted work, or final environment state, rather than only the final message.

Read the [comparison diagram on PDF page 31](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=31) from top to bottom:

- The task supplies a goal and expected deliverable.
- The agent combines a model with a scaffold, including tools, prompts, and memory.
- Actions change or inspect the environment; observations inform subsequent actions.
- The verifier checks the resulting state or work and, where relevant, the trajectory.

The contrast with text-response evaluation is about the scope of the attempt. An agent can still return text as its deliverable, as in BrowseComp. To verify a database update, check the resulting database state rather than relying on the agent's final message. See [evaluating tool use](../concepts/evaluating-tool-use.md) for call, trace, and outcome checks.

[![Response evaluation grades an answer; interactive evaluation checks an agent's deliverable or final state and, where relevant, its trajectory.](../resources/lecture-13/response-vs-interactive-evaluation.svg)](../resources/lecture-13/response-vs-interactive-evaluation.svg)

*Practical extension: original wiki illustration of the evaluation scopes discussed on [Lecture 13 PDF page 31](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=31). This is an explanatory synthesis, not a reproduction of the slide artwork.*

### Task formulation: request, environment, and verification

The [framework on PDF pages 32-36](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=32) separates **task formulation** from **evaluation protocol**. Task formulation specifies three components:

| Component | Question it answers | Coding example from the slide's framing |
| --- | --- | --- |
| **Problem statement** | What should the agent accomplish, and what should it deliver? | Investigate why a video command produces the wrong resolution and repair the relevant code. |
| **Environment** | Where can the agent act, and which initial assets are available? | A repository and tools accessible through a terminal or other interface. |
| **Verification** | How is the submitted work scored? | Run tests, apply a rubric, or compare the resulting work under a specified grading rule. |

This extends the task/environment/verifier anatomy from [Lecture 11](11-what-data-do-agents-need.md#anatomy-of-a-task-and-environment). [Lecture 12](12-data-selection-and-quality.md#swe-bench-verified-can-a-correct-solution-fail-an-unfair-test) explains why these components must agree: a hidden requirement in a test can make the measured result unfair even when the environment runs correctly.

[![Task formulation specifies the request, environment, and verification rule. An evaluation protocol specifies budgets, settings, access, and aggregation for the agent's attempt.](../resources/lecture-13/task-formulation-and-protocol.svg)](../resources/lecture-13/task-formulation-and-protocol.svg)

*Practical extension: original wiki illustration of task formulation and protocol, based on the concepts on [Lecture 13 PDF pages 32-37](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=33), including the anatomy on page 33. The layout and examples are our own; this is not a reproduction of the slide artwork.*

### Problem statements vary in how much they specify

The [spectrum on PDF page 34](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=34) contrasts four forms of request:

- **WebShop:** explicit product attributes and a price constraint.
- **SWE-bench:** a real bug report written for a human developer, requiring investigation of the repository.
- **Tau-bench:** a user's goal is partly hidden in the simulated user and revealed through conversation.
- **CodeClash:** an objective to improve a codebase's competitive performance, without prescribing the steps.

An open-ended goal leaves more decisions to the agent. It still needs a defined way to evaluate the outcome. Conversely, requiring clarification can be part of the task rather than evidence that the initial interaction failed.

### Environments supply more than an interface

The [environment spectrum on PDF page 35](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=35) ranges from text games and simulated stores to self-hosted websites, containerized code or terminal tasks, and full operating-system virtual machines.

The starting assets matter as well as the interface: room descriptions and inventory in TextWorld, a catalog in WebShop, site homepages in WebArena, repositories or shell tools in coding and terminal tasks, and a desktop with applications in OSWorld. Calling all of these "tool use" hides differences in what information and actions the agent actually has.

The spectrum describes the supplied setting. A self-hosted copy or virtual machine supports interaction with realistic software without establishing that the benchmark covers every condition of a live production deployment.

### Verification has two independent axes

The [matrix on PDF page 36](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=36) separates the form of the score from its comparison target:

| | Fixed reference or rule | Relative comparison |
| --- | --- | --- |
| **Binary outcome** | Answer matching in BrowseComp; tests in SWE-bench and Terminal-Bench; state checks in WebArena, OSWorld, and tau-bench. | Win or loss against an opponent in CodeClash, aggregated into an Elo rating. |
| **Graded score** | Attribute-match partial credit in WebShop; game points in TextWorld; final net worth in VendingBench. | AIRS-bench performance normalized against a human state-of-the-art baseline. |

Here **fixed** refers to the reference or grading rule, not a claim that evaluation requires no execution. A test can execute code while checking a fixed criterion. **Relative** means that the comparison depends on an opponent or baseline. Binary match outcomes can also be aggregated into a non-binary rating.

Different benchmarks can therefore report useful results without reducing every task to the same pass/fail definition. An outcome score also does not automatically verify every constraint on the route taken to achieve it.

### Evaluation protocol: how the system is allowed to attempt the task

Task formulation does not settle all the conditions needed for comparison. The [protocol slide on PDF page 37](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=37) asks:

| Protocol choice | What must be specified |
| --- | --- |
| **Attempts** | How many runs or rollouts each task receives. |
| **Termination** | Whether the run ends at the agent's request or a limit on turns, time, or compute. |
| **Model configuration** | Settings such as reasoning effort and temperature. |
| **Scaffold and access** | Fixed versus bring-your-own harness, allowed tools, internet access, and other resources. |
| **Aggregation and reporting** | How attempts become a reported result, and whether cost, turns, and tokens are included. |

A **stopping condition** determines when the attempt ends; a **verifier** determines how its work is scored. Reaching a time limit does not by itself establish successful completion. Likewise, taking the best of several attempts is a different procedure from evaluating one attempt per task.

These settings can change the capability of the evaluated system even when the underlying model stays the same. See [agent harness design](../concepts/agent-harness-design.md) and [inference-time scaling](../concepts/inference-time-scaling.md). Part 5 returns to how deviations and resource budgets should be reported.

For a reusable reference separating task formulation, attempt conditions, and stopping rules, see [benchmark tasks and evaluation protocols](../concepts/benchmark-tasks-and-evaluation-protocols.md).

**Classroom Q&A.** Should a benchmark fix the harness? A shared harness controls one source of variation, but its tool and interaction choices may suit some models better than others. Allowing each team to bring a harness measures the complete system its users get. The same model can receive different scores under different harnesses, so readers need to know which setup produced each result. [Q&A, 46:16](https://youtu.be/_iVIugwpiUI?t=2776)

### Benchmark case studies

The lecture then applies the framework across twelve examples ([PDF pages 38-50](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=38)). The table follows their slide order; scoring descriptions combine the case-study text with the verification matrix above.

| Benchmark | Task and environment | What is evaluated |
| --- | --- | --- |
| **TextWorld** ([p. 39](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=39)) | Complete quests in procedurally generated text-adventure games by reading descriptions and issuing commands. | Progress expressed through the game's scoring. |
| **ALFWorld** ([p. 40](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=40)) | Perform household tasks through text-game interactions that correspond to a 3D simulator, such as placing a clean mug in a coffee machine. | Whether the requested household task is accomplished. |
| **WebShop** ([p. 41](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=41)) | Search and buy a product matching a user's requirements in a simulated store. | How well the purchased item matches the requested attributes. |
| **SWE-bench** ([p. 42](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=42)) | Resolve real GitHub issues in Python repositories. | The repair's results on the evaluation tests. |
| **WebArena** ([p. 43](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=43)) | Complete web tasks on self-hosted shopping, forum, GitLab, and map sites. | Outcome checks on the resulting state, rather than the final claim alone. |
| **Tau-bench** ([p. 44](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=44)) | Help an LLM-simulated customer through tools while following domain policies. | Final database state against the task's target state. |
| **Terminal-Bench** ([p. 45](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=45)) | Carry out realistic workflows in a terminal, with task-specific Docker environments. | Task-specific tests. The slide describes an 89-task collection; task counts depend on benchmark version. |
| **OSWorld** ([p. 46](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=46)) | Complete desktop tasks across applications in a full operating system, using screenshots as observations. | Checks of the resulting system state. |
| **CodeClash** ([p. 47](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=47)) | Improve codebases across multi-round tournaments, then compete in code arenas. | Head-to-head outcomes, aggregated into a relative rating. |
| **BrowseComp** ([p. 48](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=48)) | Find obscure facts through persistent web browsing. | Answer correctness: difficult to discover, but comparatively easy to verify once found. |
| **VendingBench** ([p. 49](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=49)) | Operate a simulated vending-machine business over many days, managing stock, pricing, and suppliers. | Final net worth. |
| **AIRS-bench** ([p. 50](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=50)) | Conduct experiments for 20 research tasks drawn from ML papers, without baseline code. | Performance relative to the human state-of-the-art baseline. |

The examples span different forms of difficulty: navigating a structured world, understanding an existing codebase, eliciting a user's goal, operating a GUI, searching for evidence, or managing consequences over time. Their scores are meaningful within those tasks and protocols; the table is not a single ranking of general agent ability.

### Source figures: how the benchmark environments work

The following figures come from the original papers and are also shown in the lecture. Each crop is linked to its full-size image. They illustrate task design and interaction; the grading summaries above explain which outcomes each benchmark measures.

#### WebShop: search, inspect, select, and buy

[![WebShop Figure 1: an instruction leads through search results, product details, option selection, and purchase, with HTML and text interfaces.](../resources/lecture-13/webshop-overview.png)](../resources/lecture-13/webshop-overview.png)

*Shunyu Yao et al., [WebShop, Figure 1, PDF page 2](https://arxiv.org/pdf/2207.01206v4#page=2), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped from the original paper and rasterized on an opaque white background; caption and surrounding text removed. Shown on Lecture 13 PDF page 41.*

#### SWE-bench: verify a patch with repository tests

[![SWE-bench Figure 1: a GitHub issue and repository snapshot are given to a model, which produces a patch evaluated against unit tests.](../resources/lecture-13/swe-bench-overview.png)](../resources/lecture-13/swe-bench-overview.png)

*Carlos E. Jimenez et al., [SWE-bench, Figure 1, PDF page 1](https://arxiv.org/pdf/2310.06770v3#page=1), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped from the original paper and rasterized on an opaque white background; caption and surrounding text removed. Shown on Lecture 13 PDF page 42.*

#### Tau-bench: follow policy while helping a customer

[![Tau-bench Figure 1: an agent receives tools and domain policies, interacts with a simulated user, and handles an airline request by reading and updating database records.](../resources/lecture-13/tau-bench-overview.png)](../resources/lecture-13/tau-bench-overview.png)

*Shunyu Yao et al., [tau-bench, Figure 1, PDF page 2](https://arxiv.org/pdf/2406.12045v1#page=2), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped from the original paper and rasterized on an opaque white background; caption and surrounding text removed. Shown on Lecture 13 PDF page 44. The final database-state check is described in the note above; this figure primarily illustrates the interaction.*

#### Terminal-Bench: execute and test inside a container

[![Terminal-Bench Figure 2: a task includes instructions, a Dockerfile, tests, and an oracle solution; the agent executes in a container and tests check the result.](../resources/lecture-13/terminal-bench-overview.png)](../resources/lecture-13/terminal-bench-overview.png)

*Mike A. Merrill et al., [Terminal-Bench, Figure 2, PDF page 3](https://arxiv.org/pdf/2601.11868v1#page=3), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped from the original paper and rasterized on an opaque white background; caption and surrounding text removed. Shown on Lecture 13 PDF page 45. The oracle solution belongs to the benchmark specification, not the agent's supplied answer.*

#### OSWorld: verify work across desktop applications

[![OSWorld Figure 1: bookkeeping and coding tasks illustrate desktop interactions, with initial-state setup, screenshots and input actions, and execution-based evaluation of final state.](../resources/lecture-13/osworld-overview.png)](../resources/lecture-13/osworld-overview.png)

*Tianbao Xie et al., [OSWorld, Figure 1, PDF page 2](https://arxiv.org/pdf/2404.07972v2#page=2), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped from the original paper and rasterized on an opaque white background; caption and surrounding text removed. Shown on Lecture 13 PDF page 46.*

#### CodeClash: edit, compete, and use the resulting logs

[![CodeClash Figure 1, tournament panel: two agents edit codebases, compete in a game arena, receive logs, and repeat across fifteen rounds.](../resources/lecture-13/codeclash-overview.png)](../resources/lecture-13/codeclash-overview.png)

*John Yang et al., [CodeClash, Figure 1, left tournament panel, PDF page 2](https://arxiv.org/pdf/2511.00839v2#page=2), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Panel-only crop from the original paper, rasterized on an opaque white background; the arena list, caption, and surrounding text are omitted. This tournament panel is shown on Lecture 13 PDF page 47.*

#### Vending-Bench: manage a business over a long horizon

[![Vending-Bench Figure 1: the agent uses remote and vending-machine tools, interacts with email and purchase simulations, and accumulates business outcomes over time.](../resources/lecture-13/vending-bench-overview.png)](../resources/lecture-13/vending-bench-overview.png)

*Axel Backlund and Lukas Petersson, [Vending-Bench, Figure 1, PDF page 2](https://arxiv.org/pdf/2502.15840v1#page=2), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped from the original paper and rasterized on an opaque white background; caption and surrounding text removed. Shown on Lecture 13 PDF page 49. Although the overview lists several tracked quantities, the lecture highlights final net worth as the outcome score.*

### Practical extension: compare systems under the same conditions

Suppose two coding systems attempt the same issue set with the same tests. One receives one attempt and ten minutes per issue; the other receives five attempts, a larger time budget, and a mechanism for selecting a submission. A higher score for the second system establishes performance under its expanded setup. It does not isolate a better base model or a better prompt.

This is an illustrative application of the protocol framework. A useful comparison reports both the outcome and the conditions that made it possible, including the selection mechanism and its cost.

**What to carry forward:** Describe an agent benchmark as a task formulation plus an evaluation protocol. State the request, starting environment, and scoring rule, then specify attempts, stopping conditions, model settings, harness, access, and aggregation. A model name and one success percentage leave much of the evaluation undefined.

**Learning check:** An agent says it changed an order, but the database is unchanged. Which part of the framework would expose the failure? If two systems share the same tasks and verifier but have different tool access and attempt budgets, what must be disclosed before comparing their scores?

## Part 4: What makes a benchmark good? (PDF pages 51-62)

### Seven qualities, with trade-offs

The [overview on PDF pages 52-53](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=52) treats benchmarks as a way to communicate what a system can and cannot do. It proposes seven qualities, while noting that the list is not exhaustive and the qualities can be in tension:

| Quality | What it asks of the benchmark |
| --- | --- |
| **Challenging** | Expose meaningful behavioral or capability gaps, with room for improvement. |
| **Natural** | Reflect tasks people want done, rather than difficulty invented only to make the task hard. |
| **Discriminative** | Reveal differences between the systems being compared. |
| **Easy to run** | Make the setup and execution practical for others to reproduce. |
| **Easy to verify** | Supply grading that is both operationally usable and meaningful for the task. |
| **Interpretable** | Make behavior and failures inspectable through trajectories and evidence. |
| **Durable** | Resist contamination and scoring shortcuts so the result continues to measure the intended capability. |

These properties apply relative to the benchmark's purpose and the systems being evaluated. A benchmark is also maintained software: environments, graders, and task collections can need revision as models and available resources change.

### Challenging, natural, and discriminative answer different questions

The [difficulty illustration on PDF page 54](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=54) shows a benchmark moving from low scores toward saturation. Its useful window includes enough difficulty to reveal gaps before the best scores approach the ceiling. The curve is a conceptual illustration, not a measured trajectory for a named benchmark.

**Naturalness** asks whether those gaps matter for the intended use. The [examples on PDF page 55](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=55) contrast fixing a real GitHub issue, changing a flight under policy, or resuming unfinished coding work with contrived puzzles. An artificial task can still isolate a useful capability; the point is to state what it measures rather than assume that difficulty alone makes it representative of real work.

**Spoken explanation.** The lecturer applies the naturalness question to his own CodeClash work. Programming a stronger BattleSnake bot can reveal how an agent improves code through competition. To use that result as evidence about everyday coding work, a benchmark designer still needs to explain what capability transfers. [Recording, 1:14:16](https://youtu.be/_iVIugwpiUI?t=4456)

**Discriminative power** asks whether the benchmark separates the systems of interest. The [illustration on PDF page 56](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=56) contrasts closely clustered scores with a more spread-out ranking. A task collection on which every system fails can be challenging without helping choose between them. A collection where every system succeeds can have the corresponding ceiling problem. Part 5 adds the uncertainty and reporting needed to interpret apparent score differences.

### Easy to run is part of making results usable

The [setup guidance on PDF page 57](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=57) recommends making a benchmark runnable with as few commands as possible, ideally one. It specifically calls for:

- A setup script that handles the required steps.
- Explicit system requirements.
- Configuration exposed through a command-line interface rather than requiring source edits.

This concerns the effort required to reproduce the evaluation, not making its tasks easy for the agent. Clear setup also helps distinguish a system's task failure from a benchmark installation problem.

**Spoken explanation.** The lecturer recalls that early SWE-bench was slow to verify. A run could involve hundreds of instances, each with its own test suite, and limited support for parallel execution. Even with a simple entry command, the runtime of verification affects how often others can use the benchmark. [Recording, 1:16:37](https://youtu.be/_iVIugwpiUI?t=4597)

### Easy to verify requires a useful measurement

The [TV-show example on PDF page 58](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=58) asks how to evaluate a difficult, natural request: write a good show. It compares three imperfect choices:

| Grading approach | What it measures | Limitations highlighted by the slide |
| --- | --- | --- |
| **LM-as-a-judge** | A model's assessment of the script against a rubric. | Can favor length or its own style, be gamed, and vary with the prompt or judge. |
| **Live evaluation** | Ratings, viewership, or retention after release. | Marketing confounds the result, each release provides limited observations, and feedback takes months. |
| **Heuristics or proxies** | Awards or critic scores. | Subjective and small judging groups, sparse winners, and delayed results. |

A **rubric** states the criteria used for grading. A **confound** is another factor that can affect the observed result, making it difficult to attribute the score to the capability of interest. In the example, a strong marketing campaign can affect viewership independently of script quality.

The lesson is not that one of these graders is universally best. Verification must be runnable and give useful evidence about the desired outcome. Automating a weak proxy solves the execution problem without necessarily solving the measurement problem. See [reward hacking and proxy objectives](../concepts/reward-hacking-and-proxy-objectives.md).

### Interpretable: diagnose what happened

The [trajectory example on PDF page 59](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=59) shows more than a final failure: the agent reads an issue, finds a file, edits the wrong function, sees a failing test, and submits anyway. Those intermediate actions help distinguish a localization error from a failure to respond to verification feedback.

An interpretable benchmark makes this kind of analysis possible. A final score identifies the measured outcome; the trajectory provides evidence for investigating its causes. A recorded explanation alone is not proof that the explanation is correct. See [evaluating tool use](../concepts/evaluating-tool-use.md) for why traces and outcomes complement each other.

### Durable: preserve what the score means

The [durability slide on PDF page 60](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=60) emphasizes contamination and gaming. It presents three responses:

- **Private test sets:** keep part of the evaluation unpublished, as in the slide's HLE example.
- **Refreshed tasks:** introduce new tasks after training cutoffs, with SWE-bench-Live and LiveCodeBench as examples.
- **Robust graders:** close shortcuts and strengthen checks, with SWE-bench Verified as an example.

These address different risks; none automatically establishes that a benchmark is contamination-free or impossible to game. Keeping tasks private can also create tension with independent inspection and reproduction. The goal is to preserve a meaningful relationship between the measured score and the capability being claimed. See [evaluation contamination and awareness](../concepts/evaluation-contamination-and-awareness.md).

**Spoken explanation.** DeepSWE illustrates another option. The lecturer describes commissioning new issues from experts instead of collecting existing public issues and fixes. This reduces the chance that the exact task was already seen before release. Once the tasks are public, future training and tuning can still bring them into a model's data. [Recording, 1:19:27](https://youtu.be/_iVIugwpiUI?t=4767)

### Benchmark lifecycle: propose, adapt, saturate, replace

The [lifecycle on PDF page 61](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=61) describes how evaluation changes as capabilities improve. Its example sequences are:

| Area | Sequence shown in the lecture |
| --- | --- |
| Exams | MMLU to MMLU-Pro to GPQA to HLE. |
| Math | GSM8K to MATH to AIME to FrontierMath. |
| Chat | MT-Bench to length-controlled AlpacaEval to Arena-Hard. |
| Coding | SWE-bench Verified to Multilingual to Pro to DeepSWE. |
| Computer/web use | WebShop to WebArena to OSWorld to BrowseComp. |
| Terminal | Terminal-Bench 1.0 to 2.1 to 4.0. |
| Tool use/customer service | ToolEmu to tau-bench to tau-squared-bench. |

Read these as the lecture's examples of evolving evaluation targets, not a claim that each item is a direct version upgrade or makes its predecessor useless. Some change the domain, interface, or scoring question. A saturated benchmark can remain relevant for a weaker model or a particular regression check even when it no longer separates frontier systems.

The [checklist on PDF page 62](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=62) turns the seven qualities into review questions: is there headroom, does the work matter, can it distinguish systems, can someone else run and verify it, can failures be diagnosed, and does the score resist shortcuts?

See [benchmark quality and lifecycle](../concepts/benchmark-quality-and-lifecycle.md) for a reusable checklist and the distinction between benchmark discrimination and training-task difficulty.

**What to carry forward:** A good benchmark needs useful tasks, meaningful grading, and a practical path for others to run and inspect it. Difficulty alone is insufficient. Revisit these properties as systems improve, while keeping the benchmark's intended use explicit.

**Learning check:** Every model scores close to zero on a very difficult benchmark. What does that tell you about difficulty, and what does it leave open about discriminative power or realism? If replacing a slow human evaluation with an automatic judge makes the benchmark easier to run, what must still be checked about verification quality?

## Part 5: What makes a score trustworthy? (PDF pages 63-71)

### Benchmark quality and score trustworthiness are separate

The [distinction on PDF page 64](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=64) shifts from designing useful tasks to running and reporting the evaluation responsibly. A well-designed benchmark can still produce a misleading comparison if systems receive different resources, settings are omitted, or only favorable runs are reported.

The lecture organizes trustworthy reporting around four qualities: **fair, reproducible, transparent, and honest**. These build on Part 3's evaluation protocol rather than replacing Part 4's benchmark-design requirements.

[![Four reporting checks: fair comparison conditions, reproducible pinned setup, transparent uncertainty and resource use, and honest separation of testing from tuning and selection.](../resources/lecture-13/trustworthy-score.svg)](../resources/lecture-13/trustworthy-score.svg)

*Practical extension: original wiki illustration of the four reporting qualities on [Lecture 13 PDF page 64](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=64), with details from pages 65-69. This is an explanatory synthesis, not a reproduction of the slide artwork.*

### Fair: compare under the specified protocol

The [fairness slide on PDF page 65](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=65) asks evaluators to match the benchmark's scaffold and tools, turn/time/cost budgets, model settings, attempts per task, and internet/resource access. If a system deviates, explain how and why.

Here, **fairness** concerns comparability of evaluation conditions. It is not a claim about demographic fairness or every other meaning of fair AI. A bring-your-own-harness benchmark can intentionally compare complete systems; a fixed-harness benchmark asks a different question. What matters is respecting the declared comparison and making differences visible.

For example, access to extra browsing, a larger reasoning budget, or more attempts can be legitimate design choices. An unexplained score under those conditions should not be treated as a controlled comparison with a system that lacked them.

### Reproducible: record the exact setup

The [reproducibility slide on PDF page 66](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=66) illustrates pinning the model snapshot, reasoning effort, temperature, harness version, dataset revision, container-image digest, and seeds. The [checklist on PDF page 69](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=69) explicitly asks that versions be pinned and recorded.

**Pinning** means identifying a particular version rather than a moving name such as "latest." A container-image digest identifies specific image contents; a dataset revision identifies which task collection was used. These details help distinguish a changed system from a changed test setup.

**Practical extension:** Recording seeds and settings improves traceability, but does not guarantee byte-identical model outputs or identical environment behavior on every rerun. Report the repeated-run procedure and observed variation as well as the configuration. Reproducibility requires enough detail to reconstruct the experiment and assess its results, not a promise that stochastic systems never vary.

### Transparent: show uncertainty and resource use

The [example on PDF page 67](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=67) contrasts a headline ranking with a richer report:

| System shown in the slide | pass@1 | Reported interval | Cost per task | Output tokens | Steps |
| --- | ---: | ---: | ---: | ---: | ---: |
| `claude-fable-5 [max]` | 70% | +/-4% | $21.63 | 119k | 88 |
| `gpt-5.5 [xhigh]` | 67% | +/-6% | $7.23 | 46k | 82 |

The slide attributes this to a July 2026 DeepSWE leaderboard example using four runs per task and a mini-SWE-agent harness. These are the lecture's displayed figures, not a current leaderboard report. With only the first score column, 70% appears better than 67%. The intervals and approximately threefold cost difference make the decision less straightforward.

A **confidence interval** expresses statistical uncertainty under the method used to construct it. The slide labels the intervals as CI but does not specify their confidence level or calculation here. **Practical extension:** Overlap between intervals alone is not a formal test of the difference between systems. A significance claim requires the underlying evaluation design and an appropriate comparison; the slide's point is that the three-point gap should not be interpreted without uncertainty and cost information.

Transparency also includes the number of runs, settings, and excluded tasks ([PDF page 69](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=69)). Exclusions can change the denominator and which task types remain in the result. Report them so readers can understand what the score covers.

See [evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md) for reading a score alongside its intervals, repeated-run procedure, and resource use.

### Honest: keep testing distinct from optimization

The [honesty slide on PDF page 68](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=68) gives three rules:

1. **Do not tune on the test set.** Repeatedly changing a system in response to test feedback turns that feedback into an optimization signal. The slide cites excessive test submissions in the 2015 ImageNet competition as a warning.
2. **Do not cherry-pick runs.** Selecting the luckiest result after several attempts and reporting it as single-attempt performance misrepresents the procedure.
3. **Release the system you evaluated.** A leaderboard-specific variant and a different released implementation do not support the same performance claim unless the distinction is made explicit.

The first two are different problems: tuning adapts the system to test feedback; cherry-picking selects favorable outcomes without faithfully reporting the sampling or aggregation procedure. Both weaken the interpretation of a held-out result. See [evaluation contamination and awareness](../concepts/evaluation-contamination-and-awareness.md).

**Practical extension: repeated runs are not inherently cherry-picking.** Repeating a task can estimate single-attempt success and its uncertainty, as in the slide's four-runs-per-task example. The problem is keeping only the best outcome while labeling it pass@1. State whether the result aggregates independent attempts or credits success whenever any of several attempts succeeds. Those are different measurements.

### A reporting checklist

The [checklist on PDF page 69](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=69) can be read as four questions:

| Quality | What the report should make clear |
| --- | --- |
| **Fair** | Which protocol was followed, and which harness, budget, setting, or access differences were introduced? |
| **Reproducible** | Which model, harness, dataset, and environment versions were evaluated? |
| **Transparent** | How many runs were performed, how were they aggregated, what uncertainty and costs were observed, and which tasks were excluded? |
| **Honest** | Was test feedback kept out of tuning, were runs reported without cherry-picking, and does the released system match the evaluated one? |

### Lecture summary: what a score lets us claim

For a reusable experiment-reporting reference, see [reproducible and honest evaluation](../concepts/reproducible-and-honest-evaluation.md).

The [final summary on PDF page 71](https://web.stanford.edu/class/cs329z/slides/lecture13.pdf#page=71) returns to the need for measurement when improving agents. A benchmark defines the problem statement, environment, and scoring metric; the protocol defines how a system attempts that benchmark. These pieces determine what a reported score measures.

The lecture also emphasizes that no single evaluation covers every capability. A coding result, a web-task result, and a customer-service result provide different evidence. Broad capability claims require a range of benchmarks, not treating one leaderboard as a complete description of the system.

**What to carry forward:** Report the task and protocol alongside the score. Pin the setup, disclose resources and exclusions, quantify variation, and keep the evaluated system distinct from any later changes. A trustworthy score supports a bounded claim about the conditions actually tested.

**Learning check:** You run each task ten times and retain only the most successful outcome, then report pass@1. What is misleading? How would you instead use repeated runs to estimate single-attempt performance? If a higher score costs three times more per task and has overlapping uncertainty intervals, what additional evidence would you request before choosing that system?

## Practice connections

**Practical extension:** These firsthand accounts connect benchmark design questions to domain evaluations; they are not benchmark results from the lecture.

| Course idea | Case and evidence | Question to carry into your own system |
| --- | --- | --- |
| Align the request, environment, and verification rule. | [Extraction scores and changing ground truth](../field-notes/extraction-scores-and-changing-ground-truth.md): expected values depended on different sources and business rules; the proposed review format is untested. | Does your reference answer require information or a convention absent from the agent's task? |
| State what each score covers. | [Testing a non-deterministic agent](../field-notes/testing-non-deterministic-agents.md): call and trace metrics coexist with a missing final-state check, and partial-credit thresholds can admit an incorrect parameter. | What incorrect outcome could still pass your aggregate score, and which separate check would detect it? |

Continue with [Checks and outcomes](../PRACTICE_PATHS.md#checks-and-outcomes).

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture13.pdf
[lecture-video]: https://www.youtube.com/watch?v=_iVIugwpiUI
