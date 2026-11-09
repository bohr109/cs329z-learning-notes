# Learn from practice

Choose a question rather than reading every field note. Each path connects a course idea to a few contrasting cases, then asks you to apply it. Start with the concept and one case; open the next case only when you can explain what the first establishes and what it leaves open.

These are curated learning routes, not new course claims or rankings of contributors. The linked notes retain their contributor credits and evidence boundaries. A firsthand account, a source-code study, and a small experiment support different conclusions. The [full catalog](INDEX.md#field-notes) remains the place to discover other experiences.

| Your question | Path |
| --- | --- |
| Does a passing check mean the task succeeded? | [Checks and outcomes](#checks-and-outcomes) |
| Did the model receive the context it needed? | [Context and memory](#context-and-memory) |
| Did retrieval find enough evidence to answer? | [Retrieval and stopping](#retrieval-and-stopping) |
| Which decisions should code control? | [Control and authority](#control-and-authority) |
| How do I turn feedback into a trustworthy improvement? | [Feedback and improvement](#feedback-and-improvement) |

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

| Read in this order | What to examine | Question to answer before continuing |
| --- | --- | --- |
| [Bounded alert investigation](field-notes/alert-investigation.md) | Firsthand practice: code owns known routing and values; the model interprets evidence; system changes require human approval. Its feedback-to-evaluation loop is planned. | Which decisions are fixed, which require judgment, and what does the parameter verifier not establish? |
| [Hooks versus skills](field-notes/hooks-as-guardrails-skills-as-advice.md#lessons-and-trade-offs) | A contributor's plugin tests distinguish model-loaded advice from host-run gates; the novice scenario was simulated, and host capabilities differ. | Which part of a rule is enforced, merely supplied to context, or left to human approval? |
| [Coding-agent verification gates](field-notes/agent-pipeline-verification-gates.md) | Firsthand experience with a staged pipeline, re-verification, and separate verified/unverified states; there is no controlled comparison of gate effectiveness. | Who produces an artifact, who checks it, and what happens when verification cannot finish? |

**Apply it:** Map one consequential action through proposal, value validation, authorization, execution, and readback. Name the decision owner at each step. Which missing control could not be supplied by adding another skill instruction?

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
- Preserve contributor credit through the source links and keep each case's evidence boundary visible. Reviewers assess selection quality; CI checks catalog coverage, not editorial merit. A PR may state "No curated update needed" and explain why.
- Update README navigation, assistant instructions, and the study guide when the learning process or entry points change, not for every new case.
