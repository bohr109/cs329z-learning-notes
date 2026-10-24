# Understanding a fast-growing codebase through specifications with AI assistance

**Contributor:** [Ackerman666](https://github.com/Ackerman666)

**Source type:** Personal experience

**Evidence basis:** Two reported development experiences. Reusing validation in the module split is observed; the firmware diagram's alternative with specifications is explicitly untested.

**Course connections:** [Lecture 2: Context engineering](../lectures/02-llms-for-builders.md#context-engineering-choosing-what-the-model-sees); [Lecture 6: Context management patterns](../lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75).

## Case and context

### The situation

I used to write and debug code myself. I knew the project architecture and module details.

Now agents produce code quickly. I cannot read all of it, so I understand less of the system. This causes four problems:

1. **Poor decisions.** When a new requirement arrives, I cannot follow the system flow well enough to choose a suitable change. Without clear direction, the agent can over-design the solution.
2. **Difficult test design.** I do not fully understand how the system works, so I cannot design suitable test scenarios.
3. **Refactoring without a clear basis.** To improve performance or support growth, I need a deep understanding of the system and verified tests in place. Without a blueprint, I cannot give the agent clear direction, and vague requirements only leave too much room for guesswork. Asking informed questions helps the agent narrow it down quickly.
4. **Lost decision context.** The codebase records the results of business logic and design decisions. The reasons behind those decisions can be critical. Specifications can record these reasons for others to read.

Good specifications serve two purposes. They help developers understand the details. They also give agents the reasons behind the architecture when they explore the codebase.

## Approach and evidence

### How I set this up

In the past, specifications depended on team habits and engineers writing them. Now I ask agents to inspect the codebase and produce specifications. I use this process:

1. Manage specifications with openspec.
2. Write specifications for each subsystem or module.
3. Ask agents to scan the codebase and update the specifications at regular intervals. Use the codebase as the basis for the description. Several lower-tier models explore the code and discuss their findings. A higher-tier model summarizes and files the results.
4. Use Mermaid or ASCII diagrams to show architecture, process flow, and module interactions. This makes the specifications easier to read.
5. Use pseudocode to show module logic and reduce reading effort.
6. If the AI-written text sounds too artificial, rewrite it in an ASD-STE100 style to make it easier for people to read.

#### Specification update process

```mermaid
sequenceDiagram
    participant C as Codebase (implementation facts)
    participant L as Lower-tier models (several)
    participant H as Higher-tier model
    participant S as openspec specifications

    Note over C,S: Run at regular intervals
    L->>C: 1. Explore the codebase
    C-->>L: Return code
    Note over L: 2. Discuss findings and reach conclusions
    L->>H: 3. Submit each model's conclusions
    H->>H: 4. Summarize
    H->>S: 5. Write and file specifications
```

### Real cases

#### Case 1: Separate the decision module

When I took over a colleague's project, Module A handled both decisions and control. A new business requirement called for a separate decision module, Module B, and a new API between them.

I first discussed the change with the agent, and it warned me that many validation programs needed changes. Without an understanding of the architecture, I would have naturally assumed, "The code changed, so the tests must change."

But I had already asked the agent to document each module's interactions, and I used those specifications to understand the flow. Looking closely, I could confirm that the existing validation was actually checking Module B's decision outputs—meaning the decision logic itself didn't actually change. Because of that, I just reused the existing validation for the split.

This saved work. It also prevented the agent from creating several sets of validation criteria that I could not assess.

**Interactions before and after the split**

```mermaid
flowchart LR
    subgraph Before["Before the split"]
        A1["Module A: decisions + control"]
    end

    subgraph After["After the split"]
        direction LR
        A2["Module A: control"]
        B2["Module B: decisions"]
        ENV["Environment"]

        A2 ==>|1. Send data| B2
        B2 ==>|2. Return decisions| A2
        A2 ==>|3. Execute control| ENV
    end

    Before --> After

    V["Existing validation"] -.-> B2
```
#### Case 2: Add firmware locks without specifications

At the time, I did not yet update specifications at regular intervals. I needed locks to protect some firmware resources. The code already had a HAL interface that wrapped a mutex service.

I discussed the lock scope with the agent. The discussion appeared sound. But during code review, I found that the agent had created another HAL interface and used a semaphore to build another lock service. It had duplicated existing functionality.

Looking back, I think specifications could have prevented this problem. The agent could have read about the existing mutex interface first.

**Observed incident and proposed alternative**

```mermaid
flowchart TD
    S["Requirement: lock resources"] --> Q{"Specifications available?"}
    Q -->|"No (observed incident)"| N1["Agent saw only part of the code"]
    N1 --> N2["Agent added a HAL interface using a semaphore"]
    N2 --> N3["Duplicate functionality found during review"]
    Q -.->|"Yes (proposed alternative, not tested)"| Y1["Agent could read about the existing mutex interface"]
    Y1 -.-> Y2["Agent could reuse the existing interface"]
    Y2 -.-> Y3["Change might be smaller and more consistent"]
```

## Lessons and trade-offs

### What I learned

Specifications give me a map to read first. This gives me enough understanding to discuss requirements, tests, and refactoring with the agent.

Specifications also narrow the agent's search space. In the module split, they helped me confirm that the existing validation still applied. In the firmware case, the agent missed an existing interface and duplicated it. These cases suggest that specifications can put architecture constraints and existing capabilities into the agent's context early. They also support handovers between people.

## Course connections

### Connection to Lecture

[Lecture 2: Context engineering](../lectures/02-llms-for-builders.md#context-engineering-choosing-what-the-model-sees) explains that information can fit in the context window but still be difficult to use. It covers selecting relevant files and preserving needed facts and constraints when reducing history ([slides 163-171](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=163)). My module specifications provide an organized starting context: architecture, responsibilities, and decision reasons. People and agents then inspect relevant code as needed.

[Lecture 6: Context management patterns](../lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75) connects focused context with continuity across tasks ([PDF page 59](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=59)). My process applies memory offloading by keeping reusable architecture knowledge in files. Reading specifications first and code details later is an application of progressive disclosure ([PDF pages 64 and 70](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=64)). The separate exploration contexts and summarized reports also match context isolation ([PDF page 69](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=69)).

## Limits and open questions

But agent-generated specifications are not automatically facts. The codebase remains the main source for implementation behavior. Specifications can omit conditions, misread design intent, or become outdated. This method therefore needs regular updates, human checks, code review, and tests of the decisions made with the specifications. Outdated or unchecked specifications can give people and agents more false confidence than no specifications at all.
