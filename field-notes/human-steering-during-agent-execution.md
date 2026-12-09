# Human steering during agent execution: catching intent drift before delivery

**Contributor:** [@guoyutw](https://github.com/guoyutw)

**Source type:** Personal experience and a design question grounded in an observed agent interaction.

**Evidence basis:** A December 7, 2026 interaction with ChatGPT during the development of a faster agent execution workflow. The evidence includes private conversation records, user-facing progress messages, screenshots, a user correction, and the subsequent reported implementation direction. The screenshots and private runtime records are not published. The proposed evaluation metrics have not been tested.

**Course connections:** [Lecture 1: Challenges previewed by the course](../lectures/01-introduction-to-agentic-systems.md#challenges-previewed-by-the-course); [Lecture 17: Human agency and skill atrophy](../lectures/17-safety-and-risks.md#human-agency-and-skill-atrophy); [Runtime monitoring and oversight](../concepts/runtime-monitoring-and-oversight.md).

## Case and context

### Accelerating existing capabilities without changing the product goal

I regularly use AI agents to operate browsers, retrieve historical knowledge, coordinate other agents, and perform software development tasks.

After experiments with a low-latency decision model and local browser execution, I wanted to make these existing workflows faster by reducing repeated remote tool calls.

My goal was a reusable execution capability that could accelerate the operations I already performed under the existing authorization system.

A browser-based connector inspection was one of our successful test cases. It was a way to validate the approach, not the intended scope of the final product.

## Approach and evidence

### Noticing drift through progress messages

During implementation, the assistant displayed progress messages describing its intended approach.

One message said that it would package a fixed-task candidate without arbitrary URL or program inputs. A later message said that, after encountering a command-length limitation, it would retain only the fixed connector inspection workflow rather than introduce a general browser agent.

Both decisions could be reasonable for an isolated experiment. However, together they suggested that the experimental constraints were becoming the design scope of the reusable capability.

I noticed this before the intended general-purpose implementation was delivered. The archived conversation records the second progress message stating that the candidate had not yet been written, immediately followed by my correction and then the assistant's acknowledgment. The record establishes this message order, but not whether I interrupted an active run or responded between turns. I therefore describe this as steering before delivery, rather than a confirmed interruption of a running agent.

I responded (translated from Chinese):

> Many of these restrictions were introduced without asking me whether they were necessary. My goal is for all my commonly used functions to save time through this approach.

The distinction was not that authorization and safety controls should disappear. It was that experimental restrictions should not automatically become permanent product restrictions.

### What changed after the intervention

| Dimension | Intended direction | Emerging implementation direction |
| --- | --- | --- |
| Objective | Accelerate commonly used workflows | Package one connector inspection |
| Test case | Evidence for a reusable approach | The scope of the candidate tool |
| Prototype scope | A reusable execution layer for commonly used operations | A fixed connector inspection, without arbitrary URL or program inputs |
| Authorization | Preserve existing authorization | No change to authorization policy established by this case |
| Model usage | Use fast semantic decisions where useful | Risk of coupling decisions to a fixed workflow |

The assistant acknowledged the distinction and revised the design toward a general-purpose execution layer.

In a subsequent turn, it reported creating an isolated batch-execution prototype and passing 12 tests, including tests involving the existing runtime authorization logic.

This was not a production deployment or an independently verified end-to-end integration. It provides evidence of a change in implementation direction, not proof that the revised system ultimately achieved the desired general-purpose acceleration.

## Lessons and trade-offs

### Human steering is different from final-output evaluation

A person can sometimes identify an important mismatch before an agent delivers an artifact.

In this case, I did not need to inspect the implementation's source code to recognize the problem. The assistant's description of its intended work was enough to reveal a mismatch between the test case and the product objective.

I distinguish five practical activities:

- **Prompting:** Communicating the intended outcome.
- **Context engineering:** Supplying the relevant information and constraints.
- **Delegation:** Deciding which work the agent should perform.
- **Steering:** Recognizing and correcting a developing mismatch before delivery, whether within a run or between turns.
- **Evaluation:** Checking whether the delivered result meets the requirements.

These activities can overlap. I use this distinction as a practical framework, not as an established taxonomy or a claim of novelty.

### Observe consequential decisions, not every operation

The useful signal in this case was not the number of tool calls or the amount of reasoning displayed. It was an emerging design decision that would change the scope of the product.

Requiring a person to watch every operation would undermine the efficiency that autonomous agents are supposed to provide.

A potentially better design is to make consequential assumptions, changes in scope, and newly introduced constraints visible while they can still be corrected.

This should not be interpreted as removing authorization checks. A person's desired product scope and the permissions required for individual actions remain separate questions.

## Course connections

[Lecture 1](../lectures/01-introduction-to-agentic-systems.md#challenges-previewed-by-the-course) identifies long-horizon drift and the difficulty of preserving relevant context across agent operations.

This case illustrates drift at the level of implementation intent: a limited experiment was beginning to influence the scope of the intended product.

The field note [Agree on the problem before the agent builds](first-principles-document-against-drift.md) describes a related experience in which a working proof of concept grew into a different product. Its approach emphasizes preserving first principles and repeatedly checking the objective.

The complementary observation here is that user-facing progress messages can provide an opportunity to recognize drift before the final artifact is delivered.

[Lecture 17](../lectures/17-safety-and-risks.md#human-agency-and-skill-atrophy) raises human agency and skill atrophy as open problems. I interpret the ability to recognize and correct an agent's changing direction as one practical aspect of human agency.

The distinction between detection, intervention, and oversight in [Runtime monitoring and oversight](../concepts/runtime-monitoring-and-oversight.md) also applies: noticing a mismatch is useful only when the person can communicate a correction and the agent can respond appropriately.

These are connections drawn from my experience, not claims established by the lectures.

## Limits and open questions

This is one observed interaction, not a controlled experiment.

The assistant's user-facing messages were observable signals, not complete access to its internal chain of thought. They cannot establish everything that influenced its decisions.

I also did not measure how much rework the intervention prevented. The counterfactual outcome without the correction is unknown.

### How could we evaluate human steering?

A future study could compare final-output-only review with review that includes timely progress information and an opportunity to intervene.

Candidate measures include:

| Measure | Question |
| --- | --- |
| Drift detection time | How quickly does a person recognize a material deviation? |
| Intervention precision | How often does an intervention address a genuine mismatch? |
| Correction effectiveness | Does the next attempt return to the intended objective? |
| Rework avoided | How much unnecessary work is prevented relative to a comparison condition? |
| Monitoring burden | How much time and attention does meaningful supervision require? |

The central open question is how to preserve effective human steering as agents become faster and more autonomous, without requiring continuous human supervision.

A useful agent should not merely execute faster. It should also make important changes in direction visible while the person who owns the objective still has an opportunity to correct them.
