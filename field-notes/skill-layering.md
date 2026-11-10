# Skill Layering: From One Workflow File to Separate Stages and Skills

**Contributor:** [Ackerman666](https://github.com/Ackerman666)

**Source type:** Personal experience

**Evidence basis:** A comparison of the Markdown files before and after I split my workflow skill into layers. I checked where stage steps and skill rules were stored, and how the files referred to each other. The diagrams are simplified. This analysis uses document content only. I did not run tasks or measure results for this comparison.

**Course connections:** [Learning and reusing procedures](../concepts/learning-and-reusing-procedures.md); [Context engineering](../concepts/context-engineering.md).

## Case and context

I first put the main development workflow stages in one `SKILL.md` file. These stages included requirements clarification, design, planning, and implementation.

This version already referred to external skills, but the entry file still contained many stage details. For example, it selected the Grilling skill, then specified how to ask questions and wait for answers. It selected the Planning skill, then listed detailed plan requirements.

The file had three responsibilities: **provide stage entry points, define stage steps, and specify some skill methods.** As the workflow grew, the entry file could grow with it. Changes to a referenced skill also required a check of the instructions in the workflow.

I then made two changes. First, I moved each stage into a separate file. Second, I left the detailed methods in the referenced skills.

## Approach and evidence

### Before: The main stages shared one file

The diagram below simplifies the earlier SKILL file structure. It shows four stages for comparison with the later version. The stages already referred to external skills, but their main instructions remained in the entry file.

```mermaid
flowchart TB
  subgraph O["One SKILL.md"]
    A["Requirements stage<br/>Questions and clarification rules"]
    B["Design stage<br/>Design steps and document requirements"]
    C["Planning stage<br/>Task breakdown and plan requirements"]
    I["Implementation stage<br/>TDD, coding standards, and verification"]
  end
  A -.refers to.-> G["Grilling skill"]
  B -.refers to.-> D["Design skill"]
  C -.refers to.-> P["Planning skill"]
  I -.refers to.-> T["TDD skill"]
  I -.refers to.-> R["Coding standards skill"]
```

### After: Each layer has a separate responsibility

In the later version, the entry layer uses the main `SKILL.md` to list the stages and their files. The stage layer puts the detailed stage instructions in separate Markdown. Each stage refers to the skills it needs in the skill layer.

| Layer | Questions it answers | Content |
| --- | --- | --- |
| Entry layer: main `SKILL.md` | Which stages are available? How do I select one? | Stage entry points, file locations, and shared constraints |
| Stage layer: stage files | How does this stage run and finish? | Inputs, steps, skill references, outputs, and conditions for the next stage |
| Skill layer: skill files | Which methods and rules apply? | Specific instructions for Grilling, TDD, coding standards, and other methods |

```mermaid
flowchart TB
  O["Entry layer: main SKILL.md<br/>Stage entry points and shared constraints"]
  O --> A["Stage layer: survey.md<br/>Requirements clarification"]
  O --> B["Stage layer: design.md<br/>Design"]
  O --> C["Stage layer: plan.md<br/>Planning"]
  O --> I["Stage layer: implement.md<br/>Implementation"]
  A -.refers to.-> G["Skill layer: Grilling skill"]
  B -.refers to.-> D["Skill layer: Design skill"]
  C -.refers to.-> P["Skill layer: Planning skill"]
  I -.refers to.-> T["Skill layer: TDD skill"]
  I -.refers to.-> R["Skill layer: Coding standards skill"]
```

This diagram shows responsibilities, not the complete file structure. Solid arrows point from the entry layer to stage files. Dashed arrows show instructions to read skills.

### Find a stage file from its entry point

The directory tree below shows one possible arrangement of the entry and stage layers. The names and paths are examples, not the complete original directory.

```text
<skill-name>/
├── SKILL.md              # Entry layer: stage entry points and shared constraints
└── references/
    ├── survey.md         # Stage layer: requirements clarification
    ├── design.md         # Stage layer: design
    ├── plan.md           # Stage layer: planning
    └── implement.md      # Stage layer: implementation
```

External skills are not shown in this tree. They do not have to be inside the workflow skill directory. The diagram above shows how stage files refer to them.

For example, the entry file can define this convention for stage selection:

```text
<skill-name> : survey
    → Read references/survey.md
    → Read and use the skills specified by the stage
```

## Lessons and trade-offs

### Give new stages their own files

To add a stage, add its entry point to the entry layer and put its details in a stage file. This keeps detailed stage instructions out of the entry file. Maintainers can change and review the stage in its own file.

The total amount of instruction text may stay the same or increase. However, each file has a clearer responsibility. Maintainers can change the design stage without searching the full workflow for its rules.

### Reduce changes caused by skill updates

A stage file should state when to use TDD and which verification results to record. The TDD skill should contain the detailed test method.

The stage layer can require the agent to follow TDD and coding standards. It should not repeat their detailed rules.

If the stage file repeats TDD rules, maintainers must keep two copies consistent. Keeping these rules in the skill layer can reduce repeated updates and conflicting instructions.

### Replace skills within a stage

The stage layer defines the work to complete. The referenced skills provide the methods. This separation lets maintainers select skills that fit their needs without adding method details to the stage file.

For example, the implementation stage can refer to a different community TDD skill. Maintainers update the reference instead of copying the new test method into the stage instructions.

Maintainers can replace the skill without rewriting the stage steps, if the replacement meets the same stage requirements.

## Course connections

The [Lecture 7 notes](../lectures/07-agent-memory-architectures.md#skill-files-package-instructions-for-selective-loading) show a `SKILL.md` file that refers to more detailed instructions. In my design, the main file points to stage files. Each stage file then refers to the skills needed for that stage.

The [Lecture 6 notes](../lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75) describe loading skill details when needed, rather than including all instructions in the initial prompt. This file structure lets the agent read the selected stage and its required skills.

## Limits and open questions

This note focuses on file structure and maintenance responsibilities. Future comparisons could track how many files need changes after a skill update. They could also check whether agents read the required files and follow stage completion conditions. These results would help assess the practical benefits of the design.
