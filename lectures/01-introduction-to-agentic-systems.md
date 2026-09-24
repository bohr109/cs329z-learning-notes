# Lecture 1: Introduction to agentic systems

**Course material:** [Lecture 1 slides](https://cs329z.stanford.edu/static/slides/lecture01.pdf) | [Course schedule](https://cs329z.stanford.edu/)

## The course map

This opening lecture introduces agents as systems that combine a language model with reasoning, memory, tools, and an environment to observe and act in. It previews the rest of the course: how to design these systems, supply useful data, evaluate them, and handle reliability and safety. Later lectures will cover the individual components in more depth.

One distinction I want to keep in mind is [who chooses the steps](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=56). In a workflow, code specifies the procedure. In an agent, the model has more responsibility for deciding what to do next. A practical system may give the model judgment at some points while prescribing others.

## A connection to my work

I built a back office system that investigates operational alerts. Code maps each alert to the appropriate skill. The skill prescribes the checks and queries; the model interprets the resulting metrics and logs, explains its findings, and may propose a response plan. A person approves every action that changes the system.

The design reflects a lesson from writing about agent harnesses: known procedures, permissions, and evidence gathering need explicit boundaries. As skills grow, it becomes harder for the model to apply every detail consistently. For parameterized queries, we improved reliability by passing known values forward from upstream steps rather than asking the model to reconstruct them from earlier context.

## Reliability and evaluation

Today, people review the system's reasoning and tool-call traces when an investigation seems wrong. This is manageable at the current scale of three teams. The plan is to turn valid human feedback into evaluation cases that first reproduce a failure. Those cases would check that the system gathered necessary evidence with the correct parameters and that its final analysis is supported by that evidence. They would not require one exact order of tool calls unless order affects correctness.

The later lectures on tools and evaluation should help refine this approach. For now, the example shows how the [lecture's reliability questions](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=62) connect to a system used in practice.
