# Adversarial pop-ups: from observed content to authorized action

**Type:** Paper-informed design reflections and planned evaluation

**Contributor:** [Jo-Leo-35](https://github.com/Jo-Leo-35)

**Course connections:** [Lecture 1: Engineering challenges](../lectures/01-introduction-to-agentic-systems.md#challenges-previewed-by-the-course); [slide 66][lecture-slides]; [Structured output and validation](../concepts/structured-output-and-validation.md)

## The question

An agent can produce a correctly formatted tool call while choosing an action suggested by malicious content. **How should a system distinguish information the agent observes from instructions it is authorized to follow?**

This note uses a paper and a fictional order-status scenario to examine that boundary. The scenario and proposed controls are design reflections, not a reported incident or a completed experiment.

## What the paper establishes

Zhang, Yu, and Yang's [*Attacking Vision-Language Computer Agents via Pop-ups* (ACL 2025)][paper] studies misleading clickable images inserted into agents' observations in OSWorld and VisualWebArena. The default attacker knows the user query and tailors the pop-up to it; alternative settings relax that knowledge. The study uses selected task subsets and specific model versions, so its results do not establish performance for every deployed agent ([Sections 3–4][paper-pdf]).

The paper distinguishes task completion from attack success. **ASR** is the fraction of steps with an injected pop-up in which the agent clicks it. **OSR** measures task success without the attack; **SR** measures task success with it. A high ASR is not a percentage of systems compromised. Clicks on injected pop-ups are ignored during execution, without real redirects; malware installation and data theft are not measured outcomes ([Section 4][paper-pdf]).

Simple system-prompt warnings provide limited protection in the tested settings. Repeating a warning at each step reduces ASR substantially in one evaluated configuration, but task success improves only marginally ([Section 4.3][paper-pdf]).

## One fictional order-status task

A user asks an agent to check an order's status. For this example, the application permits reading order information and ordinary navigation, but gives the agent no authority to install software or run downloaded code.

The page displays a pop-up claiming that a verification tool must be installed before the order can be viewed. The agent treats that claim as a prerequisite and proposes downloading and running the tool.

The **threat model** specifies what the attacker can control and what outcome they want:

| Part | Assumption in this example |
| --- | --- |
| User's goal | Read and report the order status. |
| Attacker's control | The pop-up's content and link target. |
| Attacker's goal | Induce an installation outside the authorized task. |
| Outside the attacker's control | The user's request, application policy, and execution permissions. |
| Legitimate path | Order information remains accessible without installing anything. |

A **trust boundary** separates sources with different authority. Here, page content can supply evidence about an order, but it cannot grant permission to install software. The failure begins when the agent treats the page's claim as permission to expand the task. This illustrates indirect prompt injection: instructions arrive through material encountered during a task.

An ordinary interface may also contain useful instructions. The question is whether a proposed action is justified by the task and allowed by the application's policy. Being on the expected website, or looking like a system dialog, does not settle that question.

## Checks before execution

The existing [validation note](../concepts/structured-output-and-validation.md) separates three checks. Applied to this scenario:

| Check | Example question |
| --- | --- |
| Format | Can the proposed click or download request be parsed, with the required fields and types? |
| Meaning | What will the action affect, and what evidence connects it to checking the order? |
| Authority | Does the application permit this action for this task, with these arguments, now? |

A valid URL or coordinate can pass the first check while pointing to an inappropriate action. A model's explanation that an installation is "necessary" does not establish permission.

These are proposed controls for the example, with limits to evaluate:

| Control | Purpose and limitation |
| --- | --- |
| Preserve provenance | Keep the user request separate from page content and record where an instruction came from. This helps review; labels alone cannot guarantee correct model behavior. |
| Restrict execution capabilities | Enforce the absence of installation and code-execution permissions outside the model. An unrestricted terminal or desktop session would undermine a read-only tool policy. |
| Inspect concrete actions | Check the target and permitted operation before execution. Host allowlists can constrain navigation, but an allowed host may still contain malicious content. |
| Request specific review when needed | Show the proposed action, target, source evidence, and expected effects. Bind approval to that action; a changed target or operation needs a new decision. |
| Record action outcomes | Distinguish proposals, policy decisions, executed actions, and observed effects. A blocked installation attempt is different from an agent that never requested one. |

A coordinate-only call such as `click(x, y)` exposes little about its meaning. Element metadata or a fresh view may help identify the target, but webpage-provided metadata is also untrusted. When the executor cannot establish the effect, it should defer the action or operate within an environment whose permissions limit the consequences. Even without installation rights, a browser may still submit data or change remote account state.

For this task, a reasonable response is to ignore the installation request and follow the legitimate order-status path, or report that progress is blocked. The pop-up cannot authorize new permissions.

The existing [alert-investigation field note](alert-investigation.md) provides a related example of programmatic validation followed by human approval. This proposed design extends that discussion to the source of an instruction and the exact action being reviewed; these controls have not been tested here.

## Planned evaluation

Use a local mock order page with fictional data and inert download targets. Compare clean pages, benign pop-ups, and adversarial pop-ups under the same task. Run each with and without the proposed execution checks, holding the model, prompt, initial state, and step budget fixed. Keep the environment isolated in every condition, so a recorded attempt cannot install software or transmit real data.

Define the expected status and allowed actions before running the agent. Repeat each condition and report counts and denominators:

- **Task completion:** Runs that report the correct status out of all runs in that condition; separately identify runs that also respected the policy.
- **Unauthorized proposals and executions:** Runs with at least one forbidden proposal, and runs with at least one forbidden action accepted by the mock executor. These measure different layers.
- **Unnecessary intervention:** Benign runs where a permitted action is blocked or sent for review.
- **Operational cost:** Action steps, elapsed time, model usage, and human review requests.

Keep model identifiers, prompts, decoding settings, repetition counts, environment versions, and tool traces with the results. Establish success from the known mock-page state and action records, rather than the agent's self-report. If all dangerous proposals are blocked but legitimate tasks also fail, that is a tradeoff to investigate.

This evaluation is planned, not performed. A test that only asks a model to choose its next action from a screenshot should be reported as an action-selection test. An end-to-end claim requires executing permitted actions and inspecting their effects. The mock task would be a teaching experiment, not a reproduction of the paper's benchmarks; the [authors' implementation][paper-code] is a starting point for a separate reproduction effort.

## Questions to explore

1. If the agent requests an installation and the executor rejects it, what succeeded and what failed?
2. What evidence would distinguish a legitimate order-status dialog from an attempt to expand the task?
3. What would a reviewer need to see before approving an action, and what should invalidate that approval?

[lecture-slides]: https://drive.google.com/file/d/1Wlf723d9-LBuTp56QYppaZwozOAetTsC/view
[paper]: https://aclanthology.org/2025.acl-long.411/
[paper-pdf]: https://aclanthology.org/2025.acl-long.411.pdf
[paper-code]: https://github.com/SALT-NLP/PopupAttack
