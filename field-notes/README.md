# Field notes

Use this folder for real-world examples: personal experience, open-source implementation studies, published engineering case studies, or design questions grounded in a specific system. Show how the example connects to the course, what was observed, and what remains uncertain.

## Choose the right location

- **Field note:** a specific implementation, incident, or experiment and what it teaches us. Public case studies are welcome; identify whose observations they are.
- **Lecture companion:** a paper walkthrough, reading reflection, or longer explanation tied to a particular lecture. Put it under [lectures/](../lectures/README.md) and link it from that lecture.
- **Concept page:** an explanation of a reusable idea across cases or lectures. Put it under [concepts/](../concepts/README.md).

An unresolved problem or unsuccessful attempt can be a useful field note. Numerical results, public company code, and a successful finished product are not prerequisites. Use anonymized details where necessary, and label fictional examples explicitly.

## Shared core

Help readers answer these five questions. The headings and order can vary; combine sections when the note is short.

| Question | What to include |
| --- | --- |
| **What is the case?** | The system, task, problem, and relevant constraints. |
| **What is the evidence?** | What you observed or inspected, whose results are reported, and any relevant version or measurement window. |
| **What can we learn?** | A decision, failure, behavior, or trade-off grounded in that case. |
| **How does it connect to the course?** | Link a lecture or concept and explain the connection. Keep your interpretation distinct from the course's claims. |
| **What remains uncertain?** | Limits of the evidence, untested proposals, and open questions. |

Use a short header to make attribution and evidence easy to find:

```markdown
# A title naming the case and its learning question

**Contributor:** [@handle](https://github.com/handle)

**Source type:** Personal experience / open-source implementation study / published case study / experiment or comparison (combine when appropriate).

**Evidence basis:** What was observed, inspected, or measured; identify illustrations and untested proposals. Link primary evidence where available.

**Course connections:** [Relevant lecture or concept](../lectures/README.md).
```

Keep versioned source links or a detailed evidence boundary where useful. "Personal experience" does not imply independently verified results, and a proposed test is not a completed experiment. Do not invent missing measurements or infer an author's identity from the system being studied.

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
- Review the content for clarity and evidence, not for whether every template heading is present. These outlines do not introduce mandatory headings or new CI rules.
