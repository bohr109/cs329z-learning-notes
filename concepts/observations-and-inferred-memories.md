# Observations and inferred memories

**Course source:** [Lecture 7: Reflective memory consolidation](../lectures/07-agent-memory-architectures.md#pattern-3-reflective-memory-consolidation-pdf-pages-50-56) | [PDF pages 50-56](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=50)

## The question

How do we distinguish what an agent observed from what it inferred—and keep an inference from becoming an unquestioned fact?

## Experience and interpretation have different roles

Reflexion turns an evaluated attempt into a lesson for a later attempt. Generative Agents adds higher-level reflections and plans to a stream that also contains observations ([PDF pages 51-55](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=51)). Reflection can make experience easier to reuse, but it adds interpretation.

| Kind of memory | What it represents |
| --- | --- |
| **Observation or episode** | A record of what occurred or was reported |
| **Summary** | A condensed account of material |
| **Reflection or inference** | A lesson, relationship, or broader conclusion derived from material |

These categories can overlap: a summary can contain inferences, and an observation can be mistaken or incomplete. Their distinction helps identify what evidence a claim rests on. The lecture's architecture recap explicitly warns that reflective abstraction can introduce unsupported conclusions ([PDF page 66](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=66)).

## Confidence-weighted propositions in a user model

Lecture 19's **General User Model (GUM)** represents inferred knowledge or preferences as propositions with confidence estimates. A message asking for slides is an observation. The claim that the speaker put off preparing them adds an inference about why the slides are outstanding. GUM retrieves related propositions as new evidence arrives and can merge or revise them, including their confidence. A later message explaining that the deadline moved could change the interpretation. [Lecture 19: How GUM updates its model](../lectures/19-proactive-agents.md#how-gum-updates-its-model) · [PDF pages 24–25](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=24)

Confidence describes how likely the inference is to be correct. Whether a suggestion based on it will help requires a separate judgment about timing and the user's needs. [Mixed-initiative interaction and interruption timing](mixed-initiative-interaction-and-interruption-timing.md)

## Practical extension: preserve the basis for a conclusion

Three morning-flight bookings are episodes. "The user prefers morning flights" is a derived claim. Price or meeting schedules might explain the choices instead. "The user always prefers morning flights" adds an even stronger claim that those episodes do not establish.

To make such an inference reviewable, retain its supporting episodes, scope, and whether the user confirmed it. Revise it when later evidence contradicts it. These are design suggestions derived from the lecture's tradeoff, not a provenance system implemented by all the architectures it presents. **Provenance** means where information came from and how it was derived.

Keeping source records does not guarantee correctness, but it makes checking a conclusion possible. [Memory updates and forgetting](memory-updates-and-forgetting.md) covers revision; [feedback-grounded revision](feedback-grounded-revision.md) covers the evidence needed for a useful lesson. Reflecting on experience need not change model weights: the resulting text can be supplied through context.

## Connection to practice

Three field notes describe systems designed to keep the basis for a conclusion:

- The [verification-gates field note](../field-notes/agent-pipeline-verification-gates.md#layer-2-meaning--is-the-conclusion-grounded-and-was-the-verification-actually-run) describes a coding pipeline whose entity-analysis skill requires its decision log to "separate what the API specification states from what was inferred to make a schema work," and to record a reason for every rejected candidate entity. The author maps the rule onto this page: "keep the basis for a conclusion".
- The [personal agent OS field note](../field-notes/personal-agent-os-memory.md#reading-this-against-lecture-7) describes a memory consolidation pipeline whose journal template separates "what I learned" from "insights and ideas," and whose insight cards carry a `source:` path. The author identifies that path as the provenance this page recommends.
- The [observation-to-rule field note](../field-notes/observation-to-rule-promotion.md#from-observation-to-rule) describes a weekly job that promotes dated observations into longer-lived rules once they meet a threshold that includes being "verified more than once", and a promoted entry keeps its evidence. The author reads promotion as keeping the provenance this page recommends, but the job's cleanup step then deletes promoted observations from the observation file, which "removes that provenance from the working file". The source observations remain in an archive, and the job has no step that re-checks them or retires a rule whose support is gone.

The [inferred-attribution field note](../field-notes/inferred-attribution-in-durable-memory.md#approach-and-evidence) traces what happened when that basis was lost: summaries "replaced ambiguous pronouns with names", project pages inherited those statements, and later answers used the named actors. The author's authoring rules now require inferred-attribution markers to survive when notes are condensed into project pages, which the author describes as requirements on how records are written, not a measurement of compliance.

These are contributor systems, not course examples.

## Check your understanding

An assistant observes repeated morning bookings and infers a permanent preference. What evidence supports the claim, what alternative explanation remains, and what should change if the user later chooses an evening flight?
