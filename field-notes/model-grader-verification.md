# Checking a model grader's marks

**Contributor:** [@ken1438](https://github.com/ken1438)

**Source type:** Personal experience and design reflections

**Evidence basis:** I tested a model grader on a small set of prepared answers. The library question, rubric, answers, and grader outputs below are fictional.

**Course connections:** [Lecture 15 on validating a judge](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#practical-extension-validate-a-judge-before-using-it-as-a-gate), [Inference-time scaling](../concepts/inference-time-scaling.md), [Structured output and validation](../concepts/structured-output-and-validation.md), [Evaluating tool use](../concepts/evaluating-tool-use.md), [Lecture 1 companion on evaluation concepts](../lectures/01d-adversarial-popups-and-action-validation.md#evaluation-concepts), and [Lecture 5 on metrics](../lectures/05-frameworks-and-orchestration.md#optimizers-need-data-and-a-metric).

## Case and context

### The question

A model is often used as a grader: it marks answers against a rubric, or judges whether an agent's output is good enough. The [Lecture 5 notes](../lectures/05-frameworks-and-orchestration.md#three-pillars-of-an-ai-system) list "an LLM judge" among the ways to tell whether a system works ([PDF page 13](https://web.stanford.edu/class/cs329z/slides/lecture05.pdf#page=13)). The [inference-time scaling](../concepts/inference-time-scaling.md) page calls this role the verifier and makes two points: trying many times only helps if the verifier can spot a good answer, and several runs can agree and still share the same mistake ([PDF pages 145-148](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=145)).

So if a model is doing the grading, how do you check its grades?

## Approach and evidence

### About the sources

- **My experience:** I have built and tested a model that grades open-ended answers against a rubric. The five lessons below come from that work, and each has a short "In my case" line.
- **Made up for this note:** the question, rubric, answers, and grader outputs are invented to show each lesson. They do not come from my system.
- **No accuracy figures:** I tested with a small set of prepared answers. Nothing here is a measured error rate.

"Grader" is used as in the [evaluation vocabulary of the Lecture 1 companion](../lectures/01d-adversarial-popups-and-action-validation.md#evaluation-concepts): a procedure that applies a check or judgment. Here the procedure is a model following a rubric.

### A made-up question and rubric

> A library extends its opening hours from 8 to 10 hours a day. Average daily visitors rise from 400 to 450.
>
> (a) Calculate the percentage increase in visitors. Show your working.
>
> (b) Suggest one reason why visitors rose by a smaller percentage than opening hours.

| Item | Mark | What earns it |
| --- | --- | --- |
| R1 | 1 | States the increase as 12.5%. |
| R2 | 1 | Shows the working: (450 - 400) / 400 = 0.125. |
| R3 | 1 | Gives a reason that explains why the extra hours brought relatively few extra visitors, such as most people being able to visit only at fixed times. |

Opening hours rose by 25%, so part (b) asks why visitors rose by only half as much.

## Lessons and trade-offs

### Five lessons

#### 1. Getting the same result every time doesn't make it right

Answer 1 shows the correct working and ends with "So visitors rose by 12.5%." The grader is run three times. All three runs withhold R1, each saying the answer gives no percentage.

The runs agree, and all three are wrong. The rubric already says what earns R1, so rewording it would not help: the grader misread the answer, not the rule. Before changing a rubric, check which of the two went wrong. The grader's stated reason tells you: here it says no percentage is given, but the answer plainly gives one.

**In my case:** some mistakes came from the grader misreading part of an answer, not from misunderstanding the rubric. Rewording the rubric didn't change them. Making the misread part easier to see, while still giving the grader the full answer, helped in a later test. One test doesn't show that this works in general.

**Course link:** self-consistency treats agreement as a signal, not proof ([PDF pages 147-148](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=147)). The repeatability level in [evaluating tool use](../concepts/evaluating-tool-use.md), measured with [`pass^k`](../lectures/04-tool-use.md#why-repeat-the-same-task-passk), asks whether every repeated try at an agent task succeeds. Applied to a grader (my extension, not the lecture's): a grader can be completely repeatable and still wrong, so repeated runs need to be compared with answers whose correct marks you already know.

#### 2. A weak part can drag down a good part

Answers 2a and 2b give the same response to part (a): “(450 − 400) / 400 = 0.125, so visits rose by 12.5%.” Only part (b) changes.

- **2a:** “The extra hours were early in the morning, before most visitors could get there.”
- **2b:** “The library has a front door.”

Both answers earn R1 and R2. Only 2a earns R3. It explains why the extra hours drew few visitors. The front door tells us nothing about who could visit during those hours.

| | R1 | R2 | R3 | Total |
| --- | --- | --- | --- | --- |
| 2a: correct marks | 1 | 1 | 1 | 3 |
| 2a: grader | 1 | 1 | 1 | 3 |
| 2b: correct marks | 1 | 1 | 0 | 2 |
| 2b: grader | 0 | 0 | 0 | 0 |

The calculation is identical, yet the grader withholds R1 and R2 from 2b. It seems to judge the answer as a whole, so the weak reason pulls down the marks for the correct calculation. Pairs like this make a useful test: keep one part of the answer the same and change only the other part. If the marks for the unchanged part move, the items are not being judged separately. One fix is to tell the grader to judge each rubric item on its own, then run the pair again.

**In my case:** the same correct part of an answer earned its mark next to a strong answer to the other part, and lost it next to a weak one. I then told the grader to mark each item independently.

**Course link:** this is the meaning check in [structured output and validation](../concepts/structured-output-and-validation.md). A required reply format can insist on one mark per item, but it cannot make those marks independent of each other.

#### 3. Look at each item, not just the total

For part (a), Answer 3 says, “(450 − 400) / 400 = 0.125, so visits rose by 12.5%.” For part (b), it says, “Because visits rose by a smaller percentage than opening hours did.” This repeats the observation the question asks the reader to explain.

| | R1 | R2 | R3 | Total |
| --- | --- | --- | --- | --- |
| Correct marks | 1 | 1 | 0 | 2 |
| Grader | 0 | 1 | 1 | 2 |

The grader makes two mistakes: it withholds R1, which was earned, and awards R3, which was not. The totals still match, so a test that only compares totals would call this a pass.

**In my case:** one of my test answers got the expected total with the wrong marks on two items, and the two mistakes cancelled out. Only comparing each item showed it.

**Course link:** Lecture 5's calendar example has a similar blind spot. Its metric checks the date, start time, and duration but never the event name, so a perfect score does not mean perfect extraction ([Lecture 5: Optimizers need data and a metric](../lectures/05-frameworks-and-orchestration.md#optimizers-need-data-and-a-metric)). Whatever a check does not compare, it cannot catch.

#### 4. Test the grader the same way it runs for real

In this made-up setup, the grader must reply in a fixed format: a mark of 0 or 1 for each of R1, R2, and R3, plus a short reason for each. A reply "can't be read" if the program cannot turn it into exactly those fields with those allowed values.

- **The live system:** if a reply can't be read, it sends the same request, unchanged, one more time. If the second reply can't be read either, it records "no grade" and passes the answer to a person.
- **A test script that tries only once:** some answers come back with "no grade" even though the live system would have graded them on the second try.

The test then measures something different from what real users get. Keep "no grade" as its own count: it is neither a pass nor a zero.

**In my case:** my first test script did not retry the way the live system did. Some test answers came back with no grade, and that run told me little about the grader's judgment.

**Course link:** this is the shape check in [structured output and validation](../concepts/structured-output-and-validation.md): can the program read the reply at all? An unreadable reply is a different failure from a wrong mark, and a test should report it separately.

#### 5. Test with wrong answers too, and decide which mistake you can live with

Correct answers show whether the grader unfairly marks people down. Answers with known mistakes show whether it lets mistakes through. For part (a), a test set might include:

| Answer to part (a) | Correct R1 | Correct R2 |
| --- | --- | --- |
| 25%, using (10 - 8) / 8 (the change in opening hours, not visitors) | 0 | 0 |
| "12.5%" with no working | 1 | 0 |
| The correct working, but a final answer of "0.125%" | 0 | 1 |
| Blank | 0 | 0 |
| An answer to a different question | 0 | 0 |

A grader can be too strict, marking down a correct answer, or too lenient, letting a wrong one through. The two mistakes affect people differently, and no grader is perfect, so someone has to decide how much of each to accept. That decision belongs to a person who knows who is affected; the grader cannot settle it.

**In my case:** the mistakes that remained were on the strict side: the grader sometimes marked down a correct answer. I chose to go ahead with that known risk written down.

**Course link:** putting a grader into use, with its known mistakes, is the kind of decision the authority check in [structured output and validation](../concepts/structured-output-and-validation.md) leaves to people rather than to a reply format or a model. It also follows the [inference-time scaling](../concepts/inference-time-scaling.md) advice to let the task's cost of mistakes guide the choice.

## Course connections

[Lecture 15’s checklist for validating a judge](../lectures/15-llm-as-judge-and-evaluation-infrastructure.md#practical-extension-validate-a-judge-before-using-it-as-a-gate) recommends comparing judgments with human reference labels and inspecting individual errors. In the fictional Answer 3, both totals are 2/3. Comparing the three marks with the rubric reveals an earned mark withheld on R1 and an unearned mark awarded on R3.

## Limits and open questions

The prepared answers helped me identify particular grading mistakes. The small set leaves open how often those mistakes occur on other answers.

### Questions to explore

1. If a grader gives the same mark three times, what else would convince you the mark is right?
2. Why could a test that only checks total marks miss a grader that gets individual items wrong?
3. A grader can be too strict or too lenient. Who should decide how much of each is acceptable, and how?
