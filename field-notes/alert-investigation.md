# Alert investigation with a bounded agent

**Type:** Personal experience and planned improvements

**Course connections:** [Workflows versus agents](../concepts/workflows-vs-agents.md); [Lecture 1](../lectures/01-introduction-to-agentic-systems.md); [Lecture 2](../lectures/02-llms-for-builders.md)

## The system

I built a back office system that investigates operational alerts. Code maps each alert to an appropriate skill. The skill prescribes which queries and checks to run, how to interpret the alert, and when the evidence supports a proposed response or requires human intervention. The model interprets the collected metrics and logs and explains its findings. The investigation node produces workflow-specific structured output for the execution phase. Depending on the workflow, this can contain parameters for launching an existing pipeline job or numeric values for increasing a resource. A programmatic verifier checks that the proposed values are legitimate. The workflow then pauses and presents the plan to a person; the programmatic execution node runs the system-changing action only after that person approves it.

## What I learned

As skills grew, it became harder for the model to apply every detail consistently. A parameterized query illustrates the risk: even with the correct query in the skill, the model might fill a parameter from the alert incorrectly. As I recall, we made this more reliable by passing known values forward from upstream steps instead of asking the model to reconstruct them from earlier context. This is a design observation, not a measured comparison.

My current rule of thumb is to keep known mappings and repeatable steps in code, then use the model to interpret evidence and explain a possible response. The human approval boundary stays in place for system changes.

## Current review and next step

Today, people review the system's reasoning and tool-call traces when an investigation seems wrong. That is manageable while three teams use it. We plan to turn valid feedback into evaluation cases that first reproduce a failure, then check both the necessary evidence and query parameters and the final analysis. The cases should allow different valid tool-call orders unless order affects correctness. This evaluation loop is planned, not yet implemented.

## Open question

Which feedback cases expose a general failure pattern, and which are specific to one incident? The later course lectures on tools and evaluation may help answer this.
