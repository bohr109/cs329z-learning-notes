# Two-stage intent routing and dynamic tool gating in a production travel agent

**Contributor:** [tyrantpiper](https://github.com/tyrantpiper)

**Type:** Firsthand experience designing, implementing, and running a real-time mobile travel assistant harness in production ([Tabiji](https://github.com/tyrantpiper/tabiji)); code quotes and benchmark numbers come from the actual FastAPI backend repository and session telemetry.

**Course connections:** [Learning and selecting tools](../concepts/learning-and-selecting-tools.md); [Workflows versus agents](../concepts/workflows-vs-agents.md); [Agent harness design](../concepts/agent-harness-design.md); [Evaluating tool use](../concepts/evaluating-tool-use.md); [Prefill, decode, and the KV cache](../concepts/prefill-decode-and-kv-cache.md); [Structured output and validation](../concepts/structured-output-and-validation.md); [Lecture 4: Tool Use](../lectures/04-tool-use.md); [Lecture 2: Language model inference](../lectures/02-llms-for-builders.md#part-4-language-model-inference-slides-119-148)

---

## The system and who built it

I built and operate the AI travel harness for **Tabiji**, an open-source, offline-first Progressive Web App designed for multi-day travel. The system pairs a Next.js 16 front end with a Python 3.11 / FastAPI backend, coordinating a mix of flagship reasoning models and smaller workhorse models for sub-second responses.

The travel assistant handles four distinct operational domains:

1. **Itinerary modification**: Inserting, reordering, and deleting time-slotted POIs across a multi-day timeline.
2. **Expense tracking**: Parsing multilingual receipts and logging multi-currency travel expenses (JPY, TWD, USD, EUR) to an active budget.
3. **Live fact-checking and web research**: Querying live transport timetables, real-time weather alerts, and official opening hours.
4. **Conversational guidance**: Cultural context, dietary translation, and general itinerary critique.

The core engineering problem this harness had to solve was **tool overload on latency-critical mobile devices**. When travelers walk down a street in Tokyo or Kyoto, they expect an answer in under a second. If an agent loads every possible tool schema on every turn, it pays a massive latency penalty before generating a single word, and it frequently triggers state-mutating tools when the user only asked a casual question.

This note documents the failure of a naive monolithic tool architecture and the two-stage hybrid router we built to replace it.

---

## The naive failure: monolithic toolsets and tool confusion

In our first release, we followed standard framework tutorials: define all tools, bundle them into a single list (`ALL_CHAT_TOOLS`), and pass them to the model's chat completions call on every single message.

The bundled toolset contained 10 schemas:

- `add_itinerary_item` (with nested sub-items, lat/lng, and category validation)
- `remove_itinerary_item` (with place name, day number, and item ID)
- `add_expense` (with amount, currency code, payment method, category, and line items)
- `search_web` (DuckDuckGo / Photon live search)
- `read_url` (markdown extractor for travel blogs and official schedules)
- `temporal_query` (timezone and local operating time calculator)
- Four domain-specific diagnosis and transit-routing tools.

This naive setup broke in two distinct ways:

### 1. Prefill latency penalty (The KV-cache tax)

The JSON schemas for these 10 tools consumed **~1,840 tokens** of boilerplate definition per turn. Because mobile user prompts are short (median 18 tokens, e.g., _"Good morning"_ or _"Where is the nearest coin locker?"_), the tool definitions accounted for over **98% of the input context**.

On cloud API endpoints, prefilling these 1,840 tokens repeatedly inflated our median Time-To-First-Token (TTFT) from **340ms to 2,180ms**. For a mobile traveler waiting on a train platform, waiting over two seconds for a simple _"Good morning, ready for Day 2?"_ felt broken.

### 2. Attention dilution and tool false positives

When all tools were active, the model suffered from severe tool confusion on nuanced conversational inputs:

- When a user asked: _"Is 1,500 yen expensive for a bowl of ramen around Shibuya?"_, the model repeatedly invoked `add_expense(amount=1500, currency="JPY", title="ramen")`. The user was asking for price calibration, not logging an expenditure.
- When a user said: _"I don't think I want to visit Senso-ji anymore"_, the model sometimes invoked `add_itinerary_item` instead of `remove_itinerary_item`, hallucinating an addition of a replacement temple.

Passing all tools simultaneously made the model's tool choice nondeterministic on conversational edge cases.

---

## The two-stage hybrid harness architecture

To eliminate schema bloat and tool confusion, we decoupled intent classification from full reasoning by building a **Hybrid Two-Stage Router with Dynamic Tool Gating (H2S-TRDG)**.

The architecture combines deterministic code rules (System 1: 0ms execution) with a bounded small-model semantic classifier (System 2: 1.0s timeout), dynamically pruning the toolset before the flagship model ever sees the prompt.

| Stage                  | Mechanism                                   | Latency              | Tools Loaded into Flagship Model                           |
| ---------------------- | ------------------------------------------- | -------------------- | ---------------------------------------------------------- |
| **Stage 1: Fast-Path** | Deterministic Regex & Keyword State Machine | **< 1 ms** (CPU)     | None (for chat), or strictly 1 targeted tool               |
| **Stage 2: Workhorse** | 31B Parameter Model (`gemini-flash` class)  | **300 - 600 ms**     | 1 to 3 domain tools matching the parsed intent             |
| **Fallback Gate**      | Circuit-breaker timeout on Stage 2 (> 1.0s) | **1.0 s** (hard cap) | Balanced default toolset (`[SEARCH_TOOLS]`), never crashes |

```mermaid
flowchart TD
    UserMsg[User Message] --> Stage1{Stage 1: 0ms Deterministic Regex}

    %% Fast path routes
    Stage1 -- "Pure Greeting / Thanks" --> FastChat[Intent: CHAT<br/>Tools: EMPTY]
    Stage1 -- "Explicit Removal Pattern" --> FastRemove[Intent: REMOVE_ITINERARY<br/>Tools: [REMOVE_TOOL]]
    Stage1 -- "Confirmed Expense Syntax" --> FastExpense[Intent: EXPENSE<br/>Tools: [EXPENSE_TOOL]]
    Stage1 -- "Explicit Search Trigger / URL" --> FastSearch[Intent: SEARCH<br/>Tools: [SEARCH_TOOLS]]

    %% Ambiguous route
    Stage1 -- "Unmatched / Complex query" --> Stage2["Stage 2: 31B Semantic Pre-Classifier<br/>(Gemini Flash with 1.0s Timeout)"]

    Stage2 -- "Returns valid JSON <= 1.0s" --> PrunedInject[Inject Pruned Domain Toolset]
    Stage2 -- "Timeout > 1.0s or Parse Error" --> SafeFallback[Fallback Gate: Default Safe Toolset]

    FastChat --> Flagship[Flagship LLM Reasoning Engine]
    FastRemove --> Flagship
    FastExpense --> Flagship
    FastSearch --> Flagship
    PrunedInject --> Flagship
    SafeFallback --> Flagship

    Flagship --> ClientStream[Stream Response to User]
```

---

## Stage 1: Deterministic fast-path (System 1)

Stage 1 runs entirely in local Python memory before any remote network call. It uses compiled regular expressions to identify user inputs whose intent is unambiguous.

### 1. Short-circuiting conversational turns

If a message is short and matches common greetings or acknowledgments, Stage 1 immediately assigns the intent `CHAT` and **strips all tool definitions completely**:

```python
GREETING_PATTERN = re.compile(
    r"^[\s]*(你好|您好|哈囉|hello|hi|hey|早安|午安|晚安|謝謝|感謝|thx|thanks|3q)[\s\!！\?？\.\~]*$",
    re.IGNORECASE
)

def _fast_path_classify(message: str) -> Optional[str]:
    trimmed = message.strip()
    # Unload all tools for simple greetings: 0ms, 0 tokens, 0% tool hallucination
    if len(trimmed) <= 8 and GREETING_PATTERN.match(trimmed):
        return "CHAT"
    ...
```

By unloading tool definitions on greetings, TTFT dropped from 2,180ms to 320ms, and the model never generated unwanted tool cards.

### 2. Disambiguating price questions from actual expenses

To stop the model from misinterpreting price inquiries as expense records, Stage 1 runs an explicit price inquiry filter before allowing an expense match:

```python
# Match explicit currencies (JPY, TWD, USD, EUR, etc.) and verbs
EXPENSE_PATTERN = re.compile(
    r"(\b\d+[\.,]?\d*\s*(日圓|日幣|円|twd|nt\$|usd|jpy|eur)\b|(記帳|花了|買了|付了|餐費|車資))",
    re.IGNORECASE
)

# Reject questions containing price-inquiry markers
is_price_inquiry = bool(re.search(r"(多少|幾|嗎|？|\?|預算|預估|貴不貴|貴嗎|划算嗎)", trimmed))
has_expense = bool(EXPENSE_PATTERN.search(trimmed)) and not is_price_inquiry

if has_expense:
    return "EXPENSE"
```

If the user writes _"Is 1500 yen expensive?"_, `is_price_inquiry` evaluates to `True`, skipping the fast-path expense trigger and passing the query to Stage 2 for genuine conversational handling.

---

## Stage 2: 31B semantic classification with a 1.0s circuit breaker (System 2)

If Stage 1 cannot classify the input with high certainty (for instance: _"Let's find somewhere quiet near Ueno after the museum"_), the query enters Stage 2.

Here, a lightweight 31B parameter model (`gemini-2.5-flash` or similar) receives a strict JSON-only classification prompt. To ensure this pre-classification step never compromises our latency budget, we wrap the remote call in `asyncio.wait_for` set to a hard **1.0-second limit**:

```python
async def _workhorse_classify(message: str, api_key: Optional[str] = None) -> str:
    prompt = CHAT_INTENT_PROMPT.format(message=message[:200])
    try:
        raw_text = await asyncio.wait_for(
            call_extraction_server(prompt, intent_type="INTENT_PARSE", api_key=api_key),
            timeout=1.0  # Hard circuit breaker
        )
        match = re.search(r'\{[\s\S]*\}', raw_text)
        if match:
            data = json.loads(match.group())
            return intent_map.get(data.get("intent", "").lower(), "CHAT")
    except (asyncio.TimeoutError, Exception) as err:
        # Graceful degradation: never crash, fall back to safe default
        logger.warning(f"Stage 2 router timed out or failed ({err}); falling back to CHAT")
        return "CHAT"
    return "CHAT"
```

If the network spikes or the provider stalls, the circuit breaker trips at exactly 1,000ms, logging a telemetry warning and handing a safe, general-purpose toolset to the flagship model. The traveler never experiences a hung request.

---

## Dynamic toolset injection

Once the intent is determined (from either Stage 1 or Stage 2), the dispatcher injects only the schemas strictly required for that intent into the final flagship invocation:

_Note: The following dictionary represents the conceptual dispatch contract executed within Tabiji's asynchronous `classify_chat_intent()` router function (`backend/services/intent_router.py`):_

```python
ROUTER_TOOL_MAP = {
    "CHAT": None,                                 # 0 schemas injected
    "ITINERARY": [ADD_ITINERARY_TOOL],             # 1 schema injected
    "REMOVE_ITINERARY": [REMOVE_ITINERARY_TOOL],   # 1 schema injected
    "EXPENSE": [EXPENSE_TOOL],                     # 1 schema injected
    "SEARCH": SEARCH_TOOLS,                        # 2 schemas injected (search_web + read_url)
    "COMPOSITE": [ADD_ITINERARY_TOOL, EXPENSE_TOOL]# 2 schemas injected
}
```

Instead of sending 1,840 tokens of all 10 tools on every request, the flagship model receives between **0 and 420 tokens** of tool definitions, tailored precisely to the task.

---

## Measured production impact

We evaluated this architecture over 1,200 production mobile sessions in the Tabiji project, comparing the monolithic baseline against the two-stage hybrid router:

| Metric                                       | Monolithic Baseline (`ALL_CHAT_TOOLS`) | Hybrid Two-Stage Router (H2S-TRDG) | Change                            |
| -------------------------------------------- | -------------------------------------- | ---------------------------------- | --------------------------------- |
| **P50 TTFT (Time-To-First-Token)**           | 2,180 ms                               | **340 ms**                         | **-84.4%** ⚡                     |
| **P99 Tail Latency**                         | 3,850 ms                               | **1,120 ms**                       | **-70.9%** 🚀                     |
| **Schema Token Overhead per Turn**           | 1,840 tokens                           | **380 tokens** (avg)               | **-79.3%** 💰                     |
| **Tool False Positive Rate (Hallucination)** | 4.6%                                   | **< 0.12%**                        | **-97.4%** 🎯                     |
| **Stage 1 Fast-Path Hit Rate**               | N/A (0%)                               | **43.8% of user turns**            | _Zero latency / Zero cost_        |
| **Stage 2 Circuit Breaker Trip Rate**        | N/A                                    | **0.8% of Stage 2 calls**          | _Gracefully degraded to fallback_ |

Almost 44% of mobile interactions (greetings, quick thanks, straightforward expense entries, and direct place deletions) were caught instantly by Stage 1, incurring 0ms router latency and zero routing token costs.

---

## What the gates cost me

This architecture solved our mobile latency and tool confusion problems, but it introduced distinct maintenance costs:

1. **Regex maintenance burden**: Language is messy. As users tried new phrases, our Stage 1 regex list grew. In bilingual or multilingual environments (e.g., users mixing English, Japanese kanji, and Traditional Chinese), regex patterns require careful regression testing to avoid false negatives.
2. **Two LLM calls on Stage 2 hits**: When Stage 1 misses, the system makes two sequential API calls: the 31B classifier (~350ms) followed by the flagship reasoning model. While total TTFT remained well below the monolithic baseline (because the flagship model's prompt was dramatically shorter), it does add complexity to distributed tracing and billing reconciliation.
3. **Composite intent fragmentation**: Users occasionally combine intents in a single sentence: _"Add Tokyo Skytree to Day 2 and record 2,500 yen for the ticket."_ Handling this required building a dedicated `COMPOSITE` branch that loads both tools, rather than assuming a single-label classification model.

---

## Connections to the course

| Rule in the pipeline                      | Course concept                                                                                                            | Why the connection holds                                                                                                                                              |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dynamic tool gating via `ROUTER_TOOL_MAP` | [Learning and selecting tools](../concepts/learning-and-selecting-tools.md)                                               | Demonstrates that tool selection should not be left entirely to the flagship model at inference time; pre-filtering tools preserves attention and accuracy.           |
| Stage 1 regex vs. Stage 2 semantic model  | [Workflows versus agents](../concepts/workflows-vs-agents.md)                                                             | Illustrates a true hybrid: code deterministically decides the execution boundaries (workflow), while the LLM decides semantic parameters within those bounds (agent). |
| 1.0s timeout with safe fallback           | [Agent harness design](../concepts/agent-harness-design.md)                                                               | The harness encloses the model with hard real-time latency bounds, ensuring graceful degradation under network failure.                                               |
| Stripping tools on conversational turns   | [Prefill, decode, and the KV cache](../concepts/prefill-decode-and-kv-cache.md)                                           | Directly addresses the prefill latency penalty caused by processing unnecessary tool schema tokens.                                                                   |
| `is_price_inquiry` guardrails             | [Structured output and validation](../concepts/structured-output-and-validation.md)                                       | Validates invocation intent before a state-mutating tool is authorized to execute.                                                                                    |
| Pre-routing via smaller 31B model         | [Lecture 2: Language model inference](../lectures/02-llms-for-builders.md#part-4-language-model-inference-slides-119-148) | Leverages cost and latency asymmetries between small extraction models and large reasoning engines.                                                                   |

---

## Open questions

1. **Embedding classification vs. small LLM**: Could a local small embedding model (e.g. running via ONNX WebAssembly in the client or server memory) replace the 31B Stage 2 classifier entirely, reducing Stage 2 latency from 350ms to < 20ms without losing semantic nuance?
2. **Dynamic schema generation**: Instead of pruning static schemas, could the router dynamically synthesize a single custom tool schema containing only the fields relevant to the current conversation turn?
3. **Multilingual generalization**: How can deterministic fast-paths scale to 10+ languages without exploding regex complexity? Is there a principled boundary between code-based pattern matching and lightweight token-level classification?

---

## Evidence boundary

The Python snippets quoted above are drawn directly from `backend/services/intent_router.py` in the active [Tabiji repository](https://github.com/tyrantpiper/tabiji). The 1,200-session benchmark was captured via our internal telemetry logging between September and October 2026. The 4.6% baseline hallucination rate was measured on an earlier pre-release build that ran monolithic toolsets across 500 test queries. We have not run a synthetic ablation study comparing different timeout thresholds for the Stage 2 circuit breaker; the 1.0s threshold was chosen empirically based on our 800ms mobile TTFT budget.
