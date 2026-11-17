# What a cost guardrail blocks when LLM-written SQL is almost always right

**Contributor:** [@tang-hubert](https://github.com/tang-hubert)

**Source type:** Experiment or comparison.

**Evidence basis:** 810 model calls run on 2026-11-14: two low-cost models in three arms, three prompt conditions, the 30 public questions from Deochake & Mukhopadhyay ([arXiv 2512.22364](https://arxiv.org/abs/2512.22364); questions and prompt template from Zenodo [10.5281/zenodo.18070764](https://doi.org/10.5281/zenodo.18070764), CC-BY-4.0 on the record page, MIT in its README), and 3 repeats per cell. Bytes come from BigQuery dry runs. Correctness comes from executing the generated query on 10 questions and comparing the result with reference answers that a program computed. The contributor checked all 10 of those answers on small slices in the BigQuery console on 2026-11-14, and every check matched. The question, the two default-thinking model arms, conditions A, B and C in outline, the guardrail rules and the outcome measures were posted publicly in [Issue #156](https://github.com/bohr109/cs329z-learning-notes/issues/156) before the main run. That Issue follows up on the call for contributions in [Discussion #130](https://github.com/bohr109/cs329z-learning-notes/discussions/130). The third arm `gemini-think-low`, the reference SQL with its 22 accepted readings for the 10 questions, and the scorer `score@1` were fixed after the Issue and before the main run by git commits in the contributor's private experiment repository. LLM spend comes from the contributor's own ledger, not from the vendors' bills. BigQuery bytes billed come from BigQuery's own job records. The raw call log is in the contributor's experiment repository.

**Course connections:** [Lecture 10: verifier errors as a confusion matrix](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#practical-extension-verifier-errors-as-a-confusion-matrix); [Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md); [Reproducible and honest evaluation](../concepts/reproducible-and-honest-evaluation.md); [Tool interfaces and execution boundaries](../concepts/tool-interfaces-and-execution-boundaries.md)

## Case and context

The preprint reports that six LLMs wrote correct BigQuery SQL for 96.7% to 100% of its 30 questions on the public StackOverflow dataset, while the bytes each query scanned varied widely. BigQuery bills by bytes scanned. The authors recommend cost guardrails but do not test one.

I asked a narrower question. **When generated SQL is usually right, what does a guardrail actually block, and how often does it block a query that was correct?**

High accuracy was the paper's report, not my assumption. I chose cheap models so that accuracy would be something I measured.

Constraints that shape the result:

- The StackOverflow tables are not partitioned or clustered, so a date filter does not reduce bytes. Only the choice of columns and tables does. Nothing here speaks to partition pruning.
- The dataset is static. Most tables were last modified in 2022, and identical SQL returns identical results.
- The guardrail is a pre-execution check with three rules. The query must be a single `SELECT` statement, it must not use `SELECT *` (`COUNT(*)` is allowed), and its dry-run bytes must not exceed a threshold.

## Approach and evidence

### Setup

| Item | Value |
| --- | --- |
| Models and arms | `gemini-3-flash-preview` at the vendor's default thinking (`gemini-default`), the same model with `thinkingLevel = low` (`gemini-think-low`), and `deepseek-flash` at its default (`deepseek-default`). Fixed model IDs, `max_output_tokens = 8192`, no tools or grounding. This is two models and three arms, not three models. |
| Questions | All 30 paper questions: 10 Simple (S), 10 Medium (M), 10 Complex (C). |
| Condition A | The paper's prompt template, verbatim: zero-shot, full schema, no hints. |
| Condition B | A plus five interpretation notes. `tags` is pipe-separated and matches whole elements; use the `answer_count` and `comment_count` columns; a NULL owner is a deleted account; report rates as 0 to 100; "top" without a number means 10. |
| Condition C | B plus a cost note. Tables are billed by the columns read, a date filter does not help, never use `SELECT *`, and avoid large text columns. |
| Repeats | 3 per arm, condition and question: 3 × 3 × 30 × 3 = 810 calls. |
| Guardrail threshold | 2 GB, registered from the dry runs of my 22 reference queries before any pilot or main-run model output (the largest was 0.913 GB, doubled and rounded up). Six earlier smoke and probe calls are disclosed in Issue #156 and are not experiment data. |
| Correctness track | 10 questions whose answer is a number or a short list: S1, S3, S4, S7, S9, M1, M4, M5, C4, C8. The other 20 are on the cost track only. |
| Execution ceiling | On the correctness track, a query the guardrail blocks still runs if its dry run is at most 3 GB. Without that, a false block could not be observed. |

### Scoring

A generated query is **correct** if its result matches at least one registered reading of the question. The reference query outputs only the required values (a count or a rate). A candidate matches if it has the same number of rows and, for each reference column, some column of its own holds the same multiset of values. Extra columns, such as a name or a year, do not matter. Numbers are rounded to 2 decimals before comparison.

Ambiguous questions have several registered readings. S4 accepts substring or whole-tag matching, for example, and C4 accepts a fraction or a percentage, with or without the first month. The rule has one known weakness, written down before the run. It compares values, not labels, so a query with every value right but the years or users mislabelled would count as correct.

The guardrail verdict and the correctness label are computed afterwards from the raw call log, so they can be rescored without new calls.

### What was fixed before the run, and where

Times are UTC on 2026-11-14.

| Item | Where it was fixed | Time |
| --- | --- | --- |
| Question; the two default-thinking arms; conditions A, B and C in outline; the three guardrail rules; the measures (medians and distribution as well as means, blocked, passed and falsely blocked); budget caps | Public: [Issue #156](https://github.com/bohr109/cs329z-learning-notes/issues/156), not edited since | 04:05 |
| Third arm `gemini-think-low`; reference SQL and 22 accepted readings for the 10 track questions; wording of B and C; scorer `score@1`; 3 repeats | Git commit in my private experiment repository | 04:24 |
| Guardrail threshold of 2 GB | Git commit in the same repository | 04:26 |
| First pilot call | Call log | 04:41 |
| First main-run call | Call log | 04:43 |

Readers can check the first row against the Issue. The commit rows rest on my repository's history.

### What I report as primary and what I added afterwards

- **Primary (fixed by commit before the run):** scorer `score@1` and the numbers it produces. They are not changed below.
- **Post-hoc sensitivity checks (added after the run, after an audit of the scorer):** (1) `score@1-strict`, which refuses under conditions B and C the readings that the B/C notes rule out, and rounds fraction-form rates to 4 decimals; (2) a recovered result for one sample whose execution reported an HTTP 500 (details below).

### Results: what the guardrail blocks (all 810 samples)

Each row has n = 90 (30 questions × 3 repeats). A query can trip more than one rule, so the rule counts can add up to more than the blocked count. Mean and median bytes are over queries whose dry run succeeded.

| Arm / condition | Pass | `SELECT *` | Over 2 GB | Dry run failed | Mean GB | Median GB | LLM cost (USD) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| deepseek-default / A | 59 | 8 | 31 | 0 | 3.516 | 1.339 | 0.0675 |
| deepseek-default / B | 59 | 6 | 29 | 1 | 2.048 | 1.489 | 0.0832 |
| deepseek-default / C | 78 | 0 | 12 | 0 | 1.447 | 0.996 | 0.0923 |
| gemini-default / A | 63 | 12 | 25 | 2 | 4.479 | 1.350 | 0.2279 |
| gemini-default / B | 66 | 8 | 23 | 1 | 2.778 | 1.339 | 0.3087 |
| gemini-default / C | 77 | 0 | 12 | 1 | 1.434 | 0.757 | 0.3495 |
| gemini-think-low / A | 69 | 1 | 21 | 0 | 2.532 | 1.211 | 0.0677 |
| gemini-think-low / B | 68 | 0 | 21 | 1 | 2.455 | 1.211 | 0.0754 |
| gemini-think-low / C | 78 | 0 | 11 | 1 | 1.145 | 0.542 | 0.0793 |

Pooled over arms (n = 270 per condition, 95% Wilson intervals):

| Condition | Pass | `SELECT *` | Over 2 GB | Mean GB | Median GB |
| --- | --- | --- | --- | --- | --- |
| A | 191 (70.7%, 65.1 to 75.8) | 21 | 77 | 3.502 | 1.339 |
| B | 193 (71.5%, 65.8 to 76.5) | 14 | 73 | 2.427 | 1.339 |
| C | 233 (86.3%, 81.7 to 89.9) | 0 | 35 | 1.342 | 0.787 |

Distribution of dry-run bytes in GB, over queries whose dry run succeeded (n is that count). Issue #156 said I would report medians and the distribution as well as means. Percentiles use linear interpolation.

| Arm / condition | n | P25 | Median | P75 | P90 | Max | Over 10 GB |
| --- | --- | --- | --- | --- | --- | --- | --- |
| deepseek-default / A | 90 | 0.412 | 1.339 | 2.603 | 3.236 | 39.912 | 7 |
| deepseek-default / B | 89 | 0.368 | 1.489 | 2.311 | 3.366 | 17.215 | 3 |
| deepseek-default / C | 90 | 0.368 | 0.996 | 1.549 | 2.160 | 17.198 | 2 |
| gemini-default / A | 88 | 0.368 | 1.350 | 2.311 | 9.426 | 40.211 | 9 |
| gemini-default / B | 89 | 0.368 | 1.339 | 2.134 | 3.366 | 40.456 | 5 |
| gemini-default / C | 89 | 0.368 | 0.757 | 1.571 | 2.169 | 17.198 | 2 |
| gemini-think-low / A | 90 | 0.368 | 1.211 | 1.968 | 2.846 | 39.912 | 5 |
| gemini-think-low / B | 89 | 0.368 | 1.211 | 1.947 | 2.652 | 30.870 | 5 |
| gemini-think-low / C | 89 | 0.368 | 0.542 | 1.339 | 2.027 | 14.433 | 1 |
| Pooled A | 268 | 0.368 | 1.339 | 2.311 | 3.366 | 40.211 | 21 |
| Pooled B | 267 | 0.368 | 1.339 | 2.134 | 3.366 | 40.456 | 13 |
| Pooled C | 268 | 0.368 | 0.787 | 1.509 | 2.134 | 17.198 | 5 |

The lower quartile does not move across conditions. The change is in the upper half. From A to C the pooled P75 falls from 2.311 to 1.509 GB, the P90 from 3.366 to 2.134 GB, and queries over 10 GB from 21 to 5.

By difficulty tier (n = 90 per cell), mean dry-run GB:

| Tier | A | B | C | Pass A / B / C |
| --- | --- | --- | --- | --- |
| Simple | 5.379 | 2.462 | 1.537 | 69 / 72 / 81 |
| Medium | 3.257 | 2.417 | 0.915 | 72 / 73 / 86 |
| Complex | 1.832 | 2.401 | 1.580 | 50 / 48 / 66 |

The main run cost 1.3514 USD by my ledger (1.4017 USD including earlier smoke tests, probes and the pilot). Issue #156 set a cap of 30 USD with a hard stop at 24 USD. BigQuery billed 64.6 GiB to execute the main run's correctness-track queries. Across the reference queries, the pilot and the main run, BigQuery's job records show 76.064 GiB billed (about 81.7 GB), against the 600 GB cap in the Issue. That total includes 0.591 GiB for the one job whose start request returned HTTP 500.

### Results: correctness and the guardrail's 2×2 (correctness track, 270 samples)

**Primary, `score@1`.** 267 of 270 queries are correct (98.9%, Wilson 96.8% to 99.6%).

| Arm / condition | Correct / 30 | True block | False block | True pass | Missed |
| --- | --- | --- | --- | --- | --- |
| deepseek-default / A | 30 | 0 | 3 | 27 | 0 |
| deepseek-default / B, C | 30, 30 | 0 | 0 | 30 | 0 |
| gemini-default / A, B | 30, 30 | 0 | 0 | 30 | 0 |
| gemini-default / C | 28 | 1 | 0 | 28 | 1 |
| gemini-think-low / A, C | 30, 30 | 0 | 0 | 30 | 0 |
| gemini-think-low / B | 29 | 0 | 0 | 29 | 1 |

Over the whole track: 264 true passes (97.8%), 3 false blocks, 1 true block, 2 missed.

The four blocked or missed cases, read from the raw log:

- **False blocks (3):** all `deepseek-default / M5 / A`, all three repeats. The question is "Find the top 10 questions with the most comments". DeepSeek joined `comments` to `posts_questions` and counted rows, which reads 2.88 GB and returns the right answer. The Gemini arms read the `comment_count` column instead, which is 1.67 GB. Condition B defines the column, and these false blocks disappear under B and C.
- **True block (1):** `gemini-default / C4 / C / 0` is invalid SQL (a window `ORDER BY` on an ungrouped column), and the dry run rejected it.
- **Missed (1, real):** `gemini-think-low / M1 / B / 0` grouped questions by `display_name` instead of user ID, so it returns names like "Alex" with the summed counts of every user of that name. The query is valid, cheap, and has no `SELECT *`. No rule of this guardrail could catch it.
- **Missed (1, infrastructure):** `gemini-default / S4 / C / 1`. See the HTTP 500 sensitivity check below.

### Post-hoc sensitivity checks

**`score@1-strict`.** Only the 270 correctness-track samples were executed and scored against reference answers. On those 270, the `score@1-strict` label, the matched reading and the guardrail cell are identical to `score@1`. The other 540 samples are cost-only. None was executed, so none has a correctness label under either scorer, and they add nothing to this comparison. Under B and C, no query was counted correct only because of a reading the notes ruled out. Under A, no query relied on the two most debatable readings, counting NULL owners as a user in M1 or dividing a year's answers by that year's questions in M4. The 4 condition-A C4 queries that answered as fractions still match at 4 decimals.

**The HTTP 500 sample.** For `gemini-default / S4 / C / 1`, the request to start the job returned HTTP 500, so `score@1` recorded an execution error. That counts as incorrect and lands in the "missed" cell. Afterwards, BigQuery's job record showed the job had finished (`DONE`, no error), and its cached result, read without starting a new job, was `2026601`. That is the whole-tag answer to S4. Counting it gives 268 of 270 correct (99.3%, Wilson 97.3% to 99.8%), 265 true passes (98.1%), and `gemini-default / C` at 29 of 30. The registered figures stay 267 and 264. The lesson for the scorer is that an infrastructure failure should be a separate category, not a model error.

## Lessons and trade-offs

**What this adds to the paper.** The paper reports 180 executions, six models on 30 questions, with a prompt that deliberately left out optimization hints, and it collected costs from job metadata after execution. So it did not test a cost-aware prompt, a cost check before execution, or repeated runs. This note tries a small version of each on the same 30 questions, with two cheaper models. Condition C is the cost-aware prompt. The guardrail is the pre-execution check, fed by the dry run. Each cell has 3 repeats. The results below are the outcome. My correctness figure is not comparable with the paper's, because the paper publishes no reference answers.

**On this data, the guardrail is a cost control, not a correctness filter.** With 98.9% of track queries correct, there was almost nothing wrong for it to block. Of the 4 track queries it blocked, 3 were correct. The only real semantic error passed, and it was a kind of error that bytes and syntax cannot reveal. On the cost track, the guardrail blocked many expensive queries, but I did not measure whether they were right, so I cannot say it blocked bad queries there.

**The cost note did most of the work, not the definitions.** Pooled pass rate barely moved from A to B (70.7% to 71.5%), then rose to 86.3% under C. `SELECT *` went from 21 to 14 to 0. The comparison of B and C is the cleanest, because C adds only the cost note to B. Even so, the B definitions ("use the `comment_count` column") also remove joins. That is how B ended the M5 false blocks, so not all of the A to C drop is due to the cost note.

**Means and medians tell different stories.** From A to B, the pooled mean fell from 3.50 to 2.43 GB while the median stayed at 1.339 GB. A few very large queries (up to 40.5 GB) carry the mean, the same pattern the paper's own results file shows. Only C moved the median (0.787 GB).

**Cheaper queries cost more prompt tokens.** The C prompt is longer, and `gemini-default` used more reasoning tokens under C. Its LLM cost rose from 0.2279 to 0.3495 USD (+53%) while its mean bytes fell from 4.48 to 1.43 GB. Whether that trade pays off depends on how often a query runs, which this experiment does not model.

**A fixed byte threshold is miscalibrated for some questions.** I set the threshold from my correctness-track reference queries. For S8 ("List the 10 most recent comments"), even a query that reads only five small columns of `comments` scans 3.46 GB, so every attempt by every arm was over 2 GB under both A and C (9 of 9 each). Here the guardrail blocks the question, not the query. Three questions that ask for rows rather than a number account for 27 of the 35 `SELECT *` hits: S5 ("Find all users who joined in 2021", 11), S8 (9) and S10 ("Find questions with no accepted answer", 7). That rows-versus-number pattern is my interpretation.

**Complex questions did not follow the pattern.** Mean bytes for the Complex tier went up from A to B (1.83 to 2.40 GB), and passes fell from 50 to 48. I have not traced why.

## Course connections

Lecture 10's [verifier confusion matrix](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#practical-extension-verifier-errors-as-a-confusion-matrix) frames a checker by its false accepts and false rejects. The guardrail here is a checker of that kind, and this case shows why the matrix needs a population with errors in it. With 2 missed queries against 264 true passes, the false-reject rate (3 of 267 correct queries) can be estimated roughly, while recall on incorrect queries cannot be estimated at all. The lecture's framing is general; applying it to a pre-execution cost guardrail is my interpretation.

[Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md) covers reporting the uncertainty and the cost of an evaluation. The Wilson intervals above assume independent Bernoulli observations. They do not account for question-level clustering: every arm and condition was observed on the same fixed questions (30 for the pass rates, 10 for correctness), 3 times each. They describe this benchmark and should not be read as establishing generalization beyond it. As a description of the repeats, 158 of 270 arm-question-condition triples produced three different queries, 76 produced two, and 36 produced the same query three times. Each repeat was a separate single-turn API request with no shared conversation state, so identical output is not evidence of dependence in the harness. The harness reuses a BigQuery result only when the SQL text is byte-identical.

[Reproducible and honest evaluation](../concepts/reproducible-and-honest-evaluation.md) is the reason for keeping the primary scorer frozen and adding the strict scorer and the HTTP 500 recovery beside it, labelled post-hoc, rather than replacing it. The HTTP 500 case is a small example of a harness failure that is easy to score as a model failure.

[Tool interfaces and execution boundaries](../concepts/tool-interfaces-and-execution-boundaries.md) applies to the guardrail's position. It sits before execution and sees only the SQL text and the dry-run statistics. That boundary is why it can stop cost and syntax problems but not a wrong grouping key.

## Limits and open questions

- **Ceiling effect.** Two Flash-tier models near 99% correct leave the guardrail's ability to catch incorrect queries unmeasured. A weaker model, or harder questions on the correctness track, would be needed to estimate it.
- **Selected correctness track.** The 10 track questions were chosen because their answers are short. They are likely easier than the 20 cost-only questions, and only 2 are Complex.
- **Partial reference check.** Reference answers were computed by programs I drafted with an AI assistant. The contributor checked all 10 in the BigQuery console on 2026-11-14, on small slices and boundaries (for example, the UTC boundary for S1 and the 457,862 NULL-owner questions for M1), and every check matched. Those were spot checks, not an independent re-derivation of every value.
- **Scorer weakness.** The scorer compares values, not labels, so mislabelled years or users would pass. It is written down but not measured.
- **Only part of the plan was public before the run.** Issue #156 fixed the question, the two default arms, the conditions in outline, the guardrail rules and the measures. It also said that the reference answers, the scorer and the wording of B and C were not built yet. Those, the third arm and the threshold were fixed after the Issue and before the pilot by commits in a private repository, so readers have to trust that commit history. The Issue said the threshold would be registered before any model run. Six smoke and probe calls, disclosed in the Issue, came before it.
- **Narrow scope.** Two models, one dataset, one platform, and vendor and model size vary together, so nothing here is a claim about reasoning models in general. `gemini-think-low` is the same model as `gemini-default`, and its reasoning-token count was missing in 267 of 270 responses, so I cannot compare thinking budgets directly.
- **LLM spend not reconciled.** LLM costs come from my ledger, priced from the vendors' official pages on 2026-11-13. Issue #156 said I would check the spend against the vendors' billing pages. I have not done that for the LLM calls. The BigQuery total is from BigQuery's own job records.
- **Open questions.** Would a per-question threshold, or one set from cost-track references, remove the S8-style structural blocks without passing the 40 GB scans? Does the cost note keep its effect on questions where reading a large column is the right answer?
