# Bug-fixing agent: verifying each stage against external evidence

**Contributor:** [@garynlfd](https://github.com/garynlfd)

**Type:** Personal experience and planned improvements

**Course connections:** [Structured output and validation](../concepts/structured-output-and-validation.md); [Agent harness design](../concepts/agent-harness-design.md); [Workflows versus agents](../concepts/workflows-vs-agents.md); [Evaluating tool use](../concepts/evaluating-tool-use.md); [Lecture 1: The agent loop](../lectures/01-introduction-to-agentic-systems.md#the-agent-loop-and-its-components); [Lecture 5: Best practices](../lectures/05-frameworks-and-orchestration.md#part-6-best-practices-and-challenges-pdf-pages-123-132)

## The system

I built a bug-fixing agent that runs daily, checks an internal bug system for newly assigned bugs, and attempts to resolve them automatically. It covers four product areas: a backend server (Central), a frontend console (Console), API documentation, and an Android app (Terminal). The workflow has these stages:

1. **Classify.** Read the QA report's reproduction steps and bug tags to determine the product area and approach.
2. **Reproduce.** Follow QA's reproduction steps on a local development machine. For backend bugs, swap the `.war` file and call the corresponding API to check results. For frontend bugs, run `npm run dev` and operate the UI directly. For the Android app, install a new `.apk` on a physical device.
3. **Fix.** Modify the code within a 30-minute time limit to prevent excessive token consumption.
4. **Review.** A separate lightweight review agent checks the fix, up to two rounds. An earlier attempt with a thorough code-review skill consumed too much of the 30-minute budget, so I simplified the reviewer.
5. **Verify.** Back up only the changed files, deploy the fix to the running system, and check whether the bug is resolved. Restore the original files afterward.
6. **Report.** Fill root cause, solution, and other fields back into the bug system.

## Tiered confidence and handoff

Not every fix can be verified with the same certainty. I use three tiers to decide what happens next:

| Tier | Condition | Action |
| --- | --- | --- |
| **Tier 1** | Real-time deployment check passes — the deployed fix eliminates the bug. | Agent fills the bug system automatically. |
| **Tier 2** | Unit tests that failed before the fix now pass, but no real-time deployment confirmation. | Hand back to a person for review. |
| **Tier 3** | Neither real-time check nor unit-test evidence; only the code change logic looks reasonable. | Hand back to a person for review. |

Only Tier 1 results are submitted without human involvement. This is a practical application of the authority check in [Structured output and validation](../concepts/structured-output-and-validation.md): even when the fix looks correct (shape and meaning), the strength of evidence determines whether the agent may act autonomously or must defer to a person.

## Skill files as bounded instructions

The agent uses Markdown skill files that prescribe specific procedures — for example, setting up a camera, creating a database user, or provisioning accounts with different roles. The agent selects a skill when the bug's reproduction steps mention a prerequisite (e.g., "create a viewer-only account" triggers the account-creation skill).

Design principles:

- **The description line determines when the skill is triggered.** The agent matches skills by description, so it must state the triggering context, not just what the skill does.
- **Idempotent first step.** Every skill first checks whether the needed resource already exists. This prevents the agent from creating duplicates on repeated runs.
- **Cleanup step.** Resources created during reproduction use a naming convention (prefix + timestamp) for reliable cleanup afterward.

This connects to [Workflows versus agents](../concepts/workflows-vs-agents.md): repeatable procedures stay in deterministic skill files, while the agent interprets the QA report and proposes a code fix.

## What I learned

Each failure below was caught by an external check, not by improving the prompt.

**Misclassification.** The agent decided a bug was a backend issue based on the QA description, but checking the actual file diff revealed frontend files were modified (or should have been). Harness fix: verify the component by inspecting which files changed, not by trusting the agent's classification. This is a meaning-level failure in the [structured-output-and-validation](../concepts/structured-output-and-validation.md) framing — the agent's output had the right shape but the wrong content.

**False negative on reproduction.** The agent reported it could not reproduce the bug, claiming the environment was unsuitable, when the environment was actually normal. Harness fix: require the agent to provide evidence for its reproduction judgment (logs, API responses) so the harness or a person can verify the claim.

**Overconfident completion.** The agent reported the fix was complete, but real-time deployment showed the bug still appeared. Harness fix: deploy and test externally — the Tier 1/2/3 system described above.

The common lesson: when the agent's judgment disagrees with external evidence, trust the external evidence. File-diff checks correspond to trace-level evaluation and deployment checks correspond to outcome-level evaluation in [Evaluating tool use](../concepts/evaluating-tool-use.md). Both catch failures that a final-answer-only check would miss.

## Current limits

The agent currently handles bugs on the main development branch. Performance bugs, long-running tests, and benchmark-related issues are excluded — roughly 80% of frontend, backend, and API documentation bugs can be resolved automatically at Tier 1. For customized builds or older release branches, a person must select the correct branch manually.

## Open question

When the agent misjudges a reproduction attempt as failed, requiring it to provide evidence helps a person verify. Beyond requiring evidence, how could a harness automatically assess whether a reproduction result is trustworthy? What types of bugs are hardest to promote to Tier 1 — is it because the system lacks the ability to run real-time checks for those cases, or because the nature of the bug makes automated verification unreliable? The review agent was simplified to save time; how would you determine whether this tradeoff is worthwhile?
