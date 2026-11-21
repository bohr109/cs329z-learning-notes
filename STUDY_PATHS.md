# Thematic study paths

Choose a route to build an understanding across lectures. These are editorial reading sequences, not the course's official order or new course claims. For lecture-by-lecture study, use [INDEX.md](INDEX.md#lectures). For a specific decision or debugging problem, use [Practice paths](PRACTICE_PATHS.md).

Read the selected section before opening a whole lecture. At each step, answer the question in your own words; use an [AI assistant](LEARN_WITH_AGENT.md) for explanation and feedback if useful. Skip material you can already explain and return when a gap appears. There is no required timetable.

| Goal | Route |
| --- | --- |
| Understand models, loops, tools, and control flow | [Understand how agents work](#understand-how-agents-work) |
| Assess outcomes, recovery, permissions, and review | [Make an agent more reliable](#make-an-agent-more-reliable) |
| Understand retrieval, context selection, and memory | [Manage what an agent knows](#manage-what-an-agent-knows) |

## Understand how agents work

**Start here if:** you want a foundation before choosing a framework. Basic familiarity with APIs helps; no existing agent is required.

1. **Start with the model.** Read [Lecture 2: What are language models?](lectures/02-llms-for-builders.md#part-1-what-are-language-models-slides-6-23). What does a next-token distribution provide, and what extra decoding choice is needed to generate text? Use that part's learning checks before continuing; the architecture and training sections can wait.
2. **Trace one loop.** Read [Lecture 1: The agent loop](lectures/01-introduction-to-agentic-systems.md#the-agent-loop-and-its-components) and [ReAct compared with CoT](lectures/01-introduction-to-agentic-systems.md#react-compared-with-chain-of-thought). What new observation could change the next action? The [scripted illustration](examples/react-trace/README.md) can make the sequence concrete, but contains no LLM call.
3. **Locate execution.** Read [Lecture 4: What happens in a tool call?](lectures/04-tool-use.md#what-happens-in-a-tool-call) and [tool interfaces and execution boundaries](concepts/tool-interfaces-and-execution-boundaries.md). Who proposes a call, who runs it, and who can deny it?
4. **Identify the decision owner.** Read [Lecture 5: Where does control flow live?](lectures/05-frameworks-and-orchestration.md#where-does-control-flow-live) and [workflows versus agents](concepts/workflows-vs-agents.md). Then examine [choosing a fixed workflow in production customer service](field-notes/choosing-fixed-workflow-over-plan-first-agent.md). The contributor deployed ReAct and later a fixed workflow; a plan-first planner was considered but never implemented. The measured change also involved prompts and context, so it does not isolate control flow's effect.

**Apply it:** Sketch a research assistant or another system you understand. Label the model calls, tools, observations, and branching decisions. For each branch, say whether code or the model decides. Explain why the framework name alone cannot answer that.

**You can move on when:** you can trace one loop, separate a proposed call from execution, and explain the decision owner at each step.

**Continue:** Choose [Workflow or model decision](PRACTICE_PATHS.md#workflow-or-model-decision) for a practical comparison, or the reliability route below to examine what may go wrong.

## Make an agent more reliable

**Start here if:** you can already trace an agent's model/tool loop. Otherwise, begin with [the foundation route](#understand-how-agents-work). A hypothetical workflow is enough for the exercises.

1. **Define success independently of the report.** Read [Lecture 13: Task formulation](lectures/13-evaluation-fundamentals-and-benchmark-design.md#task-formulation-request-environment-and-verification) and [grader design and evidence](concepts/grader-design-and-evidence.md). Which observable artifact or state establishes each requirement?
2. **Inspect a success signal that missed the outcome.** Read [video artifact validation](field-notes/agent-video-artifact-validation.md). What was checked in the plan, what was saved, and what played back? This is a firsthand incident, not a controlled estimate of failure rates.
3. **Plan recovery without repeating side effects.** Read [Lecture 5: Retries and waits](lectures/05-frameworks-and-orchestration.md#retries-and-waits-solve-different-failures) and [durable execution and retries](concepts/durable-execution-and-retries.md). How would you distinguish a failed operation from one that completed before its response was lost?
4. **Constrain actions and information flows.** Read [Lecture 17: Threat modeling](lectures/17-safety-and-risks.md#threat-modeling-four-questions-before-choosing-an-evaluation) and [control-flow and data-flow defenses](concepts/control-flow-and-data-flow-defenses.md). Contrast them with [least privilege for a coding agent](field-notes/least-privilege-for-a-coding-agent.md): what did instructions, command-pattern checks, and credentials each limit? Its incidents do not establish resistance to deliberate attacks.
5. **Connect detection to intervention.** Read [runtime monitoring and oversight](concepts/runtime-monitoring-and-oversight.md). If a detector or person flags a problem, can the system stop before the action occurs? What happens when the evidence needed to decide is unavailable?

**Apply it:** For one consequential action, write its acceptance criteria, evidence source, authorization check, retry behavior, and unresolved state. Include a case where the tool returns success but the requirement is unmet. These are candidate checks to test, not a production-readiness certification.

**You can move on when:** you can explain what each check establishes, what it misses, and which component prevents or pauses execution.

**Continue:** Choose [Successful calls and wrong outcomes](PRACTICE_PATHS.md#successful-calls-and-wrong-outcomes), [Tool failure and recovery](PRACTICE_PATHS.md#tool-failure-and-recovery), or [Approval before execution](PRACTICE_PATHS.md#approval-before-execution) according to the gap you found.

## Manage what an agent knows

**Start here if:** you can distinguish the model's current input from external tools and storage. For the loop itself, use [the foundation route](#understand-how-agents-work).

1. **Separate finding evidence from using it.** Read [Lecture 3: Why RAG and how the pipeline works](lectures/03-rag-and-agents.md#part-1-why-rag-and-how-the-pipeline-works-slides-9-22) alongside [retrieval evaluation and grounding](concepts/retrieval-evaluation-and-grounding.md). Focus on the pipeline overview and failure diagnosis: did the source exist, was it retrieved, and did it support the answer? The training derivations can wait until you need them.
2. **Inspect what reaches the next call.** Read [Lecture 6: Context management](lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75) and [context engineering](concepts/context-engineering.md). Which instructions and evidence must survive selection or compaction? Fewer tokens alone do not establish better context.
3. **Distinguish storage from usable memory.** Read [Lecture 7: Why agents need memory](lectures/07-agent-memory-architectures.md#part-1-why-agents-need-memory-pdf-pages-8-13) and [stored history and model context](concepts/stored-history-and-model-context.md). What makes a stored fact available in a later prompt?
4. **Trace one real loading investigation.** Read [a personal agent OS's memory](field-notes/personal-agent-os-memory.md). What evidence supported the author's conclusion about loading, and why did file-read counts need correction? This is evidence from one setup, not a measurement of all memory systems.
5. **Check whether available information should be used.** Read [appropriate use of personal memory](concepts/appropriate-use-of-personal-memory.md). A remembered value may be stale, inferred, irrelevant, or inappropriate to disclose even when it reaches context.

**Apply it:** Choose a fact needed for an answer. Trace its source, indexing or storage, retrieval, loading, interpretation, and permitted use. Name the earliest missing observation you would investigate before blaming the model.

**You can move on when:** you can distinguish missing source evidence, missing retrieval, missing context, and unsupported interpretation, and say what would test each possibility.

**Continue:** Choose [Diagnosing missing evidence](PRACTICE_PATHS.md#diagnosing-missing-evidence), [Selective context](PRACTICE_PATHS.md#selective-context), or [Context and memory](PRACTICE_PATHS.md#context-and-memory). For a source-code study of retrieval, the [RAGFlow field note](field-notes/ragflow-hybrid-retrieval.md) traces filtering and ranking without claiming deployed quality gains.

## Keeping the routes useful

These routes select existing material; [INDEX.md](INDEX.md) remains the full catalog. Add a new note there without automatically adding it to every route. Change a route when a page provides a clearer explanation, fills a prerequisite gap, or adds a useful contrast; keep a short core sequence rather than accumulating required reading. Preserve contributors' credits and evidence limits through the linked cases.

Completion questions describe what a learner should be able to explain, not course grading requirements or a validated assessment. When a route changes, check its local links and keep the README's route descriptions consistent. Keep the concrete engineering-question comparisons in [PRACTICE_PATHS.md](PRACTICE_PATHS.md) rather than duplicating their case lists here.
