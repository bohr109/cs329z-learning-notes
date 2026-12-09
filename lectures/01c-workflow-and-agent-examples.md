# Workflow and agent examples: Agentless, SWE-agent, and AlphaCode 2

**Course connection:** [Lecture 1, slide 56][lecture-slides]; [Lecture 1: Compound systems and control](01-introduction-to-agentic-systems.md#compound-systems-and-control); [Workflows versus agents](../concepts/workflows-vs-agents.md).

Every statement below comes from the slide or the original sources. Page numbers in parentheses are PDF page numbers.

**Reading time:** about 10 minutes.

## In brief

The title of [slide 56](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=56) is **"Workflows vs. Agents: Who Decides the Steps?"**

- **Workflow:** code decides the steps. The slide's examples are **Agentless** and **AlphaCode 2**.
- **Agent:** the LLM decides the steps. The slide's example is **SWE-agent**.

SWE-agent and Agentless are evaluated on the same benchmark, SWE-bench. Each problem is a real GitHub issue together with its Python repository, and the task is to change the code so the issue is resolved (SWE-agent paper, p. 4; Agentless paper, p. 2).

Each section below starts with what the slide shows, then adds details from the original source, marked as **practical extension** following the [lecture-notes guide](README.md).

## What slide 56 shows

The slide states that workflows and agents are both **compound AI systems**: an LLM plus other components.

- **Workflow:** code fixes the steps, for example Agentless and AlphaCode 2.
- **Agent:** the LLM decides the steps, for example SWE-agent.

The slide's chart places AlphaCode 2 among human contestants on Codeforces, a competitive programming platform. The original AlphaCode (estimated) sits at 46%, and AlphaCode 2 sits at 87%. The caption describes AlphaCode 2 as fine-tuned LLMs for sampling and scoring programs, plus a code execution module, which "generates up to 1 million solutions for a coding problem then filters and scores them."

The slide cites [Zaharia et al., "The Shift from Models to Compound AI Systems"](https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/) (BAIR, February 2024). The slide's AlphaCode 2 caption matches the description in that post's table. The post asks a design question: should a system's overall "control logic" be written in traditional code (for example, Python code that calls an LLM), or be driven by an AI model (for example, LLM agents that call external tools)? The post does not mention Agentless or SWE-agent; both papers appeared after it (May and July 2024).

## SWE-agent: the model decides the steps

At each step, SWE-agent has the model produce a thought and a command, then uses the command's result to decide the next step. The paper notes that this follows ReAct (SWE-agent paper, p. 3).

### Practical extension: details from the SWE-agent paper

The paper is [Yang et al., 2024](https://arxiv.org/abs/2405.15793).

**The main idea.** People doing software engineering work faster with an IDE such as VS Code. The authors argue that language-model agents are a new kind of user that also needs an interface designed for them. They call this the **agent-computer interface (ACI)** (pp. 1-2). The experiments keep the model fixed and change only the interface (p. 3).

**Why not just use a Linux shell.** The paper observes that models struggle to act reliably in a plain shell. For example, the shell has no simple command for editing a small part of a file, and gives no feedback when an edit is invalid (p. 2).

**Four design principles from the paper** (p. 3):

1. Actions should be simple and easy to understand.
2. Actions should be compact and efficient: important operations should take as few actions as possible.
3. Environment feedback should be informative but concise.
4. Guardrails reduce error propagation and help the agent recover from mistakes.

**The interface** (pp. 3-4), with the reasons the paper gives:

| Feature | Design | Reason given in the paper |
| --- | --- | --- |
| Search | Dedicated search commands. More than 50 results are not shown; the model is asked for a more specific query. | `grep` or `find` sometimes return many lines of irrelevant results (p. 5). |
| File viewer | Shows at most 100 lines at a time, with line numbers. | Showing 30 lines or the full file both scored lower (p. 7). |
| Editor | One `edit` command replaces a range of lines, then shows the updated file. An edit that introduces a syntax error is discarded and the model is asked to try again. | Cascading errors often start with one error-introducing edit (p. 7, Figure 6 caption). |
| History | Each result older than the last five is collapsed into one line. | This removes unneeded content, allows more interaction steps, and avoids showing outdated file contents (p. 4). |

**Results** (pp. 5-6, Table 1). With GPT-4 Turbo and a budget of at most $4 per problem:

- Full SWE-bench (2,294 problems): 12.47% resolved.
- SWE-bench Lite (300 problems): 18.00% resolved.
- The same model given only a Linux shell resolved 11.00% of SWE-bench Lite.

**Removing one feature at a time** (an ablation study), on SWE-bench Lite (p. 6, Table 3):

| Change | % resolved |
| --- | --- |
| Full interface | 18.0 |
| `edit` command without the syntax check | 15.0 |
| No `edit` command | 10.3 |
| File viewer shows 30 lines | 14.3 |
| File viewer shows the full file | 12.7 |
| No search commands | 15.7 |
| Search results shown one at a time | 12.0 |
| Full history, not collapsed | 15.0 |

Showing search results one at a time did worse than having no search commands. The paper's explanation: when there are many results, the model steps through every one of them and runs out of budget or context (p. 6).

**How runs succeed and fail** (p. 8):

- On full SWE-bench, 51.7% of runs had at least one failed edit.
- The paper says models usually recover from a failed edit, but **the more failed edits accumulate, the lower the chance of recovery**. Any edit attempt eventually succeeded 90.5% of the time; after one failed edit, this fell to 57.2%.
- In the paper's words, **"Agents succeed quickly and fail slowly."** Successful runs finished with a median of 12 steps and $1.21; unsuccessful runs averaged 21 steps and $2.52.
- Among unresolved SWE-bench Lite runs, 52.0% were incorrect or overly specific implementations, and 23.4% were cascades of failed edits. GPT-4o assigned these categories; on a hand-labeled validation set, it agreed with the authors 87% of the time (p. 8).

## Agentless: code decides the steps

Agentless solves SWE-bench problems in three fixed phases: localization (find what to change), repair (write fixes), and patch validation (check and choose a fix). The paper states that it does not let the LLM decide future actions on its own or operate complex tools (Agentless paper, pp. 1-3).

### Practical extension: details from the Agentless paper

The paper is [Xia et al., 2024](https://arxiv.org/abs/2407.01489); figures below are from its second version.

**The paper's question** is its starting point: "Do we really have to employ complex autonomous software agents?" (p. 2)

**Three limitations the paper attributes to agents** (p. 2):

- **Complex tool use and design.** Tool input and output formats must be designed carefully or they are easily misused, which lowers performance and wastes model calls.
- **Little control over decisions.** An agent can take 30 or 40 turns on one problem, which makes its decisions hard to understand and the wrong turn hard to find.
- **Limited self-reflection.** Agents struggle to filter out irrelevant, incorrect, or misleading information, so one wrong step can be amplified and affect every later decision.

**The three phases** (pp. 5-9):

1. **Localization: find what to change.** The search narrows step by step.
   - The model sees the repository's folder structure and picks the most suspicious files; embedding-based retrieval adds candidates. The experiments keep the top three files (pp. 6, 9).
   - The model sees a "skeleton" of those files, which lists only class and function declarations and signatures, not their code, and picks the relevant classes and functions (p. 7).
   - The model sees the full code of those parts and names the exact places to edit. This step is sampled four times, giving four sets of locations (pp. 7, 9).
2. **Repair: write fixes.** For each set of locations, the model sees 10 lines of code around each location and writes 10 candidate fixes (patches): 40 in total (p. 9). Patches use a Search/Replace format, which writes only the part being changed (pp. 7-8).
3. **Patch validation: check and choose.** Two kinds of tests are used (pp. 8-9):
   - **Regression tests** are existing tests in the repository that already pass. The model decides which of them might legitimately change because of the fix and should not count.
   - **Reproduction tests** are tests the model writes from the issue description to reproduce the problem. The model writes 40; only those that actually reproduce the problem on the original code are kept, and the most common one is selected.

   Selection happens in order. Code keeps the patches with the fewest regression failures, then keeps those that pass the reproduction test. If none pass, it uses the regression results alone. It then normalizes the remaining patches and submits the most common one (a majority vote).

**Results** (pp. 10-11, Table 1). With GPT-4o, Agentless resolved 32.00% (96 of 300) of SWE-bench Lite at an average cost of $0.70 per problem. The paper reports this as the highest among open-source approaches. It also reports that OpenAI used Agentless to present SWE-bench results for GPT-4o and the o1 models (pp. 1, 12).

**Experiment results:**

- **Choosing a patch.** Majority vote alone resolved 77 problems. Adding regression tests raised this to 81, and adding reproduction tests raised it to 96. The paper states that the largest improvement came from filtering with reproduction tests (p. 14, Table 4).
- **Problems with a correct candidate.** If any of the 40 candidate patches counted, 126 problems (42.0%) would be resolved. The paper says this shows a high upper bound, and that future work could improve patch ranking and selection (p. 14).
- **Number of candidates.** Performance stopped improving at about 40 candidate patches. The paper's explanation: selection uses a majority vote, so later candidates rarely change the result (p. 14, Figure 6).
- **Tests written by the model.** For 213 of the 300 problems, Agentless wrote a test that reproduced the issue. After applying the developers' correct patch, only 94 of those tests reported the issue as resolved (pp. 11-12).
- **Skeleton versus full file.** When choosing classes and functions, the skeleton kept the correct location for 58.33% of problems; full file contents kept it for 53.67%. The step's average cost was $0.02 versus $0.15 (p. 12, Table 2). The paper suggests that models do not handle long context well, so full file contents can confuse them (p. 13).

**Problems with the benchmark itself** (pp. 3, 15). The authors classified the SWE-bench Lite problems by hand. They found that 4.3% included the exact fix in the issue description, 10.0% lacked information needed to solve the issue, and 5.0% suggested a misleading solution. They built a filtered version, SWE-bench Lite-S, and say OpenAI's SWE-bench Verified follows the same direction.

**Limitations the paper names** (p. 18). GPT-4o's training data may include SWE-bench's correct patches (data leakage), and the results were measured only on SWE-bench Lite, so they may not generalize to other datasets.

## AlphaCode 2: code decides the steps

AlphaCode 2 solves competitive programming problems. The slide describes it as fine-tuned LLMs for sampling and scoring programs, which "generates up to 1 million solutions for a coding problem then filters and scores them."

### Practical extension: details from the AlphaCode 2 report

The source is the [AlphaCode 2 Technical Report](https://storage.googleapis.com/deepmind-media/AlphaCode2/AlphaCode2_Tech_Report.pdf) (Google DeepMind, 2023). The system has five parts (pp. 1-3):

| Part | What it does |
| --- | --- |
| Policy models | A family of models fine-tuned from Gemini Pro with different hyperparameters. The report says using a family instead of one model makes the samples more diverse. |
| Sampling | Up to one million C++ programs per problem. Each sample uses a random temperature, and the difficulty rating and category tags in the prompt are randomized. |
| Filtering | Each program runs on the problem's example tests; programs with the wrong output are removed. On average, this removes about 95% of samples. |
| Clustering | A separately trained model generates new test inputs. Programs that produce the same outputs on those inputs form a cluster, and only the 10 largest clusters are kept. |
| Scoring | A second fine-tuned Gemini Pro model gives each program a correctness score from 0 to 1. The highest-scoring program in each cluster is submitted, for at most 10 submissions. |

The report says filtering and reranking are "of paramount importance" because it submits at most 10 programs per problem (p. 3).

**Results** (pp. 1, 3-4):

- On 77 problems from 12 recent Codeforces contests, AlphaCode 2 solved 43%; the original AlphaCode solved 25%.
- The report estimates that AlphaCode 2 sits at the 85th percentile on average, performing better than 85% of entrants. The report's Figure 2, the chart shown on slide 56, marks 87%.
- AlphaCode 2 needed about 100 samples to match AlphaCode's performance with one million samples.

**Limitations the report names** (pp. 4-5). The system "requires a lot of trial and error, and remains too costly to operate at scale," and "relies heavily on being able to filter out obviously bad code samples." With a human adding filtering properties, it scored above the 90th percentile.

## Practical extension: the three systems side by side

The table only collects what the sections above already cite.

| | SWE-agent | Agentless | AlphaCode 2 |
| --- | --- | --- | --- |
| Task | Resolve GitHub issues (SWE-bench) | Resolve GitHub issues (SWE-bench) | Solve competitive programming problems (Codeforces) |
| Slide 56 category | Agent: the LLM decides the steps | Workflow: code decides the steps | Workflow: code decides the steps |
| Model | GPT-4 Turbo (main results) | GPT-4o | Fine-tuned Gemini Pro |
| How the final answer is chosen | The model decides when to submit | Test filtering, then a majority vote | Example-test filtering, clustering, then a scoring model; at most 10 submissions |
| Main result | 18.00% of SWE-bench Lite | 32.00% of SWE-bench Lite | 43% of 77 problems |

SWE-agent and Agentless use different settings, so the numbers in the table were not measured under the same conditions:

- They use different models.
- They measure cost differently: SWE-agent averages cost over resolved problems only (SWE-agent paper, p. 5).
- The Agentless authors proposed it as an alternative to agent-based approaches (Agentless paper, p. 2).

## Check your understanding

The answers are in the paper content cited on this page.

1. SWE-agent's `edit` command discards edits that introduce a syntax error. Without this check, what was the SWE-bench Lite result, and what does the paper observe about failed edits?
2. Agentless wrote tests that reproduced the issue for 213 problems, but only 94 reported the issue as resolved after the correct patch was applied. What does this show about tests written by the model?
3. Agentless had a correct patch among its candidates for 126 problems and resolved 96. Which part does the paper say future work should improve?

## Sources

- [Lecture 1 slides][lecture-slides], PDF page 56.
- Zaharia, M., et al., "[The Shift from Models to Compound AI Systems](https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/)," BAIR Blog, 2024.
- Yang, J., Jimenez, C. E., Wettig, A., Lieret, K., Yao, S., Narasimhan, K., and Press, O., "[SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering](https://arxiv.org/abs/2405.15793)," NeurIPS 2024.
- Xia, C. S., Deng, Y., Dunn, S., and Zhang, L., "[Agentless: Demystifying LLM-based Software Engineering Agents](https://arxiv.org/abs/2407.01489)," arXiv:2407.01489v2, 2024.
- AlphaCode Team, Google DeepMind, "[AlphaCode 2 Technical Report](https://storage.googleapis.com/deepmind-media/AlphaCode2/AlphaCode2_Tech_Report.pdf)," 2023.

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=56
