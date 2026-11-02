# An app's `claude --print` calls inherited my personal Claude Code configuration

**Contributor:** [@lu791019](https://github.com/lu791019)

**Source type:** Personal experience; experiment or comparison.

**Evidence basis:** The app's source and commit history (private repository), a transcript count on the development machine on 2026-10-17, and a frozen-prompt A/B run the same day whose summary is recorded in the project's handoff file. The A/B record itself (per-prompt figures and the acceptance checks) is a local file and is not reproduced here; the figures below are the summary the handoff file carries. Not independently verified.

**Course connections:** [Context engineering](../concepts/context-engineering.md); [Agent harness design](../concepts/agent-harness-design.md#what-the-harness-decides); [Prefill, decode, and the KV cache](../concepts/prefill-decode-and-kv-cache.md#why-it-matters-for-agents); [Lecture 2: Language model inference](../lectures/02-llms-for-builders.md#part-4-language-model-inference-slides-119-148); [A personal agent OS's memory](personal-agent-os-memory.md)

## Case and context

### The system

A web app I build and run generates text with a language model: it turns a user's spoken or typed notes into a short article and a few social-media variants, picks quotes, and translates transcripts. The model client chooses a provider at runtime: if an API key is configured (in the database or the environment), it calls the Anthropic API; if not, it runs the Claude Code CLI as a subprocess with `claude --print`. Production has an API key. Local development did not, so every generation in development went through the CLI.

### What I did not know

The CLI is the same program I use interactively, and it loads the same user-level configuration on every invocation: my `~/.claude/CLAUDE.md`, skills, plugins, hooks, MCP servers, and auto memory. None of that was written for the app. The app's prompts are self-contained; the user-level files are about how I want my own coding sessions to behave.

## Approach and evidence

### How it surfaced

I found it while recounting session transcripts for the [memory field note](personal-agent-os-memory.md#what-was-used-in-practice-per-project-handoff-files) (#68). That note had counted 83 transcripts in the app's project directory as development sessions in which nobody opened the handoff file. On 2026-10-17 I checked what those transcripts were: every one had no tool use and began with one of the app's generation prompts. They were the app's own `claude --print` calls, not conversations; the worktree directories held another 94. Each of those calls had loaded `~/.claude/CLAUDE.md`, which is why the file's text appeared in them.

### The change

The CLI has a `--safe-mode` flag that keeps the subscription login but skips the user-level configuration: CLAUDE.md, skills, plugins, hooks, MCP, and auto memory. The client now builds its CLI arguments in one function, which adds `--safe-mode` unless the environment variable `CLAUDE_CLI_SAFE_MODE` is set to `0`. Three unit tests cover the argument list: the default, the opt-out, and any other value of the variable (treated as on). The change shipped on 2026-10-17 as a single commit. Production was never affected, because it uses the API.

### What was measured

A frozen-prompt A/B on the same day, recorded in the project's handoff file:

| Measure | Result as recorded |
| --- | --- |
| Runs | 10 runs across the app's 4 prompt types, with and without `--safe-mode`, prompts frozen |
| Acceptance checks | All three of the app's checks passed in both arms (definitions not summarized here; see below) |
| Input tokens per call | About 74,000 fewer with `--safe-mode`, a reduction of 66% to 84% depending on the prompt type |
| Projected monthly input | About 20.8 million tokens, from the call frequency between 2026-10-08 and 2026-10-16 |

The per-prompt figures and the definitions of the three acceptance checks are in the local A/B record and are not reproduced here. Because the checks are not described, this note claims only that they passed, not that any particular property of the output, such as its structure or content quality, was preserved. An earlier estimate in my own task notes put the saving at 950,000 tokens; when I looked for its basis I could not find one, so the handoff file records it as unsourced and the figure is not used.

## Lessons and trade-offs

**The harness I did not choose was still a harness.** The app's author (me) decided what the prompts say. The CLI decided what else went into the context: about 74,000 tokens per call of configuration meant for a different purpose. Nothing in the app's code referenced those files, so reading the app did not reveal them. Only the transcripts did.

**The cost was invisible in the place I was looking.** The app's own logs record the prompt it sends, not the context the CLI assembles around it. The count that exposed the problem was a count of something else (handoff-file reads), and the extra tokens showed up as a side effect of getting a denominator wrong.

**A one-line fix, but a measured one.** Adding a flag is cheap. The A/B is there so that the saving is a number rather than a guess. The app's three acceptance checks passed in both arms; this note does not describe them, so it makes no broader claim about output quality. I kept the opt-out variable in case a future prompt turns out to depend on something the safe mode drops.

**The same path exists elsewhere.** My personal agent system also wraps `claude --print` in scripts. Those scripts were not changed or measured for this note.

## Course connections

[Context engineering](../concepts/context-engineering.md) asks what reaches the model and why. Here the answer had two authors: the app wrote the prompt, and the CLI added my personal configuration. Checking the assembled context, not the prompt the code sends, is what found the gap.

[Agent harness design](../concepts/agent-harness-design.md#what-the-harness-decides) lists what the harness decides, including what the model sees. In this case the CLI was acting as a harness that the app had not designed, and its defaults were set for interactive use.

[Prefill, decode, and the KV cache](../concepts/prefill-decode-and-kv-cache.md#why-it-matters-for-agents) explains why input length has a cost of its own. The 66% to 84% reduction is an input-side saving; nothing about the model's generation changed.

These are my readings; the course does not discuss the Claude Code CLI.

## Limits and open questions

The A/B is one day, 10 runs, one app, on the development machine, and its record is local; the table above reports the summary from the handoff file, not per-prompt data. The acceptance checks are the app's own and were not designed for this comparison. The monthly projection extrapolates from nine days of call frequency. I did not compare output quality beyond those three checks, and I did not measure latency.

- Do the scripts in my other system that call `claude --print` carry the same overhead, and does `--safe-mode` drop anything they rely on?
- What does an app need to log so that this kind of overhead is visible from the app's side, without reading CLI transcripts?
- When a tool meant for interactive use is called from a program, which of its defaults should the program have to opt into rather than out of?
