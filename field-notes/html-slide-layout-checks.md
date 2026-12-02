# Which checks belong in code, and which need a model? A case from HTML slides

**Contributor:** [@cablate](https://github.com/cablate)

**Source type:** Personal experience and design trade-offs.

**Evidence basis:** Adding a layout check to a presentation system I helped build, and carrying the same split into UI verification work afterward. The slide example in this note is simplified.

**Course connections:** [Lecture 15: Combine graders without hiding their responsibilities](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#combine-graders-without-hiding-their-responsibilities); [Lecture 6: Workflows versus agents](../lectures/06-agent-design-patterns-and-scaffolds.md#part-1-workflows-versus-agents-pdf-pages-1-12); [Workflows versus agents](../concepts/workflows-vs-agents.md)

## Case and context

I helped build a presentation system that allows HTML content alongside text, images, and interactive elements on each slide. This made custom layouts easy to build, but elements sometimes overlapped or extended beyond the slide edges.

Whenever a model adjusted a layout, I rendered the slide, captured a screenshot, and sent it to the model for review. Repeating this process after every edit became expensive across a large deck.

I noticed that most of the issues worth fixing after visual review involved overlap or out-of-bounds placement. Both could be measured directly from element positions and dimensions. I began to question whether I was asking the model to inspect screenshots because the task required visual judgment or simply because screenshots were the most convenient evidence available.

## Approach and evidence

I added a layout check that reads element bounding boxes from the browser, measures overlap between elements and the extent to which they exceed the slide boundaries, and reports the severity of each issue. I left questions of readability and visual communication to the model.

Consider a simplified slide with illustrative dimensions, in pixels:

```text
slide      x=0    y=0    w=1280  h=720
text box   x=880  y=520  w=432   h=120
photo      x=80   y=120  w=640   h=400
label      x=96   y=392  w=420   h=96
```

The text box extends 32 pixels beyond the right edge of the slide: 880 + 432 = 1312. If the specification requires the entire text box to remain within the canvas, the measurement is sufficient to establish a failure.

The label also overlaps the photo across its entire 420 × 96 pixel area. The measurement is just as precise, but the label is intentionally placed over the image. Whether the overlap is acceptable depends on what it obscures and whether the text remains legible.

The distinction is between measuring a property and deciding whether it violates a requirement. I made out-of-bounds placement a pass-or-fail criterion and treated overlap measurements as evidence for visual review rather than as failures in themselves.

The layout check now runs after every model edit. Because element sizes and positions are directly adjustable, most out-of-bounds issues can be resolved, so the loop aims to clear all out-of-bounds warnings before the model reviews the rendered slide for readability, design intent, and other issues the check cannot catch.

If the same warning persists after three edit attempts, the workflow stops editing and has the model inspect the rendered image to analyze the cause—including the possibility of a false positive from the check—and present options for user intervention. Until the user makes a decision, the slide is not marked as passing. I have since applied the same division of responsibilities to UI verification.

## Lessons and trade-offs

A model with browser measurement tools can inspect element coordinates and assess a rendered slide in the same review. I find this useful when exploring layouts whose requirements are not yet settled.

For repeated verification against a stable specification, I prefer to implement the layout check in code. The elements inspected and the thresholds applied are explicit, and identical inputs and rules yield identical results. I no longer need to establish whether the model measured the relevant elements or applied the same criteria on each run.

The choice depends on the evidence available, the nature of the requirement, and how often verification must be repeated.

| Approach | When I would use it |
| --- | --- |
| Model reviews screenshots | Only screenshots are available, or the layout is still exploratory. |
| Model uses browser measurement tools | The layout requirements vary across slides, and measurements help identify potential issues. |
| Layout check followed by visual review | A stable specification must be verified repeatedly across slides and revisions. |

For a small, one-off deck, I would not implement a layout check if reviewing screenshots were sufficient. I would also reconsider an existing layout check if a model using browser measurement tools could match its verdicts consistently at an acceptable verification cost.

### Exercise

Suppose page numbers must remain within the slide boundaries, while titles may overlap photos provided they do not obscure the main subject.

What evidence is needed to verify each requirement? Which judgments belong in code, and which require visual review? How would the approach change if only exported screenshots were available?

## Course connections

[Lecture 15](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#combine-graders-without-hiding-their-responsibilities) (p. 23 of the PDF) describes combining code-based grading, model judgment, and selective human review while keeping their responsibilities explicit. Its "All must pass" pattern illustrates why an out-of-bounds text box can fail a layout check regardless of the slide's overall visual quality.

The same lecture (p. 16) notes that prescriptive tests can reject valid alternative implementations. I see a parallel in slide verification: a rule prohibiting all overlap would reject intentional layouts that otherwise meet the design requirements.

[Lecture 6](../lectures/06-agent-design-patterns-and-scaffolds.md#part-1-workflows-versus-agents-pdf-pages-1-12) (p. 12 of the PDF) distinguishes workflows from agents by the decisions delegated to the model. When a model uses browser measurement tools, it decides what to measure and when. In my workflow, the layout check fixes that step in code, and the model handles visual judgment. These applications of the lecture concepts are my own.

## Limits and open questions

The layout check depends on access to element positions and dimensions. Exported screenshots do not provide those measurements directly. Even with browser access, bounding boxes alone do not account for intermediate animation states, clipping, or stacking order. These require additional rules or visual review.

Rules also need to be maintained as requirements change. I would avoid encoding every acceptable overlap as an exception when its acceptability depends on visual context rather than a stable geometric rule.

Slides offer fixed boundaries and directly measurable element positions. Extending this approach to other deliverables requires identifying both measurable properties and explicit acceptance criteria. Where those criteria cannot be stated independently of context, I would retain model or human judgment.
