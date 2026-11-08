# Learning and selecting tools

**Course source:** [Lecture 4: Learning to call tools](../lectures/04-tool-use.md#part-2-learning-to-call-tools-pdf-pages-22-35) and [scaling to many tools](../lectures/04-tool-use.md#part-3-scaling-to-many-tools-pdf-pages-37-45) | [PDF pages 22-45](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=22)

## The question

How can a model learn when to request a tool, and how can a system help it choose among many possible tools?

## Two problems, several approaches

**Learning when to call** concerns the model's behavior. Toolformer samples candidate calls, runs them, and retains calls whose returned results lower the loss on the real text continuation. ToolkenGPT learns a special token for each tool; predicting that token switches the system into a mode for filling arguments and executing the tool. These are training approaches with different representations of a call. Neither removes the host application's responsibility to check a request before execution.

**Finding what to call** becomes harder as the catalog grows or APIs change. ToolLLM uses an API retriever to narrow a large catalog to relevant candidates before generating tool-use traces. Gorilla uses API documentation in training and optionally at inference to help produce calls to real interfaces. Retrieval reduces what the model must inspect at once, but a missed or stale document can still lead to a wrong call. The lecture also uses abstract syntax tree (AST) matching to distinguish an invented API from an incorrect call to a real API. That is a structural check, not proof of permission or task success.

| Decision | Useful question |
| --- | --- |
| Whether to call | Does the task need external information, computation, or action? |
| Which tool to call | Is the needed operation among the tools actually available? |
| What to send | Do the arguments match both the schema and this task's real values? |
| Whether to execute | Does the host's policy allow this call now? |

If application code already knows the correct tool and arguments, it can make that choice deterministically and leave interpretation to the model. See [workflows versus agents](workflows-vs-agents.md). The paper-specific examples, training details, and reported scale remain in the [Lecture 4 note](../lectures/04-tool-use.md#part-2-learning-to-call-tools-pdf-pages-22-35).

[Lecture 1's tool-use section](../lectures/01-introduction-to-agentic-systems.md#tool-use) previews both problems. Toolformer trains a model to decide which API to call, when, with what arguments, and how to use the result ([PDF page 51](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=51)). In Gorilla's setup, an information retriever can add a reference API from an API database to the model's input ([PDF page 52](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=52)).

## Connection to practice

The [two-stage routing field note](../field-notes/two-stage-intent-routing-and-dynamic-tool-gating.md#dynamic-toolset-injection) narrows which tools the flagship model can choose from: code maps each message's classified intent to a set of tool schemas, with none for conversational turns. Its first release sent all six tools with every message, and "the model sometimes invoked `add_itinerary_item` instead of `remove_itinerary_item`" when a user said "I don't think I want to visit Senso-ji anymore". In the deployed version, search messages still get all six tools "as a pragmatic accommodation for composite search-and-add user journeys." This is a contributor's system, not a course example.

## Check your understanding

A retriever shows the model three API descriptions, but omits the only API that can perform the requested action. What kind of failure is this? Would better argument generation for the three retrieved APIs solve it?
