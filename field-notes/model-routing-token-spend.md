# Routing coding-agent work by model: cheaper tokens, not fewer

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

I compared sessions started before 1 October with sessions started after. The first sessions whose saved instructions contain the routing rules appear on 1 October; none appear earlier.

For cost, I priced each session's fresh input, cached input and output tokens by the model that produced them:

| Model | Input | Cached input | Output |
|---|---|---|---|
| Strongest model (GPT-6 Astra) | $10.00 | $1.00 | $50.00 |
| Mid-tier model (GPT-6.1 Sol) | $2.00 | $0.10 | $10.00 |

Prices are per million tokens, from [OpenAI's pricing page](https://developers.openai.com/api/docs/pricing). Two older mid-tier versions used before October are no longer listed there; I priced them as GPT-6.1 Sol.

Automatic review sessions (756 after 1 October, 631M tokens, on a review model with no published price) are excluded because they barely existed before.

![Share of tokens by model and reasoning setting: before routing, 60% ran on the strongest model at extra-high or above; after routing, 10% in October and 13% in early November, with most tokens moving to the mid-tier model.](../resources/field-notes/model-routing/token-mix.svg)

| Period | Sessions | Median tokens per session | Cost per 1M tokens | Mean cost per session | Median cost per session | Total cost |
|---|---|---|---|---|---|---|
| Before (14 Aug–30 Sep) | 221 | 1.37M | $1.05 | $3.95 | $1.05 | $861 |
| After, October | 1,585 | 1.50M | $0.52 | $2.80 | $1.00 | $4,420 |
| After, 1–11 Nov | 139 | 1.03M | $0.39 | $1.01 | $0.49 | $141 |

![API-equivalent cost per million tokens fell from $1.05 before routing to $0.52 in October and $0.39 in early November, while median tokens per session moved from 1.37M to 1.50M and then 1.03M.](../resources/field-notes/model-routing/cost-per-token.svg)

### What changed

- **The mix moved sharply.** Tokens on the strongest model at extra-high or above fell from 60% to 10–13%.
- **Each token got about half as expensive.** API-equivalent cost per million tokens fell from $1.05 to $0.52 in October and $0.39 in early November.
- **Tokens per session did not clearly fall.** Weekly medians after routing ranged from about 0.6M to 3.6M, so the session-level change in tokens is noise.
- **Cost per session fell on average, less at the median.** The mean fell by 29% in October and 74% in early November. The October median barely moved, so most of the early saving came from expensive sessions getting cheaper.
- **Total cost still rose.** October cost about $143 a day against $32 before, because I ran more than six times as many sessions a day.

## Lessons and trade-offs

- **Routing changed the price of tokens, not their number.** Measured in tokens, the rules looked ineffective. Measured in cost per token, they halved spend.
- **Measure the unit you want to change.** Total tokens and total cost tracked my workload. Cost per token showed the routing effect; cost per completed task would show whether it was worth it.
- **Cheaper defaults can increase volume.** Once routine work felt cheap, I delegated much more of it. Total spend is shaped by that behavior as much as by per-session efficiency.
- **New overhead appears in its own category.** Automatic reviews added 631M tokens after routing began. Mixing them into the comparison would have hidden the routing effect.

## Course connections

[Lecture 9](../lectures/09-optimization.md#what-benefits-are-we-looking-for) lists keeping quality while using a smaller model as one cost-and-latency improvement. This case shows the cost half; without a quality measure, it cannot show the other half.

[Evaluation uncertainty and cost](../concepts/evaluation-uncertainty-and-cost.md#treat-resources-as-part-of-the-result) argues that resources belong in the result. Here, the resource figure that looked most like "spend" (total tokens) was driven by volume and would have been misleading on its own.

The escalation rules resemble the course's coordinator–worker arrangements in [multi-agent orchestration](../concepts/multi-agent-orchestration.md). That connection is my interpretation, not a course claim.

## Limits and open questions

- **Unmatched periods.** The work, the number of sessions and the available model versions all changed around 1 October. This is a before-and-after observation, not a controlled comparison.
- **Estimated, not billed.** Costs use current list prices. They ignore long-context surcharges, discounts and price changes during the period, and two older models' prices are assumed. Some sessions (4 before, 33 in October) could not be priced because their logs lacked token detail.
- **No quality measure.** I did not record whether routed sessions needed more retries or produced worse results.
- **One user, one agent.** The equivalent rules for Claude Code were not measured.
- **Open question:** would cost per completed task, rather than per session, confirm that the cheaper sessions still did the job?
