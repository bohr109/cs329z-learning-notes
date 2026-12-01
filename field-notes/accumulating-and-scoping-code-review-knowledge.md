# Accumulating and scoping code review knowledge across repositories

**Contributor:** [@gotraveltoworld](https://github.com/gotraveltoworld)

**Source type:** Personal experience

**Evidence basis:** Direct observation since July 2026 operating an always-on PR review bot with thread-triggered rule capture and a local path-scoped code review skill across multiple repositories.

**Course connections:** [Lecture 15: Biases and validating judgment](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#part-4-biases-and-validating-judgment-pdf-pages-69-82); [Judge biases and validation](../concepts/judge-biases-and-validation.md); [Model-based judging](../concepts/model-based-judging.md); [Context engineering for agents](../concepts/context-engineering.md#the-idea); [Prompt injection and trust boundaries](../concepts/prompt-injection-and-trust-boundaries.md#track-authority-not-just-suspicious-wording)

## Case and context

Running LLM code review across multiple frontend and backend repositories exposes a gap between generic coding priors and what a specific codebase actually requires. A model judge reading only a diff often flags valid local idioms as defects while treating subtle local invariants as minor style notes.

We operate two complementary review workflows across repositories. An always-on PR review bot posts findings on incoming pull requests, and an on-demand local review skill runs against branches before or during review.

Both workflows ran into the same two problems. First, team rules discovered during live reviews disappeared unless someone manually edited a prompt file later. Second, a single shared review prompt did not transfer cleanly across repositories with different stacks, error-handling contracts, and style tolerances.

## Approach and evidence

### Capturing rules during live reviews with explicit intent

Rather than letting an agent scrape all review threads automatically, we require an explicit human trigger in the PR discussion. When a reviewer catches a recurring pattern or a bot mistake, they reply in that thread with a single-line command (`learn: <rule>`).

An automated rolling PR then writes the rule into a versioned per-repository learnings file on the protected branch, and subsequent reviews inject that file into the review prompt. Requiring an explicit command keeps noisy discussion out of the rule file, though we observed that ingestion syntax is fragile. Typing a close variant such as `learning:` instead of `learn:` caused the rule to be silently ignored until someone checked the target file on the protected branch.

Reading the learnings file from the protected branch rather than the reviewed PR's worktree also keeps the learnings file itself unchanged by the PR under review. That narrows tampering through diff edits to that file, though the full trust boundary still depends on who can post `learn:` commands, how rolling PRs are approved, and whether the bot reads other files from the worktree.

### Distilling and scoping context for cross-project accuracy

To align reviews with each repository's conventions, we distilled past human reviewer comments from each stack into modular guideline files. Instead of loading every rule on every diff, the local review runner inspects which directories changed and loads only the core standards plus the matching stack modules.

Each module includes both what to flag and why it matters in that codebase, alongside a dedicated common false-positives list. Examples from our repositories show why context explanations matter as much as the rule itself.

- **Context outside the diff.** The review model flagged route path casing on an authentication middleware as an access-control bug because the diff did not show that the downstream permission helper normalizes casing. After we documented that behavior in the rule list, we did not see that false positive recur in later spot-checked runs.
- **Generic priors overriding local conventions.** Generic priors flagged a team-standard translation helper alias, missing secondary locale files in a single-locale product, and a valid chained query syntax that happened to be rare in neighboring files.
- **Severity miscalibration.** The review model downgraded raw HTTP status responses in backend handlers to a minor suggestion, even though bypassing the project's explicit error classes prevents the global handler from separating client errors from internal 500 failures. Documenting that downstream consequence gave the reviewer and model explicit grounds to treat it as a required fix.

## Lessons and trade-offs

- **Require explicit human intent for live rule capture, but verify ingestion.** Thread-level commands keep capture friction low at review time without polluting the knowledge base with unvetted chat. Because a silent prefix typo drops the rule completely, reviewers still need a quick way to confirm the rule landed in the protected-branch file.
- **Explain the mechanism and its exceptions alongside the rule.** Telling a review judge what not to flag works better when the context also states the downstream invariant, the intended severity, and whether a rule applies only to lines touched in the current diff.
- **Scope guidelines by repository and changed path.** Loading stack-specific rules only when matching directories change keeps prompt size bounded rather than injecting every stack's rules into every review. The trade-off is maintenance overhead, because rules captured in the PR bot's per-repo learnings file and rules curated in local skill guidelines can drift apart when maintained separately.

## Course connections

[Lecture 15](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#autometrics-learn-an-evaluator-from-a-small-human-labeled-set) and [Judge biases and validation](../concepts/judge-biases-and-validation.md#learn-criteria-and-weights-from-human-feedback) examine how evaluators learn criteria from human feedback rather than relying on one generic rubric. Our `learn:` loop and distilled false-positive lists apply that idea incrementally in daily practice, while leaving the [validation gap](../concepts/judge-biases-and-validation.md#practical-extension-reserve-evidence-for-validation) open. Adding a rule targets the observed case, without a held-out benchmark to verify generalization or check whether new rules suppress true positives.

[Model-based judging](../concepts/model-based-judging.md#specify-the-judgment-before-choosing-a-model) notes that fluent rationales do not establish verdict correctness when a judge lacks the right rubric or state evidence. Supplying per-project downstream explanations turns vague priors into checkable project-specific criteria. Path-conditional loading in the local runner also mirrors the `Select` practice in [Context engineering for agents](../concepts/context-engineering.md#the-idea), though we have not run a controlled comparison against loading every rule at once.

Reading the learnings file only from the protected branch rather than the PR worktree aligns with [Prompt injection and trust boundaries](../concepts/prompt-injection-and-trust-boundaries.md#track-authority-not-just-suspicious-wording), keeping that rule file out of reach of edits in the diff under review. In contrast to [testing review rules with planted defects](code-review-rules-planted-defects.md), our workflow calibrates rules from live PRs rather than seeded bugs, and it shares the missing retirement step noted in [observation-to-rule promotion](observation-to-rule-promotion.md). These connections are my reading of how the course concepts apply to code review, not claims made by the lectures.

## Limits and open questions

- **No held-out validation.** Rules added from live reviews are checked by human spot-checks on later PRs rather than against a frozen labeled evaluation set. We do not have quantitative precision or recall measurements before and after adding rules.
- **Rule drift and bloat.** Over time, an append-only learnings file can accumulate stale or overlapping rules. How to periodically prune, merge, or retire rules without losing hard-won false-positive exceptions remains open.
- **Sync across review surfaces.** Keeping rules learned in the PR review bot aligned with the local on-demand review skill currently relies on manual backfill.
