# Cheap model first, stronger model when the check fails: choosing a receipt-translation design with paired real-API runs

**Contributor:** [@Francescatai](https://github.com/Francescatai)

**Source type:** Personal experience; experiment or comparison. A change to my own travel-expense app, built in one long coding-agent session with delegated sub-sessions.

**Evidence basis:** The ticket thread (a problem statement and three successive design proposals with measurements), the pull request description, and the session log of the work, 2026-11-08 to 2026-11-11. The numbers come from paired runs I made with a real API key on test receipts drawn from public sources: 25 runs in a first comparison (5 receipts, 5 runs each) and 112 runs in a second, which form 56 matched pairs (the same recognized text translated by two methods). Samples are small, as the limits section says. The receipt sources are public, but the specific test collection used here, the session log, and raw run outputs have not been published, so readers cannot reproduce these experiments from this note. Counts below are as recorded in the ticket and the pull request.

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

<a id="experiments-public-test-receipts-a-small-model-and-a-mid-size-model"></a>

### Experiments (receipts from public sources, a small model and a mid-size model)

First comparison. I ran 5 receipts, each once with the original design, twice in parallel, and twice in serial: 25 runs. The table covers the four long receipts (20 runs). The fifth, a short synthetic receipt, succeeded in all five of its runs under every design and is left out. Under the original design, three of the four long receipts reached the output cap; the fourth returned its amount but lost its translation.

| Design | Amount and date returned | Translation kept |
| --- | --- | --- |
| Original single call | 1 of 4 | 0 of 4 |
| Parallel, both from the image | 8 of 8 | 1 of 8 |
| Serial: recognize, then translate the recognized text only (no image) | 8 of 8 | 6 of 8 |

The parallel version fixed the amounts but kept almost no translations, because two separate transcriptions rarely had matching lines. Sending the recognized text to the translation call made the two share one source and sent the image only once.

I then asked whether there was a better way than retrying. The proposal was to protect the numbers locally: replace each line's numbers and currency symbols with codes before translating, ask for a JSON array with one element per line, and restore the codes afterward. That removes the failure where the model writes a number twice. I tested four arms on the same recognized texts: the four long receipt images were each recognized twice in separate calls, producing 8 recognized-text inputs. Each input was translated 5 times per method by the small model and 2 times per method by the mid-size model. That is 112 runs (40 + 40 + 16 + 16) forming 56 matched pairs: 40 pairs for the small model and 16 for the mid-size model, each pair being plain text versus protected numbers on the same recognized text. Total cost US$0.75:

| Translation method | Passed the check | Cost per translation |
| --- | ---: | ---: |
| Small model, plain text | 26 / 40 (65%) | about US$0.0015 |
| Small model, numbers protected locally | 30 / 40 (75%), 8 hit the 4,096 cap | about US$0.0019 |
| Mid-size model, plain text | 16 / 16 | about US$0.024 |
| Mid-size model, numbers protected locally | 14 / 16 | about US$0.0135 |

Protection did not clearly beat plain text: with the mid-size model it passed fewer runs (14 versus 16 of 16), and with the small model eight runs hit the output cap. It also added code and tests, so I dropped it. What I chose instead was an escalation: the small model translates; if it fails or the check rejects the result, and enough time remains, the mid-size model translates once. Recognition and translation share one total time budget. Estimated from the measured durations of different calls:

| Total budget | Estimated pass rate | Estimated cost per translation |
| --- | ---: | ---: |
| 30 s | 70% | US$0.0025 |
| 40 s | 92.5% | US$0.0077 |
| 45 s | 100% | US$0.0097 |

I chose a 45-second budget. Always using the mid-size model would cost about US$0.024 per translation, the mean of the 16 plain-text mid-size runs. Under this offline estimate, mean translation cost is about 40% of that reference cost (0.0097 divided by 0.024). This excludes recognition cost and is not a measured cost ratio for the shipped pipeline, whose fallback rule differs as explained below.

### How the budget estimates were computed

I built the table from the 40 plain-text small-model runs and the 16 plain-text mid-size runs, without running the whole pipeline end to end. Runs were grouped by receipt image and recognition-call index, so each group used exactly one of the eight recognized-text inputs and its own recognition duration. For each small-model run:

1. **Recognition time enters the budget.** Each recognized text carries the time its own recognition took. The small-model run passes within budget if recognition time plus its translation time is at most the budget. In this data that was always under 28.4 seconds.
2. **A fallback run is chosen by attempt index, before filtering for failures.** Within each recognized-text group, the script kept the five small-model runs and two mid-size runs in their recorded order. For small-model attempt `i` (zero-based), it selected mid-size run `i % 2`: the selection sequence was `0, 1, 0, 1, 0`. A successful small-model attempt did not use its selected fallback. A failed attempt used that fallback only if recognition time plus the failed small-model time plus the selected mid-size run's own duration fit the budget; its success then depended on that mid-size result. All 16 mid-size runs passed. The script did not select a fallback by its speed or result, and did not renumber only the failed attempts.
3. **Failures and the pass count.** 14 of the 40 small-model runs did not pass. Escalation fit the budget for 2 of them at 30 seconds, 11 at 40 seconds, and all 14 at 45 seconds, so the pass counts were 28, 37, and 40 of 40 (the 26 first-time passes plus the escalations that fit). The slowest escalation took 43.3 seconds in total.
4. **Cost includes failures.** The cost of a run is the small-model call (counted whether it passed or failed) plus the mid-size call when it was used. It covers translation only, not recognition. Costs were computed from the recorded input and output tokens with the per-token prices I set in my script, so the dollar values are only as good as those assumed prices. I did not record timeouts as a separate case in this table.

The earlier statement that each mid-size run was reused for two or three *failures* was incorrect: two or three describes the assignment across all five small-model attempts, before filtering. Across the 14 failures, the selections used nine distinct recorded mid-size runs: six were selected once, one twice, and two three times (6 + 2 + 6 = 14); seven of the 16 were not selected by any failed attempt. These are reused observations, not 14 independent fallback measurements. A tighter budget further excludes selections whose total duration does not fit.

The estimate differs from the shipped rule in one respect: it allows escalation if the mid-size run's actual duration fits, while the shipped design starts the fallback whenever the remaining budget exceeds the first translation call's duration and gives it the remaining time as its timeout. Real behavior can differ from the estimate.

### What the review and checks found

- **A promise in the design that one code path broke.** The design said a translation failure only drops the translation. A review found that unusual exceptions in the translation path would turn the whole request into a server error. This was fixed and tested with nine kinds of failure.
- **Evidence hygiene.** A background experiment I stopped early still sent a completion notification. I did not use any of its numbers and read the log file itself, since an exit code is not evidence of a valid run.

## Lessons and trade-offs

**A mechanical check gives the cheap-first design a structural rejection criterion.** The small model's result is accepted only if the line count, the digits on each line, and the currency symbols match the original text. The check can reject those mismatches and trigger escalation when enough time remains; call failures can also trigger escalation. A translation with incorrect meaning can still pass these checks. They do not establish translation quality.

**Spend a few dollars to choose between designs.** The whole comparison cost under US$1. Protecting numbers locally improved the small model's observed pass rate from 65% to 75%, but reduced the mid-size model's observed pass rate and added implementation complexity. In this small comparison, it did not show a clear overall advantage sufficient to justify that complexity. The parallel design retained fewer translations than the serial design on the tested long receipts. These runs informed my choice; they do not establish that one design is generally better.

**Escalation has a budget and a worst case.** Because recognition and translation share 45 seconds, escalation is skipped when too little time is left; a result is then returned without the translation. The same property creates a cost risk: a user who controls the receipt image can, in principle, make the small model's output fail the check so that every scan escalates. I recorded the worst case as about US$0.045 per scan, about US$0.9 per account per hour at the rate limit, and about US$22 per hour if every slot were saturated. I accepted it and noted that a monthly spend cap at the vendor console, a control outside the code, was still to be set.

**Trade-off.** A longer budget raised the estimated pass rate (70%, 92.5%, 100% at 30, 40, 45 seconds) and also the worst-case wait that the user sees. I raised the front-end wait limit to 60 seconds and changed the screen text accordingly.

## Course connections

[Composing workflow patterns](../concepts/workflow-composition-patterns.md) names an evaluator-optimizer pattern, where feedback drives another attempt, and says the loop needs a criterion and a stopping rule. Here the criterion is the structural check and the stopping rule is one escalation within a shared time budget. [Feedback-grounded revision](../concepts/feedback-grounded-revision.md) asks for a signal, a scope, and a stop condition before adding a revision loop; this case supplies all three in a small production example.

[Structured output and validation](../concepts/structured-output-and-validation.md) separates a shape check from a meaning check. The translation check is a shape check plus a numbers check, not a meaning check, and I claim no more for it than that. The [OCR-to-ERP note](ocr-to-erp-validation-gates.md) is a neighboring case: there a failed check decides whether to block, substitute, or log; here a failed check triggers a call to a stronger model.

[Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md) says a pass rate should be read with its uncertainty and its resource cost. The tables above report both pass rate and cost per translation, and the limits below say how little data sits behind them. [Durable execution and retries](../concepts/durable-execution-and-retries.md) and Lecture 5's discussion of retries versus waits are related to the shared time budget: a retry that ignores the time left can turn a recoverable failure into a longer one.

These links are my interpretation, not claims made in the course.

## Limits and open questions

- The estimates rest on 4 long receipt images recognized twice each (8 recognized-text inputs), 40 plain small-model runs, and 16 plain mid-size runs. The 14 failed small-model attempts were paired by attempt index with nine distinct mid-size runs, some reused; neither the eight inputs nor the 14 fallback selections are independent receipt samples. The 100% figure at 45 seconds is an estimate built by pairing different calls, not a directly measured result for the full pipeline. Real-world pass rates may be lower.
- I did not test whether the difference of four successful runs between plain and protected small-model methods (26 versus 30 of 40, or 65% versus 75%: 10 percentage points) is larger than run-to-run variation.
- The experiments measured translation into Traditional Chinese only. Other target languages and their prompts were not measured.
- Only structure was checked. I did not measure whether the translations were good, only whether they passed the line, number, and symbol check.
- Later end-to-end runs on Japanese receipts (30 runs) kept every translation, but in 4 of 8 long-receipt runs the small model needed escalation, so those scans cost more and took longer on average.
- The worst-case cost depends on a single-process rate limit; with several server processes it would be higher. The vendor-side spend cap was still to be set when the pull request was written.
- Open: when the check rejects the small model's translation, how often is the problem the translation rather than the check being too strict (for example, a number written differently but correctly)?
- Open: would a first attempt by the mid-size model on long receipts only, chosen by receipt length, beat escalation after failure?
