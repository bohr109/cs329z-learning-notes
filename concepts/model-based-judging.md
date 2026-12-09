# Model-based judging

**Course source:** [Lecture 15: LM-as-a-judge](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#part-3-lm-as-a-judge-pdf-pages-24-68) | [PDF pages 24-68](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=24)

## The question

How can a model assess answers, preferences, or agent actions, and what does its score mean?

## Specify the judgment before choosing a model

A model judge receives criteria and evidence, then produces an assessment. A **rubric** states the criteria and how ratings correspond to them. The model's ability to generate fluent feedback does not establish that its assessment is correct.

| Format | Question | Important limit |
| --- | --- | --- |
| Pointwise | How well does one response meet the rubric? | A numeric rating is not automatically a probability of correctness. |
| Pairwise | Which of two responses is better, or are they tied? | The better candidate can still fail the task. |
| Reference-guided | How does the candidate compare with a supplied reference? | The reference can be incomplete or unsuitable; this format can accompany pointwise or pairwise grading. |
| Assertion-based | Does the output satisfy a specified statement? | The judge needs evidence for that statement. |

A model assessing response wording is not checking database state unless the relevant state evidence is available. Start with [grader design and evidence](grader-design-and-evidence.md) to choose what the judge should inspect.

## Different scoring mechanisms are not interchangeable

The lecture uses G-Eval and GPTScore to distinguish two mechanisms:

- **Rating-based scoring:** G-Eval generates evaluation steps, requests a rating, and uses probabilities of rating tokens to refine the score. The distribution is over ratings, not over whether the task truly succeeded.
- **Candidate-likelihood scoring:** GPTScore scores how probable the candidate text is under an instruction describing the task and desired quality. It does not simply generate a rating token.

The [lecture walkthrough](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#phase-1-nlp-metrics-pdf-pages-26-35) explains both. A favorable model probability remains a proxy to validate against the quality we intended to measure.

## Prompting a judge and training a judge are different

Some systems prompt a general model with a rubric. Others train an evaluator on examples of judgments or human preferences. A **reward model** predicts a score used to approximate preference; it need not generate a critique.

The score can serve two roles:

- **Evaluation:** compare or report behavior.
- **Optimization:** supply feedback or reward that changes a policy or reusable system.

Training the reward model and optimizing the policy with its scores are separate steps. Prometheus illustrates specialized rubric-based evaluator training; InstructGPT illustrates demonstrations, reward-model training, and policy optimization. The detailed studies remain in [Lecture 15's preference section](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#phase-2-human-preferences-pdf-pages-36-53). See [rewards and relative advantages](rewards-and-relative-advantages.md) for the training signal and [reward hacking](reward-hacking-and-proxy-objectives.md) for its limits.

## An agent judge can gather evidence

Screenshot-based judges assess recorded observations. Agent-as-a-Judge adds tools for locating files, searching, and inspecting a workspace or trajectory. This changes the evidence-gathering process, not the requirement to validate the final verdict.

**Practical extension:** A report evaluator that sees only the final message can judge that message. Reading the saved report enables artifact checks; accessing its source data enables comparison with the underlying records. Even then, missed files or incorrect interpretation can produce a wrong verdict. Tool access does not itself establish complete verification.

## Read the result with its validation method

Spearman correlation measures ranking association; Pearson correlation measures linear association between scores; verdict agreement counts matching labels. None is interchangeable with agent task success or proof that each judgment is correct. See [judge biases and validation](judge-biases-and-validation.md) and [evaluation uncertainty and cost](evaluation-uncertainty-and-cost.md).

## Check your understanding

How does probability over G-Eval rating tokens differ from GPTScore's candidate likelihood? What changes when a judge can inspect files, and what remains unverified even if it returns a detailed rationale?
