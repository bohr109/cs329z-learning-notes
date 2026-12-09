# Agree on the problem before the agent builds: a first-principles document against drift

**Contributor:** [@samantha-yu-chen](https://github.com/samantha-yu-chen)

**Source type:** Personal experience. Working with coding agents on a proof of concept (POC) for a startup product in 2026.

**Evidence basis:** My own account of one project: how the POC drifted, the working habit I use to keep it on track, and where that habit fits in my build workflow (standing instructions, build prompts, and a checker). Transcripts are not published. The first-principles document shown below is an illustration of its shape, not the project's actual file.

**Course connections:** [Lecture 1: Challenges previewed by the course](../lectures/01-introduction-to-agentic-systems.md#challenges-previewed-by-the-course) (long-horizon drift, slide 61; asking for missing preferences, slide 65); [Lecture 6: Context management](../lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75) (preserving requirements and constraints across calls); [Lecture 8: A failure taxonomy](../lectures/08-multi-agent-systems.md#a-taxonomy-locate-the-failure-before-proposing-a-fix) (task derailment, disobeying task specifications); [Lecture 10: Specification → Evaluation](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#specification--evaluation); [Lecture 1 companion: The Mom Test and question framing](../lectures/01f-sycophancy-and-question-framing.md); [Context engineering](../concepts/context-engineering.md).

## Case and context

### What we were trying to prove

The product was an early-stage startup project. We wanted to turn it into a **multi-tenant** product: several customers (tenants) share the same system, but each one's data stays behind its own wall.

The hard part was governance for the agents inside the product. When an agent fetches memory or context from the shared intelligence layer, it must only ever see memories inside its own tenant's wall. That covers who can access which data, how the agent fetches from memory, and proof that the context it uses came from the right place.

Before building this into the product, we needed a POC that answered one question: **does this method of keeping a hard boundary actually work?** It was meant to be small and to prove one thing.

### What happened instead

I worked through the design with coding agents. Each step looked reasonable: add a way to manage tenants, add request handling, add workflows around it. By the end, the POC had grown into something much closer to a general service-management platform (a ServiceNow-like system) than a proof of a boundary.

Nothing was broken. The app worked and solved *a* problem. It just wasn't the problem we set out to prove. The question "can an agent ever reach memory outside its wall?" was buried under features nobody had asked for.

## Approach and evidence

### Noticing the drift

Drift is common in long agent conversations. The agent takes the most direct path to whatever the latest message asks for, and each step builds on the one before. If no one restates the goal, the goal quietly becomes "make the current thing more complete."

I noticed it when I tried to explain what the POC had shown and couldn't connect most of what had been built to the original question.
### The habit: ask for first principles, more than once

What I do now, before and during the work, is ask the agent questions like:

- What are the first principles behind this discussion? What are we actually trying to solve or prove?
- Have we drifted away from the original problem or core objective?
- What is truly a MUST, and what is just nice to have?

I usually need to ask the first question more than twice. The first answer is often a restatement of the solution we're already building. Later answers, after I push on "why," get closer to the core issue. The point isn't for the agent to find the answer for me. The questions make *me* get my head around the problem.

### Writing it down as a document the agent reads

Once the first principles are clear to both me and the agent, I ask the agent to write them down as a short document in the project. I don't write it myself; the agent writes everything, and we both check the work against it. The document is for the app as a whole: it stays the same for the entire app, not just for one change. The shape looks like this (illustration, not the project's real file):

```markdown
# First principles: tenant memory boundary POC

## What we are trying to prove
An agent serving tenant A can never fetch memory or context belonging to tenant B.

## Why it matters
Customers will only trust a shared product if their data cannot leak across tenants.

## MUST (the POC fails without these)
- A hard boundary enforced outside the agent, not by the agent's own judgment.
- A way to show which tenant every piece of fetched context came from.
- A test that tries to cross the wall and is expected to fail.

## NOT in scope (nice to have, later)
- Tenant management screens, ticketing, workflows, billing.
```

### Checking for drift during the conversation

Writing the document down is not the end of it. Throughout the conversation, the user and the agent should keep checking in on whether the work has drifted from the first principles, especially when the agent doesn't notice it on its own. The agent won't stop halfway through to say it is drifting, so the user has to ask, for example: "Do you think we are drifting from our first principles?" Then one of two things happens:

- **The person makes the call.** The agent's answer is input; the person decides whether the work is still on track.
- **The agent refreshes its memory of the first principles.** I ask it to re-read the document and restate what we are trying to prove. Then the conversation can carry on, and the agent can help steer us back. I still check whether it has.

After a few rounds of conversation, the person should always be able to say what they are trying to solve, what the core principle is, and what core issue they are trying to get to.

### Where the first principles get loaded

A file in the repo means the agent *can* read it, not that it *has*. In my workflow the goal gets back in front of the agent in three ways, from softest to hardest. The first two carry the first principles, which cover the whole app. The third carries the narrower goal of a single change.

| Stage | How the goal comes back | Strength |
| --- | --- | --- |
| Brainstorming, in a desktop chat | Every three to five rounds I ask what the core problem is and what must be locked in. Nothing reloads automatically; it depends on the person remembering to ask. | A habit |
| Building | The first-principles file is referenced from the repo's standing instructions file (`AGENTS.md`), which works like a system prompt. After I plan and break down the tickets, the agent writes the prompt I paste into the Claude Code CLI to run the build, and that prompt names the files to read before starting. | An instruction the agent is told to follow |
| Checking | In my harness, a checker loads the original request for each change, which states the goal of that one change, and judges the change against it. It does not depend on what the conversation remembers. This is separate from the first principles: they stay the same for the whole app, while each change has its own request. | A hard reload, for one change |

None of these makes the agent comply. The first two tell it what to read; the checker can only catch a change that doesn't match the goal. Whether a CLI loads `AGENTS.md` by itself also depends on the host, so it is worth checking which standing instructions file yours reads.

### Who decides what a MUST is

The MUST list is a human decision. Without it, the agent can still produce a working app, because there are always many working apps. The MUST list is what makes the result an answer to *our* question. An agent has no way to know which business need is core unless someone tells it.

## Lessons and trade-offs

- **A working result is not the same as the right result.** The drifted POC worked. That is exactly why the drift was easy to miss.
- **Drift comes from many small reasonable steps, not one bad one.** No single change looked wrong, so reviewing changes one at a time didn't catch it. Checking each change against the original goal did.
- **The first answer to "what's the core problem?" is often the current solution, restated.** Asking again, and asking why, is where the thinking happens.
- **A written goal outlives the conversation, but only helps when it is loaded.** Restating the goal in chat helps for a while. A file in the repo is a durable reference: it survives the conversation and gives a person something concrete to check a change against. It reaches the agent only when something loads it, and even then the agent may not follow it, so the check-ins and the checker still matter.
- **"Not in scope" is as useful as "in scope."** Listing what we deliberately won't build gave both me and the agent a clear reason to say no.
- **Trade-off: time up front versus time lost later.** Agreeing on first principles takes a few rounds of conversation before any code. In this case, skipping it cost far more: a POC that had to be re-scoped to answer its original question.
- **The judgment stays with the person.** The agent can help restate and challenge the goal, but deciding what the business actually needs (why is the customer asking for this?) is the human's job.

## Course connections

### Drift is one of the course's named challenges

[Lecture 1's challenge map (slide 61)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=61) lists long-horizon work, asking how an agent keeps relevant context "from being buried or drifting over time." This case is that problem at the level of the *goal*, not just a single fact. The same lecture's example of an agent acting before [asking for missing user preferences (slide 65)](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=65) is close to what happened here: the missing input was the MUST list, and the agent filled the gap with reasonable guesses.

### Keeping requirements alive across calls

Lecture 6 names two principles for context management: focus the context on what the task needs, and preserve continuity so requirements, constraints, and progress survive across calls ([PDF page 59](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=59); see [context engineering](../concepts/context-engineering.md)). A first-principles document is one simple way of applying the continuity principle by hand: the core requirement is written outside the conversation, so a durable copy survives when the conversation grows or gets summarized. That copy only helps once it is loaded back into the model's context. Saving a file does not by itself keep the requirement in front of the model; in my workflow it comes back through the check-ins, the build prompt, and the checker described above. Reading it this way is my interpretation, not a claim from the lecture.

### Task derailment

[Lecture 8's failure taxonomy](../lectures/08-multi-agent-systems.md#a-taxonomy-locate-the-failure-before-proposing-a-fix) lists "disobeying task or role specifications," "task derailment," and "failing to ask for clarification" among observed failure types. The taxonomy is about multi-agent systems. This case involved one person and one agent, but the failure looks similar: when the task specification only lived in early messages, later work wandered away from it.

### Who checks the output

[Lecture 10](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#specification--evaluation) describes a shift from "Specification → Evaluation" and leaves "Evaluator = ?" open ([PDF pages 26-28](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=26)). In a discovery POC, my answer is the person who owns the business question. The MUST list works like a small evaluation: a result passes only if it proves what the MUST items require, however complete it looks otherwise. This is my extension, not the lecture's.

### How the question is framed

The [Mom Test companion](../lectures/01f-sycophancy-and-question-framing.md) explains how handing a model a confident conclusion invites it to agree. A vague request has a similar effect: the agent fills in the blanks with its own assumptions and carries on. Asking "what are we actually trying to prove?" puts the problem back on the table instead of the current solution.

## Limits and open questions

### Evidence boundary

- The document example is illustrative. The real project's file contained project-specific details that aren't shared here.

### Open questions

- **What else can prevent drift during brainstorming, before any solution is proposed?** The first-principles document helps once the core problem is clear. In the earlier brainstorming stage, when the conversation continues with the agent in a single window, what other methods keep it from drifting?
