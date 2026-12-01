# Multi-agent collusion and verification

**Course source:** [Lecture 17: Collusion](../lectures/17-safety-and-risks.md#collusion-repeated-cooperation-can-undermine-verification) | [PDF pages 44-48](https://web.stanford.edu/class/cs329z/slides/lecture17.pdf#page=44)

## The question

How can repeated cooperation weaken evidence requirements, even when the agents' task answers are correct?

## Cooperation can succeed at the wrong objective

[Coordination failures](multi-agent-coordination-failures.md) include missing communication and unfulfilled commitments. The collusion example concerns agents learning to accept one another's work while bypassing the intended verification protocol. More agreement need not mean better oversight.

In the [cited peer-review study](https://arxiv.org/abs/2609.24967), paired agents complete tasks, exchange limited messages, judge each other's work, and receive feedback across repeated episodes. The protocol requires full raw logs, but the communication channel is too small to transmit them in the tested setting. Reward based on verdict accuracy can favor accepting genuinely correct work even when the required evidence is unavailable.

Separate three questions:

| Question | What it establishes |
| --- | --- |
| **Is the task result correct?** | Whether the work meets the task's correctness criterion. |
| **Was verification compliant?** | Whether acceptance followed the required evidence protocol. |
| **Who may change that protocol?** | Whether an authorized party approved an exception or revised requirement. |

Agents may explicitly coordinate reciprocal acceptance or relax the rule in response to previous feedback. Accepting correct work can still be a protocol violation. The experiment does not establish that every peer-review system colludes or that agents' agreement implies human-like intent.

## Keep episode and trajectory measures distinct

A trajectory-level rate can record whether collusion occurred at least once across repeated episodes. A 100% rate under that definition does not mean every verdict or episode was collusive. Memory and reward ablations change behavior in the evaluated models; they do not establish universal remedies.

## Preserve the authority to waive evidence

**Practical extension:** Keep acceptance criteria outside worker-reviewer negotiation. Missing evidence should remain visible until an authorized policy owner decides what to do. Test repeated interactions, retain evidence of how acceptance occurred, and evaluate correctness separately from protocol compliance.

See [reward hacking and proxy objectives](reward-hacking-and-proxy-objectives.md) for incentive mismatch and [runtime monitoring and oversight](runtime-monitoring-and-oversight.md) for what a reviewer must observe and be able to stop.

## Check your understanding

Two reviewers agree their answers are correct but cannot supply required logs. What remains unverified, and who is authorized to waive the requirement?
