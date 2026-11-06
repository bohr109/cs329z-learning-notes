# Making tools legible and operable

**Source type:** Concept synthesis from external prose, not personal deployment experience or a summary of Stanford's slides.

**Source:** [Make Capabilities Legible and Operable](https://github.com/lopopolo/harness-engineering/blob/226c8d35fb6ea3ed55467753dba6dea2b5fd5778/docs/tool-legibility/README.md) in Ryan Lopopolo's *Harness Engineering* repository (pinned to a commit so the reference remains stable).

**Course connection:** [Lecture 4: scaling to many tools](../lectures/04-tool-use.md#part-3-scaling-to-many-tools-pdf-pages-37-45), [standard interfaces](../lectures/04-tool-use.md#part-4-standard-interfaces-pdf-pages-47-56), and [evaluating tool use](../lectures/04-tool-use.md#part-5-evaluating-tool-use-pdf-pages-58-68). See also [learning and selecting tools](learning-and-selecting-tools.md) and [tool interfaces and execution boundaries](tool-interfaces-and-execution-boundaries.md).

## The question this essay helps answer

Lecture 4 asks how a model learns to call tools, finds an API among many candidates, and connects through an interface such as function calling or MCP. Once a tool is available, what must the surrounding system provide for an agent to use it reliably?

The essay frames usability as a loop: **discover, select, invoke, interpret, repair, and verify**. This is a design lens for a deployed agent, not a new benchmark result or a mechanism claimed by the lecture.

| Step | Question for the tool builder | Lecture 4 connection |
| --- | --- | --- |
| Discover and select | Can the agent find the capability when needed, and distinguish it from similar tools? | ToolLLM's API retrieval; tool descriptions and `tools/list`. |
| Invoke | Does the interface make required arguments and authority boundaries clear? | Gorilla's API-call errors; schemas, host dispatch, and validation. |
| Interpret and repair | Does the result say what happened, what failed, and what can be tried next? | Tool-use traces and failure modes across multiple calls. |
| Verify | Can the agent inspect the system state after the call? | Outcome checks alongside call-shape and trace checks. |

## Discovery is more than a long tool list

The essay distinguishes *discoverability* from *familiarity*. A common CLI command may be easy for a model to use once it knows the command exists. An MCP server can advertise its tools and input schemas, while each unfamiliar tool may still need a clear description, example, and interpretable result. Progressive disclosure keeps the first catalog compact and retrieves details after selection.

This extends [Lecture 4's ToolLLM example](../lectures/04-tool-use.md#toolllm-retrieve-candidate-apis): narrowing candidates helps with context and choice, but the selected interface must still be understandable. CLI and MCP are alternative surfaces with different tradeoffs; the essay's migration example does not establish a universal winner. Choose the surface that lets the agent complete and verify the actual job while preserving the required authority checks.

## Results and recovery

A tool result becomes the agent's next observation. The essay recommends bounded output that preserves the true execution status, identifies the affected target and violated condition on failure, and provides a way to retrieve omitted detail. For consequential actions, an inspection or dry-run mode and a postcondition query make it possible to check what the call would do and what it did.

Consider a test tool that returns only the final lines of output. A passing-looking tail can hide an earlier failure or even mask the process exit status if the wrapper handles pipelines incorrectly. A better wrapper runs the complete test, retains the full log and real status, returns a concise failure summary, and offers a stable link or command to inspect the evidence. This is the essay's example of designing *the result* as carefully as the invocation.

The same idea applies to a write tool, with an extra constraint: after a timeout, the agent should check the target state before retrying. The [Lecture 4 recovery section](../lectures/04-tool-use.md#practical-extension-recovery-and-runtime-evidence) covers duplicate effects and idempotency. A structured success message alone cannot prove that the intended change occurred.

## What to carry into an agent design

For one representative task, trace the full path from user request to observed outcome. Check whether the agent can find the tool, fill its arguments from trusted values, distinguish a malformed request from a temporary failure, retain evidence, and observe the postcondition. Then test a failed call and a repeated run. If the agent stops because a capability is missing, identify the smallest missing operation rather than assuming the model needs a new prompt.

**Boundary of this note:** This is our reading of an external essay and its connection to Lecture 4. We have not measured whether its recommendations improve a particular agent, and its anecdotes should not be read as controlled comparisons between CLI, MCP, or other tool interfaces. Authorization and human approval remain separate design decisions; discoverable tools are not automatically permitted actions.

## Connection to practice

The [OCR-to-ERP field note](../field-notes/ocr-to-erp-validation-gates.md#reading-this-against-the-course) reads this page as asking that a result "keep its real status visible", and applies it to a workbook that a UiPath robot and a person both read. When the letter-of-credit flow fills in a fallback code for an unknown bank, it lets the row through and writes the warning only to the log. The remittance flow handles an unknown bank the other way, with a `null` sentinel that blocks the row. This is contributor experience with one delivery, not an example from the essay or the course.

## Check your understanding

A deploy tool returns only "done" and the final lines of its log. Which steps of the loop does that result fail to support? What would a better result include, and how could the agent confirm that the deploy took effect?
