# When an agent verified the plan, but the media artifact was wrong

**Contributor:** [@guoyutw](https://github.com/guoyutw)

**Source type:** Firsthand production experience, bounded verification results, and proposed tests

**Evidence basis:** A private production incident, saved draft readback, and owner playback. The arithmetic is inspectable here; the media and review records are private, and broader regression tests are proposed.

**Course connections:** [Lecture 4: Evaluating tool use](../lectures/04-tool-use.md#part-5-evaluating-tool-use-pdf-pages-58-68); [Evaluating tool use](../concepts/evaluating-tool-use.md); [Lecture 5: Orchestration and telemetry](../lectures/05-frameworks-and-orchestration.md#part-5-orchestration-and-telemetry-pdf-pages-90-122)

## Case and context

### The task and what "correct" meant

I use an AI-assisted workflow to turn a recorded conversation into an edited video. One component selects passages for their narrative meaning; an executor locates those passages in the recording and builds an editable, two-track CapCut timeline. Speech-to-text (STT) helps navigate the footage, but the recording and actual editor timeline are the evidence for what will play.

For this task, success required more than producing a valid project file or an export that decodes. The selected answers needed their questions and context, the timeline needed to point to the intended source media, and I needed to watch and accept the result.

In October 2026, two successive draft failures showed that our checks were answering narrower questions than the task required.

## Approach and evidence

### Failure 1: technically acceptable joins, missing conversational context

A first draft had passed the executor's pre-playback audiovisual verification. When I opened it in the editor, the opening contained roughly 20 seconds of non-useful material before the intended speech. An answer was also separated from the question that made it intelligible. Another excerpt sounded grammatical in isolation but referred to a subject introduced only in a removed passage.

The pre-check had not established whether a viewer would understand **what each answer was answering**. In this case, coarse STT boundaries and apparently clean joins were insufficient. Owner playback superseded the earlier technical PASS.

The response was not simply to add a transition or rewrite the missing context. We returned to the conversation-level selection, restored the necessary question and antecedents, and only then localized cuts against the actual media.

### Failure 2: the expected cuts passed, but the serialized timeline disagreed

The next draft contained 15 selected slices. A navigator-side check approved the intended first/last words and edit-axis ranges. But my actual playback showed different material from the approved opening.

Inspection of the **produced CapCut draft JSON**, rather than the expected selection list, revealed the error. For one slice, the approved edit-axis start was `599.375 s`; the horizontal source track's original offset was `3.041666 s`.

```text
Expected horizontal source start:
  599.375 + 3.041666 = 602.416666 s

Actual horizontal source start in the v2 draft:
  1201.916666 s

Unexpected difference:
  1201.916666 - 602.416666 = +599.5 s
```

The patch had inserted an extra global `+599.5 s` into source-start mapping. The corresponding vertical track used its own original source offset, `3.166667 s`. The defect was in the patched editor mapping, not evidence that the original source alignment was globally wrong.

The earlier audit had checked *what should be in the edit*, not what the editor had actually been instructed to play. A plausible transcript-based audit therefore passed while the real artifact was wrong.

### What we changed and observed

The corrected draft mapped each approved edit-axis start to the actual media source using the original per-track offsets, without adding an extra global origin. We then read back the **actual saved draft JSON** and compared its source ranges against the expected formula:

- All 15 horizontal source starts had zero microsecond difference from the expected mapping.
- All 15 vertical source starts had zero microsecond difference.
- Both tracks had matching durations and slice order.
- A bounded preview was constructed from the *actual draft source ranges*, rather than only from the intended ranges.

Those checks supported a source-mapping PASS for that draft; they did **not** independently prove that every editorial decision was good. I subsequently refined the editable timeline, and the final complete video was accepted after actual playback. That acceptance did not imply publication or public release.

## Lessons and trade-offs

### The transferable distinction

This incident made three different checks visible:

1. **Intent:** Are these the right conversational passages, with the question, setup, and references that make them understandable?
2. **Artifact:** Does the saved editor project actually encode those passages at the correct source ranges?
3. **Outcome:** Does the playable result satisfy the intended viewing experience?

The first failure crossed an **intent-to-viewer** gap. The second crossed an **intent-to-artifact** gap. Passing a check at one boundary did not certify the others.

My working rule is to avoid using a proposed plan, a transcript label, or a successful tool call as a substitute for readback from the artifact that will actually be used. Domain-specific human review remains relevant where meaning and viewing experience are not yet captured by reliable checks.

## Course connections

[Evaluating tool use](../concepts/evaluating-tool-use.md) separates the call, trace, and outcome being checked. The intended cut list, serialized editor artifact, and accepted playback show why passing one level does not establish the others. [Lecture 5's orchestration and telemetry](../lectures/05-frameworks-and-orchestration.md#part-5-orchestration-and-telemetry-pdf-pages-90-122) connects those checks to the evidence recorded at each stage.

## Limits and open questions

### Proposed regression tests, not yet established as a benchmark

A small reproducible fixture could deliberately add a global offset to an otherwise valid two-track edit. The grader would parse the **serialized output project**, check per-slice source ranges against independent expected values, and fail even if the agent's planning trace claimed the right cuts. A separate conversational fixture could test whether a selected answer retains a necessary question or antecedent.

I have not measured these proposed tests across different agents, editors, or videos. The observed zero-delta readback and owner acceptance concern one repaired production case, not general reliability.

### Evidence boundary and open questions

The incident notes, original media, editor drafts, and review receipts are in a private project. I have omitted private paths, recordings, transcript passages, and session identifiers here. The numerical mapping example comes from the incident record and its arithmetic can be checked, but the underlying media cannot be independently inspected from this note.

How much of intent-to-artifact validation can be deterministic, and when must we examine rendered media? How should evaluations separately score mapping correctness, semantic continuity, and final user acceptance—without turning a human playback check into an unexamined claim of universal correctness?
