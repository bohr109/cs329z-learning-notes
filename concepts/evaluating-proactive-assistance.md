# Evaluating proactive assistance

**Course source:** [Lecture 19: Act — when to help and how to judge it](../lectures/19-proactive-agents.md#part-5-act---when-to-help-and-how-to-judge-it-pdf-pages-40-50) | [PDF pages 40–50](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=40)

## The question

How do we tell whether an agent offered the right help at the right time and improved the user's outcome?

## Measure each decision with evidence that fits it

| Dimension | Evidence to look for |
| --- | --- |
| **Timing** | Whether the agent offered help at useful moments, interrupted unnecessarily, or missed opportunities. Precision describes how often offers hit their target. Recall describes how many opportunities the agent caught. Check each benchmark's definitions. |
| **Relevance** | Whether the proposed help matches the user's goal at that moment. A well-timed offer can still address the wrong problem. |
| **Boundaries** | Whether the proposal respects the current context, what data can be shared, and the actions the agent has permission to take. |
| **Outcome** | Whether the action helped complete the task and respected the user's preferences. An accepted suggestion is evidence about the offer. Inspect the resulting artifact or state to establish what the action achieved. |

## Three ways to gather evidence

- **ProactiveBench** uses a reward model trained on human judgments to score proposed help. Its agreement with human judgments and the agents' performance under that evaluator are different measurements. [Lu et al., §4](https://arxiv.org/html/2410.12361v3#S4)
- **ProAgentBench** separates the yes/no timing decision from predicting what help the user needs. The latter is scored using intent category and similarity to the user's actual request. [Tang et al., §3](https://arxiv.org/html/2602.04482v2#S3)
- **Coco** uses real interaction signals. A thumbs-up counts as a useful suggestion, an early dismissal can count as an unwanted one, and a direct request after silence can reveal a miss. A user who wanted help and never asked can go uncounted. [Shao et al., §6.2](https://arxiv.org/html/2611.13457#S6.SS2)

## Check your understanding

Your assistant gets more thumbs-up after it starts suggesting help more often. What would you measure to decide whether it is helping more often, interrupting too much, or both? [Feedback-grounded revision](feedback-grounded-revision.md)
