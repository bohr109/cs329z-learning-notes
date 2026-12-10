# History of agents: negotiation, minds, and definitions

**Course connection:** [Lecture 1, slides 20-21][lecture-slides], "History of Agents"; [Lecture 1: From agents to LLM agents](01-introduction-to-agentic-systems.md#from-agents-to-llm-agents).

Slide references below use PDF page numbers.

**Reading time:** about 5 minutes.

## In brief

The history slides place LLM agents in a longer line. In the 1980s, work asked how agents split tasks (the Contract Net Protocol) and what minds are made of (the Society of Mind). In the 1990s, work defined and designed agents: Maes on building autonomous agents, Wooldridge and Jennings on what counts as intelligent, and Russell and Norvig on the agent as the organizing idea for all of AI.

The slides give each item about one line. The expansions below are outside material and are marked as **practical extensions**, following the [lecture-notes guide](README.md).

## Before 1990: splitting tasks, societies of mind

[Slide 20](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=20) adds two items to the pre-1990 timeline. (The preceding [slide 19](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=19) traces "agent" to the Latin *agens*, "one who acts," and dates the first indexed AI use to Hewitt, Bishop, and Steiger's Actor formalism, IJCAI 1973.)

- **Contract Net Protocol (1980).** The slide's line is "agents negotiating tasks."
- **Marvin Minsky, the Society of Mind (1986).**

### Practical extension: what each contributed

| Item | Contribution | Why it still matters |
| --- | --- | --- |
| Smith, "The Contract Net Protocol" (1980) | A protocol for decentralized task allocation: a manager announces a task, candidate contractors bid on it, the manager awards the contract, and the winner executes and reports back. | The ancestor of auction-style allocation and delegate-to-subagent patterns in multi-agent systems: who does the work is negotiated, not fixed in advance. |
| Minsky, *The Society of Mind* (1986) | A theory of intelligence: the mind is a society of many simple, mindless "agents," each doing a small job, with memory, learning, and thought emerging from their interaction rather than from one central reasoner. | The ancestor of modular, compound views of agents: capability comes from how parts interact, not from one monolithic component. |

## The 1990s: defining and designing agents

[Slide 21](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=21) shows three landmarks that turned "agent" from a research idea into textbook material.

- **Pattie Maes, *Designing Autonomous Agents* (1994).**
- **Wooldridge and Jennings (1995):** an agent defined by *autonomy, social ability, reactivity, and proactivity*.
- **Russell and Norvig's textbook (1995):** an agent defined as *anything that perceives through sensors and acts through actuators*.

### Practical extension: what each contributed

| Item | Contribution |
| --- | --- |
| Maes (ed.), *Designing Autonomous Agents* (1991; the slide says 1994) | An edited volume subtitled "from Biology to Engineering and back." Its theme is building agents bottom-up: situated, embodied, behavior-based agents inspired by biology, whose complex behavior emerges from simple interacting modules rather than from top-down symbolic planning. Year note: MIT Press catalogs the book as 1991, while slide 21 says 1994; the slide's year is kept where the slide is described. |
| Wooldridge and Jennings, "Intelligent agents: theory and practice" (1995) | A survey that formalized the field. Autonomy means operating without direct intervention; social ability means communicating and negotiating with other agents; reactivity means perceiving the environment and responding in time; proactivity means taking initiative toward goals rather than merely reacting. The paper splits the field into agent theory, architectures (deliberative, reactive, hybrid, BDI), and languages. |
| Russell and Norvig, *Artificial Intelligence: A Modern Approach* (1995) | Makes the agent the organizing concept for all of AI. The definition is deliberately broad — a thermostat, a human, a robot, and a software agent all qualify — and the focus shifts to the agent function mapping percept sequences to actions, with rationality as the goal. Introduces the taxonomy of simple reflex, model-based, goal-based, utility-based, and learning agents. |

## Practical extension: how to read these today

Each item maps onto a Lecture 1 design question:

- **Contract Net → delegation.** When a task is split across agents, which parts are fixed in code and which are negotiated at run time? Compare [who chooses the steps](../concepts/workflows-vs-agents.md).
- **Society of Mind → compound systems.** Lecture 1 frames an agent as a model plus memory, tools, and control ([compound systems](01-introduction-to-agentic-systems.md#compound-systems-and-control)). Minsky's point previews that framing: intelligence lives in the interaction of the parts.
- **Wooldridge and Jennings → autonomy as a design choice.** Their four properties are separable dials, not a single label — the same point the lecture makes about how much responsibility the model has for deciding what to do next.
- **Russell and Norvig → the agent loop.** Their perceive-and-act definition is the loop the course builds on: [observe → decide → act → observe again](01-introduction-to-agentic-systems.md#the-agent-loop-and-its-components).

## Sources

- [Lecture 1 slides][lecture-slides], PDF pages 19-21.
- Smith, R. G., "The Contract Net Protocol: High-Level Communication and Control in a Distributed Problem Solver," *IEEE Transactions on Computers*, 1980.
- Minsky, M., *The Society of Mind*, Simon and Schuster, 1986.
- Maes, P. (ed.), *Designing Autonomous Agents: Theory and Practice from Biology to Engineering and Back*, MIT Press, 1991.
- Wooldridge, M., and Jennings, N. R., "Intelligent agents: theory and practice," *The Knowledge Engineering Review*, 1995.
- Russell, S., and Norvig, P., *Artificial Intelligence: A Modern Approach*, Prentice Hall, 1995.

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture01.pdf#page=20
