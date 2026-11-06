# Approving a memory correction did not verify the claim

**Contributor:** [@ericweichun](https://github.com/ericweichun)

**Source type:** Personal experience maintaining an agent-assisted knowledge system.

**Evidence basis:** Private incident and correction records, current authoring rules, and inspection of the structural check. I requested investigation, authorized batch changes, and corrected individual interpretations. Historical replay results are reported from records, not rerun here. The attribution table is anonymized. AI-assisted drafting.

**Course connections:** [Observations and inferred memories](https://github.com/bohr109/cs329z-learning-notes/blob/7a535b2b27c785489ca1d3c45e6ff6f5baaece08/concepts/observations-and-inferred-memories.md); [Memory updates and forgetting](https://github.com/bohr109/cs329z-learning-notes/blob/7a535b2b27c785489ca1d3c45e6ff6f5baaece08/concepts/memory-updates-and-forgetting.md); [Feedback-grounded revision](https://github.com/bohr109/cs329z-learning-notes/blob/7a535b2b27c785489ca1d3c45e6ff6f5baaece08/concepts/feedback-grounded-revision.md).

## Case and context

I approved a batch of agent-proposed corrections to my knowledge system, then had to overturn individual corrections myself. In one case, the agent changed which organization a meeting's "we" referred to. It still picked a single organization. I knew the speaker meant a joint team.

The batch was already a repair attempt. A colleague had encountered shared-assistant answers that attributed actions to the wrong people or organizations. I had asked for the errors to be traced and other notes checked.

## Approach and evidence

The investigation found summaries that replaced ambiguous pronouns with names. Project pages inherited those statements, and later answers used the named actors. Several pages could therefore repeat the same unsupported reading.

Rereading the transcript during repair did not settle every attribution. The joint-team case followed this sequence. Organization names are replaced below; the underlying project claim is omitted.

| Stage | Actor recorded | Basis |
| --- | --- | --- |
| Earlier project summary | Organization A | A reading of "we" |
| Agent's batch correction | Organization B | A new transcript interpretation, without my individual confirmation |
| My subsequent correction | The joint team | My firsthand knowledge of the participants and discussion |

The agent had a timestamp and a defensible grammatical reading. Its revision still missed a possible referent. My permission to apply the batch supplied no additional evidence about that sentence.

The authoring rules now distinguish an agent-derived correction that I have not individually reviewed from a correction I have directly confirmed. They also require inferred-attribution markers to survive when notes are condensed into project pages. These are requirements on how records are written, not a measurement of compliance across the store.

## Lessons and trade-offs

An agent can accurately record that I authorized a change while still being wrong about the changed claim. I want the record to preserve both facts. Otherwise a later reader may treat my name on the operation as evidence for an interpretation I never checked.

The incident follow-up also exposed a gap in the proposed blocking rule. The detector's `exact` category depended on an existing timestamp. The original bad statements lacked timestamps and fell into `fuzzy`; blocking only `exact` would have let them through.

The recorded replacement checked a narrower, observable structure in meeting notes: selected newly added, emphasized relationship claims that name a known party but have neither a transcript timestamp nor an inference or correction marker. This made missing evidence a reason to stop the affected changes for review.

A timestamp or marker can satisfy that check while the actor remains wrong. The gate gives a reviewer a place to investigate; resolving "we" still requires context, including candidates such as a joint team. I have not rerun the historical replay described in the incident record.

## Course connections

[Observations and inferred memories](https://github.com/bohr109/cs329z-learning-notes/blob/7a535b2b27c785489ca1d3c45e6ff6f5baaece08/concepts/observations-and-inferred-memories.md) explains that summaries can contain inferences. Here, replacing a pronoun with a name introduced the inference before memory consolidation began.

[Memory updates and forgetting](https://github.com/bohr109/cs329z-learning-notes/blob/7a535b2b27c785489ca1d3c45e6ff6f5baaece08/concepts/memory-updates-and-forgetting.md) asks how new information should revise existing memory. This case adds a practical constraint: the record must distinguish the person authorizing a revision from the person verifying its content.

[Feedback-grounded revision](https://github.com/bohr109/cs329z-learning-notes/blob/7a535b2b27c785489ca1d3c45e6ff6f5baaece08/concepts/feedback-grounded-revision.md) asks what evidence supports a correction. In this case, another reading of the same transcript still left out a referent that my firsthand knowledge supplied. These are my applications of the course notes.

## Limits and open questions

The source records are private, and the table omits identifying details. Human recollection can also be incomplete. There is no long-term attribution-accuracy measurement.

The current gate checks selected forms of added text in meeting notes. It does not trace a claim through every project page and final answer. That propagation needs a separate check, especially when a later summary drops the original inference marker.
