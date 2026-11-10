# A voice agent's one-second budget: which clock, and what is left after the LLM is fast?

**Contributor:** [@keepgoing-228](https://github.com/keepgoing-228)

**Source type:** Personal experience; experiment or comparison (latency measurements on my own deployment).

**Evidence basis:** A turn-based Mandarin phone agent that answers a business's customer-service questions, which my team built at work in October and November 2026. The repository is private, so readers cannot inspect the code or the raw eval files; I quote the metric definitions from its `metrics.py` and README and the numbers from two eval reports it committed on 2026-10-30 and 2026-11-02 (30 scripted questions each, one run per configuration, a synthetic WebSocket client rather than a real phone line). Component latencies for the TTS engines come from the same project's dated engineering notes. The customer and its business domain are omitted. Pass rates come from an LLM judge and describe the quality observed under the latency configuration we chose; no matched run with thinking enabled for the answers exists, so they are neither an accuracy claim nor a measured cost of any setting. The proposals at the end are untested.

**Course connections:** [Lecture 2: Language model inference](../lectures/02-llms-for-builders.md#part-4-language-model-inference-slides-119-148) and [context engineering](../lectures/02-llms-for-builders.md#context-engineering-choosing-what-the-model-sees); [Prefill, decode, and the KV cache](../concepts/prefill-decode-and-kv-cache.md); [Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md); [Lecture 13: Reproducible: record the exact setup](../lectures/13-evaluation-fundamentals-and-benchmark-design.md#reproducible-record-the-exact-setup).

## Case and context

### The system

A caller phones a business, hears a recorded greeting, and asks a question in Mandarin: opening hours, a price, whether some service is available. The agent answers from the business's own knowledge file and transfers to a human operator when it has no answer. One process serves one customer. Everything runs on GPUs we own; nothing goes to a cloud API.

Each turn runs the same pipeline:

1. **Voice activity detection (VAD)** on the incoming audio decides when the caller has finished speaking.
2. **Speech-to-text (STT)** transcribes the utterance. We used Breeze-ASR-25, a Whisper-family model served by vLLM. It returns the transcript only when the whole clip is decoded.
3. **LLM** writes the answer. Qwen3.6-35B-A3B-FP8 on vLLM, streamed. The system prompt is the persona, a style guide for the TTS, the whole knowledge file (about 2,300 characters; there is no retrieval), and finally today's date.
4. **Text-to-speech (TTS)** turns the streamed text into audio, sentence by sentence. The first deployment used kokoro; a later one used Qwen3-TTS on vLLM-Omni.

### The requirement

The written target was "about 1 s from the caller finishing to the agent speaking, at most 2 s". It did not say where the clock starts. That turned out to be the most consequential ambiguity in the project.

### Constraints that shaped the design

The knowledge file changes when the customer's staff edit it in a browser; the engine hot-reloads it before the next turn. The agent speaks Taiwanese Mandarin, so the TTS choice was limited. Three model servers share one or two GPUs. The demo had to run on both an AMD ROCm workstation and an NVIDIA box.

## Approach and evidence

### Two clocks per turn

The engine stamps every turn with `time.perf_counter()` at fixed points: speech start, last speech frame, VAD end-of-speech decision, transcript ready, first LLM token, LLM done, first audio frame emitted, last audio frame emitted, playback done. From those stamps it derives per-stage durations and two headline numbers:

| Field | From | To |
| --- | --- | --- |
| `total_to_first_audio_ms` | VAD end-of-speech decision (t0) | first audio frame emitted |
| `perceived_to_first_audio_ms` | caller's last speech frame | first audio frame emitted |

The second is the first plus the VAD end-silence window, 600 ms by default: the VAD waits that long after the last speech frame before it declares the utterance over. The first number is what the pipeline can be blamed for. The second is what the caller waits. Both are stored per turn in a `turns` table, so the same two percentiles can be queried from live calls and from eval runs.

### The eval

A script plays 30 recorded questions for one customer's knowledge file through the WebSocket interface, once at 16 kHz and once resampled through a narrowband phone simulation, and records the per-turn fields above together with the transcript and the answer. The same LLM, with thinking enabled, judges each answer against expected points; out-of-knowledge questions pass when the agent declines without inventing facts and offers the human operator.

### Run 1: AMD workstation, kokoro TTS (2026-10-30)

Four AMD Radeon AI PRO R9700 cards. The LLM ran on two of them with tensor parallelism, STT and TTS on the others. Kokoro had been warmed before the run (see below). 16 kHz mode, 30 items:

| Stage | p50 (ms) | p95 (ms) |
| --- | ---: | ---: |
| STT (t0 to transcript) | 371 | 514 |
| LLM time to first token | 94 | 96 |
| First answer token to first audio (waiting for the first sentence boundary, then synthesizing it) | 112 | 201 |
| **First audio from t0** | **573** | **756** |
| **First audio from last speech** | **1176** | **1362** |

The phone-simulation mode gave the same latencies within a few milliseconds. The in-knowledge pass rate was 0.92 at 16 kHz and 0.89 in the phone simulation.

Read against the requirement: measured from the VAD decision, the pipeline was well under one second. Measured from the caller's last word, it was not. The 600 ms gap between the two rows is the end-silence window, which no component in the table shows.

### Run 2: one NVIDIA GPU, Qwen3-TTS (2026-11-02)

One RTX PRO 6000 Blackwell hosting all three servers, same LLM and STT, Qwen3-TTS on vLLM-Omni, same 30 questions (one item hit a client error):

| Stage | p50 (ms) | p95 (ms) |
| --- | ---: | ---: |
| STT | 67 | 83 |
| LLM time to first token | 67 | 74 |
| First answer token to first audio | 102 | 164 |
| **First audio from t0** | **239** | **294** |
| **First audio from last speech** | **844** | **895** |

The post-t0 median fell from 573 ms to 239 ms, a ratio of about 2.4 between the two deployment configurations. The configurations differ in GPU vendor and layout, TTS engine, vLLM build and image tag all at once, so the ratio compares deployments and does not isolate hardware as the cause; STT shows the largest stage-level reduction, from 371 ms to 67 ms. The end-silence did not move, so it went from about half of the perceived wait to about 70% of it.

### What made the LLM cheap

Two settings, both found by measurement rather than planning:

- **Prefix caching across turns.** The system prompt is byte-identical from call to call except for the date block, which is placed last on purpose. With `--enable-prefix-caching`, vLLM 0.28 cached the hybrid Qwen3.5/3.6 architecture normally (older versions could not cache models with a Mamba-style state), and time to first token with the 2,300-character prompt was p50 94 ms on the AMD box over 30 requests. When staff save an edit to the knowledge file, the cached prefix for that part is invalidated; in one check on 2026-11-03 the first voice turn after an edit had a time to first token of 116 ms instead of about 95 ms, so at this prompt size the re-prefill was visible but small.
- **Thinking off per request.** Qwen3's chat template enables reasoning by default, and the reasoning parser only routes the block into a separate field; it does not shorten it. Our client reads only the `content` deltas of the stream and stamps the first one as the LLM's first token, so with thinking on the whole reasoning block, which is decoded like any other output, would sit inside `llm_ttft_ms` before any answer text appeared. Sending `enable_thinking: false` in each request's template arguments removed that wait. The judge, which runs offline, keeps thinking on; it answers a different question and is not a thinking-on baseline for the agent's answers.

### What made the TTS cheap

Kokoro on ROCm took about 800 ms for any sentence whose phoneme count the server had not seen before, because MIOpen compiles a kernel per tensor shape, and 80 to 160 ms afterwards. Three mitigations: the MIOpen cache is persisted in a Docker volume; a warm-up script sweeps 88 common lengths at startup (91 s); and the style guide tells the LLM to begin every answer with one of a few short openers such as "好的，" or "可以的，", which are warmed at startup, so the first audio segment never hits a cold shape. Later segments are synthesized while the first plays, which hides a slow second segment. Qwen3-TTS had no per-length cost but took about 20 s on its first request after a restart, which the client absorbs at startup.

### What stayed expensive

STT returns nothing until the whole clip is decoded, so it is a fixed cost proportional to utterance length: about 350 ms for a 2.5 s utterance and 560 ms for 4 s on the AMD box. The VAD needs its 600 ms of silence to decide that a pause is the end of the utterance rather than a breath. Neither is a model-inference cost in the Lecture 2 sense, and together they were over 80% of the perceived wait on the AMD box (371 ms plus 600 ms of 1176 ms at p50).

## Lessons and trade-offs

### The requirement's clock decides whether you have met it

"About 1 s from the caller finishing" can be read from the moment the system knows the caller finished or from the moment the caller actually finished. The two readings differed by 600 ms, which was the whole margin. We now store both per turn and quote the perceived one as the headline, and the README restates the target in pipeline terms: with a 600 ms end-silence, the pipeline has about 400 ms from t0. Recording only the number the pipeline controls would have made every report look fine and every caller feel a pause.

### Once the LLM was fast, the budget moved to components the model does not own

After prefix caching and thinking off, the LLM's time to first token was 94 ms, about 16% of the post-t0 time on the AMD box and under 10% of what the caller waited. The second deployment then cut the non-LLM stages too, but could not touch the end-silence. Optimizing the model further would have been invisible to the caller. The next gains are a streaming STT, a shorter end-silence, or trimming silence from the clip sent to STT.

### The quality observed with thinking off, and the comparison we did not run

With thinking disabled, the in-knowledge pass rate was 0.92 in run 1. Across the two modes of that run, the misses were a knowledge rule applied to the wrong case, one invented rule, and a persona rule that misfired on a Wi-Fi question. We never ran the same 30 questions with thinking enabled, so these numbers describe the quality of the configuration we chose for latency; they do not show that disabling thinking caused the misses or that enabling it would have fixed them. The judge runs with thinking on, but it grades rather than answers, so it is not that baseline. What the run does show is that a latency setting was chosen before its quality side had been measured, and that the eval now exists to run the comparison.

### Prompt layout became part of the latency design

Three choices about what the model sees were made for latency reasons: the date block goes last so the rest of the prompt stays cacheable; the knowledge file goes in whole because 2,300 cached characters cost less than a retrieval step; and the style guide's mandatory opener exists so the TTS cache is warm. The last one couples the prompt wording to a kernel cache in a different process. It works, but anyone editing the style guide now has to know why "好的，" is there. We added that reason to the file.

### The second deployment changed the ratio, not the bottleneck

The post-t0 median was 2.4 times lower in the second deployment, which changed GPU, TTS engine and vLLM build together, so the gain cannot be credited to hardware alone or to any one change. Whatever produced it, it made the end-silence 70% of the perceived latency, so the same VAD setting that was half the problem became most of it. A latency table that only shows pipeline stages would have reported the second deployment as a solved problem.

## Course connections

[Lecture 2's inference section](../lectures/02-llms-for-builders.md#part-4-language-model-inference-slides-119-148) separates prefill from decode and names time to first token and time per output token as different measurements. In this system the prefill of a 2,300-character prompt would have landed in every turn's time to first token; prefix caching is what made it a one-off. Everything after prefill is decode, including a reasoning block when thinking is on: our first-token stamp records the first answer-content delta, so with thinking on the reasoning tokens would have been decode time hidden inside `llm_ttft_ms`. Decode also sets how soon the first sentence boundary arrives, because the TTS waits for it. At about 60 characters per second a short opener such as "好的，" reaches that boundary in tens of milliseconds, which is why synthesis dominates the first-token-to-first-audio stage in our tables; the stage nevertheless contains both the buffering and the synthesis. The lecture's learning check asks which phase to investigate when the first token is slow; here the first thing to check was whether the decode budget was being spent on reasoning before the answer.

[Context engineering](../lectures/02-llms-for-builders.md#context-engineering-choosing-what-the-model-sees) says to add context sequentially and keep an unchanged prefix so the serving system can reuse cached computation, and that inserting text before cached tokens invalidates them. The date-last layout and the visible re-prefill after a knowledge edit are that advice observed from the serving side. [Prefill, decode, and the KV cache](../concepts/prefill-decode-and-kv-cache.md#why-it-matters-for-agents) asks for both phases to be measured before deciding what to shorten; the per-stage table is what let us stop optimizing the model.

[Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md#treat-resources-as-part-of-the-result) treats resources as part of a result rather than a footnote. The thinking-off configuration is reported with its latency and its observed quality from the same run: 94 ms time to first token and a 0.92 pass rate. Without a thinking-on run of the same questions, that pairing records the configuration; it does not measure a trade. [Lecture 13's reproducibility section](../lectures/13-evaluation-fundamentals-and-benchmark-design.md#reproducible-record-the-exact-setup) asks for the exact setup to be recorded; the two runs differ in GPU vendor and layout, TTS engine, vLLM build and image tag, and each eval report pins them in its header. That record is what makes the 2.4 ratio a comparison between two named configurations rather than an unexplained change; it does not isolate which of those differences produced it.

These are my readings of a deployment I built. The course does not discuss voice agents, VAD, or STT, and nothing here is a claim the slides make.

### Related field notes

[Two-stage intent routing and dynamic tool gating](two-stage-intent-routing-and-dynamic-tool-gating.md#1-prefill-latency-penalty-the-kv-cache-tax) reports a time-to-first-token penalty from tool schemas sent with every message; this note is the same prefill cost removed by caching rather than by sending less. [An app's `claude --print` calls inherited my personal configuration](cli-calls-inherit-user-config.md) is another case where the input the model received was larger than the input the code wrote. [Agent video artifact validation](agent-video-artifact-validation.md) argues for checking what the user finally experiences rather than what the pipeline reports; the perceived-latency clock is that argument applied to time.

## Limits and open questions

The numbers come from one run per configuration of 30 scripted questions for one customer, driven by a synthetic client over a WebSocket on the same network. The timestamps are taken inside the agent process, so they exclude the telephony leg: the audio-socket hop to the PBX, the phone network, and playout buffering on the handset. A real caller waits longer than `perceived_to_first_audio_ms` by an amount we have not measured. The phone-simulation mode resamples to 8 kHz; it is not a call through a carrier. The repository is private, so the eval reports, the metrics module, and the engineering notes I quote cannot be inspected by readers.

The pass rates are a single LLM judge's verdicts on one run each; the difference between 0.92 and 0.88 across the two deployments is within what the same model produces on reruns, and the project's own notes attribute it to judge noise. No run with thinking enabled for the answers exists, so the quality effect of that setting is unmeasured. The re-prefill cost after a knowledge edit is one observation. The 600 ms end-silence was a default, not a tuned value; 450 ms is the next value to test and may split sentences.

- Running the same 30 questions with thinking enabled would show what the latency setting costs in answer quality and in time to first token; it is the comparison this note cannot make.
- At what end-silence does a Mandarin caller's natural pause start being cut, and does the answer differ on a phone line from a 16 kHz microphone?
- A streaming STT would remove the largest fixed cost but return partial transcripts; what should the agent do with a transcript that changes after the LLM has started?
- The opener trick fixes a cache problem by constraining the model's output. Is there a way to express "the first segment must be warm" that does not live in the prompt?
- We measured first audio. We have not measured how often the agent starts speaking before the caller has actually finished, which is the failure a shorter end-silence would cause and which no latency metric captures.
