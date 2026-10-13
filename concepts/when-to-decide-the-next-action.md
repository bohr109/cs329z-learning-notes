# When to decide the next action

**Course source:** [Lecture 6: Reasoning and acting patterns](../lectures/06-agent-design-patterns-and-scaffolds.md#part-3-reasoning-and-acting-patterns-pdf-pages-31-54) | [PDF pages 33-54](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=33)

## The question

Should a model choose an action after every observation, or plan several actions before execution?

## Two decision schedules

In **ReAct**, the model reasons about the current state, chooses an action, sees its result, and then decides again ([PDF pages 33-34](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=33)). This helps when an observation may change what is worth doing next. Each new decision can require another model call, however, and the agent needs a way to stop. [Lecture 1](../lectures/01-introduction-to-agentic-systems.md#react-compared-with-chain-of-thought) compares ReAct with reasoning that never acts.

**ReWOO** writes a plan with named intermediate results, then a worker executes its steps and a solver uses the evidence ([PDF pages 47-49](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=47)). **LLMCompiler** represents dependencies as a graph, allowing independent steps to run in parallel and dependent ones to wait; its design can replan when observations call for it ([PDF pages 50-51](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=50)). Planning can save repeated deliberation and expose opportunities for parallel work. It can also commit too early to a route if the first result should change later steps.

| Ask | Prefer considering |
| --- | --- |
| Could the next observation invalidate the rest of the plan? | Decide again after that observation. |
| Are the steps known and their dependencies clear? | Plan once and let code execute them. |
| Can some steps run without each other's results? | Run those steps in parallel, then join their outputs. |
| Is there a consequential side effect? | Validate and authorize it at the execution boundary, regardless of the planning style. |

This is a choice about *when* to ask the model for a new decision. **CodeAct** is a different axis: it expresses an action as code, so loops and calculations can run within one action ([PDF pages 44-46](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=44)). Whether that code may change the environment remains a separate [execution-boundary](tool-interfaces-and-execution-boundaries.md) question.

## Connection to practice

The [alert-investigation field note](../field-notes/alert-investigation.md) keeps known queries and parameters programmatic. It does not need to ask the model to choose each prescribed check again. The model's evidence interpretation remains a distinct judgment. This is a practical comparison, not a claim that the system implements ReWOO or LLMCompiler.

## Check your understanding

Two searches are independent, but a calculation requires both results. What can run in parallel? Would you still plan both searches up front if the first result might show that the second is unnecessary?
