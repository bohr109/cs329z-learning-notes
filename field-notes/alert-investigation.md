# Alert investigation with a bounded agent

**Contributor:** [@bohr109](https://github.com/bohr109)

**Source type:** Personal experience and planned improvements

**Evidence basis:** The contributor's account of a deployed internal workflow and human review. Reliability observations are not controlled comparisons; the feedback-to-evaluation loop is planned.

**Course connections:** [Workflows versus agents](../concepts/workflows-vs-agents.md); [Lecture 1](../lectures/01-introduction-to-agentic-systems.md); [Lecture 2](../lectures/02-llms-for-builders.md); [Lecture 3](../lectures/03-rag-and-agents.md); [Lecture 4](../lectures/04-tool-use.md); [Lecture 5: engineering agents](../lectures/05-frameworks-and-orchestration.md#part-1-what-does-it-mean-to-engineer-agents-pdf-pages-9-18); [Lecture 5: LangGraph](../lectures/05-frameworks-and-orchestration.md#part-3-langgraph---state-nodes-and-edges-pdf-pages-52-77); [Tool interfaces and execution boundaries](../concepts/tool-interfaces-and-execution-boundaries.md); [Evaluating tool use](../concepts/evaluating-tool-use.md)

## Case and context

### The system

I built a back office system that investigates operational alerts, orchestrated with LangGraph.

## Approach and evidence

Code maps each alert to an appropriate skill, stored as a plain Markdown file in the repository, and loads that skill's entire content into the prompt. It does not search for individual chunks or load every skill in the repository. The skill prescribes a fixed set of queries and checks, how to interpret the alert, and when the evidence supports a proposed response or requires human intervention. We have not needed the agent to choose additional checks based on earlier results. The model interprets the collected metrics and logs and explains its findings. The investigation node produces workflow-specific structured output for the execution phase. Depending on the workflow, this can contain parameters for launching an existing pipeline job or numeric values for increasing a resource. A programmatic verifier checks that the proposed values are legitimate. The workflow then pauses and presents the plan to a person; the programmatic execution node runs the system-changing action only after that person approves it.

## Lessons and trade-offs

### What I learned

As skills grew, it became harder for the model to apply every detail consistently. A parameterized query illustrates the risk: even with the correct query in the skill, the model might fill a parameter from the alert incorrectly. As I recall, we made this more reliable by passing known values forward from upstream steps instead of asking the model to reconstruct them from earlier context. This is a design observation, not a measured comparison.

Loading the whole matched skill avoids a chunk boundary dropping a nearby condition or instruction. It also means more skill text enters the model's context as the file grows, without guaranteeing that the model will apply every detail. This is why deterministic selection, parameter handling, and validation remain important. The system is a useful contrast to the chunk indexing approaches in Lecture 3, not an example of semantic search over skills.

My current rule of thumb is to keep known mappings and repeatable steps in code, then use the model to interpret evidence and explain a possible response. The human approval boundary stays in place for system changes.

## Course connections

The known alert-to-skill mapping and fixed checks illustrate [workflows versus agents](../concepts/workflows-vs-agents.md). Loading the whole matched skill connects to [context engineering](../concepts/context-engineering.md); parameter validation and human approval address different boundaries from whether the recommendation is supported by evidence.

## Limits and open questions

### Current review and next step

Today, people review the system's reasoning and tool-call traces when an investigation seems wrong. That is manageable while three teams use it. We plan to turn valid feedback into evaluation cases that first reproduce a failure, then check both the necessary evidence and query parameters and the final analysis. The cases should allow different valid tool-call orders unless order affects correctness. This evaluation loop is planned, not yet implemented.

There is a further gap between **valid parameters** and **an appropriate next step**. The programmatic verifier currently checks whether proposed parameter values are legitimate; it does not establish that the evidence justifies the proposed action. Sometimes the agent gives a specific recommendation with too much confidence. A skill may not cover every unusual case, and even when it contains a relevant handoff instruction, a long skill does not guarantee that the model will apply that detail. Human approval remains required for every system change, but the recommendation presented for review can still be poorly supported.

A proposed evaluation case for this failure would preserve the matched skill version, alert, tool results, proposed recommendation, and the human feedback that identified the problem. It would separately check (1) whether the prescribed evidence and parameters were correct, (2) whether the analysis follows from that evidence, and (3) whether the evidence supports a specific action or calls for a qualified handoff. A case should not demand a perfect fix when the available evidence cannot determine one; an unsupported confident fix should fail even if its parameter values pass validation. We have not yet turned a particular incident into this kind of case or measured how often this failure occurs.

### Open question

Which feedback cases expose a general failure pattern, and which are specific to one incident? Which checks should target the tool call, investigation trace, and final analysis separately? For an overconfident recommendation, was the needed rule missing from the skill, or present but missed in a long context? Which action prerequisites can be checked in code, and which still need human judgment?
