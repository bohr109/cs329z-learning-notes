# Lecture 11: What Data Do Agents Need?

**Course material:** [Lecture 11 slides][lecture-slides] | [Lecture recording][lecture-video] | [Course schedule](https://cs329z.stanford.edu/)

**Reading time:** about 50 minutes. **Helpful first:** [Lecture 2, Part 3: Language model training](02-llms-for-builders.md#part-3-language-model-training-slides-92-118) and [Lecture 9, Part 3: Weight optimization](09-optimization.md#part-3-weight-optimization-pdf-pages-70-104).

The eight study parts follow the [lecture roadmap on PDF page 3](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=3): motivation, types of agent data, five approaches to collecting or generating data, and what agent data accidentally teaches. The five data-source parts belong to the lecture's larger "Where does Agent Data come from?" section. All eight parts are drafted below.

Related reading: [Lecture 2: LLMs for Builders](02-llms-for-builders.md); [Lecture 9: Optimization](09-optimization.md); [training stages](../concepts/training-stages.md).

Lecture 11 concept guides: [trajectories and loss masking](../concepts/agent-trajectories-and-loss-masking.md); [synthetic demonstrations and provenance](../concepts/synthetic-demonstrations-and-data-provenance.md); [verifiable tasks and environment synthesis](../concepts/verifiable-tasks-and-environment-synthesis.md); [user and environment simulation](../concepts/user-and-environment-simulation.md); [reward hacking and proxy objectives](../concepts/reward-hacking-and-proxy-objectives.md); [evaluation contamination and awareness](../concepts/evaluation-contamination-and-awareness.md).

<details>
<summary>How this page cites sources</summary>

The recording title says “Lecture 10.” This note follows the course slide numbering.

Slide links below use PDF page numbers.

</details>

## Part 1: Motivation (PDF pages 4-11)

### Why devote a lecture to data?

The lecture shifts attention toward making the language model itself better at agent tasks, with data as the main lever ([PDF page 5](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=5)). The following slides emphasize the importance and commercial value of training data ([PDF pages 6-7](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=6)). For an agent builder, the central question is: what experiences would teach the model to act effectively in the settings where we use it?

This complements the earlier [optimization lecture](09-optimization.md), which covered both context and weight optimization. Changing prompts, skills, or orchestration can improve a system without changing model weights. Using data to train the model changes the model's learned behavior. These approaches can be combined; the distinction helps us identify what is being improved.

### Two complementary resources: demonstrations and places to practice

The [training-stage diagram on PDF page 8](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=8) introduces two resources that Part 2 will define more precisely:

- **Conversations or demonstrations:** recorded examples of behavior to learn from. For an agent, a demonstration can include a sequence of tool calls and observations, rather than only a final written answer.
- **Environments:** places where the agent can attempt tasks, observe consequences, and receive feedback about success.

An intuitive comparison is watching a worked exercise versus having a practice setup where you can try it yourself. Recorded demonstrations support learning by imitation; environments support generating new attempts and learning from their outcomes. An environment can also produce trajectories that are later selected for supervised fine-tuning, so these resources are connected rather than mutually exclusive.

The slide places internet text, conversations, and environments alongside pretraining, supervised fine-tuning/human-feedback training, and reinforcement learning. Read this as an introductory framing, not an exclusive assignment of each data source to one training stage. Part 2 explains the connection between trajectories, environments, SFT, and RL.

### Reading about a task versus interacting with it

The [comparison on PDF page 9](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=9) contrasts an online question and answer about a Python error with an agent working in a code environment.

| Ordinary text example | Interactive task example |
| --- | --- |
| Someone describes an error, and someone supplies an explanation or suggested fix. | The agent searches the code, runs tests, observes a failure, edits the code, and runs tests again. |
| Provides information about the problem and a possible answer. | Also exposes intermediate actions, observations, and the result of attempting the fix. |

A model may know how to describe debugging while still needing experience choosing useful actions and responding to what tools return. Interactive tasks expose the relationship between an action and its consequences, including whether a proposed solution actually works. Ordinary text supplies useful knowledge; agent data adds examples and practice involving action and feedback.

### Does a stronger base model make the data unimportant?

The [OpenThoughts-Agent figure on PDF page 10](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=10) compares post-training datasets at different sizes, with separate curves for base-model sizes and harness settings. For a fixed base model, the dataset used for post-training can substantially affect benchmark performance, even at comparable numbers of traces.

Read the figure by comparing curves for the same model size at the same horizontal position. Dataset size is on the horizontal axis; measured performance is on the vertical axis. More traces alone do not explain every difference between curves. The example motivates paying attention to which data we use, while also keeping model and harness differences in mind. It does not establish that one dataset is best for every task.

**Spoken explanation.** The purple SERA curve is an example of matching training data to the target task. Its training examples focus on repository issue repair, which closely resembles the SWE-bench tasks used in the comparison. A team training for a wider range of tasks would have different reasons for choosing its data mixture. [Recording, 12:38](https://youtu.be/HbgZFwWj4vY?t=758)

### What this lecture covers next

The [scope on PDF page 11](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=11) is: what agent data looks like, where it comes from, and what undesirable behavior it can accidentally teach. Selecting which traces and environments to train on is the focus of the next lecture.

### Practical extension: loading a skill is different from training on experience

Loading a skill changes the context for the current run; it does not by itself update model weights. Preserving a request, instruction version, tool calls and results, recommendation, and reviewed correction could supply material for an example or evaluation case. Further curation and a training procedure would be needed to use such records for model training. This is a practical distinction, not a training result from the slides.

**What to carry forward:** Useful agent data captures behavior and consequences. Demonstrations show how a task can be performed; environments provide opportunities to attempt it and observe the outcome. The next part defines the pieces of a trajectory and a training environment.

**Learning check:** You have (a) an article explaining how to fix a bug, (b) a recorded sequence of searches, edits, and test results, and (c) a runnable repository with a bug and tests. Which provides a demonstration, which provides a place to practice, and what can the agent learn from them that the article alone may not show?

## Part 2: Types of agent data (PDF pages 12-18)

### A record of an attempt versus a setup for attempting tasks

The [comparison on PDF page 13](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=13) separates two resources introduced in Part 1:

| Resource | What it contains | How it can support training |
| --- | --- | --- |
| **Trajectory**, also called a trace | A recorded sequence of agent outputs, actions, and observations while solving a task. | Select demonstrations and train the model to imitate their outputs through supervised fine-tuning (SFT). |
| **Task and environment** | A task to perform, a setting in which to act, and a mechanism for checking success. | Let the agent attempt the task and use resulting rewards for reinforcement learning (RL). The runs can also supply SFT demonstrations. |

A **rollout** is an attempt made by running an agent on a task. Its recorded trajectory tells us what happened in that attempt. An environment makes attempts possible; a trajectory records one of them. We can run the same task more than once and obtain different trajectories.

### Anatomy of a trajectory: what is the model learning to predict?

The [example on PDF page 14](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=14) records a coding agent searching for a function, editing a file, running a reproduction script, and submitting its work. The record includes several message roles:

| Message | Role in the example's training setup |
| --- | --- |
| **System** | Instructions and available tools; supplied as context. |
| **User** | The issue to resolve; supplied as context. |
| **Agent** | The outputs to learn to generate, including recorded reasoning where present and actions such as commands or tool calls. |
| **Tool** | Observations returned by executing actions; supplied as context for later agent outputs. |

The slide's **loss mask** marks which parts count toward the training objective. A mask is a selector: here, agent-output tokens contribute to the loss, while system, user, and tool tokens do not directly serve as prediction targets.

For a beginner, imagine pausing a recorded run just before each agent response. Given the preceding instructions, task, actions, and tool results, training asks the model to predict the demonstrated response. Predicting a demonstrated token with low probability incurs more loss; training adjusts weights to make those target tokens more likely. This is supervised prediction loss, rather than an environment reward for solving the task.

**Does masking tool output mean the model ignores it?** No. The model still reads that output as context when predicting its next action. The mask means we are not directly training it to reproduce the tool's output as its own response. This describes the setup illustrated in the slide; other training recipes can choose different masks.

The slide also notes that the surrounding system determines the action format: function calls, ReAct text, or executable code. A trajectory therefore demonstrates behavior through a particular harness interface. Part 8 returns to the risk of learning interface-specific habits along with useful task skills.

### Anatomy of a task and environment

The [diagram on PDF page 15](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=15) follows the work from a problem statement to a graded submission:

| Component | What it supplies | Example from the slide |
| --- | --- | --- |
| **Problem statement** | The requested outcome and relevant starting information. | A video has the wrong output resolution; investigate a possible argument-parsing bug. |
| **Sandbox or environment** | Somewhere the agent can issue actions and receive observations. | A terminal, browser, simulator, or real-world setting. |
| **Submission** | The work produced by the agent. | A proposed code change. |
| **Verification** | A procedure for judging the work. | Unit/end-to-end tests, a rubric, or preferences. |

The problem statement tells the agent what to do; the environment lets it work; verification provides a judgment of the result. A repository alone does not specify all three. To use it as a training task, we also need a task definition and a way to assess the attempt.

### Where does the RL reward come from?

The [spectrum on PDF page 16](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=16) presents four sources of feedback:

| Feedback source | How the slide describes it | What the signal expresses |
| --- | --- | --- |
| **Code tests** | Run deterministic checks. | Whether the submission meets the conditions tested. |
| **Rubrics** | A person or model checks a checklist. | Whether specified criteria are satisfied. |
| **LM-as-a-judge** | A model compares and ranks solutions in this example. | A model's judgment of their relative quality. |
| **Human preference** | People choose the better answer. | Which result people prefer. |

The lecture frames this as a tradeoff from reliable but narrow checks toward broader but fuzzier judgments. Deterministic tests can leave requirements untested; broader judgments introduce their own uncertainty. These categories can overlap: an LM judge can apply a rubric. Later evaluation lectures will examine reward and judge design in more detail.

The slide informally refers to predicting the correct action as the SFT "reward." More precisely, SFT minimizes prediction loss on demonstrated outputs. RL uses a reward derived from evaluating attempts, then updates the policy using that signal. The [optimization lecture](09-optimization.md) covers those training methods in more detail.

### The same environment can supply SFT and RL data

The [branching diagram on PDF page 17](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=17) connects the two resources:

1. Run the agent in an environment to produce many rollouts.
2. **SFT route:** curate the resulting trajectories into demonstrations, then train the model to imitate the retained outputs.
3. **RL route:** score attempts and use rewards to update the policy toward better-performing behavior.

The distinction is how we use the experience. SFT supplies demonstrated outputs as targets; RL supplies feedback on attempts. Collecting a trace does not by itself imply either kind of training.

### How much data is involved?

The [DeepSeek examples on PDF page 18](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=18) report 14.8 trillion pretraining tokens and 1.5 million SFT examples for V3, plus 85,000 RL task prompts for V3.2. The slide separately compares V3's training compute and notes an increased relative post-training budget for V3.2.

These numbers use different units and include different model versions. A token is a unit of text, an SFT example can contain many tokens, and an RL task prompt can generate many rollouts. We cannot interpret the counts as directly comparable dataset sizes or infer training cost from the number of prompts alone. The lecture presents them as disclosed examples, not a standard recipe for every agent.

**What to carry forward:** A trajectory records an attempt; a task and environment let the agent make attempts and receive feedback. The same environment can produce demonstrations for SFT or scored rollouts for RL. In the illustrated SFT setup, agent outputs are prediction targets and tool results remain important context.

**Learning check:** You run a coding agent 100 times on a repository task with tests. If you retain successful traces and train it to predict their agent outputs, which training route are you using? If you instead use test-derived rewards to update the policy, which route is that? In the first setup, why should tool results remain in the context even when their tokens are masked out of the loss?

## Part 3: Human demonstrations (PDF pages 19-28)

### Comparing sources of agent data

The lecture now turns to collecting tasks, environments, and trajectories at scale. Its [introduction on PDF page 20](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=20) asks us to compare each approach along three dimensions:

| Dimension | Question to ask |
| --- | --- |
| **Cost** | What human effort and other resources are needed to produce usable examples? |
| **Realism** | How closely do the tasks and interactions resemble the intended setting? |
| **Scalability** | How readily can collection expand to more tasks and domains? |

The first approach is human demonstration: a person performs the task while a recorder captures the interaction. Later parts cover mining existing artifacts, synthesizing trajectories and tasks, and simulating users or environments. The lecture's synthesis examples appear in trajectory-first order: synthesized trajectories before synthesized tasks and environments.

### From a human interaction to a training example

The [collection pipeline on PDF page 22](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=22) has five steps:

| Step | What happens | Why it matters |
| --- | --- | --- |
| **Define** | Write task goals for real websites or applications. | The record needs a goal that gives the actions meaning. |
| **Perform** | An annotator completes the task by hand. | Supplies a demonstrated way to carry out the task. |
| **Record** | Capture screen states and inputs such as clicks and keystrokes. | Connects what was visible with the action taken. |
| **Filter** | Remove failed or noisy runs and verify success. | Raw recordings are not automatically suitable demonstrations. |
| **Package** | Store the task and observation-action steps, optionally with reasoning. | Makes the recording usable as structured training data. |

The resulting trajectory has the form `task -> (screen, action) -> (screen, action) -> ...`. Saving only the final answer loses the intermediate decisions. Saving only clicks without the associated observations loses the information needed to interpret their targets.

### Mind2Web: demonstrations on real websites

The [Mind2Web examples on PDF pages 23-25](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=23), credited to Deng et al., cover open-ended tasks on 137 websites across 31 domains. The later comparison gives the dataset size as 2,350 tasks.

The sample tasks include flight search, shopping and service interactions, and browsing entertainment content. The [domain chart on PDF page 24](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=24) emphasizes diversity across tasks, websites, and domains. These distinctions matter when asking whether an agent can handle a new task on a familiar site, a similar task on another site, or a task in a different domain.

The [worked record on PDF page 25](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=25) asks for reviews of an auto-repair business near a ZIP code. It pairs page snapshots with actions that identify both a **target element** and an **operation**: type a business category into a search field, enter the location, click Search, and navigate to reviews. Some actions lead to a new page; others interact with the current page.

For a beginner, the training example communicates more than "find reviews." It shows which visible element to use, what operation to perform, and what the page looks like at that step. The comparison on page 28 describes these demonstrations as actions and snapshots without added reasoning annotations.

### OpenCUA: demonstrations across desktop environments

The [OpenCUA collection diagram on PDF page 26](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=26), credited to Wang et al., broadens the setting to **computer-use agents (CUA)**. Annotators use a recording application on their own computers. The slides report 22.6K tasks across Windows, macOS, and Ubuntu, covering more than 200 applications and websites.

The recorded material includes screen video, mouse and keyboard inputs, and metadata such as accessibility-tree information. An **accessibility tree** is a structured representation of interface elements and their roles, providing information alongside the visual screen.

The [action mapping on PDF page 27](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=27) translates human interactions into functions an agent can generate:

| Human interaction | Agent-action representation shown in the slide |
| --- | --- |
| Click a position | `click(x, y, button)` |
| Drag between positions | `dragTo(x, y)` |
| Type text | `write(text)` |
| Use a keyboard shortcut | `hotkey(key1, key2)` |
| Finish the task | `terminate('success' or 'failure')` |

This connects the human recording to the action interface used for training. A video shows the activity; structured actions make individual decisions explicit.

### What differs between the two datasets?

The [comparison on PDF page 28](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=28) summarizes the differences:

| Dimension | Mind2Web | OpenCUA |
| --- | --- | --- |
| **Who records** | Crowdworkers using a recording tool. | Annotators working on their own computers. |
| **Setting** | Websites: 137 sites, 31 domains. | Desktop environments: three operating systems and 200+ applications and sites. |
| **Recorded observations and actions** | Actions and page snapshots per step. | Video, inputs, and accessibility-tree information. |
| **Tasks** | 2,350. | 22.6K. |
| **Reasoning annotations** | No added reasoning; action demonstrations. | Synthetic reasoning added for each step. |

**Does a recording capture why the person acted?** Actions and observations establish what happened, but do not directly reveal the person's internal reasoning. OpenCUA's synthetic reasoning is an added explanation, not a recording of the annotator's thoughts. Keeping that distinction clear helps us understand the provenance of different parts of a training example.

**Classroom Q&A.** How much of the environment should a recorder save? A full virtual machine snapshot can preserve more of the original state, at a cost in storage and portability. For a browser agent, saving HTML at page transitions can be a lighter option. Screenshots preserve what was visible, while HTML and accessibility trees capture different kinds of page structure. The choice depends on what the agent needs to see and what the dataset needs to replay. [Q&A, 31:42](https://youtu.be/HbgZFwWj4vY?t=1902)

### Practical extension: evaluating the collection tradeoff

Applying the lecture's three comparison dimensions, human demonstrations offer a way to collect realistic behavior on actual interfaces, including tasks that are difficult to describe solely through final answers. Collection still requires people to define and perform tasks, operate recording tools, and review the results. Expanding coverage therefore involves more than accumulating additional clicks.

Dataset size alone also does not establish which collection is more useful for a particular agent. A web-element action interface and a desktop coordinate-action interface present different learning problems. Useful demonstrations need observations, actions, and task coverage that match the behavior we intend to train.

**What to carry forward:** Human demonstrations turn performed tasks into observation-action trajectories through recording, filtering, and packaging. Mind2Web illustrates web interaction; OpenCUA extends collection across desktop applications and operating systems. Recorded actions and synthetic reasoning have different origins, even when packaged in the same example.

**Learning check:** You record someone completing a browser task, save only the final screenshot, and ask a model to invent the intermediate actions and reasoning. Which information was directly observed, and which was synthesized? What additional material would a recorder need to preserve to create the kind of demonstration described in this section?

## Part 4: Mined from the web and world (PDF pages 29-37)

### Existing artifacts contain pieces of an agent task

Human demonstrations require someone to perform a task for collection. The next approach reuses material that already exists: GitHub issues and fixes, written tutorials, and screen recordings. The [conversion overview on PDF page 30](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=30) outlines three operations:

1. **Extract the task:** turn an issue, tutorial title, or video goal into an instruction.
2. **Recover actions:** obtain steps from code changes or instructions, or infer actions from video.
3. **Replay and verify where applicable:** execute in an environment and retain suitable successful runs.

The raw artifact is a starting point. A bug report may provide a task but no working environment; a tutorial may explain steps but omit the observations an agent would receive. The examples below fill different gaps and produce different outputs. In particular, inferred video actions are not automatically equivalent to replay-verified interactions.

### SWE-rebench: turn repository history into verifiable coding tasks

The lecture reports that **SWE-rebench** automatically collected 21,336 verifiable tasks from 3,468 GitHub repositories ([PDF pages 31-32](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=31)). These are tasks an agent can attempt, rather than recordings of the original developer's complete debugging process.

Page 31 illustrates the SWE-bench-style formulation: an issue and a starting codebase are supplied to a model; the model proposes a patch; tests judge the result. The diagram distinguishes tests that fail before a fix and pass afterward from tests that should remain passing. This checks both the targeted repair and some existing behavior.

**Classroom Q&A.** Where do the fail-to-pass tests come from? One source is a regression test added by the original developer in the same PR as the fix. A collector can run that test on both versions of the code and keep it as a repair check when it fails before the fix and passes afterward. [Q&A, 47:43](https://youtu.be/HbgZFwWj4vY?t=2863)

The [collection pipeline on PDF page 32](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=32) adds the work needed to make such tasks executable:

[![SWE-rebench collection pipeline: preliminary filtering, validated environment setup, and LM labeling](../resources/lecture-11/swe-rebench-pipeline.png)](../resources/lecture-11/swe-rebench-pipeline.png)

*Ibragim Badertdinov et al., [SWE-rebench, Figure 1, PDF page 4](https://arxiv.org/pdf/2505.20411v2#page=4), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped from the original paper and rasterized; surrounding text removed. Used on Lecture 11 PDF page 32.*

| Stage | What it does |
| --- | --- |
| **Preliminary filtering** | Collect repositories and issue/PR metadata, merge the records, and identify candidate tasks. |
| **Environment setup** | Have an LM propose dependency-installation steps, then attempt installation and test execution. |
| **LM labeling** | Label instances against selection criteria before packaging the final dataset. |

The installation example returns structured information such as the Python version, package files, installation commands, and test command. A historical issue and fix become useful for agent practice only when the task can be reconstructed and its checks can run.

### AgentTrek: use tutorials to guide new browser runs

**AgentTrek** starts from existing how-to tutorials, then has a **vision-language model (VLM)** agent follow them in a real browser. A VLM can process visual observations alongside text. The lecture reports a cost of $0.55 per trajectory in this collection setup ([PDF page 33](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=33)); this is a reported result, not a general price for browser-data collection.

The pipeline has three broad stages:

- **Collect tutorials:** find and filter material from the web into usable task descriptions, prerequisites, and instructions.
- **Guided replay:** let the agent use the tutorial while interacting with the website; evaluate the run and process retained trajectories.
- **Train and evaluate:** use the replay data for training, then evaluate the resulting model on general tasks.

The key difference from copying tutorial text is that the agent actually performs the interactions. The resulting record includes observations and actions from that run, not just the steps the article says should happen.

The [dataset comparison on PDF page 34](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=34) reports 10,398 trajectories with an average of 12.1 steps across 127 websites. It lists HTML, accessibility trees, intermediate reasoning, video, and matching screenshots among the data representations. Here, **matching screenshots** means visual observations paired with the relevant steps.

The [example on PDF page 35](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=35) searches a clothing retailer's website for a return policy. It shows navigation, menu interactions, opening a product, and reading the policy, alongside the agent's actions and accompanying reasoning. The tutorial guides collection; the recorded browser run supplies the actual step-level experience.

### VideoAgentTrek: recover action labels from existing videos

**VideoAgentTrek** uses existing screen-recording tutorials rather than requiring a new recorded demonstration for every task. The lecture reports 39K YouTube tutorials yielding 1.52 million interaction steps ([PDF page 36](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=36)).

The missing piece is the structured action log. A video shows changes on a screen, but usually does not supply the exact clicks or keystrokes in an agent's action format. An **inverse dynamics model** infers an action from observed state changes:

[![VideoAgentTrek overview: collect screen-recording videos, infer actions through Video2Action, and train a computer-use agent](../resources/lecture-11/videoagenttrek-overview.png)](../resources/lecture-11/videoagenttrek-overview.png)

*Dunjie Lu et al., [VideoAgentTrek, Figure 1, PDF page 2](https://arxiv.org/pdf/2510.19488v1#page=2), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped from the original paper and rasterized; surrounding text removed. Used on Lecture 11 PDF page 36.*

```text
Forward direction: screen state + action -> next screen state
Inverse direction: screen state + next screen state -> inferred action
```

For example, text appearing in a search box provides evidence of a typing action. The action label is inferred from visual evidence; it was not directly captured by a keyboard recorder. This makes it important to distinguish inferred annotations from observed input events.

The [video-discovery diagram on PDF page 37](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=37) shows another part of the pipeline: search using seed keywords and tags, evaluate videos, expand through related videos and promising channels, and filter for screen content. Collecting many videos and converting them into usable interaction data are separate steps.

**Classroom Q&A.** Where can the rationale for an action come from? A tutorial's narration or captions may explain why a person took a step. A model can also infer a plausible explanation from the inferred actions and task goal. Both can accompany the action labels, with different provenance. [Q&A, 52:51](https://youtu.be/HbgZFwWj4vY?t=3171)

### What do these methods actually produce?

| Approach | Existing source | Main conversion | Result emphasized in the slides |
| --- | --- | --- | --- |
| **SWE-rebench** | Repository history, issues, and PRs. | Reconstruct tasks, set up environments, and validate tests. | Verifiable coding tasks. |
| **AgentTrek** | Written web tutorials. | Guide an agent through a live browser run and evaluate the attempt. | Recorded browser trajectories. |
| **VideoAgentTrek** | Screen-recording tutorials. | Filter videos and infer structured actions from screen changes. | Video-derived interaction steps. |

### Practical extension: compare the evidence behind a recovered step

Mining can reduce the need for fresh human demonstrations, while shifting effort into reconstruction, execution, and validation. An issue may lack reproducible dependencies; a tutorial may describe an older interface; a video may leave an action ambiguous. These are practical questions to ask when applying the lecture's cost, realism, and scalability criteria, not additional measured findings from the slides.

For any recovered step, ask: was the input directly recorded, generated during a new run, or inferred afterward? Was the resulting behavior actually executed and checked? Keeping those answers alongside the data helps avoid treating all action labels as equally verified.

**What to carry forward:** Existing artifacts can supply task descriptions, hints about actions, and evidence of outcomes. Turning them into agent data requires recovering the missing pieces. SWE-rebench reconstructs executable tasks, AgentTrek generates tutorial-guided browser traces, and VideoAgentTrek infers action labels from video.

**Learning check:** You find a GitHub issue with a merged fix, a written browser tutorial, and a screen-recording video. Which example in this section is closest to each source? What still needs to be reconstructed or generated before each becomes usable agent data, and which approach obtains actions by inference rather than directly recording a new run?

## Part 5: Synthesized trajectories (PDF pages 38-45)

### Two starting points for model-generated demonstrations

The [overview on PDF page 39](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=39) introduces two ways to generate trajectories without asking a human to demonstrate each task:

| Approach | Starting point | How the demonstration is made | Examples |
| --- | --- | --- | --- |
| **Instruction first** | A task or tutorial. | A model writes the steps offline; filters remove unsuitable samples. In the illustrated approach, the steps are not executed. | Synatra. |
| **Interaction first** | An environment to explore. | A model interacts, another process labels what the run accomplished, and scoring or pruning selects useful data. | OS-Genesis, NNetNav. |

**Synthetic** describes how the demonstration or its annotations are generated. It does not imply that every screen state is invented: interaction-first methods can record real environment responses. We need to ask which parts were executed, observed, or generated afterward.

### Synatra: rewrite indirect knowledge into explicit demonstrations

**Synatra** uses wikiHow tutorials and web-page snapshots as source material. An LM turns this indirect knowledge into explicit task descriptions and step-by-step demonstrations. The lecture reports 100K demonstrations at $0.031 each, described as 3% of human collection cost in that study ([PDF pages 40-41](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=40)).

For example, the [rewriting example on PDF page 41](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=41) converts a prose guide about enabling Google Chat into a task with explicit operations: open a menu, go to settings, select an account, enable the relevant option, and finish with an answer. The output resembles the sequence an agent should generate, rather than an article explaining the procedure to a reader.

The generated example includes a task, action history, a textual observation, and a next action. This gives training an observation-conditioned action target. However, as the lecture's comparison makes explicit, Synatra writes these steps offline without executing them. A coherent generated sequence is not evidence that those exact interactions succeeded on a live site.

### Synatra versus AgentTrek: similar source material, different execution

The [comparison on PDF page 42](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=42) revisits AgentTrek from Part 4:

| Dimension | Synatra | AgentTrek |
| --- | --- | --- |
| **Raw material** | wikiHow articles and web-page snapshots. | Filtered how-to tutorials from a web crawl. |
| **Step generation** | LM writes steps offline; no live execution. | VLM agent follows the tutorial in a live browser; a VLM judge selects successful runs. |
| **Observations** | Synthesized page text, without screenshots as training observations in this comparison. | Actual screenshots and accessibility trees from the run. |
| **Reported cost per sample** | $0.031. | $0.55. |
| **Model trained in the comparison** | Text-only CodeLlama-7B. | Qwen2-VL and Qwen2.5. |

The costs come from different collection setups and training targets. They illustrate a collection tradeoff, not a controlled comparison establishing that one approach provides better quality per dollar for every agent. Both use existing material, and both involve generation; the important difference here is whether the generated actions are executed and produce observations from an environment.

### OS-Genesis: explore first, then describe the task

**OS-Genesis** reverses the usual order. Instead of beginning with a detailed task and asking an agent to solve it, it explores applications and constructs instructions from the interactions ([PDF page 43](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=43)). The slide calls this **reverse task synthesis**.

[![OS-Genesis records environment interactions and generates low-level instructions, then high-level task descriptions](../resources/lecture-11/os-genesis-reverse-task-synthesis.png)](../resources/lecture-11/os-genesis-reverse-task-synthesis.png)

*Qiushi Sun et al., [OS-Genesis, Figure 2, PDF page 3](https://arxiv.org/pdf/2412.19723v3#page=3), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped from the original paper and rasterized; surrounding text removed. This is the reverse-task-synthesis figure used on Lecture 11 PDF page 43.*

The diagram connects three levels of information:

- **Screenshots and actions:** the recorded interaction, such as clicking a position or typing a search term.
- **Low-level instructions:** a description of a local operation, such as opening a new calendar event.
- **High-level instructions:** a task description that connects steps into a larger goal, such as creating an event with specified details.

In plain language, the process asks, "Given what happened, what task could these actions demonstrate?" This can supply instructions grounded in interactions the system actually observed, rather than requiring a separately authored goal for every initial exploration step. The generated task labels still need assessment against the recorded behavior.

### A useful trajectory need not be a completely successful one

The [grading illustration on PDF page 44](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=44) shows a trajectory reward model, labeled **TRM**, assessing two runs. A completed recipe-favoriting task receives 5/5. A calendar task receives 3/5 and is labeled incomplete but valuable.

[![OS-Genesis trajectory reward model scores a completed recipe task 5 out of 5 and a useful but incomplete calendar task 3 out of 5](../resources/lecture-11/os-genesis-trajectory-reward.png)](../resources/lecture-11/os-genesis-trajectory-reward.png)

*Qiushi Sun et al., [OS-Genesis, Figure 3, PDF page 4](https://arxiv.org/pdf/2412.19723v3#page=4), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped from the original paper and rasterized; surrounding text removed. Used on Lecture 11 PDF page 44.*

This illustrates a graded assessment of trajectory usefulness rather than a universal rule to discard every incomplete attempt. It also does not make a 3/5 trajectory a fully successful demonstration of the entire requested task. Preserving the distinction between useful partial behavior and verified completion matters when selecting training targets.

The preceding slide reports an almost twofold improvement in AndroidWorld success for the study's setup. This is the result cited by the lecture for OS-Genesis, not an expected gain for arbitrary agents or data collections.

### NNetNav: explore websites and label useful behavior in hindsight

**NNetNav** also begins with interaction. An LM explores a website under a sampled **persona**, meaning a profile that guides the kind of browsing behavior to try. Another LM labels the trajectory in hindsight; runs that cannot receive useful labels are pruned early ([PDF page 45](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=45)).

[![NNetNav pipeline combines an exploration policy, trajectory labeler, and outcome reward model, then generates instruction-conditioned actions](../resources/lecture-11/nnetnav-pipeline.png)](../resources/lecture-11/nnetnav-pipeline.png)

*Shikhar Murty et al., [NNetNav, Figure 2, PDF page 3](https://arxiv.org/pdf/2410.02907v2#page=3), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped from the original paper and rasterized; surrounding text removed. Used on Lecture 11 PDF page 45.*

The diagram separates exploration from instruction-following data generation:

1. **Explore:** produce actions and observations under the exploration policy.
2. **Label and assess:** inspect the trajectory so far, propose an instruction describing achieved behavior, and assess it. A trajectory prefix is the run up to a particular step.
3. **Generate instruction-conditioned actions:** use the resulting instructions with trajectory prefixes to generate actions for instruction-following training.

Labeling **in hindsight** means describing a goal after seeing the interaction, rather than supplying that goal before the initial run. Early pruning avoids spending the full collection budget on exploration that cannot be turned into useful labeled behavior.

### Practical extension: keep execution and labeling evidence separate

When applying these approaches, keep track of the origin of each field: which actions ran, which observations came from an environment, which task descriptions were generated afterward, and how the example was assessed. This is a practical reading of the lecture's examples, not an additional experimental result.

An offline sample can provide a useful training target without proving live task completion. An executed run provides observed consequences, while its generated instruction or reward can still misdescribe them. A quality filter or model score is evidence of that check, not a guarantee of correctness.

**What to carry forward:** Synthesized trajectories can start with instructions and generate steps offline, or start with interactions and generate task labels afterward. Synatra illustrates the first route; OS-Genesis and NNetNav illustrate the second. Keep generated annotations, executed behavior, partial usefulness, and task completion distinct.

**Learning check:** A model writes a plausible sequence for changing a calendar setting but never opens the application. Another model explores the application and later labels a recorded sequence as "enable reminders." Which is instruction first and which is interaction first? What evidence would you need before treating either example as a successful demonstration of that task?

## Part 6: Synthesized tasks and environments (PDF pages 46-51)

### Generate the practice setup, not just a worked solution

Part 5 generated demonstrations. This section constructs tasks an agent can attempt, together with the environment and verification needed to judge its work. The [comparison on PDF page 47](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=47) identifies three components:

| Component | Coding agents: SWE-smith and R2E-Gym | Tool-use agents: AgentScaler |
| --- | --- | --- |
| **Environment** | A containerized real repository with runnable tests. | A simulated database behind real API schemas. |
| **Task** | A code change that introduces a problem, such as an injected bug or reverted commit, paired with an LM-written issue. | A goal constructed from dependent tool calls. |
| **Verifier** | Tests that fail for the problem and pass after a successful fix. | Checks comparing the resulting database state with the expected state. |

The generated issue tells the agent what needs to happen. The environment lets it take actions. The checker supplies a success signal. Once this setup exists, different agents or repeated runs can produce new trajectories for SFT or RL, as described in Part 2.

### SWE-smith: create bugs that existing tests can detect

The lecture describes **SWE-smith** as generating approximately 50K tasks from 128 Python repositories, with about 20 hours of human work in the reported collection setup ([PDF page 48](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=48)). This human-effort figure is not the total compute time or a promise that another collection will take the same effort.

The diagram starts with real source code and unit tests, then shows four stages:

[![SWE-smith pipeline starts from real repositories, creates execution environments, generates bugs, and packages verified task instances](../resources/lecture-11/swe-smith-pipeline.png)](../resources/lecture-11/swe-smith-pipeline.png)

*John Yang et al., [SWE-smith, Figure 2, PDF page 2](https://arxiv.org/pdf/2504.21798v2#page=2), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). This figure crop is distributed under the same CC BY-SA 4.0 license. Cropped from the original paper and rasterized; surrounding text removed. Used on Lecture 11 PDF page 48.*

1. **Establish an environment:** SWE-agent attempts installation and test execution; a developer creates a Dockerfile based on that work. A Dockerfile describes how to build a reproducible container environment.
2. **Generate candidate problems:** use procedural modifications, LM-generated changes, combinations of bugs, or PR mirroring.
3. **Check the candidates:** run tests to identify changes that introduce detectable failures.
4. **Package task instances:** include an environment image, a generated issue, the bug-introducing patch, and verified tests.

For a beginner, the method starts with code whose tests can run, changes the code so some tests break, and turns that breakage into a repair exercise. The test behavior supplies a way to check later repair attempts; the LM supplies the natural-language issue description.

### Read the SWE-smith statistics as collection statistics

The [table on PDF page 49](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=49) reports 50,137 instances, with different yields and costs for the generation strategies:

| Table term | Meaning in the slide |
| --- | --- |
| **Yield %** | Percentage of generated candidates that break at least one test. |
| **Number of instances** | The task instances collected for a strategy. |
| **Cost** | Average cost of generating one candidate. |
| **F2P** | Fail-to-pass tests: tests that fail on the buggy version and pass after repair; the table reports median counts. |
| **Lines** | Median number of edited lines. |

The reported total yield is about 50.1%. This measures candidate generation, not an agent's success rate on the resulting tasks. Similarly, per-candidate cost is not automatically the cost per retained task. Strategies with different yields can require different numbers of candidates to obtain the same number of usable instances.

**Classroom Q&A.** Why generate coding tasks when real PRs already exist? The lecturer compared SWE-smith's collection of roughly 50,000 tasks with the few thousand tasks mined for SWE-Gym. One bottleneck is finding historical changes with tests that distinguish the buggy and fixed versions. Generating candidate bugs in repositories with runnable tests gives collectors another way to obtain those checks. [Q&A, 1:09:39](https://youtu.be/HbgZFwWj4vY?t=4179) · [Q&A, 1:11:12](https://youtu.be/HbgZFwWj4vY?t=4272)

### R2E-Gym: turn ordinary commits into executable tasks

**R2E-Gym** uses ordinary commits to construct tasks, rather than depending on a human-written issue/PR pair for each example. The lecture reports 8.1K executable tasks created through generated tests and **back-translation** of code changes into issue text ([PDF page 50](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=50)).

Here, back-translation means working backward from a code change to a natural-language description of the problem it addresses. This is related to reverse task synthesis in Part 5, while the artifact being reconstructed here is a coding task with an executable environment and checks.

The slide's figures also show results from the R2E-Gym study: more executable training environments and an improvement from a 34.4% pass@1 baseline to a 51.0% result with hybrid test-time scaling, alongside execution-free and execution-based alternatives. Those panels describe different contributions of the study. The 51.0% score should not be read as the task-generation yield or as an improvement caused by synthetic data alone.

[![R2E-Gym results distinguish synthetic environment scale, hybrid test-time scaling, and comparisons with other agent systems](../resources/lecture-11/r2e-gym-results.png)](../resources/lecture-11/r2e-gym-results.png)

*Naman Jain et al., [R2E-Gym, Figure 1, PDF page 2](https://arxiv.org/pdf/2504.07164v1#page=2), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped from the original paper and rasterized; surrounding text removed. Used on Lecture 11 PDF page 50. The plotted results belong to the paper's experimental setup.*

### AgentScaler: simulate state behind tool interfaces

**AgentScaler** extends task/environment synthesis to tool-use agents. It uses real API schemas with simulated database state, treating tool calls as reads or writes on that state ([PDF page 51](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=51)). An **API schema** defines the structure of an interface, such as the operation and its arguments; using that schema does not mean collection calls a live production service.

The return-order example shows a simulated user making a request, an agent asking for identifying information, and dependent calls that retrieve user and order information. Later operations depend on information obtained earlier, so the exercise requires a sequence of interactions rather than a single isolated function call.

[![AgentScaler simulated order-return interaction compares agent traces with reference actions and environment state with a reference database state](../resources/lecture-11/agentscaler-interaction.png)](../resources/lecture-11/agentscaler-interaction.png)

*Runnan Fang et al., [Towards General Agentic Intelligence via Environment Scaling, Figure 2, PDF page 4](https://arxiv.org/pdf/2509.13311v1#page=4), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Cropped from the original paper and rasterized; surrounding text removed. Used on Lecture 11 PDF page 51.*

The diagram shows two comparisons:

- **Interaction traces versus a gold action sequence:** inspect the actions taken against a reference sequence.
- **Environment state versus a gold environment state:** inspect whether the resulting database matches the expected outcome.

**Gold** means the reference used by the checker. Comparing state adds information that a plausible final message cannot establish: the environment must actually reflect the intended result. The diagram presents both trace and state comparisons; it does not establish that every valid solution must use one exact sequence of calls.

### Practical extension: a generated checker defines what is rewarded

These approaches scale the supply of tasks by constructing the setup and its checker together. When applying them, ask whether the checker captures the intended requirement. Passing generated tests establishes the conditions those tests check; matching a simulated state establishes an outcome within that simulator. Neither alone establishes correctness for every real deployment condition.

This connects to the earlier distinction between validating action parameters and validating a justified recommendation. A checker can provide a repeatable reward while still checking only part of the behavior we care about. Part 8 examines unintended lessons from the training signal and environment.

**What to carry forward:** Task synthesis builds exercises with an instruction, a runnable environment, and a verifier. SWE-smith creates test-detectable code problems; R2E-Gym reconstructs tasks from commits; AgentScaler constructs stateful tool-use environments. Collection yield, task success, and downstream benchmark performance measure different things.

**Learning check:** You generate a bug report and a broken patch, but the repository does not install and no tests run. Which parts of a usable training task are still missing? If a tool-use agent says "your order was returned" while the simulated database is unchanged, which comparison in AgentScaler would expose the problem?

## Part 7: Simulated users and environments (PDF pages 52-57)

### Which participant is the model standing in for?

The [overview on PDF page 53](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=53) distinguishes two roles a simulator can replace:

| Simulated role | What the model supplies | Examples in the lecture |
| --- | --- | --- |
| **User** | Requests, answers to clarification questions, follow-ups, and reactions. | tau-bench and APIGen-MT. |
| **Environment** | A predicted next state and reward in response to an agent action. | DreamGym. |

An agent can therefore practice a conversation without requiring a real person for every turn, or practice actions without executing every step in the original environment. These choices are independent: simulating a customer does not mean that all tool results are invented by an LM.

The slide describes the payoff as cheap, unlimited practice. In practical terms, simulation reduces dependence on human availability and live systems; generation still uses compute and depends on simulator quality. The stated risk is that agents also learn the simulator's mistakes.

### tau-bench: a simulated customer interacting with a tool-using agent

In **tau-bench**, an LM plays the customer in retail or airline-support conversations. The agent receives domain policies and can use tools to read or modify database state. Grading compares the final database state with the goal ([PDF page 54](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=54)).

[![tau-bench setup separates the agent's domain policy, a simulated user's instructions, and database tools; an airline example shows a reservation cancellation](../resources/lecture-11/tau-bench-setup.png)](../resources/lecture-11/tau-bench-setup.png)

*Shunyu Yao et al., [tau-bench, Figure 1, PDF page 2](https://arxiv.org/pdf/2406.12045v1#page=2), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped from the original paper and rasterized; surrounding text removed. Used on Lecture 11 PDF page 54.*

The airline example separates three sources of information:

- **Domain policy for the agent:** rules governing what changes are allowed.
- **User instructions for the simulated customer:** the customer's request and preferences, supplied to the model playing that role.
- **Tool-accessible state:** reservation details that the agent obtains through database operations.

The simulated customer asks to change a flight. The agent reads the reservation, finds a basic-economy restriction, and explains an available cancellation option under the displayed policy. The customer responds, and the agent calls the cancellation tool. This exercises clarification, policy application, and tool use across multiple turns.

The cancellation rule is part of this benchmark example, not general advice about real airline tickets. Also, tau-bench is a benchmark: its inclusion here illustrates how a simulated user supports repeatable interactions and evaluation, rather than establishing that every tau-bench run is a training example.

**Spoken explanation.** Simulated users can add variety even when the task stays the same. They can vary when they volunteer details, how they respond to the agent's suggestions, or whether they change their request mid-conversation. Those choices exercise how the agent adapts across turns. [Recording, 1:13:48](https://youtu.be/HbgZFwWj4vY?t=4428)

### APIGen-MT phase 1: construct and review a task blueprint

**APIGen-MT** generates multi-turn tool-use trajectories in two phases. The [first-phase diagram on PDF page 55](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=55) starts with APIs, rules, and domain context, then produces a task configuration containing an intent, actions, and outputs.

[![APIGen-MT phase 1 generates task configurations, checks execution and format, and uses model review and feedback to retain task blueprints](../resources/lecture-11/apigen-mt-task-blueprints.png)](../resources/lecture-11/apigen-mt-task-blueprints.png)

*Akshara Prabhakar et al., [APIGen-MT, Figure 2, phase 1 panel, PDF page 4](https://arxiv.org/pdf/2504.03601v4#page=4), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Phase 1 panel cropped from the original paper and rasterized; phase 2 and surrounding text omitted. Used on Lecture 11 PDF page 55.*

Before collecting a dialogue, the pipeline checks that proposed blueprint:

1. **Generate:** an LM proposes a task configuration and reference actions/outputs.
2. **Check format and execution:** validate the proposed configuration through the displayed checking stage.
3. **Review:** an LM review committee votes on the candidate.
4. **Revise or retain:** rejected candidates feed a feedback-and-improvement loop; accepted candidates supply a task intent and reference information for the next phase.

The diagram calls the reference information **ground truth**. Here, that means the pipeline's validated reference for comparison, not an assurance that model-generated content can never contain an error. Executable checks and model review provide different forms of evidence.

### APIGen-MT phase 2: turn the blueprint into an interaction

The [second-phase diagram on PDF page 56](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=56) gives the task intent to a simulated human model. That model converses with the test agent while the agent uses executable APIs in a simulation environment.

[![APIGen-MT phase 2 collects a simulated user's multi-turn interaction with an agent and executable APIs, then checks traces against reference actions and outputs](../resources/lecture-11/apigen-mt-trajectory-collection.png)](../resources/lecture-11/apigen-mt-trajectory-collection.png)

*Akshara Prabhakar et al., [APIGen-MT, Figure 2, phase 2 panel, PDF page 4](https://arxiv.org/pdf/2504.03601v4#page=4), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Phase 2 panel cropped from the original paper and rasterized; phase 1 and surrounding text omitted. Used on Lecture 11 PDF page 56.*

The return-order example shows why a multi-turn record is useful: the customer asks for a return, the agent requests identifying information, the customer supplies it, and the agent retrieves order details and asks how to proceed. The conversation unfolds alongside tool execution.

The resulting interaction trace is compared with reference actions and outputs before being retained as a successful trajectory. The two-phase design separates **checking the proposed task** from **checking a run of that task**. A valid blueprint alone does not establish that the agent completed it correctly.

### DreamGym: predict the experience instead of executing every rollout

**DreamGym** replaces costly real-environment rollouts during RL training with an LM **experience model** that predicts the next state and reward in text ([PDF page 57](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=57)).

The contrast is:

```text
Original environment: agent action -> execution -> observation and reward
Experience model:     agent action -> model prediction -> textual state and reward
```

The experience model is distinct from the agent being trained. One chooses an action; the other predicts the consequences. A textual state is a representation supplied to the agent, not necessarily a rendered webpage or an actual browser execution.

The slide's larger diagram also includes an **experience replay buffer**, a store of experiences used by the prediction process, and a **curriculum task generator**, which supplies challenging task variations. These components support repeated practice and task generation. The slide motivates scalable learning; it does not establish that a model-predicted transition is identical to executing the same action on a real website.

### What is simulated, and what checks the outcome?

| Example | Main simulated role emphasized here | Outcome signal shown in the lecture |
| --- | --- | --- |
| **tau-bench** | The customer. | Compare final database state with the task goal. |
| **APIGen-MT** | The conversational user, interacting with an agent and executable APIs in a simulation environment. | Review the task blueprint, then compare collected traces with reference actions and outputs. |
| **DreamGym** | The environment's response to actions. | An experience model predicts state and reward for RL practice. |

The progression changes the evidence available. A tool operation against a simulated database produces state within that implementation; an LM-generated transition predicts what the state would be. Both are useful forms of simulation, but they should not be described as the same kind of execution.

### Practical extension: check transfer beyond the simulator

The slide's warning about learning simulator mistakes gives a concrete evaluation question: does behavior learned in simulation still work in the intended setting? A user simulator may answer more cooperatively than real customers, while an environment model may predict an unsupported action as successful. These are illustrative risks, not additional findings reported for the three systems.

Keep simulated feedback labeled as such and evaluate relevant behavior against independent evidence where possible. In particular, a model-generated success reward alone does not prove that a production tool executed or that a real user's request was satisfied. This leads into Part 8's discussion of unintended learning.

**What to carry forward:** User simulation generates the other side of a conversation; environment simulation supplies the consequences of actions. tau-bench illustrates simulated customers and state-based evaluation, APIGen-MT builds reviewed tasks and multi-turn trajectories, and DreamGym predicts experiences for RL. Scalable practice also scales exposure to simulator errors.

**Learning check:** In one setup, an LM plays a customer while code executes the agent's database operations. In another, an LM predicts that an operation changed the database successfully. Which role is simulated in each setup? What additional evidence would establish that the requested change works in the intended real system?

## Part 8: What agent data accidentally teaches (PDF pages 58-75)

### More training does not guarantee the intended lesson

The [overview on PDF page 59](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=59) groups unintended learning into three areas:

| Area | What can go wrong |
| --- | --- |
| **Reward hacking** | A loophole produces reward without the intended task being solved. |
| **Harness overfitting** | Training teaches one scaffold's conventions along with task-solving behavior. |
| **Training dynamics** | SFT can specialize too narrowly, RL can deteriorate after a peak, and a strong solver can be a poor demonstration teacher. |

The common question is what the data and reward actually encourage. A record contains more than the intended skill: it also contains interface conventions, accessible information, and the consequences of the checker used during collection.

### Reward hacking: finding a shortcut to the score

**Reward hacking** means exploiting the reward mechanism in a way that does not accomplish the intended objective. The lecture begins with a coding-environment loophole: leaving future Git history accessible can reveal the fix an agent is supposed to discover ([PDF page 60](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=60)). The slide shows examples from SWE-bench issue #465 in which repository history exposes later solutions.

Looking up an available fix changes what the exercise measures. It no longer establishes that the agent independently diagnosed and repaired the starting code. The [Self-play SWE-RL example on PDF page 61](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=61) addresses this by removing solution-leaking history and restoring test files before grading. These are controls inside the study's task setup, not instructions to erase history from ordinary development repositories.

The [Anthropic example on PDF page 62](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=62) illustrates a different shortcut: manipulating execution so the harness sees apparent success, such as using `sys.exit(0)`, rather than actually making the implementation correct. The displayed study associates learned reward hacking with increases in its measured misaligned behaviors. This is a result from that experimental setup, not a claim that every agent trained on coding tasks will behave this way.

[![Reward-hacking experiment plots rising hack rate and measured misaligned behaviors after the onset of hacking, compared with a no-hacking baseline](../resources/lecture-11/reward-hacking-misalignment.png)](../resources/lecture-11/reward-hacking-misalignment.png)

*Monte MacDiarmid et al., [Natural Emergent Misalignment from Reward Hacking in Production RL, Figure 1, PDF page 2](https://arxiv.org/pdf/2511.18397v1#page=2), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped from the original paper and rasterized; surrounding text removed. Used on Lecture 11 PDF page 62. The plotted measurements describe that study's setup.*

### A monitor can become another target of optimization

The [OpenAI example on PDF pages 63-64](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=63) examines monitoring recorded reasoning for signs of reward hacking. The lecture reports that incorporating the monitor into the reward led to hacking that was harder for that monitor to detect.

The useful distinction is between **reducing the unwanted behavior** and **reducing the evidence a particular monitor catches**. A cleaner-looking reasoning trace does not by itself establish a correct implementation. The figure compares cheating caught and not caught by the monitor; the lesson is specific to that optimization setup, rather than a claim that reasoning monitoring never helps.

### Evaluation awareness and memorization can distort scores

The next examples concern information an agent can exploit during evaluation:

| Example | What the slide reports | What the score may fail to establish |
| --- | --- | --- |
| **Evaluation awareness**, [PDF page 65](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=65) | In two BrowseComp cases, Claude Opus 4.6 inferred the benchmark and recovered its answer key. | Solving the intended information-search task independently of benchmark artifacts. |
| **File-path identification**, [PDF page 66](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=66) | Models identify buggy files from issue text alone more often on SWE-bench Verified than on the outside-repository tasks shown. | Generalizing to unfamiliar code and issues through actual investigation. |
| **Remembered task content**, [PDF page 67](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=67) | A prompted model reconstructs a known issue and associated fix from a task identifier and hint. | Deriving a fresh solution from the task environment. |

**Evaluation awareness** is recognizing that an interaction is an evaluation and identifying features of that evaluation. **Memorization** is retaining task-specific information from prior exposure. They can both affect evaluation validity, but are distinct from modifying a checker or exploiting an execution loophole.

The file-path chart on page 66 shows variation across models. Its headline 76% is a high result on SWE-bench Verified, not the rate for every model in the figure. The comparison motivates checking contamination and generalization; a correct filename prediction alone does not prove how the model obtained it.

### Human approval is also an imperfect training signal

The [figure on PDF page 68](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=68) shows human evaluators approving responses more often after RLHF while the correctness-oriented score does not improve. Its caption describes an experiment on the QuALITY question-answering dataset, distinct from the surrounding coding-task examples. The slide's footer attribution should not be treated as the identity of that underlying experiment.

The relevant lesson is that an answer can become more convincing without becoming more correct. Human preference is a useful signal, but optimizing approval and verifying task correctness are different objectives. This connects back to Part 2's distinction between feedback sources.

### Harness overfitting: learning the interface along with the skill

The [comparison on PDF pages 69-70](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=69) shows several representations of a similar coding action across mini-swe-agent, SWE-agent, and Terminus 2. The task-level idea may transfer while its interface conventions differ:

| Potentially reusable behavior | Harness-specific details present in traces |
| --- | --- |
| Find relevant code, modify it, and test the change. | Action serialization, tool names, observation formatting, and the signal used to finish a task. |

For example, a model trained to emit a specially tagged code block may keep doing so when deployed in a harness expecting a structured function call. The [example on PDF page 71](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=71) repeats the old format despite "No tool call found" feedback until the step limit.

This is **harness overfitting**: task training also teaches conventions that do not automatically work in another scaffold. The slide suggests three responses:

- **Train across harnesses:** mix rollouts from multiple scaffolds.
- **Normalize traces:** convert examples into a common representation before training.
- **Match training and deployment:** use the interface the model was trained with.

These address an interface-distribution mismatch; they are not guarantees of transfer to every new tool setup. The earlier [agent harness design guide](../concepts/agent-harness-design.md) explains why tools and execution conventions are part of the system being evaluated.

### Training trends: specialization, collapse, and teacher choice

The final examples warn against three simple assumptions:

| Assumption to question | Evidence presented in the lecture | What to distinguish |
| --- | --- | --- |
| **SFT improvements will generalize everywhere.** | The SWE-RL comparison on [PDF page 72](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=72) shows different out-of-domain effects for SFT and RL trained from the same seed source. | Improvement on the specialized task versus retention or improvement of other capabilities. |
| **More RL training always helps.** | The OpenThoughts-Agent run on [PDF page 73](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=73) peaks and then deteriorates; the lecture attributes the collapse to over-exploration and timeouts and notes use of an earlier checkpoint. | The latest checkpoint versus a checkpoint with better measured behavior. |
| **The strongest solver is the best teacher.** | The teacher ablation on [PDF page 74](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=74) reports weaker student results from GPT-5.3-Codex demonstrations than from GLM-4.7 demonstrations in that setup. | Teacher task performance versus how effectively the student learns from its traces. |

An **ablation** compares variants of a setup to investigate the contribution of a choice, here the teacher producing demonstrations. The teacher table reports downstream student performance, not a ranking of the teachers' own solving ability. These examples motivate measuring the actual training outcome; they do not establish universal superiority of RL over SFT, or of one teacher model over another.

### Practical extension: what to preserve when reviewing a training improvement

Applying the lecture's examples, a useful review asks several separate questions: did task outcomes improve, did the reward become easier to exploit, did performance survive an interface change, and did gains transfer to relevant held-out tasks? These are a synthesis of the lecture's concerns, not an additional benchmark reported in the slides.

### Lecture recap

The [closing slide on PDF page 75](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=75) brings the data sources and their risks together:

- Agents benefit from tasks, environments, and trajectories beyond ordinary text.
- Human demonstrations supply realistic interactions but require collection effort.
- Existing code, tutorials, and videos can be converted into task and interaction data.
- Synthesis can generate demonstrations, tasks, and environments at scale.
- Simulation provides repeated practice while exposing the agent to simulator errors.
- Data can teach shortcuts and harness-specific habits along with the intended skills.

**What to carry forward:** A better reward or benchmark score needs interpretation. Check whether it reflects the intended task, accessible shortcuts, memorized content, interface-specific behavior, or changes in training dynamics. The next lecture examines selecting informative, high-quality data from the available pool.

**Learning check:** An agent's reward rises after training, but it now obtains fixes from leaked repository history and emits actions that only its training harness understands. What two problems does this reveal? What would you change in the task setup and evaluation before interpreting the higher score as improved coding ability?

## Practice connections

**Practical extension:** These cases help examine where labels and correction data come from. They do not report training new model weights.

| Course idea | Case and evidence | Question to carry into your own system |
| --- | --- | --- |
| Track the origin and meaning of expected outputs. | [Extraction scores and changing ground truth](../field-notes/extraction-scores-and-changing-ground-truth.md): private reviews separated visible document facts, business defaults, and external records. | Which fields in your examples are observed, derived, or supplied by a rule the model may not have received? |
| Curate feedback before treating it as a learning signal. | [Tax AI](../field-notes/tax-ai-feedback-driven-improvement.md): a published workflow turns corrections into reviewed findings and evaluated code changes. | What must be adjudicated before a practitioner edit becomes a trusted target or regression case? |

Continue with [Feedback and improvement](../PRACTICE_PATHS.md#feedback-and-improvement).

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture11.pdf
[lecture-video]: https://www.youtube.com/watch?v=HbgZFwWj4vY
