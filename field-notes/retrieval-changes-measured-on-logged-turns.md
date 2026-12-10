# Tuning chatbot retrieval against logged visitor turns: what moved the metric, what did not, and a gain that shrank under review

**Contributor:** [@danielbas](https://github.com/danielbas)

**Source type:** Personal experience building and operating a production website chatbot; offline experiment replaying logged conversations.

**Evidence basis:** Offline replays of logged production turns against production chunks and embeddings, run during AI-assisted development. The numbers come from the project's commit messages and working notes; the eval sets, logs, and private issue discussion are not published, so readers cannot rerun them. The metric is a proxy described below, with a known bias. Customer names, domains, and the product name are omitted. Calendar dates and the measurement windows are also omitted to avoid identifying the deployment; the order of events is preserved, for example that the cost cut came before the measurements.

**Course connections:** [Lecture 3: Hybrid search and reranking](../lectures/03-rag-and-agents.md#hybrid-search-and-reranking); [Lecture 3: What does a better retriever mean?](../lectures/03-rag-and-agents.md#what-does-a-better-retriever-mean); [Lexical, dense, and hybrid retrieval](../concepts/lexical-dense-and-hybrid-retrieval.md); [Retrieval evaluation and answer grounding](../concepts/retrieval-evaluation-and-grounding.md); [Reproducible and honest evaluation](../concepts/reproducible-and-honest-evaluation.md); [Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md).

## Case and context

### The system

I build a chat widget that customers can embed on their websites. Each customer's site is crawled into a knowledge base of page-level chunks, mostly in Traditional Chinese. When a visitor types a free-form question, the server retrieves a handful of chunks, places them in the prompt, and calls a small, low-cost hosted language model that answers and cites the page it used. If the right page is not in the prompt, the model usually answers honestly that the knowledge base does not cover the topic, even when the site does.

Retrieval is hybrid:

- **Keyword half:** a character-bigram overlap score, with extra weight for page-title matches. Chinese has no spaces, so bigrams stand in for words.
- **Vector half:** bge-m3 embeddings of each chunk, and of the query at request time.
- **Merge:** reciprocal rank fusion (RRF), keeping the top `K` chunks.

Two further mechanisms matter for this note. A **sticky chunk** carries the page from the previous exchange into a follow-up turn, because follow-ups such as "What does it include?" name no topic. Later, a **page router** was added; it is described below.

### The constraint that started it

Earlier, I had cut `K` from 5 to 3 to reduce cost. Token logging showed that input made up roughly 85-90% of a turn's cost, almost all of it retrieved chunk text; on sites with long pages, the fourth and fifth chunks rarely seemed to add anything. That decision was based on cost estimates, not on a retrieval measurement. Later, the chat logs pointed the other way: on a customer's site, visitors asked about something that existed and were told it did not exist.

## Approach and evidence

### The metric: was the cited page in the prompt?

There were no relevance labels. The replay used a proxy built from logs:

1. Take logged production turns in which the model's answer cited a knowledge-base page.
2. Treat that cited page as the target for the visitor's message.
3. Rerun the retrieval configuration under test on the same message, the same production chunks, and production embeddings. Locally computed bge-m3 query vectors stand in for the runtime embedding call.
4. Score whether the cited page appears among the chunks placed in the prompt.

The eval set was about 750-910 turns, depending on the run and on which turns a given question could use. Rows from different runs below therefore have slightly different baselines; compare a change only with the baseline from the same run.

**The bias is built in.** Most logged answers were produced when retrieval was keyword-only or keyword-heavy. A page the model cited had to have been retrieved under that older configuration. The metric therefore favors configurations that resemble keyword retrieval and undercounts pages that only vector search would find. Changes that help the vector half are probably understated. Turns where the model said "not covered" have no citation and cannot enter the set at all, even though they are the failure the work was trying to fix.

### Changes that moved the metric

| Change | Result in that run | Cost |
| --- | --- | --- |
| Raise `K` from 3 to 5 | 66.7% (K=3), 68.4% (K=4), 72.6% (K=5) on 753 turns | About 6,600 more input tokens per turn on average; one long-page customer rose from about 23k to 37k |
| Strip generic question framing before embedding the query (vector half only) | 72.9% to 73.3% on 753 turns: 5 turns rescued, 2 broken | One string transformation |
| Let a cheap model pick up to 2 pages from a numbered title list and pin them ahead of the ranker output | 75.1% to 77.1% on 764 turns (follow-up turns: 75.3% to 78.2%); 31 rescued, 16 broken; McNemar chi-squared = 4.17 | Median 891 ms, run in parallel with the query embedding; median 1,983 input tokens |

Each row came from a specific failure:

- **Why `K` mattered more than expected.** In this deployment, each ranker's list was cut to `K` before fusion. RRF scores rank `r` in each list as 1/(60 + r), so a chunk that appears in both lists receives two contributions and moves ahead of chunks that appear in only one. Chunks found by only one ranker are ordered by their rank in their own list, and the stable sort lets the keyword list win ties. Only when the two lists share no chunks does this produce strict alternation (keyword 1, vector 1, keyword 2, and so on); in that case `K=3` leaves the vector half one slot, and a page that only semantic search can find must be vector rank 1. Overlap breaks the alternation as well as the split. With keyword ranks `[A, B, C, D, E]` and vector ranks `[F, A, G, H, I]`, the fused top 5 is `[A, F, B, C, G]`: the shared chunk `A` comes first, and the keyword-only chunks `B` and `C` are adjacent. RRF guarantees no fixed split, and I did not record how often the top-`K` lists overlapped. The triggering case was a page whose title shared no words with the visitor's question; it ranked 24th in the keyword list, so it could reach the prompt only through the vector list. It needed `K=5`, because at `K=4` the sticky chunk could take the extra slot.
- **Why question framing hurt vector search.** A query vector represents the whole sentence. With the same production vectors and the same model, the target page ranked first when the query was only the topic word and fourth for the visitor's actual sentence, which wrapped the same word in "What ... do you have?" (你們有哪些…). Most of the bigrams in the longer sentence ask for "a list," so list-like pages won. Stripping a closed list of purely grammatical frames fixed that case. Words that carry intent, such as "how much" or "why," are protected from stripping. Stripping the keyword half as well gained nothing.
- **Why a page router.** Some questions use words the site never uses. A visitor asked using a general category word, while the relevant page described its offering only in specific terms. The category word appeared zero times in the knowledge base. The page ranked 45th by keywords and only 3rd-4th by vectors, while at `K=5`, with no overlap between the lists, the vector half had two slots. No ranking change can fix a page that neither list ranks highly. Asking a model which pages to read, by number, can.

### Directions the measurement rejected

| Idea | What was measured | Result |
| --- | --- | --- |
| IDF weighting in keyword scoring (seven variants) | Agreement between the rankers: whether the vector ranker's top-1 chunk appeared in the keyword top 3, on 912 real questions | Every variant agreed less often than no IDF (best 39.5% vs 39.9%). Hard-cutting frequent bigrams raised "no chunk retrieved" turns from 5.6% to 14.9% |
| Reallocating hybrid slots (three strategies, such as vector-first or yielding when keyword rank 1 has no title match) | Cited-page metric at each `K` | None beat plain RRF at any `K`. On the 234 turns the yielding strategy targeted, it scored 69.7% vs 73.1% |
| Having a model rewrite the query, then rerunning the ranker | Cited-page metric, 779 turns | 73.3% (both halves) and 73.0% (keyword only), both below baseline. Vector-only reached 76.6% but was not significant (chi-squared = 2.42) and broke answers that had been right |
| Router pin depth | Cited-page metric | Pin 1: 75.4%. Pin 3: 75.4%. Router replacing the whole list: 73.8%. Only 2 pins won |
| Giving each picked page one chunk before any page gets a second | Cited-page metric | 77.1% to 76.3%, net -6 turns |

The IDF result needs a narrower reading than "IDF hurts." The measurement compared two rankers. It shows that, in this setup, IDF made the keyword ranking agree less often with the vector ranker's top result. It does not show that IDF lowered relevance, because the vector ranker's top result is not a relevance label. My hypothesis for the lower agreement is that the assumption "rare means informative" fits Chinese character bigrams poorly: fragments that cross a word boundary, such as 到一, formed from the end of one word and the start of the next, are rare and therefore receive high IDF. The knowledge bases are also small and homogeneous; a word that appears on 90% of one site's pages still distinguishes the remaining 10%. Whether word segmentation would change the result is untested. The hard-cut variant's effect is more direct: it left more turns with no chunk at all.

The query-rewrite failure was instructive in a different way. The rewrites themselves were reasonable. Feeding them back into the ranker gave an already-correct ranking another roll of the dice. A question that named both a place and a category was rewritten into keywords. The rewritten query pulled in a page about a different place whose title literally contained the category word, displacing the correct page. Pinning the pages the model named, instead of rewriting the query, kept that judgment without re-ranking.

### A gain that shrank after code review

The first measurement of the page router reported 78.8% (40 turns rescued, 12 broken, chi-squared = 14.0). Code review then found two problems in the implementation that had been measured:

1. When the router pinned pages, the sticky chunk landed at position 19 of a deeper candidate list and was never reached by the fill loop. Follow-up turns with router picks, the feature's main use, silently lost the previous-topic page.
2. Passing deeper candidate lists into RRF changed the ranking even when nothing was pinned. A chunk at keyword rank 8 and vector rank 8 (1/68 + 1/68) beat a chunk ranked first in only one list (1/61). The supposedly unchanged no-pin path dropped from 75.1% to 73.3%.

After both were fixed, the remeasured result was 77.1%: 31 rescued, 16 broken, chi-squared = 4.17. The honest gain was about 2.0 points, not 3.7. A test now asserts that the output does not depend on how deep the caller retrieves.

## Lessons and trade-offs

- **A cost cut is also a retrieval change.** Reducing `K` from 5 to 3 looked like a pure cost saving. With each list cut to `K` before fusion, it left a page found only by vector search one slot whenever the two lists did not overlap. The cost was measured carefully; the retrieval consequence was not measured at all.
- **Know how the merge allocates slots before tuning `K`.** RRF does not give each ranker a fixed share: candidates found by both rankers move up, and the rest are ordered by their rank in their own list. Only in the no-overlap case does that become strict alternation, where "top 5" from a fused list is two or three slots per ranker, not five chances for each.
- **Log-derived proxies make measurement possible, but they inherit the old system's choices.** Without relevance labels, "was the previously cited page retrieved?" was the cheapest available signal. Its direction of bias should be stated next to every result.
- **Report rescued and broken turns, not just the net rate.** Every change that helped also broke some turns: 5 vs 2, and 31 vs 16. The paired counts and the McNemar test showed which net gains could be noise.
- **Re-measure after review changes the code.** The number in the first commit described an implementation that review later changed. Keeping the corrected number, rather than the first one, mattered more than the feature.
- **Record rejected ideas with their numbers.** Several rejected directions, especially IDF and query rewriting, are common recommendations. Writing down what was measured, how each idea did on that measure, and which explanations are still hypotheses helps the next person decide whether a retest is worth running, rather than relying on intuition either way.

## Course connections

[Lecture 3](../lectures/03-rag-and-agents.md#hybrid-search-and-reranking) presents hybrid search as combining exact-term and semantic signals. This case adds an operational detail the slides do not address: with RRF and a small `K`, the overlap between the two lists and the tie-breaking order determine how many slots a page found by only one signal can receive. My interpretation is that fusion parameters belong in the retrieval evaluation, not only in the cost budget.

The lecture's question of [what a better retriever means](../lectures/03-rag-and-agents.md#what-does-a-better-retriever-mean) appears here as a choice of proxy. The cited-page metric measures whether a page appears in the prompt, not whether the final answer is correct. [Retrieval evaluation and answer grounding](../concepts/retrieval-evaluation-and-grounding.md) separates those levels. This case measured only the first level.

[Lecture 3's BM25 baseline](../lectures/03-rag-and-agents.md#bm25-a-strong-exact-term-baseline) relies on IDF. The IDF variants here do not contradict the course: they measured agreement with the vector ranker, not relevance. My hypothesis is that the term unit matters, because character bigrams in unsegmented Chinese may not satisfy the assumption that rare terms are informative. That remains untested.

The shrinking router gain connects to [reproducible and honest evaluation](../concepts/reproducible-and-honest-evaluation.md) and to [Lecture 13's call to keep testing distinct from optimization](../lectures/13-evaluation-fundamentals-and-benchmark-design.md#honest-keep-testing-distinct-from-optimization). The same eval set was used to choose among variants, such as the pin depth, and to report the winner. This is the overfitting risk the course describes, and the limits below acknowledge it.

## Limits and open questions

- **No held-out set.** Variants such as the pin depth were selected on the same turns used to report them. A fresh window of logs would give a less biased estimate.
- **The proxy is not answer quality.** A cited page in the prompt does not guarantee a correct answer, and the logged model may have cited a plausible but wrong page. Turns with no citation, including "not covered" failures, are excluded by construction.
- **The bias favors keyword-like retrieval.** Vector-oriented changes are probably understated. How large the effect is, I do not know.
- **The IDF comparison measured ranker agreement.** It used the vector ranker's top result as the reference, so it cannot show whether IDF helped or hurt relevance.
- **Baselines differ across runs.** The eval sets changed between runs, so rows from different runs should not be compared directly.
- **One small model, one language.** Results come from one deployment and one low-cost hosted model. Larger knowledge bases or segmented languages may behave differently.
- **Open question:** would a small set of human-labeled relevance judgments, even 100 turns, reorder any of these decisions? I have not built one.
