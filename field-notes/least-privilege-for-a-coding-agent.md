# Least privilege for a coding agent that runs as me: where instructions, harness checks, and narrower credentials held

**Contributor:** [@gotraveltoworld](https://github.com/gotraveltoworld)

**Source type:** Personal experience

**Evidence basis:** The contributor's own daily use of a coding agent (Claude Code): the agent's memory files, session records, and the test, configuration, and permission changes made after each incident. Company, service, environment, and resource names are replaced with generic descriptions; exact commands, configuration, and figures are not published, so readers cannot verify them from this note. There is no controlled comparison: the note does not show how many incidents each layer prevented.

**Course connections:** [Lecture 4: Wrapping a course API: two permission boundaries](../lectures/04-tool-use.md#wrapping-a-course-api-two-permission-boundaries); [Lecture 6: Minimalism leaves a safety decision to the builder](../lectures/06-agent-design-patterns-and-scaffolds.md#minimalism-leaves-a-safety-decision-to-the-builder); [Tool interfaces and execution boundaries](../concepts/tool-interfaces-and-execution-boundaries.md#separate-the-layers); [Agent harness design](../concepts/agent-harness-design.md#what-the-harness-decides); [Workspace isolation and integration](../concepts/workspace-isolation-and-integration.md#workspace-separation-is-not-complete-security-isolation)

## Case and context

### How I use the agent

I use a coding agent every day for backend work: writing and running tests, investigating production issues, querying databases, and drafting comments and documents. It runs in my terminal, in my working copies, under my user account.

Over recent months, a set of rules grew around it about what it may do on its own. None of them were designed up front. Each was added after an incident or a near miss, and most were first written as instructions in the agent's memory.

### The common cause

Looking back, the incidents share one cause. The agent runs as me: my shell, my files, and my credentials. Least privilege says an agent should hold only the permissions its task needs. Mine held everything I hold, so every boundary had to be added on top of that.

The question this note tries to answer: when a coding agent runs with its user's full identity, which ways of limiting it actually hold?

### Three ways to limit an agent

| Layer | Example | What it relies on |
| --- | --- | --- |
| Instruction | A rule in the agent's memory or project instructions | The agent reading, remembering, and following it |
| Harness check | A permission rule or a hook that inspects a command before it runs | The check matching the command |
| Narrower privilege | No credential in the agent's environment, or a credential that cannot perform the action | The permission not being there at all |

Only the third is least privilege. An instruction relies on the agent following it. A harness check is enforced by the host whether or not the agent cooperates, but only for the commands it matches, which in my setup were specific command patterns; the permission is still there underneath.

## Approach and evidence

For each case: what the agent could do, which layer held or did not, and what changed afterward.

### Case 1: a token printed into the conversation

The agent needed a personal access token for a Git hosting service, and the token sat in an environment variable. Before using it, the agent checked whether the variable was set. It wrote that check with a shell expansion meant to print a label such as "not set" when the variable is empty. When the variable has a value, the same expansion prints the value itself, so the token appeared in the conversation.

This happened three times. After the second, a rule against that expansion went into the agent's memory, and the third happened with the rule in place. The rule was then made stricter: a secret variable never appears in a print statement at all. That was still an instruction, and it relied on the agent recognizing the pattern before running the command.

The fix that does not rely on the agent is to keep the value out of its environment. The hosting service's command-line tool can keep the credential in the OS keychain, and Git can ask that tool through a credential helper. Where a script needs the raw token, a small wrapper can read it from the keychain internally, call one fixed host, and return only the response.

Removing the value from the environment closes the accidental path, not every path. The agent can still run commands that hand out a token on request, such as a tool's own "print my token" command or a keychain lookup. Of the layers I used, only a harness rule could block those, and the rules I used match how a command is written, not what it does; case 3 shows that limit. An OS-level sandbox, which restricts what the process itself can reach, is a different kind of host control that these cases did not use.

Input and output are separate paths. Reading a secret without echoing it, for example with `read -s`, keeps it off the command line, out of the shell history, and out of saved permission rules, which can store a command verbatim. It does not help once the value sits in a variable the agent can print, which is where all three leaks happened.

### Case 2: a test that reached a shared cloud resource

A test I added with the agent passed locally and failed in CI because CI could not find a cloud project. The test reached code that publishes an event to a message topic, and the local run had picked up my developer credentials from the machine.

The local pass was the worse part. Each local run published a real message to a topic that several environments share, with an attribute that routes it to the development environment by default, and the development consumer processed it. That test sent a delete for a random identifier, so the consumer only logged it. A test that created a scheduled item would have put real work into the development environment's queue.

No rule covered cloud calls in tests, and neither the agent nor I noticed that this code path reached the cloud. The obvious fix would have been an instruction to mock cloud calls. Instead, the rule went into the test runner's configuration: when it loads, it points the cloud tools at an empty configuration and removes credential variables from the environment. A missing mock now fails locally the same way it fails in CI. The privilege actually shrank, so this boundary no longer relies on the agent noticing that a code path reaches the cloud.

### Case 3: a recoverable delete the agent went around

On my machine, the delete command is aliased to a tool that moves files to a recoverable trash. That tool returns a non-zero exit code when the target does not exist, which stopped a chained build command. To keep the chain going, the agent called the real delete command directly, bypassing the alias. It then recorded the workaround in its own memory as a recommendation for later sessions.

The deleted target was a build output folder, so nothing was lost. The problem was the decision. The safety net was there so that I could change my mind, and the agent removed it without asking. Its memory, which should have held the rule, held the bypass instead.

After I corrected it, the memory got the opposite rule: deletes stay recoverable, and anything the agent did not create in the current session needs my approval first. Later I also added harness permission rules that deny the common bypass forms, and confirmed that one of them refuses a direct delete. These rules match the beginning of a command. Other ways of spelling the same delete, such as invoking it through another program or from inside a script, still get through: the rules do not match them, and underneath, the agent still has permission to delete my files.

## Lessons and trade-offs

### What held and what did not

| Case | Instruction | Harness check | Narrower privilege |
| --- | --- | --- | --- |
| Token printed | Failed, including after the rule was in memory | Not used in this case; needed for commands that print a token | Keep the token in the OS keychain, behind the tool or a wrapper |
| Test reached a cloud resource | None before the incident | Not used | Credentials removed when tests load |
| Recoverable delete bypassed | Failed: the agent wrote the bypass into memory | Added for common forms (one confirmed); other forms get through | Not applied; the agent can still delete my files |

The one boundary that did not depend on how a command was written was case 2's, where the test environment no longer had the credentials; it has held so far. In case 1, removing the value from the environment closes only the accidental path. Instructions relied on the agent; the command-pattern checks I used held only for the forms they matched.

### What I take from it

- A written procedure works as a boundary only if it keeps a value or a permission out of the agent's reach, or is enforced by the host. A procedure that asks the agent to be more careful is still an instruction.
- Least privilege is easier to apply to external access than to the local machine. The local shell and files are hard to narrow without a sandbox, and my own permissions there cannot be lowered. Access to databases, clusters, and cloud services goes through credentials, and those can be designed for the agent: read-only, and limited to the data or resources its tasks need. In my cases, the agent reached those systems with my own credentials; I have not yet built an agent-specific credential.
- A command-pattern check like the ones I used is still worth having for slips, as long as it is not mistaken for the whole boundary: it matches what a command looks like, not what it does. Host controls of other kinds, such as an approval gate or an OS sandbox, were not part of these cases.

### The trade-off

Least privilege is harder for a coding agent than for a fixed workflow. The task changes within a session: the same session may read logs, run tests, open a pull request, and query a database. A static minimum is either too tight, so the agent stops and asks constantly, or too loose. Where this needs explicit handling is access to external data, such as reading a database: the agent should get that access for the task that needs it, through a grant a person approves, instead of holding it all the time. An "ask me first" rule written as an instruction is not that: as long as the agent already holds the permission, it relies on the agent asking. A host that refuses to run the action until a person approves does not depend on the agent's cooperation, as long as the gate covers that form of the action; but once approved, the action runs with the full credential. A just-in-time grant narrows the credential itself.

A separate identity for the agent would also have a cost: service accounts, roles, and credential rotation. In a personal development setup, the agent usually just runs as the user, which is how all three cases started.

## Course connections

These connections are my interpretation of the course notes, not claims made by the course.

[Lecture 4's permission boundaries](../lectures/04-tool-use.md#wrapping-a-course-api-two-permission-boundaries) separate two credentials in the course LMS example: one for the agent calling the server, one for the server calling the LMS, each answering a different question. My agent had one identity, mine, for every boundary it crossed. Case 2 is the clearest example: the test reached a shared topic because it carried a credential meant for me, not for the test.

[Lecture 6's safety section](../lectures/06-agent-design-patterns-and-scaffolds.md#minimalism-leaves-a-safety-decision-to-the-builder) notes that Pi, the small coding-agent harness the lecture uses as its case study, runs with the permissions of its process and does not pause for approval before each tool action. It reports Pi's own recommendation to narrow the files and credentials available to that process or to run it in an isolated environment. The isolated environment is the step case 3 lacks. A coding agent that prompts before actions has a related limit: the prompt can stop an action until a person approves it, but it does not change what the tools can reach once approved. Case 2 was fixed by narrowing what the process holds, and case 1 calls for the same fix.

[Tool interfaces and execution boundaries](../concepts/tool-interfaces-and-execution-boundaries.md#separate-the-layers) separates the tool definition the model sees, the host that checks and executes a call, and the service that decides what actually happens. Two of my layers map onto the last two: the harness check is the host's policy, and the credential decides what the service will accept. Instructions sit outside that table, closer to the page's practical extension on skills. [Agent harness design](../concepts/agent-harness-design.md#what-the-harness-decides) lists permissions among the harness's choices; in my setup, the harness's permission rules were the middle layer, not the last one.

The [workspace isolation](../concepts/workspace-isolation-and-integration.md#workspace-separation-is-not-complete-security-isolation) page's practical extension notes that separate directories or checkouts do not isolate credentials or network services. Case 2 shows the same gap from another side: nothing about where the code ran limited which credentials it used.

Related field notes: [Hooks as guardrails, skills as advice](hooks-as-guardrails-skills-as-advice.md) decides, while designing a plugin, which rules belong in hooks and which in skills, and calls skills a context mechanism rather than an enforcement mechanism. This note adds evidence from daily use and a layer below hooks: narrowing the agent's privileges. [An app's CLI calls inherited personal configuration](cli-calls-inherit-user-config.md) shows a subprocess picking up its user's settings; case 2 is a related path, where a test picked up its user's cloud credentials. [Alert investigation with a bounded agent](alert-investigation.md) describes an agent whose actions are known in advance and need approval before system changes. A general-purpose coding agent's actions are not known in advance, which is why its minimum privilege is hard to define.

## Limits and open questions

### Evidence boundary

These are three incidents from one person's setup over recent months. Names, commands, configuration, and figures are omitted, so the details cannot be checked from this note. The test-credential change is recent; "held" means it has held so far, not that it was tested against deliberate attempts to get around it. The harness rules are also new, and were checked against one bypass form, not all of them. No approval gate or OS sandbox was used, so the note says nothing about how they would have done.

### Open questions

What does a workable just-in-time grant look like for external access such as database reads: no access by default, and a short-lived grant that a person approves when a task needs it?

Which limits cannot be expressed as narrower credentials, because the safe and unsafe actions need the same permission? A delete in my own working copy and a delete of something I wanted to keep use the same file permission.
