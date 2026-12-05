# τ²-Bench: When Users Can Act Through Tools Too

> Lecture 4 companion draft. This is a practical extension to the lecture, not a transcription of its slides.

**Course connection:** [Lecture 4, PDF pp. 63–66][lecture-slides].

**Question:** When users also need to act through tools to complete a task, how can we evaluate whether an agent guides them effectively, rather than only whether the agent can reason and call tools on its own?

**Reading time:** about 5 minutes.

## PDF pages 63–66: τ-bench in the lecture

Lecture 4 introduces τ-bench after BFCL and ToolBench as an evaluation of multi-turn tool use. PDF page 63 shows a simulated user, an agent, domain tools, and a policy the agent must follow while responding to the user's request. PDF page 64 distinguishes pass@k from pass<sup>k</sup>: the first asks whether at least one of k sampled runs succeeds; the second asks whether all k runs succeed. PDF page 66 notes that the τ-bench family has since been extended, so scores across versions or domains should not be compared without accounting for those differences.

In the original τ-bench airline and retail tasks, the agent can use tools to change the state of the external world, while the simulated user mainly provides goals, preferences, and information. This setup can test whether an agent completes multi-turn service tasks, but does not directly test a situation where a user must follow the agent's instructions and act on their own device.

## Practical extension: τ²-Bench adds dual control

Barres et al.'s [τ²-Bench paper](https://arxiv.org/abs/2506.07982) extends τ-bench with a **dual-control** environment in a new telecom domain. The benchmark models a shared world with separate agent and user databases. Both the agent and the simulated user can call their respective tools and change state, but they have different observations and action scopes. For example, the agent can check network status while the user follows its instructions to toggle airplane mode or reseat a SIM card. The task therefore tests not only the agent's reasoning and tool use, but also whether it can guide the user through the required actions in conversation.

The paper models the telecom domain as a Dec-POMDP and builds verifiable tasks compositionally. The authors combine atomic subtasks to generate 2,285 candidate tasks, then sample 114 for a balanced evaluation. Each task has an initial state, a solution, and assertions that check whether the goal was reached. The telecom experiments use these assertions to score task success. The authors also constrain the user simulator through its available tools and observable state, so its actions have explicit capability boundaries instead of relying only on natural-language instructions. Each task is run four times, and the paper reports pass<sup>k</sup> reliability metrics.

### Ablations: separating reasoning from collaboration

The authors compare three modes in the telecom domain:

| Mode | What the agent receives or can do | Main aspect examined |
| --- | --- | --- |
| Default | The agent and simulated user collaborate through conversation and use their respective tools. | Combined reasoning, communication, and coordination. |
| No-User | The agent receives a summary of the user's problem and success criteria, and takes over the tools normally used by the user. | The agent's reasoning and tool use without user coordination. |
| Oracle Plan | The agent receives the sequence of tool calls needed to solve the task, including actions for both the agent and user. | Collaboration to execute a known plan, with less planning burden. |

In the paper's setup, moving from No-User to Default reduces pass<sup>1</sup> by 18 percentage points for GPT-4.1 and 25 percentage points for o4-mini. The gap shows that an agent's ability to solve a task on its own does not guarantee that it can guide a user who shares control of the environment. These results are specific to the paper's models and telecom tasks; they should not be treated as a fixed “communication penalty” for all models or customer-support tasks.

### The simulated user needs evaluation too

The authors manually reviewed conversation traces generated with GPT-4.1 as both the agent and user simulator. Two annotators reviewed each trace and classified user-simulator errors as **critical**, meaning they could prevent task completion, or **benign**, meaning they did not prevent completion. The annotated sample contained 100 airline conversations, 50 retail conversations, and 50 telecom conversations. The total error rates were 47% for airline (13% critical), 40% for retail (12% critical), and 16% for telecom (6% critical). The telecom domain had the lowest reported error rate, but the cross-domain comparison does not isolate tool constraints as the only cause. Errors were not eliminated: annotators still found three critical errors among the 50 telecom conversations. The paper is internally inconsistent here: the Table 2 caption says that no critical telecom errors were reported, while its data row and accompanying text both report 3 (6%). This draft follows the table row and accompanying text.

This result is a reminder that a failed task is not necessarily the agent's fault. If a user simulator omits a constraint, ends the conversation early, or changes state incorrectly, a final success score can attribute a simulator problem to the agent. Task correctness, implementation, and user-simulator quality therefore need to be checked separately.

## Reading the result through the course concepts

1. **Tool use can involve actions on both sides of the conversation.** Real support tasks may require the user and agent to take different actions. Conversation then becomes the interface for coordinating control, so evaluating only the agent's API choices or the final database state misses part of the task.
2. **Ablations help locate bottlenecks.** The Default–No-User gap estimates the added difficulty of user collaboration. Oracle Plan reduces the planning burden to examine what coordination problems remain when the action sequence is known. These modes help diagnose failures, but the differences still depend on the benchmark's mode design and task distribution.
3. **Reliability metrics need error analysis.** Lecture 4 uses pass<sup>k</sup> to ask whether runs succeed consistently; τ²-Bench also inspects user-simulator errors. Scores describe outcomes, while traces and error annotations help explain them.

### Check your understanding

1. Why is the difference between No-User and Default not a direct measure of an agent's “pure communication ability”?
2. Why manually review simulated-user traces even when task completion is checked against a verifiable final state?
3. What can—and cannot—be concluded from finding three critical user errors in 50 telecom conversations?

## Sources

- [CS 329Z Lecture 4 slides][lecture-slides], PDF pp. 63–66.
- Barres, V. et al., [“τ²-Bench: Evaluating Conversational Agents in a Dual-Control Environment”](https://arxiv.org/abs/2506.07982), arXiv:2506.07982 (2025), §§1, 3, 4.2–4.3.
- Yao, S. et al., [“τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains”](https://arxiv.org/abs/2406.12045), arXiv:2406.12045 (2024).

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture04.pdf
