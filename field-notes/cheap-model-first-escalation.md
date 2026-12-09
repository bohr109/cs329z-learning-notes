# Cheap model first, stronger model when the check fails: choosing a receipt-translation design with paired real-API runs

**Contributor:** [@Francescatai](https://github.com/Francescatai)

**Source type:** Personal experience; experiment or comparison. A change to my own travel-expense app, built in one long coding-agent session with delegated sub-sessions.

**Evidence basis:** The ticket thread (a problem statement and three successive design proposals, the last two with measurements), the pull request description, and the session log of the work, 2026-11-08 to 2026-11-11. The numbers come from runs I made on matched inputs with a real API key on test receipts drawn from public sources and one synthetic receipt: 25 runs in a first comparison (5 receipts, 5 runs each) and 112 runs in a second, over 8 recognized-text inputs, each translated by both methods. Samples are small, as the limits section says. The receipt sources are public, but the specific test collection used here, the session log, and raw run outputs have not been published, so readers cannot reproduce these experiments from this note. Counts below come from the ticket, the pull request, or the session log, or were recomputed from the log; where they differ, the log value is used.

**Course connections:** [Composing workflow patterns](../concepts/workflow-composition-patterns.md); [Feedback-grounded revision](../concepts/feedback-grounded-revision.md); [Structured output and validation](../concepts/structured-output-and-validation.md); [Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md); [Durable execution and retries](../concepts/durable-execution-and-retries.md).

## Case and context

The app scans a photo of a receipt with a small vision model. It returns the amount, currency, and date, plus a line-by-line transcription of the receipt (`original_text`). When the user asks for a translation, the same call also returned a line-by-line translation into Traditional Chinese.

With translation on, 5 of 20 real photos ended with the output-token cap (4,096) reached. A long supermarket receipt needs about 2,500 to 3,500 tokens just to transcribe, and the translation doubled that. The whole scan then failed and the user lost the amount too. The same photo usually worked with translation off.

The ticket listed three candidate fixes: raise the cap, split recognition and translation into two calls, or retry without translation on failure. The question this note is about: **when a cheap model's output can be checked mechanically, which combination of splitting, retrying, and escalating to a stronger model is worth its cost, and how much testing does it take to decide?**

## Approach and evidence

### How the work was organized

I gave the session a role split: a large model plans and divides the ticket into small tasks, small-model sessions implement them, mid-size-model sessions run the quality gates, and the large model reviews the result. The log records 47 sub-sessions: 26 small-model, 8 mid-size, and 13 large-model (4 of them planning). Each hand-back was treated as a report to check, not as an instruction or as approval.

### The first design, and why it did not survive

My first design made two parallel calls: one for recognition and one that translated straight from the image. The ticket carried a sequence diagram and a table of expected outcomes for each success-or-failure combination. It was implemented and reviewed.

A review of that design listed risks: the translation call could not see the recognized text, so two independent transcriptions might differ by a line and fail the line-count check; the image tokens would be billed twice; and a translation call could keep running, and billing, after recognition had failed. Instead of arguing about the risks, I tested them with a real key.

### Experiments (receipts from public sources, a small model and a mid-size model)

First comparison. I ran 5 receipts, each once with the original design, twice in parallel, and twice in serial: 25 runs. The table covers the four long receipts (20 runs). The fifth, a short synthetic receipt, succeeded in all five of its runs under every design and is left out. Under the original design, three of the four long receipts reached the output cap; the fourth returned its amount but lost its translation.

| Design | Amount returned | Translation kept |
| --- | --- | --- |
| Original single call | 1 of 4 | 0 of 4 |
| Parallel, both from the image | 8 of 8 | 1 of 8 |
| Serial: recognize, then translate the recognized text only (no image) | 8 of 8 | 6 of 8 |

In the parallel and serial runs, the two day-first long receipts came back with the date flagged as unclear, so the table counts the amount only.

The parallel version fixed the amounts but kept almost no translations. My most likely explanation is that two separate transcriptions rarely had matching lines; I did not record the failure reason for each parallel translation, so this is an inference. Sending the recognized text to the translation call made the two share one source and sent the image only once.

I then asked whether there was a better way than retrying. The ticket's second proposal included one retry after a failed translation. In a separate experiment, I recognized the same four long receipts afresh and ran 40 small-model translation attempts. Of these, 27 passed and 13 failed; this is a different sample from the four-arm run below, whose plain small-model result is 26 of 40. To estimate recovery, I paired each failure with the next recorded attempt on that recognized text, wrapping from the last attempt to the first. The paired attempt passed in 7 of the 13 cases. This estimates what a retry might have recovered. The experiment cost about US$0.07.

The other proposal was to protect the numbers locally: replace each line's numbers and currency symbols with codes before translating, ask for a JSON array with one element per line, and restore the codes afterward. The aim was to remove the failure where the model writes a number twice. I tested four arms on the same recognized texts: the four long receipt images were each recognized twice in separate calls, producing 8 recognized-text inputs. Each input was translated 5 times per method by the small model and 2 times per method by the mid-size model. That is 112 runs (40 + 40 + 16 + 16). The whole experiment cost US$0.75:

| Translation method | Passed the check | Cost per translation |
| --- | ---: | ---: |
| Small model, plain text | 26 / 40 (65%) | about US$0.0015 |
| Small model, numbers protected locally | 30 / 40 (75%), 8 hit the 4,096 cap | about US$0.0019 |
| Mid-size model, plain text | 16 / 16 | about US$0.024 |
| Mid-size model, numbers protected locally | 14 / 16 | about US$0.0135 |

Protection did not clearly beat plain text: with the mid-size model it passed fewer runs (14 versus 16 of 16), and with the small model eight runs hit the output cap. It also added code and tests, so I dropped it. What I chose instead was an escalation: the small model translates; if it fails or the check rejects the result, and enough time remains, the mid-size model translates once. Recognition and translation share one total time budget. The table below is an offline replay built from the recorded durations of separate calls, not a run of the shipped workflow. The replay knows each fallback run's recorded duration, so it starts and charges a fallback only when that run fits the remaining budget. The shipped workflow decides whether to start a fallback before it knows how long it will take, and a fallback that times out can still incur cost, so its real cost can be higher than this table. The cost column is the mean translation cost per attempted scan, and its denominator includes scans where the small model failed:

| Total budget | Estimated pass rate | Estimated translation cost per attempted scan |
| --- | ---: | ---: |
| 30 s | 70% | US$0.0025 |
| 40 s | 92.5% | US$0.0077 |
| 45 s | 100% | US$0.0097 |

I chose a 45-second budget. Always using the mid-size model would cost about US$0.024 per translation, the mean of the 16 plain-text mid-size runs. Under this offline estimate, mean translation cost is about 40% of that reference cost (0.0097 divided by 0.024). This excludes recognition cost and is not a measured cost ratio for the shipped pipeline, whose fallback rule differs as explained below.

### How the budget estimates were computed

I built the table from the 40 plain-text small-model runs and the 16 plain-text mid-size runs, without running the whole pipeline end to end. Runs were grouped by receipt image and recognition-call index, so each group used exactly one of the eight recognized-text inputs and its own recognition duration. For each small-model run:

1. **Recognition time enters the budget.** Each recognized text carries the time its own recognition took. A first attempt counts as a success only if its translation passes the structural check and recognition plus translation finishes within the budget. All 40 attempts finished in at most 28.4 seconds, and 26 passed the check.
2. **A fallback run is chosen by attempt index, before filtering for failures.** Within each recognized-text group, the script kept the five small-model runs and two mid-size runs in their recorded order. For small-model attempt `i` (zero-based), it selected mid-size run `i % 2`: the selection sequence was `0, 1, 0, 1, 0`. A successful small-model attempt did not use its selected fallback. A failed attempt used that fallback only if recognition time plus the failed small-model time plus the selected mid-size run's own duration fit the budget; its success then depended on that mid-size result. All 16 mid-size runs passed. The selection did not depend on speed or result.
3. **Failures and the pass count.** 14 of the 40 small-model runs did not pass. Escalation fit the budget for 2 of them at 30 seconds, 11 at 40 seconds, and all 14 at 45 seconds, so the pass counts were 28, 37, and 40 of 40 (the 26 first-time passes plus the escalations that fit). The slowest escalation took 43.3 seconds in total.
4. **Cost includes failures.** The cost of a run is the small-model call (counted whether it passed or failed) plus the mid-size call when it was used. It covers translation only, not recognition. Costs were computed from the recorded input and output tokens with the per-token prices I set in my script, so the dollar values are only as good as those assumed prices. The 14 failures in this table were all check failures (line or figure mismatches), not timeouts, and the estimate does not model a fallback that starts and then times out.

Each mid-size run is assigned to two or three of the five small-model attempts before filtering, so a single mid-size run can serve more than one failure. Across the 14 failures, the selections used nine distinct recorded mid-size runs: six were selected once, one twice, and two three times (6×1 + 1×2 + 2×3 = 14); seven of the 16 were not selected by any failed attempt. These are reused observations, not 14 independent fallback measurements. A tighter budget further excludes selections whose total duration does not fit.

The estimate differs from the shipped rule in at least one respect: it allows escalation if the mid-size run's actual duration fits, while the shipped design starts the fallback whenever the remaining budget exceeds the first translation call's duration and gives it the smaller of the per-call timeout (30 s) and the remaining time. Real behavior can differ from the estimate.

### What the review and checks found

- **A promise in the design that one code path broke.** The design said a translation failure only drops the translation. A review found that unusual exceptions in the translation path would turn the whole request into a server error. This was fixed and tested with nine kinds of failure.
- **Evidence hygiene.** A background experiment I stopped early still sent a completion notification, and I did not use its numbers. For completed runs I read the log itself rather than trusting the exit code.

## Lessons and trade-offs

**A mechanical check gives the cheap-first design a structural rejection criterion.** The small model's result is accepted only if the line count, the digits on each line, and the currency symbols match the original text. The check can reject those mismatches and trigger escalation when enough time remains; call failures can also trigger escalation. A translation with incorrect meaning can still pass these checks. They do not establish translation quality.

**Measuring the choice was cheap.** The 112-run comparison cost US$0.75, and the 25-run comparison about US$0.06. Protecting numbers locally improved the small model's observed pass rate from 65% to 75%, but reduced the mid-size model's observed pass rate and added implementation complexity. In this small comparison, it did not show a clear overall advantage sufficient to justify that complexity. The parallel design retained fewer translations than the serial design on the tested long receipts. These runs informed my choice; they do not establish that one design is generally better.

**Escalation has a budget and a worst case.** Because recognition and translation share 45 seconds, escalation is skipped when too little time is left; a result is then returned without the translation. Escalating on a failed check also creates a cost risk: a user who controls the receipt image can, in principle, make the small model's output fail the check so that every scan escalates. I recorded the worst case as about US$0.045 per scan (recognition and the small-model translation, about US$0.005, plus one mid-size translation, about US$0.04). The rate limit is 20 scans per account per hour, so one account could cost about US$0.9 per hour. With 6 concurrency slots and at most 45 seconds per scan, the service can run about 480 scans per hour, or about US$22 per hour, which 24 accounts at the limit would be enough to saturate. I accepted it and noted that a monthly spend cap at the vendor console, a control outside the code, was still to be set.

**Trade-off.** A longer budget raised the estimated pass rate (70%, 92.5%, 100% at 30, 40, 45 seconds) and also the worst-case wait that the user sees. I raised the front-end wait limit to 60 seconds and changed the screen text accordingly.

## Course connections

[Composing workflow patterns](../concepts/workflow-composition-patterns.md) names an evaluator-optimizer pattern, where feedback drives another attempt, and says the loop needs a criterion and a stopping rule. Here the criterion is the structural check and the stopping rule is one escalation within a shared time budget. [Feedback-grounded revision](../concepts/feedback-grounded-revision.md) asks for a signal, a scope, and a stop condition before adding a revision loop; this case supplies all three in a small production example.

[Structured output and validation](../concepts/structured-output-and-validation.md) separates a shape check from a meaning check. The translation check is a shape check plus a numbers check, not a meaning check, and I claim no more for it than that. The [OCR-to-ERP note](ocr-to-erp-validation-gates.md) is a neighboring case: there a failed check decides whether to block, substitute, or log; here a failed check triggers a call to a stronger model.

[Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md) says a pass rate should be read with its uncertainty and its resource cost. The second and third tables report both pass rate and cost (per translation in the first, per attempted scan in the replay), and the limits below say how little data sits behind them. [Durable execution and retries](../concepts/durable-execution-and-retries.md) and Lecture 5's discussion of retries versus waits are related to the shared time budget: a retry that ignores the time left can turn a recoverable failure into a longer one.

These links are my interpretation, not claims made in the course.

## Limits and open questions

- The estimates rest on 4 long receipt images recognized twice each (8 recognized-text inputs), 40 plain small-model runs, and 16 plain mid-size runs. The 14 failed small-model attempts were paired by attempt index with nine distinct mid-size runs, some reused; neither the eight inputs nor the 14 fallback selections are independent receipt samples. The 100% figure at 45 seconds is an estimate built by pairing different calls, not a directly measured result for the full pipeline. Real-world pass rates may be lower.
- I did not test whether the difference of four successful runs between plain and protected small-model methods (26 versus 30 of 40, or 65% versus 75%: 10 percentage points) is larger than run-to-run variation.
- All experiments before the 30-run check used Traditional Chinese only; English and Japanese were measured only in that check (2 runs per cell).
- Only structure was checked. I did not measure whether the translations were good, only whether they passed the line, number, and symbol check.
- Later end-to-end runs of the reader, made before a later change that lets the model read day-first and other date formats instead of flagging them as unclear (30 runs: 5 receipts × 3 target languages × 2) kept every translation, and 6 of the 30 escalated; all 6 recovered. On long receipts (8 runs per target language), escalation happened 0 times into Traditional Chinese, 2 times into English, and 4 times into Japanese. Average cost was about US$0.0073 per run, with recognition included, averaged over short and long receipts and three languages, so it is not comparable with the translation-only estimates above. For long receipts alone it was about US$0.009. For long receipts translated into Traditional Chinese in that run, the small model passed the check on the first try in 8 of 8 runs, more than the 65% plain-text rate used in the estimate. The longest scan took 36.3 seconds. These runs called the reader directly.
- The worst-case cost depends on a single-process rate limit; with several server processes it would be higher. The vendor-side spend cap was still to be set when the pull request was written.
- Open: when the check rejects the small model's translation, how often is the problem the translation rather than the check being too strict (for example, a number written differently but correctly)?
- Open: would a first attempt by the mid-size model on long receipts only, chosen by receipt length, beat escalation after failure?
