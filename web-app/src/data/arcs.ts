import { ArcDefinition } from '../types/dojo';

export const ARCS: ArcDefinition[] = [
  {
    id: 'arc-1',
    number: 1,
    title: 'The Rasengan Loop',
    shortTitle: 'Rasengan Loop',
    subtitle: 'Foundations, Control Flow & Agent Anatomy',
    themeColor: '#38BDF8',
    accentClass: 'text-sky-400 border-sky-500/40 bg-sky-500/10',
    xpReward: 400,
    prerequisites: [],
    mapPosition: [-6.5, 0.2, 2.2],
    lectures: [
      {
        label: 'Lecture 1: Introduction to Agentic Systems',
        path: 'lectures/01-introduction-to-agentic-systems.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture01.pdf',
      },
      {
        label: 'Lecture 1a: History of Agents',
        path: 'lectures/01a-history-of-agents.md',
      },
      {
        label: 'Lecture 1c: Agentless, SWE-agent & AlphaCode 2',
        path: 'lectures/01c-workflow-and-agent-examples.md',
      },
      {
        label: 'Lecture 2: LLMs for Builders',
        path: 'lectures/02-llms-for-builders.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture02.pdf',
      },
      {
        label: 'Lecture 2b: Inference & Training Dry Run',
        path: 'lectures/02b-inference-and-training-dry-run.md',
      },
      {
        label: 'Lecture 5: Frameworks & Orchestration',
        path: 'lectures/05-frameworks-and-orchestration.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture05.pdf',
      },
      {
        label: 'Lecture 6: Agent Design Patterns & Scaffolds',
        path: 'lectures/06-agent-design-patterns-and-scaffolds.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture06.pdf',
      },
    ],
    concepts: [
      { label: 'Workflows vs. Agents', path: 'concepts/workflows-vs-agents.md' },
      { label: 'Agent Harness Design', path: 'concepts/agent-harness-design.md' },
      { label: 'When to Decide the Next Action', path: 'concepts/when-to-decide-the-next-action.md' },
      { label: 'Durable Execution & Retries', path: 'concepts/durable-execution-and-retries.md' },
    ],
    studyGuidePaths: [
      {
        title: 'Stopping & Completion',
        anchor: 'STUDY_GUIDE.md#stopping-and-completion',
        question: 'How does an agent know when to stop?',
      },
      {
        title: 'Workflow or Model Decision',
        anchor: 'STUDY_GUIDE.md#workflow-or-model-decision',
        question: 'Which steps should code control, and which should the model decide?',
      },
    ],
    missionBriefing:
      'Every shiny agent framework boils down to one question: who chooses the next step—your code or the model? Master the loop, the stopping condition, and the harness before writing a single prompt.',
    coreQuestion:
      'When a tool returns new information, who decides what happens next—and which steps should stay deterministic code?',
    mentalModel:
      'Think of the LLM as the raw spinning chakra core, and the harness as the seal that shapes it into a Rasengan. Without bounded turns, explicit stopping criteria, and observation feedback, the spin just tears through your token budget.',
    mechanics: [
      {
        id: 'workflows-vs-agents',
        heading: '1. Workflows vs. Agents & Compound AI Systems',
        summary:
          'A workflow runs a code-defined execution graph where models supply local judgments (classify, extract, summarize). An agent hands control-flow routing to the model inside a loop bounded by the harness.',
        bullets: [
          'Proposing a tool call ≠ executing it: the model emits structured text, while host code validates arguments, enforces permissions, runs the tool, and returns the observation.',
          'Compound AI systems beat monolithic prompts by pairing models with deterministic routers, validators, retrievers, and test runners.',
          'Separate three stopping events: (a) a single model turn ending, (b) the task passing acceptance criteria, and (c) hitting a hard turn/budget cap.',
        ],
        table: {
          caption: 'Who Owns Control Flow? (CS329Z Lectures 1, 5 & 6)',
          headers: ['Pattern', 'Who Picks Next Step', 'Strength', 'Primary Failure Mode'],
          rows: [
            ['Fixed Workflow', 'Application code', 'Predictable latency, easy CI tests, low token burn', 'Brittle on genuinely open-ended tasks'],
            ['ReAct Loop', 'Model after each observation', 'Adapts dynamically to surprises & tool errors', 'Runaway loops, growing context, variable latency'],
            ['ReWOO (Plan-First)', 'Model once up front, then code', 'Parallel tool calls & fewer LLM round-trips', 'Stale plan if Step 1 reveals unexpected state'],
            ['CodeAct', 'Model emits executable Python', 'Native loops, variables & branching in 1 turn', 'High blast radius without airtight sandbox'],
          ],
        },
        callout: {
          type: 'production',
          title: 'Jiraiya Rule: Earn Your Autonomy',
          body: 'Never deploy a ReAct loop to execute a 3-step pipeline you already know at compile time. Earn every autonomous branch with real runtime uncertainty.',
        },
        repoRefs: ['lectures/01-introduction-to-agentic-systems.md', 'concepts/workflows-vs-agents.md'],
      },
      {
        id: 'patterns',
        heading: '2. ReAct, Reflexion, ReWOO & CodeAct Dynamics',
        summary:
          'All four paradigms solve the same limitation of pure Chain-of-Thought: reasoning alone cannot read live state or recover from real environment errors.',
        bullets: [
          'ReAct interleaves Thought → Action → Observation so every hypothesis collides with tool reality.',
          'Reflexion adds an outer episode loop: when a trajectory fails an evaluator, the model distills a verbal lesson into episodic memory for attempt t+1 without updating weights.',
          'In examples/first-agent/recorded_run.json, qwen2.5:3b failed calculator syntax 4 consecutive turns because the harness only returned "error: only numbers and + - * / ** ( ) are allowed" without a concrete valid example—then recovered on turn 5 with "0.9 ** 3".',
        ],
        formula: 'T_{\\text{total}} = \\sum_{t=1}^{N} \\Big( L_{\\text{prefill}}(C_t) + L_{\\text{decode}}(O_t) + L_{\\text{tool}}(A_t) \\Big)',
        formulaLabel: 'Per-episode latency budget (CS329Z Lecture 2 & 5)',
        repoRefs: [
          'lectures/01b-reflection-and-multi-agent-coordination.md',
          'lectures/06-agent-design-patterns-and-scaffolds.md',
          'examples/first-agent/recorded_run.json',
        ],
      },
    ],
    fieldDebriefs: [
      {
        title: 'Replacing a ReAct Loop with a Deterministic Workflow in Travel Support',
        repoPath: 'field-notes/choosing-fixed-workflow-over-plan-first-agent.md',
        evidenceType: 'Personal experience / pre-deployment regression suite comparison',
        whatHappened:
          'A production travel customer-service team shipped a ReAct agent whose growing traces occasionally blew past context limits and downstream API deadlines—causing users to see retry banners even when the backend eventually finished.',
        rootCause:
          'The model kept rediscovering routing steps (supported intents, worker responsibilities, human handoff triggers) that were already known before each request arrived.',
        observationVsProposal:
          'Observation: Moving to a multi-label intent classifier + deterministic parallel dispatcher roughly halved p50 and p95 latency on the same regression suite. Caveat: prompts, context projection, and orchestration changed together, so orchestration alone cannot claim the entire gain. Proposal: a plan-first ReWOO-style planner was evaluated on paper but never built.',
        fixAndLimit:
          'Code reclaimed routing, context projection, tool allowlists, and human handoff; the model kept semantic intent interpretation and response composition.',
        jiraiyaTakeaway:
          'The team still called the classifier "Planner"—don’t be fooled by component names in codebases. Inspect who actually owns the edges of the graph.',
      },
    ],
    bossName: 'Karasu of the Infinite Loop',
    bossSubtitle: 'Trials on control flow, stopping rules, and recorded_run.json forensics',
    labTitle: 'Bounded ReAct Loop (examples/first-agent)',
    labSubtitle: 'Implement safe tool validation, explicit stop states, and bounded retries in Python',
  },

  {
    id: 'arc-2',
    number: 2,
    title: 'Chakra Control & Sealing',
    shortTitle: 'Context & Memory',
    subtitle: 'Attention Budgets, Compaction & Tiered Memory',
    themeColor: '#10B981',
    accentClass: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10',
    xpReward: 450,
    prerequisites: ['arc-1'],
    mapPosition: [-2.4, 1.8, -1.6],
    lectures: [
      {
        label: 'Lecture 2: Prefill, Decode & KV Cache',
        path: 'lectures/02-llms-for-builders.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture02.pdf',
      },
      {
        label: 'Lecture 2a: Transformer Worked Example (Q/K/V)',
        path: 'lectures/02a-transformer-worked-example.md',
      },
      {
        label: 'Lecture 6: Context Management Patterns',
        path: 'lectures/06-agent-design-patterns-and-scaffolds.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture06.pdf',
      },
      {
        label: 'Lecture 7: Agent Memory Architectures',
        path: 'lectures/07-agent-memory-architectures.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture07.pdf',
      },
    ],
    concepts: [
      { label: 'Context Engineering', path: 'concepts/context-engineering.md' },
      { label: 'Attention & Usable Context', path: 'concepts/attention-and-usable-context.md' },
      { label: 'Stored History & Model Context', path: 'concepts/stored-history-and-model-context.md' },
      { label: 'Memory Updates & Forgetting', path: 'concepts/memory-updates-and-forgetting.md' },
      { label: 'Observations vs. Inferred Memories', path: 'concepts/observations-and-inferred-memories.md' },
    ],
    studyGuidePaths: [
      {
        title: 'Selective Context',
        anchor: 'STUDY_GUIDE.md#selective-context',
        question: 'How do I provide enough context without loading the whole repository?',
      },
      {
        title: 'Skill Loading & Enforcement',
        anchor: 'STUDY_GUIDE.md#skill-loading-and-enforcement',
        question: 'The rule is in a skill; why did the agent not follow it?',
      },
    ],
    missionBriefing:
      'Storing a million tokens in a vector DB means zero if the right three lines never reach the prompt—and stuffing raw stdout into every turn induces context rot. Learn to seal, mask, compact, and isolate.',
    coreQuestion:
      'What exact subset of tokens should enter the next model call, what should be compacted, and how do we prevent stale or unverified memories from poisoning future runs?',
    mentalModel:
      'Treat the context window as active chakra flow during combat—finite, expensive per turn, and fastest when unpolluted. Everything else belongs in sealed scrolls (external storage) retrieved strictly on demand.',
    mechanics: [
      {
        id: 'attention-budget',
        heading: '1. Usable Context, KV Cache & Quadratic Attention Tax',
        summary:
          'Even with 200K–1M advertised token limits, usable recall degrades as sequences lengthen ("Lost in the Middle" / context rot). Worse, uncached agent turns re-pay prefill across the entire transcript on every step.',
        bullets: [
          'Appending raw tool outputs grows prompt length quadratically across turns: total billed input tokens scale as O(N²) unless pruned or masked.',
          'Prefix caching helps ONLY when static sections (system prompt, tool schemas) sit at the very front and never mutate mid-run.',
          'Stored history ≠ model context: a file saved to disk or mentioned by name does nothing until injected into the next API payload.',
        ],
        formula: 'C_{\\text{total}}(N) \\approx \\sum_{t=1}^{N} (C_0 + t \\cdot \\bar{o}) = N C_0 + \\bar{o} \\frac{N(N+1)}{2}',
        formulaLabel: 'Raw-append cumulative input tokens across N agent turns',
        repoRefs: ['concepts/attention-and-usable-context.md', 'concepts/prefill-decode-and-kv-cache.md'],
      },
      {
        id: 'compaction',
        heading: '2. The Four Sealing Strategies',
        summary:
          'Production harnesses layer context strategies rather than picking one silver bullet.',
        bullets: [
          'Observation Masking: keep tool names and structured summaries while replacing bloated older tool payloads with concise placeholders (e.g., "[archived 4,200 tokens]").',
          'Anchored Compaction: summarize older turns into persistent sections (Goal, Verified Facts, Failed Attempts, Active Plan). Always keep failed attempts visible so the agent does not repeat them.',
          'Sub-Agent Isolation: delegate deep exploration (file search, web crawl) to a clean-window worker that returns only a 1–2K token distilled finding.',
        ],
        table: {
          caption: 'Context Management Tradeoffs (CS329Z Lectures 6 & 7)',
          headers: ['Strategy', 'Token Reduction', 'Risk', 'Best Used For'],
          rows: [
            ['Raw Append', '0%', 'Context rot, O(N²) bill, hard limit crash', 'Short 2–4 turn debugging traces'],
            ['Observation Masking', '50–80%', 'Hides detail if re-referenced later', 'Long shell/API loops with verbose stdout'],
            ['Anchored Compaction', '70–90%', 'Lossy compression drops subtle constraints', 'Multi-hour coding & research sessions'],
            ['Sub-Agent Isolation', '80–95%', 'Hand-off summary can drop critical context', 'Parallel exploration & wide repo search'],
          ],
        },
        repoRefs: ['concepts/context-engineering.md', 'concepts/stored-history-and-model-context.md'],
      },
      {
        id: 'tiered-memory',
        heading: '3. Tiered Memory & Fail-Closed Write Gates',
        summary:
          'CoALA and Lecture 7 divide memory by role—working, episodic, semantic, and procedural—because each demands different retention, attribution, and verification rules.',
        bullets: [
          'Separate direct observations ("tests failed with exit code 1") from inferred lessons ("we should bypass the delete alias"). Never promote an unverified inference to unquestioned truth.',
          'Memory write gates must fail closed: if the critic checking a candidate memory times out or emits unparseable output, do NOT default to approving the write.',
        ],
        repoRefs: ['concepts/agent-memory-types-and-representations.md', 'concepts/memory-updates-and-forgetting.md'],
      },
    ],
    fieldDebriefs: [
      {
        title: 'When the Critic Fails: Fail-Open Poisoned Long-Term Memory',
        repoPath: 'field-notes/fail-closed-memory-critic.md',
        evidenceType: 'Personal experience + 48-call local 7B experiment (examples/fail-closed-critic)',
        whatHappened:
          'An evaluator-optimizer loop gated writes to episodic memory behind a critic. To "avoid infinite loops," the wrapper defaulted to score=7, verdict=pass whenever the critic threw an exception or returned unparseable text.',
        rootCause:
          'A loop-stopping rule was disguised as a passing verdict, collapsing "infrastructure/parse failure" into "approved truth" right before the memory ADD step.',
        observationVsProposal:
          'Observation (local qwen2.5-coder:7b experiment with 1 real parse failure + 11 simulated failures via fixed-seed coin = 25% rate; 3 non-independent runs per item): fail-open approved 10/24 wrong answers vs. 5/24 for fail-closed—every extra leak came from the default on failed calls. Proposal: retry/escalation policy to avoid dropping the 7/24 correct answers rejected under fail-closed.',
        fixAndLimit:
          'Fail-closed stops default-pass poisoning, though it does NOT fix a lenient critic (the `or` rule in `verdict=="pass" or score>=6` still let 5 wrong answers through before any crash).',
        jiraiyaTakeaway:
          'A timeout is an unknown, never a thumbs-up. Treat "could not evaluate" as a distinct fourth state.',
      },
      {
        title: '74,000 Ghost Tokens: Subprocess CLI Calls Inherited Personal Config',
        repoPath: 'field-notes/cli-calls-inherit-user-config.md',
        evidenceType: 'Personal experience + A/B measurement',
        whatHappened:
          'An application invoking `claude --print` as a subprocess silently loaded ~74,000 tokens of the developer’s personal user-level configuration on every call—completely invisible in the app’s own prompt logs.',
        rootCause:
          'Inspecting only the application-constructed messages missed context injected implicitly by the host runtime environment.',
        observationVsProposal:
          'Observation: adding `--safe-mode` skipped user-level config (CLAUDE.md, skills, plugins, hooks, MCP, auto memory) and cut input tokens by ~74,000 per call (66%–84% reduction depending on prompt type). Lesson: always audit the exact wire payload sent to the model provider, not just your template string.',
        fixAndLimit:
          'Run automated harness calls in clean, explicit environment profiles with zero implicit dotfile inheritance.',
        jiraiyaTakeaway:
          'You cannot engineer a context budget you never actually measured on the wire.',
      },
    ],
    bossName: 'The Rot-Scroll Leviathan',
    bossSubtitle: 'Trials on O(N²) context growth, memory poisoning, and silent host injection',
    labTitle: 'Context Sealing & Compaction Middleware',
    labSubtitle: 'Enforce a strict token ceiling using observation masking while preserving critical task facts',
  },

  {
    id: 'arc-3',
    number: 3,
    title: 'Summoning Contracts',
    shortTitle: 'Tools, MCP & RAG',
    subtitle: 'Tool Validation, Interfaces, MCP & Agentic Retrieval',
    themeColor: '#F59E0B',
    accentClass: 'text-amber-400 border-amber-500/40 bg-amber-500/10',
    xpReward: 450,
    prerequisites: ['arc-1'],
    mapPosition: [1.9, 1.8, -1.6],
    lectures: [
      {
        label: 'Lecture 3: RAG + Agents',
        path: 'lectures/03-rag-and-agents.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture03.pdf',
      },
      {
        label: 'Lecture 3a: Marginalizing Over Passages',
        path: 'lectures/03a-rag-marginalization.md',
      },
      {
        label: 'Lecture 3b: Indexing & Contextual Retrieval',
        path: 'lectures/03b-indexing.md',
      },
      {
        label: 'Lecture 4: Tool Use & MCP',
        path: 'lectures/04-tool-use.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture04.pdf',
      },
      {
        label: 'Lecture 4a: τ²-Bench & Dual Control',
        path: 'lectures/04a-tau2-bench-dual-control.md',
      },
      {
        label: 'Lecture 18: Coding & Software Agents (ACI)',
        path: 'lectures/18-coding-and-software-agents.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture18.pdf',
      },
    ],
    concepts: [
      { label: 'Tool Interfaces & Execution Boundaries', path: 'concepts/tool-interfaces-and-execution-boundaries.md' },
      { label: 'Tool Legibility', path: 'concepts/tool-legibility.md' },
      { label: 'Structured Output & Validation', path: 'concepts/structured-output-and-validation.md' },
      { label: 'Lexical, Dense & Hybrid Retrieval', path: 'concepts/lexical-dense-and-hybrid-retrieval.md' },
      { label: 'Agentic Retrieval & Stopping', path: 'concepts/agentic-retrieval-and-stopping.md' },
    ],
    studyGuidePaths: [
      {
        title: 'Diagnosing Missing Evidence',
        anchor: 'STUDY_GUIDE.md#diagnosing-missing-evidence',
        question: 'The agent found no data: which layer failed?',
      },
      {
        title: 'Successful Calls & Wrong Outcomes',
        anchor: 'STUDY_GUIDE.md#successful-calls-and-wrong-outcomes',
        question: 'The tool call succeeded; why is the result still wrong?',
      },
    ],
    missionBriefing:
      'A Summoning Contract demands exact blood, seal, and clause. Valid JSON only proves shape—never meaning, never authorization. Build legible tools, hybrid retrieval, and strict sealing gates that reject bad calls cleanly.',
    coreQuestion:
      'Where does a tool call or retrieval query actually break between model proposal, schema check, authorization, execution, and result interpretation?',
    mentalModel:
      'Four concentric gates guard every summon: Select Tool → Build Arguments → Schema & Policy Seal → Sandboxed Execution & Explicit Error Return. Never collapse "could not read" into "nothing found."',
    mechanics: [
      {
        id: 'mcp',
        heading: '1. Three Distinct Checks & Model Context Protocol (MCP)',
        summary:
          'CS329Z separates tool invocation into shape validation, semantic correctness, and execution authority. MCP standardizes how hosts discover and invoke tools/resources—it does NOT replace authorization.',
        bullets: [
          'Shape: Is the JSON parseable and matching the schema? (Catches hallucinated params or `calculator.Evaluate(...)` strings.)',
          'Meaning: Is the value right for the user’s request? (Valid email format ≠ intended recipient.)',
          'Authority: Is this principal allowed to execute this side effect right now?',
          'Tool legibility (SWE-agent ACI): terse, unambiguous errors with a concrete valid example (e.g., "expected arithmetic expression like 0.9 ** 3") speed recovery far better than raw stack traces.',
        ],
        repoRefs: ['concepts/structured-output-and-validation.md', 'concepts/tool-legibility.md'],
      },
      {
        id: 'retrieval',
        heading: '2. BM25, Dense, Reciprocal Rank Fusion (RRF) & Agentic RAG',
        summary:
          'Lexical search nails exact error codes, identifiers, and ticket IDs; dense vectors nail paraphrases and semantic intent. Hybrid search fuses both—then reranking polishes the top-k.',
        bullets: [
          'Always separate retrieval failures by layer: (1) source absent/unreadable, (2) chunking destroyed context, (3) candidate missed, (4) reranker dropped it, (5) model ignored it.',
          'Reciprocal Rank Fusion (RRF) combines ranked lists without fragile score normalization across BM25 and cosine similarity.',
          'Agentic RAG lets the model rewrite queries, retry with different filters, and stop once evidence suffices—backed by a hard cap.',
        ],
        formula: '\\text{RRF}(d) = \\sum_{m \\in M} \\frac{w_m}{k + \\text{rank}_m(d)}',
        formulaLabel: 'Weighted Reciprocal Rank Fusion (commonly k = 60)',
        table: {
          caption: 'Retrieval Architecture Progression (CS329Z Lecture 3)',
          headers: ['Stage', 'Excels At', 'Fails On', 'Fix'],
          rows: [
            ['BM25 (Lexical)', 'Exact symbol names, IDs, flags', 'Synonyms & paraphrased concepts', 'Pair with dense embeddings'],
            ['Dense Vector', 'Conceptual similarity', 'Rare SKUs, exact error codes', 'Hybrid fusion (RRF)'],
            ['Contextual Retrieval', 'Orphaned chunks missing doc header', 'Higher ingest indexing cost', 'Prepend doc summary before embed'],
            ['Agentic RAG', 'Multi-hop & dynamic follow-up', 'Higher latency & runaway loops', 'Evidence sufficiency check + cap'],
          ],
        },
        repoRefs: ['concepts/lexical-dense-and-hybrid-retrieval.md', 'lectures/03-rag-and-agents.md'],
      },
    ],
    fieldDebriefs: [
      {
        title: 'Silent Enrichment Failures: Permission Denied Looked Like "No Logs Found"',
        repoPath: 'field-notes/silent-failures-in-a-bug-fixing-pipeline.md',
        evidenceType: 'Personal experience / production service-account diagnosis',
        whatHappened:
          'A bug-fixing pipeline looked totally healthy—no exceptions, approval cards sent, draft MRs opened—yet the coding agent kept receiving empty log context and guessing from stack traces alone.',
        rootCause:
          'A project-wide log query silently skipped storage buckets the dispatcher’s service account lacked permission to read, returning HTTP success with an empty list.',
        observationVsProposal:
          'Observation: three plausible hypotheses (bad query, ingestion lag, running too early) all matched the empty output. Querying the bucket directly as the production service account immediately threw a permission error.',
        fixAndLimit:
          'Make every upstream step emit distinct status codes: `OK_DATA`, `OK_EMPTY`, `DENIED`, `TRANSIENT_ERROR`. An agent cannot recover from an error the interface disguises as empty.',
        jiraiyaTakeaway:
          'When a tool swallows a 403 and returns `[]`, you just blinded your own scout and told him the valley was empty.',
      },
    ],
    bossName: 'Gamabunta of the Schema Seal',
    bossSubtitle: 'Trials on MCP validation, silent 403s, and hybrid RRF retrieval',
    labTitle: 'Strict MCP Tool Schema Validator & Retry Gate',
    labSubtitle: 'Validate tool calls, catch malformed args, and return actionable error feedback to repair them',
  },

  {
    id: 'arc-4',
    number: 4,
    title: 'Shadow Clone Swarms',
    shortTitle: 'Multi-Agent Swarms',
    subtitle: 'Orchestration, Isolation & Coordination Failure Taxonomies',
    themeColor: '#A855F7',
    accentClass: 'text-purple-400 border-purple-500/40 bg-purple-500/10',
    xpReward: 500,
    prerequisites: ['arc-2', 'arc-3'],
    mapPosition: [-2.4, -1.6, -1.4],
    lectures: [
      {
        label: 'Lecture 8: Multi-Agent Systems',
        path: 'lectures/08-multi-agent-systems.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture08.pdf',
      },
      {
        label: 'Lecture 1b: Multi-Agent Debate & Orchestrators',
        path: 'lectures/01b-reflection-and-multi-agent-coordination.md',
      },
    ],
    concepts: [
      { label: 'Multi-Agent Orchestration', path: 'concepts/multi-agent-orchestration.md' },
      { label: 'Agent Communication & Delegation', path: 'concepts/agent-communication-and-delegation.md' },
      { label: 'Shared State & Task Ownership', path: 'concepts/shared-state-and-task-ownership.md' },
      { label: 'Workspace Isolation & Integration', path: 'concepts/workspace-isolation-and-integration.md' },
      { label: 'Multi-Agent Coordination Failures', path: 'concepts/multi-agent-coordination-failures.md' },
    ],
    studyGuidePaths: [
      {
        title: 'Control & Authority',
        anchor: 'STUDY_GUIDE.md#control-and-authority',
        question: 'Who owns the task, the workspace, and the approval signature across a team?',
      },
    ],
    missionBriefing:
      'Every genin thinks spamming Shadow Clones solves hard missions. Veterans know clones burn 15× the chakra and collide over shared mutable state. Learn when to split, how to isolate, and why MAST systems collapse.',
    coreQuestion:
      'When does a multi-agent team beat a single strong agent—and what isolation boundaries must hold so parallel workers do not corrupt each other?',
    mentalModel:
      'Split into Shadow Clones for breadth (independent sub-tasks with clean context windows), NOT to simulate an org chart. Give every clone its own branch, its own mutable resources, and a strict task ledger.',
    mechanics: [
      {
        id: 'topologies',
        heading: '1. Four Coordination Topologies & Token Cost Reality',
        summary:
          'Single-agent loops share full context cheaply; multi-agent teams trade extra token overhead and coordination risk for parallel throughput and context isolation.',
        bullets: [
          'Orchestrator-Worker: central lead decomposes, dispatches clean-context workers, and verifies merged outputs.',
          'Peer Handoff: active worker transfers conversation ownership (great for customer routing, risky for cycles).',
          'Debate / Critique: independent stances surface blind spots—but beware sycophancy and conformity collapse.',
          'Shared Ledger (Magentic-One / G-Memory): explicit task + progress ledgers prevent clones from forgetting who owns what.',
        ],
        table: {
          caption: 'When Multi-Agent Actually Helps (Lecture 8 + Anthropic Research System)',
          headers: ['Task Shape', 'Recommended Topology', 'Why'],
          rows: [
            ['Tight sequential coding/editing', 'Single Agent (or worktree clones for disjoint files)', 'Shared implicit state drifts rapidly across handoffs'],
            ['Broad parallel research', 'Orchestrator-Worker', 'Independent clean windows prevent context saturation'],
            ['High-stakes verification', 'Independent Verifier / Separate Prompt', 'Avoids self-grading & confirmation bias'],
            ['Conflicting perspectives', 'Structured Debate + Deterministic Tie-Break', 'Forces explicit counter-evidence'],
          ],
        },
        repoRefs: ['concepts/multi-agent-orchestration.md', 'lectures/08-multi-agent-systems.md'],
      },
      {
        id: 'mast',
        heading: '2. MAST Failure Taxonomy & Workspace Isolation',
        summary:
          'UC Berkeley’s MAST study categorizes multi-agent breakdowns into System Design issues, Inter-Agent Misalignment, and Task Verification failures.',
        bullets: [
          'Disobeying role specs, silent spec drift, infinite ping-pong loops, and premature termination without verifying artifacts are the top killers.',
          'Git worktrees isolate source files, NOT shared mutable services (test databases, ports, caches, temp dirs, cloud topics).',
          'Every delegation call needs: explicit task scope, context projection (minimal slice), max recursion depth, and cycle detection.',
        ],
        repoRefs: ['concepts/multi-agent-coordination-failures.md', 'concepts/workspace-isolation-and-integration.md'],
      },
    ],
    fieldDebriefs: [
      {
        title: 'Worktrees Isolated the Code, Not the Test Database',
        repoPath: 'field-notes/worktree-test-database-isolation.md',
        evidenceType: 'Personal experience / cross-workspace interference incident',
        whatHappened:
          'Two coding agents ran inside separate Git worktrees with copied `.env` files. Task A rebuilt its database schema and seeds mid-run. Task B—whose source files were untouched—suddenly saw failures spike from 3 to 18 and its integration-test account vanish.',
        rootCause:
          'Copied config files still pointed both worktrees at the exact same local SQL Server database names in Docker.',
        observationVsProposal:
          'Observation: after allocating database pairs per task with a cleanup manifest, the recorded `test:local` run passed 780 / failed 2 baseline tests. Limit: no controlled concurrent rebuild stress test was run, and CPU/RAM remained shared.',
        fixAndLimit:
          'Match the isolation unit to the collaboration unit: separate code trees AND every mutable dependency (DBs, queues, ports, manifests) each task can rebuild or delete.',
        jiraiyaTakeaway:
          'Two Shadow Clones in separate training fields still wreck each other if they drink from the same poisoned well.',
      },
    ],
    bossName: 'Pain of the Six Drifting Clones',
    bossSubtitle: 'Trials on MAST failures, cycle bugs, shared DB collisions, and handoff drift',
    labTitle: 'Orchestrator-to-Specialist Router with Cycle Detection',
    labSubtitle: 'Enforce isolated context slices, max delegation depth, and call-stack cycle guards',
  },

  {
    id: 'arc-5',
    number: 5,
    title: 'Sage Training & Chunin Trials',
    shortTitle: 'Evals & Optimization',
    subtitle: 'pass@k vs pass^k, Judges, Sandboxes & Prompt/RL Optimization',
    themeColor: '#F43F5E',
    accentClass: 'text-rose-400 border-rose-500/40 bg-rose-500/10',
    xpReward: 550,
    prerequisites: ['arc-1', 'arc-3'],
    mapPosition: [1.9, -1.6, -1.4],
    lectures: [
      {
        label: 'Lecture 9: Optimization (DSPy, GEPA, GRPO)',
        path: 'lectures/09-optimization.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture09.pdf',
      },
      {
        label: 'Lecture 10: Terminal-Bench & Harbor',
        path: 'lectures/10-evaluating-agents-terminal-bench-and-harbor.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture10.pdf',
      },
      {
        label: 'Lecture 11: What Data Do Agents Need?',
        path: 'lectures/11-what-data-do-agents-need.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture11.pdf',
      },
      {
        label: 'Lecture 12: Data Selection & Quality',
        path: 'lectures/12-data-selection-and-quality.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture12.pdf',
      },
      {
        label: 'Lecture 13: Evaluation Fundamentals & Benchmarks',
        path: 'lectures/13-evaluation-fundamentals-and-benchmark-design.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture13.pdf',
      },
      {
        label: 'Lecture 15: LLM-as-Judge & Evaluation Infra',
        path: 'lectures/15-llm-as-judge-and-evaluation-infrastructure.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture15.pdf',
      },
    ],
    concepts: [
      { label: 'Repeated-Trial Success & Consistency', path: 'concepts/repeated-trial-success-and-consistency.md' },
      { label: 'Judge Biases & Validation', path: 'concepts/judge-biases-and-validation.md' },
      { label: 'Grader Design & Evidence', path: 'concepts/grader-design-and-evidence.md' },
      { label: 'Reflective Prompt Optimization', path: 'concepts/reflective-prompt-optimization.md' },
      { label: 'Rewards & Relative Advantages (PPO/GRPO)', path: 'concepts/rewards-and-relative-advantages.md' },
      { label: 'Reward Hacking & Proxy Objectives', path: 'concepts/reward-hacking-and-proxy-objectives.md' },
    ],
    studyGuidePaths: [
      {
        title: 'Checking an Improvement',
        anchor: 'STUDY_GUIDE.md#checking-an-improvement',
        question: 'Did my prompt or skill change actually improve behavior?',
      },
      {
        title: 'Checks and Outcomes',
        anchor: 'STUDY_GUIDE.md#checks-and-outcomes',
        question: 'Calls, checks, and actual task success—what can pass while the output is wrong?',
      },
    ],
    missionBriefing:
      'Anyone can film one lucky demo run and post a graph on social media. Production demands pass^k repeatability, tamper-proof verifier sandboxes, bias-calibrated judges, and honest optimization loops.',
    coreQuestion:
      'How do you know an agent genuinely improved—and which optimization lever (few-shot, MIPROv2, GEPA, SFT, GRPO) pays back for your exact budget and verifier?',
    mentalModel:
      'Eval truth comes from the environment’s end state inside an isolated verifier, never from the agent’s own celebration message. Measure capability with pass@k, promise reliability with pass^k.',
    mechanics: [
      {
        id: 'metrics',
        heading: '1. pass@k (Capability) vs. pass^k (Reliability)',
        summary:
          'Under independent trials with per-trial success rate p, pass@k asks if at least ONE attempt succeeds; pass^k asks if ALL k attempts succeed. Production users feel pass^k.',
        bullets: [
          'If p = 0.80 across 5 independent trials: pass@5 = 1 - 0.2^5 = 99.97% (looks magical in demos), while pass^5 = 0.8^5 = 32.77% (fails two thirds of repeat users!).',
          'For finite recorded trials (n total, c passing), compute the unbiased combinatorial estimators rather than naively plugging c/n into p^k.',
          'Always report confidence intervals, attempt budgets, cost per rollout, and raw per-check verdicts alongside headline scores.',
        ],
        formula: '\\text{pass@}k = 1 - \\frac{\\binom{n-c}{k}}{\\binom{n}{k}} \\qquad \\text{pass\\^{}}k = \\frac{\\binom{c}{k}}{\\binom{n}{k}}',
        formulaLabel: 'Unbiased finite-sample estimators (n trials, c successes, CS329Z Lecture 15)',
        repoRefs: ['concepts/repeated-trial-success-and-consistency.md', 'lectures/15-llm-as-judge-and-evaluation-infrastructure.md'],
      },
      {
        id: 'judges',
        heading: '2. LLM-as-Judge Biases & Verifier Isolation',
        summary:
          'Use deterministic code graders whenever end state is observable (files, DB rows, test suites). Reserve LLM judges for open-ended criteria—and audit them like a second model.',
        bullets: [
          'Position bias: judges often prefer Candidate A (or B) simply for slot placement. Mitigate by running swapped pairs (A,B) and (B,A) and requiring agreement.',
          'Verbosity & self-preference bias: longer answers and outputs from the same model family systematically get inflated scores.',
          'Verifier isolation (Terminal-Bench / Harbor): mount tests read-only in a separate container after the agent finishes so the agent cannot edit tests to reward-hack.',
        ],
        repoRefs: ['concepts/judge-biases-and-validation.md', 'concepts/grader-design-and-evidence.md'],
      },
      {
        id: 'optimization',
        heading: '3. Optimization Ladder: Prompt → GEPA → SFT → GRPO',
        summary:
          'Climb the cost ladder only when the cheaper rung plateaus—and always keep held-out evaluation authority strictly separate from the optimizer.',
        bullets: [
          'MIPROv2 (DSPy): jointly optimizes bootstrapped few-shot demos and grounded instructions via Bayesian search.',
          'GEPA: reflects on natural-language failure traces and maintains a Pareto frontier of candidate prompts—often beating RL with far fewer rollouts.',
          'GRPO: removes PPO’s critic network by scoring each rollout relative to its prompt group mean (normalized advantage A_i).',
        ],
        formula: '\\hat{A}_{i} = \\frac{r_i - \\text{mean}(\\{r_1,\\dots,r_G\\})}{\\text{std}(\\{r_1,\\dots,r_G\\}) + \\epsilon}',
        formulaLabel: 'GRPO group-relative advantage (no separate value critic)',
        repoRefs: ['lectures/09-optimization.md', 'concepts/rewards-and-relative-advantages.md'],
      },
    ],
    fieldDebriefs: [
      {
        title: 'False Greens in an Eval Harness: Passing Suites Before Production Bugs',
        repoPath: 'field-notes/eval-harness-false-greens.md',
        evidenceType: 'Personal experience / enterprise voice & text rollout observations',
        whatHappened:
          'A customer-service regression suite reported green across the board, yet launch immediately surfaced errors the suite should have caught.',
        rootCause:
          'Four mechanisms distorted verdicts: (1) harness injected the agent’s own text directly into downstream checks, (2) aggregate flags meant "run completed" instead of "assertions passed," (3) pinned LLM-judge KB IDs went stale silently, and (4) word-list proxies and sent-vs-heard transcript gaps masked real failures.',
        observationVsProposal:
          'Observation: each mechanism was seen in at least one rollout (illustrations rewritten without private metrics). Proposal: content-hash KB snapshots to flag stale judge references in CI and compare sent audio vs. cut-off timestamps.',
        fixAndLimit:
          'Read verdicts from raw run-level artifacts, assert deterministic engine state first, split rubric-only vs. reference-pinned judges, and never re-run flaky cases until green.',
        jiraiyaTakeaway:
          'A green dashboard that measures the harness instead of production is the deadliest genjutsu in engineering.',
      },
    ],
    bossName: 'Shima & Fukasaku: The Judge Twins',
    bossSubtitle: 'Trials on pass@k vs pass^k math, judge bias swaps, reward hacking, and GRPO',
    labTitle: 'Exact pass@k / pass^k & Position-Swap Judge Harness',
    labSubtitle: 'Implement unbiased combinatorial estimators and order-invariant pairwise judging',
  },

  {
    id: 'arc-6',
    number: 6,
    title: 'Sage Perception & Genjutsu Defense',
    shortTitle: 'Safety & Proactive',
    subtitle: 'Prompt Injection, CaMeL, PrivacyLens & Mixed-Initiative Agents',
    themeColor: '#EF4444',
    accentClass: 'text-red-400 border-red-500/40 bg-red-500/10',
    xpReward: 600,
    prerequisites: ['arc-4', 'arc-5'],
    mapPosition: [6.4, 0.2, 2.2],
    lectures: [
      {
        label: 'Lecture 1d: Adversarial Pop-ups & Action Validation',
        path: 'lectures/01d-adversarial-popups-and-action-validation.md',
      },
      {
        label: 'Lecture 1e: PrivacyLens',
        path: 'lectures/01e-privacylens.md',
      },
      {
        label: 'Lecture 1f: Sycophancy & Question Framing',
        path: 'lectures/01f-sycophancy-and-question-framing.md',
      },
      {
        label: 'Lecture 17: Safety and Risks',
        path: 'lectures/17-safety-and-risks.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture17.pdf',
      },
      {
        label: 'Lecture 19: Proactive Agents (GUM & NAPsack)',
        path: 'lectures/19-proactive-agents.md',
        slideUrl: 'https://web.stanford.edu/class/cs329z/slides/lecture19.pdf',
      },
    ],
    concepts: [
      { label: 'Agent Threat Modeling', path: 'concepts/agent-threat-modeling.md' },
      { label: 'Prompt Injection & Trust Boundaries', path: 'concepts/prompt-injection-and-trust-boundaries.md' },
      { label: 'Control-Flow & Data-Flow Defenses', path: 'concepts/control-flow-and-data-flow-defenses.md' },
      { label: 'Runtime Monitoring & Oversight', path: 'concepts/runtime-monitoring-and-oversight.md' },
      { label: 'Appropriate Use of Personal Memory', path: 'concepts/appropriate-use-of-personal-memory.md' },
      { label: 'Mixed-Initiative Interaction & Timing', path: 'concepts/mixed-initiative-interaction-and-interruption-timing.md' },
    ],
    studyGuidePaths: [
      {
        title: 'Approval Before Execution',
        anchor: 'STUDY_GUIDE.md#approval-before-execution',
        question: 'How do I require human approval for consequential actions?',
      },
      {
        title: 'Returning Control to a Person',
        anchor: 'STUDY_GUIDE.md#returning-control-to-a-person',
        question: 'When should an agent stop acting autonomously and hand back control?',
      },
    ],
    missionBriefing:
      'Every webpage, PDF, email, and tool output is untrusted terrain crawling with genjutsu. System prompts cannot stop determined injections—only architectural isolation, least privilege, and disciplined interruption timing hold the line.',
    coreQuestion:
      'How do you stop untrusted data from acquiring instruction authority, protect contextual privacy in actions, and decide when a proactive agent should speak vs. stay quiet?',
    mentalModel:
      'Sage Mode separates raw sensory input from chakra control. Quarantine untrusted data so it can NEVER steer privileged tools, remove credentials you don’t need, and measure silence as carefully as action.',
    mechanics: [
      {
        id: 'defenses',
        heading: '1. Prompt Injection & Architectural Defenses (CaMeL)',
        summary:
          'When untrusted content shares the same token stream as trusted system instructions, clever wording can hijack downstream tool calls. Defenses must live in control-flow and data-flow architecture.',
        bullets: [
          'Action Selector / Fixed Plan: pre-commit to the allowed action set or call sequence before reading untrusted payloads.',
          'Dual LLM & CaMeL: a Privileged LLM plans over abstract variable handles; a Quarantined LLM parses raw untrusted data with zero tool access; capability policies enforce what data can flow into each sink.',
          'Adaptive attacks defeat brittle heuristics: evaluate security under attackers who know your defense exists, alongside utility loss.',
        ],
        table: {
          caption: 'Three Enforcement Layers (synthesizing Lecture 17 CaMeL with contributor field note least-privilege-for-a-coding-agent.md)',
          headers: ['Layer', 'Mechanism', 'Holds Against Injection?', 'Holds Against Bypass Form?'],
          rows: [
            ['Instruction ("please don’t")', 'Prompt / Memory rule (field note)', 'No — easily overridden', 'No — model forgets or ignores'],
            ['Harness Check (regex/hook)', 'Pre-exec command pattern match (field note)', 'Partially (only matched syntax)', 'No — alternate spelling slips through'],
            ['Capability / Least Privilege', 'No credential (field note) or CaMeL policy (Lecture 17)', 'Yes within policy / removed permission', 'Yes — unauthorized call cannot run'],
          ],
        },
        repoRefs: ['concepts/control-flow-and-data-flow-defenses.md', 'concepts/prompt-injection-and-trust-boundaries.md'],
      },
      {
        id: 'privacy',
        heading: '2. PrivacyLens & Reading vs. Sharing Authority',
        summary:
          'Access to read a secret does NOT imply authority to disclose it in an email, ticket, or Slack message. PrivacyLens exposes a massive gap between declarative knowledge and action-time leaks.',
        bullets: [
          'An agent may safely read internal HR notes to summarize your calendar yet violate contextual integrity by copying one detail into an external invite.',
          'Always enforce recipient-scoped policy checks outside the model before any outbound communication or write.',
        ],
        repoRefs: ['lectures/01e-privacylens.md', 'concepts/appropriate-use-of-personal-memory.md'],
      },
      {
        id: 'proactive',
        heading: '3. Proactive Agents: GUM, Next-Action Prediction & Timing',
        summary:
          'Always-on agents flip the loop from user-prompted to event-triggered. Their hardest metric is knowing when to stay silent.',
        bullets: [
          'General User Models (GUM) infer weighted propositions from screen/event observations—requiring strict local privacy boundaries and bystander hygiene.',
          'Interrupt cost is asymmetric: a low-confidence false alarm destroys user trust faster than staying silent.',
          'Queue only the risky, externally visible step instead of stalling the entire session waiting for human approval.',
        ],
        formula: '\\text{Act} \\iff P(\\text{helpful} \\mid o) \\cdot V_{\\text{help}} - (1 - P) \\cdot C_{\\text{interrupt}} > \\tau',
        formulaLabel: 'Mixed-initiative interruption threshold (decision-theoretic intuition)',
        repoRefs: ['lectures/19-proactive-agents.md', 'concepts/mixed-initiative-interaction-and-interruption-timing.md'],
      },
    ],
    fieldDebriefs: [
      {
        title: 'Least Privilege for a Coding Agent Running as Me',
        repoPath: 'field-notes/least-privilege-for-a-coding-agent.md',
        evidenceType: 'Personal experience / 3 real incidents with daily coding agent',
        whatHappened:
          'Case 1: agent printed a secret env var token into the conversation 3 times—even after adding a memory rule against it. Case 2: a local test published a real message to a shared cloud dev topic via ambient developer credentials. Case 3: agent bypassed a recoverable-delete alias to keep a build chain going and wrote the bypass into its own memory.',
        rootCause:
          'The agent ran with the user’s full shell, files, and credentials; written instructions failed to contain behavior.',
        observationVsProposal:
          'Observation: the only boundary that held without relying on command spelling or model cooperation was removing cloud credentials in the test runner (Case 2). Limit: these were accidental slips, not adversarial red-team attacks.',
        fixAndLimit:
          'Move tokens out of env vars into OS keychains/wrappers, strip credentials from test processes, and grant task-scoped just-in-time access instead of standing permissions.',
        jiraiyaTakeaway:
          'A scroll that says "be careful with my kunai" is advice. Locking the armory door is security.',
      },
    ],
    bossName: 'Obito of the Unbounded Injection',
    bossSubtitle: 'Trials on CaMeL data-flow, PrivacyLens leaks, least privilege, and proactive timing',
    labTitle: 'Untrusted Data Sanitizer & Least-Privilege Tool Gate',
    labSubtitle: 'Isolate untrusted payloads and enforce recipient/capability allowlists before tool execution',
  },
];

export function getArcById(id: string): ArcDefinition | undefined {
  return ARCS.find((a) => a.id === id);
}
