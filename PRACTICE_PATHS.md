# Learn from practice

Have a specific engineering question? Start here to connect a concept with contrasting cases and apply it to your situation. If you want to learn a topic in a suggested order first, use the [Learning Roadmap](LEARNING_ROADMAP.md) for prerequisites, reading sequences, and learning goals.

Choose a question rather than reading every field note. Each path connects a course idea to a few contrasting cases, then asks you to apply it. Start with the concept and one case; open the next case only when you can explain what the first establishes and what it leaves open.

Use the engineering questions below for a focused decision or debugging problem. Each entry names the distinction to investigate and two or three complementary cases in reading order. The [extended comparisons](#extended-comparisons) offer longer learning sequences; they are optional, not another checklist to complete.

These are curated learning routes, not new course claims or rankings of contributors. The linked notes retain their contributor credits and evidence boundaries. A firsthand account, a source-code study, and a small experiment support different conclusions. The [full catalog](INDEX.md#field-notes) remains the place to discover other experiences.

| Your question | Path |
| --- | --- |
| How does an agent know when to stop? | [Stopping and completion](#stopping-and-completion) |
| How do I require human approval for consequential actions? | [Approval before execution](#approval-before-execution) |
| A tool keeps failing: retry, stop, or report? | [Tool failure and recovery](#tool-failure-and-recovery) |
| When should an agent stop acting autonomously and return the decision to a person? | [Returning control to a person](#returning-control-to-a-person) |
| When should code fix the workflow, and when should the model choose? | [Workflow or model decision](#workflow-or-model-decision) |
| The rule is in a skill; why did the agent not follow it? | [Skill loading and enforcement](#skill-loading-and-enforcement) |
| The tool call succeeded; why is the result still wrong? | [Successful calls and wrong outcomes](#successful-calls-and-wrong-outcomes) |
| The agent found no data: which layer failed? | [Diagnosing missing evidence](#diagnosing-missing-evidence) |
| How do I provide enough context without loading the whole repository? | [Selective context](#selective-context) |
| Did my prompt or skill change actually improve behavior? | [Checking an improvement](#checking-an-improvement) |

## Stopping and completion

**Distinguish:** a model turn ending, the task meeting its acceptance criteria, and a budget or iteration limit ending the attempt. Use [agent harness design](concepts/agent-harness-design.md) for the control boundary. These cases address task-level stopping; they are not a provider-specific API loop reference.

1. [Gemini LangGraph research loop](field-notes/gemini-langgraph-research-agent.md#what-the-code-does): a pinned-source study separates model-judged sufficiency from a code-enforced loop cap. Hitting the cap can finalize an answer with evidence still missing.
2. [Video artifact validation](field-notes/agent-video-artifact-validation.md#lessons-and-trade-offs): a firsthand incident checks the saved artifact and actual playback rather than treating a plan or successful call as completion.
3. [Fail-closed memory critic](field-notes/fail-closed-memory-critic.md#lessons-and-trade-offs): an incident and small experiment show why ending an evaluator loop by defaulting to approval is unsafe. Its suggested retry/escalation policy is not a measured recovery implementation.

**Apply it:** Define separate outcomes for verified completion, exhausted budget, and blocked verification. What evidence establishes completion? For a longer comparison, use [checks and outcomes](#checks-and-outcomes).

## Approval before execution

**Distinguish:** a model proposing an action, valid parameter values, and an authorized operation. Start with [structured output and validation](concepts/structured-output-and-validation.md#three-distinct-checks).

1. [Bounded alert investigation](field-notes/alert-investigation.md#approach-and-evidence): the deployed workflow validates proposed values, pauses for human approval, and only then runs a programmatic execution node. Parameter validity does not establish that the recommendation is appropriate.
2. [Least privilege for a coding agent](field-notes/least-privilege-for-a-coding-agent.md#lessons-and-trade-offs): firsthand incidents contrast instructions, command-pattern checks, and removing credentials. A gate on one command form does not cover every path to the same action.

**Apply it:** For a refund requiring a supervisor above a threshold, identify where code would check the amount, approver authority, and approval of the exact proposed action before execution. List alternative execution paths that must enforce the same rule. This is a transfer exercise, not a refund system implemented by either note. Continue with [control and authority](#control-and-authority).

## Tool failure and recovery

**Distinguish:** a legitimate empty result, denied access, a transient failure, and an operation whose execution state is unknown. Use [durable execution and retries](concepts/durable-execution-and-retries.md) for recovery semantics.

1. [Silent enrichment failures](field-notes/silent-failures-in-a-bug-fixing-pipeline.md#the-turning-point-a-path-that-reports-errors): a firsthand permissions incident returned success with no data. The agent could not recover correctly from an error that the interface hid.
2. [Ambiguous dispatch timeout](field-notes/ambiguous-agent-dispatch-timeout.md#lessons-and-trade-offs): a reconstructed incident establishes duplicate execution, while the retry's causal role remains a hypothesis. Its proposed recovery reconciles operation identity and durable state before retrying; timeout alone does not prove that nothing ran.
3. [Fail-closed memory critic](field-notes/fail-closed-memory-critic.md#lessons-and-trade-offs): unusable evaluator output needs its own state rather than a fabricated pass verdict.

**Apply it:** For each error class, specify what the tool must report, whether retry can help, and what ends recovery. For side effects, explain how you would avoid duplicate execution. These cases do not supply a universal error taxonomy or a tested three-failure threshold.

## Returning control to a person

**Distinguish:** approval of an already proposed action from a situation where the system cannot justify a reliable next step. Start with [agent harness design](concepts/agent-harness-design.md); this question applies to coding, operations, and data workflows as well as customer support.

1. [Bounded alert investigation](field-notes/alert-investigation.md#limits-and-open-questions): a firsthand account shows overconfident recommendations despite value validation and skill instructions. The proposed tests for evidence-supported action or qualified handoff have not yet been implemented.
2. [Coding-agent verification gates](field-notes/agent-pipeline-verification-gates.md): a firsthand staged workflow preserves unresolved questions, owners, and verified/unverified/blocked claims instead of silently treating missing decisions as settled. It is not a controlled evaluation of handoff effectiveness.

**Apply it:** Define observable reasons to return control, such as an explicit human request, an uncovered policy case, missing required evidence, or repeated lack of progress. State what findings, attempted actions, and unresolved decisions accompany the handoff. These are candidate policies to test, not an established trigger set from the cases; model confidence alone does not resolve their evidence gaps.

## Workflow or model decision

**Distinguish:** code selecting the allowed next steps from the model supplying a judgment used by that code. Start with [workflows versus agents](concepts/workflows-vs-agents.md).

1. [Bounded alert investigation](field-notes/alert-investigation.md#approach-and-evidence): known alert-to-skill mapping, prescribed checks, parameter handling, and approval remain programmatic; the model interprets evidence.
2. [Gemini LangGraph research loop](field-notes/gemini-langgraph-research-agent.md#what-the-code-does): model-generated queries and sufficiency judgments influence a code-defined search loop. This is source inspection, not a deployment comparison with the alert system.

**Apply it:** Pick one branching decision. Which inputs and rules are known beforehand, which require judgment, and which model outputs need validation? Using the same framework does not establish the same decision owner. Continue with [control and authority](#control-and-authority).

## Skill loading and enforcement

**Distinguish:** a skill existing, being selected, reaching context, being followed, and having its constraints enforced. Use [context engineering](concepts/context-engineering.md) and [tool interfaces and execution boundaries](concepts/tool-interfaces-and-execution-boundaries.md#where-agent-skills-fit).

1. [Hooks versus skills](field-notes/hooks-as-guardrails-skills-as-advice.md): the contributor's simulated novice run includes a skill that did not load; a later rerun followed two routing-text changes. Host-run hooks enforce different boundaries, with explicit gaps and host differences.
2. [Bounded alert investigation](field-notes/alert-investigation.md#lessons-and-trade-offs): loading the entire matched skill still does not guarantee correct parameter derivation or application of every condition. Passing known values forward is a design observation, not a measured improvement.
3. [A personal agent OS's memory](field-notes/personal-agent-os-memory.md): the contributor checked whether expected files were actually read and corrected misleading counts. Storage or a filename mention alone did not establish use.

**Apply it:** Choose one missed instruction and trace selection, loading, interpretation, and enforcement separately. What observation would locate the failure? Continue with [context and memory](#context-and-memory).

## Successful calls and wrong outcomes

**Distinguish:** a successful tool response, the intended state change, and acceptance of the final result. Use [evaluating tool use](concepts/evaluating-tool-use.md#evaluate-at-several-levels).

1. [Video artifact validation](field-notes/agent-video-artifact-validation.md#lessons-and-trade-offs): the approved edit plan, saved timeline, and played video required different checks.
2. [Silent enrichment failures](field-notes/silent-failures-in-a-bug-fixing-pipeline.md#lessons-and-trade-offs): a pipeline kept producing draft fixes while its context-enrichment step silently lacked access to needed logs.
3. [Agent-written answer keys](field-notes/agent-written-answer-keys.md#testing-one-proposed-fix): a small constructed experiment shows an output-only grader accepting unchanged refactoring exercises; extra checks cover different requirements without proving universal correctness.

**Apply it:** Name one result your current success signal could wrongly accept. What independent readback or requirement-specific check would expose it? Continue with [checks and outcomes](#checks-and-outcomes).

## Diagnosing missing evidence

**Distinguish:** unavailable source data, unreadable data, missing candidates, poor ranking, and evidence that never reaches the model. Start with [retrieval evaluation and grounding](concepts/retrieval-evaluation-and-grounding.md).

1. [Silent enrichment failures](field-notes/silent-failures-in-a-bug-fixing-pipeline.md#the-turning-point-a-path-that-reports-errors): an actual access failure looked like no matches; changing the query path exposed the permission error.
2. [RAGFlow retrieval](field-notes/ragflow-hybrid-retrieval.md): a pinned-source study traces filtering, candidate retrieval, ranking, and retrieval-test settings independently of answer generation. It does not report a deployed quality experiment.
3. [A personal agent OS's memory](field-notes/personal-agent-os-memory.md): even available stored content may not be loaded; evidence about reading and context injection has its own limits.

**Apply it:** Choose the earliest boundary you can test and a known-answer probe for it. What result would justify investigating the next layer rather than repeating the same search? Continue with [retrieval and stopping](#retrieval-and-stopping).

## Selective context

**Distinguish:** discovering relevant material, loading it at the right time, and confirming that necessary evidence survives selection. Start with [context engineering](concepts/context-engineering.md).

1. [OpenWrt directory selection](field-notes/openwrt-directory-selection.md#approach-and-evidence): a firsthand debugging case uses directory scope instructions and summaries to narrow investigation; it reports no controlled token or accuracy comparison, and the static exclusions may omit relevant material for another task.
2. [Skill layering](field-notes/skill-layering.md#after-each-layer-has-a-separate-responsibility): a document-structure comparison separates entry points, stages, and methods. It proposes selective loading but does not measure actual agent reading or task quality.
3. [Inherited CLI configuration](field-notes/cli-calls-inherit-user-config.md#lessons-and-trade-offs): a firsthand investigation found host-added personal context absent from application prompt logs. Inspecting only the context you intentionally selected can miss what the model receives.

**Apply it:** Define the minimal entry context, the signal for loading more, and a check that selection has not hidden required evidence. Do not assume more files or fewer tokens alone proves better context. Continue with [context and memory](#context-and-memory).

## Checking an improvement

**Distinguish:** a changed instruction, a changed measurement, and improved behavior on comparable tasks. Use [feedback-grounded revision](concepts/feedback-grounded-revision.md).

1. [Planted-defect review tests](field-notes/code-review-rules-planted-defects.md#lessons-and-trade-offs): a small fixture comparison distinguishes finding routing and fewer repeat findings from an unproven recall gain.
2. [Extraction scores and changing ground truth](field-notes/extraction-scores-and-changing-ground-truth.md#lessons-and-trade-offs): private reference-table reviews found expected values mixing source facts with business defaults and external records. An apparent model error can instead require repairing labels or clarifying the task.
3. [Tax AI's improvement loop](field-notes/tax-ai-feedback-driven-improvement.md): a published engineering case connects practitioner corrections to reviewed findings, candidate changes, and evaluation. It is an external account, not a reproduction of its reported outcomes.

**Apply it:** Preserve a failing case, define expected behavior, and compare the change using the same task and grading policy, with regression or held-out cases. Report what improved and what remains untested. Continue with [feedback and improvement](#feedback-and-improvement).

## Extended comparisons

Use these existing sequences when you want a broader comparison after choosing a focused question. Their anchors remain stable for links from lecture notes and study instructions.

| Learning focus | Sequence |
| --- | --- |
| Calls, checks, and actual task success | [Checks and outcomes](#checks-and-outcomes) |
| What reached context and what was trusted | [Context and memory](#context-and-memory) |
| Evidence discovery and search-loop limits | [Retrieval and stopping](#retrieval-and-stopping) |
| Decision owners and execution boundaries | [Control and authority](#control-and-authority) |
| Feedback, evaluation, and release decisions | [Feedback and improvement](#feedback-and-improvement) |

## Checks and outcomes

**Course starting point:** Lectures [10: verifiers](lectures/10-evaluating-agents-terminal-bench-and-harbor.md#verifiers), [12: task validation](lectures/12-data-selection-and-quality.md#codemidas-validate-generated-coding-environments-by-running-them), and [13: task formulation](lectures/13-evaluation-fundamentals-and-benchmark-design.md#task-formulation-request-environment-and-verification). Use [evaluating tool use](concepts/evaluating-tool-use.md#evaluate-at-several-levels) to distinguish calls, traces, outcomes, and repeatability.

| Read in this order | What to examine | Question to answer before continuing |
| --- | --- | --- |
| [Agent-written answer keys](field-notes/agent-written-answer-keys.md#testing-one-proposed-fix) | A private tutor project and a small constructed experiment: output-only grading accepted unchanged refactoring exercises; structure checks and extra inputs caught different wrong submissions. | Which requirement was absent from the original check, and what do the new controls still not prove? |
| [Video artifact validation](field-notes/agent-video-artifact-validation.md#lessons-and-trade-offs) | A firsthand incident separates an approved cut plan, the saved timeline, and actual playback. | How could the plan be right while the artifact or viewing experience is wrong? |
| [Extraction scores and changing ground truth](field-notes/extraction-scores-and-changing-ground-truth.md#lessons-and-trade-offs) | Private reference-table reviews found document facts, business defaults, and external records mixed into expected values. | When should you repair the label, clarify the task, or provide another source instead of changing the model? |

**Apply it:** Pick one requirement in your own system. Write the evidence that would establish it, one incomplete result the current check might accept, and a control that should fail. A hypothetical system works too.

## Context and memory

**Course starting point:** Lectures [2: context engineering](lectures/02-llms-for-builders.md#context-engineering-choosing-what-the-model-sees), [6: context management](lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75), and [7: evaluating memory](lectures/07-agent-memory-architectures.md#what-should-a-memory-evaluation-test), followed by its [practical extension on diagnosing memory failures](lectures/07-agent-memory-architectures.md#practical-extension-diagnose-where-a-memory-failure-occurred). Start with [stored history and model context](concepts/stored-history-and-model-context.md).

| Read in this order | What to examine | Question to answer before continuing |
| --- | --- | --- |
| [A personal agent OS's memory](field-notes/personal-agent-os-memory.md) | A firsthand investigation found that expected automatic loading did not happen; the note also explains limits and corrections to its read counts. | What would show that content reached the model, and why might a file-read count miss an injection? |
| [Inherited CLI configuration](field-notes/cli-calls-inherit-user-config.md#lessons-and-trade-offs) | In this private development setup, the CLI added personal configuration that the application's own prompt logs did not show. | What unwanted context might enter through the host even when the application prompt is small? |
| [Approving a memory correction](field-notes/inferred-attribution-in-durable-memory.md#lessons-and-trade-offs) | A firsthand correction incident: authorizing a batch did not verify an inferred actor, and a structural gate could not establish semantic correctness. | Once context arrives, which claims are observations, inferences, or individually verified corrections? |

**Apply it:** Trace one fact from its source through storage, loading, and interpretation. Mark what you can observe at each boundary and where your knowledge ends. Do not infer use from storage or a file mention alone.

## Retrieval and stopping

**Course starting point:** Lecture [3: retrieval, ranking, and measurement](lectures/03-rag-and-agents.md#part-3-retrieval-ranking-and-measurement-pdf-pages-40-54). Use [retrieval evaluation and grounding](concepts/retrieval-evaluation-and-grounding.md) and [agentic retrieval and stopping](concepts/agentic-retrieval-and-stopping.md).

| Read in this order | What to examine | Question to answer before continuing |
| --- | --- | --- |
| [RAGFlow retrieval](field-notes/ragflow-hybrid-retrieval.md) | A pinned-source study, not a deployment experiment: inspect filtering, candidate retrieval, ranking, and the retrieval-test configuration separately from generation. | Where could a needed chunk disappear, and which settings actually reach the deployed flow? |
| [Gemini LangGraph research loop](field-notes/gemini-langgraph-research-agent.md#what-the-code-does) | Another pinned-source study: model judgments influence a code-defined search loop with a hard limit; proposed quality tests are not measured results. | Does reaching the loop limit establish sufficient evidence? What should the final answer disclose? |
| [Silent enrichment failures](field-notes/silent-failures-in-a-bug-fixing-pipeline.md#the-turning-point-a-path-that-reports-errors) | A firsthand permissions incident made inaccessible logs look like an ordinary empty result. | Before tuning retrieval or asking the model to search again, how would you distinguish no evidence from inability to read it? |

**Apply it:** For a missing answer, choose the first boundary to inspect: source availability/access, indexing, candidate retrieval, ranking, interpretation, or stopping. State the observation that would make you move to the next boundary.

## Control and authority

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

## Feedback and improvement

**Course starting point:** Lecture [9: optimization](lectures/09-optimization.md) and [12: data quality](lectures/12-data-selection-and-quality.md). Use [feedback-grounded revision](concepts/feedback-grounded-revision.md) and [agent-driven optimization loops](concepts/agent-driven-optimization-loops.md).

| Read in this order | What to examine | Question to answer before continuing |
| --- | --- | --- |
| [Tax AI's improvement loop](field-notes/tax-ai-feedback-driven-improvement.md) | A published engineering case study, not a private implementation audit: practitioner corrections become reviewed findings and evaluated candidate changes. | What makes a correction a legitimate engineering task, and who retains evaluation and release authority? |
| [Planted-defect review tests](field-notes/code-review-rules-planted-defects.md#lessons-and-trade-offs) | A small private fixture comparison found changes in finding routing and repeats, without showing better bug recall. | Which metric improved, and what additional examples would be needed to support a different claim? |
| [Fail-closed memory critic](field-notes/fail-closed-memory-critic.md#lessons-and-trade-offs) | A firsthand incident plus a small local experiment with published results and simulated failures distinguishes an unavailable critic from approval. | If the evaluator fails, what may proceed? Does failing closed improve the evaluator's judgments? |

**Apply it:** Turn one failure into a candidate evaluation case. Separate the observed problem, the expected behavior, the proposed repair, and a held-out or regression check. State what result would justify keeping the repair; do not treat a higher score from a changed grader as automatically better behavior.

## Use a path with an assistant

Follow the [study guide](LEARN_WITH_AGENT.md#learn-from-a-field-note). Say whether you want to understand a concept, make a design decision, or debug a failure. Read one case at a time, explain its evidence boundary in your own words, and compare your proposed decision with a contrasting case. Stop when you can justify one decision and name the evidence still missing; reading every linked page is not the goal.

## Maintaining the paths

- Add every new field note to [INDEX.md](INDEX.md#field-notes). Inclusion in a curated path is selective, not automatic.
- Keep about three core cases per path. Add or replace a case when it contributes a different failure mode, constraint, design choice, or clearer explanation. Update the comparison question and application exercise when the learning sequence changes.
- Prefer replacing a redundant selection to growing the core sequence. A short, clearly labeled optional alternative can serve a different learner situation without becoming required reading; use the catalog for the full collection.
- Create a new path only for a distinct learning question that the existing paths do not serve. Include a course starting point, complementary cases, and an application exercise, then update the question table above.
- For a focused engineering question, state the distinction to investigate, link a relevant concept or lecture, and select two or three cases with their evidence limits. Reuse an extended comparison for deeper reading instead of copying its whole sequence. Keep stopping, authorization, recovery, and returning a decision to a person distinct even when they share cases.
- Preserve contributor credit through the source links and keep each case's evidence boundary visible. Reviewers assess selection quality; CI checks catalog coverage, not editorial merit. A PR may state "No curated update needed" and explain why.
- Update README navigation, assistant instructions, and the study guide when the learning process or entry points change, not for every new case.
