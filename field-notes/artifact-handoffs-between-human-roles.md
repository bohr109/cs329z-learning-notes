# What crosses the role boundary when each person brings their own agent? Artifacts and handoff records across a software development lifecycle

**Contributor:** [@max9159](https://github.com/max9159)

**Source type:** Personal experience, with a short walkthrough of my own open-source tool.

**Evidence basis:** My firsthand account of using Agent Context Store (ACS), a tool I wrote, on multi-person development work inside a company. The business analyst (BA), system analyst (SA), developer (DEV), and QA roles are different people, each working with their own coding agent. No more than five real tasks passed between different people this way, across BA to SA, SA to DEV, and DEV to QA. I was one of the two people in each handoff, or present for it. The tasks, tickets, and code are company information and are not described. I kept no record of follow-up questions or rework and ran no comparison, so this note reports no measured benefit. What I say about the tool comes from its public source at [v0.3.1](https://github.com/max9159/agent-context-store/tree/v0.3.1).

**Course connections:** [Lecture 8: Handoff](../lectures/08-multi-agent-systems.md#handoff-transfer-ownership-of-the-interaction) (PDF page 37); [Lecture 8: What the team costs](../lectures/08-multi-agent-systems.md#what-the-team-costs) (PDF page 12); [Shared state and task ownership](../concepts/shared-state-and-task-ownership.md#give-different-records-different-jobs); [Agent communication and delegation](../concepts/agent-communication-and-delegation.md#communication-does-not-settle-ownership-or-authority).

## Case and context

### The question

In our team a requirement goes BA, then SA, then DEV, then QA. Each role is a person, and each person works with a coding agent in their own sessions.

By the time the BA is done, the BA's agent session knows a lot: the requirement, the questions that came up, the options that got thrown out. The SA's agent starts in a fresh session, maybe in a different tool, and knows none of it. So what should cross that boundary?

### Two ways to do it

**Pass the conversation.** Hand over the chat history, or put every role's agent in one shared context. I didn't build this. A shared context grows with every role, and it can't tell you which lines are decisions and which were dropped halfway. That was a design call, not something I tried and measured.

**Pass a record.** Each role leaves behind a fixed set of documents. By default the BA writes a requirements spec, a user story, and acceptance criteria; the SA a design doc, decision records, and an API design; DEV an implementation note and a unit test note; QA a test plan and a sign-off. A handoff record then points the next role at them. They're plain Markdown files in Git, so they outlive the session that wrote them, they can be diffed and reviewed like code, and any agent tool can read them. This is what I built.

### What actually crosses

ACS is a command-line tool plus one skill file per role. The skill tells the agent which commands to run; the person describes the work and reviews what comes out. Everything lands in a folder, the store. The store can sit inside the project repository or in a repository of its own. Either way it's plain files in Git: ACS runs no Git commands, so getting the store to the next person is an ordinary push and pull.

```mermaid
flowchart LR
    subgraph S["Sender, e.g. BA, with their agent"]
        C1["Chat session<br/>stays here"]
    end
    subgraph ST["Store: plain files in Git"]
        A["Artifacts"]
        H["Handoff record"]
        P["Context package"]
    end
    subgraph R["Receiver, e.g. SA, with their agent"]
        C2["New chat session"]
    end
    C1 -->|"agent writes"| ST
    ST -->|"agent reads"| C2
    C1 -.->|"handoff prompt, pasted by a person"| C2
```

*The sender's conversation never leaves their session. The receiver's agent starts from the store, plus one short pasted prompt.*

| What crosses | What it is |
| --- | --- |
| **Artifacts** | The documents listed above, written from templates. Each has a header with a status and an approval status. |
| **Handoff record** | A small file naming the sending role, the receiving role, and the task's documents. |
| **Context package** | A list of the document paths selected for the receiving role. It points at files; it doesn't copy them. |
| **Handoff prompt** | A short message the sending agent prints when it finishes: what's ready, where the package is, what's still open. It's meant to be pasted into the receiving agent's session. |

The conversation stays behind. Nothing in the store holds chat history.

The files are the visible part. Around them, the tool does the bookkeeping people tend to skip:

- **Tells an incoming role where it stands.** One command lists which upstream documents exist, which are missing, and what this role is expected to produce.
- **Keeps a task's documents together and traceable.** Each document gets a stable ID, sits in the task's folder, and has a header slot for the sources it was built from. The skill tells the agent to fill that in.
- **Warns when a handoff gets too big.** The package reports its estimated size against a budget. Past the threshold, the skill tells the agent to split the work into self-contained phase documents, never by arbitrary length and never relying on chat memory.
- **Lets a task start mid-relay.** Not every task begins with a BA. A later role can be the entry point, and its skill has the agent record a handoff from "system", so the store shows the earlier roles didn't run.
- **Logs what happened.** Every document, handoff, and package the tool creates gets a timestamped entry per task, and a local board shows which role each task is waiting on.

## Approach and evidence

### What the tool checks, and what it leaves to people

Short version: the tool checks that documents exist and what their status fields say. Everything else is on people.

- **Checked in code.** `acs handoff check --from <role> --to <role> --task <id>` fails if a required document type is missing or isn't in the required state ([CLI](https://github.com/max9159/agent-context-store/blob/v0.3.1/src/packages/cli/src/index.ts#L589-L601), [`checkHandoffPolicy`](https://github.com/max9159/agent-context-store/blob/v0.3.1/src/packages/core/src/index.ts#L1815-L1853)). That's the form the receiving skills use ([SA skill](https://github.com/max9159/agent-context-store/blob/v0.3.1/src/packages/cli/agent-config/skills/acs-sa/SKILL.md#L35-L40)). The other form, `acs handoff check <id or path>`, only checks the handoff record's structure and that the files it lists exist ([CLI](https://github.com/max9159/agent-context-store/blob/v0.3.1/src/packages/cli/src/index.ts#L603-L611), [`checkHandoff`](https://github.com/max9159/agent-context-store/blob/v0.3.1/src/packages/core/src/index.ts#L1189-L1225)).
- **An instruction, not enforcement.** The receiving role's skill tells the agent to run the `--from --to --task` check before starting, when an upstream handoff exists. If the agent skips it, or it fails, nothing stops the next command.
- **Left to people.** Whether the content is right, and who approved it. At the BA, SA, and QA handoffs, the skill tells the agent to ask a person and then set the approval field itself ([BA skill](https://github.com/max9159/agent-context-store/blob/v0.3.1/src/packages/cli/agent-config/skills/acs-ba/SKILL.md)). The tool reads the field. For these document approvals it doesn't record who said yes. Separately, `acs handoff approve` marks a handoff record approved and stamps it with a time and, if the caller supplies one, a reviewer name ([CLI](https://github.com/max9159/agent-context-store/blob/v0.3.1/src/packages/cli/src/index.ts#L628-L644), [`approveHandoff`](https://github.com/max9159/agent-context-store/blob/v0.3.1/src/packages/core/src/index.ts#L1310-L1317)). No role skill calls it. That name isn't authenticated, so it shows what the caller supplied, not who approved.

One more gap: the handoff record has a summary field and an open-questions field. Both start as placeholder text. The ID/path form accepts the placeholders, and the `--from --to --task` form doesn't read the record at all.

### What I saw

No more than five tasks crossed between different people, over three boundaries: BA to SA, SA to DEV, and DEV to QA.

In those tasks, the person picking up the work opened a new agent session and started from what was handed over: the prompt, the package, and the documents it lists. The work got going from there. I saw this firsthand.

That's all I can claim. I didn't record which files the receiving agent actually opened, what the two people said to each other outside the store, or whether something was missed and caught later. "The receiver could start" is not "the receiver had everything."

## Lessons and trade-offs

- **Decide what crosses, on purpose.** Each person's agent session holds context the next person's agent won't have. If you don't choose what gets handed over, the default is whatever someone remembers to paste. We chose documents over conversation: the receiver gets decisions, not the path to them. The intended payoff is a smaller, cleaner starting context, which I didn't measure. The cost is plain: whatever the sender didn't write down is gone.
- **Ask what "approved" actually proves.** In our setup a document's approval proves a field says approved. A person was supposed to be asked first, but an agent that sets the field without asking passes the same check. We also used the tool's handoff approval command. It can record a reviewer name, but the name is whatever the caller supplied. If a sign-off matters to your team, find out whether your process records who gave it.
- **Separate what code enforces from what an agent is told to do.** Take our handoff check. The check itself is code: if a required document type is missing or isn't in the required state, it fails every time. But nothing forces it to run. A skill file tells the receiving agent to run it first, and if the agent skips it, or ignores a failure, the next command still works. So what we have is a reliable check behind a reminder, not a gate. Any rule you give an agent through a prompt or a skill file has the same gap.
- **A handoff isn't free, so pick your boundaries.** Each one means documents, a record, and a package. I didn't measure the cost, and this evidence can't say which boundaries earn it. It's worth asking before you formalize every one.

## Course connections

[Lecture 8's handoff](../lectures/08-multi-agent-systems.md#handoff-transfer-ownership-of-the-interaction) transfers control to the receiving agent, with relevant conversation history and task details following ([PDF page 37](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=37)). Here the two agents belong to different people, and I chose not to forward the history, so documents stand in for it. Calling a person-to-person relay a handoff in the lecture's sense is my reading, not the lecture's claim.

[The lecture's list of team costs](../lectures/08-multi-agent-systems.md#what-the-team-costs) includes information loss: a handoff may omit evidence or constraints the next agent needs ([PDF page 12](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=12)). Passing a record accepts that risk on purpose. I have no count of what, if anything, was lost.

[Shared state and task ownership](../concepts/shared-state-and-task-ownership.md#give-different-records-different-jobs) gives different records different jobs. As I read it, the handoff records are the closest thing ACS has to a task ledger, and there is no task claim at all: nothing records which person has picked up a task.

[Agent communication and delegation](../concepts/agent-communication-and-delegation.md#communication-does-not-settle-ownership-or-authority) says a message doesn't settle authority. Same here: an "approved" field reports an approval. It isn't proof that one happened.

Two nearby field notes:

- [From screenshot specs to a UAT bottleneck in a two-person team](visual-contracts-for-a-two-person-agent-build.md) has two people agree on a spec pull request before the engineer hands the work to an agent harness. This note has four roles, each with their own agent.
- [Each layer signs only as itself](approval-ownership-in-agent-hierarchies.md) asks who may record an approval, and in whose name, across layers of agent sessions. My tool has the same gap between people.

## Limits and open questions

### Evidence boundary

- This is one team's experience with one tool, over no more than five tasks. Treat it as a single case, not as evidence that this approach works in general.
- I wrote the tool. I'm inclined to see it working, so weigh my account accordingly.
- The observation is firsthand but unrecorded: no log of follow-up questions, missed items, or rework.
- No comparison against passing chat history, or against working without the tool.
- The tool description is my reading of the source at v0.3.1, not a count of how often any check ran or failed in real tasks.

### Open questions

- What's the smallest handoff record that lets the receiver start?
- Should the sending side run the same check, in code, before a handoff can be created? That still wouldn't show a person approved.
- Can an approval be tied to an authenticated person, instead of a field any agent can edit or a name any caller can supply?
- Which boundaries are too small to be worth a record?
