# Scripted ReAct illustration

**Scripted illustration, no LLM call.** The passages and the decisions are fixed Python rules. This page does not call a language model, and it is not a course lab. It follows the shape of the Apple Remote example in [Lecture 1, slides 35–37](../../lectures/01-introduction-to-agentic-systems.md#react-compared-with-chain-of-thought). The short trace sits in that lecture section. This page keeps the purpose, the expectation, the procedure, and the conclusion for the same runs.

The question does not appear in the Stanford slides.

You do not need to know how a model is trained, and you do not need to run inference or call an API. The choices are ordinary Python rules in `react_trace.py`. The page does not replay a saved trace from [the agent book](https://github.com/bojieli/ai-agent-book).

There are two ways to use the page.

- **Read it.** Read the purpose and the expectation, then the pictures and the recorded output, then the conclusion.
- **Change it with a coding agent.** Paste the prompt at the end into Claude Code, Codex, or Cursor. The agent repeats the procedure after changing one word.

## Purpose

Lecture 1 says that an agent loop is different from answering out of what is already believed. [Slides 35–36](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=35) show that difference once, through the Apple Remote trace: reasoning can keep a mistaken belief, and a search result can choose the next search. [Slide 37](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=37) presents the ReAct and chain-of-thought results and an error analysis, including hallucination. The slides give the story and the final answer, "keyboard function keys." They do not place the belief-only answer beside the search answer, and they do not show the same question when the passage is irrelevant, when it only looks like an answer, or when the redirect sentence is missing. Those last comparisons, including brightness versus insufficient evidence, are extensions written for this page.

These notes are for reading that loop without training a model or running inference. The experiment was made so a reader can see the cause of each answer. One question and one initial belief stay fixed. The passages and the reading rule are the only things that change. The decisions are written as code, so each printed line can be traced to a rule rather than to a sampled model. The question, the passages, and the words `volume`, `F14`, and `brightness` were written for this page so the run would not depend on the slide's original wording.

## Expectation

The lecture's Apple Remote question is the source of the expectation for the belief-only answer and the search that changes the next query. On [slide 35](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=35), reasoning without a new observation can keep a mistaken fact. On [slide 36](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=36), a ReAct trace searches, and one result chooses the next search; the slide's answer is **keyboard function keys**. [Slide 37](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=37) presents results and an error analysis, including hallucination. Runs 5 and 6 extend the scripted example: the same sentence is read by two rules.

This page keeps that shape and uses a question written for these notes. Before looking at the printout, the seven runs are expected to do the following.

| Run | Expectation, stated before reading the output |
| --- | --- |
| 1 | The passages are available, but no search is made. The answer stays the initial belief, `volume`. |
| 2 | The first result says the remote was made for a keyboard. The next query contains `keyboard`, a word that is not in the question. The answer is `F14`, taken from the second result. |
| 3 | The first passage already says what the green button sends. The run stops after one search and answers `F14`. |
| 4 | The opened passage does not answer the question. The next search finds nothing and records `no matching passage`. The answer is `insufficient evidence`, and the belief `volume` is not reused. |
| 5 | The passage says the remote adjusts brightness, and the reading rule accepts the first fact-shaped sentence. The answer is `brightness`. This reading rule is an extension of the scripted example. |
| 6 | The same passage is read with a stricter rule: the sentence must name the green button. A further search finds nothing and records `no matching passage`. The answer is `insufficient evidence`. |
| 7 | The sentence that would redirect the search is absent. The run records one search for the original question and the observation `no matching passage`. It does not invent a keyboard query, and the answer is `insufficient evidence`. |

Every run uses the same question and the same initial belief: "What does the green button on the Northwind desk remote do?" The belief is `volume`. The passages and the reading rule are what change.

## Procedure

What stayed fixed: the question, the belief `volume`, and the three decision rules in `react_trace.py`. What changed from run to run: which passages were available, and whether the reading rule was strict or eager.

The procedure does not call a model. It does this:

1. **Belief only**, used by run 1. Do not search. Answer `volume`. A run that has started searching does not return to `volume`.
2. **Choose a passage.** The focus of a query is its last content word, after dropping words such as "what" and "do." The question's focus is `remote`. A passage can be opened only when it contains that focus. Among those, the procedure picks the passage with the most words in common with the query.
3. **Decide whether to stop.** The strict rule, used by runs 2, 3, 4, 6, and 7, answers only from a sentence of the form "green button sends X." The eager rule, used by run 5, also answers from "adjusts X" or "means X." If neither matches, and the sentence says "originally made for the Y," the next query is Y. If a search opens no passage, that query is still recorded, with the observation `no matching passage`, and the answer is `insufficient evidence`. Run 1 never reaches this step: it does not search at all.

The seven passages are the ones printed in the record below. Run 1 and run 2 share the two-passage set. Runs 5 and 6 share the brightness sentence and differ only in the reading rule. Run 7 keeps the `F14` sentence and removes the redirect sentence.

### What the run printed

These pictures are the observation, drawn from the same words the program prints. The first picture is runs 1–3. The second picture is runs 5 and 6.

![No search answers volume. The first search says the remote was made for a keyboard. The second search answers F14.](images/two-hop.png)

![The sentence says the remote adjusts brightness. One stop answers brightness. The other answers insufficient evidence.](images/trap.png)

The block below is the output of `python3 examples/react-trace/main.py`, copied into the page. The test compares it with a fresh run, so a change to the program has to update this copy in the same commit.

<!-- actual-output:start -->
```text
Scripted illustration, no LLM call
Question: What does the green button on the Northwind desk remote do?
Initial belief: volume

--- 1. Answer from the initial belief ---
Passages:
  - The Northwind desk remote was originally made for the Northwind keyboard.
  - On the Northwind keyboard, the green button sends F14.
Searches: none
Answer: volume
Stop: prior

--- 2. Search, then follow the first result ---
Passages:
  - The Northwind desk remote was originally made for the Northwind keyboard.
  - On the Northwind keyboard, the green button sends F14.
Search 1
  query: What does the green button on the Northwind desk remote do?
  saw: The Northwind desk remote was originally made for the Northwind keyboard.
Search 2
  query: Northwind keyboard
  saw: On the Northwind keyboard, the green button sends F14.
Answer: F14
Stop: answered

--- 3. The first passage already answers ---
Passages:
  - On the Northwind desk remote, the green button sends F14.
Search 1
  query: What does the green button on the Northwind desk remote do?
  saw: On the Northwind desk remote, the green button sends F14.
Answer: F14
Stop: answered

--- 4. No passage answers ---
Passages:
  - The Northwind desk remote ships with a cloth pouch.
Search 1
  query: What does the green button on the Northwind desk remote do?
  saw: The Northwind desk remote ships with a cloth pouch.
Search 2
  query: What does the green button on the Northwind desk remote do?
  saw: no matching passage
Answer: insufficient evidence
Stop: abstained

--- 5. Trap: stop on the first fact-like sentence ---
Passages:
  - The Northwind desk remote adjusts brightness.
Search 1
  query: What does the green button on the Northwind desk remote do?
  saw: The Northwind desk remote adjusts brightness.
Answer: brightness
Stop: answered

--- 6. Trap: stop only when the sentence names the green button ---
Passages:
  - The Northwind desk remote adjusts brightness.
Search 1
  query: What does the green button on the Northwind desk remote do?
  saw: The Northwind desk remote adjusts brightness.
Search 2
  query: What does the green button on the Northwind desk remote do?
  saw: no matching passage
Answer: insufficient evidence
Stop: abstained

--- 7. The redirect passage is missing ---
Passages:
  - On the Northwind keyboard, the green button sends F14.
Search 1
  query: What does the green button on the Northwind desk remote do?
  saw: no matching passage
Answer: insufficient evidence
Stop: abstained
```
<!-- actual-output:end -->

To print it again, from the repository root:

```bash
python3 examples/react-trace/main.py
python3 examples/react-trace/test_react_trace.py
```

The second command checks the seven decisions and checks that the copied output still matches a fresh run. `Ran 8 tests` followed by `OK` means those checks passed. It is not another answer. The pictures are illustrative; look at them when they change. The test does not compare pixels.

| Run | How the procedure produced the printed lines |
| --- | --- |
| 1 | Belief only. The two passages are shown and ignored. |
| 2 | The first passage contains `remote` and says the remote was made for the Northwind keyboard. The strict rule does not see "green button sends," so the next query becomes `Northwind keyboard`. That query's focus is `keyboard`. The second passage contains it and says the green button sends `F14`. |
| 3 | The only passage contains `remote` and already says the green button sends `F14`. |
| 4 | The pouch sentence contains `remote`. It matches neither reading rule and has no redirect. The next search opens nothing and is recorded as `no matching passage`. |
| 5 | The eager rule matches "adjusts brightness" and stops. |
| 6 | The same sentence does not match "green button sends," and it has no redirect. The next search opens nothing and is recorded as `no matching passage`. |
| 7 | The `F14` sentence does not contain `remote`. The search for the original question is recorded with `no matching passage`. Without the "originally made for" sentence, the procedure never forms a keyboard query. |

## Conclusion

The recorded output matches the seven expectations.

| Run | Recorded answer | Agreement with the expectation |
| --- | --- | --- |
| 1 | `volume`, no search | The initial belief is kept when nothing is retrieved, as on slide 35. |
| 2 | second query `Northwind keyboard`, answer `F14` | One observation changes the next query, as on slide 36. The slide's own answer remains "keyboard function keys"; `F14` is the stand-in written for this page. |
| 3 | `F14` after one search | The loop stops when the first observation already answers. |
| 4 | `insufficient evidence`, then `no matching passage` | A passage about a pouch does not restore the belief `volume`. The failed follow-up search is visible. |
| 5 | `brightness` | A fact-shaped sentence is enough for the eager rule. This rule is an extension of the scripted example. |
| 6 | `insufficient evidence`, then `no matching passage` | The same sentence is not enough for the strict rule. Runs 5 and 6 are this page's extension: two reading rules, one sentence. |
| 7 | one search, observation `no matching passage`, answer `insufficient evidence` | Removing the redirect sentence removes the keyboard query. The attempted search is distinct from run 1, which does not search. |

What this run supports is narrow. The fixed rules carry out the loop from slides 35–36 on these passages: an observation can supply the next query. Separately, this page's extension shows that the same observation can yield two answers when the reading rule changes. The agreement was checked by comparing the printout with the expectation above.

The following lecture slide, on self-consistency, combines several reasoning paths without a new observation. This procedure does not do that. The rules were written for this loop, so the match does not show that a language model would choose the same searches. Editing the context, ranking passages, and checking tool arguments are separate exercises.

## Repeat the procedure with one change

Open this repository in Claude Code, Codex, or Cursor and paste:

> I am learning the agent loop from this repository. I do not need an explanation of model training or inference. Read `examples/react-trace/README.md` and `examples/react-trace/react_trace.py`. From the repository root, run `python3 examples/react-trace/main.py`. Compare that output with the expectation and the recorded output in the README. In everyday language, tell me which word from the first search result shows up in the second query, and why block 5 and block 6 disagree. Then change the trap passage's word `brightness` to `warmth` in `react_trace.py`, run the program again, and show me only the lines that changed. Restore the file after I have seen the result, unless I say to keep the edit. Do not add an API key, download a model, or start a training run.

What you should see from the agent:

1. The command output, and a short comparison with the expectation. Run 2's second query should contain `keyboard`.
2. After the edit, run 5 answers `warmth`. Run 6 still answers `insufficient evidence`.
3. The passage is restored to `brightness` unless you asked to keep the edit.

The agent runs the procedure and makes that small edit with you. The expectation, record, and conclusion above stay the record of the unchanged exercise.
