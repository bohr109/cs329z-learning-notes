# Mixed-initiative interaction and interruption timing

**Course source:** [Lecture 19: Mixed-initiative systems](../lectures/19-proactive-agents.md#when-is-the-evidence-strong-enough-to-help) | [PDF pages 12–13](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=12) and [page 27](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=27)

## The question

When should an agent stay quiet, ask a question, offer help, or act?

## Weigh the benefit of helping against the cost of getting it wrong

In a **mixed-initiative** system, either the user or the system can start an interaction. Horvitz's example compares the expected value of acting and waiting as the system becomes more confident that a user has a particular goal. GUMBO applies a similar idea to suggestions. It estimates how likely the suggestion is to help, then weighs the benefit of useful help, the cost of an unwanted interruption, and the cost of missing a chance to help. [Horvitz's paper](https://www.microsoft.com/en-us/research/publication/principles-mixed-initiative-user-interfaces/) · [Lecture 19: GUMBO's decision rule](../lectures/19-proactive-agents.md#gumbo-decides-whether-a-suggestion-is-worth-an-interruption)

The same confidence can justify different choices. An alert minutes before a meeting can be worth showing immediately. An uncertain reminder with no deadline may be better held until the user is free. Confidence about the user's goal, the value of a suggestion right now, and permission to carry out the action are separate judgments.

## Practical extension

A calendar assistant sees a conflict. It can stay quiet if the conflict is likely to resolve on its own, ask which meeting has priority, or offer to draft a rescheduling message. Sending the message requires a separate authorization check. [Tool interfaces and execution boundaries](tool-interfaces-and-execution-boundaries.md) · [Evaluating proactive assistance](evaluating-proactive-assistance.md)

## Check your understanding

How would your decision change if both meetings start in five minutes? What would you still check before sending a message?
