# Study guide

This guide suggests what to read next. There are two ways in:

- **[Learn a topic in order](#learn-a-topic-in-order).** Three short reading routes build one idea at a time, starting from the basics.
- **[Answer a specific question](#answer-a-specific-question).** Ten paths start from a problem you might hit while building an agent, then compare real cases.

Read one step at a time, skip what you already know, and come back when you find a gap. The times in the tables are rough estimates of reading plus the questions, for planning only. There is no timetable.

The wiki's editors chose these sequences; they are not the course's official order. Field notes are contributors' own experience, and each says what it shows and what it does not. For every lecture guide in course order, use the [index](INDEX.md#lectures). To study with an AI assistant, use the [AI study guide](LEARN_WITH_AGENT.md).

## Learn a topic in order

| Goal | Route | Time |
| --- | --- | --- |
| See how models, loops, tools, and control flow fit together | [Understand how agents work](#understand-how-agents-work) | about 1.5 hours |
| Check outcomes, recover from failures, and limit what an agent can do | [Make an agent more reliable](#make-an-agent-more-reliable) | about 1 hour |
| See how retrieval, context, and memory decide what an agent knows | [Manage what an agent knows](#manage-what-an-agent-knows) | about 2 hours |

### Understand how agents work

**Start here if:** you want the basics before choosing a framework. Knowing what an API is helps. You don't need to have built an agent.

![Suggested reading order: model basics, agent loop, tool calls, and control flow.](resources/learning-roadmap-foundations.svg)

1. **Start with the model.** Read [Lecture 2: What are language models?](lectures/02-llms-for-builders.md#part-1-what-are-language-models-slides-6-23) The model gives a probability for every possible next token. What else is needed to pick one and generate text? Do that part's learning checks before moving on. The architecture and training sections can wait.
2. **Trace one loop.** Read [Lecture 1: The agent loop](lectures/01-introduction-to-agentic-systems.md#the-agent-loop-and-its-components) and [ReAct compared with CoT](lectures/01-introduction-to-agentic-systems.md#react-compared-with-chain-of-thought). What new observation could change the next action? To watch a real loop, run [your first agent loop](examples/first-agent/README.md). The [scripted illustration](examples/react-trace/README.md) shows the same steps without a model.
3. **Find where a call runs.** Read [Lecture 4: What happens in a tool call?](lectures/04-tool-use.md#what-happens-in-a-tool-call) and [tool interfaces and execution boundaries](concepts/tool-interfaces-and-execution-boundaries.md). The model proposes a call. Who runs it, and who can refuse it?
4. **Find who decides.** Read [Lecture 5: Where does control flow live?](lectures/05-frameworks-and-orchestration.md#where-does-control-flow-live) and [workflows versus agents](concepts/workflows-vs-agents.md). Then read [choosing a fixed workflow in production customer service](field-notes/choosing-fixed-workflow-over-plan-first-agent.md). The contributor first deployed a ReAct agent and later replaced it with a fixed workflow; a plan-first design was considered but never built. Prompts and context changed at the same time, so the results don't show the effect of control flow alone.

**You should be able to:** trace one loop, tell proposing a call apart from running it, and say whether code or the model makes each decision. A framework's name doesn't tell you who decides.

**Next:** for a practical comparison, try [Workflow or model decision](#workflow-or-model-decision). To see what can go wrong, continue with the reliability route.

### Make an agent more reliable

**Start here if:** you can already trace an agent's loop of model calls and tool calls. If not, begin with [the first route](#understand-how-agents-work). An imagined workflow is enough for the exercises.

![Suggested reading order: outcome checks, artifact evidence, recovery, execution policy, and oversight.](resources/learning-roadmap-reliability.svg)

1. **Define success apart from the agent's report.** Read [Lecture 13: Task formulation](lectures/13-evaluation-fundamentals-and-benchmark-design.md#task-formulation-request-environment-and-verification) and [grader design and evidence](concepts/grader-design-and-evidence.md). For each requirement, which file, state, or other result would show that it was met?
2. **Look at a success signal that missed.** Read [video artifact validation](field-notes/agent-video-artifact-validation.md). What did the plan say, what was saved, and what played back? This is one person's incident, not a measure of how often this goes wrong.
3. **Recover without repeating side effects.** Read [Lecture 5: Retries and waits](lectures/05-frameworks-and-orchestration.md#retries-and-waits-solve-different-failures) and [durable execution and retries](concepts/durable-execution-and-retries.md). How would you tell an operation that failed from one that finished but whose response was lost?
4. **Limit what the agent can do and share.** Read [Lecture 17: Threat modeling](lectures/17-safety-and-risks.md#threat-modeling-four-questions-before-choosing-an-evaluation) and [control-flow and data-flow defenses](concepts/control-flow-and-data-flow-defenses.md). Compare them with [least privilege for a coding agent](field-notes/least-privilege-for-a-coding-agent.md): what did instructions, command-pattern checks, and removing credentials each limit? Its incidents were accidents, so they don't show how the setup would hold up against a deliberate attack.
5. **Connect detection to action.** Read [runtime monitoring and oversight](concepts/runtime-monitoring-and-oversight.md). If a detector or a person flags a problem, can the system stop before the action happens? What should happen when the evidence needed to decide is missing?

**You should be able to:** explain what outcome checks, recovery rules, and permission checks each show, what they miss, and which part of the system stops or pauses an action. Finishing this route doesn't mean an agent is ready for production.

**Next:** pick [Successful calls and wrong outcomes](#successful-calls-and-wrong-outcomes), [Tool failure and recovery](#tool-failure-and-recovery), or [Approval before execution](#approval-before-execution), depending on the gap you found.

### Manage what an agent knows

**Start here if:** you can tell what is in the model's current input from what lives in external tools and storage. For the loop itself, begin with [the first route](#understand-how-agents-work).

![Suggested reading order: retrieval, context selection, memory loading, loading evidence, and appropriate use.](resources/learning-roadmap-information.svg)

1. **Separate finding evidence from using it.** Read [Lecture 3: Why RAG and how the pipeline works](lectures/03-rag-and-agents.md#part-1-why-rag-and-how-the-pipeline-works-slides-9-22) with [retrieval evaluation and grounding](concepts/retrieval-evaluation-and-grounding.md). Focus on the pipeline overview and on diagnosing failures: did the source exist, was it retrieved, and did it support the answer? The training math can wait until you need it.
2. **Check what reaches the next model call.** Read [Lecture 6: Context management](lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75) and [context engineering](concepts/context-engineering.md). Which instructions and evidence must survive when context is trimmed or summarized? Fewer tokens don't by themselves make better context.
3. **Tell storage apart from usable memory.** Read [Lecture 7: Why agents need memory](lectures/07-agent-memory-architectures.md#part-1-why-agents-need-memory-pdf-pages-8-13) and [stored history and model context](concepts/stored-history-and-model-context.md). What has to happen for a stored fact to appear in a later prompt?
4. **Follow one real investigation.** Read [a personal agent OS's memory](field-notes/personal-agent-os-memory.md). What evidence supported the author's conclusion about what was loaded, and why did the file-read counts need correcting? This is one setup, not a measure of all memory systems.
5. **Ask whether information should be used.** Read [appropriate use of personal memory](concepts/appropriate-use-of-personal-memory.md). A remembered fact can be out of date, guessed, irrelevant, or private, even when it reaches the model.

**You should be able to:** tell apart a missing source, a failed retrieval, missing context, and a conclusion the evidence doesn't support, and say what evidence would show which one happened.

**Next:** pick [Diagnosing missing evidence](#diagnosing-missing-evidence), [Selective context](#selective-context), or [Context and memory](#context-and-memory). For a source-code study of retrieval, the [RAGFlow field note](field-notes/ragflow-hybrid-retrieval.md) traces filtering and ranking; it does not measure quality in a deployment.

## Answer a specific question

Pick the question closest to yours. Each path names the distinction to look for, links a lecture or concept page, and lists two or three cases in reading order. Read the concept and the first case, and open the next case only when you can say what the first one shows and what it leaves open. Each path ends with **Apply it**, an exercise for your own system or an imagined one.

Cases support different kinds of conclusions: a firsthand account, a source-code study, and a small experiment each show different things. Every case keeps its contributor's credit and states its limits. The selection is not a ranking of contributors. To browse every field note, use the [full catalog](INDEX.md#field-notes).

| Your question | Path | Time |
| --- | --- | --- |
| How does an agent know when to stop? | [Stopping and completion](#stopping-and-completion) | about 45 min |
| How do I require human approval for consequential actions? | [Approval before execution](#approval-before-execution) | about 45 min |
| A tool keeps failing: retry, stop, or report? | [Tool failure and recovery](#tool-failure-and-recovery) | about 45 min |
| When should an agent stop acting autonomously and return the decision to a person? | [Returning control to a person](#returning-control-to-a-person) | about 1.5 hours |
| When should code fix the workflow, and when should the model choose? | [Workflow or model decision](#workflow-or-model-decision) | about 1 hour |
| The rule is in a skill; why did the agent not follow it? | [Skill loading and enforcement](#skill-loading-and-enforcement) | about 1.5 hours |
| The tool call succeeded; why is the result still wrong? | [Successful calls and wrong outcomes](#successful-calls-and-wrong-outcomes) | about 1 hour |
| The agent found no data: which layer failed? | [Diagnosing missing evidence](#diagnosing-missing-evidence) | about 1.5 hours |
| How do I provide enough context without loading the whole repository? | [Selective context](#selective-context) | about 45 min |
| Did my prompt or skill change actually improve behavior? | [Checking an improvement](#checking-an-improvement) | about 45 min |

### Stopping and completion

**Distinguish:** a model turn ending, the task meeting its acceptance criteria, and a budget or iteration limit ending the attempt. Use [agent harness design](concepts/agent-harness-design.md) for the control boundary. These cases address task-level stopping; they are not a provider-specific API loop reference.

1. [Gemini LangGraph research loop](field-notes/gemini-langgraph-research-agent.md#what-the-code-does): a pinned-source study separates model-judged sufficiency from a code-enforced loop cap. Hitting the cap can finalize an answer with evidence still missing.
2. [Video artifact validation](field-notes/agent-video-artifact-validation.md#lessons-and-trade-offs): a firsthand incident checks the saved artifact and actual playback rather than treating a plan or successful call as completion.
3. [Fail-closed memory critic](field-notes/fail-closed-memory-critic.md#lessons-and-trade-offs): an incident and small experiment show why ending an evaluator loop by defaulting to approval is unsafe. Its suggested retry/escalation policy is not a measured recovery implementation.

**Apply it:** Define separate outcomes for verified completion, exhausted budget, and blocked verification. What evidence establishes completion? For a longer comparison, use [checks and outcomes](#checks-and-outcomes).

### Approval before execution

**Distinguish:** a model proposing an action, valid parameter values, and an authorized operation. Start with [structured output and validation](concepts/structured-output-and-validation.md#three-distinct-checks).

1. [Bounded alert investigation](field-notes/alert-investigation.md#approach-and-evidence): the deployed workflow validates proposed values, pauses for human approval, and only then runs a programmatic execution node. Parameter validity does not establish that the recommendation is appropriate.
2. [Least privilege for a coding agent](field-notes/least-privilege-for-a-coding-agent.md#lessons-and-trade-offs): firsthand incidents contrast instructions, command-pattern checks, and removing credentials. A gate on one command form does not cover every path to the same action.

**Apply it:** For a refund requiring a supervisor above a threshold, identify where code would check the amount, approver authority, and approval of the exact proposed action before execution. List alternative execution paths that must enforce the same rule. This is a transfer exercise, not a refund system implemented by either note. Continue with [control and authority](#control-and-authority).

### Tool failure and recovery

**Distinguish:** a legitimate empty result, denied access, a transient failure, and an operation whose execution state is unknown. Use [durable execution and retries](concepts/durable-execution-and-retries.md) for recovery semantics.

1. [Silent enrichment failures](field-notes/silent-failures-in-a-bug-fixing-pipeline.md#the-turning-point-a-path-that-reports-errors): a firsthand permissions incident returned success with no data. The agent could not recover correctly from an error that the interface hid.
2. [Ambiguous dispatch timeout](field-notes/ambiguous-agent-dispatch-timeout.md#lessons-and-trade-offs): a reconstructed incident establishes duplicate execution, while the retry's causal role remains a hypothesis. Its proposed recovery reconciles operation identity and durable state before retrying; timeout alone does not prove that nothing ran.
3. [Fail-closed memory critic](field-notes/fail-closed-memory-critic.md#lessons-and-trade-offs): unusable evaluator output needs its own state rather than a fabricated pass verdict.

**Apply it:** For each error class, specify what the tool must report, whether retry can help, and what ends recovery. For side effects, explain how you would avoid duplicate execution. These cases do not supply a universal error taxonomy or a tested three-failure threshold.

### Returning control to a person

**Distinguish:** approval of an already proposed action from a situation where the system cannot justify a reliable next step. Start with [agent harness design](concepts/agent-harness-design.md); this question applies to coding, operations, and data workflows as well as customer support.

1. [Bounded alert investigation](field-notes/alert-investigation.md#limits-and-open-questions): a firsthand account shows overconfident recommendations despite value validation and skill instructions. The proposed tests for evidence-supported action or qualified handoff have not yet been implemented.
2. [Coding-agent verification gates](field-notes/agent-pipeline-verification-gates.md): a firsthand staged workflow preserves unresolved questions, owners, and verified/unverified/blocked claims instead of silently treating missing decisions as settled. It is not a controlled evaluation of handoff effectiveness.
3. [Review-fix loop stop condition](field-notes/review-fix-loop-stop-condition.md#each-stop-ended-with-my-decision): a firsthand account of agent review loops. Under the later progress rule, one round in which the blocking count did not fall called for a premise test and a new plan before the next fix; two such rounds in a row, or a blocking finding at round 5, stopped the item and left the next step to the contributor. A cap ended a loop without showing that the work was done. The rules changed after events, not in a controlled comparison.

**Apply it:** Define observable reasons to return control, such as an explicit human request, an uncovered policy case, missing required evidence, or repeated lack of progress. State what findings, attempted actions, and unresolved decisions accompany the handoff. These are candidate policies to test, not an established trigger set from the cases; model confidence alone does not resolve their evidence gaps.

### Workflow or model decision

**Distinguish:** code selecting the allowed next steps from the model supplying a judgment used by that code. Start with [workflows versus agents](concepts/workflows-vs-agents.md).

1. [Bounded alert investigation](field-notes/alert-investigation.md#approach-and-evidence): known alert-to-skill mapping, prescribed checks, parameter handling, and approval remain programmatic; the model interprets evidence.
2. [Gemini LangGraph research loop](field-notes/gemini-langgraph-research-agent.md#what-the-code-does): model-generated queries and sufficiency judgments influence a code-defined search loop. This is source inspection, not a deployment comparison with the alert system.
3. [Fixed workflow or model decision](field-notes/fixed-workflow-or-model-decision.md#lessons-and-trade-offs): a firsthand account of steps moving between code and the model. Steps that depend on what the user means moved to the model, writes and the checks around them stayed in code, and a reminder from code did not move the decision. A later experiment removed most of the ten groups of checks around the model, raised the limits, and changed the model at the same time, so it cannot show which change mattered.

**Apply it:** Pick one branching decision. Which inputs and rules are known beforehand, which require judgment, and which model outputs need validation? Using the same framework does not establish the same decision owner. Continue with [control and authority](#control-and-authority).

### Skill loading and enforcement

**Distinguish:** a skill existing, being selected, reaching context, being followed, and having its constraints enforced. Use [context engineering](concepts/context-engineering.md) and [tool interfaces and execution boundaries](concepts/tool-interfaces-and-execution-boundaries.md#where-agent-skills-fit).

1. [Hooks versus skills](field-notes/hooks-as-guardrails-skills-as-advice.md): the contributor's simulated novice run includes a skill that did not load; a later rerun followed two routing-text changes. Host-run hooks enforce different boundaries, with explicit gaps and host differences.
2. [Bounded alert investigation](field-notes/alert-investigation.md#lessons-and-trade-offs): loading the entire matched skill still does not guarantee correct parameter derivation or application of every condition. Passing known values forward is a design observation, not a measured improvement.
3. [A personal agent OS's memory](field-notes/personal-agent-os-memory.md): the contributor checked whether expected files were actually read and corrected misleading counts. Storage or a filename mention alone did not establish use.

**Apply it:** Choose one missed instruction and trace selection, loading, interpretation, and enforcement separately. What observation would locate the failure? Continue with [context and memory](#context-and-memory).

### Successful calls and wrong outcomes

**Distinguish:** a successful tool response, the intended state change, and acceptance of the final result. Use [evaluating tool use](concepts/evaluating-tool-use.md#evaluate-at-several-levels).

1. [Video artifact validation](field-notes/agent-video-artifact-validation.md#lessons-and-trade-offs): the approved edit plan, saved timeline, and played video required different checks.
2. [Silent enrichment failures](field-notes/silent-failures-in-a-bug-fixing-pipeline.md#lessons-and-trade-offs): a pipeline kept producing draft fixes while its context-enrichment step silently lacked access to needed logs.
3. [Agent-written answer keys](field-notes/agent-written-answer-keys.md#testing-one-proposed-fix): a small constructed experiment shows an output-only grader accepting unchanged refactoring exercises; extra checks cover different requirements without proving universal correctness.

**Apply it:** Name one result your current success signal could wrongly accept. What independent readback or requirement-specific check would expose it? Continue with [checks and outcomes](#checks-and-outcomes).

### Diagnosing missing evidence

**Distinguish:** unavailable source data, unreadable data, missing candidates, poor ranking, and evidence that never reaches the model. Start with [retrieval evaluation and grounding](concepts/retrieval-evaluation-and-grounding.md).

1. [Silent enrichment failures](field-notes/silent-failures-in-a-bug-fixing-pipeline.md#the-turning-point-a-path-that-reports-errors): an actual access failure looked like no matches; changing the query path exposed the permission error.
2. [RAGFlow retrieval](field-notes/ragflow-hybrid-retrieval.md): a pinned-source study traces filtering, candidate retrieval, ranking, and retrieval-test settings independently of answer generation. It does not report a deployed quality experiment.
3. [A personal agent OS's memory](field-notes/personal-agent-os-memory.md): even available stored content may not be loaded; evidence about reading and context injection has its own limits.

**Apply it:** Choose the earliest boundary you can test and a known-answer probe for it. What result would justify investigating the next layer rather than repeating the same search? Continue with [retrieval and stopping](#retrieval-and-stopping).

### Selective context

**Distinguish:** discovering relevant material, loading it at the right time, and confirming that necessary evidence survives selection. Start with [context engineering](concepts/context-engineering.md).

1. [OpenWrt directory selection](field-notes/openwrt-directory-selection.md#approach-and-evidence): a firsthand debugging case uses directory scope instructions and summaries to narrow investigation; it reports no controlled token or accuracy comparison, and the static exclusions may omit relevant material for another task.
2. [Skill layering](field-notes/skill-layering.md#after-each-layer-has-a-separate-responsibility): a document-structure comparison separates entry points, stages, and methods. It proposes selective loading but does not measure actual agent reading or task quality.
3. [Inherited CLI configuration](field-notes/cli-calls-inherit-user-config.md#lessons-and-trade-offs): a firsthand investigation found host-added personal context absent from application prompt logs. Inspecting only the context you intentionally selected can miss what the model receives.

**Apply it:** Define the minimal entry context, the signal for loading more, and a check that selection has not hidden required evidence. Do not assume more files or fewer tokens alone proves better context. Continue with [context and memory](#context-and-memory).

### Checking an improvement

**Distinguish:** a changed instruction, a changed measurement, and improved behavior on comparable tasks. Use [feedback-grounded revision](concepts/feedback-grounded-revision.md).

1. [Planted-defect review tests](field-notes/code-review-rules-planted-defects.md#lessons-and-trade-offs): a small fixture comparison distinguishes finding routing and fewer repeat findings from an unproven recall gain.
2. [Extraction scores and changing ground truth](field-notes/extraction-scores-and-changing-ground-truth.md#lessons-and-trade-offs): private reference-table reviews found expected values mixing source facts with business defaults and external records. An apparent model error can instead require repairing labels or clarifying the task.
3. [Tax AI's improvement loop](field-notes/tax-ai-feedback-driven-improvement.md): a published engineering case connects practitioner corrections to reviewed findings, candidate changes, and evaluation. It is an external account, not a reproduction of its reported outcomes.

**Apply it:** Preserve a failing case, define expected behavior, and compare the change using the same task and grading policy, with regression or held-out cases. Report what improved and what remains untested. Continue with [feedback and improvement](#feedback-and-improvement).

## Extended comparisons

These longer sequences are optional. Use them for a broader comparison after you have worked through a focused question.

| Learning focus | Sequence | Time |
| --- | --- | --- |
| Calls, checks, and actual task success | [Checks and outcomes](#checks-and-outcomes) | about 1 hour |
| What reached context and what was trusted | [Context and memory](#context-and-memory) | about 1.5 hours |
| Evidence discovery and search-loop limits | [Retrieval and stopping](#retrieval-and-stopping) | about 1 hour |
| Decision owners and execution boundaries | [Control and authority](#control-and-authority) | about 5 hours |
| Feedback, evaluation, and release decisions | [Feedback and improvement](#feedback-and-improvement) | about 3.5 hours |

### Checks and outcomes

**Course starting point:** Lectures [10: verifiers](lectures/10-evaluating-agents-terminal-bench-and-harbor.md#verifiers), [12: task validation](lectures/12-data-selection-and-quality.md#codemidas-validate-generated-coding-environments-by-running-them), and [13: task formulation](lectures/13-evaluation-fundamentals-and-benchmark-design.md#task-formulation-request-environment-and-verification). Use [evaluating tool use](concepts/evaluating-tool-use.md#evaluate-at-several-levels) to distinguish calls, traces, outcomes, and repeatability.

| Read in this order | What to examine | Question to answer before continuing |
| --- | --- | --- |
| [Agent-written answer keys](field-notes/agent-written-answer-keys.md#testing-one-proposed-fix) | A private tutor project and a small constructed experiment: output-only grading accepted unchanged refactoring exercises; structure checks and extra inputs caught different wrong submissions. | Which requirement was absent from the original check, and what do the new controls still not prove? |
| [Video artifact validation](field-notes/agent-video-artifact-validation.md#lessons-and-trade-offs) | A firsthand incident separates an approved cut plan, the saved timeline, and actual playback. | How could the plan be right while the artifact or viewing experience is wrong? |
| [Extraction scores and changing ground truth](field-notes/extraction-scores-and-changing-ground-truth.md#lessons-and-trade-offs) | Private reference-table reviews found document facts, business defaults, and external records mixed into expected values. | When should you repair the label, clarify the task, or provide another source instead of changing the model? |

**Apply it:** Pick one requirement in your own system. Write the evidence that would establish it, one incomplete result the current check might accept, and a control that should fail. A hypothetical system works too.

### Context and memory

**Course starting point:** Lectures [2: context engineering](lectures/02-llms-for-builders.md#context-engineering-choosing-what-the-model-sees), [6: context management](lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75), and [7: evaluating memory](lectures/07-agent-memory-architectures.md#what-should-a-memory-evaluation-test), followed by its [practical extension on diagnosing memory failures](lectures/07-agent-memory-architectures.md#practical-extension-diagnose-where-a-memory-failure-occurred). Start with [stored history and model context](concepts/stored-history-and-model-context.md).

| Read in this order | What to examine | Question to answer before continuing |
| --- | --- | --- |
| [A personal agent OS's memory](field-notes/personal-agent-os-memory.md) | A firsthand investigation found that expected automatic loading did not happen; the note also explains limits and corrections to its read counts. | What would show that content reached the model, and why might a file-read count miss an injection? |
| [Inherited CLI configuration](field-notes/cli-calls-inherit-user-config.md#lessons-and-trade-offs) | In this private development setup, the CLI added personal configuration that the application's own prompt logs did not show. | What unwanted context might enter through the host even when the application prompt is small? |
| [Approving a memory correction](field-notes/inferred-attribution-in-durable-memory.md#lessons-and-trade-offs) | A firsthand correction incident: authorizing a batch did not verify an inferred actor, and a structural gate could not establish semantic correctness. | Once context arrives, which claims are observations, inferences, or individually verified corrections? |

**Apply it:** Trace one fact from its source through storage, loading, and interpretation. Mark what you can observe at each boundary and where your knowledge ends. Do not infer use from storage or a file mention alone.

### Retrieval and stopping

**Course starting point:** Lecture [3: retrieval, ranking, and measurement](lectures/03-rag-and-agents.md#part-3-retrieval-ranking-and-measurement-pdf-pages-40-54). Use [retrieval evaluation and grounding](concepts/retrieval-evaluation-and-grounding.md) and [agentic retrieval and stopping](concepts/agentic-retrieval-and-stopping.md).

| Read in this order | What to examine | Question to answer before continuing |
| --- | --- | --- |
| [RAGFlow retrieval](field-notes/ragflow-hybrid-retrieval.md) | A pinned-source study, not a deployment experiment: inspect filtering, candidate retrieval, ranking, and the retrieval-test configuration separately from generation. | Where could a needed chunk disappear, and which settings actually reach the deployed flow? |
| [Gemini LangGraph research loop](field-notes/gemini-langgraph-research-agent.md#what-the-code-does) | Another pinned-source study: model judgments influence a code-defined search loop with a hard limit; proposed quality tests are not measured results. | Does reaching the loop limit establish sufficient evidence? What should the final answer disclose? |
| [Silent enrichment failures](field-notes/silent-failures-in-a-bug-fixing-pipeline.md#the-turning-point-a-path-that-reports-errors) | A firsthand permissions incident made inaccessible logs look like an ordinary empty result. | Before tuning retrieval or asking the model to search again, how would you distinguish no evidence from inability to read it? |

**Apply it:** For a missing answer, choose the first boundary to inspect: source availability/access, indexing, candidate retrieval, ranking, interpretation, or stopping. State the observation that would make you move to the next boundary.

### Control and authority

**Course starting point:** Lectures [1: compound systems](lectures/01-introduction-to-agentic-systems.md#compound-systems-and-control), [4: tool use](lectures/04-tool-use.md), and [8: multi-agent systems](lectures/08-multi-agent-systems.md). Start with [workflows versus agents](concepts/workflows-vs-agents.md) and [structured output and validation](concepts/structured-output-and-validation.md#three-distinct-checks).

For the security perspective, continue with [Lecture 17: defense by design](lectures/17-safety-and-risks.md#part-5-defense-by-design-pdf-pages-50-62) and [control-flow and data-flow defenses](concepts/control-flow-and-data-flow-defenses.md). Use [runtime monitoring and oversight](concepts/runtime-monitoring-and-oversight.md) to ask what a reviewer can observe and stop. The cases below illustrate execution and review boundaries; they are not evidence of resistance to the lecture's injection or collusion attacks.

| Read in this order | What to examine | Question to answer before continuing |
| --- | --- | --- |
| [Bounded alert investigation](field-notes/alert-investigation.md) | Firsthand practice: code owns known routing and values; the model interprets evidence; system changes require human approval. Its feedback-to-evaluation loop is planned. | Which decisions are fixed, which require judgment, and what does the parameter verifier not establish? |
| [Hooks versus skills](field-notes/hooks-as-guardrails-skills-as-advice.md#lessons-and-trade-offs) | A contributor's plugin tests distinguish model-loaded advice from host-run gates; the novice scenario was simulated, and host capabilities differ. | Which part of a rule is enforced, merely supplied to context, or left to human approval? |
| [Coding-agent verification gates](field-notes/agent-pipeline-verification-gates.md) | Firsthand experience with a staged pipeline, re-verification, and separate verified/unverified states; there is no controlled comparison of gate effectiveness. | Who produces an artifact, who checks it, and what happens when verification cannot finish? |

**Apply it:** Map one consequential action through proposal, value validation, authorization, execution, and readback. Name the decision owner at each step. Which missing control could not be supplied by adding another skill instruction?

<details>
<summary>Try the report-sharing exercise</summary>

An agent queries internal data, drafts a report, and proposes emailing it. The address is well-formed. What else should the system check before sending?

![The agent proposes a report and a recipient. A policy check evaluates trusted identity, data scope, and recipient permissions. Allow sends, deny blocks, and pause waits for missing authorization to be resolved.](resources/policy-before-send.svg)

1. Read [Lecture 17's privacy discussion](lectures/17-safety-and-risks.md#privacy-leakage-access-does-not-establish-permission-to-share) for the distinction between reading data and sharing it.
2. Decide what the programmatic check needs to know about the authenticated user, the report's data, and the recipient. Identify every send path that needs to apply the check.
3. Test your design against three scenarios: a valid but unauthorized address, a report that combines data with different sharing restrictions, and unavailable policy information. Decide when to pause and who can resolve missing authorization.

This is a hypothetical exercise.

</details>

### Feedback and improvement

**Course starting point:** Lecture [9: optimization](lectures/09-optimization.md) and [12: data quality](lectures/12-data-selection-and-quality.md). Use [feedback-grounded revision](concepts/feedback-grounded-revision.md) and [agent-driven optimization loops](concepts/agent-driven-optimization-loops.md).

| Read in this order | What to examine | Question to answer before continuing |
| --- | --- | --- |
| [Tax AI's improvement loop](field-notes/tax-ai-feedback-driven-improvement.md) | A published engineering case study, not a private implementation audit: practitioner corrections become reviewed findings and evaluated candidate changes. | What makes a correction a legitimate engineering task, and who retains evaluation and release authority? |
| [Planted-defect review tests](field-notes/code-review-rules-planted-defects.md#lessons-and-trade-offs) | A small private fixture comparison found changes in finding routing and repeats, without showing better bug recall. | Which metric improved, and what additional examples would be needed to support a different claim? |
| [Fail-closed memory critic](field-notes/fail-closed-memory-critic.md#lessons-and-trade-offs) | A firsthand incident plus a small local experiment with published results and simulated failures distinguishes an unavailable critic from approval. | If the evaluator fails, what may proceed? Does failing closed improve the evaluator's judgments? |

**Apply it:** Turn one failure into a candidate evaluation case. Separate the observed problem, the expected behavior, the proposed repair, and a held-out or regression check. State what result would justify keeping the repair; do not treat a higher score from a changed grader as automatically better behavior.

## Use a path with an assistant

Follow the [AI study guide](LEARN_WITH_AGENT.md#learn-from-a-field-note). Say whether you want to understand a concept, make a design decision, or debug a failure. Read one case at a time, explain in your own words what its evidence does and does not show, and compare your decision with a contrasting case. Stop when you can justify one decision and name the evidence still missing; reading every linked page is not the goal.

<a id="maintaining-the-paths"></a>
<a id="keeping-the-routes-useful"></a>

## Maintaining this guide

- Add every new page to [INDEX.md](INDEX.md), which stays the full catalog. Adding a page to a route or path is a separate, selective choice.
- Keep each topic route to a short core sequence and each question path to about three cases. Add or replace a case when it brings a different failure, constraint, design choice, or a clearer explanation. Prefer replacing a case to growing the list. A short, clearly labeled optional alternative is fine when it serves a different reader. Update the question and the **Apply it** exercise when the sequence changes.
- Create a new path only for a learning question that no existing path serves. Give it a course starting point, two or three cases with their limits, and an exercise, then add it to the question table. Keep stopping, authorization, recovery, and returning a decision to a person as separate paths even when they share cases. For deeper reading, point to an extended comparison instead of copying it.
- "You should be able to" lines describe what a reader can explain. They are not course grading requirements or a validated assessment.
- Keep each contributor's credit and each case's evidence limits visible through the linked notes. Reviewers judge what gets selected; CI checks only that new pages are in the index. A pull request may say "No curated update needed" and explain why.
- When a route or entry point changes, check its links and update the [README](README.md), [AGENTS.md](AGENTS.md), and the [AI study guide](LEARN_WITH_AGENT.md) to match. A new case alone doesn't need those updates.
