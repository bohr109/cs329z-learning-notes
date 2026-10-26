# Structured output and validation

**Course source:** [Lecture 2: LLMs for agents](../lectures/02-llms-for-builders.md#part-5-llms-for-agents-slides-149-173) | [PDF pages 151-159](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=151)

## The question

If a model returns a valid tool call or JSON object, is it safe to use?

## Three distinct checks

A compound system needs a **contract** between components: which fields exist, what types they have, and what each field means. The lecture illustrates several ways to produce or select structured outputs: typed signatures, constrained decoding, and classifiers ([PDF pages 153-158](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=153)). They are not interchangeable guarantees. A typed signature describes desired fields; constrained decoding can enforce a format during generation; a classifier chooses from defined labels or candidates.

Before acting on an output, separate these questions:

1. **Shape:** Can the program parse it, and does it satisfy the schema?
2. **Meaning:** Are the chosen action and values legitimate for this situation? A numeric field can have the right type but the wrong value.
3. **Authority:** Even with valid values, is this action allowed to run now? Some actions need a human approval boundary.

The [tool-calling examples (PDF page 159)](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=159) motivate the first two checks. The third is a system-design choice for the action's risk, not something a JSON schema can decide by itself.

![structured-output-and-validation](../resources/concepts-visualization/structured-output-and-validation.gif)


## Connection to practice

In the [alert-investigation system](../field-notes/alert-investigation.md), the investigation node returns workflow-specific structured output. A programmatic verifier checks proposed values, then the workflow presents the plan to a person and waits for approval before a programmatic execution node changes the system. This is personal experience, separate from the lecture's examples.

The [OCR-to-ERP field note](../field-notes/ocr-to-erp-validation-gates.md) describes an extractor that returns well-formed fields with no per-field confidence. Code on the service side derives a second value for selected amounts, such as a check's amount in words converted to digits, and client code compares some of them with the model's values; an exclusion flag the robot reads decides authority, and some substituted placeholder values passed that flag with their warning written only to a log. This is contributor experience with one delivery, not a course example.

## Check your understanding

A tool call has the correct fields and types but uses the wrong service identifier. Which check failed? Would human approval alone be a substitute for a programmatic check of that identifier?
