# Lecture 19: Proactive Agents

**Course material:** [Lecture 19 slides][lecture-slides] | [Lecture recording][lecture-video] | [Course schedule](https://cs329z.stanford.edu/)

The recording title says "Lecture 16." This note follows the course slide numbering.

**Reading time:** about 20 minutes. **Helpful first:** [Lecture 7: Agent Memory Architectures](07-agent-memory-architectures.md).

The [overview on PDF page 3](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=3) organizes the lecture into six parts: why proactive agents now, perceive, model, predict, act, and privacy and open questions. The lecture asks how an agent can use context to decide when to help and how we can evaluate that decision.

Some points come from what the lecturer said rather than from the slides. These cite the [lecture recording][lecture-video] with a timestamp link, such as "recording, 27:08". A citation marks where the cited stretch of speech begins, and the passage follows the lecturer from there until another citation appears; a phrase quoted from the lecturer carries its own citation. Each timestamp is the start of an automatic caption line (lines start about 8 seconds apart, and never more than 13), so the stretch begins within 13 seconds after the linked time. Because the captions are machine-generated and contain recognition errors, spoken content is paraphrased, and only short, unambiguous phrases are quoted. The lecturer's opinions and hedged remarks are attributed as such, not presented as reported findings.

Related reading: [Lecture 7: Agent Memory Architectures](07-agent-memory-architectures.md), [appropriate use of personal memory](../concepts/appropriate-use-of-personal-memory.md), and [tool interfaces and execution boundaries](../concepts/tool-interfaces-and-execution-boundaries.md).

<details>
<summary>How this page cites sources</summary>

Slide links use PDF page numbers.

</details>

## Part 1: Why proactive agents now? (PDF pages 4-13)

### Why the lecture returns to this idea now

The [motivation on PDF pages 4-5](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=4) combines several changes. Models can infer more from incomplete requests and handle longer tasks. Cheaper background calls make periodic checks more practical. Tools and MCP connections provide access to sources such as calendars, email, and files, while memory carries useful context across sessions.

**Spoken example: the question the lecture opens with.** The lecturer introduces proactive agents as agents that can start helping before you ask ([recording, 0:05](https://youtu.be/qGPH0rxoBwE?t=5)). The opening case is having a talk tomorrow with the slides still unfinished: what would an agent need to know before it could offer help? The lecture then follows a system from what it perceives, to what it learns about the user, to what it predicts and what actions it takes.

**Spoken explanation: a question to ask of each product.** [PDF page 4](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=4) lists personal and proactive agent products from 2026, from the open-source OpenClaw to assistants that companies build into their products. The lecturer suggests asking of each one, as the lecture goes on, what it can notice, observe, or do on its own before you give it a task ([recording, 1:10](https://youtu.be/qGPH0rxoBwE?t=70)); some are more proactive and some more reactive.

### What changes when the agent initiates the interaction?

On [PDF pages 6-7](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=6), a reactive agent waits for a request. A proactive agent uses observations and what it knows about the user to identify a possible need and initiate help. Both can use the same tools. The difference in the slide's example is who initiates the task.

**Spoken clarification: the key difference.** The lecturer takes the distinction one step beyond who initiates ([recording, 2:48](https://youtu.be/qGPH0rxoBwE?t=168)): in the lecturer's words, a reactive system carries a limited model of you, while a proactive one maintains a model of you that evolves as you take different actions on your computer. The lecturer states the key difference as whether the agent has a good model of you and knows when to chime in to help.

The meeting example on page 7 begins with the same email in both cases. With the reactive agent, the user asks for the meeting to be scheduled. With the proactive agent, the email prompts the agent to offer help first. The user still confirms before the agent schedules the meeting. This separates noticing an opportunity, offering help, and having permission to act.

[PDF page 8](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=8) describes the potential benefits: less prompting, more productive assistance, and work that can happen asynchronously. The same design also asks the agent to choose when its help is worth the user's attention.

**Spoken explanation: what the prompting burden is.** The lecturer says a key challenge today is that users have to know everything ([recording, 4:23](https://youtu.be/qGPH0rxoBwE?t=263)): what questions to ask the agent and what context is appropriate to bring to it. That is a lot of burden on the user, and it is what proactive agents are meant to reduce. For asynchronous work, the lecturer describes the OpenAI app shown on the slide (the slide labels it ChatGPT Pulse) as preparing things for you, showing them when you have time, and taking your feedback on what to look for the next day ([recording, 5:06](https://youtu.be/qGPH0rxoBwE?t=306)).

The chart measures the percentage of subtasks completed correctly across four programming tasks. The different suggestion designs help by different amounts across tasks, so the measured productivity gain depends on the task and how the assistant offers help.

[![Bar charts comparing the percentage of subtasks completed with baseline chat and three proactive assistant designs across four programming tasks](../resources/lecture-19/proactive-coding-productivity.svg)](../resources/lecture-19/proactive-coding-productivity.svg)

*Valerie Chen et al., [Need Help? Designing Proactive AI Assistants for Programming, Figure 4](https://arxiv.org/html/2410.04596v2#S6.F4), shown on Lecture 19 PDF page 8. Reused under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). A white background was added for dark-mode readability.*

### What earlier systems tried to model

| Research direction | What it contributes |
| --- | --- |
| [User models, PDF page 9](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=9) | The lecture pairs the Good Regulator theorem with Finin's GUMS example. A representation of what the user knows or wants can help a system interpret requests, decide what to ask, and offer relevant advice. |
| [GOMS and KLM, PDF page 10](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=10) | GOMS describes goals, operators, methods, and selection rules. It helps explain how an expert chooses a method to complete a task. The Keystroke-Level Model estimates execution time from low-level steps such as keystrokes. |
| [Interface agents, PDF page 11](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=11) | The calendar agent learns from past responses to invitations and uses its confidence to decide whether to make a suggestion or automate an action. |
| [Mixed-initiative systems, PDF pages 12-13](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=12) | The user and system can each take the initiative. The system considers uncertainty about the user's goal, the value of helping, and the cost of an ill-timed or mistaken action. |

**Spoken example: how the lecturer reads the earlier systems.** For user models, the lecturer's example is explaining something to someone ([recording, 5:53](https://youtu.be/qGPH0rxoBwE?t=353)): what they already know should change how you interact with them. The lecturer describes the idea behind interface agents as closely related to today's screen-recording agents ([recording, 6:46](https://youtu.be/qGPH0rxoBwE?t=406)). It asks what would happen if an AI could learn by watching what you do on your computer: if you handle a certain kind of task over and over, it learns the pattern, and it then has to decide how confident it is before suggesting an action.

### When is the evidence strong enough to help?

The [mixed-initiative diagram on PDF page 12](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=12) considers four outcomes: the agent acts or waits, and the user either has the inferred goal or does not. The horizontal axis is the estimated probability that the user has the goal given the available evidence. The two lines compare the expected value of acting and waiting. Where they cross, the preferred choice changes for the costs and benefits assumed in the diagram.

A costly mistake can make it worthwhile to ask a short question before doing anything. Page 13 also emphasizes letting users invoke or stop automation directly and refining results together. Part 3 returns to this reasoning when GUMBO decides whether to interrupt. [Horvitz, Principles of Mixed-Initiative User Interfaces](https://www.microsoft.com/en-us/research/publication/principles-mixed-initiative-user-interfaces/)

**Spoken explanation: what the twelve principles have in common.** The lecturer does not enumerate the principles on page 13 but points out how many of them are about uncertainty ([recording, 8:51](https://youtu.be/qGPH0rxoBwE?t=531)): the system should reason about whether it knows the user, scope its help accordingly, and choose what kind of action to take. The last few are about learning and social behavior. The lecturer gives this history because many recent problems are closely related to this kind of proactive personal agent, and adds that, under a broad definition of agent, recommendation systems for TV, movies, music, and friends belong to the same space to some extent.

Related concept: [Mixed-initiative interaction and interruption timing](../concepts/mixed-initiative-interaction-and-interruption-timing.md).

**What to carry forward:** Proactivity changes who initiates help. A useful agent still needs evidence of the user's goal and a way to weigh the benefit of helping against interruption and the cost of a wrong guess.

**Learning check:** An email proposes a meeting time, and the user's calendar is free. What does the email establish? What would the agent still need to know before offering help or creating an event?

## Part 2: Perceive - the always-on loop (PDF pages 15-20)

### Separate what the agent observes from what wakes it

[PDF pages 15-16](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=15) introduce four jobs. The agent **perceives** user activity, **models** preferences and goals from those observations, **predicts** what the user may need next, and **acts** when help is warranted.

**Spoken caveat: prediction is optional.** The lecturer presents the four steps as their own way of organizing the topic ([recording, 10:05](https://youtu.be/qGPH0rxoBwE?t=605)), not necessarily the best framework for proactive agents but a clean one, and says the predict step is somewhat optional: perceive, model, and act can still work without it. Later the lecturer repeats that not every proactive agent has an explicit prediction stage, and that triggers and other kinds of goals work too ([recording, 30:20](https://youtu.be/qGPH0rxoBwE?t=1820)). The reason given for studying prediction anyway is that a good next-action predictor is a general approach that does not need rules written for specific cases, as earlier agents did.

A **trigger** starts a run, such as an incoming event or a timer becoming due. An **observation** gives the run evidence about the user or environment, such as screen activity or calendar state. An incoming message can do both. Other observations can wait until a run needs them. The **interrupt gate** decides whether the agent should surface help and when. Feedback from an accepted or rejected suggestion can inform later runs.

**Spoken explanation: three additions to the course's agent figure.** The lecturer starts from the figure of agent components that recurs through the course ([recording, 11:20](https://youtu.be/qGPH0rxoBwE?t=680)): an LLM core, tools, agent actions, the environment, memory, and planning and reasoning. A proactive agent adds three things to it: a trigger, an interrupt gate, and feedback. The lecturer calls the result a very simple conceptual visualization.

![A trigger wakes the agent; it perceives the user, models them, and optionally predicts what they need. An interrupt gate decides whether to speak up: if not, the agent stays quiet; if so, it acts and the user accepts or rejects the help. That feedback updates the user model. Trigger, interrupt gate, and feedback are highlighted as the proactive additions.](../resources/lecture-19/proactive-agent-parts.svg)

*Drawn for this guide from the four steps on [PDF page 15](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=15) and the components on [PDF page 16](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=16). The slides list the parts without connecting them; the arrangement is this guide's.*

### OpenClaw separates the gateway from model execution

The [example on PDF page 17](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=17) puts the chat app on the user's phone, the OpenClaw gateway on a home Mac mini, and inference behind a cloud API. The gateway receives messages and runs integrations on the host. It requests model inference when work arrives and sends the reply back to the chat app. The gateway can stay available between calls.

**Spoken explanation: why a Mac mini, and where the risk is.** The lecturer notes that many people run the gateway on a Mac mini because the agent can then read local files and control apps on that machine ([recording, 13:44](https://youtu.be/qGPH0rxoBwE?t=824)). In the lecturer's view, this is also where the risk is, and the lecturer points back to earlier examples in the course about information access control involving OpenClaw.

[PDF page 18](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=18) shows a related setup with an always-on CPU host and on-demand GPU inference. The slide also separates the parts of an agent configuration. **Instructions** define the job and its limits, **skills** give procedures to follow, **plugins and MCP** connect tools and services, and **automations** can start work without a fresh chat request.

**Spoken explanation: the wake proxy.** The lecturer stresses that scheduling jobs is very important for a proactive agent ([recording, 14:41](https://youtu.be/qGPH0rxoBwE?t=881)) and describes the deployment as a gateway that stays on the CPU and wakes the GPU only when model inference is needed. The lecturer calls the component between the two, the wake proxy, a very important concept: in the lecturer's description, it keeps the GPU asleep for a status check and wakes the agent when a new message or event arrives, acting as a controller for when to wake the GPU. The [post the slide cites](https://huggingface.co/blog/chansung/openclaw-on-demand) is more specific: it describes the wake proxy as an OpenAI-compatible provider that owns the GPU lifecycle, answering model discovery from static configuration without waking the GPU, so that only a chat completion request starts it.

### One brief run in an ongoing cycle

[PDF pages 19-20](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=19) use Anthropic's architecture to show how the system stays available across many short runs.

| Component | What it does |
| --- | --- |
| **Timers** | Schedule a one-time follow-up or recurring job. When one is due, the scheduler adds an event to the inbox. |
| **Event inbox** | Holds incoming work until a worker picks it up and starts or resumes a session. |
| **Memory** | Carries user instructions, prior observations, or task progress across runs. The run reads relevant state and can save what it learned. |
| **Permissions** | Check tool calls during a run. A consequential action may need approval before it can proceed. |
| **Outbox** | Holds updates or requests for delivery to the user. A run can finish silently. If it asks for input, the reply can arrive as a new event. |

A **run** is one stretch of work. A **session** holds the conversation and tool history and can span several runs. If a run needs the user's approval, it can save its state and end. When the answer arrives, another run can resume that session. See [Anthropic's architecture guide](https://claude.com/resources/articles/building-always-on-agents) and [durable execution and retries](../concepts/durable-execution-and-retries.md).

![What starts a run: timers fire later into the event inbox, which starts or resumes a run in a session. What a run works with: it reads and writes memory, each tool call is checked against permissions, and it can set a follow-up timer. What leaves a run: it sends to the outbox or says nothing; the outbox reaches the user, whose answer returns to the inbox as an event.](../resources/lecture-19/always-on-run-cycle.svg)

*Redrawn from the diagram on [PDF page 20](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=20), from Anthropic's [guide to building always-on agents](https://claude.com/resources/articles/building-always-on-agents).*

**Spoken explanation: permissions and the outbox.** The lecturer describes an always-on agent as mostly waiting or sleeping ([recording, 15:44](https://youtu.be/qGPH0rxoBwE?t=944)): when an event arrives, it starts a session, does a short run, writes back what it needs to carry to the next session, and goes back to sleep. The lecturer singles out permissions and the outbox as the two parts that need extra design, since they cover what the agent may do when no one is watching and how its work gets back to you. The lecturer warns that an always-on agent without appropriate permission control can end up with high-stakes, consequential risks.

Related concept: [Always-on agent architecture](../concepts/always-on-agent-architecture.md).

**What to carry forward:** Always-on availability comes from the components that receive events, schedule work, and preserve state between runs. Starting a run gives the agent a chance to inspect an event. Whether to notify the user or take action is a separate decision.

**Learning check:** A scheduled run notices a calendar conflict and proposes moving a meeting. What started the run? What evidence suggests a conflict? If the agent needs approval to move the meeting, what should it save so it can pick up where it left off when the user replies?

## Part 3: Model - learning the user (PDF pages 22-29)

### From an observation to a proposition about the user

[PDF page 22](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=22) compares OpenClaw and Anthropic's event-driven setup with the **General User Model (GUM)**. This example uses activity on the user's screen as input and represents what it learns as natural-language propositions, each with a confidence estimate.

[PDF pages 23-24](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=23) show why these layers matter. A recipe page on screen is an **observation**. Any conclusion about the user's food preferences would be an **inference**. In the talk example, a message asking for slides provides evidence that preparation may still be underway. The user model proposes that the speaker put off working on the slides, and a separate assistant uses that proposition to draft a suggestion. The message itself does not establish why the slides are outstanding. See [observations and inferred memories](../concepts/observations-and-inferred-memories.md).

**Spoken example: one observation, several readings.** The video on page 23 shows a user watching ice cream recipes online ([recording, 19:02](https://youtu.be/qGPH0rxoBwE?t=1142)). The lecturer says this could mean the user is very interested in ice cream, is learning to cook, or is just browsing something at random, and the model's proposition for the clip is that the user enjoys eating ice cream and viewing ice cream recipes, with a confidence of 0.8. The lecturer then shows propositions the model generated about the lecturer from their own computer use ([recording, 19:55](https://youtu.be/qGPH0rxoBwE?t=1195)), with confidence that varies: being nervous about teaching a course next quarter at 0.4, and a regular early wake-up time at 0.9.

### How GUM updates its model

| Stage | What it does |
| --- | --- |
| **Observe and audit** | Transcribe what happened on screen and assess whether the information is appropriate to use in context. The slide illustrates screening out sensitive financial information. |
| **Propose** | Form candidate propositions about the user and estimate confidence in them. |
| **Retrieve** | Find related propositions already in memory. |
| **Revise** | Skip, merge, or update propositions and confidence as new evidence arrives. |

The [example on PDF page 25](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=25) shows confidence rising for some propositions and falling for others, with overlapping propositions merged. Retrieval gives the system a chance to reconcile new evidence with earlier inferences. The privacy audit is part of this design. The paper reports that some propositions still violated participants' privacy expectations. [GUM paper, §§5 and 7](https://arxiv.org/html/2505.10831)

### GUMBO decides whether a suggestion is worth an interruption

In the [example on PDF page 26](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=26), **GUMBO** uses propositions from GUM to generate suggestions. It prepares a draft message about getting help with slides and leaves sending it to the user. Confidence that a proposition is true and confidence that a particular suggestion will help are separate estimates.

**Spoken explanation: why the suggestion is not "make the slides".** In the lecturer's telling, the message asking where the slides are is what triggers the agent ([recording, 20:34](https://youtu.be/qGPH0rxoBwE?t=1234)), and the model knows the lecturer is in PowerPoint and not making progress. The lecturer calls the suggestion very proactive because, instead of offering to make the slides, it reflects how this user actually gets slides done: in the lecturer's account, a student often prepares them, so the agent drafts a message to that student.

**Spoken example: Clippy.** The lecturer asks who remembers Clippy ([recording, 22:42](https://youtu.be/qGPH0rxoBwE?t=1362)) and describes it as an early system largely inspired by this mixed-initiative line of work, calling it pretty ahead of its time. Horvitz's [Lumière project page](https://erichorvitz.com/lum.htm) makes the link more specific: the Office Assistant, the feature Clippy appeared in, was based in spirit on the Lumière project and earlier research on Bayesian user modeling, while the Office team used a relatively simple rule-based system to bring the assistant to the foreground.

The [decision rule on PDF page 27](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=27) compares the expected utility of interrupting with that of staying quiet. Let `p` be the estimated probability that the suggestion is useful:

| Choice | If the suggestion would be useful | If it would be unhelpful |
| --- | --- | --- |
| **Interrupt** | Gain benefit `B`, weighted by `p`. | Pay the cost of a false positive, weighted by `1 - p`. |
| **Stay quiet** | Pay the cost of a missed opportunity, weighted by `p`. | No cost in the slide's model. |

Suggest only when the expected utility of interrupting is higher. A distracting interruption raises the cost of a false positive. A time-sensitive opportunity raises the cost of staying quiet. That is why the same estimated probability can lead to different decisions.

![Expected utility against confidence P(τ). Staying quiet falls slowly from 0; interrupting rises steeply. With example costs, the lines cross at P = 0.4. When the false-positive cost triples, the interrupt line drops and the crossing moves to about 0.67.](../resources/lecture-19/interrupt-decision.svg)

*Drawn for this guide from the decision rule on [PDF page 27](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=27). The values of B, C_FP and C_FN are examples, not from the lecture; the threshold formula follows from the rule.*

**Spoken explanation: where the numbers in the rule come from.** The lecturer says the rule turns a fuzzy problem into something that can be quantified at each decision point ([recording, 24:28](https://youtu.be/qGPH0rxoBwE?t=1468)), and that the idea goes back a long way. In the lecturer's account, systems built over roughly the last ten years needed a separate model with feature engineering for each quantity (the probability, the benefit, the cost of a false positive), and combining them suffered from cascading, compounding errors. What is new, the lecturer says, is that with a local user model you can ask the user model itself for these values. The [GUM paper (§4.3.2)](https://arxiv.org/html/2505.10831#S4.SS3.SSS2) does this: it elicits the costs and benefits with a prompt conditioned on the GUM's propositions, with no further training. It also adds a rate limit, because it found that suggestions would occasionally still pour through the decision boundary.

### Evaluate the inference and the help separately

The [calibration plot on PDF page 28](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=28) compares confidence in the propositions with how often participants judged them correct. The email evaluation used 3,600 emails from 18 participants and reported 76.2% proposition accuracy after rounding. Most points lie above the diagonal, meaning the propositions at those confidence levels were correct more often than the model's confidence suggested.

**Spoken explanation: why underconfidence is acceptable.** The lecturer reads the calibration as staying a little conservative and says that is acceptable ([recording, 26:02](https://youtu.be/qGPH0rxoBwE?t=1562)), because you want the model to state only propositions about you that it is confident in, and you do not want it to be badly calibrated. The [GUM paper (§6.4)](https://arxiv.org/html/2505.10831#S6.SS4) agrees: it says almost all of the calibration error comes from underconfidence, and that underconfident is preferable to overconfident in this setting.

[PDF page 29](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=29) asks a different question about GUMBO's suggestions. The slide reports 46% rated at least 5 and 10% rated 7 on a seven-point scale. These are usefulness ratings from a small field study of five participants over five days. They describe the suggestions evaluated in that study. [GUM paper, §8](https://arxiv.org/html/2505.10831#S8)

**Spoken example: the moving plan.** The lecturer notes that, unlike the result tables shown elsewhere in the course, this study is read qualitatively, by looking at how people used the system ([recording, 26:27](https://youtu.be/qGPH0rxoBwE?t=1587)). The example the lecturer dwells on is a participant who was planning a move ([recording, 27:08](https://youtu.be/qGPH0rxoBwE?t=1628)). In the [GUM paper (§8.3)](https://arxiv.org/html/2505.10831#S8.SS3), participant P1 reports that the system knew their budget, where they were moving, and that they were worried about the move; it worked backward from the move-in date, planned a schedule, and identified moving services, although half of the conversation it drew on was not in English. The lecturer's reflection is that with a reactive agent the user would have to spell all of this out (destination, budget, dates) in a form the assistant can use, and many of us do not have a clear idea of what needs preparing. If the model can work this out in the background and offer it as a suggestion, the lecturer says, that is probably "a magic moment" ([recording, 28:11](https://youtu.be/qGPH0rxoBwE?t=1691)).

**Classroom Q&A: what happens when propositions go out of date or conflict?** A student raises the memory problem ([recording, 28:25](https://youtu.be/qGPH0rxoBwE?t=1705)); the wording is partly garbled in the captions, and the lecturer restates it: propositions may become outdated or conflict with each other. The lecturer calls this a core challenge. In the lecturer's answer, the system keeps updating its information, conflicting propositions can coexist with different confidence, and they can be stored with contextual descriptors so that the same statement made in different circumstances can be told apart; context does much of the work of situating a proposition. The lecturer still considers it a big challenge, since people evolve and preferences change, and the system may not capture that well at the boundaries. The [GUM paper (§§5.4-5.5)](https://arxiv.org/html/2505.10831#S5.SS4) gives the mechanism: retrieval is weighted toward recent propositions with a decay score set per proposition, and revision can lower a proposition's confidence when it is compared with a contradictory one.

**What to carry forward:** A user model can turn scattered observations into inferences that inform later help. Evaluate whether those inferences are accurate and appropriately confident. Then evaluate whether acting on them is useful at the moment the agent intervenes.

**Learning check:** An agent sees a reminder about unfinished slides and infers that the user needs help. What did it observe, what did it infer, and what could make a suggestion too disruptive even if the inference is correct?

## Part 4: Predict - the next action (PDF pages 31-38)

### What is the model trying to predict?

The [screen example on PDF page 31](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=31) gives the agent a view of what the user is doing now. **Next-action prediction (NAP)** asks what the user will do next. An interaction trace is a sequence of events. At a given point in that sequence, the model sees a recent window of events and predicts one or more events in a future window. In the paper, an event pairs a natural-language action description with optional visual observations. [PDF pages 32-33](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=32) · [LongNAP paper, §2](https://arxiv.org/html/2603.05923#S2)

On page 32, $\mathcal{E}$ is the whole interaction history and $e_i$ is the event at position $i$. For example, $e_1$ pairs the action “snoozes alarm” with a screenshot at 7:00. Page 33 zooms in on one point in that history:

$$
\widehat{\mathcal{E}}_{t+1:t+h}\sim p_\theta^\pi(\cdot\mid\mathcal{E}_{t-k:t})
$$

- **Input** — $\mathcal{E}_{t-k:t}$ is the recent history through the current event $t$. The value $k$ controls how far back the model can see.
- **Model** — $p_\theta^\pi$ is the vision-language model's prediction distribution. The vertical bar means “given,” and $\sim$ means the predicted sequence is drawn from that distribution.
- **Output** — The hat marks a prediction. $t+1:t+h$ means the next $h$ events. After seeing three snoozes, the model might predict one more snooze, then dismissing the alarm, then opening the phone.

The target is the user's subsequent behavior. A good prediction can help an assistant prepare, while the decision to offer help still depends on timing, usefulness, and permission.

![Three recent events, all snoozes from e at t−k to e at t, go into a vision-language model policy, which predicts the next h events: one more snooze, dismiss, and open phone.](../resources/lecture-19/next-action-prediction-windows.svg)

*Drawn for this guide from the formulation on [PDF page 33](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=33), using the alarm example above.*

**Spoken example: predicting what the user will not need.** The lecturer frames next-action prediction as forecasting both what the user is going to do and what they are not going to do ([recording, 31:40](https://youtu.be/qGPH0rxoBwE?t=1900)). If the user is already about to correct a typo, suggesting that they fix it is not useful, because it is faster for them to fix it themselves a second later.

**Spoken explanation: choosing the two windows.** The lecturer treats both window sizes as choices ([recording, 32:35](https://youtu.be/qGPH0rxoBwE?t=1955)): the past context might be the last two or five minutes, and the prediction might cover the next second or the next few minutes, while the next hour is, in the lecturer's words, going to be very challenging. The lecturer adds that the same mindset works without training: give a prompt the past context, have it summarize what has happened, and let the model anticipate what this user would do. The [LongNAP paper (§5.1)](https://arxiv.org/html/2603.05923#S5.SS1) is more specific: it sets the context to 16 events and the prediction to 8 events, and leaves other horizons to future work.

Related concept: [Next-action prediction](../concepts/next-action-prediction.md).

### NAPsack turns raw interactions into action labels

The [pipeline on PDF page 34](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=34) shows three steps:

1. **Collect** screen captures and, when available, input events such as clicks, scrolling, and keystrokes.
2. **Compress** the recording by retaining selected frames around activity and grouping nearby input events.
3. **Annotate** the result with a vision-language model. For example, the model can describe a series of low-level events as dragging a rectangle in Figma.

Each labeled action, together with its screenshot, can become an $e_i$ in the NAP sequence. For example, NAPsack can turn a burst of mouse movements and clicks into one labeled drag action. Those labeled events supply the predictor's history and its reference for what the user did next.

The slide reports about 1,800 hours of screen use, 1.9 million screenshots, and 360,000 annotated actions. These count different stages of the pipeline. Annotated actions are model-generated descriptions derived from observations, so their accuracy and level of detail affect what the predictor learns and how it is scored. [LongNAP paper, §3.1](https://arxiv.org/html/2603.05923#S3.SS1)

**Classroom Q&A: where did the data come from?** Asked how the data was collected (the student's wording is partly garbled), the lecturer says the dataset is called Screenomics ([recording, 39:10](https://youtu.be/qGPH0rxoBwE?t=2350)), an effort at Stanford that tracked people's screen use for over a month, and that the team sampled 20 users from it, which is already a huge amount of data. Earlier the lecturer explained why so much is needed ([recording, 33:29](https://youtu.be/qGPH0rxoBwE?t=2009)): fine-tuning, as opposed to prompt optimization, takes a lot of data. In the same stretch the lecturer notes that observing someone at a computer yields keyboard activity, clicks, and scrolls besides screenshots. That describes what NAPsack can record, not what this dataset contains. The [LongNAP paper (§3.1)](https://arxiv.org/html/2603.05923#S3.SS1) says NAPsack's recording can include I/O events such as mouse clicks, mouse movements, scroll events, and keyboard inputs. Screenomics does not capture I/O data, so the authors left it out of NAPsack's input and annotated the Screenomics screenshots alone ([§3.3](https://arxiv.org/html/2603.05923#S3.SS3)). The same section is more specific about the source: a repository of screenshots of 257 adults' mobile phone activity, from which it samples 20 users who used their devices for at least an hour every day for a month.

### LongNAP retrieves earlier activity before predicting

In the [example on PDF page 35](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=35), the user checks email and reads a paper review. Earlier behavior can help predict that they will check experiment results and contact collaborators. [PDF page 36](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=36) breaks the prediction into two stages:

| Stage | What the model does |
| --- | --- |
| **Reason to retrieve** | Interpret the recent events and use that interpretation to search past observations and reasoning traces. |
| **Reason to predict** | Combine the retrieved evidence with the recent events and predict the next actions. |

The training signal comes from waiting to see what the user actually does. An LLM judge scores the semantic similarity between the predicted actions and the recorded future actions. The predictor can learn from that feedback without intervening in the user's work. [LongNAP paper, §4.2](https://arxiv.org/html/2603.05923v1#S4.SS2)

**Spoken explanation: why retrieve instead of only updating weights.** Before the math, the lecturer asks what should guide the design ([recording, 34:23](https://youtu.be/qGPH0rxoBwE?t=2063)): new data should immediately inform the prediction of what the user does next, so the method has to be fast. Learning through weights is slow, the lecturer says, while in-context learning is fast, so the idea is to train a policy that retrieves relevant past reasoning for the specific user and uses it as in-context examples. The lecturer also notes that the best-scoring traces go back into the memory ([recording, 36:47](https://youtu.be/qGPH0rxoBwE?t=2207)). The [LongNAP paper (§4)](https://arxiv.org/html/2603.05923#S4) gives the same reason, that a model must be able to use new information immediately, and saves the highest-reward prediction trace back to memory.

### Read the result as a prediction score

[PDF page 37](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=37) reports a **39.4% relative improvement** over the strongest baseline on the study's 0-to-1 judge score, averaged across models trained for 20 individual users. The right-hand plot shows that scores vary across users. The result measures similarity to recorded behavior, rather than the usefulness of any help the agent might offer. [LongNAP paper, Table 3](https://arxiv.org/html/2603.05923v1#S6.T3)

**Spoken explanation: private data constrains the model choice.** The lecturer says that with data this sensitive the choice of model really matters ([recording, 36:58](https://youtu.be/qGPH0rxoBwE?t=2218)): either host the model in-house or have a zero-data-retention arrangement in place. The plot has one curve per user because a model is trained for each user; the lecturer notes that one could also train a larger model on many users' data, and that some people turn out to be very predictable while others are really hard to predict. The [LongNAP paper (§5.1)](https://arxiv.org/html/2603.05923#S5.SS1) matches this and is more specific: it trains 20 models, one per participant, and separately trains a single model over many users and evaluates it on unseen users.

On [PDF page 38](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=38), lines connect prediction times to earlier interactions retrieved by the model. Some reach well beyond the recent window. Past patterns such as completing surveys or inspecting real-estate listings can help resolve ambiguity in what the user is doing now.

**Classroom Q&A: what if the model's description of me is unwelcome?** A student says that some predictions may be accurate but that having one's actions described can feel weird or hurtful ([recording, 39:51](https://youtu.be/qGPH0rxoBwE?t=2391)). The lecturer agrees that a system that annoys the user by describing everything is not what its builders want, and makes two points. First, this happens in a backend model, and the vision is a local model; the bottleneck today is that the agent does not know you well (if it only sees your coding sessions, it cannot know your other preferences), so giving more context gains utility and also exposes more data, a utility and privacy trade-off. Second, people who used these systems reported that they started to learn more about themselves from what the model inferred.

**Classroom Q&A: how does this relate to recommender systems?** A student compares this to social media building a profile of you ([recording, 41:35](https://youtu.be/qGPH0rxoBwE?t=2495)). The lecturer sees recommender systems as an earlier stage of user modeling (browsing history to the next movie, a friend circle to whom to follow next) and says the difference is context: a recommender has one context, one model, one application, whereas a proactive agent could be given many contexts at once, such as shopping history together with coding sessions. How much to give for how much utility is a design decision. The lecturer says the systems shown explore the extreme of giving a lot of context, and that this is not a suggestion to do so for every application.

**Classroom Q&A: could better user models make better user simulators?** The question is not in the captions; the lecturer restates it and thinks so ([recording, 43:40](https://youtu.be/qGPH0rxoBwE?t=2620)). A simulator could then be built more like a digital twin, because it would know a person's typical workflow, for example how they go about coding, rather than guessing at it.

**What to carry forward:** To interpret a next-action prediction result, check the past context the model received, how future actions were labeled, and what the score measures. Part 5 asks the separate question of when and how to offer help.

**Learning check:** A model correctly predicts that a user will message a collaborator after reading a review. What evidence might have helped it make that prediction? What else would you need to know before offering to draft the message or asking to send it?

## Part 5: Act - when to help and how to judge it (PDF pages 40-50)

### What makes proactive help useful?

| Dimension | What to check |
| --- | --- |
| **Timing** | Did the agent offer help at a good moment? Did it stay quiet when an interruption would get in the way? |
| **Boundaries** | Was this kind of help welcome in the current context? Which actions would need the user's permission? |
| **Relevance** | Did the suggestion address what the user needed at that moment? |
| **Outcome** | Did the assistance help complete the task in a way that matched the user's preferences? |

[PDF page 40](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=40)

**Spoken example: there is no magic threshold.** The lecturer illustrates timing ([recording, 44:44](https://youtu.be/qGPH0rxoBwE?t=2684)): an agent that chimes in every second is annoying, and one that stays quiet all day is not useful either. Relevance matters too, since a badly chosen suggestion wastes the user's time. Even when deeply focused on writing, the lecturer says, they would not mind being interrupted for something urgent and high-value, whereas a pop-up about an ice cream discount would not be welcome. The lecturer's conclusion is that for many of these problems there is not "a magic threshold" ([recording, 45:49](https://youtu.be/qGPH0rxoBwE?t=2749)) separating good from bad, only design choices to make.

Related concept: [Evaluating proactive assistance](../concepts/evaluating-proactive-assistance.md).

### ProactiveBench learns to score proposed help

Read the three formulas on page 41 as **propose, judge, improve**. Here $t$ is the current point in the activity trace. [PDF page 41](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=41)

- $P_t = f_\theta(E_t, A_t)$ — The agent $f_\theta$, with model parameters $\theta$, uses environmental events $E_t$ and user activity $A_t$ to decide what to propose. An incoming meeting email might lead to an offer to schedule it. $P_t$ can also be empty when the agent stays quiet.
- $R_t = g(P_t, A_t)$ — The judgment rule $g$ scores the decision in context. An accepted offer counts as a good decision. Staying quiet also counts as good when the user needs no help. Silence when help is needed is a miss.
- $\max_\theta \mathbb{E}[R_t]$ — Choose model parameters that make those good decisions more likely across many situations. $\mathbb{E}$ means the expected score, which you can think of as the average over those situations.

Lu et al. collected human judgments about whether proposed tasks would be accepted, then trained a reward model to approximate that judgment. The reward model reached **91.8% F1** on its own evaluation and was used to score agents on the synthetic ProactiveBench dataset. [PDF page 42](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=42) · [Lu et al., §4](https://arxiv.org/abs/2410.12361)

The diagram shows how the synthetic traces are generated. A simulated environment emits events, the proactive agent proposes tasks, and a simulated user responds. Accepted tasks lead to actions in the environment, which can generate more events. [Lu et al., §3](https://arxiv.org/html/2410.12361v3#S3)

[![A simulated environment sends events to a proactive agent, which proposes tasks to a simulated user and executes accepted tasks in the environment](../resources/lecture-19/proactivebench-synthetic-data-pipeline.png)](../resources/lecture-19/proactivebench-synthetic-data-pipeline.png)

*Yaxi Lu et al., [Proactive Agent, Figure 2](https://arxiv.org/html/2410.12361v3#S3.F2), shown on Lecture 19 PDF page 42. Reproduced without changes from the [authors' repository](https://github.com/thunlp/ProactiveAgent/blob/3fcf9beebe256b86871659fbb12541c41c9381b9/assets/overall_pipeline.png) under the [Apache License 2.0](../resources/lecture-19/proactivebench-LICENSE).*

The results table shows why high recall alone gives an incomplete picture. GPT-4o-mini reached **100% recall** and **35.28% precision** under the study's scoring rules. Only about one in three of its proposed tasks was judged acceptable by the evaluator. The fine-tuned Qwen2-7B model reached **66.47% F1** on the agent task. That score measures the agent's offers on ProactiveBench. The 91.8% figure measures how well the evaluator reproduced human judgments. [PDF page 43](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=43)

**Spoken explanation: read the false-alarm column.** The lecturer says researchers build synthetic environments for this assessment because, in the lecturer's view, it is really hard to do with real data ([recording, 47:02](https://youtu.be/qGPH0rxoBwE?t=2822)). The lecturer then directs attention to the false-alarm column ([recording, 48:42](https://youtu.be/qGPH0rxoBwE?t=2922)): for Qwen it drops from 56 to about 50 after fine-tuning, which looks impressive but, as the lecturer puts it, still means about half of what the model offered was rejected. The lecturer calls this a very high number and concludes that chiming in at the right time with the right support is not easy at all. The rejections in this table are simulated, not observed from people receiving the suggestions: the [paper (§4.2)](https://arxiv.org/html/2410.12361v3#S4.SS2) generates the user's judgment automatically with its reward model, so the figure means the reward model rejected about half of the tasks the fine-tuned Qwen model proposed. The [paper's Table 3](https://arxiv.org/html/2410.12361v3#S4.T3) gives the exact values: false alarm (a task predicted when none was needed) falls from 56.00% to 50.22% for Qwen2-7B and from 61.84% to 50.24% for LLaMA-3.1-8B after fine-tuning.

### ProAgentBench scores when and how separately

Both formulas on page 44 use the same inputs. $U$ is what the system knows about the user, such as their role or preferences. $O_{1:t}$ is the sequence of observations up through the current moment $t$, including screenshots and app information. [PDF page 44](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=44) · [ProAgentBench paper, §3](https://arxiv.org/html/2602.04482v2#S3)

- **When to assist** — $B_t = f_{\text{when}}(U, O_{1:t}) \in \{0,1\}$. The timing model returns `1` to offer help now or `0` to stay quiet. The benchmark checks how often it triggers correctly and how many opportunities it catches, using metrics such as precision and recall.
- **How to assist** — $C_t = f_{\text{how}}(U, O_{1:t}) \in \mathcal{V}$. When the first stage returns `1`, the second generates text describing the help the user likely needs. Here $\mathcal{V}$ is the set of possible text outputs. The benchmark checks the intent category and how closely the generated text matches the user's actual request.

For example, repeated failed test runs could prompt the timing model to return `1`. The content model still has to infer what kind of help fits, such as explaining the failing assertion.

Among the settings shown in the slides, the highest timing accuracy is **64.4%** and the highest intent accuracy is **38.2%**, from different settings. A system can spot a moment when help is welcome and still offer the wrong kind of help. [PDF page 45](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=45)

**Spoken caveat: what counts as the right moment.** The lecturer says that in this setup the moment when someone opened an AI tool is used as the ground truth ([recording, 50:24](https://youtu.be/qGPH0rxoBwE?t=3024)), and that this makes timing hard to judge: it cannot tell whether the person would have welcomed the suggestion two or three minutes earlier, or a minute later, so the boundary is hard to draw. The [ProAgentBench paper (§5.3)](https://arxiv.org/html/2602.04482v2#S5.SS3) is consistent with this description: it builds its labels by automatically annotating which recorded events are LLM usage scenarios, so a positive label marks an event where the user did turn to an assistant.

### Coco separates observation from execution

[Coco](https://github.com/collaborative-agents/coco) is a proactive desktop assistant with two roles. The **observer agent** continuously interprets activity and learns when to offer help. The **execution agent** runs on demand with relevant context from the observer. This design gives the system a distinct decision about whether to intervene before it hands off work. [PDF pages 46-47](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=46)

Coco learns from **user reactions** such as engaging with, dismissing, or editing a suggestion, and from **workflow patterns** such as repeated operations or signs that the user is stuck. A direct request after the observer stays quiet can reveal a missed opportunity. Repetition on its own is a clue that still needs context. [PDF pages 48-49](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=48)

In a one-week study with **10 participants**, Coco's user-averaged timing F1 proxy rose from **0.199 to 0.515**. The study counted a thumbs-up as a useful suggestion, a thumbs-down or early dismissal as an unwanted suggestion, and a direct request after silence as a missed opportunity. A user who wanted help and never asked would leave no signal for that last category, so the metric can undercount misses. [PDF page 50](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=50) · [Coco paper, §6.2](https://arxiv.org/html/2611.13457#S6.SS2)

**What to carry forward:** Evaluate the choice to interrupt independently from the usefulness of the suggestion and the outcome of any work the agent performs.

**Learning check:** Coco notices that a user is repeating an operation and offers help. The user dismisses the suggestion, then asks for help a minute later. What could this tell you about the timing or content of the offer? What evidence would help you tell those explanations apart?

## Part 6: Privacy and open questions (PDF pages 52-58)

### Context changes what the agent may do with information

An always-on agent can see screens, messages, calendars, and other signals without a new request each time. **Contextual integrity** asks whether the flow of information fits the setting where it was collected and the purpose for which it will be used. The relevant questions include whose information it is, who would receive it, and what they are allowed to do with it. A user's consent to screen observation also raises a separate question about the people whose messages appear on that screen. [PDF pages 52-53](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=52)

**Spoken explanation: the quote on the slide, and three places to apply the check.** The lecturer reads the quote on page 52 as coming from one of the studies shown earlier ([recording, 54:11](https://youtu.be/qGPH0rxoBwE?t=3251)) and uses it to state the paradox: giving the model more information makes it more useful and also exposes more personal data. The quote is from participant P4 in the [GUM paper's field study (§8.4)](https://arxiv.org/html/2505.10831#S8.SS4), who says they would never install the system if they did not know and trust the researcher. The lecturer describes contextual integrity as information being acceptable for some audiences and not others, and says it can be used to audit a system at three points: what it should not observe, what it should not use, and what it should not output. The lecturer's example comes a little later: something a person's parents may know but their classmates may not ([recording, 55:52](https://youtu.be/qGPH0rxoBwE?t=3352)).

| Risk | Mitigation discussed in the lecture |
| --- | --- |
| Information moves into a context where it is inappropriate. | Check the purpose, audience, and sharing expectations for the proposed use. |
| Continuous observation collects more than the task needs. | Minimize what the agent captures and process observations locally where possible. |
| Messages and screens include data about bystanders. | Redact third-party information before further use or sharing. |
| Ordinary observations reveal sensitive information about health or finances. | Require opt-in for sensitive topics. |
| Proactive help discloses information to the wrong audience. | Confirm what will be shared and with whom before sending. |
| Observed content contains instructions aimed at the agent. | Isolate untrusted content from the instructions and permissions that control actions. |

[PDF page 54](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=54)

**Spoken explanation: pair each issue with a mitigation.** The lecturer's framing of the table is that, as with other AI advances, the way forward is to account for both strengths and limitations and develop better mitigations ([recording, 57:02](https://youtu.be/qGPH0rxoBwE?t=3422)). For sensitive inference the lecturer suggests giving control back to users, who can opt in or out by topic; for unprompted disclosure, reaching out to the user for confirmation before sharing. The lecturer's summary is that these issues are not a reason the technology cannot be used: the right mindset is to ask, for each issue, what the mitigations are and where to draw the boundary.

### How Coco keeps the observer responsive on a local GPU

Coco's local observer processes raw screen activity on the device. To reduce repeated work, it selects frames based on how much the screen changed and preserves relevant input events from skipped frames. It prioritizes observation and interactive inference, then runs personalization updates during idle time. If fresh activity arrives, the system can pause the update and resume from its last checkpoint. In the slide's DGX Spark comparison, time to first token drops from **1.75 to 0.94 seconds** and the KV cache hit rate rises from **26.7% to 45.2%**. These figures describe the chart's deployment comparison for the observer on that hardware. [PDF page 55](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=55) · [Coco paper, §4](https://arxiv.org/html/2611.13457#S4)

The system diagram shows how a single GPU can serve both workloads. The execution manager switches between inference and training. The memory manager coordinates what stays in GPU memory, including model weights and the inference cache, and can move training state to host memory and restore it when training resumes. Local observation reduces the need to send raw captures off-device. The handoff to an execution agent and any later disclosure still need their own data boundaries. [PDF page 56](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=56) · [Coco project](https://nvlabs.github.io/deep-personalization/)

**Spoken clarification: what stays local.** The lecturer says that in this setup only the observer agent is local ([recording, 58:41](https://youtu.be/qGPH0rxoBwE?t=3521)), mentioning that Coco runs on a DGX Spark, while a powerful execution agent can still use external APIs or other models. The [Coco paper (§4)](https://arxiv.org/html/2611.13457#S4) agrees that the observer preferably runs on-device so that raw screen content never leaves the user's machine. Its [appendix on privacy](https://arxiv.org/html/2611.13457#A1) adds a caveat: the execution agent currently benefits from larger models hosted in the cloud, so retrieved user context may leave the device, and by the appendix's account the architecture reduces privacy risk without eliminating it.

### What remains open?

The lecture closes by connecting the loop. The agent **perceives** activity, **models** what it learns about the user, **predicts** what may happen next, and decides whether to **act**. Each stage can benefit from richer context, which also increases the amount of information the system must handle carefully. [PDF page 57](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=57)

- **Timing and value** — When is an interruption worth it, and what evidence shows the help was useful?
- **Memory and authority** — What should the agent retain, forget, or leave unused? Which actions can it take safely?
- **Cost and incentives** — Who can afford always-on compute, and whose goals guide the agent when a platform also benefits from engagement or purchases?
- **Bystanders** — What protections apply to people whose information appears in the user's chats, calendar, or screen?

[PDF page 58](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=58)

**Spoken caveat: what the lecture did not cover.** On affordability, the lecturer notes that the lecture did not go deep into memory, battery, and other hardware topics ([recording, 1:00:58](https://youtu.be/qGPH0rxoBwE?t=3658)), and leaves it as a question whether an always-on personal agent is really affordable and how it could be made more so.

**What to carry forward:** Decide what the observer can see, what the system can retain or infer, and what the execution agent can share or do. Each boundary applies at a different point in the loop.

**Learning check:** A local assistant sees a colleague's private note while preparing a meeting brief for a wider group. What could it use to help its user privately? What should it redact or withhold from the shared brief, and where would you enforce that decision?

## Practice connections

**Practical extension:** These two contributor cases apply the lecture's questions about retained context and action boundaries.

| Course idea | Case and evidence | Question to carry into your own system |
| --- | --- | --- |
| Preserve whether the user accepted prior advice. | [The advice was grounded. The commitment was not.](../field-notes/assistant-advice-user-commitment.md) reports a memory-consolidation failure reproduced in GBrain and illustrates it with a synthetic transcript. A remembered recommendation became a supposed user commitment. | What evidence would let the agent resurface the suggestion, and what would it need before acting on it? |
| Scope permissions at the point of execution. | [Least privilege for a coding agent that runs as me](../field-notes/least-privilege-for-a-coding-agent.md) reports three firsthand incidents and the limits the contributor added to their own workflow. | If a proactive observer can read a wider range of data than the execution agent needs, what should the handoff contain and which permissions should the executor receive? |

Continue with [Control and authority](../STUDY_GUIDE.md#control-and-authority) for a related exercise on checking a report's audience before sending it.

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture19.pdf
[lecture-video]: https://www.youtube.com/watch?v=qGPH0rxoBwE
