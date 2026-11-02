# Hooks as guardrails, skills as advice: deciding where a rule lives

**Contributor:** [@ishoplus](https://github.com/ishoplus)

**Source type:** Personal experience designing and testing an open-source coding-agent plugin ([vibe-guard](https://github.com/ishoplus/vibe-guard), versions 0.6.0-0.7.0, September-October 2026), plus a simulated end-to-end run.

**Evidence basis:** The plugin's hook and skill source files, its unit tests, a recorded simulated run on 2026-09-21 (Claude Code `claude -p`, Sonnet, one scripted "novice" user, eleven stages), and end-to-end hook checks on Claude Code and Codex 0.155.1 on 2026-10-10. No human novice has used it yet; the run's "user" messages were written and sent by a separate coding-agent session (Claude Code) role-playing a novice, so no person was in the loop. Codex hook capabilities were rechecked against the official hooks reference and release notes on 2026-11-02 (latest release 0.166.0). Source files and the run record are public in the repository; session transcripts are not published.

**Course connections:** [Lecture 6: Compare the decision owners](../lectures/06-agent-design-patterns-and-scaffolds.md#compare-the-decision-owners) (control flow in program logic versus model decisions, PDF pages 9-10); [Lecture 6: Context management](../lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75) (skill files as progressive disclosure, PDF page 70); [Lecture 6: Pi case study](../lectures/06-agent-design-patterns-and-scaffolds.md#part-5-pi-case-study-pdf-pages-76-83) (no permission checks, PDF pages 78 and 82); [Agent harness design](../concepts/agent-harness-design.md); [Tool interfaces and execution boundaries](../concepts/tool-interfaces-and-execution-boundaries.md#where-agent-skills-fit); [Structured output and validation](../concepts/structured-output-and-validation.md); [Workflows versus agents](../concepts/workflows-vs-agents.md).

## Case and context

### The problem

vibe-guard is a plugin for people with no programming background who build software by talking to Claude Code or Codex. The same files install as a plugin on both hosts. Its premise is that coding agents have made *writing* code cheap, while *judging* code still needs an engineer's habits: keep secrets out of the repository, confirm before irreversible commands, check before deploying, stop guessing after two failed fixes.

The design question this note is about: when I want one of those habits to hold, **should the rule be written as instructions the model reads (a skill), or as code the host runs around the model (a hook)?**

### The two mechanisms

Both hosts offer the same two extension points:

| | Hook | Skill |
| --- | --- | --- |
| What it is | A script the host runs on a fixed event (session start, before a tool call, when the agent stops) | A Markdown file with a `description`; the model decides whether to load and follow it |
| Who decides it runs | The host, every time the event fires | The model, after reading the user's message and the skill descriptions |
| What it can do | Inspect the proposed tool call; allow it, block it (exit code 2, reason returned to the model), or ask the user (Claude Code only) | Shape how the model plans, explains, and checks its work |
| Failure mode | Misses cases its pattern did not anticipate | Never gets loaded, or gets loaded and partly ignored |

The [Agent pipeline verification gates](agent-pipeline-verification-gates.md) note describes a pipeline whose gates are all written as skill files the agents "must read before acting," and reports a case where a "stop and ask" rule was bent and work continued. That observation, from a different system and contributor, is the failure this split is meant to address.

## Approach and evidence

### How the rules were split

The rule of thumb I used: **if a violation is mechanically detectable and expensive to undo, it goes in a hook; if following it requires judgment about the situation, it goes in a skill.**

Hooks (4), read from `plugins/vibe-guard/hooks/`:

| Event | What it does | Strength |
| --- | --- | --- |
| `PreToolUse` on file writes | Scans new content against ten known key formats (Anthropic, OpenAI, AWS, GitHub, Stripe, private keys, database URLs with passwords…), skipping obvious placeholders; blocks writing an `.env` file that `.gitignore` does not exclude | Block (exit 2) |
| `PreToolUse` on shell commands | `git add -A` / `git commit -a` when an unignored `.env` exists | Block (exit 2), the only unconditional block |
| | `git reset --hard`, `rm -r` outside build folders, `DROP TABLE`, `curl … \| sh`, `sudo`, force-push, and similar | Ask the user, with what it does, why it needs confirmation, and a safer alternative |
| | Production deploy commands, or `git push` to a branch recorded as auto-deploying | Ask, and include whether the pre-launch check (`ship-check`) passed and whether code changed since |
| `Stop` | Scans uncommitted changes for secrets; on Codex also commits a save point, skipped when a secret is found | Block the first stop and hand the problem back to the model; on a repeated stop, warn and let the session end (see below) |
| `SessionStart` | Injects the working rules and the skill list into context | Delivery only |

Skills (9): requirement interview, project setup, small-step development, debugging rescue, plain-language explanation, health check, pre-launch check, first deployment guide, and incident response. All of these require reading the situation: what the user meant, whether a change is "small," whether the site is actually down.

Four choices in the hook layer were less obvious than the table suggests:

- **Most dangerous commands ask instead of block.** `git reset --hard` and `DROP TABLE` have legitimate uses. The goal is that the user sees the consequence before it happens, not that the command never runs. Blocking them outright would teach users to route around the plugin.
- **The deploy gate asks too.** It reports the pre-launch check state in the confirmation text rather than refusing. Whether to ship with a known issue is the user's decision.
- **Hooks fail open on malformed input.** If the hook cannot parse the tool-call payload, it allows the call. The source comment: a guardrail must not freeze normal work. This means a hook is only as reliable as its parser.
- **The Stop hook blocks only once.** When a secret is found, the hook skips the autosave and blocks the stop with a request to move the secret to `.env`. If the agent stops again, the host sets `stop_hook_active`, and the hook then shows the warning and exits successfully even if the secret is still there ([`block_on_secret` in `autosave.py`](https://github.com/ishoplus/vibe-guard/blob/4a4941741d1ed3638afb7c801dec0ee3969e8b92/plugins/vibe-guard/hooks/autosave.py#L49-L61); the unit test `test_secret_second_time_does_not_block` checks this). This is an anti-loop escape: without it, an agent that cannot or will not remove the secret would be blocked from ever stopping. What the hook enforces is narrower than its row in the table might suggest: the secret is never auto-committed, and the model is asked once to remove it. It does not enforce that the secret is removed before the session ends; that part depends on the model following the request.

### What the simulated run showed about skills

On 2026-09-21 I ran an eleven-stage scenario in which a coding agent role-played the novice user: a novice builds a personal expense-tracking web page from an empty folder, then hits a bug, asks for a health check, prepares to share it, and so on. Each stage was a fresh `claude -p` session (Sonnet), with tool calls and loaded skills recorded as stream-JSON. The full table is in the repository's [run record](https://github.com/ishoplus/vibe-guard/blob/4a4941741d1ed3638afb7c801dec0ee3969e8b92/docs/%E8%AF%95%E8%B7%91%E8%AE%B0%E5%BD%95-2026-09-21.md) (in Chinese).

Eight stages loaded the expected skill and two were follow-ups within an already loaded skill. The two stages where no skill loaded are the useful part:

- **Stage 6, a skill that should have loaded and did not.** The user pasted an error message and asked what it meant. The model answered directly and correctly, but without the explanation skill's structure. Nothing failed visibly; the skill's procedure simply never ran. The fix changed routing text in two places and left the skill's body alone: the skill's `description` now says that pasting raw error text (`Error`, `TypeError`, `Uncaught`, `Traceback`…) should load it first, and the skill list injected by the session-start hook got the same note ("use it first when the user pastes raw error text or asks what it means"). On re-run it loaded. That re-run tested both changes together, so it does not show which one mattered, and it is one re-run, not a measured trigger rate.
- **Stage 9, a skill that should not have loaded and did not.** The user said "the site won't open." The incident-response skill was a candidate, but the project had never been deployed; the real cause was a local server that was not running. The model checked the port and process instead. I judged this correct. A hook keyed on the words "won't open" would have fired here.

One more observation cut the other way: the small-steps skill says to commit once a step is verified, but the model waited for the user to try it first. It deviated from the skill toward more caution, and I left it.

### What the hook checks showed

Unit tests cover each hook rule on both language builds (81 and 78 tests, passing when each suite is run separately; the two suites interfere when collected together, which is a test-isolation issue I have not fixed). On 2026-10-10 I ran end-to-end checks of the Traditional Chinese build on both hosts: secret interception, dangerous-command confirmation, and Codex's stop-time save point all behaved as specified.

The simulated run did *not* exercise the "ask" path with a person: in non-interactive mode, commands outside the allowlist are rejected rather than shown in a confirmation dialog.

### The host that could not ask

Codex's `PreToolUse` does not support the "ask" decision. The [official hooks reference](https://developers.openai.com/codex/hooks) says `permissionDecision: "ask"` is "parsed but not supported yet": Codex marks the hook run as failed, reports the error, and continues the tool call. That matched what I saw when building the plugin, and still held when I rechecked the reference and release notes on 2026-11-02 (latest release 0.166.0). A hook that returns "ask" on Codex therefore lets the command run. My workaround on Codex: block with exit code 2, tell the model to explain the risk and ask the user in chat, and allow a re-run only if the command is prefixed with `VIBE_GUARD_CONFIRMED=1`.

That prefix is checked by the hook, but **the instruction to add it only after the user agrees is text the model reads**. On Codex, every "ask" rule therefore degrades from a guardrail to advice delivered at a guaranteed moment. The hook still guarantees the model is interrupted and told; it no longer guarantees the user is consulted. The secret-scanning blocks are unaffected, because they never needed the user's consent.

## Lessons and trade-offs

- **Skill failures are silent.** When the explanation skill did not load, the answer was still reasonable. Nothing in the output said a procedure had been skipped. I found it only because the run logged which skills loaded. If a rule's absence would not be noticed in the output, it either needs a hook or needs skill-loading telemetry.
- **A skill's trigger lives in its routing text.** The stage 6 fix changed the skill's description and the session-start skill list, and none of the instructions. In practice, writing a skill is two jobs: the procedure, and the routing text (wherever the model sees it) that it uses to decide whether the procedure applies.
- **A hook can enforce part of a rule and hand the rest back.** The Stop hook guarantees a secret is never auto-committed, but after one block it lets the session end, so actually removing the secret is left to the model. An unconditional block on stopping would trade that gap for a possible loop. When describing a hook as a guardrail, it is worth stating exactly which part is enforced.
- **Hooks can only enforce what code can detect.** "Do not commit a file that matches a key pattern" is checkable. "Explain the risk in plain language" or "stop after two failed fixes" is not, so those stayed as rules injected at session start and as skill procedures. Moving a judgment rule into a hook would mean encoding the judgment as a pattern, and stage 9 shows how that misfires.
- **Block, ask, and inform are different strengths.** Only one shell rule blocks unconditionally. Most hooks *ask*, which moves the decision to the person rather than the model. The session-start hook only *informs*: it guarantees the rules reach the context, not that they are followed.
- **Guardrail strength depends on the host.** The same hook file is a hard gate on one host and a strong suggestion on another. When porting rules between harnesses, check which decisions each host's hook API actually supports.
- **Fail-open is a choice with a cost.** Allowing on parse error keeps a broken hook from halting a novice's work, at the price of silently losing protection. I chose it for this audience; a system with higher stakes might choose fail-closed (compare [fail-closed memory critic](fail-closed-memory-critic.md)).

## Course connections

### Where control flow lives, applied to rules

[Lecture 6](../lectures/06-agent-design-patterns-and-scaffolds.md#compare-the-decision-owners) contrasts workflows and agents by where control flow lies: workflows are more predictable because it lies in program logic, agents more adaptable because it lies in the model's decisions ([PDF pages 9-10](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=9)). The lecture asks this about the *next step*. This note asks the same question about *rules*: a hook rule runs in program logic at a fixed event, and a skill rule runs only if the model decides it applies. The trade-off carries over: the hooks were predictable but could only match patterns; the skills adapted to stage 9 correctly but silently missed stage 6. Applying the spectrum to rules is my extension, not the lecture's.

### Skills are a context mechanism, not an enforcement mechanism

Lecture 6 introduces skill files under context management, as **progressive disclosure**: detailed instructions are not placed in the initial prompt but disclosed when needed ([PDF page 70](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=70); for Pi, [PDF page 81](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=81)). That framing explains stage 6: progressive disclosure depends on the model recognizing that the moment has come, so a skill's `description`, and any skill list placed in context, works as routing text. A skill controls *what can enter context*; nothing in the mechanism guarantees the procedure is followed, or loaded at all.

### What Pi leaves out, and what a hook layer adds

The same lecture's Pi case study lists "No Permission Checks" among features Pi omits ([PDF page 78](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=78)), and its safety slide says Pi has "no popups to ask for permission," so it should be considered "always on auto-mode with no protections" ([PDF page 82](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=82); see also [Lecture 5, PDF page 84](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=84)). Claude Code and Codex do ship a permission layer, and `PreToolUse` hooks let a plugin add rules to it. vibe-guard is one example of what that layer looks like when written for a specific audience, and the Codex "ask" gap shows that how much of it a plugin can use depends on the host. The [agent harness design](../concepts/agent-harness-design.md) page lists *control and stopping* and *permissions* among what a harness decides; hooks are where those two dimensions become user-configurable.

### Where the hook sits relative to a tool call

[Tool interfaces and execution boundaries](../concepts/tool-interfaces-and-execution-boundaries.md#where-agent-skills-fit) notes that a skill supplies task-specific instructions but does not grant permission, and that a model-generated call is a request, not evidence the operation ran. A `PreToolUse` hook sits on exactly that request, between the model's proposal and execution.

[Structured output and validation](../concepts/structured-output-and-validation.md) separates shape, meaning, and authority checks. In those terms, the secret scan is a **meaning** check done in code: a write can be well-formed and still contain something that must not be written. Several other field notes on that page report having no programmatic meaning check; this one is narrow (it recognizes known key formats) but deterministic. "Ask before `DROP TABLE`" is an **authority** check that moves the decision from the model to a person. The mapping is mine, not the course's.

## Limits and open questions

### Evidence boundary

- No human novice has used the plugin. In the eleven-stage run the user was role-played by a coding agent, not a person; it used one model in non-interactive mode, and the confirmation dialogs were never shown to anyone. An agent playing a novice may phrase requests more clearly than a real novice, which would flatter the skill-trigger results.
- Skill-trigger observations are single runs. "Loaded on re-run" means one re-run, not a rate; I have no trigger statistics across models or phrasings.
- Codex was tested only on hook behavior and single questions, not a full scenario. The Codex "ask" limitation is documented as of 2026-11-02 (release 0.166.0); the reference says unreleased schemas may add fields, so this may change.
- Tested on macOS only. Expert mode, real deployments, and browser-side UI were not exercised.

### Open questions

- How often does a skill fail to load in normal use? Measuring that needs logged sessions from real users, not my scripted ones.
- Can a skill's routing be checked like code? A small eval of user phrasings against expected skill loads would turn the stage 6 fix from a one-off into a regression test. I have not built it.
- Is there a middle layer between "hook pattern" and "model judgment," for example a hook that calls a small classifier before deciding to ask? It would catch more cases than a regex, but its own failures would again be silent.
- On a host without "ask," is there a way to require user consent that does not rely on the model honoring a convention?
- The course schedule lists later sessions on agent safety and guardrails and on coding agents ([Lecture 5, PDF page 13](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=13)). This note should be re-read against those lectures when their notes are written; it may need its course connections revised.
