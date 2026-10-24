# Field notes

Use this folder for real-world examples: personal experience, open-source implementation studies, published engineering case studies, or design questions grounded in a specific system. Show how the example connects to the course, what was observed, and what remains uncertain.

## Choose the right location

- **Field note:** a specific implementation, incident, or experiment and what it teaches us. Public case studies are welcome; identify whose observations they are.
- **Lecture companion:** a paper walkthrough, reading reflection, or longer explanation tied to a particular lecture. Put it under [lectures/](../lectures/README.md) and link it from that lecture.
- **Concept page:** an explanation of a reusable idea across cases or lectures. Put it under [concepts/](../concepts/README.md).

An unresolved problem or unsuccessful attempt can be a useful field note. Numerical results, public company code, and a successful finished product are not prerequisites. Use anonymized details where necessary, and label fictional examples explicitly.

## Shared core

Every field note should answer these five questions. Reviewers assess their coverage; body headings and order can vary, and short notes can combine sections.

| Question | What to include |
| --- | --- |
| **What is the case?** | The system, task, problem, and relevant constraints. |
| **What is the evidence?** | What you observed or inspected, whose results are reported, and any relevant version or measurement window. |
| **What can we learn?** | A decision, failure, behavior, or trade-off grounded in that case. |
| **How does it connect to the course?** | Link a lecture or concept and explain the connection. Keep your interpretation distinct from the course's claims. |
| **What remains uncertain?** | Limits of the evidence, untested proposals, and open questions. |

### Required metadata

Every field note must include the four non-empty fields below, using these exact labels. Put each field in its own paragraph after the title and before the first second-level heading (`##`). The fields can appear in any order and values can wrap onto following lines. Additional metadata, such as a pinned upstream snapshot or primary source, is welcome.

```markdown
# A title naming the case and its learning question

**Contributor:** [@handle](https://github.com/handle)

**Source type:** Personal experience / open-source implementation study / published case study / experiment or comparison (combine when appropriate).

**Evidence basis:** What was observed, inspected, or measured; identify illustrations and untested proposals. Link primary evidence where available.

**Course connections:** [Relevant lecture or concept](../lectures/README.md).
```

Keep versioned source links or a detailed evidence boundary where useful. "Personal experience" does not imply independently verified results, and a proposed test is not a completed experiment. Do not invent missing measurements or infer an author's identity from the system being studied.

CI checks all Markdown notes under `field-notes/`, including nested folders, for missing, empty, or repeated required fields. `README.md` and `AGENTS.md` are guidance files and are exempt. Examples inside fenced code blocks or HTML comments do not count as metadata. Run the same check locally with `node scripts/check-field-notes.mjs`.

The check validates the header only. Evidence quality, course relevance, and coverage of the five shared questions remain review responsibilities; no particular body headings, numerical results, or public private-project artifacts are required.

## Suggested outlines

These are starting points, not required forms. Keep descriptive headings for the details of your case; use recognizable sections such as **Lessons and trade-offs**, **Course connections**, and **Limits and open questions** where they help navigation.

### Personal experience

Situation and constraints -> approach or incident -> observed outcome -> lessons and trade-offs -> course connections -> limits and open questions.

Examples: [OpenWrt directory selection](openwrt-directory-selection.md), [media artifact validation](agent-video-artifact-validation.md), and [codebase specifications](code-specs-for-agent-assisted-development.md). A proposed alternative should stay visibly separate from the observed incident.

### Open-source implementation study or published case study

Question and source/version -> implementation walkthrough or reported case -> lessons and trade-offs -> course connections -> limits and open questions. Add an illustrative trace or proposed evaluation when useful, clearly labeled as such.

Examples: [RAGFlow hybrid retrieval](ragflow-hybrid-retrieval.md), [Gemini LangGraph research loop](gemini-langgraph-research-agent.md), and [Tax AI](tax-ai-feedback-driven-improvement.md). State whether you ran the system or only inspected sources.

### Experiment or comparison

Question -> setup and conditions -> results -> interpretation and trade-offs -> course connections -> limitations and next questions.

Describe the inputs, configuration, scoring criteria, sample size, and measurement window needed to interpret your results. Separate unmatched cohorts and avoid attributing a difference to one change without supporting evidence. The measurement sections in [agent testing](testing-non-deterministic-agents.md) and [travel-agent tool gating](two-stage-intent-routing-and-dynamic-tool-gating.md) illustrate experience notes with evaluation details; neither is a universal experiment protocol.

## Before opening a PR

- Separate observations, source claims, interpretations, fictional examples, and proposals. Preserve caveats next to the claims they qualify.
- Keep contributor credit, source links, diagrams, and any evidence boundary. Private logs do not need to be published; explain what readers can and cannot verify.
- Link a new page from [INDEX.md](../INDEX.md), with a description of the question it helps answer. Preserve existing heading anchors when restructuring a published note.
- Include the four required metadata fields and run `node scripts/check-field-notes.mjs`.
- Review the content for clarity, evidence, and coverage of the five shared questions, not for whether every suggested body heading is present.
