# Choosing a fixed workflow over a plan-first agent in production customer service

**Contributor:** [@kurt28](https://github.com/kurt28)

**Source type:** Personal experience; experiment or comparison.

**Evidence basis:** The contributor designed and evaluated a private production travel customer-service system. The comparison used the same internal regression suite, model, infrastructure, and aggregation method for both versions and found that the revised system approximately halved p50 and p95 latency calculated across per-case average durations. Prompts, context management, and orchestration changed together, so the comparison does not isolate any single cause. Human-led production evaluation, supported by an LLM judge, indicated consistently high answer correctness. Exact operational figures, implementation details, test cases, and raw results are private. The plan-first design discussed below was considered but never implemented.

**Course connections:** [Lecture 6: Agent Design Patterns and Scaffolds](../lectures/06-agent-design-patterns-and-scaffolds.md); [Workflows versus agents](../concepts/workflows-vs-agents.md); [Agent harness design](../concepts/agent-harness-design.md).

## Case and context

This case comes from a production travel customer-service system that classifies customer questions, dispatches them to specialized workers, gathers information from customer-service tools, and composes a final response.

The first deployed version used a ReAct-style loop. After receiving each tool observation, the model decided which tool to call next or whether it had enough information to answer. This gave the model flexibility, but much of the customer-service workflow was already known in advance: the supported intents, worker responsibilities, available tools, and escalation conditions could be defined before an individual request arrived.

Longer ReAct traces created two operational problems. Repeated model calls and tool observations caused the active context to grow, and some regression cases exceeded the model's context window. In production, a downstream service imposed a request deadline on calls to the customer-service API. The customer-service API and its LLM calls did not impose that deadline. When execution outlasted it, the downstream caller stopped waiting and the frontend showed the user a retry-style message even if the customer-service API completed later.

The team considered a plan-first Planner that would classify the request, generate a complete tool plan with ordered steps and dependencies, and pass that plan to an executor. The design resembled the plan-first patterns described by ReWOO and LLMCompiler, but it was never implemented. Instead, the team moved stable control flow into a code-defined workflow and kept model judgment at selected semantic decision points.

The resulting design question was:

> When the possible customer-service routes are already known, which decisions should remain with the model, and which should move into the harness?

## Approach and evidence

### The ReAct baseline

In the initial implementation, the model owned the next-step decision:

```mermaid
flowchart LR
    U[User request] --> A[ReAct agent]
    A --> T[Select and call a tool]
    T --> O[Tool observation]
    O --> A
    A --> R[Final response]
```

An observation could legitimately change the next action. However, the model also repeatedly rediscovered paths that the customer-service system already knew. Testing had to account for variable tool sequences, growing context, and stopping behavior.

### The plan-first design that was not built

The proposed Planner would have produced a complete plan before execution:

```text
request
  -> generate an ordered, dependency-aware tool plan
  -> validate the plan
  -> execute the tools
  -> combine the observations
  -> answer
```

This could have reduced repeated decisions during execution and exposed independent steps for parallel execution. It would also have introduced another model-generated artifact requiring validation. The harness would need to check allowed tools, arguments, ordering, dependencies, recovery paths, and replanning limits.

Because the common customer-service routes could already be described in code, the team did not implement this design. These are design considerations, not observations from a deployed plan-first system.

### The current workflow

The current system uses a multi-label intent classifier. Handoff is one possible label. If the classifier identifies the handoff intent, the harness short-circuits the remaining workflow and transfers the request to human customer service. No other intent workers execute.

Otherwise, code maps each identified intent to a predefined worker. When a request contains multiple supported intents, the corresponding workers execute in parallel. Their results are then combined into the final answer.

```mermaid
flowchart TD
    U[User request] --> C[Multi-label intent classifier]
    C -->|Handoff intent| H[Human customer service]
    C -->|Supported intents| D[Deterministic dispatcher]
    D --> W1[Intent worker A]
    D --> W2[Intent worker B]
    D --> W3[Intent worker C]
    W1 --> R[Response composition]
    W2 --> R
    W3 --> R
    R --> O[Final response]
```

The component is still called a Planner in the implementation, but it does not generate plans, invent subtasks, choose worker dependencies, or construct a new execution graph for each request. Its effective responsibility is multi-label intent classification.

The dispatcher deterministically maps those labels to workers. Each worker receives focused context and an allowlisted tool set for its scope. Models still interpret natural-language requests and tool observations, but the harness owns routing, execution structure, context projection, stopping, and handoff behavior.

### Observed results

The latency comparison came from a pre-deployment regression runner that called the customer-service API directly; the production downstream service was not part of this measurement path. The comparison used the same internal regression suite, model, and infrastructure for both versions. For each case, repeated execution durations were averaged, then p50 and p95 were calculated across those per-case averages.

Each execution was measured from the API receiving the request until it returned either a response or an error. Executions ending in an error contributed the actual elapsed time until that error rather than a fixed penalty.

Under this statistic, the revised system approximately halved both p50 and p95 latency. This was a system-level revision: orchestration, prompts, and context management changed together. The result therefore cannot be attributed to replacing ReAct alone.

The revised system has also operated under sustained production traffic. Human-led evaluation, with an LLM judge used as supporting evidence, indicated consistently high answer correctness. The ReAct baseline was not evaluated under the same production-quality protocol, so this observation describes the current system rather than a measured quality improvement between the two architectures.

Intent routing appeared stable in production operation, but it was not evaluated against a separately labeled routing dataset. This is operational evidence rather than a routing-accuracy measurement.

## Lessons and trade-offs

### Move stable control flow to the harness

The main change was a transfer of decision ownership:

| Decision | ReAct baseline | Current system |
| --- | --- | --- |
| Interpret the user's intents | Model | Model |
| Choose the next worker or tool path | Model after each observation | Code-defined mapping |
| Define tool order and dependencies | Emerged during the loop | Encoded in worker workflows |
| Select active context | Growing interaction trace | Harness-projected focused context |
| Interpret tool observations | Model | Worker model |
| Handle unsupported requests | Loop and stopping behavior | Explicit handoff intent |
| Handle multiple intents | Model-directed sequence | Parallel intent workers |

The current system still uses model judgment where the uncertainty is semantic. It uses code where the route and operational boundary are known.

### Plan-first was not the necessary next step

ReAct and plan-first patterns solve different problems. ReAct is useful when each observation may require a new decision. A plan-first design is useful when a model can identify dependencies before execution and the resulting plan is worth validating.

In this case, many generated plans would have reproduced workflows the system already knew. Generating them dynamically would have added plan validation, recovery, and replanning requirements without clear evidence that those requests needed a new plan. This does not show that plan-first systems are generally ineffective; it explains why the team did not build one for this workflow.

### Focused context mattered alongside orchestration

Based on the contributor's engineering assessment, focused context was the most important change, followed by orchestration and then prompt revisions. This ordering was not measured through an ablation study.

Focused context reduced irrelevant information presented to each worker. Deterministic dispatch prevented the model from dynamically selecting an unintended worker path after classification. Prompt changes further clarified individual worker responsibilities. These mechanisms changed together, so their individual contributions remain unknown.

### Reduced agency has costs

The current design provides lower regression latency, bounded routing paths, smaller worker contexts, clearer responsibilities, and an explicit transition to human customer service. It also reduces flexibility: new intents require code and test changes, fixed workers may not cover novel investigation paths, and a classification mistake can prevent the correct worker from seeing the request.

If a future intent cannot be handled with a bounded set of conditions, the global dispatcher could remain fixed while that worker uses a local planner. This is a possible design boundary, not a current implementation plan.

## Course connections

[Lecture 6, Part 1](../lectures/06-agent-design-patterns-and-scaffolds.md#part-1-workflows-versus-agents-pdf-pages-1-12) asks where control flow lives. The lecture places model components, code-orchestrated workflows, and model-directed agents along a spectrum rather than treating them as mutually exclusive categories ([PDF pages 9-12](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=9)).

The ReAct baseline placed next-step control in the model. The current system places routing and execution structure in code while retaining model judgment inside classification and worker steps. I interpret it as a code-orchestrated workflow with bounded model decisions.

[Lecture 6, Part 2](../lectures/06-agent-design-patterns-and-scaffolds.md#part-2-workflow-design-patterns-pdf-pages-13-30) describes routing as selecting among destinations that are known in advance and parallelization as running independent work concurrently ([PDF pages 17-18](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=17)). The current system composes these patterns: the classifier selects known intents, and multiple intent workers can run in parallel. It is not orchestrator-workers because the classifier does not invent subtasks or create a new worker graph for each request.

[Lecture 6, Part 3](../lectures/06-agent-design-patterns-and-scaffolds.md#part-3-reasoning-and-acting-patterns-pdf-pages-31-54) contrasts ReAct's decision after each observation with plan-first patterns such as ReWOO and LLMCompiler ([PDF pages 32-54](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=32)). This case used the first pattern, considered but did not implement the second, and eventually encoded stable routes directly in its harness.

[Agent harness design](../concepts/agent-harness-design.md) identifies tool surface, context, execution, stopping, and permissions as surrounding software choices. The revision in this case changed several of those choices together. The latency result should therefore be understood as a system and harness comparison, not as a model-only result.

These connections are my application of the course material to a production system. They are not claims made by Stanford or conclusions demonstrated by the lecture's examples.

## Limits and open questions

The implementation, regression dataset, production conversations, and raw evaluation results are private. Exact latency, traffic-volume, deadline, and answer-correctness figures are omitted because they come from a private production system. Readers cannot independently reproduce the comparison.

The revision changed orchestration, prompts, and context management together, so the comparison does not establish the causal contribution of any single change. Repeated runs were aggregated at the case level before the reported percentile comparison, which hides some run-to-run variance.

The downstream request deadline existed only in the production call path; it was not part of the pre-deployment regression runner. The runner called the customer-service API directly and measured its time to a response or error. The production deadline is therefore an operational constraint motivating the latency work, not part of the regression protocol.

The production correctness observation applies only to the current system. There is no corresponding ReAct result under the same quality-evaluation protocol. No separately labeled evaluation establishes intent-routing accuracy, and the absence of reported routing problems is not an accuracy estimate.

Finally, the dependency-aware Planner was never implemented. Its validation cost explains why the team did not pursue it; it is not an empirical comparison with the deployed architectures.

Open questions include:

- How much of the latency change came from focused context, orchestration, and prompt changes individually?
- Would raw-run percentiles reveal tail behavior hidden by per-case aggregation?
- Which future intents, if any, would benefit from a local observation-driven planner?
- How should a local planner be bounded so that only requests needing that flexibility pay its latency and validation cost?
- At what point does maintaining a fixed worker graph become more costly than validating generated plans?
