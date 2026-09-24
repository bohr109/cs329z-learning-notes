# Lecture 1: Introduction to agentic systems

**Course material:** [Lecture 1 slides](https://cs329z.stanford.edu/static/slides/lecture01.pdf) | [Course schedule](https://cs329z.stanford.edu/)

## In brief

The opening lecture maps the territory for the rest of CS 329Z. It introduces the parts of an agent system, examples of compound systems, and the engineering challenges that appear when models act in an environment. The later lectures will examine these topics in depth.

## From agents to LLM agents

The [historical overview](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=18) starts with earlier ideas about agents that perceive an environment and act within it. The LLM era adds flexible language-based reasoning and tool use. The useful question for this course is how to turn those capabilities into systems that can carry out tasks reliably.

## The agent loop and its components

The [agent diagram](https://cs329z.stanford.edu/static/slides/lecture01.pdf#page=29) puts a model together with reasoning, memory, tools, and an environment. An agent observes a situation, chooses an action, receives a result, and may revise its next step. The loop makes tool results and environmental feedback part of the task, rather than treating the model's first answer as final.

## Compound systems and control

The lecture introduces retrieval, tool use, and MCP as ways to connect a model to information and actions outside its prompt. It also distinguishes [workflows from agents](../concepts/workflows-vs-agents.md) by who decides the steps. That choice is an engineering decision: a system can prescribe known procedures and leave particular judgments to the model.

## Challenges previewed by the course

The closing slides introduce reliability, long tasks, training, safety, and evaluation. A capable system can still use the wrong evidence, drift over many steps, or reach an unsafe outcome. The lecture suggests looking at both what the system accomplishes and how it gets there. These are questions to revisit as the course covers the individual components.

## Connection to practice

My earlier talk on agent harnesses explored the surrounding controls: context, tools, permissions, traces, and evaluation. The [alert investigation field note](../field-notes/alert-investigation.md) shows how those controls affect a system I built. It includes a current human review process and a planned feedback-to-evaluation loop. The field note is personal experience, separate from the lecture's claims.
