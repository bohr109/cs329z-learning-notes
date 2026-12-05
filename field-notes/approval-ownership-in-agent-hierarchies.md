# Each layer signs only as itself: deciding who owns which approval in a hierarchy of agent sessions

**Contributor:** [@samantha-yu-chen](https://github.com/samantha-yu-chen)

**Source type:** Personal experience. Building a product with a hierarchy of coding-agent sessions (one supervising session above several build sessions) in 2026.

**Evidence basis:** My own account of an approval rule I set in one project and the behavior that led to it. The coding-agent host's built-in safety check refused a relayed approval three times; each time, the same command was allowed once I gave the approval myself in the build session. Approvals recorded under the supervising session's own role were allowed for three tickets. The note describes the check's decisions, not its internal rule. The ownership rule is my project's own; the host does not verify it. Transcripts are not published and the system is anonymized.

**Course connections:** [Agent communication and delegation](../concepts/agent-communication-and-delegation.md#communication-does-not-settle-ownership-or-authority); [Lecture 8: Centralized orchestration](../lectures/08-multi-agent-systems.md#centralized-delegate-through-an-orchestrator) (PDF page 19); [Structured output and validation](../concepts/structured-output-and-validation.md#three-distinct-checks).

## Case and context

### The design question

When one person works through layers of agents, tasks travel down the layers easily. Approvals do not. The person approves something at the top; several layers below, an agent has to act on it. Who is allowed to record that approval, and in whose name?

### The setup

I am the requester. I talk mostly to a supervising session, which plans the work and starts one build session per ticket. The supervising session runs on a stronger model than the build sessions. The point of the hierarchy is to let the agents run for as long as possible without me supervising them. The supervising session keeps the build sessions moving, including while I am asleep or in a meeting, so my attention goes to the decisions that need me rather than to watching each ticket.

The sessions run inside a coding-agent tool, which I call the host. The host has a built-in safety check that reviews commands before they run; the check is part of the tool, not something I wrote.

Some things are protected. A build session cannot quietly change a test in the spec I approved. Changing one requires a command that records **who approved the change** and **why**. The record has roughly this shape (an illustration, not the actual command):

```text
change:   a test in the approved spec
approver: requester
reason:   "<why the change is approved>"
```

My own tooling only requires that the approver and the reason are filled in. It does not check that the named approver really approved.

### Two obvious answers, and why neither worked

**Pass the approval down.** The supervising session tells the build session "the requester approved this," and the build session records the change with my role as the approver. The host's safety check refused this, on the grounds that it undermined oversight. It refused three times. Each time, the same command went through once I gave the approval myself in that build session.

**Always ask the requester.** This is safe, but it pulls me into every build session for every change, and every change waits until I am back. That removes the reason for having a supervising session.

## Approach and evidence

### The rule: decide in advance which approvals each layer owns

What worked was neither of the two. It is a short table, agreed before the work starts:

| What is being changed | Who owns the approval | How it is recorded |
| --- | --- | --- |
| Something the requester approved (here, a test in the approved spec) | The requester, in their own words, in the session that records it | Approver: the requester. Reason: the requester's quoted words. |
| Something the supervising session approved (here, a test a ticket wrote for itself, accepted at the tests-ready checkpoint) | The supervising session | Approver: the supervising session, named as itself. Reason: the matching row in the build plan. |

```text
requester ---------------- supervising session ---------------- build session
owns: the approved spec    owns: each ticket's own tests
signs as "the requester"   signs as "the supervising session"
(own words, in the         (never as the requester)
 recording session)
```

In practice:

- For the first row, the build session asks me one short question in that session, quotes my answer as the reason, then runs the command.
- For the second row, it does not stop for me at all.
- A refusal is a stop. The session does not look for another route.

### Where the supervising session's authority comes from

I grant it. The table is one case of a risk-based rule I set as the requester:

- **High risk always comes to me.** That means security, personal data, money, data loss, or a change to the meaning of something I approved. The first row of the table is in this group.
- **Everything else is decided by the supervising session**, when it agrees with the build session's recommendation. If the two disagree, or the supervising session judges that a person should look, it comes to me.
- **Each decision the supervising session takes is listed in the pull request**, so I can read it afterwards.

The final approval sits with the supervising session because it runs on the stronger model. The purpose is speed: an error is checked and approved quickly, and I accept fixing something later over making each change perfect before it moves.

The risk category is decided first. Two models agreeing is a condition for the supervising session to approve; it is not evidence that the change is low risk.

A build session knows which row applies from the standing instructions every session reads, and from where the test lives: in the spec I approved, or in the build plan as the ticket's own test.

### What I observed

The ownership rule above is my project's. The host knows nothing about the table, so its decisions say nothing about whether the rule was followed.

- The refused commands were well formed and named a real approver role. The observed difference between a refusal and an allowed run was the provenance of the approval: a message from another session, or my own words in the session running the command.
- The check allowed second-row approvals, recorded under the supervising session's own role, for three tickets. That shows what the host allowed in those cases. It does not show that the host checked the supervising session's authority, and the approver label alone does not establish that anyone did.
- I have no evidence that the host separately judged whether the proposed test change was appropriate.
- Inside the build session, a relayed approval arrives as text from another session. The build session has nothing to check it against, so an accurate relay and an invented one look the same to it. This point is an inference from the setup.

## Lessons and trade-offs

- **In this project, the fix for relayed approvals was ownership, not escalation.** Sending every approval back to me would have been safe and would have stopped the work whenever I was away. Deciding in advance which layer owns which approval kept my sign-off for what was mine and let the rest keep running without me.
- **An agent can approve, in its own name, when the person has granted that.** The supervising session's authority comes from my rule, not from the host allowing the command. The problem was never that an agent approved something. It was writing a person's name on a decision that person did not make in that place. A relayed "the requester approved this" is a report about an approval; it can be accurate and still not be the approval.
- **Trade-off: speed for the low-risk part, one interruption for the rest.** Anything in the first row still waits for me, overnight included. The table does not remove that cost. It limits it to what I own, so everything else keeps running, and it also stops the opposite mistake, where a session halts for me on a change that was never mine to approve. In return I accept that the supervising session may approve something I would have changed, and that I find it in the pull request afterwards.

## Course connections

### Delegation moves work, not authority

[Lecture 8's centralized pattern](../lectures/08-multi-agent-systems.md#centralized-delegate-through-an-orchestrator) has an orchestrator divide the task, assign work, and decide what happens next ([PDF page 19](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=19)). The [agent communication and delegation](../concepts/agent-communication-and-delegation.md#communication-does-not-settle-ownership-or-authority) page states that receiving another agent's instructions does not establish that it has authority to authorize an action. That page says what a message cannot do. This note adds a way to work with it: the person grants each layer its own approvals, and each layer signs as itself. The table and the risk rule are my extension, not the lecture's.

### Approval provenance, read as an authority check

[Structured output and validation](../concepts/structured-output-and-validation.md#three-distinct-checks) separates shape, meaning, and authority. What I observed is narrower than that framework: the commands were well formed, and they ran only when the approval came from me directly. I did not observe a meaning check. Reading the refusals as an authority check that depends on where the approval came from is my interpretation.

### How this relates to three nearby field notes

- [Approving a memory correction did not verify the claim](inferred-attribution-in-durable-memory.md) is about a person who did approve, where the approval was then read as checking the content. Here the question is earlier: whose approval it is at all.
- [Hooks as guardrails, skills as advice](hooks-as-guardrails-skills-as-advice.md) is about where a rule should live. In my case the refusal came from the host, not from anything I wrote, so this note is about working with such a check, not building one.
- [Agree on the problem before the agent builds](first-principles-document-against-drift.md) is about keeping long agent work from drifting away from the problem. This note covers one guard that serves the same goal during unattended runs: the approved spec's tests change only with the requester's own approval. The two work together: one fixes what the work is for, the other stops an unattended session from quietly changing it.

## Limits and open questions

### Evidence boundary

- The case covers three refusals and three accepted tickets in one project, on one host.
- The rule is preventive. Every relayed approval in this case was accurate; the risk it guards against is a relay that is not, which the build session cannot tell apart.
- The check belongs to the host. Its decisions are reported as observed, and its rule may change.
- Nothing in my setup verifies the ownership rule. The sessions follow it because they are told to, and my tooling records whatever approver it is given.
- I have not measured how often the supervising session's approvals were ones I would have made. Lecture 8 notes that [more agents may repeat the same mistake](../lectures/08-multi-agent-systems.md#behavioral-problems-more-agents-may-repeat-the-same-mistake); a stronger model agreeing with a weaker one does not rule that out.

### Open questions

- Could an approval be passed down in a form the lower session can verify, such as a pointer to the requester's original message, instead of asking again?
- Where should the boundary between the two rows sit as the project grows?
- Who should decide whether a change is high risk: the build session that proposes it, or the supervising session that would otherwise approve it?
- With more than two layers, does each layer need its own row, and who decides the rows?
- On a host without such a check, what would stop a build session from recording a relayed approval in a person's name?
