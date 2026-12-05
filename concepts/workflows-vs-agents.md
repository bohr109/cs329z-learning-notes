# Workflows versus agents

**Course source:** [Lecture 1: Compound systems and control](../lectures/01-introduction-to-agentic-systems.md#compound-systems-and-control) | [PDF page 56](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=56); [Lecture 6: Workflows versus agents](../lectures/06-agent-design-patterns-and-scaffolds.md#part-1-workflows-versus-agents-pdf-pages-1-12) | [PDF pages 9-12](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=9)

## The question

Who chooses the next step? In Lecture 1's distinction, code fixes the sequence in a workflow, while an agent lets the model decide the steps. Both can combine a language model with tools and other components. The distinction describes *where control lives*, rather than whether a system uses an LLM.

## Why it matters

When a task has a known route and repeatable checks, code can carry out those decisions consistently. A model is useful where the next step depends on interpreting ambiguous evidence. A practical system can combine these approaches and define exactly which decisions the model may make.

For example, an incident system can route an alert to a runbook in code, execute prescribed checks, and use a model to explain the results. If the model proposes a system-changing action, a separate approval step can decide whether it proceeds. See the [alert investigation field note](../field-notes/alert-investigation.md) for one implementation.

This diagram illustrates that hybrid arrangement; it is an interpretation of the course distinction, not a reproduction of a course slide:

![A hybrid incident system: code selects the skill and runs the prescribed checks, the model interprets the evidence, and a proposed system change goes to human approval. Approved changes are executed; declined changes, and cases with no proposed change, end in a report of the findings.](../resources/workflow-agent-hybrid.svg)

The [PDF extraction field note](../field-notes/pdf-document-extraction.md) explores another decision boundary: when extracted information is uncertain, should code prescribe the next check or should the model choose it from the evidence? It draws on implementation experience and uses a simplified teaching example to explain how code and the model can share verification decisions.

## Lecture 1's examples

The [slide on PDF page 56](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=56) names three systems. **Agentless** and **AlphaCode 2** are workflows: code fixes the steps. **SWE-agent** is an agent: the LLM decides the steps. Agentless and SWE-agent are evaluated on the same benchmark, SWE-bench, where each problem is a real GitHub issue to resolve. The [Lecture 1 companion on workflow and agent examples](../lectures/01c-workflow-and-agent-examples.md) walks through all three sources and their results.

## Lecture 5's LangGraph examples

[Lecture 5's LangGraph section](../lectures/05-frameworks-and-orchestration.md#part-3-langgraph---state-nodes-and-edges-pdf-pages-52-77) uses one library for both sides of the distinction. In its calendar workflow, a routing function whose code comment reads "plain Python decides where to go next" chooses whether to continue after extraction ([PDF pages 69-70](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=69)). Its agent outline instead loops between an LLM node and a tools node, so the model's output helps choose the route ([PDF page 58](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=58)).

## Lecture 6's version

Part 1 of Lecture 6 asks "Where does the control flow lie?" and places a model, a workflow or compound AI system, and an agent along a spectrum ([PDF pages 9-12](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=9)). [Lecture 6, Part 1](../lectures/06-agent-design-patterns-and-scaffolds.md#part-1-workflows-versus-agents-pdf-pages-1-12) walks through these slides.

## Practical extension: Anthropic's definitions

Lecture 6 introduces an "Anthropic Workflow Taxonomy" with a link to Anthropic's [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) (December 2024; [PDF page 14](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=14)). [Composing workflow patterns](workflow-composition-patterns.md) covers the taxonomy's five patterns. The post also defines the two terms. It groups both under "agentic systems" and draws "an important architectural distinction":

- "Workflows are systems where LLMs and tools are orchestrated through predefined code paths."
- "Agents, on the other hand, are systems where LLMs dynamically direct their own processes and tool usage, maintaining control over how they accomplish tasks."

The post recommends "finding the simplest solution possible, and only increasing complexity when needed." When more complexity is warranted, "workflows offer predictability and consistency for well-defined tasks, whereas agents are the better option when flexibility and model-driven decision-making are needed at scale."

## Lecture 8's extension to multiple agents

[Lecture 8's opening](../lectures/08-multi-agent-systems.md#what-changes-when-we-add-another-agent) places a model, a workflow or compound AI system, and an agent on a scale from simple to complex, then adds a fourth position after the agent, the multi-agent system ([PDF pages 8-9](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=8)). In [its engineering-swarm case study](../lectures/08-multi-agent-systems.md#orchestration-persistent-execution-with-decentralized-task-choice), control sits at two levels: a shell loop keeps launching agent sessions and logging their output, while the agents choose which tasks to claim ([PDF pages 85 and 87](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=85)).

## Connection to practice

Other field notes draw the boundary in different places:

- The [verification-gates field note](../field-notes/agent-pipeline-verification-gates.md#connections-to-the-course) runs four coding agents in a fixed PM, SA, PG, QA order, and each role decides only within its stage: "the sequence lives in files, the judgment lives in the model."
- The [Auditor field note](../field-notes/auditor-event-extraction.md#what-i-learned) gives the model the choice of which field to read, because a code-only parser would need a rule for every upstream event format in advance. The author ties that choice to evidence that varies case to case, "not because every part of extraction needed to move to the model."
- The [bug-fixing agent](../field-notes/bug-fixing-agent.md#skill-files-as-bounded-instructions) prescribes [repeatable procedures](learning-and-reusing-procedures.md#from-an-episode-to-a-reusable-method) in Markdown skill files, while the agent interprets the QA report and proposes a fix: "The skill text guides the model but does not control execution the way a coded workflow would."
- The [hooks-versus-skills field note](../field-notes/hooks-as-guardrails-skills-as-advice.md#where-control-flow-lives-applied-to-rules) applies the question of where control lives to a coding-agent plugin's rules, an extension the author marks as their own: the host runs a hook every time its event fires, while a skill takes effect only if the model decides to load and follow it. In a simulated run, the model silently skipped a skill that applied. It also passed over a skill that did not apply, which the author judged correct; a hook keyed on the user's words would have fired there.
- The [Gemini LangGraph quickstart study](../field-notes/gemini-langgraph-research-agent.md#what-the-code-does) shows a model judging whether research evidence is sufficient, while code defines the routes, the fan-out, and a hard loop limit. The note argues that this split is more precise than calling the whole graph either model-controlled or deterministic. [Agentic retrieval and stopping](agentic-retrieval-and-stopping.md#connection-to-practice) reads this loop's exit condition as a stopping rule: in the note's illustrative trace, the loop limit is reached while the evidence is still insufficient, and code routes to the final answer step as it would for sufficient evidence.
- The [two-stage routing field note](../field-notes/two-stage-intent-routing-and-dynamic-tool-gating.md#the-two-stage-hybrid-harness-architecture) routes some turns with deterministic rules, classifies the rest with a small model under a bounded timeout, and only then gives the main model a reduced set of tools.

These are contributor systems, not course examples.

## Check your understanding

For a system you know, list three decisions it makes. Which are fixed in code, and which depend on the model's judgment? What would happen if you moved one decision across that boundary?
