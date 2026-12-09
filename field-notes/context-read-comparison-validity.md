# Is it cheaper to read everything at once? An invalid first comparison, then a noisy corrected one

**Contributor:** [@Francescatai](https://github.com/Francescatai)

**Source type:** Personal experience; experiment or comparison. The system studied is a private set of workflow skills for coding-agent CLIs, described here without names.

**Evidence basis:** Saved event logs and per-call token usage from my own runs on 2026-11-01 and 2026-11-03: one offline audit of two earlier runs (no new model calls), then live runs of a corrected design on a small bug-fix task and on a larger feature task, using two different agent CLIs and, for the second CLI, three model tiers from one vendor family. Every run that passed the protocol check was scored for task completion, quality checks, and independent acceptance. Only runs that passed everything enter the paired means in Step 3; failed and setup runs are not in those means, and their counts and costs are reported separately in Step 4. The samples are small (1 to 3 pairs per cell), costs are the tools' own reported figures, and the raw logs contain local paths and are not published. Data end on 2026-11-03: later supplementary runs in the same repository are not included here.

**Course connections:** [Context engineering](../concepts/context-engineering.md); [Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md); [Evaluating long-running agent tasks](../concepts/evaluating-long-running-agents.md); [Lecture 5: Evaluate the task you actually have](../lectures/05-frameworks-and-orchestration.md#evaluate-the-task-you-actually-have).

## Case and context

Before a coding agent starts editing, a workflow I maintain has it read four files (the workflow's instructions, two reference pages, and the source file to change) and then run three read-only status queries (directory listing, uncommitted changes, current revision). The agent made those reads in two model round trips: files first, then queries.

The idea I wanted to test was simple. The queries do not depend on the file contents, so all seven could go in **one** round trip. One fewer round trip should cost fewer tokens, because every request re-sends the conversation so far.

The first comparison was run on a boundary bug in a pricing function. Its "bundled" arm put the same four files (three workflow pages and the source file) into one command's output; the three status queries still came in a later round, so it was not yet the one-round design described in Steps 2 and 3. Step 1 explains why that comparison is invalid.

## Approach and evidence

### Step 1: the first comparison was invalid

I did not compare the totals first. I rebuilt each run from its saved event log: which shell commands ran, what the model was actually shown, and the usage reported per request.

| Observation | Split reads | Bundled reads |
| --- | ---: | ---: |
| Model requests | 7 | 8 |
| Tool calls | 13 | 13 |
| Input tokens (includes cached) | 201,334 | 280,825 |
| of which cached | 181,376 | 252,800 |
| Output tokens | 1,128 | 1,518 |
| Total (input + output) | 202,462 | 282,343 |
| Same file content printed again by a later command | 0 files | 2 files, 26,143 bytes |

Taken at face value, the bundled arm looks about 40% worse. The audit showed why the table cannot be read that way:

1. **The bundled arm's model-visible output was cut off.** Its tool output was truncated, and the agent later printed two of those files again. The arms were not the same condition: one saw complete input, the other did not. I recorded the comparison as invalid rather than as "bundling costs more."
2. **A repeated read is not automatically waste.** Because the first view was truncated, the repeat may have been a repair. The 26,143 bytes cannot be subtracted as a saving.
3. **Cached input is part of input.** The totals count input plus output once; cached tokens are not added again, and they are not free either.
4. **Not every repeated step was redundant.** Both arms ran the tests twice (fail, edit, pass) and checked repository status before and after the edit. Those serve different purposes and stay in both arms.

### Step 2: the corrected design

In the corrected design both arms receive the same complete content, and the only difference is one round versus two. Before a run counts, the scorer checks that the model-visible output was complete (not truncated), that the reads happened in the expected number of model responses, and that they finished before the first edit. A run that breaks the protocol, for example by running an undeclared command, is reported as failed with its cost recorded, and is not retried; no token cutoff stops a run early.

One setup mistake belongs in the record. My first smoke run on the second CLI used a flag that added an extra output tool; the harness rejected that tool as unknown, so the run failed even though the work was complete. That was my adapter's error, not a model failure. I fixed the adapter rather than loosening the harness, and recorded the failed run's cost (Step 4). After the fix I ran one more smoke run: a one-round run (242,052 tokens, 8 responses). It is a setup run, not a retry, and not one of the three valid pairs in Step 3.

### Step 3: results

Every table and mean in this step covers only valid comparable runs, meaning runs that passed every check. Failed and setup runs are excluded here and reported in Step 4.

**First CLI, one model, small task, one pair.** Two-round 235,216 tokens, one-round 232,433, a difference of 2,783 (about 1.2%). The cached token counts differed between the two (213,632 versus 199,296), but with only one valid pair in this data window I cannot estimate within-arm variation or attribute the total-token gap to the read grouping.

**Second CLI, mid-size model, small task, three pairs.**

| Pair | Two-round tokens | One-round tokens | Cost, two-round (USD) | Cost, one-round (USD) |
| --- | ---: | ---: | ---: | ---: |
| 1 | 218,836 | 191,915 | 0.146 | 0.146 |
| 2 | 219,252 | 191,439 | 0.146 | 0.145 |
| 3 | 188,829 | 191,763 | 0.144 | 0.145 |
| Mean | 208,972 | 191,706 | 0.145 | 0.145 |

On tokens the one-round variant used 8.3% fewer on average, but pair 3 went the other way. Across the three valid one-round runs the range was narrow (191.4k to 191.9k), while the two-round runs ranged from 188.8k to 219.3k. At three decimal places, both mean costs round to US$0.145. The tokens saved were mostly cheap cache reads.

**Second CLI, large-tier model, small task, two pairs.** Means 160,324 (two-round) and 147,420 (one-round), about 8% fewer, but in one pair the one-round run used 1,744 *more* tokens and in the other 27,551 fewer. Costs were within a few thousandths of a dollar.

**Second CLI, small-tier model, small task.** Token use varied widely even within one arm (two two-round runs differed by 261,545 tokens). One pair was complete: 573,533 versus 375,859 (34% fewer), but the other pair's one-round run broke the protocol by running an undeclared command and was recorded as failed, so there is only one comparable pair. That is not enough to say anything.

**Second CLI, mid-size model, larger task, three pairs.** The larger task spans eight modules and requires changes in four of them. Here the one-round variant used **more**: mean 237,103 versus 216,006 tokens (+9.8%) and 0.217 versus 0.207 USD (+5%). The three pairs disagreed in direction. Tokens ranged from about 192k to 263k within the two-round arm and from about 196k to 275k within the one-round arm. Total model responses ranged from 6 to 8 across these six valid runs, including the initial reads. This combination's own smoke run (9 responses) is excluded here. The saved traces associate much of the token variation with total response count; this small comparison does not isolate the contribution of the initial read grouping. The initial reads were mostly the three workflow pages (about 41 KB) with only about 5.5 KB of task code, so "larger task" did not much enlarge what was read first.

### Step 4: failed and setup runs in the corrected design

The means above leave out two failed runs and the setup runs. The four CLI jobs of the invalid first comparison (954,156 tokens in total) and the per-workspace protection probes are not in any total below.

- **Failed runs:** two. One was the adapter error described in Step 2, on the second CLI with the mid-size model (290,797 tokens; the work itself was complete). The other was the small-tier model's one-round run that broke the protocol (280,184 tokens, about US$0.013). There were no quality repairs in any run listed here.
- **Setup runs:** each model-and-task combination had at least one smoke run before its pairs (the mid-size model on the small task had two), and these are not in the paired means.
- **Totals by combination, including failed and setup runs:**

| Combination | CLI jobs | Total tokens | Total cost |
| --- | ---: | ---: | ---: |
| First CLI, one model, small task | 3 (1 smoke, 1 pair) | 702,857 | not available |
| Second CLI, mid-size model, small task | 8 (2 smoke, 3 pairs) | 1,734,883 | about US$1.25 (all 8 jobs) |
| Second CLI, large-tier model, small task | 5 | 778,535 | about US$1.42 |
| Second CLI, small-tier model, small task | 5 | 1,753,842 | about US$0.07 |
| Second CLI, mid-size model, larger task | 7 | 1,707,350 | about US$1.54 |

The second CLI's mid-size model on the small task used eight jobs: two smoke runs (one failed) and six valid runs forming three pairs. The approximately US$1.25 is the sum of all eight, including the failed adapter run:

| Runs covered | CLI jobs | Total tokens | Total cost (USD) |
| --- | ---: | ---: | ---: |
| Failed adapter smoke | 1 | 290,797 | 0.1968 |
| Successful second smoke | 1 | 242,052 | 0.1804 |
| Three valid pairs in Step 3 | 6 | 1,202,034 | 0.8724 |
| Total | 8 | 1,734,883 | 1.2496 |

Three small probes outside the CLI, each a few cents, are not in any total. These totals show what running the corrected-design study cost.

## Lessons and trade-offs

**Check what the model was shown before comparing what it spent.** A cost difference between two prompts means little if the arms differ in what reached the model. I require evidence from the model-visible side of each tool result (complete, not truncated) before a run counts, and I do not accept the agent saying it read a file as evidence.

**Compare the difference with the variation inside one arm.** Within-arm spread differed by combination, and each combination has at most three runs per arm. Large-tier model: the two two-round runs (both 6 responses) differed by 495 tokens; the two one-round runs (6 and 5 responses) differed by 29,790. Mid-size model, small task: the three two-round runs spanned about 30k tokens, and the three one-round runs spanned about 0.5k. A mean difference of a few percent therefore cannot be read without these per-combination spreads. Across the repeated comparisons, pair differences changed direction. The samples do not establish a general token saving or increase.

**Tokens are not cost.** For the mid-size model on the small task, the one-round arm used about 8% fewer tokens on average, mostly from cache reads. Mean reported cost rounded to US$0.145 in both arms.

**What the one-round design did reliably.** It removes one model round trip from the start. In the mid-size model's three valid small-task pairs, the one-round arm also had a narrower observed token range; that is a sample observation, not evidence that the design generally reduces variation. The design did not reliably reduce total tokens or cost. The rest of the task (implementation and debugging turns) dominated the totals. I would not present this method as a way to save tokens unless something also reduces the number of turns after the reads.

**Trade-off.** On the first CLI, the one-round design put all seven outputs into one tool result, and a larger result can run into a truncation limit, as the bundled command did in the first comparison. On the second CLI the one-round reads were parallel calls in one response, so each result stayed separate. After both batches have been read, the two arms hold the same complete results in their conversation history, so a larger first result does not by itself make every later request larger. Total usage then depends on the turns that follow and on caching. My saved traces show no later-request difference that I can attribute to the one-round grouping.

## Course connections

[Context engineering](../concepts/context-engineering.md) asks what belongs in the next model call. This case adds a measurement point: the *form* in which context arrives (one combined result versus several separate results) can change what the model sees and what it repeats, so a context change needs a check on the delivered content, not only on the request.

[Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md) says a score difference should be read with repeated-run variation and resource use. This note adds a small worked case: in the mid-size model's small-task study, the mean token difference between arms (about 8%) did not produce an observable dollar saving, and within-arm spread differed by combination (495 tokens between the large-tier two-round runs, about 30k across the mid-size two-round runs). The concept page's leaderboard example is about scores; here the measured quantity is spend.

[Evaluating long-running agent tasks](../concepts/evaluating-long-running-agents.md) says to count attempts rather than only outcomes. The same applies to comparisons between designs: report failed attempts and their cost alongside each arm, and report cases where the arms were not comparable instead of dropping them. Lecture 5's advice to evaluate the task you actually have extends to evaluating the comparison itself. The [CLI configuration note](cli-calls-inherit-user-config.md) is a different token case: there extra input came from an unseen configuration layer, here the arms differ in how a fixed input was delivered.

Two nearby pages are about different things. [Lecture 6's observation masking](../lectures/06-agent-design-patterns-and-scaffolds.md) shortens old tool results on purpose, to focus later prompts; the truncation here was accidental and in the *first* result, so it changed the evidence rather than saving space. [Prefill, decode, and the KV cache](../concepts/prefill-decode-and-kv-cache.md) explains why cached input is cheaper to compute but still counted, and the [verification-gates note](agent-pipeline-verification-gates.md) reports a spend breakdown for a pipeline, not a controlled comparison between two designs.

These links are my interpretation, not claims made in the course.

## Limits and open questions

- One task of each size (a small bug fix and a larger feature task), 1 to 3 pairs per cell, synthetic code, tools' own usage figures. Nothing here estimates a general effect, and in every second-CLI pair the two-round arm ran first.
- All second-CLI results came from one CLI and one vendor family. The first CLI's result is a single pair, and I had no traceable price for it, so it is reported in tokens only.
- I counted tokens as input (including cache creation and cache reads) plus output so that the two tools' figures line up. Streaming snapshots of output tokens disagreed with the final figure, so I cross-checked only the input side.
- I did not analyze elapsed time.
- The small-tier model issued an undeclared command in 1 of its 5 CLI jobs (one smoke run and four pair runs). The mid-size model also had a rejected smoke run because the adapter exposed an extra tool (Step 2). Only the small-tier failure was attributed to the model. That is too few runs to say the model is less compliant.
- Open: if the first result is large enough to be truncated, does the risk of truncation outweigh the saved round trip, or does what follows (later turns, caching) still decide the total?
- Open: would a task where the initial reads are the larger share of the work (many large files up front) show a consistent saving?
- Open: does anything that reduces the number of turns after the initial reads change the picture, since those turns dominated the totals here?
