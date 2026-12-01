# Auditor: reconstructing file-activity records from inconsistent events

**Contributor:** [@chrwu](https://github.com/chrwu)

**Source type:** Personal experience and planned improvements

**Evidence basis:** The contributor's account of building Auditor and reviewing extractions informally. The URL is an illustrative format; automated correctness evaluation remains planned.

**Course connections:** [Structured output and validation](../concepts/structured-output-and-validation.md); [Workflows versus agents](../concepts/workflows-vs-agents.md); [Lecture 1: Tool use](../lectures/01-introduction-to-agentic-systems.md#tool-use); [Lecture 1: Compound systems and control](../lectures/01-introduction-to-agentic-systems.md#compound-systems-and-control)

## Case and context

### The system

I built Auditor, an LLM-based agent that turns upstream events into a clean record of a user's file operations: who did what, to which file, and where. Each event is supposed to carry a timestamp, a location, a filename, and a file ID. In practice, upstream producers vary widely in how they shape this data, and there was no general code-based method that handled every format we saw.

## Approach and evidence

The expected fields often don't appear where the schema expects them. A location, file ID, and filename can be missing from their named fields and instead sit concatenated inside a different field, such as a URL: `.../host-xxx/fileid-123/filename.pdf`. A fixed parser written for one upstream format breaks on the next one; the failure mode isn't malformed data, it's data that is well-formed by a different convention than the one the code expected. Since LLMs are comparatively good at interpreting free-form text, I built Auditor to look across an event's fields, recognize where the information actually lives, and assemble it into one consistent activity record.

## Lessons and trade-offs

### What I learned

The design question closest to the course material is **who decides where to look**. A code-only workflow would need a rule or pattern for every upstream format in advance, and a new or changed format would silently fail or require a new rule. Auditor instead receives the whole event and decides, per field, whether to read a value from its named slot or recognize it embedded in another field's value, the way a person would recognize `fileid-123` inside a URL path. That's a case for giving the model responsibility specifically because the next useful action, which field to look in, depends on interpreting evidence that varies case to case, not because every part of extraction needed to move to the model.

What I have not solved is validating the result. The [structured-output-and-validation](../concepts/structured-output-and-validation.md) framing is useful here: Auditor mostly addresses **shape**, whether the output matches the expected schema, and partly **meaning**, whether `fileid-123` is actually a file ID rather than, say, a host identifier that happens to look similar. I don't yet have a programmatic way to check meaning independent of trusting the model's own extraction. A field being filled is not evidence that the recorded activity is correct.

## Course connections

This case connects [workflows versus agents](../concepts/workflows-vs-agents.md) to the choice of where to look inside an event. [Structured output and validation](../concepts/structured-output-and-validation.md) separates a record having the expected shape from its fields identifying the correct activity; the latter remains an evaluation gap here.

## Limits and open questions

### Current review and next step

Evaluation today is informal. There is no automated way to check whether an extracted record is correct, so uncertain or inconsistent-looking extractions still need a person to look at them. That is the main gap I want to close next: building evaluation cases with known-correct records across the upstream formats we have seen, so a change to Auditor's prompt or logic can be checked against a fixed set of expected outputs instead of relying on spot-checking. This evaluation loop is planned, not yet implemented.

### Open question

Which upstream formats are common enough to justify a fixed, code-based rule instead of relying on Auditor's judgment every time, and would moving them out of the model's scope actually reduce review effort, or just relocate where errors get caught?
