# Black-box contract tests as an oracle when an agent rewrites a service without source code

**Contributor:** [@gotraveltoworld](https://github.com/gotraveltoworld)

**Source type:** Personal experience

**Evidence basis:** The contributor's own service rewrite with a coding agent (Claude Code), grounded in the repository's inspection wrapper scripts, isolated container test environment, observation notes, contract specification, and recorded test runs against both the legacy container images and the rewritten service. Company, service, partner, and protocol names are replaced with generic descriptions. Exact image digests, commands, and test counts are omitted so readers cannot verify those figures from this note.

**Course connections:** [Verifiable tasks and environment synthesis](../concepts/verifiable-tasks-and-environment-synthesis.md#three-components-make-an-executable-exercise); [Grader design and evidence](../concepts/grader-design-and-evidence.md#separate-criteria-evidence-and-the-grader); [Tool interfaces and execution boundaries](../concepts/tool-interfaces-and-execution-boundaries.md#separate-the-layers); [Lecture 10: Anatomy of an example task](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#anatomy-of-an-example-task); [Lecture 12: Task validity](../lectures/12-data-selection-and-quality.md#part-2-which-tasks-are-worth-training-on-pdf-pages-13-34)

## Case and context

### A rewrite with no source code

I needed to rewrite a legacy backend service whose source repository had been lost. All that remained in the artifact registry were compiled container images from the service's staging and production builds, along with a companion outbound relay image and partial operational docs that did not always match what the running service actually did.

Handing that task straight to a coding agent leaves no independent ground truth. If the agent infers requirements from incomplete docs and writes both the implementation and the tests, passing tests only show that the new code matches the agent's own assumptions.

The question this note answers is how to use a compiled container image as a behavioral oracle and turn its observable responses into a black-box verifier before letting a coding agent rewrite the service.

### Why docs and source-free guessing fail

The legacy service sat between an internal HTTP API, an external partner endpoint, and a message broker. Sending real traffic to the external partner during exploration would trigger live writes, and the legacy container images could also hold hardcoded endpoints or credentials inside startup scripts or linker flags.

To let the agent explore safely without inventing requirements, I split the work into two phases. The first phase used the legacy container images as a behavioral oracle and captured the observable behavior exercised by an isolated container test harness in a black-box contract test suite. The second phase used that frozen suite as the verifier while the agent rewrote the service.

```mermaid
flowchart LR
  IMG["Legacy container images"] --> EXT["Bounded static wrappers (secret scan, masked metadata, symbols)"]
  IMG --> HAR["Controlled container test environment (fake HTTP, broker emulator, deny proxy)"]
  EXT --> EV["Observation notes"]
  HAR --> EV
  EV --> SPEC["Contract spec (low-confidence claims split to open questions)"]
  SPEC --> SUITE["Contract test suite (target switched via CONTRACT_IMAGE)"]
  SUITE -->|"Phase 1 baseline check"| IMG
  SUITE -->|"Phase 2 acceptance gate"| NEW["Rewritten service image"]
```

## Approach and evidence

### Step 1, bounded static inspection for interface discovery

Before running any legacy container, wrapper scripts extracted the compiled service binary from each image and surfaced structural clues for black-box probing. Comparing the staging and production builds confirmed that both images carried the exact same service binary.

A secret scanner ran on the extracted binary first and printed only match counts and rule names, never matched strings. A build-metadata wrapper redacted values from embedded linker flags, printing only variable names so baked-in credentials would not enter the agent's context.

A symbol-listing script then extracted package and function names from the non-stripped binary, giving the agent a concrete map of web frameworks, broker libraries, and handler names to probe in the next step. Because this repository did not install host-level permission hooks to block direct file or image-inspect commands, keeping secrets out of the model's context relied on the wrappers masking sensitive values in their stdout and on project instructions directing the agent to inspect images only through those scripts.

### Step 2, a controlled container test environment with a deny proxy

To observe runtime behavior safely, every known external dependency was replaced inside a local container test environment controlled by the test runner.

- Configurable HTTP dependencies pointed to local recording fake servers that logged method, path, headers, query strings, and request bodies.
- The message broker pointed to a local emulator instead of cloud infrastructure.
- Container startup overrode the entrypoint directly to the binary, so legacy startup scripts could not dial external endpoints with baked-in parameters.
- Outbound network guards combined two layers. Both `HTTP_PROXY` and `HTTPS_PROXY` pointed to a recording deny proxy that returned 403 for every proxied outbound request, while container host overrides (`--add-host`) mapped known third-party hostnames to loopback so direct connections that ignored proxy variables would still fail locally instead of reaching the internet.

Together, these guards intercepted the traffic paths covered by the setup (the skipped startup script, configurable endpoints, proxy-aware HTTP and HTTPS clients, and mapped hostnames) without blocking container network egress as a whole. For HTTP and HTTPS clients that respect proxy settings, the deny proxy turned silent outbound assumptions into explicit 403 failures and logged every requested host.

Contract tests asserted that the proxy's recorded target list contained only the expected external destinations confirmed from docs and phase-one observation notes. If the legacy binary called an undocumented host over proxy-aware HTTP, the test surfaced that hostname right away.

### Step 3, observation notes, then specification, then contract tests

Every observed behavior moved through three separate artifacts before becoming a requirement for the rewrite.

First, raw findings from static wrappers and container test runs went into numbered observation notes. Second, those facts were promoted into a contract specification that linked each behavior ID to its supporting observation notes and marked its confidence level. Third, only verified behaviors became black-box assertions in the contract test suite.

Claims with low confidence, such as behaviors that could not be triggered in the test environment or paths inferred only from symbol names, went into an open-questions document. They were never encoded as test assertions, so early guesses could not harden into false requirements.

### Step 4, one verifier suite switched by `CONTRACT_IMAGE`

The contract test suite took its target container image from an environment variable (`CONTRACT_IMAGE`, with a companion variable for the relay image). In phase one, the suite ran against the legacy images until every pinned behavior passed, covering HTTP probes, payload shapes, error status codes, timeout handling, and proxy isolation.

In phase two, the agent implemented the rewritten service using Test-Driven Development and pointed `CONTRACT_IMAGE` at the newly built image. Completion required passing the frozen contract suite, new unit tests for internal modules, and byte-level comparisons between the HTTP payloads and broker messages recorded by the fake servers during legacy and rewritten runs.

Where product requirements intentionally added or changed behavior, such as request deduplication, those checks lived in a separate test group enabled by `CONTRACT_NEW=1` and were documented as explicit specification decisions. Retired integrations outside the rewrite scope were omitted from the frozen baseline from the start.

## Lessons and trade-offs

### What held

- **Compiled binaries beat stale docs as a behavioral oracle.** Running the legacy binary inside a controlled test environment surfaced real timeout behavior, header handling, and routing details that partial operational docs missed or got wrong.
- **Deny proxies and loopback host overrides catch hidden outbound dependencies.** Pointing proxy environment variables at a recording 403 proxy deterministically captures hardcoded HTTP and HTTPS calls from proxy-aware clients, while loopback host overrides block direct calls to known external domains. Clients that ignore proxy variables and dial arbitrary external IPs or unmapped domains over raw sockets would still require container network egress blocking.
- **Masking wrappers protect context when combined with workflow discipline.** Separating binary inspection behind masked wrappers let the agent discover libraries and handler maps without risking leaked secrets through normal inspection, though enforcing non-access to raw files would still require host-level file permissions or hooks.
- **Separating observations from guesses prevents fake certainty.** Putting unverified inferences into an open-questions file kept the contract test suite honest about what the legacy binary actually proved.

### The trade-off

This pattern verifies external observable contracts, not internal architecture or code quality. Because it only exercises paths that the black-box probes know how to trigger, dead code or rare branches inside the legacy binary remain outside the contract test suite unless static clues motivate dedicated probes.

Building the fake servers, broker emulator wiring, and deny proxy also adds upfront setup cost before any rewrite code is written. For a trivial script, that setup would outweigh the benefit. For a service with lost source code and real external side effects, freezing the verifier against the legacy binary first kept the agent's rewrite grounded from the start.

## Course connections

These connections are my interpretation of the course notes, not claims made by the course.

- **Environment and verifier synthesis before execution.** [Verifiable tasks and environment synthesis](../concepts/verifiable-tasks-and-environment-synthesis.md#three-components-make-an-executable-exercise) describes a runnable exercise as task instruction, environment, and verifier, notes in Lecture 10 that tests should check resulting behavior rather than how the agent produced it, and shows in Lecture 10 and Lecture 12 how a reference solution validates the environment and verifier before agent trials run. Here, phase one synthesized the containerized environment and the contract test verifier against the legacy binary as a reference artifact before phase two's rewrite task began.
- **Separating criteria, evidence, and grader.** [Grader design and evidence](../concepts/grader-design-and-evidence.md#separate-criteria-evidence-and-the-grader) distinguishes the criterion defining success from the evidence inspected during evaluation and the grader that checks it. Here, the contract specification defined the criteria, grounded in numbered phase-one observation notes while unverified guesses were isolated in an open-questions file. During test runs, the code grader (`CONTRACT_IMAGE` test suite) inspected only runtime evidence collected by the container test environment, including HTTP responses, fake-server request logs, broker emulator messages, and deny-proxy records.
- **Task validity and fair requirements.** [Lecture 12](../lectures/12-data-selection-and-quality.md#part-2-which-tasks-are-worth-training-on-pdf-pages-13-34) warns against tests that enforce unstated details. Keeping the contract suite strictly black-box over HTTP, broker messages, and proxy targets allowed the rewritten service to change internal structure while preserving external compatibility.
- **Execution boundaries across the agent host and the test container.** [Tool interfaces and execution boundaries](../concepts/tool-interfaces-and-execution-boundaries.md#separate-the-layers) separates what the model requests from what the host application permits and executes. In this workflow, the static wrapper scripts gave the coding agent a masked inspection interface, while reliance on project instructions rather than host permission hooks meant the agent harness did not forcibly block direct file reads. Once the agent triggered a test run, the container entrypoint override, loopback host mappings, and deny proxy enforced runtime controls on the covered traffic paths, skipping the legacy startup script, redirecting listed domain names to loopback, and catching outbound HTTP and HTTPS calls from proxy-aware clients, though the default Docker bridge network still did not block direct connections to unmapped hosts or raw IPs.
- **Contrast with verification gates.** [Agent pipeline verification gates](agent-pipeline-verification-gates.md) prevents a coding agent from grading its own work when a source codebase exists and separate roles write and gate the tests. This case handles the step before that, when no source codebase remains and the verifier must first be extracted from a legacy artifact.

## Limits and open questions

- **Single-case personal experience.** This note reflects one service rewrite in one stack, without a controlled comparison against rewriting directly from docs or static analysis alone.
- **Coverage depends on probe reach.** Unreached branches in the legacy binary cannot be verified by black-box contract tests alone; any behavior discovered only after deployment would require adding a regression case to the contract suite.
- **Scaling intentional divergences.** This project handled a handful of intentional changes by omitting retired integrations from the baseline suite and gating new behaviors behind `CONTRACT_NEW=1`. Across larger migrations with many evolving endpoints, what suite structure keeps intentional breaks auditable without turning the compatibility baseline into a patchwork of feature flags?
