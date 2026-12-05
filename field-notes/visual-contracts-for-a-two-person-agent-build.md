# From screenshot specs to a UAT bottleneck in a two-person team

**Contributor:** [@samantha-yu-chen](https://github.com/samantha-yu-chen)

**Source type:** Firsthand account of an in-progress project and its harness workflow.

**Evidence basis:** My account of reaching an MVP in one month with a coding-agent harness and what happened as we shipped more. It includes our observation that user acceptance testing (UAT) took more of our time than build or redesign, and the 31 issues the team filed in the first three days of UAT, 24 of them on day 1, with the kind each tester chose when filing. The project is anonymized; feature names and internal tooling details are withheld. The scope figures (feature flags, journeys, and roughly 900 TypeScript modules excluding tests) come from the prototype repository; the module graph behind them is not published. The harness itself is out of scope. We did not record time by stage for this account.

**Course connections:** [Lecture 8: Message boards and development artifacts](../lectures/08-multi-agent-systems.md#message-boards-publish-information-for-other-agents-to-consume) ; [Lecture 10: Specification → Evaluation](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#specification--evaluation) and [Verifiers](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#verifiers).

## Case and context

There are two of us building a new product. My teammate represents the business side and brings design expertise. I am the engineer. We had a month to get an MVP ready. The MVP is an end-to-end product, not a demo of one screen: at least 10 features, each behind its own feature flag, at least 20 journeys across them, and roughly 900 modules. A module here is one TypeScript code file, not counting tests. The largest feature alone has more than 300, and I keep a graph of how the modules depend on each other.

We built it with a harness we defined ourselves. This note is not about that harness's internals. It is about how the two of us organized the work around it: what we handed over, how we knew where the work was, and where the time went. The design system was evolving alongside the product. Our collaboration problem was how to get a working journey into UAT quickly while keeping the screens close to the design and the implementation aligned with the shared components.

I think of this pairing as a two-person version of forward-deployed engineering. When a finance or marketing team needs to automate a workflow, for example, one person knows the business process and can confirm how it should work. The other understands the systems involved and can build and integrate the automation. In our project, my teammate brought the business and design knowledge, and I worked with the harness to build the product.

We use a **journey** as the unit of the spec. A journey is an end-to-end workflow a user needs to complete. It can correspond to a feature and can span several screens or modules. The harness breaks that journey into tickets for implementation. This lets us describe the work in terms the business user can review while giving the builder a way to divide it up.

In this note, the **spec PR** is the agreed answer to "what should this journey look like and do, and why?" before any code exists. It is a package rather than one document. My business-side teammate, who is also our designer, prepares all of it:

- **Reference screenshots, one per component.** A single journey's spec PR can hold 40 to 50 of them.
- **Design artifacts:**
  - a **Storybook**: a catalogue that renders each UI component on its own, in each of its states, so people and the builder can see and try a component outside the full product;
  - a **journey map**: the user's experience across the journey, stage by stage, including what they are trying to do and where it gets hard;
  - a **user flow**: the screens and decisions a user moves through, and the transitions between them;
  - a **service blueprint**: the journey with the business processes and systems behind each step.
- **Written specs**, each a separate Markdown file:
  - the **journey**: the steps a user takes and how the product should respond at each step;
  - a **PRD** (product requirements document): what the product must do and why;
  - a **PR-FAQ**, a working-backwards press release with frequently asked questions: the outcome the customer should get and the questions it raises;
  - the **business context**: the process, rules, and constraints on the business side that the product has to fit.

The **visual contract** is the visual part of this package: the screenshots, the Storybook, and the flows and maps that say how the components connect into a journey. The written specs and the service blueprint carry business intent and process that a picture of a screen cannot. The build later produces a separate **implementation PR**, which is what we compare against the spec PR.

## Approach and evidence

### The business user and engineer agree on the visual contract before the build

In our case, my business-side teammate prepares the look and feel of the relevant components, and we agree on it as a team before I hand the journey to the build agent. We capture the expected appearance with a reference screenshot for each component and record them in the repository alongside the written specs. The **spec PR is the source of truth for the first implementation**. The builder uses each screenshot as a reference for recreating that component pixel by pixel. The written journey tells the builder how the user moves through the screens those components make up and how the product should respond at each step.

The design system develops alongside the journeys. The expected look and feel has to be clear enough for the builder to work from, even while shared components are still evolving. We can discuss a proposed experience by pointing to the same images and steps, and I can give the builder that same reference.

### The engineer hands off the journey and the harness makes progress visible

Once the spec PR is merged, I give the journey to the lead agent in our harness. From my side, this is a one-shot prompt. I hand over the whole journey in one instruction. The lead agent then uses our workflow to break the journey into tickets and coordinate the build against the contract.

A Slack app integrated with the harness posts to our shared team channel at two points. The app only notifies; it is not a channel the agents read from or reply in.

- **Task start:** when the harness starts the worktree, the app posts the task's start information and the title of the PR it will produce. That tells the team the journey has been picked up, even if only one of us started the run.
- **Task finish:** the task finishes when it opens the implementation PR, and the app posts again. At that point we have the proposed change to inspect against the spec PR, and both of us know it is ready.

### Keep design one or two journeys ahead of implementation

The rhythm we aim for is to keep product and design one or two journeys ahead of the build. While the harness and I implement the current journey, my teammate can design the next one or improve an upcoming spec. We work together when preparing a journey for build and when a finding from implementation or review changes the experience or a shared component. That gives us a chance to update the current spec and any upcoming journey affected by the same decision.

If one person owns product, design, and engineering, a discovery during the build can send that person back to rethink the experience, redraw it, and revise the spec before returning to implementation. With two people, there is room to resolve the current decision while keeping some of the upcoming work moving. For our zero-to-one project, that is the reason to pair a business-side owner with an engineer even when an agent does much of the build. We have no measured comparison with a solo workflow.

### UAT became the bottleneck as we shipped more

We kept the development and integration cycle short and had an MVP ready within a month of starting from zero. I could launch a journey build with one prompt once the written spec and visual contract were ready. The harness got us to a working version quickly enough to start UAT.

As we shipped more, we spent more time in UAT than on build or redesign. The team filed **31 issues in the first three days of UAT, 24 of them on day 1**. That count is what made us stop, review how we were working, and look for a better workflow.

Everyone on the team reports UAT findings in the same format: where they were in the journey, what they did, what they saw, and what the approved spec says that step should look like. Putting the approved spec beside the finding makes the tester decide which of three kinds it is:

| Kind | Meaning | Issues |
| --- | --- | --- |
| Does not match the spec | The build differs from what was approved. | 3 |
| Matches the spec, should change | The build does what was approved, but it should be different. | 26 |
| New idea | Something no journey covers yet. | 2 |

This is a rough classification. Each tester chose the kind when filing, with the approved spec in front of them, and we have not verified the cause of each issue since. Read that way, only 3 of the 31 reported the build missing the spec. Most reported a build that did what the spec said and still was not what we wanted once we tried it.

Our working hypothesis is that most of these 26 are about how smoothly the user's workflow runs, rather than build errors or spec errors. The spec said what each step should do but did not spell out how moving through the steps should feel, and the testers wanted a flow that felt like common sense to them. For example, one kind of behavior testers wanted to change is how the page should scroll when a chat response arrives. We think this is likely, but it is not something we have verified: we have not checked what drove each report, or whether a person building from the same spec would have made different choices. If the hypothesis holds, we see two possible reasons the agent left that judgment out, and we have not tested either:

- **The journeys are too big.** One journey covers a lot of interaction, and we are still not sure what size a journey should be sliced to.
- **The tickets are not sliced finely enough.** The harness splits each journey into tickets, but not yet finely enough to leave less of that judgment to the agent.

The 31 issues spread across six feature areas, and two areas account for 20 of them. Some describe the same problem. Our reporting process already looks for an existing report on the same feature and step before a new one is filed, but different testers described similar problems in different words, and those still became separate issues.

So UAT was doing two jobs at once: checking the build against the spec, and finding out what the spec should have said. Both produce issues and code changes, and the second kind can be large. Counting all 31 as agent failures would overstate what the agent got wrong. As we turn the prototype into a product, the team still has to walk each complete journey and check that decisions, transitions, and outcomes feel right, not only that they match what was written.

## Lessons and trade-offs

The screenshot gives both people and the builder a concrete reference before any implementation exists. The journey supplies behavior that a still image leaves open. Keeping them together also gives me a way to check whether separately planned tickets add up to the user workflow we agreed on.

The handoff also gives us two useful moments for coordination. The start notification answers whether a journey has been picked up. The finish notification announces the implementation PR, which tells us where to inspect what was built. How much this reduces coordination time or rework is still open.

Screenshots per component tie the reference to the design system's building blocks, but they leave two gaps. Each component can match its screenshot while the assembled screen does not, because no single image shows how the components sit together. A Storybook has the same boundary: it shows components on their own, not the journey they appear in. And a screenshot shows what a component looks like, not whether it came from the shared library. As the design system changes, a component can match its reference while the implementation uses a one-off copy where a shared component now exists. A journey can also use the right components and still miss a step or state in the spec.

Forty to fifty screenshots, four design artifacts, and four written specs per journey also give the builder a lot to reconcile in one launch. When the PRD, the user flow, and a screenshot disagree, the spec PR does not say which one wins.

### Questions to ask before trying this in your team

These are suggestions drawn from this one case, not a tested method.

- **Who owns the artifacts and the outcome?** In our team, nobody signs off alone. The team owns the spec artifacts, the build, and UAT together, and we discuss what we find. Everyone is responsible for the outcome.
- **What is the unit of handoff?** A journey the team can walk end to end is easier to accept or reject than a ticket. The harness can still split it into tickets underneath.
- **What does "ready to build" mean?** For us it means the spec PR is merged. The merge tells the engineer the journey can go to the harness. This covers only the first implementation. Fixes after UAT do not go through the same path, and we have not settled on a workflow for them yet.
- **How will people know where the work is?** This is a problem we still have. With many journeys moving at once and specs changing quickly, people get lost. The Slack start and finish notifications help. Our current approach adds a product journey status artifact that shows where each journey is, but it is not a complete solution yet.
- **What kind of issue is this?** When filing a UAT issue, mark whether the build missed the spec or the spec itself needs to change. The first points at the handoff or the checks. The second points at the design and the evidence behind it.

## Course connections

[Lecture 8's MetaGPT example](../lectures/08-multi-agent-systems.md#message-boards-publish-information-for-other-agents-to-consume) shows software agents passing requirements, designs, and tasks as intermediate artifacts. In our case, the two people agree on the spec PR, I hand it to the harness, and Slack makes pickup visible to both of us. [MetaGPT paper](https://arxiv.org/abs/2308.00352v7) MetaGPT's SOP assigns the product manager, architect, engineer, and QA roles to agents. In our workflow, people still hold the product, design, and acceptance roles, and the harness mostly holds the engineering role. Our UAT bottleneck sits in the QA position of that pipeline. The lecture's [classroom Q&A on how agents use the board](../lectures/08-multi-agent-systems.md#message-boards-publish-information-for-other-agents-to-consume) notes that a Slack integration can serve as a message board if agents can read and write through it. Our Slack app is a narrower case. It is a one-way notification integration: the harness announces status to people, and no agent reads the channel. Coordination between people and the harness runs through the spec PR and the implementation PR, not through the channel.

[Lecture 10's "Specification → Evaluation" slides](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#specification--evaluation) equate the specifier with the software engineer and leave "Evaluator = ?" unanswered ([PDF page 28](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=28)). In our project, the whole team is the evaluator during UAT. When building got cheaper, the team's UAT time became the constraint. Evaluation also fed back into the specification: testers marked 26 of the first 31 UAT issues as changes to what had been approved, and 3 as builds that did not match it. The [Verifiers section](../lectures/10-evaluating-agents-terminal-bench-and-harbor.md#verifiers) maps verifiers to requirements in the task instructions. Applying that idea here would mean checking the rendered interface against the visual reference and checking the journey against its stated behavior before UAT starts. [Lecture 10 slides, PDF page 49](https://web.stanford.edu/class/cs329z/slides/lecture10.pdf#page=49)

The [user-story boundaries field note](user-story-and-engineering-change-boundaries.md) looks at the step our harness automates: splitting a user-facing unit of work into engineering tickets. That note asks which shared context each ticket needs. Our UAT issues raise the matching question of whether the tickets, once built, still add up to the journey.

The [first-principles field note](first-principles-document-against-drift.md) covers the aim of the whole app. Here the spec PR gives the builder something more specific to follow for one journey. The [HTML slide layout field note](html-slide-layout-checks.md) considers which checks to apply to an already rendered artifact. Here screenshots enter the workflow earlier, as part of the design handoff.

### Related research

Lyu et al. (2026) interviewed 20 practitioners across 12 organizations and surveyed 80 practitioners about building software engineering agents. They found that review and evaluation became more central as implementation got cheaper. Our UAT experience is a product-level instance of a similar shift. The study concerns teams building agents, while our observation concerns two people using an agent to build a product. [How Do Practitioners Build SE Agents?](https://arxiv.org/abs/2607.10856)

The E2EDevBench study identified omitted requirements and inadequate self-verification as major failure modes in the end-to-end development tasks it tested. That makes coverage of the written journey a practical place for us to investigate, even when the visual contract is ready. The benchmark results apply to the systems and tasks the authors tested. [Benchmarking and Studying the LLM-based Agent System in End-to-End Software Development](https://arxiv.org/abs/2511.04064)

## Limits and open questions

The one-month MVP is a project milestone. The 31 issues are those filed in the first three days of UAT. Their kinds are what each tester chose when filing, not a verified classification by cause, and we do not have a stage-by-stage timing comparison. That most reports that matched the spec but should change are about how smoothly the workflow runs is our hypothesis, and so are the two explanations for it, journey size and ticket slicing. How a person would have built the same spec is an open question. We still need to learn which issues better pre-UAT checks could have caught, which needed a person's judgment during UAT, and whether smaller journeys or finer tickets would leave less of that judgment to the agent.

Some of the 31 issues describe the same problem in different words, even with that duplicate check. We have not counted them. How should we group related issues before fixing them, so that one root cause becomes one fix rather than several overlapping changes? And what should the workflow for fixes look like, given that the merged spec PR only starts the first implementation?

Keeping track of where each journey is remains open. Our journey status artifact helps, but people still lose track when many journeys and spec changes are moving at once.
