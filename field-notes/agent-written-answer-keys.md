# An agent wrote 655 exercises: which answers could its own tests confirm?

**Contributor:** [@onedaydayy](https://github.com/onedaydayy)

**Source type:** Personal experience; experiment or comparison.

**Evidence basis:** My own project, PyFlow, an interactive Python tutor that Claude Code built from my written specification on 2026-10-27. The project is local and not published. Counts come from its content files and test code as of 2026-11-08; quotations come from the build session's transcript and from the brief the agent wrote for its helper agents. The checks on 2026-11-08 were AI-assisted: scripted checks of all 37 find-the-bug and 13 modify exercises, a random sample of 50 stored answers and explanations judged separately by two Claude auditors (every flagged item re-checked by running the code), a small test of one proposed fix on two refactoring tasks, and the fixes I then made in PyFlow. This is one project and one sample, not an error-rate estimate.

**Course connections:** [Lecture 8: Failure taxonomy](../lectures/08-multi-agent-systems.md#a-taxonomy-locate-the-failure-before-proposing-a-fix); [Lecture 10: Verifiers](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#verifiers); [Lecture 12: CodeMidas](../lectures/12-data-selection-and-quality.md#codemidas-validate-generated-coding-environments-by-running-them); [Verifiable tasks and environment synthesis](../concepts/verifiable-tasks-and-environment-synthesis.md#validate-acceptance-criteria-and-execution-controls); [Structured output and validation](../concepts/structured-output-and-validation.md#three-distinct-checks); [Synthetic demonstrations and data provenance](../concepts/synthetic-demonstrations-and-data-provenance.md#track-the-origin-of-each-field).

## Case and context

### What the agent built

PyFlow teaches Python by running a student's program in the browser and replaying it step by step. I wrote a long specification and gave it to Claude Code, which built the app in one session, including its tests. Its report says it wrote the engine, the interface and four modules itself, while helper agents wrote the other modules and the glossary in parallel, "then checked by the automated content tests and a spot-check for common technical misstatements." More lessons were added later that day. The project now has 20 modules, 85 lessons, 655 exercises and 191 exam model answers.

My specification asked for verified program behavior: "Use actual Python execution traces or deterministic traces verified against Python," and "Verify all important scenarios against actual Python 3 behavior." It also asked for "focused validation of the execution engine and essential user workflows," and for "test results, and clearly identified limitations." It did not say how the exercises' answer keys should be checked.

### How the agent divided the work

The agent wrote a shared brief for five helper agents that worked in parallel: two wrote glossary terms and three wrote modules. One of the three passed three of its modules to further parallel copies and, in its own report, "spot-checked their levels and callouts for accuracy." The brief handled three kinds of requirement in different ways:

- **Format was enforced by a test.** Each helper had to run the content test, which the brief described as "structure + exercises checked against real traces", and reply with "the exact test command output summary." A passing test was how a helper showed it was done.
- **Checkable answers were required by design.** "At least 3 must be trace-derived types": every lesson needed at least three exercises whose answers the app computes from the run.
- **Correctness was asked for in prose.** "Be technically exact. Things that must never be misstated:" opened a list of rules, such as "`range` stop is exclusive" and "assignment binds names (never copies)." The only automated check against that list came at the end: the regular-expression search described below.

The brief's description of the test was true for computed exercises. For stored answers the same test checked only format, so a helper could follow the brief, pass every test and still store a wrong answer.

### What the agent reported

The final report began: "Every test passes, including a full run in headless Chrome over all 82 lessons and all their exercises." It also named the answers that did not depend on anyone's writing:

> **Answers you can trust:** for output, condition, next-line, iteration-count, trace-table and type exercises, the answer is computed from the real run, not written by hand.

Its limitations covered sandboxing, step granularity, object lifetime, offline use and progress storage. They did not say how the other exercise types' answers were checked. Every statement in the report was accurate. This note asks what those statements, taken together, established about the answers a student would see.

## Approach and evidence

### Two ways an answer is produced

With Claude Code, I read the app's grading code and the content test as they were before the fixes described below, then counted exercises by type.

| How the correct answer is produced | Exercise types | Count | What the content test checks |
| --- | --- | --- | --- |
| Computed from the program's actual run when the student checks an answer | predict-output (198), predict-next-line (79), predict-condition (48), predict-type (39), count-iterations (38), trace-table (19) | 421 | The referenced line, condition, loop, or variable really occurs when the program runs. |
| Stored, written with the content | multiple choice (73), true/false (56), find-the-bug (37), identify-the-term (29), explain-why (26), modify (13) | 234 | The stored answer has the right shape. |
| Stored model answers | exam questions | 191 | The question and the answer are not empty. |

Two exercises from the same lesson show the difference. Both ask about a type:

```json
{"id": "type-total", "type": "predict-type", "example": "m02/numbers.py", "var": "total", "line": 3,
 "explain": ["`apples` is an int and `price` is a float. ..."]}

{"id": "mcq-div", "type": "mcq", "prompt": "What is `type(8 / 4)`?",
 "options": ["`int`", "`float`", "`bool`", "`complex`"], "answer": 1,
 "explain": ["`/` is true division and always returns a float: ..."]}
```

*Two records from PyFlow's lesson file, with their explanations shortened.*

The first has no answer field. When a student answers, the app runs `m02/numbers.py` and reads the type that `total` actually has after line 3. The second stores its answer as the number 1, an index into its options, and the content test checks only that 1 points to an existing option. Its explanation is one of the three that the spot-check below found imprecise.

For the computed types there is no stored answer that could be wrong: the app compares the student's answer with what the trace recorded. For the stored types, the content test checks shape only. A multiple-choice answer passes if its index points to an existing option, a true/false answer if it is a boolean, a find-the-bug line if it falls inside the file, and, before the fixes below, a modify exercise if it had an expected output. Explain-why exercises are self-graded: the student compares their answer with a stored model answer.

```python
elif t == "mcq":
    self.assertTrue(0 <= ex["answer"] < len(ex["options"]), "%s: answer index" % where)
elif t == "true-false":
    self.assertIsInstance(ex["answer"], bool, where)
elif t == "find-bug":
    self.assertTrue(1 <= ex["bugLine"] <= n, "%s: bugLine out of range" % where)
```

*A shortened excerpt from the content test.*

One more layer has no check at all. Every one of the 655 exercises carries a hand-written explanation, shown after the student answers, including the 421 whose answers are computed. A computed answer can appear next to an explanation that nothing compared with the run.

### What the other checks covered

- The headless-browser check opens every lesson and renders every exercise. It fails on a JavaScript error, or when a computed exercise points at something that never runs. It does not answer any exercise.
- The "spot-check for common technical misstatements" was a search with 10 regular expressions for well-known misconceptions, seven of them from the brief's list, such as describing `range` as including its stop value. The transcript lists its 16 matches: they state the rule, sometimes in simplified form, describe the misconception as a mistake, or offer it as a wrong option in a multiple-choice question. The session's next step was its final report.

So "every test passes" established correct answers for the 421 computed exercises and a valid format for the rest.

### My spot-check

On 2026-11-08 I checked the stored answers, using Claude Code to write and run the checks.

**Scripted checks of every find-the-bug and modify exercise:**

- **Find-the-bug (37):** in all 37, the buggy and fixed programs behave differently in CPython. In 34, the stored bug line is a line the fix changes. In the other 3, the fix inserts a missing statement, and the prompt asks the student to click the line just before where it belongs; the stored line matches.
- **Modify (13):** no exercise stored a reference solution, so the expected outputs had never been produced by running working code. A solution written to each goal reproduced all 13 expected outputs. In 2 refactoring tasks, the unchanged starting code already printed the expected output, so the check passed before the student changed anything. Their goals: "Rewrite the loop as a `for` loop (no index variable) that prints the same total for `size = 8`." and "Replace the whole `if`/`elif`/`else` ladder with a dictionary and one `.get()` call, keeping the output the same for `day = "sun"`."

**A judged sample of 50 stored answers and explanations.** I drew a random sample with a fixed seed (329): 12 multiple-choice, 10 true/false, 5 identify-the-term, 5 explain-why and 10 exam answers, plus the explanations of 8 computed exercises. Each item came with its program and that program's real output. Two Claude auditors judged every item separately and ran Python to test each claim about behavior.

| Result | Items |
| --- | --- |
| Stored answer wrong | 0 |
| Answer right, but the explanation imprecise or overstated | 3 |
| Correct | 47 |

The three explanations:

- "`/` is true division and always returns a float." This holds for integers and floats, but `(3+4j) / 2` is complex, and the same lesson teaches complex numbers.
- A polymorphism example says rectangles, squares and triangles each answer "with its own implementation", but `Square` defines no `area` method and inherits `Rectangle`'s.
- A true/false explanation says a method call "involves an extra attribute lookup, so it is, if anything, very slightly slower". The bytecode shows the method lookup replacing the function's name lookup rather than adding one, and in a small timing on Python 3.15.2 a deposit method took 53 ns against 74 ns for the same function on a dictionary. The answer itself, that rewriting a program with classes does not make it faster, is right.

The auditors agreed on every answer key. Both flagged the polymorphism explanation; each flagged one of the other two and noted the remaining one as a minor point.

The scripted checks took about 4 seconds to run. Each auditor took about 11 minutes, and 140,000 to 160,000 tokens, for its 50 items.

### Testing one proposed fix

At the time, PyFlow checked a modify exercise by running the student's code once and comparing its output with the stored one. For the two refactoring tasks, I compared that check with two others:

- **A structure check** parses the code. For the loop task it requires a `for` loop that neither loops over `range()` nor indexes the list, and no `while` loop. For the dictionary task it requires a dictionary, exactly one `.get()` call and no `if`.
- **More inputs:** the code runs again with other starting values (`size` of 1, 5, 8 and 10; five values of `day`), and each output is compared with a reference solution's.

I tried each check on the starting code, a correct refactor and wrong refactors written to probe the checks.

| Task | Submission | Current output check | Structure check | More inputs |
| --- | --- | --- | --- | --- |
| Loop | Starting code (`while` loop with an index) | passes | rejects | passes |
| Loop | Correct refactor | passes | passes | passes |
| Loop | `for i in range(len(numbers))` with an index | passes | rejects | passes |
| Loop | `sum(numbers)` with no loop | passes | rejects | passes |
| Loop | An empty `for` loop, then `print(36)` | passes | passes | rejects |
| Dictionary | Starting code (`if`/`elif` ladder) | passes | rejects | passes |
| Dictionary | Correct refactor | passes | passes | passes |
| Dictionary | `table[day] if day in table else 0` | passes | rejects | passes |
| Dictionary | A dictionary with only the tested day | passes | passes | rejects |

Of the seven wrong submissions, the current check rejected none, the structure check five and the extra inputs two. Together they rejected all seven, and both correct refactors passed every check. Neither new check was enough alone: the extra inputs cannot see structure, and the structure check cannot see results.

### Fixing PyFlow afterwards

Later the same day I fixed what the checks found, again with Claude Code, after backing up the project:

- **The three explanations** now say only what the run supports, for example "with int or float operands it always returns a float".
- **Every modify exercise has a reference solution:** 12 new files, plus one the stack lesson already had. PyFlow's content test now runs two controls on each exercise: the solution must pass every check, and the unchanged starting code must fail at least one. With the new checks removed from the two refactoring tasks, the second control fails on both, so the original problem would now stop the test suite.
- **The two refactoring tasks** declare structure rules and extra inputs (`size` of 1, 5 and 10; four other values of `day`). The browser grader checks the structure with Python's syntax tree, reruns the code with each input against the reference solution, and tells the student which check failed.
- **The README** now says which answers are written by hand and checked only for format.

PyFlow's 41 unit and content tests pass, 5 of them new tests that encode the experiment above. The headless-browser check also passes, and its new step submits three versions of each refactoring task in the real app. The unchanged code is rejected for its structure ("It should use a `for` loop."), the shortcut for its result ("with size = 1 your program prints 36 where a reference solution prints 1"), and the correct refactor is accepted.

## Lessons and trade-offs

### A pass means different things for different answers

The report was accurate, and it even named the six types whose answers are computed. What "every test passes" did not show me was that, for the other 234 exercises and the 191 model answers, passing meant only a valid format. I now ask of each generated artifact whether its correctness was computed from execution, checked against a reference, or checked only for shape. A test report grouped that way would have shown the gap without a separate audit.

### The test became the helpers' definition of done

The brief made a passing content test the helpers' finish line. Whatever the test checked, every helper had to get right. Whatever it did not check depended on the brief's wording and on each helper's care, and the final report could still say that every test passed. In my sample that care held, since no stored answer was wrong, but nothing in the process would have stopped a wrong one. When one agent writes the tests and directs other agents to produce content that passes them, I would review the test as part of the brief, as carefully as the instructions.

### Computing answers from the run is the design worth keeping

The 421 computed answers cannot drift from their programs, even when a lesson's code changes. In the sample, the stored answers were right, so this case is not about an agent writing bad keys. The point is that nothing would have caught a bad one. A stored answer is only as good as whoever wrote it, and it does not change when the program does.

Answers that can be run are also the cheapest to check. The scripted checks of the 50 find-the-bug and modify exercises took seconds, while judging 50 other stored items took each auditor about 11 minutes.

### An output check cannot see the change it asks for

The two refactoring tasks ask for a different structure with the same output. An output check passes the starting code, a correct refactor and any other program that prints the right result. The requirement that mattered, the structure, had no check. On these two tasks, a structure check plus a few more inputs closed that gap, and PyFlow now uses both.

### What I changed, and what is still open

- **Done:** a reference solution for every modify exercise, with both controls in the content test.
- **Done:** structure rules and extra inputs for the two refactoring tasks.
- **Open:** where a multiple-choice or true/false question is about a program's behavior, compute its key from the run, as the six computed types already do.
- **Open:** generate the factual part of an explanation from the trace, and keep the hand-written part to the reasoning.
- **Open:** report test results grouped by how each answer's correctness is established. The README now describes the groups; the test output does not show them yet.

## Course connections

- [Lecture 8's failure taxonomy](../lectures/08-multi-agent-systems.md#a-taxonomy-locate-the-failure-before-proposing-a-fix), from Cemri et al.'s study of multi-agent traces, lists "No or Incomplete Verification" among its task-verification failures ([PDF page 72](https://web.stanford.edu/class/cs329z/slides/lecture08.pdf#page=72)). PyFlow's build fits that row for its stored answers: the main agent accepted its helpers' work on a test that checked their format.
- [Lecture 10's verifier slide](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#verifiers) asks for a "1-1 MAPPING TO REQUIREMENTS IN THE INSTRUCTION" ([PDF page 49](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=49)). In its [practical extension](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#practical-extension-verifier-errors-as-a-confusion-matrix), the Lecture 10 note reads a requirement with no check as one that lets "incomplete work pass, a false positive." The two refactoring tasks fit that reading: the requirement to use a dictionary has no check, so the unchanged program passes. The [solution slide](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#solution) gives a task's solution the purpose of "DEBUGGING YOUR VERIFIER AND ENVIRONMENT" ([PDF page 53](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=53)). PyFlow's modify exercises had no solution to play that role until I added them; in the refactoring tasks, the reference solution is what lets the extra inputs catch a wrong result.
- [Lecture 12's CodeMidas](../lectures/12-data-selection-and-quality.md#codemidas-validate-generated-coding-environments-by-running-them) keeps a generated task only if its starting code fails twice and its reference solution passes four times ([PDF page 22](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=22)). My modify check ran a similar pair of controls once each, and the starting-code control is the one that caught the two refactoring tasks. PyFlow's content test now runs both controls on every modify exercise. [APIGen](../lectures/12-data-selection-and-quality.md#apigen-automate-several-different-checks) checks generated calls for format, then execution, then whether the result matches the request ([PDF page 19](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf#page=19)). For most stored answers, PyFlow's content test still stops at the first of these; for modify exercises it now also runs the reference solution. [Verifiable tasks and environment synthesis](../concepts/verifiable-tasks-and-environment-synthesis.md#validate-acceptance-criteria-and-execution-controls) collects these checks.
- [Structured output and validation](../concepts/structured-output-and-validation.md#three-distinct-checks) separates a shape check (can the program parse it, and does it satisfy the schema?) from a meaning check, and notes that "A numeric field can have the right type but the wrong value." A stored multiple-choice answer is such a field: the content test checks its shape, and only a meaning check, such as my spot-check, can tell whether 1 is the right option.
- The table in [synthetic demonstrations and data provenance](../concepts/synthetic-demonstrations-and-data-provenance.md#track-the-origin-of-each-field) separates content "generated during execution" from content "synthesized offline", which it describes as "a generated candidate demonstration, not proof of live success." A single PyFlow exercise can hold both: an answer computed from the run and an explanation written without running anything.

These links are my reading. The lectures discuss training data, benchmark tasks and multi-agent traces, not teaching material.

### Related field notes

- [Gates that keep coding agents from grading their own work](agent-pipeline-verification-gates.md) asks "how to stop an agent from being the judge of its own output" in a chain of coding agents. In PyFlow, the agent that wrote the test also briefed the helpers whose work it judged, so the question was also what that test covered.
- [When an agent verified the plan, but the media artifact was wrong](agent-video-artifact-validation.md) found that its checks "were answering narrower questions than the task required." PyFlow's content test did the same for stored answers, and the brief made that narrower test the helpers' definition of done.

## Limits and open questions

- This is one project built in one session. The report I quote predates later additions: it counted 82 lessons and 622 exercises, against 85 and 655 now.
- The brief and the transcript show what the helpers were told and what they reported, not every step they took.
- The judged sample is 50 of 796 items: the 184 stored answers of the four types without scripted checks, the 191 exam answers and the explanations of the 421 computed exercises. Finding no wrong answer key in it does not show that none exist.
- Both auditors, and the Claude Code session that ran my scripted checks, come from the same model family as the agent that wrote the content, so their agreement is not independent evidence. The [inference-time scaling](../concepts/inference-time-scaling.md#more-agents-and-correlated-answers) page notes that "Several matching answers can share one unsupported assumption." Claims about program behavior were also tested by running Python, which does not share that weakness.
- The test of the proposed fix covers two tasks and nine submissions that I wrote to probe the checks, not real student work. A structure check tests only the structure it names.
- The fixes were tested by PyFlow's own tests and browser check, which were also written with Claude Code. No student has used the new grader yet.
- The checks ran on CPython 3.15.2, and some on 3.11.9; the app runs CPython 3.14 in the browser. The timing comparison may differ there.
- What is the cheapest dependable check for answers that cannot be computed, such as which term names a construct? A second model, a button that lets students report a wrong answer and a person reviewing a small sample would each catch different errors.
