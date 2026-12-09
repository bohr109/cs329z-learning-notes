# Working with an Agent: Define Principles Before Design and Verification

**Contributor:** [Ackerman666](https://github.com/Ackerman666)

**Source type:** Personal experience and workflow design.

**Evidence basis:** My experience simplifying a decision module with an agent, and the workflow I recorded in the `principle-driven-change` skill. The improvements are personal observations. I did not measure the difference.

**Course connections:** [Lecture 6: Context management](../lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75); [Lecture 18: Inductive and deductive synthesis](../lectures/18-coding-and-software-agents.md#inductive-and-deductive-synthesis).

## Case and context

### Summary

When I worked with an agent on design changes, its proposals often followed the existing code structure. The proposals seemed reasonable, but some no longer served the module's intended purpose.

I changed the starting point. First, the agent and I identified the module's design principles. After I approved them, we recorded them in a Markdown file. We then used those principles for design discussions and tests.

This note describes the problem, the changes I made, and the resulting skill: `principle-driven-change`.

### The system

I designed an algorithm module that makes decisions. This note calls it the **decision module**. The system has several control modules. Each control module interacts with a decision module. The decision module selects operations. The control module executes them.

The decision module has two design principles:

- **Principle 1: No internal state between decisions.** Each decision uses only the latest information from the control module. It must not depend on internal state from a previous decision.
- **Principle 2: Return the complete operation in one response.** If the current information is sufficient, return everything needed to execute the operation. The control module must not need another decision request.

After the first version, the API between the modules had unnecessary fields. The interaction rules also had unnecessary steps. I started discussing simplification with the agent.

### The agent followed the existing structure

I suggested changes to the existing design. Some fields could be removed. Other fields had the same function. Some interaction rules could be combined. The agent used my suggestions and the codebase to propose changes.

Its proposals often had two problems:

- They changed the existing structure but did not simplify the system's operating rules.
- Some proposals violated the two design principles.

I had to give the agent more prompts to correct its direction.

### My explanation

I think the problem started with our first question. We both asked, "How can we change this code?" We did not first ask, "What problem must this module solve?"

The existing codebase provides evidence about the current system. It should not set the boundaries of a new design.

## Approach and evidence

### Start with principles

I changed the process for adding or changing a feature:

1. Ask the agent to identify the design principles that must remain true. Use the codebase, development records, and the module's intended purpose as sources.
2. Discuss the principles with the agent. Use normal cases, edge cases, and counterexamples from behavior-driven development (BDD). Look for missing cases and unclear principles.
3. Approve the principles, then record them in a Markdown file.
4. Ask the agent to reconsider the requirements from first principles: start with the problem and its necessary constraints. Use the approved principles and code evidence to propose a design.

These principles show which constraints are real requirements and which are just leftovers from the current implementation. In my experience, the agent's designs then matched the module's intended purpose more closely.

```mermaid
flowchart LR
    subgraph before["Before: Start with code"]
        direction TB
        a1["Existing codebase"] --> a2["Human suggests changes"]
        a2 --> a3["Agent adjusts the existing structure"]
        a3 --> a4["Proposal departs from the intended purpose"]
        a4 -->|"Human corrects the direction"| a3
    end
    subgraph after["After: Start with principles"]
        direction TB
        b1["Codebase, development records, intended purpose"] --> b2["Agent identifies design principles"]
        b2 --> b3["Test principles against cases and counterexamples"]
        b3 --> b4["Human approves; record in Markdown"]
        b4 --> b5["Agent designs from the principles"]
        b4 --> b6["Define verification targets from the principles"]
    end
    before ~~~ after
```

### Use the same principles for verification

After approval, I use the principles to define tests for test-driven development (TDD). I do not use existing code behavior to decide the expected results.

The design and verification share the same basis. Tests ask whether the module serves its intended purpose. The principles also help keep the tests focused.

### Record the process as a skill

I recorded this process in a skill named `principle-driven-change`. It applies to tasks that need design work before implementation. Examples include new features, changes across modules, and changes to protocols or interfaces.

#### Core rule

`design.md` is the sole authority for design decisions. It contains all principles approved during discussion.

The implementation and review agents read the documents to learn the approved decisions. They do not read the discussion history. They still inspect the relevant code and verification evidence.

The written principles thus provide a common basis for design and verification.

#### Roles

| Role | Responsibilities | Restrictions |
| --- | --- | --- |
| Main | Collect facts. Lead the principles discussion. Write `design.md` and `requirement.md`. Assign work. Assess review findings. Inspect code without executing it (static review). Update existing specifications. | Does not implement the change. |
| Developer | Implement and test against `design.md` and `requirement.md`. Record results in `handoff.md`. | Does not change the design or expand the scope. |
| Reviewer | Review without changing files. Rerun checks for the verification targets in `design.md`. | Does not change code or read the discussion history. |

The Reviewer must get the design intent from the written principles. This can expose unclear statements in `design.md`. An approved review does not prove that the document is complete.

#### Workflow

```mermaid
flowchart LR
    subgraph discuss["Discussion"]
        direction TB
        s1["1. Collect facts"] --> s2["2. Discuss principles"]
        s2 --> g1(["Gate 1: User approves principles"])
        g1 --> s3["3. Try scenarios; write documents"]
        s3 --> g2(["Gate 2: User approves documents"])
    end
    subgraph execute["Execution"]
        direction TB
        s4["4. Developer implements"] --> s5["5. Reviewer reviews"]
        s5 -->|"Blocking finding"| s4
        s5 -->|"Approve"| s6["6. Main performs static review"]
        s6 -->|"Issue found"| s5
    end
    subgraph wrap["Completion"]
        direction TB
        s7["7. Update existing specifications"] --> s8["8. Suggest commits"]
    end
    discuss --> execute --> wrap
```

#### How the experience maps to the skill

| Practice from the case | Rule in the skill |
| --- | --- |
| Use the codebase as evidence, not as the design boundary. | In step 1, attach a file location or command output to each claim. In step 2, identify who determines the facts before choosing a mechanism. |
| Reconsider the design instead of only adjusting the existing structure. | In each round of step 2, ask once more: "Is there a simpler way?" |
| Examine principles with normal cases, edge cases, and counterexamples. | Examine the principles in step 2. In step 3, use temporary scripts to try each scenario. |
| Get human approval before using the written principles. | Gate 1 approves the principles. Gate 2 approves `design.md` and `requirement.md`. |
| Do not change principles merely to match the code. | Ask the user to decide what to do about unexpected conflicts between principles and code. Do not rewrite the principles before that decision. |
| Derive verification targets from principles. | Trial runs establish whether a scenario can occur. Derive expected results from the principles. Do not copy trial output as the expected result. |
| Review whether the code follows the principles. | In step 6, compare each principle with the code. Passing tests cannot replace this review: the tests might omit a principle. |

## Lessons and trade-offs

### What changed

These are my observations. I did not run a controlled comparison.

**I retained my understanding of the system.** The principles document gives context to both the agent and me. I can understand each module's intended purpose and operating rules without reading large amounts of code.

**Design decisions improved.** In this case, I thought the agent was better able to reason from the underlying requirements and find simpler designs.

**Verification had a clearer purpose.** The principles help me understand what each test checks. They also help me identify missing scenarios.

This gave me more confidence in the design and tests. I shifted time from line-by-line code review to requirements, principles, design decisions, and verification targets.

### Costs and uses

The process requires discussion, trial runs, document maintenance, and two approval gates. These steps can add unnecessary work to small changes with an agreed design.

Architecture helps me understand the whole system. Principles help me understand each module's intended purpose and operating rules.

In this workflow, principles serve three purposes:

- Give the agent context.
- Guide my design decisions.
- Help me assess whether tests match the requirements.

## Course connections

### Preserve requirements in the agent's context

[Lecture 6's context-management notes](../lectures/06-agent-design-patterns-and-scaffolds.md#keep-the-next-decision-focused-without-losing-continuity) describe two goals: focus on the current task and preserve continuity across calls. Relevant requirements and constraints must remain available for later decisions. The notes identify [PDF page 59](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=59) as the source.

This case applies those goals to a design handoff. Main records approved principles in `design.md`. Developer and Reviewer read that document instead of reconstructing decisions from the discussion.

The connection is the selection and preservation of task context. It does not establish that a document prevents design errors.

### Start from explicit constraints

[Lecture 18](../lectures/18-coding-and-software-agents.md#inductive-and-deductive-synthesis) describes deductive synthesis, which starts from formal requirements and derives a program that satisfies them. The notes identify [PDF page 19](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf#page=19) as the source.

My workflow shares the direction: agree on principles before choosing an implementation. However, identifying those principles through discussion is my practice. The workflow does not provide a formal proof.

## Limits and open questions

- **The principles can be wrong.** Human approval can miss a requirement or exception. Design and tests can share the same mistake when both use the same principles.
- **How do the documents stay current?** A principle change requires another check of the affected rules. Keeping the documents and code consistent remains a maintenance task.
