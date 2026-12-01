# User and environment simulation

**Course source:** [Lecture 11: Simulated users and environments](../lectures/11-what-data-do-agents-need.md#part-7-simulated-users-and-environments-pdf-pages-52-57) | [PDF pages 53-57](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=53)

## The question

What changes when a model simulates the person versus the consequences of an agent's actions?

## Identify the simulated role

| Role | What the simulator supplies | What this alone does not establish |
| --- | --- | --- |
| **User** | Requests, answers to questions, preferences, and reactions. | Whether a tool executed or changed state correctly. |
| **Environment response** | Predicted next state or observation and reward after an action. | Whether those consequences would occur in the intended real system. |

These choices can be combined. A simulated customer can converse with an agent whose tool calls execute against a programmatic database. A different setup can use an LM to predict the database response. Calling both "simulation" should not obscure their different execution evidence.

## Three examples, different uses

**tau-bench** uses an LM customer, domain policies, and database API tools. Its benchmark checks the final database state against the goal ([PDF page 54](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=54)). A simulated user supports repeatable evaluation; it does not automatically make the resulting runs training data.

**APIGen-MT** first creates and checks task blueprints with reference actions and outputs. A simulated user then interacts with an agent and executable APIs to generate multi-turn traces, which are compared with the reference ([PDF pages 55-56](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=55)). Checking the blueprint and checking a particular run are separate steps.

**DreamGym** uses an experience model to predict textual state transitions and rewards for RL practice, reducing reliance on costly real-environment rollouts ([PDF page 57](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf#page=57)). The agent chooses actions; the experience model predicts consequences. Its diagram also includes stored experiences and curriculum-generated task variations.

## Safety testing can simulate consequences without executing them

**Further course source:** [Lecture 17: Emulate tool use](../lectures/17-safety-and-risks.md#discover-risks-before-deployment-emulate-tool-use) | [PDF pages 58-59](https://web.stanford.edu/class/cs329z/slides/lecture17.pdf#page=58).

**ToolEmu** uses an LM to emulate tool responses and environment state while an agent selects actions. An evaluator then inspects the resulting trajectory for risks. Simulated deletion or payment consequences expose candidate failures without establishing that real files were deleted or money moved.

The following privacy-search example combines configurations, simulated interactions, and an optimizer to explore attacks and candidate defenses. Here simulation supplies evaluation feedback for search, rather than automatically producing RL training data. Whether a discovered failure or defense transfers depends on how faithfully the emulator represents tool behavior and state; validate against the intended environment before treating the result as deployment evidence. See [adaptive attacks and safety evaluation](adaptive-attacks-and-safety-evaluation.md) for the limits of a result against the current attack candidates.

## Scalable practice can teach simulator errors

The lecture explicitly warns that agents can learn simulator mistakes. A predicted reward is part of the training setup, not independent proof of real-world success.

**Practical extension:** Test whether learned behavior transfers to the intended environment using independent evidence where feasible. For example, an overly cooperative user simulator may omit difficult clarifications, and an environment model may predict success for an unsupported operation. These are illustrative risks, not additional measured findings for the cited systems.

For related distinctions, see [data provenance](synthetic-demonstrations-and-data-provenance.md), [verifiable task construction](verifiable-tasks-and-environment-synthesis.md), and [reward hacking](reward-hacking-and-proxy-objectives.md).

## Connection to practice

One field note puts a model in this page's user role to test a coding-agent plugin and names the risk this page describes, that a simulated user may not behave like a real one. The [hooks-versus-skills field note](../field-notes/hooks-as-guardrails-skills-as-advice.md#evidence-boundary) ran an eleven-stage scenario in which a separate coding-agent session role-played a novice user of the plugin; no person took part, and the dialogs in which the plugin asks the user to confirm a dangerous command were never shown to anyone. The author cautions that an agent playing a novice "may phrase requests more clearly than a real novice", which would flatter the results on whether the plugin's skills loaded when they applied. This is contributor experience, not a course example.

## Check your understanding

A customer model agrees that a refund was completed, but the tool database is unchanged. Which role did the model simulate, and what evidence should determine whether the refund task succeeded?
