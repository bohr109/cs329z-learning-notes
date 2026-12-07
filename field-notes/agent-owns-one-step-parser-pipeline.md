# The agent decides how, the code decides what happens next: a coding agent in a parser-maintenance pipeline

**Contributor:** [@ronchen0927](https://github.com/ronchen0927)

**Source type:** Personal experience as the main author of a production pipeline; an implementation study of its own history

**Evidence basis:** The pipeline's code, prompts, workflow files, pull requests, and issue tracker in a private company repository, read between March and December 2026; counts were taken on December 6, 2026. Company, repository, and site names are anonymized, and internal links are omitted, so readers cannot inspect the sources. The reasons why rejected agent pull requests were closed are the contributor's own judgment and were not re-checked one by one. The producer-timing change described below first created producers in CI on November 2 and again on November 13, 2026.

**Course connections:** [Lecture 6: Workflows versus agents](../lectures/06-agent-design-patterns-and-scaffolds.md#part-1-workflows-versus-agents-pdf-pages-1-12); [Lecture 5: Open-source agent harnesses](../lectures/05-frameworks-and-orchestration.md#part-4-open-source-agent-harnesses-pdf-pages-78-89); [Lecture 5: The harness can change the result](../lectures/05-frameworks-and-orchestration.md#the-harness-can-change-the-result); [Lecture 5: Make failures visible and recoverable](../lectures/05-frameworks-and-orchestration.md#make-failures-visible-and-recoverable); [Lecture 17: Wrong action](../lectures/17-safety-and-risks.md#wrong-action-helpful-intent-can-exceed-appropriate-authority); [Lecture 17: Wrong report](../lectures/17-safety-and-risks.md#wrong-report-completion-claims-need-evidence); [Lecture 1 companion: Workflow and agent examples](../lectures/01c-workflow-and-agent-examples.md); [Workflows versus agents](../concepts/workflows-vs-agents.md); [Agent harness design](../concepts/agent-harness-design.md); [Structured output and validation](../concepts/structured-output-and-validation.md)

## Case and context

The company turns articles into short videos. Customers choose news and magazine sites, or sections of them, and a downstream job (a "producer") collects new articles from each site on a schedule and sends them into video generation. For that to work, the system needs each article's clean body text and its images, without the author box, related links, or cookie banner around them. A generic extractor handles some sites, and the system falls back to a generic LLM extractor when a parser fails, but many sites need a small Python parser class of their own: it names the site's listing pages, picks article links, and marks where the article body starts and ends. That steady stream of small, similar coding tasks is what the automation below handles.

Parsers come in two kinds, and the difference matters below. An **article parser** reads a site's listing page, follows each article link, and extracts the article's body text and images. It serves the default video format, in which one article becomes one video. An **RSS parser** reads a site's RSS feed and returns each item's title, image, and link, but no body. It is the older kind, and it is still used for **collection videos**, which combine several items into one video and do not need the full text. Since October 2026, new parsers must be article parsers. When a site's best listing is a feed, the article parser uses the feed only as its list of links and still fetches each article page.

Two kinds of requests create work:

- **New parser.** Account managers, who are not engineers, open an issue with a site URL, the section they want, and sometimes example article URLs or screenshots. By December 6, 2026, there were 90 such requests from 11 accounts.
- **Fix parser.** A parser stops returning articles because the site changed or started blocking traffic. Of 83 fix issues, 70 were opened by a bot account, mostly through a daily health monitor.

Since March 2026, I built automation around this work: an issue triggers a coding agent, code checks its output, a pull request is opened for review, and later jobs handle release, production checks, producer creation, and monitoring. By December 6 the automation had opened 199 pull requests, of which 162 were merged and 37 closed. Only 8 came after October 31, and all 8 were merged.

Two layers need separate names. Following [Lecture 5](../lectures/05-frameworks-and-orchestration.md#part-4-open-source-agent-harnesses-pdf-pages-78-89), the **agent harness** is the software that runs the model's tool-use loop, such as Claude Code or Pi. The **surrounding pipeline** is what I built around it: the prompt, skill documents, validation script, workflows, and monitor.

The part written by a model changed three times:

| Period | How the parser was written |
| --- | --- |
| March to June 2026 | Python fetched the HTML and made four separate model calls: decide the parser type, pick an article URL, generate the parser, and check its selectors. Code decided the order. |
| June to October 2026 | One headless Claude Code run with read, write, edit, bash, and search tools, but no web-fetch tool. The agent fetched pages, wrote the parser, and ran the parser's own CLI to check its output. The orchestration script shrank from 728 to about 210 lines. |
| From October 28, 2026 | The same task and prompt, run by the [Pi coding agent](../lectures/06-agent-design-patterns-and-scaffolds.md#part-5-pi-case-study-pdf-pages-76-83) against a non-Anthropic model behind the company's model gateway. The change followed a company rule that services call models through that gateway. |

The design question this note follows is: **which decisions should the agent make, and which belong to code or to a person?** Over nine months, the agent gained more freedom *inside* the parser-writing step, while decisions *at its edges* moved out of the agent.

## Approach and evidence

I went through the commits and pull requests that changed the prompt, the orchestration script, the workflows, and the monitor. I kept the changes where a decision moved between the agent, code, and a person, and noted what each change was reacting to.

### Who decides each stage

| Stage | Who decides | How it is enforced |
| --- | --- | --- |
| Accepting the request | Person (account manager) | Issue template and a trigger label |
| Writing and self-checking the parser | Agent | Prompt, skill documents, a fixed tool list, and a required JSON metadata block at the end of the run |
| New parser or fix of an existing one | Code | Recomputed from the base branch; the agent's own report is ignored |
| Whether the file is acceptable | Code | Compile, package import, the class's `name` readable on the class, and a rule against new RSS parsers |
| Plugin registration and test fixtures | Code | Fixed workflow steps; fixtures are regenerated, and committed ones are restored if none are produced |
| Merging | Person | Pull request review |
| Release and production check | Code | Daily release, then a job that checks that the parser is live in production |
| Creating and enabling the producer | Code creates it; a person enables it | It is created only after the production check passes, and is disabled by default |
| Opening a fix request | Code | Two weeks of production signals, then checks described below |

### Decisions pulled back from the agent

Each of these started as something the agent decided and ended as a rule enforced somewhere else:

1. **New or fix.** The agent reported whether it had created a new parser, and the pull request title came from that report. The prompt defined "new" by whether the *file* existed, so adding a new parser class to an existing file was labeled a fix. The script now ignores the agent's answer and checks whether the *class* existed on the base branch.
2. **Static-IP proxy.** For sites that block crawlers, the skill document told the agent to switch on a static-IP proxy. That setting only works after a person asks the site to allowlist the IP, so the agent was making an infrastructure decision it could not complete. It now reports a blocker instead. The opposite problem appeared in November: an agent reported a site as blocked after the normal fetch failed, although fetching through a proxy provider's browser-rendering mode worked. The prompt now tells the agent to try that option before reporting a blocker. Here the step gained an option rather than losing one.
3. **Parser type.** RSS parsers cannot provide article bodies, so new parsers had to be article parsers. The prompt said so, but the pull request recorded that the prompt alone could not stop the agent from creating an RSS parser. The script now fails the run and opens no pull request.
4. **Which listing to use.** A parenthetical in a skill document, "or a feed is the best listing source", let the agent replace the "latest news" block the requester asked for with a site-wide feed of unrelated categories. The wording was tightened so the agent may use a feed only when the issue gives one, or when no HTML listing page yields article links. This one is still enforced only by the prompt.

The 37 closed agent pull requests point in the same direction, according to my own reading: in most of them I decided the usual repair pattern was not enough and that a person needed to choose how to fix the site.

### Changing the agent harness and model as an unplanned stress test

Moving from Claude Code to Pi with a different model kept the prompt and validation the same. Within three days, four failures showed up, and each was fixed outside the agent:

- **A literal reading of a rule.** The project instructions said every class attribute must have a type annotation. The new model annotated `name`, which the base class declares as a class variable. That turned it into an instance field, and the plugin scan crashed. The rule now follows how the base class declares each attribute, and the validator rejects a parser whose `name` cannot be read from the class.
- **A step the prompt skipped.** The prompt's validation steps went from "import the class" straight to "run the CLI", but a new parser must first be registered as a plugin. A skill document described that step. The new model followed the prompt and failed; I do not know whether the earlier agent read the skill document or the gap simply never mattered in its runs. The registration commands are now in the prompt.
- **Lost tool arguments.** Whenever the model issued several tool calls in one turn, every argument arrived as `{}`. Turns with one call worked. The pull request attributed this to how streamed arguments are matched up through the gateway, not to the model, and turned off parallel tool calls in the model configuration. A colleague who maintains the gateway later fixed the problem there; the pipeline still keeps parallel tool calls off.
- **A missing output check.** A new parser's `ending_criteria` pointed at a class that did not exist on the page. The article body ran into the author box, the footer, and the cookie banner. The prompt had checked that the listing returned links, but not where the body ended. It now asks the agent to open a generated fixture and confirm both the end of the body and that the images belong to the article.

That prompt fix did not hold, and the checks that replaced it came in three steps. On November 3, an agent pull request for a broken listing passed CI with zero new test cases: the workflow had restored the old fixtures, which still passed. The agent had said it could not confirm that test cases were generated, because the registration command's log pushed the parser CLI's output out of the last 50 KB that the tool keeps. Such pull requests are now opened as drafts. On November 11, another agent pull request had fixtures whose body was empty: the agent had put the body's own container in `ending_criteria`, which stops at the first match, and had also edited a shared base class and broken a sibling parser. The same truncation hid the CLI result. The prompt now runs the two commands separately, and a code check runs after fixtures are generated: it flags a fixture whose text is under 50 characters and re-runs the regression tests of every parser in the changed file. A day later, the parser CLI started to fail with a message when the listing returns no links, instead of printing nothing, and the check began to flag new parsers whose articles link to a second page that was never fetched. Unlike the checks above, these warnings do not fail the run: the pull request is opened as a draft with the reasons in its body.

The draft check then raised false alarms. The next three agent pull requests, opened between November 16 and November 30, were all drafts with the same warning: the sibling regression tests had failed with a `TypeError`. The parsers were fine. The agent workflow ran Python 3.11, where testing whether a string is in an enum class raises that error; CI and production run Python 3.13, where the same test returns a boolean. Each draft was marked ready by hand and merged, and on November 30 the test code was changed to behave the same on both versions. No agent pull request has run since, so the fix has not been confirmed on a real run.

The third failure was found only because of another change made the same week. The workflow now saves every agent event stream as a build artifact, with tokens redacted, even when the run fails. Two smaller details of the new agent harness also had to be handled in code: Pi exits with code 0 when the model call fails, so the script checks the final `stopReason`, and token usage has to be summed over every `message_end` event so retried calls are counted. One successful run under the new setup took 18 turns, about 67,000 input tokens, and about 2,200 output tokens.

### After merge: release, producer, and monitor

The steps after merge followed the same pattern.

**Producer timing.** Producers used to be created when the pull request merged. That was before the daily release that puts the parser in production. If an account manager enabled the producer early, its jobs failed against the production service. In the new version, the producer is created only after the production check confirms the parser is live. A single status field records progress and only moves forward, and each failure either turns the job red or leaves a comment on the issue. Two consequences come with it: producers can arrive up to a day later, and a name collision is treated as an error because producers cannot be looked up by name.

**Monitor.** The monitor flags parsers whose production signals look broken for two weeks, then re-runs each one from CI as an active check before filing a fix request. One parser had 140 failures, 140 fallbacks to a generic LLM extractor, and no successes in a week. Even so, the active check passed every day for eight days, because the CI runner's IP was not blocked and production's was. The check had been allowed to overrule a week of production data from an environment that never took production's network path. A parser with no production successes is now reported regardless of the active check. In November the monitor also kept filing fix requests for a parser whose producers had all been disabled: a parser that nobody runs looked like a broken one. It now skips parsers used only by disabled producers, and keeps checking when it cannot read the producers' state.

## Lessons and trade-offs

**Autonomy grew inside the step and shrank at its edges.** The agent version does more than the four-call version: it chooses what to fetch, how to probe the site, and when its own output looks right. Meanwhile, the inputs other systems depend on, such as the pull request type, the parser type, infrastructure settings, and when downstream jobs start, moved into code or to a person. The agent owns one step; the pipeline owns the edges.

**When a decision is moved, the rule has to move with it.** Changing the prompt was the first fix almost every time. It was not enough when the agent had a plausible reason to do otherwise (the RSS parser) or when a document left room for its own judgment (the parenthetical about feeds). A rule that matters downstream ended up as a code check that fails the run, not as prompt wording.

**Swapping the agent harness and model also tests the surrounding pipeline.** Most of the new failures came from places where the pipeline had relied on something unstated: a step that existed only in a skill document, or an annotation rule that worked only if read sensibly instead of literally. Those dependencies were invisible until the agent changed. Each fix made the requirement explicit in the prompt, validator, or configuration, and that also protects against the next swap.

**The executor's own success signal is not success.** The same mistake appeared in four places. The agent's self-reported action type was wrong. The agent harness exited with code 0 on a model failure. The CI-side parser check passed while production failed. Producers existed before the parser was live. In each case the fix was to take the decision from a source closer to the real outcome.

**A check is only as good as the environment it runs in.** Two checks disagreed with production for the same reason. The monitor's active check passed because the CI runner was not blocked, and the output check failed because the agent workflow ran an older Python. One hid a real failure; the other reported one that did not exist. Both ran somewhere other than where the parser runs.

**The same question, answered from the other side.** [Fixed workflow or model decision](fixed-workflow-or-model-decision.md#my-answer) records an agent product that moved steps from code to the model, because what a user means cannot be listed in advance. Here the agent took over one step, and the later moves went the other way, at the edges where other systems use its output. The two cases reach a similar rule from opposite directions: that note finds that a reminder from code does not move a decision, and here a prompt rule did not hold where it mattered downstream. In both, only a check that blocks the action, or a person, took the decision away from the model. Both also changed the model and the harness at once. There, checks sized for one model became the main place where work stopped; here, the pipeline's unstated dependencies surfaced as failures.

**Costs I accepted.** Every check that fails a run turns a weak parser into no pull request at all, and the requester waits for a person. The later output checks open a draft instead, which keeps the agent's work but relies on a reviewer reading the warning; when the first three warnings were all false alarms, that reliance was the weak point. Producers arrive later. Rules written for one model can be too strict for another. And because the workflow runs only the version on the main branch, several fixes could be confirmed only by merging and running them on a real issue.

## Course connections

[Lecture 6](../lectures/06-agent-design-patterns-and-scaffolds.md#part-1-workflows-versus-agents-pdf-pages-1-12) asks where control flow lives and places systems on a spectrum from code-orchestrated workflows to agents. This pipeline did not move along that spectrum as a whole. The parser-writing step moved toward the agent end; the stages around it stayed as a code-orchestrated workflow, and some decisions moved further toward code. The [Workflows versus agents](../concepts/workflows-vs-agents.md) page describes the same choice at the level of a whole system; this case suggests making it step by step. That is my reading of my system, not a claim from the lecture.

Lecture 5 asks the same question ([where does control flow live?](../lectures/05-frameworks-and-orchestration.md#where-does-control-flow-live)) and returns to it in its advice to [start with the simplest control flow that fits](../lectures/05-frameworks-and-orchestration.md#start-with-the-simplest-control-flow-that-fits): if code already knows the sequence, a workflow may be enough. The edges of this pipeline are that case; the order of review, release, production check, and producer creation never needed a model.

The [Lecture 1 companion on workflow and agent examples](../lectures/01c-workflow-and-agent-examples.md) contrasts Agentless, where code decides the steps, with SWE-agent, where the model does, on a task close to this one: turn an issue into a code change. The first two setups here follow the same split, the four-call version like Agentless and the Claude Code version like SWE-agent. Unlike the papers, I did not run both on the same set of issues, so this note cannot say which one produced better parsers.

[Lecture 5's harness comparison](../lectures/05-frameworks-and-orchestration.md#part-4-open-source-agent-harnesses-pdf-pages-78-89) describes Pi as having a small tool set and no built-in permission system, so access control comes from how it is launched. In this pipeline that came from the launch script: a fixed tool list without web fetch and a required metadata block. As far as I can tell, the bash tool still lets the agent fetch pages, so the tool list narrows what the agent can do but does not enforce a network boundary. [Agent harness design](../concepts/agent-harness-design.md) discusses what the harness owns around the model loop. In this case, the decisive parts were in the surrounding pipeline: the checks that run after the loop ends.

Lecture 5 also shows that [the harness can change the result](../lectures/05-frameworks-and-orchestration.md#the-harness-can-change-the-result): the same model scores differently on a benchmark inside different harnesses. The swap here changed the harness and the model at once, so it cannot separate their effects. What it did show is a different cost of a swap: the surrounding pipeline had depended on how the earlier setup happened to behave, and those dependencies appeared as failures rather than as a lower score. Its advice to [make failures visible and recoverable](../lectures/05-frameworks-and-orchestration.md#make-failures-visible-and-recoverable) matches the fixes: saving every event stream, checking the final `stopReason` instead of the exit code, and making each producer failure turn the job red or leave a comment.

[Structured output and validation](../concepts/structured-output-and-validation.md) separates checking a value's shape, its meaning, and whether the producer has the authority to set it. The metadata block passed shape checks from the beginning. The "new or fix" field failed on meaning, and the static-IP setting failed on authority: the agent could write the setting but could not obtain the allowlist it depended on. Both were fixed by taking the decision away from the agent, not by validating its answer more strictly.

Lecture 17's accident categories name two of the patterns above. Under [wrong action](../lectures/17-safety-and-risks.md#wrong-action-helpful-intent-can-exceed-appropriate-authority), a command that runs correctly can still exceed the authority the task carries. The static-IP setting is such a case, with one difference: a skill document told the agent to change it, so the fix was to remove that authority from the instructions, not to make the agent read the task more narrowly. Under [wrong report](../lectures/17-safety-and-risks.md#wrong-report-completion-claims-need-evidence), completion claims need evidence. The lecture's examples are agents' own reports; in this pipeline the same rule also applied to the agent harness's exit code and to a CI check, which is my extension, not the lecture's claim.

## Limits and open questions

- This is one pipeline maintained mostly by one person, read by that person. The repository is private, and readers cannot check the pull requests behind the claims above.
- The counts are point-in-time totals, not rates. I have not measured how often agent pull requests are merged without edits, under any of the three setups, so this note does not compare their quality.
- The reasons for closing agent pull requests come from my memory and judgment; I did not reclassify them one by one.
- The output check's 50-character threshold flags about 2% of existing fixtures, mostly parsers for image or video pages or for collection videos; whether it is the right cut-off has not been measured.
- The Python version fix for the output check (November 30) had not run on a real agent pull request by December 6.
- **Open questions:** Is there a way to find hidden dependencies on a particular model's habits before a swap, for example by running the same issues through two harness-and-model pairs and diffing the event streams? Which of the remaining prompt-only rules, such as the listing-section rule, can become a code check without rejecting legitimate parsers?
