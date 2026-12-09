# Your first agent loop

**Practical extension, not a course lab.** This is a small program written for these notes. A local language model proposes tool calls, and the program checks and runs them. It is the loop in [Lecture 1: The agent loop](../../lectures/01-introduction-to-agentic-systems.md#the-agent-loop-and-its-components) and [Lecture 4: What happens in a tool call?](../../lectures/04-tool-use.md#what-happens-in-a-tool-call), made runnable.

Unlike the [scripted ReAct illustration](../react-trace/README.md), the decisions here come from a real model, so a run can surprise you.

## What the program does

The model gets a question and two tools:

- **`lookup_term`** reads a definition from this wiki's [glossary](../../GLOSSARY.md).
- **`calculator`** evaluates arithmetic such as `0.9 ** 3`. It accepts only numbers and `+ - * / **`, so a proposed call cannot run other code.

Each turn, the program sends the conversation to the model. If the reply proposes tool calls, the program checks each one (is the tool real, is the argument a string), runs it, and appends the result to the conversation. A bad call is not run; the error goes back to the model as the result. When the model replies without a tool call, that reply is the answer. After six turns without an answer, the program stops anyway.

The default question needs both tools: one to read what `pass^k` means, and one to do the arithmetic.

> Look up pass^k in the glossary. If an agent succeeds on a task 90% of the time and its trials are independent, what is its pass^3?

![The agent loop: the model decides, tools act, and the program feeds each result back.](../../resources/agent-loop.svg)

## Run it

You need Python 3.9 or later. No Python packages are required.

1. Install [Ollama](https://ollama.com), which runs models on your own computer.
2. Download the model, about 2 GB:

   ```sh
   ollama pull qwen2.5:3b
   ```

3. From the repository root, run the agent:

   ```sh
   python3 examples/first-agent/agent.py
   python3 examples/first-agent/agent.py "What does ReAct stand for?"
   ```

No Ollama? Print the recorded run below instead:

```sh
python3 examples/first-agent/agent.py --replay
```

## A recorded run

<!-- recorded-run:start -->
```text
Question: Look up pass^k in the glossary. If an agent succeeds on a task 90% of the time and its trials are independent, what is its pass^3?
Model:    qwen2.5:3b (Ollama, temperature 0)

Turn 1  model proposes  lookup_term({"term": "pass^k"})
        program runs    lookup_term -> pass^k: A repeated-trial metric that asks whether all k trials of the same task succeeded, rewa…
Turn 1  model proposes  calculator({"expression": "calculator.Evaluate('0.9 ** 3')"})
        program runs    calculator -> error: only numbers and + - * / ** ( ) are allowed
Turn 2  model proposes  calculator({"expression": "calculator.Evaluate('0.9 ** 3')"})
        program runs    calculator -> error: only numbers and + - * / ** ( ) are allowed
Turn 3  model proposes  calculator({"expression": "calculator.Evaluate('0.9 ** 3')"})
        program runs    calculator -> error: only numbers and + - * / ** ( ) are allowed
Turn 4  model proposes  calculator({"expression": "calculator.Evaluate('0.9 ** 3')"})
        program runs    calculator -> error: only numbers and + - * / ** ( ) are allowed
Turn 5  model proposes  calculator({"expression": "0.9 ** 3"})
        program runs    calculator -> 0.729
Turn 6  model answers   The calculation of 0.9 raised to the power of 3, which is the value of pass^3, results in 0.729. This represents the probability of success in three out of three trials.
Stopped: the model answered instead of proposing another tool call.
```
<!-- recorded-run:end -->

What happened, turn by turn:

- **Turn 1.** The model proposed two calls at once: the glossary lookup, and a calculation. It wrote the calculation before it had read the definition, so it guessed that pass^3 means 0.9 × 0.9 × 0.9. The guess was right, but the lookup did not inform it.
- **The bad expression was not run.** The model wrapped the arithmetic in code, `calculator.Evaluate('0.9 ** 3')`. The calculator accepts only numbers and operators, so the call failed and the error went back to the model.
- **Turns 2 to 4.** The model sent the same bad call three more times. The error message told it what was allowed but did not show what was wrong, and the model did not change course.
- **Turn 5.** The model sent the plain expression `0.9 ** 3` and got 0.729.
- **Turn 6.** The model answered. This was the last turn the limit allowed; one more failed call and the run would have ended with no answer.

The final answer is correct: with independent trials, pass^3 = 0.9³ = 0.729. The path there shows why the program checks calls instead of trusting them, and how a small model can repeat a mistake when the feedback does not help.

This run took about 15 seconds on an M2 Pro Mac. Three runs on the same machine gave the same output.

## Things to try

- **Ask something that needs no tool**, such as "What is 2 + 2?" or "Say hello." Does the model still call a tool?
- **Ask for a term that is not in the glossary.** What does the model do with `No glossary entry`?
- **Lower the turn limit** with `--max-turns 5`. If your run matches the recorded one, the cap ends it one turn before the answer. What should an agent report when that happens?
- **Improve the error message.** In `calculator()`, make the error quote the rejected expression and give an example, such as `0.9 ** 3`. Does the model recover sooner? Feedback written for the model is part of the tool's design.
- **Try a smaller model**, such as `qwen2.5:0.5b`, with `--model`. Watch for calls to tools that do not exist, missing arguments, or answers given without looking anything up.

## How the code maps to the loop

All of it is in [`agent.py`](agent.py), about 230 lines.

| Loop step | Code |
| --- | --- |
| The model decides | `run()` sends the conversation to `chat()`, which calls Ollama's `/api/chat` with the tool definitions in `TOOLS`. |
| The program checks the call | `run_tool()` rejects unknown tools and bad arguments before anything runs. |
| The tool acts | `lookup_term()` and `calculator()`. |
| The result comes back | The result is appended as a `tool` message, so the model sees it next turn. |
| The loop stops | When a reply has no tool call, or after `MAX_TURNS`. |

`test_agent.py` checks the tools, the checks, and the loop with a stand-in model, so it runs without Ollama:

```sh
python3 examples/first-agent/test_agent.py
```

## Limits

- A 3B model is small. It can call the wrong tool, pass a bad argument, or answer without checking. The program catches bad calls, but it cannot tell whether a final answer is right.
- Runs use temperature 0 and a fixed seed, but output can still differ across machines and Ollama versions.
- The recorded run is one run on one machine, not a measurement of how often the model succeeds.
