# When an always-on agent team waits for approval: whether the orchestrator or a sub-agent is stuck makes a big difference

**Contributor:** [@zack-liao](https://github.com/zack-liao)

**Source type:** Personal experience

**Evidence basis:** From an agent team I run for a work project. The team's director agent compiled the account from the original records and code, with explanations from the agent that maintains the team-management scripts. The records are private; readers can check the course and wiki pages cited here. The two timeline figures are simplified, and commands are described by category only. The two shell lines are an illustration, not the command from either incident. Two proposals are untested: saving state and ending a run while it waits for approval, and keeping each run short; the parser fix is not in place yet. AI-assisted drafting. The original is in Traditional Chinese; the English version was translated with AI.

**Course connections:** [Lecture 8: Centralized: delegate through an orchestrator](../lectures/08-multi-agent-systems.md#centralized-delegate-through-an-orchestrator); [Lecture 17: Wrong action: helpful intent can exceed appropriate authority](../lectures/17-safety-and-risks.md#wrong-action-helpful-intent-can-exceed-appropriate-authority); [Lecture 19: One brief run in an ongoing cycle](../lectures/19-proactive-agents.md#one-brief-run-in-an-ongoing-cycle).

## Case and context

When an agent stops to wait for approval, who is stuck makes a big difference. One of my projects runs an agent team, and on 2026-11-21 and again on 2026-12-07, an agent on the team stopped to wait for my approval: on 11-21 the director itself, the team's orchestrator, was stuck; on 12-07 it was a sub-agent the director had dispatched.

### The team: five roles and the scripts that manage them

The team has five roles: the director and four others. Each is a Claude Code session in its own terminal pane. Only the director talks to me directly: it assigns work to the four roles, pulls together what they report, and reports to me. Below, a run means the stretch from when a session picks up something until it finishes and goes idle; a session goes through many runs a day.

The team stays open all day, and each session is renewed automatically once a day, between 04:00 and 05:00. A busy role is skipped and retried 15 minutes later; if it is still busy at the last attempt, at 04:45, it is not renewed that day (see [Open questions](#open-questions)). Each role is offline for a few minutes while it is renewed.

Before the renewal, each role writes down where its work stands and what comes next in its own work records; this is not Claude Code's memory feature but a separate one I built. After the old session ends, a brand-new conversation starts and picks up the work by reading those records. This handoff resembles how a run starts and ends in Lecture 19's section [One brief run in an ongoing cycle](../lectures/19-proactive-agents.md#one-brief-run-in-an-ongoing-cycle): before a run ends, it writes back what the next run needs to carry on, and the next run reads that at the start. In my team, though, this handoff happens once a day at renewal, not at the end of every run (see [Open questions](#open-questions)).

The team is managed by a set of local scripts I wrote myself (not public), referred to below as the team-management scripts. Two of their parts matter here:

- Command check: runs on Claude Code's hook mechanism and plays the part of the Permissions layer in [Lecture 19](../lectures/19-proactive-agents.md#one-brief-run-in-an-ongoing-cycle). When its verdict is to ask a person and the command comes from another role, it refuses the command outright; only the director, and the sub-agents it dispatches, stop on a permission prompt and wait for a person.
- Watchdog: a scheduled job that checks every role once a minute to make sure no role's session has crashed or disappeared. It starts the daily early-morning renewal; once the old session has ended, it opens the new one and tells it to read its work records first. It also checks which pane is sitting on a dialog, such as a permission prompt. For any other role's pane, it notifies the director after 2 minutes and me after 15; for the director's pane, it notifies me after 5 minutes. Each notice is sent only once per stop.

The scripts' own notices (the daily audit notice, for example) are typed straight into a role's pane; while that pane is on a permission prompt, the scripts hold them back and send them once the prompt clears. The other roles' messages and my questions do not go through the scripts, so the scripts do not hold them back; when the director is stuck on a command, though, those messages still wait until that command finishes.

### The morning of 11-21: the director was stuck

At 08:05 on a Saturday, the director issued a shell command: a loop that counted keyword matches file by file and listed the matching lines. The command check's hook could not parse the quotes in it. Without parsing it, the check cannot tell whether the command contains a forbidden action, but the shell would still run the parts the check could not read. So the check does not let the command through; it raises a permission prompt and leaves the decision to a person. Someone had to answer it before the director could go on, and only Allow would let the command run.

At 08:11 the watchdog notified me that the director had been on the permission prompt for 5 minutes. From 08:05 on, the director's run stayed on the prompt. I did not press Allow until 13:32; only then did the command run, and it finished within seconds, about five and a half hours after the prompt appeared at 08:05.

![Timeline of 11-21: the director's run is held open from the 08:05 prompt until the command finishes at 13:32, everything sent to it queues, and the other roles' own work carries on](../resources/lecture-19/approval-wait-11-21.svg)

### Early on 12-07: a sub-agent was stuck, not the director

The director was running a workflow (several sub-agents dispatched at once). At 01:42 one sub-agent issued a command written the same way and stopped on a permission prompt, shown in the director's pane. The check's response at the time was not recorded; afterwards, the same command, passed to the version of the check installed on 12-07, returned "ask" all 3 times, so the likely cause is the same: the check could not parse it.

At 01:48 the watchdog notified me, but no one pressed Allow; I asked the director at 01:51, and it stopped the workflow at 01:52, by which time the sub-agent had been waiting about 10 minutes.

Although the watchdog reported the director as waiting, what waited for permission was the sub-agent; the director itself was not stuck: it dispatched another workflow at 01:43, and when I asked it directly at 01:51 it started responding within seconds.

![Timeline of 12-07: one sub-agent waits on a permission prompt for about 10 minutes while the director's main conversation is not blocked and the other 7 sub-agents finish normally](../resources/lecture-19/approval-wait-12-07.svg)

### The cost of being stuck: when the director is stuck, the other roles' communication with it stops too

The director is the only communication bridge between me and the four roles. On 11-21 it stopped for about five and a half hours. During that time, the 6 messages the other roles sent queued until 13:32; the morning message it had scheduled inside its own session for 08:57 went out only at 13:33, when the director sent it itself; and the 09:09 audit notice also queued until 13:32. **So while it was paused, the director could do nothing at all.**

Luckily it was a Saturday: the other roles' own work did not stop, and although their messages to the director were all held up until 13:32, none of them happened to need the director's reply before carrying on. On a workday, I think it would very likely have delayed work, depending on the situation.

On 12-07 only one sub-agent waited, and the observed cost was much smaller: the director stayed responsive, and no script notice happened to be due in those 10 minutes, so only that workflow was affected. Had a notice been due, it would have waited too, because the prompt was shown in the director's pane (see [Lessons and trade-offs](#lessons-and-trade-offs)). About 10 minutes after the prompt appeared, the director stopped the workflow, then reran the unfinished part using a form of the command that does not raise a permission prompt.

### Bottom line: the notices to me arrived; the trouble was the wait

- On 11-21 the notifications worked as designed: the watchdog notified me at 08:11. The prompt appeared because the command check could not parse the quotes and returned "ask" to hand it to a person.
- The problem was the wait. I did not reply for hours, and the director's run stayed on the prompt without ending; everything sent to it queued until 13:32.
- The command, stuck since 08:05, started only after I pressed Allow; it finished at 13:32.
- On 12-07 what was stuck was one sub-agent in a workflow, not the director: the other 7 finished, and the director's main conversation carried on. When I asked at 01:51, the director could still stop the workflow and rerun the unfinished part with revised instructions.

## Approach and evidence

The times and events below were all checked against the original conversation transcripts; the mechanisms come from the code and its merge history; the director's new memory is paraphrased from its original text.

### 1. 11-21: the notice reached me, but the run stopped partway and held up every message behind it

For those five-plus hours, the director's run did not end, and everything sent into it was held up too:

- At 08:11, when the watchdog sent its notice, the run was still on the permission prompt.
- From 08:06 to 12:53, the other roles sent the director 6 messages, all delivered at 13:32; their communication with the director stopped for more than five hours.
- A morning message scheduled inside the session for 08:57 did not go out at 08:57. Timed messages inside a session fire only when the session is idle, and that day the director stayed in the same run. After it recovered, the director sent the content itself and then cancelled the timer, so the timer never fired.
- The audit notice the team-management scripts had for the director at 09:09 was held back by the scripts because the prompt was still showing, and sent in at 13:32, once the prompt cleared.
- The director's pane showed no output during this time. After I pressed Allow, what finished was the 08:05 command itself; its result came back at 13:32.
- I pressed Allow at about 13:32. The moment itself was not recorded. The command's first line of output was the time, 13:32, and it finished at 13:32:03, so I pressed Allow between 13:32:00 and 13:32:03. The scripts sent in the audit notice at 13:32:06, once the prompt had cleared, which is consistent with that.

As soon as the command finished, without any reminder, the director said on its own that it had been stuck from 08:05 to 13:32.

#### Why the quotes could not be parsed

The command check splits the whole command line with shlex, a module in Python's standard library. shlex pairs quotes from left to right and does not know that a `$( … )` inside double quotes opens a new quoting context in bash. So the first double quote inside `$( … )`, even one inside single quotes, is taken as the end of the outer double-quoted string. From there, shlex pairs the remaining quotes, single and double, anew from left to right: if they happen to pair up, the line parses, but not into the words bash reads (see the second line below); if they do not, parsing fails and the check returns "ask".

Below is a similar pair of lines, not the command from that day. Bash runs both without complaint; the shlex results in the comments were checked with Python 3.12:

```sh
echo "$(echo 'a"b')"      # one double quote: shlex raises "No closing quotation"
echo "$(echo 'a"b"c')"    # two: no error, but shlex returns $(echo 'abc') and the double quotes are gone
```

Afterwards the director and the agent that maintains the team-management scripts both reproduced this by handing test commands written the same way straight to the check, which only reads the text and runs nothing. Each was passed to the check 3 times, and those with one double quote inside `$( … )` returned "ask" every time. The 12-07 command was also passed to the version of the check installed on 12-07: the check failed to parse it and returned "ask" all 3 times.

#### Afterwards: one new director memory

Afterwards, only one director memory was added, listing three things the director itself should do:

- When I may be away and it needs statistics from several files, use Claude Code's Read tool or a few separate simple commands.
- For a message scheduled inside the session, first save the draft to a file and note "not sent yet" in the work records.
- After recovering, first check the clock and the messages that came in while it was stuck.

As of 12-07, this memory had not been moved into the rules that every session loads at startup.

### 2. 12-07: only a sub-agent waited, and the director could still act

For those 10 minutes, only that sub-agent was stuck; the director's main conversation was not, and once asked, the director could still deal with it:

- At 01:43 the director dispatched another workflow; its own run ended normally right after, and it then sat idle until I asked.
- At 01:51 I asked the director what was stuck. The message did not queue, the director started replying within seconds, and I followed up once.
- Between 01:42 and 01:53 no message from the other roles and no script notice was due for the director, so nothing was held back.
- The director had not noticed the waiting sub-agent before I asked; only then did it go through the sub-agent's records and find the command.
- At 01:52, once the other 7 sub-agents had finished, the director stopped the whole workflow.
- At 01:53 it reran only the unfinished part, with instructions naming the command form to avoid and an alternative; no permission prompt appeared again.

The agent that maintains the team-management scripts later checked the records and confirmed the two points about the main conversation at 01:43 and 01:51; the director checked the message records and confirmed that nothing was due for it (times and event types only, in both cases). The affected part was the stuck sub-agent's workflow: that sub-agent's work was held for about 10 minutes, and the unfinished part had to be rerun.

## Lessons and trade-offs

**When an always-on agent itself stops to wait for approval, what waits is not just that one approval request but the whole session, and possibly even the other roles that communicate through the director.**

On 11-21 the whole session waited. The director's run stayed on the prompt, and everything sent into it was held up until 13:32. On 12-07 only a sub-agent waited; the director's main conversation carried on, and after I asked, the director could still stop the workflow and rerun the unfinished part with revised instructions. Until I asked, though, it had not noticed that the sub-agent was waiting.

I think where the wait sits decides the cost: when the director is stuck, everything that goes through it stops; when a sub-agent is stuck, mainly its workflow is delayed. On 12-07 the director itself was not stuck, and in those 10 minutes no script notice happened to be due for it, so nothing was held back. While the permission prompt is shown in the director's pane, though, script notices wait; the longer a sub-agent stays stuck, the longer they wait.

I think the more serious consequence of the director getting stuck is that work gets delayed: another role may be waiting for the director to pull replies together or make a decision before planned work can move. On 11-21 none of the other roles happened to need the director's reply before carrying on; if one had, it might have been held up along with the director, at worst for more than five hours.

The always-on agent on Lecture 19's [PDF pages 19-20](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=19) keeps each run short, and in the recording ([15:44](https://youtu.be/qGPH0rxoBwE?t=944)) the lecturer adds that when it is done, it writes back what it will need next time and goes back to sleep. Drawing on Anthropic's architecture guide, the [wiki](../lectures/19-proactive-agents.md#one-brief-run-in-an-ongoing-cycle) adds that a run waiting for approval can save its state and end, and a later run can carry on when the reply arrives. In neither incident did a run do this; in both, the wait sat on the permission prompt.

### If you also run always-on agents, check these five things

The parentheses show where my team stands now.

- When your permission check meets a command it cannot read, does it block it, let it through, or stop and wait for a person? (The director's side stops and waits for a person; the other roles' commands are blocked outright.)
- Is the agent that stops and waits the one that handles communication? (Yes: when the director stops, the other roles' communication with it stops too.)
- When waiting for approval, can the agent save its state and end the run, so that no run stays on the permission prompt? (The wiki's approach, drawn from Anthropic's guide; I have not done this.)
- Is scheduled work queued outside the session or inside it? (Inside the session, so it cannot go out while the session is stuck; what is sent in from outside also waits until the stuck command finishes.)
- When an agent sits on a permission prompt, does anyone get notified? (The watchdog notifies me once the director's pane has been on a prompt for 5 minutes. On 11-21 the notice arrived at 08:11, but I did not reply for hours, and the command did not finish until 13:32.)

## Course connections

### Comparison table: applied to my team

Below is a comparison table I made by applying course concepts to my own team, based on what happened on 11-21. Note that these mappings are fairly conceptual; I think they help in understanding the sections that follow.

| Course component | In my team | On 11-21 |
| --- | --- | --- |
| Orchestrator (Lecture 8, [PDF page 19](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=19)) | The director: it assigns work to the four roles and pulls together their reports | Stopped on the permission prompt; everything routed through it queued |
| A run (Lecture 19, [PDF page 20](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=20); same page for the rows below) | A stretch of the director's session from receiving one thing to going idle again | On the prompt from 08:05; did not end before the command finished at 13:32 |
| Event inbox | Messages sent into the director's session: the other roles' messages and notices from the team-management scripts | The other roles' 6 messages and the 09:09 audit notice queued until 13:32 |
| Timers | Messages scheduled inside the session | The 08:57 morning message did not go out at 08:57; the director sent it itself at 13:33 |
| Memory | The director's and the other roles' memories and work records | One new director memory afterwards |
| Permissions | The command check (on Claude Code's hook mechanism) and the permission prompt | A prompt appeared (the command check could not parse the quotes and returned "ask") |
| Outbox → The user | The watchdog notifying me | Notice at 08:11 |
| The answer, as an event | My pressing Allow | Not a new event; it let the command that had been stuck since 08:05 run to completion |

### Lecture 8's orchestrator → the director

- In [Lecture 8: Centralized: delegate through an orchestrator](../lectures/08-multi-agent-systems.md#centralized-delegate-through-an-orchestrator), the Tradeoff on [PDF page 19](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=19) reads "Central oversight simplifies coordination, but the orchestrator can become a bottleneck".
- I map the director to the orchestrator here: it assigns work to the four roles and pulls together what they report. On 11-21 it stopped on the permission prompt. The 6 messages the other roles sent it were held up until 13:32, and the scripts held back the audit notice until the prompt cleared at 13:32. The other roles' own work did not stop, but their communication with the director stopped for more than five hours. **This bears out the trade-off.**
- **What differs**: the wiki says the orchestrator has to process the results and make the next decisions; in my case it was waiting for approval.

### Lecture 17's "keeping users in the loop" → waiting for my approval

- In [Lecture 17: Wrong action: helpful intent can exceed appropriate authority](../lectures/17-safety-and-risks.md#wrong-action-helpful-intent-can-exceed-appropriate-authority), the wiki's notes record a classroom Q&A ([recording, 26:11](https://youtu.be/svGRZtwuUs4?t=1571); the quoted wording is the wiki's paraphrase, not a transcript): the lecturer concludes that "keeping users in the loop is a nice vision that sometimes just does not work in practice", because with many steps there are too many questions to ask.
- On 11-21 there was only one question, and the request arrived; the hard part was that the whole session stopped for the five-plus hours from the prompt until 13:32. **Here the case contrasts with the lecture.**

### Lecture 19's permissions and outbox → the command check and the watchdog notice

- In [Lecture 19: One brief run in an ongoing cycle](../lectures/19-proactive-agents.md#one-brief-run-in-an-ongoing-cycle), the wiki records this remark at [recording, 15:44](https://youtu.be/qGPH0rxoBwE?t=944) (the quoted wording is the wiki's paraphrase, not a transcript): the lecturer "singles out permissions and the outbox as the two parts that need extra design, since they cover what the agent may do when no one is watching and how its work gets back to you". 11-21 is **a case in point**.
  - The 11-21 case touched exactly these two parts.
  - Because the command check could not parse the quotes, the permissions side raised a permission prompt and handed the decision to a person.
  - The watchdog, which I map to the outbox, worked as designed, and the request reached me: it notified me at 08:11.

### Lecture 19's run → a run in the team's sessions

- The always-on agent in [Lecture 19](../lectures/19-proactive-agents.md#one-brief-run-in-an-ongoing-cycle) keeps each run short: it wakes when an event arrives and sleeps when it is done. When it needs a person's answer, the answer can arrive as a new event that wakes a later run. 11-21 **contrasts** with this.
- There are three differences:
  - My team's sessions stay open all day and do not sleep between runs.
  - The wiki's table says a consequential action may need approval first; on 11-21 approval was needed because the command check could not parse the quotes, not because the command was consequential.
  - Pressing Allow was not a new event; it let the stuck command run to completion, and the run had still not ended when the command finished at 13:32.
- I think the third difference shows why the course treats the answer as a new event: then no run has to stay paused while waiting for a person. On 11-21 the run did not end for about five and a half hours, and everything sent to the director queued.

### Lecture 19's Timers → the morning message scheduled inside the session

- Normally: the director schedules its morning message inside its own session, and when the time comes and the session is idle, the message goes out on time. This does the same job as Lecture 19's Timers: schedule it first, and wake the agent when the time comes.
- The anomaly on 11-21: the course's Timers sit outside the run and send an event in when the time comes; my morning message was scheduled inside the session and goes out only once the session is idle. That day the director was stuck on the permission prompt, the session did not become idle while it was stuck, and the 08:57 morning message did not go out at 08:57; the director sent it itself only after recovering, at 13:33. The 09:09 audit notice from outside also waited until 13:32, but at least it arrived on its own in the end. I read this as **a contrast** too.

### Related field note

- [Each layer signs only as itself](approval-ownership-in-agent-hierarchies.md) holds that an approval assigned to a person in advance has to wait for that person, while other work carries on. The 11-21 prompt was not assigned to me in advance, and during the five-plus hours from the prompt to 13:32, the director's other work was held up too.

## Limits and open questions

### Evidence boundary

- Scope: two incidents in one team, under one set of team-management scripts. Other tools or setups may not stop this way at a permission prompt.
- Checked: times and events, against the original records; the root cause was reproduced. Not recorded: the moment I pressed Allow on 11-21 (the records place it between 13:32:00 and 13:32:03), and the check's response at the time on 12-07 (passed afterwards to the version of the check installed on 12-07, the same command returned "ask" all 3 times). Not disclosed: what the 6 messages said.
- The cost was not measured: 11-21 was a Saturday, and none of the other roles happened to need the director's reply; there is no data on how much work would have been delayed on a workday.
- Not tried: saving state and ending the run while waiting for approval, and keeping each run short; this note mentions both only as proposals.

### Open questions

- When the director waits for approval, can it pause only that one command or, as the wiki suggests based on Anthropic's guide, save its state and end the run? After the run ends, can other messages sent to the director still come in?
- The parser still needs fixing. The director and the agent that maintains the team-management scripts suggest two steps: first add a note to the rules on how to write such commands (do not put quotes inside a `$( … )` that sits inside double quotes), then fix the parser so that the contents of `$( … )` are replaced with a placeholder and checked separately. On 12-09 I decided to do both and handed them to the agent that maintains the team-management scripts; once the fix is in, the test should look at the check's decisions, not just at whether the prompt goes away: harmless commands written this way should stop prompting, while a command that needs my approval should still be asked about and one that should be refused should still be refused. Checking only that the prompt is gone could miss a rule that has stopped working.
- When a sub-agent is stuck on a permission prompt, who should notice? The watchdog treated it as the director's pane being on a permission prompt, and the director found it only after I asked.
- A role that stays busy cannot be renewed in the early morning (see [The team](#the-team-five-roles-and-the-scripts-that-manage-them) for the times and retries). Work in progress that was not written back to the work records at wrap-up exists only in the old conversation.
- At each renewal the team-management scripts move the old conversation into an archive folder without deleting it, and every conversation since 11-02 was still there on 12-07. Local transcripts that have not been moved into the archive folder fall under Claude Code's `cleanupPeriodDays` setting, which defaults to 30 days; those older than that are deleted automatically, and both the conversation and any work in it that was never written back could be lost. My guess is that the approach in Lecture 19's section [One brief run in an ongoing cycle](../lectures/19-proactive-agents.md#one-brief-run-in-an-ongoing-cycle), keeping each run short and writing back when it is done, might help with the renewal problem; writing progress back to the work records at the end of every run should also effectively solve the problem of losing work in progress when a conversation is deleted. I plan to try it later.
