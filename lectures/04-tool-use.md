# Lecture 4: Tool Use

**Course material:** [Lecture 4 slides][lecture-slides] | [Course schedule](https://cs329z.stanford.edu/)

Slide links below use PDF page numbers. This note covers five parts: why tools help, how models learn to call them, how tool use scales, standard interfaces, and evaluation.

## Part 1: From RAG to tools (PDF pages 4-20)

### What RAG still cannot guarantee

Lecture 3 described how to retrieve evidence and use it in an answer. Lecture 4 begins by grouping the remaining problems into three places where a RAG system can fail ([PDF pages 4 and 13](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=4)):

| Where the problem occurs | Examples from the slides | Question to ask |
| --- | --- | --- |
| **Retrieval** | The needed passage is missed, the index is stale, or the search exposes material the user should not access. | Did the right, current, permitted evidence reach the reader? |
| **Reading** | A relevant fact is buried in a long context, nearby irrelevant text distracts the model, or sources conflict. | Did the model use the evidence correctly? |
| **The loop** | An early error affects later choices, the system lacks a stopping rule, or retrieved text tries to redirect its behavior. | Did the system know when to continue, stop, or reject an instruction from a source? |

Adding more documents does not solve all three problems. Three experiments in the slides show why.

**Position experiment ([PDF pages 5-6](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=5))**

- **Setup:** One passage contains the answer; the rest are related distractors. Each question gets 10, 20, or 30 passages (about 2K, 4K, or 6K tokens), and the answer passage is moved to different positions (x-axis on page 6).
- **Question:** When the answer is guaranteed to be in the context, do its position and the surrounding distractors affect whether the model uses it?
- **Result:** Two baselines frame the curves: with no documents (closed-book), the best model, GPT-3.5-Turbo, scores about 56%; with only the answer passage (oracle), it scores about 88.5%. With distractors added, accuracy is highest when the answer passage is near the beginning or end of the context and drops when it is in the middle. In the 20- and 30-document settings, GPT-3.5-Turbo's worst position scores below the closed-book baseline. Extended-context versions of the models perform nearly the same as their standard versions ([Liu et al., 2023](https://arxiv.org/abs/2307.03172)).
- **[PDF page 4](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=4) issues (practical extension):** Reader-side — Lost in the middle, Distraction.

**Retrieval-count experiment ([PDF page 7](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=7))**

- **Setup:** A retriever (Contriever) returns the top *k* passages for each question, with *k* from 5 to 50 (x-axis). The yellow line is retriever recall; the other lines are the models' answer accuracy.
- **Question:** If the system retrieves more passages, does answer accuracy keep improving?
- **Result:** Retriever recall keeps rising as *k* grows, but answer performance for the plotted models levels off after roughly 10-20 passages; the paper reports only about 1-1.5% more from going beyond 20 ([Liu et al., 2023](https://arxiv.org/abs/2307.03172)). These are results for those experimental setups, not a universal rule to retrieve a particular number of documents.
- **[PDF page 4](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=4) issues (practical extension):** Retrieval-side — Recall ceiling; Reader-side — Lost in the middle, Distraction.

**Needle-in-a-haystack test ([PDF pages 11-12](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=11))**

- **Setup:** One fact is placed at different depths in the document (y-axis) across context lengths of 1K-200K tokens for Claude 2.1 and 1K-128K for GPT-4 (x-axis). Green cells mean the model retrieved the fact.
- **Question:** If a fact fits within the context window, will the model find and use it?
- **Result:** Claude 2.1's accuracy fell as context length grew. GPT-4's began to degrade at large context lengths when the fact was placed 10-50% of the way into the document. Fitting a fact into the context window does not ensure the model will use it.
- **Practical extension:** Anthropic later reported that Claude 2.1's misses partly reflected a reluctance to answer from an out-of-place sentence, which it traced to training against unsupported answers; adding one sentence to the start of the model's response raised accuracy from 27% to 98% ([Anthropic](https://claude.com/resources/articles/claude-2-1-prompting)).
- **[PDF page 4](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=4) issues (practical extension):** Reader-side — Lost in the middle.

The [citation slide (PDF page 9)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=9) adds another warning. An answer can look fluent and useful while its generated citations do not consistently support it. Check both whether the cited source exists and whether the cited passage supports the specific claim. See [retrieval evaluation and answer grounding](../concepts/retrieval-evaluation-and-grounding.md) for that distinction.

### Why give a model tools?

Tools extend a model at three different boundaries ([PDF page 17](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=17)):

| Limitation | Tool examples | What the tool contributes |
| --- | --- | --- |
| The model may be unreliable at exact or large computations. | Calculator, code interpreter, symbolic solver | An executable operation whose result can be checked. |
| The answer depends on information the model was not trained on. | Search, internal retrieval, live API | Current, long-tail, or private evidence. |
| The task requires access to something outside the model. | Database query, browser, clock, sensor | A way to observe or act on an external system. |

The [task-complexity chart (PDF page 16)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=16) illustrates why asking a model to do every calculation or multi-step deduction in text can be brittle as problem size grows. A tool does not make the whole agent automatically correct: it can still choose the wrong tool, supply wrong arguments, or misread a valid result. Later parts of this lecture examine those failures.

Retrieval is itself one kind of tool use. The move from RAG to tools is an expansion of what the system can do, not a choice between searching and calling tools.

### What happens in a tool call?

The lecture describes an LM-used tool as an external program exposed through a function interface: the model generates a call and its arguments, the program runs outside the model, and its result comes back ([PDF page 18](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=18)). The [scenario table (PDF page 19)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=19) includes knowledge access, computation, interaction with the world, non-textual tasks, and specialized models.

For the [calculator example (PDF page 20)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=20):

1. The user asks for `17,423 * 892`.
2. The model requests a calculator call with that expression. The surrounding application executes it and returns `15,541,316`.
3. The model uses the returned value in its answer.

The model's request is not the execution itself. The surrounding application decides which tools are available and passes their results back. In a more constrained [workflow](../concepts/workflows-vs-agents.md), code can choose the call and let the model interpret the result; who chooses the call is a separate design decision.

### What to carry forward

- More retrieved text can improve the chance of finding evidence without improving the model's ability to use it.
- Tools provide computations, information, and actions outside the model, but the call and its result still need to be checked.
- Distinguish the model's proposed call from the application's execution of that call.

**Learning check:** If an agent needs today's exchange rate and then must calculate a total, which two tool capabilities does it need? What could still go wrong even if both tools return valid results?

## Part 2: Learning to call tools (PDF pages 22-35)

Part 1 showed the shape of a tool call. This part asks how a model can learn **which tool to request, when to request it, what arguments to supply, and how to use the result**. The lecture uses two research approaches, Toolformer and ToolkenGPT. They are ways to train tool-use behavior, not a requirement that every application let the model choose every call.

### Toolformer: keep calls that help

[Toolformer (PDF pages 22-28)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=22) starts with ordinary text and a small number of examples for each API. It then creates training data through three steps:

1. **Propose candidate calls.** At possible positions in the text, the model samples API calls and arguments. In the slides' example, it considers asking a Q&A tool what Pittsburgh is also known as.
2. **Execute them.** The APIs return actual results. The Pittsburgh question returns "Steel City"; another candidate question returns "United States."
3. **Filter by usefulness.** Compare how well the model predicts the *real continuation* with the result against predicting it without that result. Keep a call when its returned information helps enough, then fine-tune on the retained examples.

The [method diagram (PDF page 24)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=24) follows those three steps through to the augmented training data.

#### How are loss and usefulness calculated?

Toolformer already has the actual continuation from its training text. At each next token, it checks the probability the model assigned to the *correct* token given the text before it. The token's loss is `-log(probability of the correct token)`: a higher probability gives a lower loss. The [filtering formula (PDF page 27)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=27) combines weighted token losses over the following text. No person assigns the loss values.

In the [worked example (PDF page 28)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=28), the actual continuation is "the Steel City." Toolformer calculates its loss three times, changing what the model sees beforehand:

| Context before the continuation | Loss |
| --- | ---: |
| "Pittsburgh is known as" (no call) | `2.5` |
| The same text plus the proposed Q&A call, but no answer | `2.1` |
| The same text plus the call and its answer, "Steel City" | `0.8` |

The proposed question alone may hint at the next words, even if the tool returns nothing. To measure what the *answer* adds, Toolformer compares the executed call with the better (lower-loss) of the two baselines: `min(2.5, 2.1) - 0.8 = 1.3`. This improvement is called **usefulness**. If it meets the filtering threshold, Toolformer keeps the call in its training data. A result such as "United States" does not help predict "the Steel City" and would be filtered out. Usefulness is a **training-data selection score**, not a factuality check, a safety check, or a score used to approve live actions.

The [results (PDF pages 29-31)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=29) show gains on several evaluated tasks, including fact completion, question answering, and math. The charts also show that gains vary by task and model size; they do not establish that Toolformer always beats a larger model or that tool use helps every question.

### ToolkenGPT: represent a tool as a token

[ToolkenGPT (PDF pages 32-34)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=32) gives each tool a special token, called a *toolken*, with a learned representation. As the model predicts its next token, a toolken can be selected instead of an ordinary word. That selection triggers this sequence:

1. Generation pauses and the system switches to a tool-mode prompt.
2. The model completes the tool's arguments using examples in that prompt.
3. The tool executes outside the model.
4. The returned value goes back into the context so the model can continue its answer.

For example, the [diagram (PDF page 32)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=32) shows the model selecting a `square` toolken, filling in `16`, receiving `256`, and continuing the sentence about area.

#### How does the model know when to switch?

The training examples mark where a tool call belongs. In the [training slide (PDF page 34)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=34), the ordinary text and its tool-use target are aligned:

| | Before the result | First result token | Remaining result tokens | After the result |
| --- | --- | --- | --- | --- |
| Original text | `the area is` | `2` | `5`, `6` | `square feet` |
| Training target | `the area is` | `[square]` | `[N/A]`, `[N/A]` | `square feet` |

The example tells the model to predict `[square]` **just before** the result `256` would appear. `[N/A]` means the remaining result tokens are ignored in the training loss: the tool, not the model, will supply the value. Such paired examples can come from annotated tool calls or generated demonstrations. Training adjusts the toolken's representation so it is more likely in contexts where that tool should run; the [ToolkenGPT paper](https://papers.nips.cc/paper_files/paper/2023/file/8fd1a81c882cd45f64958da6284f4a3f-Paper-Conference.pdf) specifies that the original model's parameters stay frozen.

At inference time, the model chooses its next token from both ordinary words and available toolkens ([PDF page 33](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=33)). Predicting `[square]` is the switch: the surrounding system pauses generation, asks for the argument in tool mode, runs `square(16)`, inserts `256`, and resumes. There is no separate rule in the model that first decides whether to switch, and the prediction can be wrong.

The [comparison (PDF page 35)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=35) reports ToolkenGPT results on math and function-calling tasks and plots performance as the number of available tools grows. These are benchmark results for the paper's setup, not a guarantee that adding more tools will preserve accuracy in another system.

### Compare the two approaches

| | Toolformer | ToolkenGPT |
| --- | --- | --- |
| How tool use is learned | Generate candidate calls, run them, keep calls whose *results* help predict text, then fine-tune. | Learn a special token for each tool; predicting that token switches the model into tool mode. |
| Where arguments appear | In the sampled API call that is retained as training text. | Filled in after the toolken is selected, using the tool-mode prompt. |
| What the application still does | Executes requested tools and returns results. | Switches modes, executes the selected tool, and returns its result. |

**Builder takeaway:** Learning to request a tool and deciding whether an application should honor that request are separate concerns. If a workflow already knows which tool or query to run, that choice can remain in code; the model can focus on interpreting the returned evidence. See [workflows versus agents](../concepts/workflows-vs-agents.md) for the broader design choice.

For the reusable decisions shared by these approaches, see [learning and selecting tools](../concepts/learning-and-selecting-tools.md).

**Learning check:** A calculator call has valid arguments, but its result does not help predict the text that follows. Would Toolformer keep it as a training example? In ToolkenGPT, what happens between predicting a toolken and receiving the tool's result?

## Part 3: Scaling to many tools (PDF pages 37-45)

With thousands of available APIs, the model faces another problem: finding the relevant interface and using its real name and arguments. The slides introduce ToolLLM and Gorilla as two approaches to this scale problem. Both use training data about APIs; retrieval can also narrow the documentation shown for a particular request.

### ToolLLM: retrieve candidate APIs

The [ToolLLM diagrams (PDF pages 37-38)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=37) separate three pieces:

[![ToolBench overview: API collection and training on the left; API retrieval, repeated tool calls, and evaluation on the right](../resources/toolbench/overview.png)](../resources/toolbench/overview.png)

*ToolBench overview, reproduced without changes from [OpenBMB/ToolBench](https://github.com/OpenBMB/ToolBench/blob/d56fdd89faf8c91fa135090b212bb9057ee5cfc2/assets/overview.png) under the [Apache License 2.0](../resources/toolbench/LICENSE). Select the image to view it at full size. The lecture shows its two halves on PDF pages 37-38.*

1. **ToolBench** collects more than 16,000 real-world APIs and builds instructions and solution traces for training and evaluation.
2. **ToolLLaMA** is the LLaMA model fine-tuned on those tool-use traces.
3. **The API retriever** recommends relevant APIs for a new instruction. ToolLLaMA then works with the retrieved candidates, potentially making multiple calls before its final answer.

The retriever matters because the model need not receive the entire API catalog in every prompt. This resembles [Lecture 3's retrieval pipeline](03-rag-and-agents.md): find a useful subset first, then let the model use it. It also creates a dependency: if the retriever misses the needed API, the model may never see its documentation.

### Gorilla: use documentation without blindly trusting it

The [Gorilla example (PDF pages 39-41)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=39) shows the failure mode: an API call can look plausible while naming an unsupported argument or even the wrong library. Gorilla's training set contains 1,645 API entries from Hugging Face, PyTorch Hub, and TensorFlow Hub, with fields such as names, arguments, requirements, examples, and descriptions. GPT-4 generated synthetic instruction/API pairs from those entries ([PDF page 41](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=41)).

In [retrieval-aware training (PDF page 42)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=42), the model also sees retrieved API documentation during fine-tuning. Some retrieved documents are relevant and some are not; the target answer remains the correct API call. The goal is to learn when to use the retrieved document and when to disregard a poor match. At inference, Gorilla can produce an API call from the request alone or with retrieved documentation. This matters when APIs change faster than a model can be retrained, but it does not make every retrieved document reliable.

### Check the call's structure, not just its appearance

The lecture's [AST diagram (PDF page 43)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=43) turns an API call into an *abstract syntax tree*: a structured representation of the function path and arguments. Matching that tree against the API catalog can check whether the call uses a real interface and the required arguments while allowing optional arguments to differ. In Gorilla's evaluation, calling an invented API is a **hallucination**; calling a real API incorrectly is an **error**. A call can be valid Python yet fail either check.

The [results (PDF page 44)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=44) compare both accuracy and hallucination under different retrieval settings. On the slide's GPT-retriever results, Gorilla slightly exceeds the other plotted models for Torch Hub and Hugging Face, while GPT-3.5 is slightly higher for TensorFlow Hub. Retrieval quality changes the picture, so read each chart with its API set and retriever setting rather than as a universal ranking. Structural matching is an evaluation method here, not a substitute for runtime authorization or action validation; see [structured output and validation](../concepts/structured-output-and-validation.md).

The [summary table (PDF page 45)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=45) puts the four approaches from Parts 2-3 side by side:

| Approach | How the call is represented | What is trained | Reported tool scale |
| --- | --- | --- | --- |
| Toolformer | Text containing API calls | A model fine-tuned on filtered call examples | 5 tools |
| ToolkenGPT | A special token for each tool | Tool-token embeddings | 234 tools |
| ToolLLM | ReAct-style tool-use traces | ToolLLaMA, with an API retriever alongside it | More than 16,000 APIs |
| Gorilla | API-call text or code | A model fine-tuned on instruction/API pairs, optionally with retrieved documentation | About 1,600 APIs |

These figures describe the papers' evaluated setups, not a capacity limit or a claim that one method always wins. **Learning check:** If an agent must choose from thousands of changing APIs, what does retrieving a few candidate API documents help with? What two different mistakes should be checked after the model proposes a call?

## Part 4: Standard interfaces (PDF pages 47-56)

Parts 2-3 focused on teaching models about tools. The [transition slide (PDF page 47)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=47) asks a different question: how can an application *describe and connect* tools at runtime, without training a new model for every API? The [three-interface comparison (PDF page 48)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=48) moves from REST to function calling to the Model Context Protocol (MCP).

### Three interfaces, one possible workflow

Suppose the user asks for the weather in Stanford. The interfaces can be layers of the same system:

| Layer | Example from the slides | Who uses it? |
| --- | --- | --- |
| **REST API** | `GET /v1/current?city=Stanford` returns weather data over HTTP ([PDF page 49](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=49)). | Application code talks to the weather service. |
| **Function calling** | The model proposes `get_weather` with `{"city":"Stanford"}` according to a tool schema ([PDF page 50](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=50)). | The host application checks the arguments, dispatches the call, and returns the result to the model. |
| **MCP** | A client asks a server which tools it exposes with `tools/list`, then invokes one with `tools/call` ([PDF pages 53-54](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=53)). | A host can discover and call tools supplied by compatible MCP servers. |

These are not mutually exclusive replacements. An MCP server may expose a `get_weather` tool whose implementation calls a REST API. Function calling describes the model's proposed action; neither the model's output nor the MCP request is the weather service's HTTP response. A bare REST endpoint does not itself supply a model-ready tool description, although a service *can* publish a machine-readable [OpenAPI specification](https://spec.openapis.org/oas/latest.html).

### Practical extension: make tool choices legible

The interface tells the host how to call a tool, but the model still needs to distinguish the tools it can request. In a task scheduler, `task.create` and `task.cancel` should have descriptions that say when each is appropriate, along with schemas that specify their required arguments. Consistent names can make a catalog easier to scan; the descriptions and examples must still disambiguate overlapping operations. This is a practical design consideration, not a result established by the Lecture 4 slides.

The [tool-legibility concept note](../concepts/tool-legibility.md) extends this question beyond selection: can the agent discover a capability, invoke it correctly, interpret a bounded result, recover from failure, and verify its effect? It draws on an external harness-engineering essay, not the lecture slides.

### MCP: host, client, server

In the [architecture diagram (PDF page 52)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=52), the **host** is the AI application, an **MCP client** manages a connection from that host, and an **MCP server** exposes capabilities. A host can connect to multiple local or remote servers. Servers can expose tools, resources, and prompts; this part of the lecture follows tools.

The tool flow has two steps:

1. **Discover:** `tools/list` returns available tools with names, descriptions, and input schemas ([PDF page 53](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=53)). This tells the host what arguments each tool expects.
2. **Execute:** `tools/call` names one listed tool and supplies arguments that follow its schema. The server's result goes back through the host to the model ([PDF page 54](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=54)).

The protocol standardizes discovery and invocation across compatible clients and servers. The host still decides which servers to connect to, which tools to expose to the model, and whether a proposed call should run. A schema describes input shape; it does not by itself authorize a call or prove that its values are appropriate.

### Practical extension: MCP and agent skills

An **agent skill** supplies task-specific instructions, such as when to run checks and how to interpret their results. **MCP** supplies a standard way for a host to discover and invoke capabilities exposed by a server. They answer different questions and can be combined: a skill may tell an agent how to investigate a problem while the checks are available through MCP, another tool interface, or application code. Neither a skill nor MCP alone validates a proposed action or grants permission to perform it. In the [alert-investigation system](../field-notes/alert-investigation.md), code maps each alert to a skill and handles deterministic steps; the model interprets the collected evidence.

### Wrapping a course API: two permission boundaries

The [course LMS example (PDF page 55)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=55) maps REST routes such as `GET /assignments` and `POST /grade` to MCP tools. The slide uses the LMS's OpenAPI description to create a wrapper. This illustrates reuse of an existing service interface; the route-to-tool mapping and generated names still need review, especially for a write operation like grading.

The [authentication diagram (PDF page 56)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=56) separates two credentials:

| Boundary | Credential in the slide | Question it answers |
| --- | --- | --- |
| Agent/host to MCP server (**inbound**) | `AGENT_TOKEN` | May this caller use the server? |
| MCP server to LMS REST API (**outbound**) | `LMS_TOKEN` | May the server access the LMS? |

The MCP server verifies the inbound caller; the LMS authorizes the server's outbound request. Even when both credentials are valid, an application can require separate validation or human approval before a tool such as `post_grade` changes data. That approval policy is a system-design choice, not something the interface grants automatically.

See [tool interfaces and execution boundaries](../concepts/tool-interfaces-and-execution-boundaries.md) for how these layers relate, including where agent skills fit.

**Learning check:** An agent proposes `post_grade` with a valid JSON argument object. Which component runs the call? What must be checked besides the JSON shape, and why are the inbound and outbound credentials different?

## Part 5: Evaluating tool use (PDF pages 58-68)

A valid-looking tool call is only one piece of a successful task. The final slides compare evaluations that inspect calls, longer tool-use traces, and the state left after a conversation. The [BFCL leaderboard image (PDF page 58)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=58) is a **November 2025 snapshot**, not a current ranking.

### Three benchmarks, three views of success

| Benchmark | What it puts the agent through | What it checks |
| --- | --- | --- |
| **BFCL** | Choose among functions, make single or parallel calls, abstain when none apply, and handle multi-turn or stateful tasks ([PDF pages 59-60](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=59)). | Depending on the task, compare calls with an abstract syntax tree (AST), execute a function, or inspect resulting state. |
| **ToolBench / ToolEval** | Work through instructions using a large catalog of real APIs, including single-tool and multi-tool tasks ([PDF pages 61-62](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=61)). | ToolEval estimates whether the instruction was completed and compares answer/trace quality with an automated evaluator ([ToolBench source](https://github.com/OpenBMB/ToolBench#evaluation-with-tooleval)). |
| **τ-bench** | Converse with a simulated user while using domain tools and following policies, such as an airline's reservation rules ([PDF page 63](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=63)). | Compare the final database state with an annotated goal state; repeat trials to measure consistency. |

The [BFCL examples (PDF page 60)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=60) make one easily missed skill concrete: the right response may be **no tool call**. If the user asks for multiplication but only `add(a, b)` is available, inventing `mult` or calling `add` is wrong. A separate example needs two `add` calls, so selecting the right function once would still be incomplete. BFCL also includes multi-turn and agentic evaluations, beyond its simpler call-matching cases ([BFCL paper](https://proceedings.mlr.press/v267/patil25a.html)).

ToolBench's [API hierarchy (PDF page 62)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=62) groups categories, tools, and individual APIs. Its tasks can require one API or multiple APIs in a sequence. The [ToolBench project](https://github.com/OpenBMB/ToolBench) describes ToolEval's pass-rate and preference/win-rate judgments as automated evaluations of the resulting answer or action sequence. Those judgments are useful for comparing long traces, but they are not the same as checking an independent database goal state. The slide's heading says **16k APIs** while its bullet says **6000+**; the linked project reports 16,464 APIs for its published catalog, so the exact count should be read with the dataset version in mind.

### τ-bench: did the conversation achieve the right state?

In the [airline example (PDF page 63)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=63), a user asks to change a flight. The agent reads the reservation and discovers that the fare cannot be changed. It explains the available alternative and asks the user; after the user narrows the request to cancellation, the agent calls the cancellation tool. A good evaluation must account for the **policy**, the **user's updated instruction**, and the **resulting reservation state**, not merely whether `cancel_reservation` had well-formed arguments. The original [τ-bench paper](https://arxiv.org/abs/2406.12045) primarily scores the final database state against an annotated goal; that final-state check alone does not prove that every intermediate step was safe.

### Why repeat the same task? `pass^k`

The [reliability slide (PDF pages 64-65)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=64) distinguishes two questions about `k` attempts:

- **`pass@k`:** Did *at least one* attempt succeed? This rewards finding a good result after multiple tries.
- **`pass^k`:** Did *all* `k` attempts succeed? This rewards repeatability.

For a simple illustration, suppose one task succeeds in three of four recorded runs. Choosing two of those runs gives `pass^2 = C(3,2) / C(4,2) = 3/6 = 0.5`, while `pass@2 = 1` because no pair consists of two failures. The [slide's formulas](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=64) average such estimates across tasks. A high `pass@k` can therefore coexist with unreliable behavior on any one run. The [evolution slide (PDF page 66)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=66) also shows that the τ-bench family has expanded beyond its original retail and airline setup; compare results only within a clearly named version and domain.

### Failure modes to test explicitly

The [failure-mode slide (PDF page 67)](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=67) groups mistakes by how much of the workflow they involve:

| Scope | Examples | Useful check |
| --- | --- | --- |
| **Single call** | Wrong or invented tool; made-up fields; wrong types or units. | Was this tool needed, does it exist, and are its arguments valid for this task? |
| **Multi-step chain** | Skipped prerequisite, wrong order, or repeated a failing call without recovery. | Did the trace collect required evidence and respond to errors before acting? |
| **Conversation** | Violated a policy, assumed the user's intent, or passed once but failed on a retry. | Did the agent ask when necessary, leave the correct state, and succeed repeatedly? |

### Practical extension: recovery and runtime evidence

**Recover according to the failure.** A rate limit or temporary service error may justify a bounded retry with backoff. Invalid arguments call for correction before another attempt; missing evidence calls for gathering evidence or asking a person. If a write call times out, first check whether it already changed state. Retry only when duplicate effects are prevented, for example by an idempotency key or a verified state check. Repeating the same side-effecting call blindly can turn one failure into two actions.

**Keep evidence for evaluation and approval.** Record the proposed tool and arguments, validation outcome, actual call and result, any retry, approval decision, and final state. Compare these separately: a correct final answer does not prove that the intermediate actions were permitted. A useful permission policy scales with risk: read-only checks may run automatically, while a change to an external system may require preview and human approval. These are practical implementation considerations; the benchmarks above measure particular aspects of tool use, not all runtime safeguards. See [structured output and validation](../concepts/structured-output-and-validation.md) for the distinct shape, meaning, and authority checks.

The [tool-legibility concept note](../concepts/tool-legibility.md#results-and-recovery) adds a tool-design angle: a concise result should retain the real execution status and a path to full evidence, while consequential actions need a way to inspect their postcondition.

**What to carry forward:** Choose an evaluation that matches the risk and length of the real workflow. Call-shape checks catch some errors; tool traces, policy checks, final-state checks, and repeated runs answer different questions. None should be inferred from a fluent final response alone.

See [evaluating tool use](../concepts/evaluating-tool-use.md) for a compact comparison of these checks.

**Learning check:** An agent calls a real tool with valid JSON but uses the wrong account ID, then writes a convincing summary. Which checks in this section would detect the wrong action? Would one successful rerun be enough to trust it?

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture04.pdf
