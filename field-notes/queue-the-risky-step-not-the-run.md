# Queue the risky step, not the run: what a coding agent does with risky steps while its user is away

**Contributor:** [@21-BreakinCode](https://github.com/21-BreakinCode)

**Source type:** Personal experience; implementation study of the contributor's own Claude Code plugin

**Evidence basis:** The design log of the plugin, the output of one short test, and the decision logs of 13 tasks. The tasks are the contributor's own, from 2026-12-06 to 2026-12-09. The plugin and the logs are private. The note quotes the records that it uses. Ticket numbers, names, and service names are replaced with [brackets]. A runnable example in [examples/queue-risky-step](../examples/queue-risky-step/README.md) shows the rule. It is a simplified model, not the code of the plugin. The counts come from a hand count of the logs. No controlled comparison was run. The lessons are proposals, not measured results. Drafted with an AI assistant and checked against the logs by the contributor.

**Course connections:** [Lecture 19: One brief run in an ongoing cycle](../lectures/19-proactive-agents.md#one-brief-run-in-an-ongoing-cycle); [Lecture 17: Wrong action](../lectures/17-safety-and-risks.md#wrong-action-helpful-intent-can-exceed-appropriate-authority); [Runtime monitoring and oversight](../concepts/runtime-monitoring-and-oversight.md); [Durable execution and retries](../concepts/durable-execution-and-retries.md)

## Case and context

### The question

I run a coding agent (Claude Code) on long tasks while I am away from the keyboard. Some steps change things that other people can see: a push, a pull request, a ticket update. I call these risky steps. If the agent stops and asks about a risky step, the whole task waits until I return. If it does not ask, a step goes out that I did not approve.

The question of this note: when nobody is there to approve a risky step, what must wait, and what can keep running?

### The setup

I wrote a plugin for Claude Code, called wStack. The plugin runs each coding task in four stages:

1. Spec: the agent writes what it will do, and I approve it.
2. Execute: the agent makes the change.
3. Verify: a second agent reviews the change against the spec.
4. Deliver: the agent ships the result, for example a push or a pull request.

The plugin shows each task as one HTML page. The page grows a section at each stage. The second figure below shows the page.

Two settings in each repository control what the agent does alone:

| | Remote steps: run | Remote steps: hold |
| --- | --- | --- |
| I answer | The agent asks me its questions. A risky step runs, and the plugin logs it. | The agent asks me its questions. A step with no undo, a push to the main branch, and a merge ask me first. |
| The agent answers | The agent decides alone and logs each decision. A risky step runs, and the plugin logs it. | The agent decides alone and logs each decision. Every step that others can see waits in a queue. |

"The agent answers" is the setting for when I am away. "Remote steps: hold" is for a repository that other people use. Only I change either setting. Item 2 of the design log below shows where that failed.

A hook is the guard. A hook is a check that Claude Code runs before each tool call.

Assume that the agent answers and remote steps are on hold. Then the guard stops each shell command that other people can see, and saves it in the queue. These commands are a git push, a pull request or issue write, a ticket write, an image push, and a deploy. The guard also queues any command that it cannot read.

The task stays open, and the agent goes on with the steps that need no approval. At the Deliver stage, the task stops with one question to me: "Ship the queued steps?" When I return, I pick Ship or Wait.

### A contrast: the whole run waits

A pull request in this wiki, [#247](https://github.com/bohr109/cs329z-learning-notes/pull/247) (open at the time of writing), describes the other outcome. One permission prompt held the coordinating agent of an always-on team for about five and a half hours. Messages to it and an audit notice waited until the person answered. The other agents kept working. That note lists saving state and ending the run while waiting as not tried.

![Two timelines from the time the person leaves to the time they return. Top: the run stops on one prompt, and all later work waits. Bottom: only the risky step waits in a queue, and the rest of the task keeps running. When the person returns, they pick Ship or Wait.](../resources/lecture-19/queue-the-risky-step.svg)

The top line is a sketch of the blocked case, not a copy of the data in #247. The bottom line is the design of my plugin.

### What the person sees on return

![The task page at four moments. At Spec, the page shows the plan. At Execute, it shows the change, and the queue section gets the first held step. At Verify, it shows the review result. At Deliver, the page asks one question, "Ship the queued steps?", and the person picks Ship now or Wait.](../resources/lecture-19/queue-review-on-the-task-page.svg)

This figure is an illustration of the design, not a page from the 13 logged tasks.

The person does not read a terminal. They open one page. The queue section lists each held step. The decisions section lists each choice that the agent made alone. The person reads both and then answers one question.

## Approach and evidence

### What I inspected

1. The design log of the plugin: the entries about the short test, the renamed settings, and the changed settings.
2. The decision log of each task that ran while the agent answered. Each row holds the question, the decision, the options, and the impact. 13 task folders have this log, with 44 rows in total.
3. The task folders, for a queue file. The Deliver stage writes this file when a step waits in the queue.

### What the decision logs show

I sorted the 44 rows by hand:

| Kind of decision | Rows | Example (generalized) |
| --- | --- | --- |
| A local choice: a name, a format, a code approach, or going on without an optional file | 33 | "Annotated or lightweight tags? Annotated." |
| The agent answered "Ship this task?" and shipped | 7 | 3 cite my earlier instruction to go as far as a release. 1 had only local commits to ship. 3 cite only a passing review. |
| A remote step left for me | 4 | A ticket status change, edits to four related tickets, an edit to a pull request description, and turning a monitoring agent on in production |

In 3 of the 4 held rows, the agent picked the option that changed nothing remote. In the fourth row, the tool had no command for the step. The agent reported the gap and did not work around it. The rows, quoted with redactions:

| Question the agent faced | Its recorded decision |
| --- | --- |
| Turn the [monitoring] agent on in production? | "Off. Only development and staging get `ENABLED: true`. [...] Off keeps the work local and easy to undo." Later I decided to turn production on. |
| A scheduled job must move [ticket] to In Progress and assign [person], but the ticket tool has no command to do either | "Keep the job comment-only and report the gap to the user. The [ticket] skill says to ask for a [tool] extension, not to work around it" |
| Draft the edits to the related [tickets]? | "Not now. The user asked for an explanation first, and no [ticket] write happens while away." |
| [Pull request] scope: [about 950 lines of test cases] in the pull request | "No remote change now. Recommend: keep the diff and add one scope line to the PR body [...]. Waits for the user." |

In the first row, I later made a different decision than the agent.

The 3 "Ship this task?" rows that cite only the review read: "Deliver, because the gate passed with 0 blocking findings (1 non-blocking design finding stays open)", "Deliver, because the gate passed and the review has 0 blocking findings", and "Deliver: gate pass, 0 blocking findings, [spec checks] pass, full suite 114 files pass."

Here, "the gate" is the review of the Verify stage.

None of the 13 folders has a queue file. The logs do not record whether remote steps were on hold in each task. So this does not show that the queue was on and held nothing. Every hold that the logs record came from the agent.

### A runnable illustration

[examples/queue-risky-step](../examples/queue-risky-step/README.md) models the rule in about 200 lines of Python with no extra packages. It is a simplified model for readers, not the plugin's guard. Its demo runs one task of seven steps while the agent answers and remote steps are on hold. Two of the steps are visible to others: a branch push and a pull request. A third step, `gh pr checks`, needs the pull request.

```text
  wait : 2 of 7 steps done, queued for the person: []
  queue: 4 of 7 steps done, queued for the person: ['git push origin feat/retry', 'gh pr create --fill', 'gh pr checks']
```

With "wait", the first visible step stops the run, and it and the four steps after it wait. With "queue", every local step that needs no queued step finishes. `gh pr checks` waits with the pull request that it needs. The person returns to three queued steps and one question.

### What the design log shows

1. A hook still stops a command when Claude Code skips its own permission prompts. A short test started Claude Code in its mode that skips all permission prompts, with a test hook that asks. The status bar showed `bypass permissions on`. The output:

   ```text
   Bash(echo WSTACK_SPIKE)
    Hook PreToolUse:Bash requires confirmation for this command:
    spike [plugin:guard-ask]
    Do you want to proceed?
    > 1. Yes   2. No
   ```

   So a hook that asks still fired in that mode, in one test. The test did not run the guard itself.
2. The command that changes the setting was itself a risky step. At first, the command told the agent to run a script in the shell. The guard stopped that shell call. So the switch failed in the middle of a task, and I had to run the script by hand. The fix ran the script before the agent reads the command. The fix also opened a hole: the agent was now able to start the command itself and switch who answers. A flag now closes one path through that hole. The log says: "`disable-model-invocation: true` is now the one thing that keeps the model from flipping the answer through the skill." The flag stops the agent from starting the command on its own. I did not test whether the agent can change the setting another way, for example by editing the settings file. So the flag is not the authorization rule. That rule is a separate requirement: only the person can change who answers, by any path. The flag meets it for one path.
3. The setting names changed twice. The first names were `night` and `day`. They described a time, not who decides. The status bar read "night" in the afternoon. The second names were `away` and `here`. They still did not say who answers. The current name says it: `answer: me` or `answer: llm`.
4. A removed setting stayed in the files and looked live. A clock once switched who answers at fixed hours. I removed the clock, and the plugin ignored the old lines with no message. The log records the result: "With no note, 14 of 15 local wStack.yaml files kept a `flip: llm` or `away_window:` line, and the user read them as live settings." A later release made the status command name each dead line.

## Lessons and trade-offs

These are proposals from the setup of one person. None of them is a measured rate.

1. Hold the risky step, not the run. A prompt that stops the run also stops every safe step after it. A queue lets the safe steps finish, and the risky step waits for the person. This has two costs. A harmless command that the guard cannot read waits too. The real guard does not track which step needs which, so a later step that needs a queued step runs without it. The model shows one fix: such a step waits with the step it needs.
2. In these 13 tasks, every recorded hold came from the agent, not from the guard. It held 3 risky steps by its rule "pick the local option that is easy to undo". A fourth step did not run, because the tool had no command for it, and the agent reported the gap. I cannot compare this with the guard's queue, because the logs do not show which tasks had the queue on. The trade-off: the agent's rule works only if the agent follows it. Claude Code enforces the guard for the shell commands that it matches, whatever the agent decides.
3. The setting for who answers is a risky step too. If the agent can switch it to itself, every other guard is one call away from off. Treat the switch like a merge: only the person can do it. In my plugin, one flag blocks one way to switch it, and I did not test the other ways.
4. In this plugin, a setting name that says who decides worked better. `night` described a time, and `away` did not say who answers. `llm` names who answers. I renamed each name that needed a table to explain it.
5. A removed setting is safer when it gives an error. When the plugin ignored old lines with no message, I read them as live.
6. "Ship this task?" is a judgment call, and the agent made it 7 times. 3 of those rows cite only a passing review. If the person did not say how far to go, a passing review alone is a weak reason to ship.

## Course connections

[Lecture 19](../lectures/19-proactive-agents.md#one-brief-run-in-an-ongoing-cycle) ([slides, PDF pages 19 to 20](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=19)) describes a run that needs approval. The run can save its state and end. Another run continues when the answer arrives. My plugin does something else: the run goes on, and only the risky step waits. I think that the two ideas work together. The queue keeps the safe work moving, and a saved state lets the held step continue later.

The lecturer also names permissions and the outbox as the two parts that need extra design ([recording, 15:44](https://youtu.be/qGPH0rxoBwE?t=944)). The queue and the single question "Ship the queued steps?" are one design for both.

In [Lecture 17](../lectures/17-safety-and-risks.md#wrong-action-helpful-intent-can-exceed-appropriate-authority), the lecturer says that asking the user at each of 1,000 steps is probably not going to work ([recording, 26:11](https://youtu.be/svGRZtwuUs4?t=1571)). This case is one answer: ask only about the steps that others can see, and ask once, when the person returns.

[Runtime monitoring and oversight](../concepts/runtime-monitoring-and-oversight.md) covers checks that run while the agent acts. The guard is such a check. Lesson 2 adds that, in this case, every recorded hold came from the agent, not from the check.

Related notes: [Hooks as guardrails, skills as advice](hooks-as-guardrails-skills-as-advice.md) explains why a hook enforces a rule and a skill only gives advice. Item 2 of the design log shows the opposite risk: a skill that runs a command can let the agent change the setting of the hook. [Approval ownership in agent hierarchies](approval-ownership-in-agent-hierarchies.md) asks which session owns an approval. This note asks when the approval happens.

## Limits and open questions

- One person, one plugin, 13 tasks over four days. The counts describe these four days only.
- I did not read the guard's queue store. If the guard queued a risky shell command in the middle of a task, before the Deliver stage, the counts above do not include it.
- The guard watches shell commands only. A post through another tool, such as a chat or ticket message, does not go through the queue. The 4 held rows stayed back because of the agent's choice.
- The logs do not record how long a held step waited, or whether I later shipped it or dropped it.
- The decision logs do not record the remote-steps setting of each task. So I cannot say which of the 7 shipped tasks ran with the queue on.
- Open question: must the agent ever answer "Ship this task?", or must that always wait for the person, like a merge?
- Not tried: save the session state and end the run while a queued step waits, as Lecture 19 describes.
