# Routing coding-agent work by model: estimated cost and token use

**Contributor:** [@jackmamak](https://github.com/jackmamak)

**Source type:** Personal experience; before-and-after comparison of one person's usage logs.

**Evidence basis:** Token counts, token types (fresh input, cached input, output) and model settings for 1,945 Codex sessions (plus 756 automatic reviews), 14 Aug–11 Nov 2026, taken from the local Codex state database and session logs. Whether each session loaded the routing rules was checked against the instructions saved in its log. Costs are API-equivalent estimates at OpenAI's published Standard prices, read on 11 Nov 2026; I pay a flat subscription, so they are not my bill. Private logs are not published. Quality and task difficulty were not measured.

**Course connections:** [Lecture 9: cost and latency as an optimization goal](../lectures/09-optimization.md#what-benefits-are-we-looking-for); [Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md#treat-resources-as-part-of-the-result); [Multi-agent orchestration](../concepts/multi-agent-orchestration.md).

## Case and context

I use Codex as the main execution agent for my own projects. Until the end of September, most of its tokens ran on the strongest model at its highest reasoning settings, whatever the task.

On 1 October 2026 I added routing rules to the agent's standing instructions:

- Start on a mid-tier model at medium reasoning and handle straightforward work directly.
- Send ambiguous requests and workflow diagnosis to the stronger model first, then hand clear execution back to a lighter worker.
- Use the strongest model at extra-high reasoning for all security and architecture work, from the start.
- Use lighter settings for bounded, easy-to-check work, and escalate when evidence conflicts or verification fails without an understood reason.
- When delegating, set the worker's model and reasoning level explicitly and report the choice.

I expected the rules to reduce token spend.

## Approach and evidence

I grouped sessions by start date: before 1 October, in October, and 1–11 November. The first sessions whose saved instructions contain the routing rules appear on 1 October; none appear earlier.

For cost, I priced each session's fresh input, cached input and output tokens by the model that produced them:

| Model | Input | Cached input | Output |
|---|---|---|---|
| Strongest model (GPT-6 Astra) | $10.00 | $1.00 | $50.00 |
| Mid-tier model (GPT-6.1 Sol) | $2.00 | $0.10 | $10.00 |

Prices are per million tokens, from [OpenAI's pricing page](https://developers.openai.com/api/docs/pricing). Two older mid-tier versions used before October are no longer listed there; I priced them as GPT-6.1 Sol.

The comparison excludes 756 automatic review sessions (631M tokens) after 1 October. The review model has no published price and comparable reviews were rare before October, so I report that workload separately.

![Share of tokens by model and reasoning setting: before routing, 60% ran on the strongest model at extra-high or above; after routing, 10% in October and 13% in early November, with most tokens moving to the mid-tier model.](../resources/field-notes/model-routing/token-mix.svg)

| Period | All sessions | Priced sessions | Median tokens per session | Est. cost per 1M tokens (reported) | Est. mean per priced session | Total est. cost | Est. cost per calendar day |
|---|---:|---:|---:|---:|---:|---:|---:|
| Before (14 Aug–30 Sep; 48 days) | 221 | 217 | 1.37M | $1.05 | $3.97 | $861 | $17.94 |
| October (31 days) | 1,585 | 1,552 | 1.50M | $0.52 | $2.85 | $4,420 | $142.58 |
| 1–11 Nov (11 days) | 139 | Not verified | 1.03M | $0.39 | Not reported | $141 | $12.82 |

The mean divides the displayed estimated total by the number of priced sessions (221 minus 4 before October, and 1,585 minus 33 in October). The daily estimate divides the same total by all calendar days, including inactive days. Values are approximate because the displayed totals are rounded. I omit November's mean because the number of priced sessions is not verified. The per-million figures are the reported aggregate estimates per million tokens; the token totals used for those cost denominators are not reproduced here, so those figures cannot be recomputed from this table.

![Reported estimated cost per million tokens was $1.05 before routing, $0.52 in October and $0.39 in early November. Median tokens per session were 1.37M, 1.50M and 1.03M, respectively.](../resources/field-notes/model-routing/cost-per-token.svg)

### What changed

- **The model mix shifted.** The share of tokens from the strongest model at extra-high reasoning or above was about 60% before the change, 10% in October and 13% in early November.
- **Estimated cost per token was lower after the change.** The reported API-equivalent estimate was $1.05 per million tokens before routing, $0.52 in October and $0.39 in early November.
- **Tokens per session showed no clear reduction.** The October median was higher than before; the early-November median was lower, over a shorter window. The unmatched comparison cannot separate a routing effect from changes in workload.
- **Average estimated cost per priced session and total estimated cost moved in opposite directions.** The mean was about $3.97 before and $2.85 in October. October still had a higher estimated cost per calendar day ($142.58 vs $17.94) and a higher total ($4,420 vs $861).

## Lessons and trade-offs

- **Choose a measure that matches the question.** Estimated cost per token describes the price of the observed token mix. Token use per session describes how much the sessions used. Neither tells us whether comparable tasks got cheaper or stayed as good.
- **Lower unit cost is not the same as lower total cost.** October had more sessions and higher total estimated cost. This comparison does not establish why workload grew.
- **Keep new overhead visible.** Automatic reviews added 631M tokens after routing began. Track that overhead separately so a change in workload is not mistaken for a change in the cost of the same work.

## Course connections

[Lecture 9](../lectures/09-optimization.md#what-benefits-are-we-looking-for) lists keeping quality while using a smaller model as one cost-and-latency improvement. This case illustrates how the choice of cost measure changes the conclusion. It does not test whether routing preserved quality or reduced latency.

[Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md#treat-resources-as-part-of-the-result) argues that resources belong in the result. Here, total estimated cost and estimated cost per token moved in opposite directions. For a routing decision, the more useful comparison would be cost per completed task at comparable quality.

The escalation rules resemble the course's coordinator–worker arrangements in [multi-agent orchestration](../concepts/multi-agent-orchestration.md). That connection is my interpretation, not a course claim.

## Limits and open questions

- **Unmatched periods.** The work, session volume and available model versions changed around 1 October. The mix of fresh input, cached input and output can also move the aggregate cost per token. This before-and-after comparison cannot isolate the effect of routing.
- **Estimated, not billed.** Costs use current list prices. They ignore long-context surcharges, discounts and price changes during the period, and two older models' prices are assumed. Some sessions (4 before, 33 in October) could not be priced because their logs lacked token detail.
- **No quality measure.** I did not record whether routed sessions needed more retries or produced worse results.
- **One user, one agent.** The equivalent rules for Claude Code were not measured.
- **Open question:** would cost per completed task, rather than per session, confirm that the cheaper sessions still did the job?
