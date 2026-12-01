# Structured output and validation

**Course source:** [Lecture 2: LLMs for agents](../lectures/02-llms-for-builders.md#part-5-llms-for-agents-slides-149-173) | [PDF pages 151-159](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=151)

## The question

If a model returns a valid tool call or JSON object, is it safe to use?

## Three distinct checks

A compound system needs a **contract** between components: which fields exist, what types they have, and what each field means. The lecture illustrates several ways to produce or select structured outputs: [typed signatures](lm-programs-and-optimization.md#separate-the-contract-execution-and-objective), constrained decoding, and classifiers ([PDF pages 153-158](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=153)). They are not interchangeable guarantees. A typed signature describes desired fields; constrained decoding can enforce a format during generation; a classifier chooses from defined labels or candidates.

Before acting on an output, separate these questions:

1. **Shape:** Can the program parse it, and does it satisfy the schema?
2. **Meaning:** Are the chosen action and values legitimate for this situation? A numeric field can have the right type but the wrong value.
3. **Authority:** Even with valid values, is this action allowed to run now? Some actions need a human approval boundary.

The [tool-calling examples (PDF page 159)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=159) motivate the first two checks. The third is a system-design choice for the action's risk, not something a JSON schema can decide by itself. [Tool interfaces and execution boundaries](tool-interfaces-and-execution-boundaries.md#separate-the-layers) separates a model's tool-call request from the host application that checks and executes it.

![Illustrative refund example: a $1,000 refund tool call passes the shape and meaning checks but waits on the authority check, because refunds over $500 require human approval.](../resources/concepts-visualization/structured-output-and-validation.gif)

[Lecture 4's AST check](../lectures/04-tool-use.md#check-the-calls-structure-not-just-its-appearance) shows that parsing is not enough: matching a call's abstract syntax tree against the API catalog checks whether it uses a real interface and the required arguments, so a call can be valid Python and still fail ([PDF page 43](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=43)). Lecture 4 uses this matching to measure hallucination in an evaluation; it is not a check that authorizes an action at run time.


## Connection to practice

In the [alert-investigation system](../field-notes/alert-investigation.md), the investigation node returns workflow-specific structured output. A programmatic verifier checks proposed values, then the workflow presents the plan to a person and waits for approval before a programmatic execution node changes the system. This is personal experience, separate from the course examples.

The [OCR-to-ERP field note](../field-notes/ocr-to-erp-validation-gates.md) describes an extractor that returns well-formed fields with no per-field confidence. Code on the service side derives a second value for selected amounts, such as a check's amount in words converted to digits, and client code compares some of them with the model's values; an exclusion flag the robot reads decides authority, and some substituted placeholder values passed that flag with their warning written only to a log. This is contributor experience with one delivery, not a course example.

Other field notes use the same three checks:

- The [verification-gates field note](../field-notes/agent-pipeline-verification-gates.md#connections-to-the-course) maps a coding pipeline's rules onto shape, meaning, and authority in hindsight. A test must first be shown to fail (shape), a green suite is treated as a claim to verify (meaning), and the main thread re-verifies and commits, without accepting a subagent's self-reported numbers (authority).
- The [bug-fixing agent](../field-notes/bug-fixing-agent.md#tiered-confidence-and-handoff) submits a fix without a person only when a real-time deployment check passes. Even when a fix looks correct in shape and meaning, the strength of evidence decides whether the agent may act on its own. The same note describes a meaning-level failure: "the agent's output had the right shape but pointed at the wrong component."
- The [Auditor field note](../field-notes/auditor-event-extraction.md#what-i-learned) checks shape, and partly meaning, such as whether `fileid-123` is a file ID rather than a similar-looking host identifier. It has no programmatic meaning check yet: "A field being filled is not evidence that the recorded activity is correct."
- The [non-deterministic agent testing note](../field-notes/testing-non-deterministic-agents.md#lessons-and-trade-offs) has runtime shape checks and a human confirmation gate, "but no real meaning gate." A wrong account ID can pass at runtime, because grounding only checks the narration against the tool's response.
- The [two-stage routing field note](../field-notes/two-stage-intent-routing-and-dynamic-tool-gating.md#2-heuristic-tool-exposure-vs-mutation-authorization) separates exposing a tool from authorizing a change. A keyword rule can expose an expense tool even for the note's negative example "我不想記帳" (declining to log an expense), so state-changing actions wait for the user to confirm a preview card.
- The [fail-closed memory critic field note](../field-notes/fail-closed-memory-critic.md#lessons-and-trade-offs) gates memory writes behind a critic and asks what a critic that returns no usable verdict should permit: "The critic is a meaning check; my reading is that a failed check is a fourth state, and deciding what it permits is an authority question."
- The [hooks-versus-skills field note](../field-notes/hooks-as-guardrails-skills-as-advice.md#where-the-hook-sits-relative-to-a-tool-call) maps two hook rules in a coding-agent plugin onto meaning and authority, and notes that the mapping is the author's, not the course's. The plugin's secret scan is a meaning check done in code, because "a write can be well-formed and still contain something that must not be written"; it is narrow, since it recognizes known key formats, but deterministic. A hook that asks the user before `DROP TABLE` is an authority check that "moves the decision from the model to a person."
- The [model-grader field note](../field-notes/model-grader-verification.md) applies these checks to a grader's reply. A grading program can read every field and still award the wrong mark for a rubric item. A person decides which errors warrant review.

## Check your understanding

A tool call has the correct fields and types but uses the wrong service identifier. Which check failed? Would human approval alone be a substitute for a programmatic check of that identifier?
