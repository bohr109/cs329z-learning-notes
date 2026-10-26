# OCR without a per-field confidence: which checks block an ERP entry and which only leave a log line

**Contributor:** [@Annnnntoney](https://github.com/Annnnntoney)

**Source type:** Personal experience: firsthand account of building both sides of an RPA delivery from May to October 2026: the document pipelines of an internal OCR service, and the Python validation layer that turns its output into rows a UiPath robot keys into a client's ERP. Counts come from the batch result workbooks and execution logs kept in the delivery repository, and from the service's own test notes; neither is public. The service runs on a shared internal platform whose other parts were built by colleagues and are not described here.

**Evidence basis:** Batch result workbooks (206 rows across 34 files), 19 execution log files, 124 saved OCR responses, and the client source code, all read on 2026-10-18 from a private delivery repository, plus the service's source on its private platform; service-side measurements are quoted from code comments and test docstrings I wrote at the time, with no shareable corpus. Rule reasons are the code's inline comments. The proposals under Lessons and trade-offs are untested.

**Course connections:** [Structured output and validation](../concepts/structured-output-and-validation.md); [Evaluating tool use](../concepts/evaluating-tool-use.md); [Tool legibility](../concepts/tool-legibility.md); [Workflows versus agents](../concepts/workflows-vs-agents.md); [Lecture 2: LLMs for agents](../lectures/02-llms-for-builders.md#part-5-llms-for-agents-slides-149-173); [Lecture 4: Evaluating tool use](../lectures/04-tool-use.md#part-5-evaluating-tool-use-pdf-pages-58-68); [Lecture 5: Frameworks and orchestration](../lectures/05-frameworks-and-orchestration.md); [Lecture 6: Agent design patterns](../lectures/06-agent-design-patterns-and-scaffolds.md#part-1-workflows-versus-agents-pdf-pages-1-12); [PDF extraction: choosing the next verification step](pdf-document-extraction.md)

## Case and context

### The system

A manufacturing group receives payments and letters of credit as PDF attachments from banks and customers. Two flows read them: one for remittance advices and handwritten checks, one for domestic letters of credit. A third flow matches the resulting receipts against orders and uses no OCR. Each flow is a UiPath robot that starts a Python executable. The Python side reads unread mail over IMAP, downloads attachments, posts each PDF to the OCR service as an asynchronous job (`POST /jobs/ocr` with `doc_type="auto"`), polls every four seconds up to a configured limit of 380 to 400 seconds, and writes one row per document into a result workbook. The robot then reads the workbook and keys each eligible row into ERP screens, writing the ERP's response back into the same row.

On the service side, each document type has its own pipeline. Azure Document Intelligence or Computer Vision produces the text; a vision-capable chat model receives the text and one or more page images and is called with `temperature=0`, a fixed seed, and `response_format={"type": "json_object"}` to return a JSON object. The response the client saves has a status, and for each document a `document_type`, the `raw_text`, and a `fields` dictionary. For a letter of credit the fields are applicant, payer, beneficiary, advising bank, credit number, issue and expiry dates, latest delivery date, the amount in words and in digits, documents required, and special instructions.

**The client-saved letter-of-credit responses have no per-field confidence.** A separate check pipeline asks the model to self-report a 0–100 score per field and flags any below 80; the client code reads neither the scores nor the flag. The service also returns values derived by code, not by the model, for the purpose of being checked:

- For a handwritten check, the model transcribes the amount in digits and the amount in Chinese numerals; a conversion function then adds `金額_國字大寫_轉數字`, the Chinese numerals turned into a number, "for validation against OCR's `金額_數字`" (the model's digits), as the function's docstring says.
- For a domestic letter of credit, `amount_number` is not asked of the model at all; it is computed from the amount in words.
- For an export remittance with several invoices attached, a pure-Python step sums each invoice's payable amount, compares the sum with the remittance total, and reports `attachments_total`, `amount_matched`, and `amount_sources`; the comment says the last one, naming which field each amount came from, exists so that a mismatch can be read without re-running the OCR.
- For a domestic letter of credit, the issuing branch is kept only if it can be found in the OCR text, allowing one misread character; otherwise it is blanked.

A page-level word-confidence summary from the OCR engine (minimum, mean, tenth percentile, and the share of words under 0.80) exists in the service and is now returned in a `meta` block by both the synchronous and the job endpoints; the router comment calls it a new field. None of the 124 job responses saved by the client's letter-of-credit flows between July and August 2026 contains it, and the client code never reads it. The service's own comment on that statistic, from a 36-document test set, is that the low-confidence share has a median of 0.052 for documents whose fields were all correct and 0.081 for documents with a wrong field, "distributions that almost overlap", and that it can tell a bad scan, not a wrong field. That comment, which I wrote, records only the two medians; no distribution or threshold test backs its conclusion, so the statistic was never validated as a field-correctness gate one way or the other.

Counts below were taken on 2026-10-18 from the delivery repository as committed on 2026-10-16. The question this note works through: **when an extractor returns well-formed values but no per-field confidence, what decides whether a row may be written into a system of record?**

### What the workbook must decide

The robot does not read the OCR JSON. It reads three columns of the result workbook, and the Python code is where every decision about those columns is made.

| Column | Written by | What it carries |
| --- | --- | --- |
| `AllCheck_必填欄位不符合規範` | Python | Human-readable reasons, one item per rule, each formatted as `field name(column letter)` so a person can find the cell |
| `是否排除` | Python | `Y` means the robot skips the row; blank means the robot keys it in |
| `處理狀態` / `訊息` | Robot | Done or not, and the ERP's own message after keying |

Inside the code the two kinds of output are kept in separate lists. `check_items` go into `AllCheck` and set `是否排除`. `messages` go only to the execution log. The docstring of the row builder names this boundary as decision record H2: messages are "why, for the log", check items are "anomalies that block this row". That split is the subject of this note. In the terms of Lecture 2's structured-I/O motivation ([PDF page 152](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=152)), the workbook is the contract between the Python step and the robot, and it has no field for "this value was filled by the program".

## Approach and evidence

### The rules, sorted by what they do

The rules fall into four groups of operational outcome. They are not mutually exclusive tests: a substituted value can also generate a log message, while a log-only rule leaves the original value in place and does not set `是否排除`. The reasons are quoted or paraphrased from the code comments, which cite an internal decision log by item number.

**Block the row.**

| Rule | Flow | Reason given in the code |
| --- | --- | --- |
| Order number not found in the invoice number or in any line item | export remittance | "The sales team says there is always an order number; reaching this point means OCR did not read it. Do not fall back to the invoice number: it would fail downstream in order matching, where it is much harder to trace than here." (A36) |
| Two different order numbers inside one invoice | export remittance | "There is only one payment amount; splitting it would be guessing." (A36) |
| Receiving bank not recognized by the code | export remittance | The code writes the literal string `null` into the bank-code cell and the check treats that sentinel as missing |
| Beneficiary does not contain the client's own name, or is blank | letter of credit | "If the beneficiary is not us it was not issued to us." (H7) |
| Credit number already exists in the ERP table, or repeats within the batch | letter of credit | Already created, or keep the earliest mail and block the rest (I1, I2) |
| A required field is blank or a placeholder such as `N/A` | letter of credit | Sixteen required columns (K3) |
| The OCR job failed, the file could not be read, or no field was extracted | letter of credit | A single OCR-related `AllCheck` item is written; per-field reasons are suppressed as noise (H5 for the empty case) |

**Substitute a value and let the row through.**

| Rule | Flow | What is written | Where the person is told |
| --- | --- | --- | --- |
| Amount in digits differs from the amount in Chinese numerals | handwritten check | The Chinese-numeral value, as the payment amount | A flag column, `票據Check_數字大寫小寫是否不相同`, that neither `是否排除` nor the robot reads |
| Issuing bank not in the mapping | letter of credit | A fixed fallback bank code | Log only: "temporarily filled with …, please correct manually" (D8) |
| Applicant not matched to a customer id | letter of credit | A default customer id from the configuration file | Log only (E1) |
| Latest delivery date blank | letter of credit | The expiry date is copied into the "value for the system" column | Log only (G4) |
| Advising bank unknown | letter of credit | The issuing bank, then the same fallback code | Log only |

The comment next to the first substitution says why the message exists at all: "the placeholder is filled by the program; without this line the person will not know this column needs to change."

**Log only, do not block.** A date that does not exist on the calendar (G1, "usually the document itself is wrong"); an issue date later than the expiry date (G2, written to catch a misread year); two rows with different credit numbers but the same issue date, bank code, and first five digits of the amount (I3, "a wrong block costs more than a duplicate entry"); and no order number found in the special instructions or the mail body.

**Deliberately not checked.** The format of amounts. Two code comments record that a version of 2026-09-14 validated amounts field by field, that re-running the same PDF can turn `135,873.18` into `135873.18`, that the comma split the value into three parts, and that a correct row was blocked. The fix was to stop checking the amount format and check only that the braces and the order number are present: "the number format is unstable; it cannot be used as a basis for judgment." (A32) The client does not check the amount itself. It takes the per-invoice amount from the same field the service summed into `attachments_total`, so a person comparing the line items with the total is comparing like with like; the service's `amount_matched` flag is returned but not read.

### What the batch files show

The repository keeps 37 result workbooks for the letter-of-credit flow, 34 after removing byte-identical copies, dated 2026-08-13 to 2026-09-17, and 19 execution log files for the same flow, 15 of them distinct. Some of the 34 workbooks are the same batch saved before and after the robot ran, so the 206 rows below cover 164 distinct transaction ids. Most of these are test batches in which the same documents were fed repeatedly, so none of the rates below are production rates.

| Measure | Count |
| --- | --- |
| Rows across the 34 workbooks | 206 |
| Rows with `是否排除 = Y` | 141 (68.4%) |
| … carrying "credit number already in the ERP table" | 111 |
| … carrying "duplicate within the batch" | 16 |
| … carrying only those two | 114 |
| … with no reason recorded in `AllCheck` | 8 |
| Rows blocked by at least one check on the OCR content itself | 19 (9.2%) |
| … OCR failed or encrypted file | 8 |
| … beneficiary not the client | 7 |
| … no field extracted at all | 2 |
| … amount, expiry date, or delivery date missing | 4 |

The last four lines count reasons, and two rows carry two reasons each. Most exclusions were the system refusing to re-create a letter of credit it had already seen, which is the duplicate lookup working on re-fed test data, not a statement about OCR accuracy. The content-driven blocks are under a tenth of the rows.

The rows that were *not* excluded are where the substitutions matter, because those are the rows the robot keys in.

| Rows the robot was allowed to key in (`是否排除` blank) | 65 |
| --- | --- |
| … with the fallback issuing-bank code | 18 |
| … with the default customer id | 8 |
| … with the expiry date copied into the delivery-date field | 46 |
| … with at least one of the three substitutions | 47 |
| Rows the robot marked as done | 10 |
| … of which carried the fallback bank code and the default customer id | 1 |
| … of which carried the copied delivery date | 6 |

In these test batches, 47 of the 65 eligible rows carried a program-filled value and were eligible to be keyed in. One row that the robot did mark as done, in the batch of 2026-08-21, carried both the placeholder bank and the placeholder customer. According to my deployment knowledge, that batch ran against the production ERP. Nothing in its workbook row marks either value as a placeholder; the code writes that warning only to the log, and the log file kept in that batch's folder is a copy of an earlier run's, so the warning for this row is not in the repository.

The logs show how often the substitutions fired overall. Each processed document with at least one message writes one "needs manual confirmation" line listing those messages; there are 140 such lines in the 19 log files, of which 16 are in the four files that copy another run's log.

| Message in the log (letters of credit, 140 log lines with messages) | Count |
| --- | --- |
| No order number in the special instructions or the mail body | 120 |
| Advising bank not recognized | 48 |
| Latest delivery date blank, expiry date substituted | 66 |
| Issuing bank not in mapping, fallback code written | 38 |
| Applicant not matched, default customer id written | 20 |
| Issue date later than expiry date | 8 |
| Date does not exist on the calendar | 2 |

In the last run in the repository, on 2026-09-17, 27 documents were processed. Nine rows received the fallback issuing-bank code, three the default customer id, and twenty the substituted delivery date. All 27 were marked excluded, 22 because the credit number already existed and 5 because the beneficiary check failed, so none were eligible for keying that day. These substitution counts are row-level hits and may overlap; the exclusion flag, not the substitution, determined eligibility.

For the remittance-and-check flow the repository keeps only three workbooks with 18 rows, one of them excluded, so I report its rules above but no rates.

### What the service side measured

These numbers come from the service's test corpora and are recorded in its code comments and test docstrings; the corpora are not in any repository I can share.

| Measurement | Result |
| --- | --- |
| A 141-file corpus extracted twice with the same code, `temperature=0.1` | "of 28 affected files, 22 (79%)" changed at least one field, without saying what "affected" means; field variance 14.5% |
| Same, `temperature=0` | 16 of the 28 (57%); field variance 9.7% |
| Receipt pipeline with a strict JSON schema (every field required, `null` if absent) instead of plain JSON mode | field variance between two runs rose from 1.8% to 2.4%, and to 3.4% after field descriptions were moved into the schema |
| Page-level low-confidence share, 36 documents | median 0.052 where all fields were correct, 0.081 where a field was wrong |

The first two rows are why a fixed seed was added on top of `temperature=0`; the docstring lists what moved between runs: "an amount becoming 0, an exchange rate disappearing, a date off by 30 days". The third row is why the receipt pipeline stayed on plain JSON mode; the comment's guess is that a strict schema forces a fill-or-null decision on every field and each decision is another roll. This is not a counterexample to Lecture 2's constrained-decoding slides ([PDF pages 153-154](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=153)): those say to force the output into a particular structure, while this test measured whether values stay the same across runs, which a structure constraint does not address. The fourth row is the comment's reason for calling the page-level statistic weak, a judgment from two medians rather than a threshold test; the service leaves any gate on it to the caller, and this client set none. I read the amount that changed its comma between runs on the client side as the same phenomenon as the first two rows seen from the other end.

## Lessons and trade-offs

In this delivery the duplicate lookup and the content checks determined row eligibility, and neither was a confidence estimate. The duplicate lookup did most of the blocking on re-fed test data; the content checks blocked under a tenth of the rows. For an unrecognized bank, the two flows chose opposite defaults: a blocking sentinel in the remittance flow, a passing placeholder with a log-only warning in the letter-of-credit flow. The proposals below follow from that split; they are untested.

### What I would change

- Put every program-filled value in the workbook, not only in the log: one column naming the fields that were substituted, so the person who approves the row sees what the robot is about to type. The remittance flow's `null` sentinel already does the blocking version of this.
- Count rule hits per batch and per rule, and separate "already created" from content checks in the summary, so an exclusion rate can be read as a signal about OCR rather than about re-fed test data.
- Keep the rejected rows and their OCR JSON as a review set. The JSON is already saved per batch; nothing reads it back.
- Read the service's `amount_matched` flag and the check pipeline's low-score flag on the client, which are returned today but ignored, and record how often each derived check disagrees with the model. Those rates would be consistency checks and review signals, not a confidence estimate: a mismatch does not say which value is wrong, and agreement can preserve a shared extraction error. Turning them into an estimate of field correctness would require checking them against labelled examples, which this delivery has not done.

These are proposals from one delivery, not results.

## Course connections

### Reading this against the course

**Shape, meaning, authority.** [Structured output and validation](../concepts/structured-output-and-validation.md) separates three checks: can the program parse it, are the values legitimate, and is the action allowed now. The saved client responses were parseable JSON objects; that establishes shape for this saved layer, not semantic correctness or full schema compliance. A job that fails becomes a row blocked as an OCR failure, not a malformed field. The second check is where this delivery put its effort, across service-side and client-side derived values: the Chinese-numeral conversion, the computed `amount_number`, the invoice sum, and the branch-name check. The client's rules compare only some of those values with the model's, and the digits-versus-words comparison does not block. The `是否排除` column is the third check, and the finding of this note is that the second and third checks were not always joined: a substituted bank code was left eligible by that check while its meaning problem was recorded in a log rather than in the workbook.

**Valid output, unstable format.** The Lecture 2 tool-calling example ([PDF page 159](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=159)) shows Toolformer calls written inline by the model; the point that a well-formed call can still carry wrong arguments is the [lecture notes'](../lectures/02-llms-for-builders.md#part-5-llms-for-agents-slides-149-173) reading of it, not text on the slide. The failure-mode slide of Lecture 4 ([PDF page 67](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=67)) lists "made-up fields, wrong types or units" for a single call and "passes once, fails on the retry" for a conversation. The amount that came back as `135,873.18` on one run and `135873.18` on another fits neither item exactly: the two strings represent the same numeric amount, while their formatting differed. The slide places non-determinism at the conversation level; applying it to a single re-run of one document is my reading. It is also not a `pass^k` estimate, which the lecture defines on [PDF page 64](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=64) as the probability that all `k` trials succeed; it is one observed mismatch across two runs. Nothing on the client replaced the dropped format check: the invoice sum is checked only on the service side, and its result is not read.

**Call, trace, outcome.** In the table of [Evaluating tool use](../concepts/evaluating-tool-use.md), the credit-number lookup reads the ERP state that the outcome level inspects, but before the write rather than after, so it works as a duplicate guard rather than an outcome evaluation. It is the most frequent recorded exclusion check, present in 111 of 141 exclusions. The log records the log-only messages, but it does not show whether anyone consumed them; the workbook, which the robot and the person both read, did not carry those messages. Lecture 5 says that logs and observability tools are useful for debugging ([PDF page 93](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=93)) and says to "log outputs and diagnose failures" ([PDF page 125](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=125)); using the log as the only channel to the approver is what this delivery did.

**Legibility.** [Tool legibility](../concepts/tool-legibility.md) asks that a result keep its real status visible. Writing `field name(column letter)` into `AllCheck` was intended to let a person locate the relevant cell. Returning `amount_sources` from the service exposed provenance on the other side. Writing "please correct manually" only to the log was the same decision made the other way, and in the remittance flow the same situation was handled by a `null` sentinel that blocks. Two flows in the same delivery chose opposite defaults for "the code does not know this bank."

**Who decides.** By the workflow/agent distinction in Lecture 6 ([PDF page 10](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=10); the same contrast appears in Lecture 1, [PDF page 56](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=56)), this is a workflow with no model in the loop after extraction: the program fixes the steps. The [PDF extraction field note](pdf-document-extraction.md) asks whether code or the model should choose the next verification step when a value is uncertain. Here that question never reached the model. The letter-of-credit pipeline exposes no per-field uncertainty to choose on, and the choice made instead was to have code manufacture a second value for selected amounts and identifiers, which gives a consistency signal for those fields, not an estimate of their correctness.

Where a paragraph above applies a lecture idea to this system, that application is my reading, not a claim the lecture makes.

## Limits and open questions

### Open questions

- The policy is asymmetric: a missing order number blocks, a missing bank code passes with a placeholder. Both were reasoned from the cost of a wrong block versus a wrong entry. Which should govern the asymmetry: that expected cost, or whether the approver can see the substitution? A replay of the rejected rows under each policy would show how the classifications differ; choosing between them would still require a cost model or human-review evidence.
- How many placeholder rows were later corrected in the ERP, and how long after? The delivery has no way to answer this today.
- How often do digits and words agree while both are wrong? Nothing here notices that case, and only a hand-labelled sample can measure it.
- Do the check pipeline's self-reported per-field scores, which the client ignores, separate the rows whose digits and words disagree from the rows whose digits and words agree? The page-level signal that does exist was never validated as a field-correctness gate: the service's test recorded two medians, not a distribution or a threshold.

### Evidence boundary

The delivery repository and the service's platform are private. Client, bank, and customer names are removed from this note; the rule identifiers (A32, A36, D8, E1, G1, G2, G4, H2, H5, H7, I1, I2, I3, K3) are the client code's own references to an internal decision log that is not in the repository, so the reasons quoted are the inline comments, not the log. The row counts come from 34 byte-distinct workbooks out of 37 files, some of them the same batch at two stages, spanning test batches from 2026-08-13 to 2026-08-28 and one run on 2026-09-17; the same documents appear in several batches, so the exclusion rate is a property of the test data, not of production traffic. The log counts are per processing, not per document, and include four copied log files. That the 2026-08-21 batch ran against the production ERP is my own knowledge of the deployment, not something the files record. What the robot reads and writes is taken from the delivery's UiPath workflow files. The 2026-09-14 amount-format incident is known only from code comments; the workbook and log from that day are not in the repository. What the service returns and checks is read from its source; the service-side measurements are quoted from code comments and test docstrings I wrote at the time; their underlying corpora are client documents and cannot be shared, and the 36-document confidence comparison is a contrast of two medians that says nothing about how well a threshold would separate the groups. The statement that no saved response contains a confidence is about the 124 job responses saved by the client's letter-of-credit flows between July and August 2026; no check-flow response is in the repository, and the service has since added a page-level summary to its responses. The course mappings are my reading of the cited lecture PDFs and the repository's concept and lecture notes, not claims made by the course. I have not run a controlled comparison of these rules with and without a confidence signal, and I have no measurement of how many substituted values the finance team later corrected.
