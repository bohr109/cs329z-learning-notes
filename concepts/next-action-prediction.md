# Next-action prediction

**Course source:** [Lecture 19: Predict — the next action](../lectures/19-proactive-agents.md#part-4-predict---the-next-action-pdf-pages-31-38) | [PDF pages 31–38](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=31)

## The question

How can an agent use recent and past interactions to predict what the user will do next?

## Read the prediction as a sequence of user events

The model receives a window of recent events and predicts a window of future events. An event can pair an action label with a screenshot. After three alarm snoozes, one possible prediction is another snooze, followed by dismissing the alarm and opening the phone. The window sizes determine how much recent context the model sees and how many events it is asked to predict. [Lecture 19: NAP notation](../lectures/19-proactive-agents.md#what-is-the-model-trying-to-predict)

**NAPsack** supplies examples by collecting screenshots and input events, compressing them, and using a vision-language model to label actions. Several clicks and mouse movements can become one labeled drag. **LongNAP** adds retrieval. It interprets the recent events, retrieves relevant past observations and reasoning, then predicts the next steps using both. [LongNAP paper](https://arxiv.org/html/2603.05923)

## Read the score against its target

LongNAP evaluates predictions by comparing them with what the user later did, using an LLM judge to score semantic similarity. Action labels and the judge both affect the meaning of the score. Even an accurate prediction leaves open whether assistance is wanted, which help would be useful, and whether the agent may perform the action. [Lecture 19: Prediction results](../lectures/19-proactive-agents.md#read-the-result-as-a-prediction-score) · [Mixed-initiative interaction and interruption timing](mixed-initiative-interaction-and-interruption-timing.md)

## Check your understanding

An assistant expects a user to message a collaborator after opening a review. What past behavior could support that prediction? What further evidence would justify offering to draft the message?
