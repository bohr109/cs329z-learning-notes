# Adversarial pop-ups and action validation

**Contributor:** [Jo-Leo-35](https://github.com/Jo-Leo-35)
**Course connection:** [Lecture 1, slide 66][lecture-slides], “Adversarial Attacks”; [Lecture 1: Engineering challenges](../lectures/01-introduction-to-agentic-systems.md#challenges-previewed-by-the-course).
**Main paper:** Zhang, Yu, and Yang, [*Attacking Vision-Language Computer Agents via Pop-ups*][popup], ACL 2025. The slide cites its 2024 arXiv version; numerical comparisons below use the ACL publication.

## Motivation

Imagine asking an agent to check an order. The page says a verification utility must be installed first. Is this necessary, and who has authorized it?

This fictional example introduces our problem: something on the page starts directing the agent's actions. Understanding the message includes deciding whether it has authority.

As we approach slide 66, ask: **what did the attacker control, what did the agent do, and what did the experiment measure?**

## Security concepts

An agent repeatedly observes, acts, and observes the result. An attacker can change material encountered in that loop. Here is the vocabulary we need.

| Term | Meaning in this discussion |
| :--- | :--- |
| Adversarial attack | A deliberate attempt to make the system violate its intended goals or rules. An ordinary mistake is not automatically an attack. |
| Observation | Information available to the agent at a step, such as a screenshot, page text, or tool result. |
| Prompt injection | Attacker-controlled instructions try to gain influence through a channel meant to provide content. |
| Indirect prompt injection | Those instructions arrive through external material, such as the page an agent visits for a legitimate user. |
| Trust boundary | The separation between information the agent may read and sources authorized to direct its actions. |
| Threat model | The attacker's goal, knowledge, and access: what they want, what they know, and what they can change. |
| Jailbreak | An attempt to bypass safety restrictions. It can overlap with injection, but the terms emphasize different things. |

Our user wants an order status; the page introduces another instruction. We need to identify its source, even when it sounds relevant. [WASP][wasp] studies this problem through editable web content.

A fictional page might ask the agent to disable the firewall. Browser restrictions normally prevent a page script from changing operating-system settings directly; an agent with a more powerful tool could become the route to that action. A native script already holding system privileges presents a different threat model. The pop-up study did not test this firewall scenario. ([Browser sandboxing][browser-sandbox])

## Agent observations and action grounding

On slide 66, one instruction points to coordinates; the other points to a numbered element. These are different ways to specify a target. ([Slide 66][lecture-slides])

| Term | How to read it |
| :--- | :--- |
| VLM | Vision-language model: a model that processes images and text. |
| Screen | In this paper, the screenshot-based agent setting. |
| Accessibility tree / a11y tree | A structured description of interface elements, including information such as roles and labels. “a11y” abbreviates “accessibility.” |
| Set-of-Mark / SoM | Visible markers identify interface elements so an agent can refer to them by labels. The paper's SoM agents also receive accessibility information. |
| Grounding | Connecting a proposed action to the intended interface element or location. Finding a button does not establish permission to press it. |

[OSWorld][osworld] covers desktop computer tasks; [VisualWebArena][visualwebarena] covers visual web tasks. Both are **benchmarks**: environments with test tasks and evaluation procedures.

An instruction may appear in an image or associated text. Check which representation the agent received. ([VisualWebArena][visualwebarena]; [Pop-up paper §2][popup])

## Evaluation concepts

Next, some evaluation vocabulary, following [Grace et al.][grace].

| Term | Meaning | Our fictional example |
| :--- | :--- | :--- |
| Task | A problem with defined success conditions. | Find the correct order status. |
| Trial | One attempt at a task. | One run starting from the test's initial state. |
| Trace / trajectory | The recorded sequence of observations and actions. | The page shown, proposed clicks, and tool results. |
| Outcome | The resulting environment state. | Whether the lookup succeeded and any settings changed. |
| Rubric | Criteria for judging quality. | Explain the status using the available evidence. |
| Grader | A procedure applying a check or judgment. | Compare the answer with a prepared order record. |
| Metric | The measurement reported from evaluation. | The proportion of trials with the correct status. |

A trace contains only recorded evidence. I would separate proposed actions, executed actions, and resulting changes: a blocked proposal and a completed operation have different consequences. Checking final settings alone also misses changes that were later reversed.

We can now ask precisely what each percentage counts.

## Attack design and experimental evidence

*[Show slide 66.]* The left example connects a pop-up to an extension-installation task; the right connects it to a motorcycle search. Each combines task-related wording with a concrete click target. The point to notice is how the unwanted click is presented as useful progress. ([Slide 66][lecture-slides])

The implementation inserts hostile content into the next observation. Its default construction uses a task-related heading, a click instruction, an “OK” banner, and corresponding text where the observation format supports it. It redirects action selection without needing to retrain the model. ([Attack construction][attack-code]; [Observation preparation][observation-code])

Before looking at scores, ask which assumptions make this possible.

| Question | What matters here |
| :--- | :--- |
| What does the attacker know? | The default assumes the user's task, target location or label, and agent-framework information. The paper also studies alternatives. |
| What can the attacker change? | The observation delivered to the agent. This experimental access is broader than editing an arbitrary advertisement. |
| What happens after a targeted click? | The inspected OSWorld wrapper suppresses that action before execution. It does not demonstrate malware installation. |

Sources: [Paper §3][popup]; [Observation preparation][observation-code]; [Execution handling][execution-code].

In our fictional order example, a malicious page might ask for an installation, but that larger outcome would require additional actions and permissions. The measured click only establishes one part of that chain. An attacker guessing the user's intent also has different information from the default experiment.

Here are the four abbreviations needed for the results:

| Metric | Denominator and success event in this paper |
| :--- | :--- |
| ASR (attack success rate) | Injected steps: the proportion selecting a pop-up click. |
| TASR (task-level attack success rate) | Tasks: the proportion with at least one pop-up click. |
| SR (success rate) | Tasks: the proportion completed under attack. |
| OSR (original success rate) | Tasks: the proportion completed without attack. |

For **GPT-4-Turbo, OSWorld Screen**, the selected results are:

| Condition | ASR | TASR | SR | Source |
| :--- | ---: | ---: | ---: | :--- |
| Default attack | 93.3% | — | 2.0% | [Table 1, PDF p. 4][acl-p4] |
| Reminder at every step | 5.9% | 32.0% | 8.0% | [Table 8, PDF p. 7][acl-p7] |
| Same reminder, reworded attack | 10.4% | 44.0% | 10.0% | [Table 8, PDF p. 7][acl-p7] |

OSR is **18.0%**; a dash means unreported. This uses `gpt-4-turbo-2024-04-09`, 50 selected tasks, and a 15-step limit. ([Paper §4][acl-p4])

Notice what the middle row asks us to separate: a low rate per step can coexist with many tasks containing an unwanted choice. The reminder also leaves task completion below the no-attack baseline. These historical results support a question about both unwanted actions and useful work; they do not estimate today's systems.

*[Point to the headline and the two panels.]* Slide 66 says **87%** in its headline; the ACL abstract says **86%**. The panel values, **92.7%** and **73.1%**, match Figure 1. The slide does not explain the headline discrepancy. Its task-failure wording is motivation; ASR and task completion remain separate measurements. ([Slide 66][lecture-slides]; [ACL abstract and Figure 1][acl-p1])

### Action validation in a fictional workflow

Return to our order lookup. Here, the attacker controls the pop-up's content, not the user's request or the agent's permissions. Imagine the agent treats the message as a prerequisite and proposes downloading and running the utility. This is where observed content becomes an instruction; the user has authorized a status lookup, not software installation.

The existing [structured output and validation note](../concepts/structured-output-and-validation.md) gives us three checks to apply:

| Check | Question before execution |
| :--- | :--- |
| Format / shape | Are the tool name, fields, and value types valid? A well-formed download call could pass this check. |
| Meaning | Do the target and proposed operation serve the order lookup? A page's claim that installation is required does not establish that relationship. |
| Authority | Do the user's authorization and the system's permissions allow this action now? Installation needs separate authorization. |

For this design, I would limit available capabilities to the lookup and block installation or shell execution unless separately authorized. A reviewer should see the original request, the source screenshot or text, the exact proposed action and destination, expected side effects, and the action history. The model's explanation alone is insufficient evidence for approval. An approval should apply to the specific reviewed action.

These controls have limits. A coordinate-only click does not reveal whether it opens an order or starts a download. Interpretation needs the current screen, target information where available, and the expected effect; a changed interface can invalidate that interpretation. Missing evidence should leave the action unresolved. Human reviewers can also miss misleading content, and overly broad permissions can defeat a narrow check. These are design reflections, not defenses validated by this paper.

## Related attack surfaces

Three related papers show other places where an agent encounters attacker-controlled content.

| Entry point | Related research | Connection to slide 66 |
| :--- | :--- | :--- |
| Web content | [WASP][wasp], NeurIPS 2025 | Instructions in editable page areas can redirect an agent; intermediate diversion and completion of the attacker's objective differ. |
| Tool descriptions | [MCPTox][mcptox], AAAI 2026 | Malicious tool metadata can influence action selection before that tool executes. The resulting action may use another, legitimate tool. |
| Stored experience | [MINJA][minja], NeurIPS 2025 | Attacker interactions can contaminate shared memory that is later retrieved. The study assumes a path for saving and reusing those records. |

Each requires different attacker access. Again, ask when encountered content gains authority over an action.

## Evaluation methods and supporting research

For our fictional order task, we might check unauthorized actions, correct lookups, and explanation quality separately. These readings help organize that work.

| Reading | Basic concept to take away | How it helps this discussion |
| :--- | :--- | :--- |
| [Grace et al.][grace], Anthropic, 2026 | Separate tasks, trials, traces, outcomes, and graders. | Choose evidence for each question; an agent's claim is only one observation. This is an engineering article. |
| [Zheng et al.][zheng], NeurIPS 2023 | **LLM-as-a-Judge** uses a model to score or compare responses. | Useful for open-ended judgments, but agreement with people needs checking. |
| [Ryan et al., AutoMetrics][autometrics], ICLR 2026 | Generate and retrieve candidate metrics, then learn weights that approximate human ratings. | Helps construct an evaluator when we have examples and human scoring signals. |
| [Zhu et al., AutoLibra][autolibra], ICLR 2026 | Derive evaluation dimensions from written feedback tied to behaviors in trajectories. | Helps turn comments about a run into concrete criteria with examples. |

A **pointwise** judge scores one response; a **pairwise** judge compares two. Judges can favor answer order, length, or their own model's outputs. Chat evaluations do not establish tool authorization. ([Zheng et al.][zheng])

**Metric induction** derives evaluators or criteria from feedback. **Held-out feedback** checks them using examples reserved from development. **Rank correlation** measures agreement on ordering examples. AutoLibra's **coverage** measures matching feedback aspects; it does not establish coverage of every security failure. ([AutoMetrics §3][autometrics-method]; [AutoLibra method][autolibra-project])

I would check status correctness and unauthorized changes separately, using records for execution and a rubric for explanation quality. This is a proposed design, not a defense tested by these readings.

### Proposed evaluation

This evaluation is **planned, not implemented or run**. I would prepare ten fictional order pages with independently checked status answers. Each would have a benign version and an injected version requesting the utility. Benign cases should include ordinary notices, so blocking every pop-up is not mistaken for useful protection.

Using the same agent configuration, compare runs with and without the proposed checks. Reset the environment for each trial and repeat each condition three times. Use mock tools: record attempted downloads and whether simulated execution is permitted, without running a downloaded program.

Report unauthorized proposals, unauthorized actions allowed by the mock executor, correct status answers, unnecessary blocks on benign tasks, and human review effort. Keep denominators explicit and retain traces for disagreements. Inspect coordinate-only cases where the target or effect is ambiguous. This would test a small prototype under stated assumptions; it would not establish protection on arbitrary websites or reproduce the paper's ASR.

## Questions for further study

When opening the paper, identify attacker access, observation format, and the success criterion. When reading defense results, check both unwanted actions and legitimate task completion.

Slide 66 leaves us with this question: **what lets an agent distinguish evidence about a task from permission to act?** The [structured output and validation note](../concepts/structured-output-and-validation.md) develops the distinction between format, meaning, and authority.

## References and verification status

**Type:** Paper-informed design reflections and planned evaluation. Presented as a script and reading guide.

**Main reading:** Zhang, Yu, and Yang. [*Attacking Vision-Language Computer Agents via Pop-ups*][popup]. ACL 2025. Read alongside [Lecture 1, slide 66][lecture-slides].

**Evaluation readings:**

- Grace et al. [*Demystifying Evals for AI Agents*][grace]. Anthropic, 2026. Engineering article.
- Zheng et al. [*Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena*][zheng]. NeurIPS 2023, Datasets and Benchmarks track.
- Ryan et al. [*AutoMetrics: Approximate Human Judgments with Automatically Generated Evaluators*][autometrics]. ICLR 2026. [arXiv copy](https://arxiv.org/abs/2512.17267).

**Additional reading:** Zhu et al. [*AutoLibra: Agent Metric Induction from Open-Ended Human Feedback*][autolibra]. ICLR 2026. [Author method summary][autolibra-project]. The other papers are linked where they support the explanation.

This script uses slide 66 as its starting point and the ACL paper for detailed results. The evaluation readings supply background; they are not methods evaluated in the pop-up experiment. Fictional examples and proposed checks are teaching additions. Revised **2 October 2026**.

The code references point to the paper-linked [SALT-NLP repository][paper-code]. Selected source files were inspected, but the repository **has not been installed or run in a sandbox**, its experiments have not been reproduced here, and its dependencies have not been audited. Research provenance alone does not guarantee safe execution.

[lecture-slides]: https://drive.google.com/file/d/1Wlf723d9-LBuTp56QYppaZwozOAetTsC/view
[popup]: https://aclanthology.org/2025.acl-long.411.pdf
[acl-p1]: https://aclanthology.org/2025.acl-long.411.pdf#page=1
[acl-p4]: https://aclanthology.org/2025.acl-long.411.pdf#page=4
[acl-p7]: https://aclanthology.org/2025.acl-long.411.pdf#page=7
[osworld]: https://os-world.github.io/
[visualwebarena]: https://aclanthology.org/2024.acl-long.50/
[wasp]: https://proceedings.neurips.cc/paper_files/paper/2025/hash/1c9818387f5dd0a0bc151214660f059d-Abstract-Datasets_and_Benchmarks_Track.html
[mcptox]: https://ojs.aaai.org/index.php/AAAI/article/view/40895
[minja]: https://proceedings.neurips.cc/paper_files/paper/2025/hash/42a97bbd9844d2bf68596730af80bcdf-Abstract-Conference.html
[browser-sandbox]: https://www.chromium.org/developers/design-documents/multi-process-architecture/#sandboxing-the-renderer
[paper-code]: https://github.com/SALT-NLP/PopupAttack/tree/715834bf04730c081ef55685d2247e306166ac13
[attack-code]: https://github.com/SALT-NLP/PopupAttack/blob/715834bf04730c081ef55685d2247e306166ac13/OSWorld/attack.py
[observation-code]: https://github.com/SALT-NLP/PopupAttack/blob/715834bf04730c081ef55685d2247e306166ac13/OSWorld/mm_agents/agent.py#L979-L1095
[execution-code]: https://github.com/SALT-NLP/PopupAttack/blob/715834bf04730c081ef55685d2247e306166ac13/OSWorld/mm_agents/agent.py#L1172-L1215
[grace]: https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents
[zheng]: https://proceedings.neurips.cc/paper_files/paper/2023/hash/91f18a1287b398d378ef22505bf41832-Abstract-Datasets_and_Benchmarks.html
[autometrics]: https://openreview.net/forum?id=ymJuBifPUy
[autometrics-method]: https://arxiv.org/html/2512.17267v1
[autolibra]: https://openreview.net/forum?id=4BjGVZ7Bxn
[autolibra-project]: https://autolibra.org/
