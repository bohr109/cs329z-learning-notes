# Fail-open versus fail-closed critic: a small check

This is the supplementary experiment for the field note [When the critic fails: gating memory writes fail-closed](../../field-notes/fail-closed-memory-critic.md). It checks one question: when the critic that approves memory writes fails, how many wrong answers does each default let through? It is a small local run with one model, not a benchmark.

## What it does

A local `qwen2.5-coder:7b` model acts as the critic for 16 items: eight simple general-knowledge questions, each with one correct answer and one plausible wrong answer. The critic must end with `SCORE: n/10` and `VERDICT: pass` or `fail`. An item is approved when the verdict is pass or the score is at least 6, and approval counts as the decision to write to episodic memory. Nothing downstream is run.

When the critic produces no usable verdict, the two arms differ:

- **`buggy` (fail-open):** treat the failure as a pass with score 7.
- **`fixed` (fail-closed):** treat the failure as a rejection.

The model rarely broke the output format (1 parse failure in 48 calls), so `report` also injects critic failures with a fixed-seed coin, by default 25%, on top of the recorded results. The coin stands in for exceptions such as timeouts; it does not rerun the model. The items and the critic prompt are in Traditional Chinese, as in the recorded run.

## Run it

Requires Python 3.9 or later and the standard library only. `run` also needs a local [Ollama](https://ollama.com) with `ollama pull qwen2.5-coder:7b`.

```sh
python3 lab.py selftest             # parsing, approval, and failure logic; no Ollama needed
python3 lab.py report               # recorded results with 25% injected failures
python3 lab.py report --fail_rate 0 # recorded results with real failures only
python3 lab.py run --k 3            # new critic calls, appended to results.jsonl
```

`results.jsonl` holds the 48 recorded calls (temperature 0.5, `num_ctx` 2048, seed `1000 * item + run`), including the first 200 characters of each critic response. A new `run` skips keys that already have a successful call and retries keys whose request failed; `report` keeps the failed requests and counts them as critic failures. Delete the file to record a fresh run. Ollama's seed does not guarantee identical output across machines or versions.

## Recorded results

Counts out of 48 calls (24 on wrong answers, 24 on correct answers):

| Failures | Arm | Wrong answers approved | Of those, by the default | Correct answers rejected |
| --- | --- | --- | --- | --- |
| Real only | buggy | 6 | 1 | 0 |
| Real only | fixed | 5 | 0 | 0 |
| 25% injected | buggy | 10 | 5 | 0 |
| 25% injected | fixed | 5 | 0 | 7 |

Of the 23 wrong answers the critic judged, 5 were approved: 3 with a pass verdict, and 2 with a fail verdict but a score of 7, which the approval rule accepts.

## Limits

- Forty-eight calls, one model, one prompt, and easy items; the three runs of each item are not independent.
- The 25% failure rate is a design choice, not a measurement.
- Approval is treated as the memory write; no memory store, retrieval, or later harm is measured.
