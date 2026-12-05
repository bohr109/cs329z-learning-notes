# Lecture 7: Agent Memory Architectures

**Course material:** [Lecture 7 slides][lecture-slides] | [Lecture video](https://youtu.be/qh5tP6PBZ6U) | [Course schedule](https://cs329z.stanford.edu/)

**Reading time:** about 65 minutes. **Helpful first:** [Lecture 1: The agent loop](01-introduction-to-agentic-systems.md#the-agent-loop-and-its-components) and [Lecture 6, Part 4: Context management](06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75).

The five parts follow the lecture's sequence: why agents need memory, types of memory, memory architectures, evaluation, and challenges ([PDF page 7](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=7)).

<details>
<summary>How this page cites sources</summary>

Slide links below use PDF page numbers.

Spoken explanations and classroom Q&A are cited with timestamp links such as "lecture video, 11:49". These additions paraphrase the video's automatic captions, which can contain recognition errors. Each link starts near the relevant explanation; follow the discussion from that point for context. Practical extensions remain labeled separately. Opinions, recollections, and proposed extensions are attributed to the lecturer rather than treated as verified implementation details or universal results.

</details>

## Part 1: Why agents need memory (PDF pages 8-13)

### What needs to survive between sessions?

The lecture motivates memory for agents that work over long periods or across multiple conversations ([PDF pages 5-6](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=5)). A **session** is one stretch of interaction with the agent. When work continues in another session, the agent needs relevant information from the earlier one. Memory lets information from past interactions inform later decisions.

The [problems on PDF page 9](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=9) distinguish three things an agent can lose:

| What is lost? | What the agent no longer has | Consequence for continuing work |
| --- | --- | --- |
| **Procedure** | How to carry out a task | The user has to teach the procedure again. |
| **Knowledge** | Facts, rules, and preferences | Later responses may overlook information supplied earlier. |
| **Progress** | Earlier goals, instructions, and completed work | A long task can lose continuity, even within a growing session. |

These are different needs. Keeping a user's preferences does not necessarily preserve the steps of an unfinished task; keeping a task log does not necessarily produce a reusable procedure. The lecture's [benefits on PDF page 10](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=10) give three reasons to build memory: personalization, learning from experience, and statefulness.

### Personalization: use the user's current preferences

**Personalization** means adapting assistance to what is known about a particular user. The [example on PDF page 11](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=11), credited to Jiang et al. (2025), shows why remembering a fact is only part of the problem. In an earlier session, the user likes Italian food, especially pizza. Later, they report a gluten allergy and an interest in Mediterranean seafood. When they eventually ask for a recipe, the useful response accounts for the newer information instead of simply recalling the old preference.

[![Three sessions show an initial Italian-food preference, a later gluten allergy and Mediterranean-food preference, and recommendations that either account for or overlook the update](../resources/lecture-07/personalization-example.png)](../resources/lecture-07/personalization-example.png)

*The illustration used on [PDF page 11](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=11), extracted from the supplied lecture PDF. The slide credits [Jiang et al. (2025), paper page 2](https://arxiv.org/pdf/2504.14225v2#page=2).*

The important distinction is between **remembering something the user once said** and **using the information relevant to their present request**. In this example, the agent must account for a change over time. A stale memory can make a response less useful even though the recalled statement is historically accurate.

### Learning from experience: reuse a useful procedure

The [example on PDF page 12](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=12), credited to Wang et al. (2024), moves from finding a place on a map to finding that place's ZIP code. Both tasks begin by searching for the location and opening the result. The second task can reuse those initial steps, then add the step needed to find the ZIP code.

A **trajectory** is the sequence of actions and observations from a run. Learning from experience here means using a useful part of an earlier trajectory to help with a later task. The reusable information is a procedure for finding a location, rather than just the final answer to the earlier request. Part 3 will examine the Agent Workflow Memory architecture behind this example and how procedures are extracted and reused.

### Statefulness: continue unfinished work

**Statefulness** means carrying forward information about ongoing work so the next interaction can continue it. The [example on PDF page 13](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=13), credited to Du et al. (2025), compares continuing a flight reservation with and without multi-session memory. Without it, the assistant asks again for previously discussed details. With it, a retriever brings forward the origin, destination, airline, and seating class so the conversation can move to confirmation.

A **retriever** selects stored information relevant to the current request. In this illustration, memory reduces the need to repeat information; the assistant still asks the user to confirm. The figure is an example of conversation continuity, not evidence that every reservation task will require the same number of turns.

### Three benefits, three questions

The examples give us a way to ask what memory is for before choosing an architecture:

| Benefit | Question for the agent's memory |
| --- | --- |
| Personalization | What relevant facts or preferences do we know about this user, including updates? |
| Learning from experience | Which earlier procedure can help with this new task? |
| Statefulness | What was already established, and where should this task resume? |

**What to carry forward:** Agent memory supports continuity of knowledge, procedures, and progress. Useful memory must make the right past information available for the current task. The next part introduces memory types; the architecture section later asks what to store, when to store or retrieve it, and how to organize it.

**Learning check:** A travel assistant remembers that a user prefers window seats, remembers how to look up a flight, but asks again for the destination of an unfinished booking. Which two benefits are present, and which is missing? If the user later changes their seat preference, what should the assistant account for on the next request?

## Part 2: Types of agent memory (PDF pages 14-22)

Reusable reference: [agent memory types and representations](../concepts/agent-memory-types-and-representations.md).

### A map of the agent's memories

Part 1 asked what an agent needs to preserve. The lecture now introduces **Cognitive Architectures for Language Agents (CoALA)**, credited to Sumers et al. (2024), as a framework for locating different memory roles in an agent ([PDF pages 15-16](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=15)). Here, an *architecture* is an arrangement of components and their interactions.

[![CoALA diagram connects procedural, semantic, and episodic memory to working memory and a decision procedure, which exchanges actions and observations with the environment](../resources/lecture-07/coala-memory-types.png)](../resources/lecture-07/coala-memory-types.png)

*The CoALA diagram used on [PDF page 16](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=16), extracted from the supplied lecture PDF. The slide credits [Sumers et al., Cognitive Architectures for Language Agents](https://arxiv.org/pdf/2309.02427).*

Read the diagram from the current decision outward. **Working memory** holds information available for reasoning now. **Episodic, semantic, and procedural memory** supply past experience, knowledge, and ways to act. The decision procedure uses available information to choose actions; observations from the environment return to the agent. The arrows distinguish retrieving existing memories from learning or updating them. The diagram is a conceptual map, not a requirement to implement four separate databases.

### Working memory: what is available now

The lecture describes working memory as **typically the context window**: the information the agent currently sees and reasons over, including observations, goals, user input, and internal reasoning ([PDF page 17](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=17)). A context window is the bounded amount of input and generated text a model can work with in a call.

Working memory is therefore the agent's current workspace. Storing something elsewhere does not automatically make it available in that workspace. A context manager selects and assembles information for the model. This connects to Lecture 6's distinction between [stored history and model context](../concepts/stored-history-and-model-context.md): the retained record can be much larger than the selected view used for the next decision.

### Episodic memory: what happened

**Episodic memory** records past experiences. The slides describe sequences of agent behavior, or trajectories, and the prior conversations of a chatbot; these are typically raw logs of what occurred ([PDF page 18](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=18)). Such a record can preserve which actions were taken and which observations followed, rather than only an extracted conclusion.

The useful beginner's question is **what happened in that earlier interaction?** A conversation record and a general fact drawn from it serve different purposes. The former preserves the episode; the latter belongs to the next category.

**Classroom Q&A: Why keep raw episodes after extracting facts and procedures?** The lecturer points out that extraction is lossy: the system may choose not to retain a detail that later matters. Keeping the original record provides another opportunity to search for that detail. An exact example can also communicate a procedure more effectively than an abstract description in some cases ([lecture video, 11:49](https://youtu.be/qh5tP6PBZ6U?t=709)). He explicitly treats the category boundaries as fuzzy. This motivates retaining evidence alongside abstractions, without establishing that every system should keep every record forever.

### Semantic memory: what is known

**Semantic memory** stores facts and knowledge, including user details, preferences, and general knowledge ([PDF page 19](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=19)). In this terminology, *semantic* refers to knowledge of facts and meanings; it does not require a semantic-search or vector-database implementation.

The useful question is **what do we know that matters to this task?** The personalization example in Part 1 uses this kind of memory: the user's food preferences and reported allergy are facts that can inform a later recommendation. The history of the conversations in which they were reported is episodic memory.

### Procedural memory: how to do something

**Procedural memory** contains rules and skills for carrying out tasks. The lecture describes rules applied to working memory to determine behavior and illustrates a skill file containing instructions ([PDF page 20](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=20)). The useful question is **how should this task be performed?**

The CoALA diagram includes both the language model and agent code under procedural memory. The slide's skill file is one way to supply a procedure, rather than the only form it can take. Part 3 will examine how agents can obtain reusable procedures from earlier experience.

### Practical extension: classify one interaction in four ways

Consider a travel assistant. This example applies the lecture's categories; it is not an additional slide example.

| Memory role | Example | Question it answers |
| --- | --- | --- |
| **Working** | The current request, selected reservation details, and latest flight-search result in the model's context | What can I use for this decision now? |
| **Episodic** | Last week's conversation and the recorded search actions and results | What happened last time? |
| **Semantic** | The user's stated preference for window seats | What relevant fact do I know? |
| **Procedural** | Instructions for searching flights and checking booking details | How do I perform the task? |

A retrieved conversation excerpt remains episodic information by content while also becoming part of working memory when included in the next model input. Similarly, a retrieved preference or skill becomes available in working memory. These labels describe roles; they need not be mutually exclusive labels for every piece of text.

### Parametric versus context memory: how knowledge reaches the model

The [comparison on PDF page 21](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=21) adds a second distinction:

| Mechanism | Meaning | Examples in the slide |
| --- | --- | --- |
| **Parametric memory** | Information encoded in model weights, the numerical parameters learned during training | Pretrained knowledge and instruction-following abilities; fine-tuning can add knowledge or skills |
| **Context memory** | Information supplied in the model's current context | Retrieved facts, skills, and conversations, selected by a context manager |

This distinction asks **how the model gets access to information**, while episodic, semantic, and procedural categories ask **what kind of information it is**. Semantic knowledge and procedural abilities can be represented in model weights or supplied through context. The slide marks episodic memory as not applicable on its parametric side and places retrieved conversations on the context side; it does not treat model weights as a searchable session log.

**Classroom Q&A: What happens when retrieved context conflicts with model knowledge?** The lecturer says the outcome is not guaranteed. Context can often override parametric knowledge, but strongly learned behavior or knowledge may resist it ([lecture video, 18:39](https://youtu.be/qh5tP6PBZ6U?t=1119)). This is a description of possible model behavior, not an authority rule saying that retrieved text should always win. Supplying an updated fact does not itself establish that the model will use it correctly.

**Classroom Q&A: When would we change weights instead of supplying memory in context?** The lecturer distinguishes supplying a small collection of facts from teaching a model to perform a task. He favors context for limited semantic information, while suggesting that suitable task data and a training environment can make weight updates useful for procedural ability ([lecture video, 19:24](https://youtu.be/qh5tP6PBZ6U?t=1164)). These are task-dependent guidelines, not a universal data threshold or a claim that fine-tuning reliably stores an exact, editable fact database.

**Classroom Q&A: Do RAG and large context windows make memory unnecessary?** The lecturer says RAG is often an underlying mechanism for memory, rather than a competing category. A larger context window also leaves the questions of which history to include and whether the model can use it reliably ([lecture video, 13:14](https://youtu.be/qh5tP6PBZ6U?t=794)). His view is that memory management remains useful for long-running work; the discussion does not prove that one external-memory architecture is necessary for every task.

**Does learning from experience require retraining the model?** No. Part 1's reusable procedure can be stored and supplied in context on a later task. That changes the information available to the model without changing its weights. Fine-tuning is a separate mechanism for changing weights.

**If a conversation is saved, does the model remember all of it?** Saving the record makes it available to the surrounding system. The relevant material still has to reach the model's working context, for example through retrieval. Retaining a record, selecting it, and using it correctly are separate responsibilities.

**What to carry forward:** Working memory is the current workspace; episodic memory records experience; semantic memory holds knowledge; procedural memory supplies ways to act. Separately, distinguish information encoded in model weights from information supplied in context. The next part asks how to store, retrieve, organize, and update these memories.

**Learning check:** An assistant saves a conversation about a user's window-seat preference, extracts that preference into a profile, and retrieves it alongside a booking skill for the next request. Which items are episodic, semantic, and procedural? What becomes working memory? Did retrieving them change the model's weights?

## Part 3: Agent memory architectures (PDF pages 23-66)

### Foundations: what, when, and how? (PDF pages 23-29)

Part 2 classified the information an agent can remember. An architecture also needs decisions about how that information is managed. The lecture starts with [three questions on PDF page 24](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=24):

| Decision | Question | Options introduced in the lecture |
| --- | --- | --- |
| **What** | What should be stored, and what should be retrieved? | Specific or general facts, procedures, and conversation progress |
| **When** | What triggers storage or retrieval? | On-demand agent tools, background workers, and events |
| **How** | How is information stored and found again? | Filesystems, databases, and knowledge graphs |

Choosing a storage system answers only part of the design problem. A vector database does not itself decide which facts deserve to be retained or when a changed preference should replace an older one.

### When: who initiates a memory operation?

The slide's timing options assign responsibility differently. **On-demand tools** let the agent request a memory operation while working on a task. A **background worker** performs memory work outside the immediate response path. An **event-driven** operation starts when a defined event occurs. These choices concern when to read or write memory; they do not specify which storage system must be used.

**Practical extension:** For a travel assistant, an on-demand search could retrieve details when the user asks to resume a reservation. A background worker could extract useful facts from completed conversations. An event handler could update the user's profile after a confirmed preference change. These are illustrative design choices, not implementations or results reported in the slides. A background worker can itself be triggered by an event, so the options need not be exclusive.

### How: files and folders

In the [filesystem approach on PDF page 26](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=26), memories are files and folders provide a hierarchy. The agent can manage those files using familiar tools: `ls` lists directory contents, and `grep` searches text for matching patterns. The slide illustrates instructions, knowledge files, and conversation records in a filesystem.

For a beginner, think of an organized notebook: separate pages hold information, folders group related pages, and search helps find a relevant passage. A file can hold a fact, a conversation, or a procedure; its location on disk does not determine its memory type. The agent still needs to locate and read the relevant content before it can use it in a model decision.

### How: databases and retrieval

The [database slide on PDF page 27](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=27) recalls the RAG lecture and introduces three ways to find stored information:

| Method | Beginner's explanation | What the lookup uses |
| --- | --- | --- |
| **Vector retrieval** | Represent text with numerical vectors and search for similar representations | Similarity between a query and stored memories |
| **SQLite and metadata queries** | Store records with fields that can be filtered or queried | Attributes such as dates, identifiers, or categories |
| **BM25** | Rank documents using the query's terms | Lexical matches, useful when particular words or identifiers matter |

**Metadata** is information describing a stored item, such as its date or source. BM25 is a keyword-ranking method rather than a database by itself; vector search is also a retrieval mechanism. These can be used alongside structured storage and filtering. The lecture groups them here as ways to find memories, not as mutually exclusive database products.

Memory retrieval therefore reuses ideas from RAG: store information, find a relevant subset, and make it available to the model. The choice of retrieval method does not establish that the returned information is current or sufficient for the task.

### How: knowledge graphs

A **knowledge graph** represents entities and their relationships. An entity is a thing we want to describe, such as a person, company, or topic; a relationship connects two entities. The [illustration on PDF page 28](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=28) includes relationships such as a person working at a company or caring about a topic. A time annotation on the employment relationship illustrates that a relationship can also have a period of validity.

[![Knowledge graph connects a person to a company, topic, product, and other people, with an employment relationship annotated by time](../resources/lecture-07/knowledge-graph-example.png)](../resources/lecture-07/knowledge-graph-example.png)

*The graph illustration used on [PDF page 28](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=28), extracted from the supplied lecture PDF. The slide credits [Zep](https://www.getzep.com/).*

The useful distinction is that relationships are explicit, rather than only expressed within a paragraph of text. This slide introduces the representation; it does not establish that a graph always retrieves better than files or a database. A graph can itself be stored in a database, and an application can combine these approaches.

**Classroom Q&A: Which storage approach is fastest or most effective?** The lecturer says it depends on the application. His preference is to start with a simple filesystem when it fits, while noting that an agent's successive search commands and model decisions can add lookup latency. Tighter latency requirements may motivate another retrieval design ([lecture video, 27:25](https://youtu.be/qh5tP6PBZ6U?t=1645)). This is practical advice, not a controlled comparison establishing a universal filesystem advantage. Storage simplicity and end-to-end retrieval speed are separate properties.

### From storage systems to architecture patterns

**Are memory types the same as storage systems?** No. Episodic, semantic, and procedural describe what information is retained. Files, databases, and graphs describe ways to organize and access it. A conversation log can be stored in a file or database; a user fact can be stored as a text note, database field, or graph relationship.

The [overview on PDF page 29](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=29) now introduces four patterns built around memory behavior:

| Pattern | Main idea | Upcoming slide range |
| --- | --- | --- |
| **Learning procedures from experience** | Reuse useful procedures from past successful trajectories | PDF pages 30-41 |
| **Tiered memory hierarchy** | Organize memory across short- and long-term tiers | PDF pages 42-49 |
| **Reflective memory consolidation** | Reflect on experiences to produce memories | PDF pages 50-56 |
| **Memory maintenance** | Update, clean up, or remove memories | PDF pages 57-64; comparison on pages 65-66 |

The following subsections develop each pattern separately. The foundations above identify the storage and trigger choices; the patterns describe how a system uses and manages memory over time.

**Foundation takeaway:** Specify what to retain and retrieve, what initiates each operation, and how the information is organized and found. Memory content, storage systems, and management patterns answer different design questions.

**Learning check:** A travel assistant saves conversations as files and searches them only when asked to resume a booking. What are its "what," "when," and "how" choices? If we move the same records into a vector database, have we also decided when to update an outdated seat preference?

### Pattern 1: Learning procedures from experience (PDF pages 30-41)

Reusable reference: [learning and reusing procedures](../concepts/learning-and-reusing-procedures.md).

The first pattern preserves useful ways of doing things so a later task can reuse them. The distinction from episodic memory is what gets carried forward: a record says what happened on one run; a reusable procedure describes how to perform a related task. The lecture develops this through Voyager, Agent Workflow Memory, and skill files.

### Voyager: build a library of executable skills

Voyager is a Minecraft agent credited to Wang et al. (2023). The [overview on PDF page 31](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=31) connects three components:

1. An **automatic curriculum** proposes tasks as exploration progresses. A curriculum is a sequence of tasks used to develop capabilities.
2. An **iterative prompting mechanism** generates code as actions and revises it using environmental feedback, execution errors, and self-verification.
3. A **skill library** stores successful skills for later retrieval and reuse.

The [library diagram on PDF page 32](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=32) shows how code becomes retrievable memory. A model produces a description of the program. An **embedding**, a numerical representation of that description, is used as a search key; the program itself is the stored value. For a new task, a task description and environmental feedback help form a query that retrieves relevant skills. The diagram shows five retrieved skills for crafting an iron pickaxe, including smelting iron and crafting sticks.

[![Voyager stores program code with an embedding of its description, then uses a new task and environmental feedback to retrieve relevant skills](../resources/lecture-07/voyager-skill-library.png)](../resources/lecture-07/voyager-skill-library.png)

*The skill-library diagram used on [PDF page 32](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=32), extracted from the supplied lecture PDF. The slide credits [Wang et al., Voyager](https://arxiv.org/pdf/2305.16291).*

This separates **finding a skill** from **executing it**. Search uses a description of what the code does; the retained procedure is executable code. Earlier skills can support later, more involved tasks instead of requiring every action to be rediscovered.

**Classroom Q&A: Does similarity search prevent duplicate skills?** The lecturer confirms that the query need not exactly match a stored description: embeddings supply the similarity lookup. He then describes a narrower duplicate-name safeguard, while acknowledging that differently named skills can still do essentially the same thing ([lecture video, 34:47](https://youtu.be/qh5tP6PBZ6U?t=2087)). Treat that safeguard as his description of the system, not proof of semantic deduplication. Similar descriptions, unique names, and equivalent behavior are different checks.

The [result on PDF page 33](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=33) reports diamond-tool acquisition at 102 prompting iterations with the skill library; the displayed ablation without it does not achieve that goal. An **ablation** removes a component to investigate its contribution. Read the trial counts too: the full system succeeds in one of three trials for diamond tools, while the version without the library succeeds in zero of three. This supports the library's usefulness in that experiment, not guaranteed success or a universal 102-iteration requirement. [PDF page 34](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=34) provides further task-progress comparisons.

### Agent Workflow Memory: extract reusable action sequences

**Agent Workflow Memory (AWM)**, credited to Wang et al. (2024), turns successful task experience into reusable workflow descriptions. The [overview on PDF page 35](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=35) shows an agent obtaining a trajectory, evaluating whether the query was solved, and inducing a workflow from a successful result. Here, **inducing** means extracting a more general procedure from examples.

The [induction prompt on PDF page 36](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=36) asks the model to identify recurring action sequences and replace changing details with descriptive variables. For example, a procedure should refer to the relevant field identifier and new value rather than preserve only the identifiers and value from one old task.

The [examples on PDF page 37](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=37) include browsing a product category and editing and saving a field. They combine descriptions with action patterns such as clearing a field, filling its new value, and clicking Save. The lecture explicitly says these workflows are included in the **system prompt as context** when solving a task.

**Does "workflow" here mean code fixes every next action?** Not by itself. AWM's stored workflows guide the agent through context. That differs from the code-controlled workflow category in Lecture 6, where application logic determines the route. A remembered action sequence can inform an agent without turning its entire execution into a fixed program.

**Classroom Q&A: Who loads the workflows, and is this reinforcement learning?** The lecturer describes the demonstrated AWM setup as updating the system prompt between sessions, rather than requiring the model to request each workflow through a retrieval tool. He notes that putting the accumulated workflows directly in context has scaling limits ([lecture video, 40:35](https://youtu.be/qh5tP6PBZ6U?t=2435)). Asked about reinforcement learning, he draws an analogy to improving from experience and points ahead to text-based optimization ([lecture video, 39:54](https://youtu.be/qh5tP6PBZ6U?t=2394)). The mechanism here changes the supplied procedural context, not the model weights; the comparison does not establish a general sample-efficiency advantage over all RL methods.

The [results on PDF page 38](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=38) compare WebArena task success and show a learning curve on its maps split. AWM's displayed total success rate is 32.5%, versus 23.2% for AutoEval and 20.5% for BrowserGym in the autonomous-agent group. The website-specific scores vary, so the aggregate does not mean AWM wins on every website. The curve illustrates improvement from accumulated examples in the shown setting, rather than a general guarantee that a particular number of examples is sufficient.

### Skill files: package instructions for selective loading

The lecture next shows a skill directory containing a `SKILL.md` file and supporting resources ([PDF page 39](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=39)). The file has metadata describing the skill and a body containing instructions. Supporting files can supply additional documentation, templates, or code.

The [loading sequence on PDF page 40](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=40) keeps short skill descriptions in the initial context. After a user supplies a PDF task, the agent chooses to read the PDF skill, then follows a reference to more specific form instructions. This is selective loading: make a capability discoverable, then load the relevant detail when needed. It connects to Lecture 6's [context management patterns](06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75).

[![Claude starts with short skill descriptions, reads the PDF SKILL.md for a form-filling request, then loads the referenced forms.md instructions into context](../resources/lecture-07/claude-skill-loading.png)](../resources/lecture-07/claude-skill-loading.png)

*Anthropic's skill-loading diagram used on [PDF page 40](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=40), extracted unchanged from the supplied lecture PDF. The slide credits the [Claude Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview). Select the image to view it at full size.*

**Does a skill file prove the agent learned it from experience?** No. It is a way to package procedural information; the file may be authored or revised separately. Voyager and AWM illustrate how procedures can be obtained from experience, while the skill-file slides illustrate how instructions can be organized and supplied to an agent.

### Compare the representations and their limits

| Approach | What is retained? | How the slides show it being reused |
| --- | --- | --- |
| **Voyager** | Executable skills with descriptions used for retrieval | Retrieve relevant skills to help construct actions for a new task |
| **AWM** | Generalized workflow descriptions and action sequences | Include workflows in the system prompt to guide task execution |
| **Skill files** | Instructions and supporting resources | Discover skills through brief descriptions, then read relevant files |

The [limitation on PDF page 41](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=41) is robustness to **dynamic environments**, meaning environments whose behavior or conditions change. A procedure that worked before may no longer apply. The lecture also notes that skill files can be updated; updateability does not by itself establish that a file is current or correct.

**Practical extension:** If a booking website changes its form, a remembered procedure may refer to controls that no longer exist. An agent needs to inspect the present page and respond to failures rather than assume a past success establishes present applicability. This is an illustrative application of the slide's limitation, not a reported failure from the cited experiments.

**What to carry forward:** Procedural memory can preserve executable code, generalized action sequences, or written instructions. Inspect how the procedure was obtained, how it is found and supplied, and whether it still applies. Retrieval and reuse can improve an agent without changing its model weights.

**Learning check:** An assistant saves the exact clicks from one successful booking, including a particular flight ID. What must be generalized before those steps can help with another booking? How would reuse differ if the memory were executable code versus instructions in the prompt, and what could break if the website changed?

### Pattern 2: Tiered memory hierarchy (PDF pages 42-49)

The previous pattern asked how to preserve reusable procedures. A **tiered memory hierarchy** asks which information should be immediately available and which can remain outside the current context until needed. A *tier* is a level with a particular role in storage or access. The lecture illustrates this pattern through MemGPT and MemoryOS.

### MemGPT: give the model memory-management tools

The key idea in [MemGPT, credited to Packer et al. (2024), on PDF pages 43-44](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=43) is to give the language model tools to manage its own memory. The model still has a finite context window. The system maintains additional storage outside that window and exposes functions to move useful information into the active context.

[![MemGPT divides its finite context into system instructions, working context, a message queue, and output space, with tools connecting it to archival and recall storage](../resources/lecture-07/memgpt-memory-hierarchy.png)](../resources/lecture-07/memgpt-memory-hierarchy.png)

*The MemGPT architecture diagram used on [PDF page 43](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=43), extracted from the supplied lecture PDF. The slide credits [Packer et al., MemGPT](https://arxiv.org/pdf/2310.08560).*

| Component | Role in the slide's architecture | How it is managed |
| --- | --- | --- |
| **System instructions** | Supply the fixed MemGPT instructions in the prompt | Read-only in the diagram |
| **Working context** | Keep selected information directly in the prompt | The model can request writes and replacements through functions |
| **FIFO message queue** | Keep recent conversation messages in the active context | A queue manager handles messages; FIFO means first in, first out |
| **Recall storage** | Retain conversation history outside the active context | The queue manager writes it; the model can search it by strings or dates |
| **Archival storage** | Hold additional information outside the active context | Functions support reading and writing; the lecture labels its retrieval as vector-database search |

Here, **working context** names a particular editable region of MemGPT's prompt. In Part 2, **working memory** referred more broadly to what is available for the current decision. MemGPT's full prompt also contains system instructions and recent messages; it is not only that editable region.

The hierarchy makes a useful distinction: information can leave the message queue without being lost from the conversation record. Recall storage makes older exchanges searchable. Archival storage is a separate place for information the agent can retain and retrieve beyond the active prompt. Searching either store brings selected results into context; it does not make the whole store visible to the model at once.

**Why separate working context, the message queue, and external storage?** They have different jobs. The queue carries the recent exchange; working context keeps selected facts visible even after their original messages leave the queue. Recall storage preserves the conversation record, while archival storage holds information accessed on demand. Putting everything in the prompt would consume the finite context budget; keeping everything outside it would require retrieval even for frequently needed facts.

**Are both external stores vector databases?** The lecture annotates archival storage as a vector database and recall storage as string/date lookup ([PDF page 44](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=44)). Recall searches answer "what did we say?" over message history. Archival searches locate retained text or documents by relevance. The editable working context is prompt text, not a third external vector database. These are logical roles and access methods; the diagram does not require a particular database vendor or deployment layout.

**Classroom Q&A: Is a hidden named-entity recognizer choosing the recall query?** In the Six Flags example, the lecturer says that, to his knowledge, the LLM chooses the entity to search for, and the recall lookup can then use exact text matching. A separate named-entity recognition pipeline is not required by that explanation ([lecture video, 48:23](https://youtu.be/qh5tP6PBZ6U?t=2903)). Separate the model's choice of search terms from the store's matching mechanism; recognizing what to look up does not require every lookup to be vector search.

**Classroom Q&A: What happens to the KV cache when memory is rewritten?** The lecturer acknowledges that editing earlier context is not especially cache-friendly ([lecture video, 48:47](https://youtu.be/qh5tP6PBZ6U?t=2927)). More precisely, an unchanged prefix may remain reusable, while the changed portion and its dependent suffix need fresh computation. Improving the information in active memory and preserving cached computation are distinct objectives; more useful memory can still add inference cost.

**What do the function executor and queue manager do?** The model requests a memory operation through a function call. The **function executor** runs the requested operation; the **queue manager** maintains the message queue and recall record and assembles material for the next model call. A generated tool request is not itself a completed read or write.

**How should we follow the arrows?** The diagram contains a response loop and optional memory operations, not one pass through every store:

| Stage | Path through the diagram | Meaning |
| --- | --- | --- |
| **1. Receive input** | Incoming message → queue manager → FIFO queue | Add the new exchange to the active history and maintain its recall record. |
| **2. Run the model** | System instructions + working context + queue → model output buffer | The model generates output from the assembled prompt. The output buffer is generated text, not long-term storage. |
| **3. Dispatch a memory request** | Output → function executor | If the output requests a memory function, the runtime executes that operation. A direct response does not require visiting both stores. |
| **4a. Edit active information** | Function executor → working context | Append or replace a selected fact so it is present on a later call. |
| **4b. Access archival information** | Function executor ↔ archival storage | Search retained material or write information outside the active prompt. |
| **4c. Recover history** | Recall storage → runtime → queue | Retrieve relevant old messages and make the returned material available in context. Recall writes belong to the queue manager. |
| **5. Continue with results** | Function result → queue manager → FIFO queue → next model call | The model can reason over the returned text or error, request another operation, or respond. |

Stages 4a–4c are alternatives or repeated operations as needed, not mandatory steps in that order. Retrieval cannot inform a model decision until its result is included in a subsequent call.

**Practical extension: runtime details from the paper.** [MemGPT, Sections 2.1–2.4, PDF pages 2-4](https://arxiv.org/pdf/2310.08560#page=2), explains that the queue manager records incoming messages and outputs in recall storage. Under context pressure it warns the model, evicts older queue entries, and maintains a recursive summary; evicted messages remain retrievable. Function results and errors return through context. A requested heartbeat can trigger another model call after a function completes, enabling multi-step retrieval without waiting for another user message. These are runtime details beyond the slide's component labels; example warning thresholds in the paper are not universal requirements.

**Practical extension: walk through an old booking.** If a user asks which hotel they discussed last month, the model can request recall search, receive matching messages, and use those results on the next call. If the user supplies a lasting preference, the model may instead edit working context. Moving the preference into working context preserves a current note; it does not authorize rewriting the old conversation or automatically verify the preference's scope.

### Writing, replacing, and searching are different operations

The [examples on PDF page 45](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=45) show the model appending facts to working context after a memory-pressure alert, then replacing an outdated relationship fact when the user supplies an update. A **memory-pressure alert** signals that available context space is becoming limited. The point is to preserve selected information explicitly instead of depending on its original message staying in the recent queue.

The slide notes similar write tools for archival memory, but not recall memory. In this architecture, the model's editable notes and the conversation record have different write paths: the queue manager maintains recall storage. Updating a current fact therefore need not mean rewriting what the user historically said.

The [search examples on PDF page 46](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=46) retrieve an older conversation from recall storage and search uploaded documents in archival storage. The archival example uses **pagination**, meaning results arrive in manageable pages and another call can request the next page. The lecture says there is no need for a separate search call over working context because it is already in the prompt. Being present in context still does not guarantee that the model will interpret a fact correctly.

**Does this enlarge the model's context window?** It lets the system use more stored information over time while each model call still fits within the model's context limit. The model accesses outside information through tools; it does not see all stored history simultaneously.

The [results on PDF page 47](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=47), credited to CS224N, show improvements on a deep-memory-retrieval task: for example, the GPT-4 row rises from 32.1% accuracy to 92.5% with MemGPT. A separate document-retrieval plot shows MemGPT's displayed accuracy staying level across the tested retrieval counts. These are results for the shown tasks and configurations, not evidence that memory management always succeeds or that performance is independent of context size on every task.

### MemoryOS: short-term, medium-term, and persona memory

The [MemoryOS diagram on PDF pages 48-49](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=48), credited to Kang et al. (2025), organizes memory into three named tiers:

[![MemoryOS retrieves from short-term, medium-term, and long-term persona memory for response generation, with update paths between the tiers](../resources/lecture-07/memoryos-memory-hierarchy.png)](../resources/lecture-07/memoryos-memory-hierarchy.png)

*The MemoryOS architecture diagram used on [PDF page 48](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=48), extracted from the supplied lecture PDF. The slide credits [Kang et al., MemoryOS](https://arxiv.org/pdf/2506.06326).*

| Tier | What the diagram emphasizes |
| --- | --- |
| **Short-term memory (STM)** | Recent dialogue pages managed in a FIFO queue |
| **Medium-term memory (MTM)** | Dialogue chains organized into segments, with retrieval and activity-based management |
| **Long-term persona memory (LPM)** | User and agent persona information, including knowledge, traits, and profiles |

A **persona** is a representation of characteristics of a user or agent. A **segment** groups related material in the medium-term store. The diagram shows a segment's "heat" being compared with a threshold before an update to persona memory, and a deletion path for other segments. It also shows a query retrieving information from all three tiers for response generation. The slides introduce this organization without spelling out the heat calculation or all update rules, so the diagram alone should not be read as a complete implementation specification.

The response is fed back into short-term memory, while update paths carry information between tiers. This combines recent interaction, organized history, and longer-lived persona information rather than simply appending every exchange to one ever-growing prompt.

### What the two systems have in common

MemGPT emphasizes model-accessible tools for managing in-context and external memory. MemoryOS emphasizes three stores and the retrieval and update paths between them. Both separate what is stored from what is supplied for the next response. Their tier names are architecture choices, not replacements for episodic, semantic, and procedural memory types.

**Classroom Q&A: Is the main difference simply two tiers versus three?** The lecturer says that who manages memory is an important additional distinction. In his comparison, MemGPT's model requests operations such as archival writes, while MemoryOS uses a surrounding management workflow to make decisions based on how information is used ([lecture video, 53:30](https://youtu.be/qh5tP6PBZ6U?t=3210)). Recall queue management in MemGPT is already handled by the runtime, so this is a difference in emphasis, not a claim that one system is entirely model-controlled and the other contains no model decisions.

**Practical extension:** In a travel assistant, the latest flight-search result could remain in recent context, older booking discussions could stay searchable, and an enduring seat preference could be represented in a compact user profile. If the preference changes, both updating the profile and preserving the historical conversation can be useful. This example applies the hierarchy idea; it is not a reported deployment of either system.

**What to carry forward:** A memory hierarchy keeps selected information readily available while retaining other information for retrieval. Its quality depends on which information is kept active, what is updated or removed, and whether the system retrieves the right material when needed. Adding storage capacity alone does not resolve those decisions.

**Learning check:** A user changes their seat preference during a long conversation. The message later leaves the active queue. What should be updated in editable memory, what should remain in the conversation record, and how could the agent recover the original exchange? Why does adding archival storage not mean every model call can see all stored information?

### Pattern 3: Reflective memory consolidation (PDF pages 50-56)

Reusable reference: [observations and inferred memories](../concepts/observations-and-inferred-memories.md).

The third pattern asks what an agent can learn by interpreting its experiences before reusing them. **Reflective memory consolidation** turns experiences into lessons or higher-level insights that can be stored for later decisions. It adds derived information, rather than only retaining the original record or choosing which records to retrieve. The lecture illustrates this through Reflexion and Generative Agents.

### Reflexion: turn feedback into a lesson for the next attempt

The [refresher on PDF page 51](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=51), credited to Shinn et al. (2023), shows three roles:

| Role | What it does |
| --- | --- |
| **Actor** | Attempts the task and produces a trajectory of actions and observations |
| **Evaluator** | Assesses the attempt and supplies feedback |
| **Self-reflection** | Uses the experience and feedback to produce reflective text for memory |

The next attempt can use the stored reflection to change its behavior. In the diagram, the trajectory is short-term memory and reflective experience is long-term memory. The distinction is between retaining the attempted actions and retaining a lesson about that attempt. The loop also needs a stopping condition, such as success or a trial limit.

**Does "learning" here mean updating the model weights?** No. The reflection becomes information available to later attempts through memory and context. This revisits Lecture 6's [feedback-grounded revision](../concepts/feedback-grounded-revision.md): the usefulness of a lesson depends on the evidence behind its feedback, rather than how convincing its wording sounds.

The [HotPotQA plot on PDF page 52](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=52) compares chain-of-thought alone, chain-of-thought with episodic memory, and episodic memory plus Reflexion. The reflection condition improves across the displayed trials and reaches a higher proportion of solved tasks than the other two conditions. This supports an additional benefit from reflection in the shown setup; it does not show that any self-critique improves any task or that further trials always help.

### Generative Agents: observations, plans, and reflections in one stream

The lecture next introduces [Generative Agents, credited to Park et al. (2023), on PDF page 53](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=53). These agents inhabit a simulated town, carry out daily activities, and interact with one another. The simulation provides experiences that the agents can retain and use later.

The [architecture on PDF page 54](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=54) connects perception, memory, retrieval, planning, reflection, and action:

[![Generative Agents stores perceptions in a memory stream, retrieves memories for action, and adds plans and higher-level reflections back into the stream](../resources/lecture-07/generative-agents-memory-loop.png)](../resources/lecture-07/generative-agents-memory-loop.png)

*The Generative Agents architecture diagram used on [PDF page 54](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=54), extracted from the supplied lecture PDF. The slide credits [Park et al., Generative Agents](https://arxiv.org/pdf/2304.03442).*

Read the diagram as a loop:

1. **Perceive:** Record observations in the memory stream, a retained collection of experiences.
2. **Retrieve:** Select memories relevant to the current situation.
3. **Act and plan:** Use retrieved information for immediate behavior and longer-term plans.
4. **Reflect:** Derive higher-level insights from retrieved memories and add those insights to the stream for future use. Plans also feed back into the stream.

The original observations are already stored before reflection. Consolidation here does not mean that every raw record is replaced by a summary. The system adds another level of interpretation that can itself be retrieved later.

The [retrieval example on PDF page 55](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=55) shows why selection matters. The memory stream contains many observations, including irrelevant daily details. When asked what she is looking forward to, the agent retrieves memories about a Valentine's Day party and uses those to answer. The diagram lists **recency**, **importance**, and **relevance** as retrieval signals: how recent a memory is, how significant it is, and how well it fits the current situation. This slide illustrates retrieval supporting a response; it should not be mistaken for a complete example of generating a new reflection.

### Practical extension: a record and an inference are different memories

Suppose a travel assistant records that a user chose a morning flight on three trips. Those choices are observations of individual episodes. A reflection might infer that the user generally prefers morning departures. The inference could help with a new request, but it could also be wrong: perhaps those flights were cheaper or the meetings required early arrival.

This is an illustrative extension, not an example from the slides. It explains why a useful reflection should remain distinguishable from the evidence that led to it. The agent can check the original episodes or ask the user before treating an inferred pattern as an established preference. A compact, confident statement is not automatically more reliable than the observations it summarizes.

**Is reflection just summarization?** They can overlap. A summary can condense what happened; a reflection can derive a lesson or relationship that was not explicitly stated in any one event. That extra abstraction is what makes reflection reusable, and also what can introduce an unsupported conclusion.

### What the results establish

The [ablation chart on PDF page 56](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=56) shows the full Generative Agents architecture receiving higher believability ratings than versions with reflection, planning, or observation components removed. The plotted measure is a TrueSkill rating based on comparisons of believability. It is not a direct measure of factual memory accuracy, privacy, or task completion. The comparison motivates those components in this simulation without establishing that a reflective agent is reliable on every downstream task.

**What to carry forward:** Reflexion stores lessons from evaluated attempts; Generative Agents stores higher-level reflections alongside observations and plans. Both make past experience more useful by interpreting it. The benefit depends on the quality of the underlying observations, feedback, and inferences. The next pattern examines how memories are maintained as information accumulates or changes.

**Learning check:** An assistant observes three morning-flight bookings and stores "the user always prefers morning flights." Which part is episodic evidence, and which part is a derived semantic claim? What alternative explanation should it consider, and what would make the reflection safer to reuse?

### Pattern 4: Memory maintenance (PDF pages 57-66)

Reusable references: [memory updates and forgetting](../concepts/memory-updates-and-forgetting.md) and [inference-time scaling](../concepts/inference-time-scaling.md#preparation-before-the-request).

As information accumulates, an agent needs more than an append-only store. **Memory maintenance** prepares, organizes, and revises information so later tasks can use it. The lecture introduces sleep-time compute, A-Mem, and Mem0 as different approaches to this work. The pattern can overlap with reflection: reflecting derives lessons, while maintenance also concerns how existing representations and relationships change.

### Sleep-time compute: prepare context before a question arrives

The [sleep-time compute diagram on PDF page 58](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=58), credited to Lin et al. (2025), separates two phases. At **sleep time**, the system processes available context before receiving the later query. At **test time**, it answers a question using the prepared context. "Sleep" refers to preparation outside the immediate question-answering step, not a biological process.

The slide's example starts with facts about numbers and colors of balls. Instead of repeating the same deductions for each later question, an LLM can derive useful intermediate information in advance and retain it as **learned context**. Here, "learned" names the prepared context, not an update to the model's weights.

The [example on PDF page 59](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=59), credited to Letta, rewrites several statements about a user's favorite colors into a preference ordering. The slide describes sleep-time agents rewriting a primary agent's memories while it is inactive. This illustrates reorganizing information for future use, rather than simply preserving each sentence unchanged.

The [Stateful-AIME plots on PDF page 60](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=60) compare accuracy against average **test-time tokens per question** for sleep-time compute and parallel test-time sampling. They illustrate that prior processing can improve the accuracy-versus-query-time-compute tradeoff in the shown experiments. That horizontal axis does not include the earlier sleep-time work. A claim about total cost would also need to account for preparation and how many later questions benefit from it.

**Does this require knowing the exact future question?** The preparation phase uses the available context before the later questions. Its value depends on preparing information those questions can use; useful future relevance is not guaranteed merely because preparation occurred.

**Classroom Q&A: Could a sleep-time agent use tools, not just reason?** The lecturer recalls, with uncertainty, that the discussed experiment used reasoning rather than tools, then suggests a broader background agent as a possible extension. He immediately raises the safety question of what that agent would do while the user is not watching ([lecture video, 1:03:22](https://youtu.be/qh5tP6PBZ6U?t=3802)). That hypothetical extension should not be presented as a demonstrated capability of the paper. Background preparation and permission to execute consequential actions are separate design decisions.

### A-Mem: make the memory store itself adaptive

The lecture's [A-Mem overview on PDF page 61](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=61), credited to Xu et al. (2025), places an agentic memory component between the task agent and its store. The slide summarizes the idea as an agent for memory management. This assigns memory organization its own reasoning work rather than treating the store as passive storage.

[![A-Mem contrasts a task agent reading and writing a traditional store with an agentic memory component that manages memory operations](../resources/lecture-07/a-mem-agentic-memory.png)](../resources/lecture-07/a-mem-agentic-memory.png)

*The A-Mem comparison diagram used on [PDF page 61](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=61), extracted unchanged from the supplied lecture PDF. The slide credits [Xu et al., A-Mem: Agentic Memory for LLM Agents](https://arxiv.org/pdf/2502.12110). Select the image to view it at full size.*

The [architecture on PDF page 62](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=62) shows four connected operations:

[![A-Mem constructs notes from conversations, links related memories, evolves existing notes, and retrieves relevant memories using query embeddings](../resources/lecture-07/a-mem-memory-operations.png)](../resources/lecture-07/a-mem-memory-operations.png)

*The A-Mem architecture diagram used on [PDF page 62](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=62), extracted unchanged from the supplied lecture PDF. The slide credits [Xu et al., A-Mem: Agentic Memory for LLM Agents](https://arxiv.org/pdf/2502.12110). Select the image to view it at full size.*

| Operation | Role in the diagram |
| --- | --- |
| **Note construction** | Turn interaction content into a note with attributes such as timestamp, context, keywords, tags, and an embedding |
| **Link generation** | Retrieve related notes and use a model to establish connections |
| **Memory evolution** | Revise related memories as new information is incorporated |
| **Memory retrieval** | Use a query representation to find relevant notes for the task agent |

A **link** records a connection between notes. An **embedding** supplies a numerical representation for similarity retrieval; it does not itself establish that two memories have the same meaning. The diagram separates finding candidate neighbors from the model's work to link or evolve memories. An insertion can therefore affect how older notes are organized, not only add a new standalone item.

**Why separate construction, linking, and evolution?** Construction asks, **"What note should represent this interaction?"** Linking asks, **"Which existing notes are meaningfully connected to it?"** Evolution asks, **"Does the new information change how an older note should be described?"** A useful connection does not necessarily require rewriting an old note, and changing a description is not the same as merely attaching a link. Keeping these decisions distinct makes the role of each operation clear.

**What is stored—is this a vector database or a graph?** The diagram shows structured notes with content, timestamps, contextual descriptions, keywords, tags, and embeddings, plus links connecting related notes. Embeddings support similarity search; links express relationships chosen after examining candidate notes. It is therefore useful to think of **searchable notes plus a link network**, rather than assume that everything is either a plain vector or a standalone graph-database record. The slide does not specify a database product.

**What do the "boxes" mean?** They visualize related groups of notes, not mandatory physical folders, separate databases, or one exclusive category per memory. **Practical extension from the paper:** [A-Mem, Figure 2 and Sections 3.1–3.4, PDF pages 3-5](https://arxiv.org/pdf/2502.12110#page=3), defines notes with original content, generated attributes, embeddings, and links. Embeddings select neighboring candidates; an LLM decides links. After linking, the system considers updates to retrieved notes' contextual descriptions, keywords, and tags. The figure caption allows a note to participate in multiple boxes and describes accessing linked neighbors during retrieval. These details explain the drawing; they do not require a particular storage backend.

**In what order do the arrows run?** Separate the **write/maintenance path** on the left and center from the **query path** on the right:

| Path and step | Arrow or operation | What it does |
| --- | --- | --- |
| **Write 1: construct** | Interaction → note-construction LLM → note | Represent a new interaction with content and descriptive attributes. |
| **Write 2: find neighbors** | New note → retrieval from existing memory → top-`k` candidates | Find older notes to examine in relation to the new one. Here, `k` is the number of retrieved candidates. |
| **Write 3: link** | Candidate notes → link-generation reasoning → stored links | Decide which connections to retain; similarity alone is not a confirmed relationship. |
| **Write 4: evolve** | New information and related notes → evolution LLM → revised notes | Consider how existing descriptions and organization should change. |
| **Read 1: encode a query** | Query → text model → query embedding | Represent the current information need for search. This is an embedding encoder, not necessarily the task agent's generative model. |
| **Read 2: retrieve** | Query embedding → stored memory → relevant notes | Select stored material relevant to the current query. |
| **Read 3: use results** | Retrieved memory → task agent | Supply the selected context so the agent can answer or act. |

The query path uses the memory state available then; it is not a mandatory last step of every insertion. Likewise, the new-note neighbor search supports maintenance, whereas the query search supports the current task. The two retrievals may use embeddings while answering different questions.

**Practical extension: why linking and evolution differ.** A first note records a request to build a cache; a later note records a request to add an LRU eviction policy to that cache. Linking can connect the two episodes as work on the same system. Evolution can refine an older note's description to make the continuing project easier to find. This interpretation follows the conversations pictured in the slide; it is not proof that a specific generated link or revision is correct. Neither a link nor a revised description establishes that the requested code change was completed.

### Mem0: extract candidates, then resolve updates

The [Mem0 architecture on PDF page 63](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=63), credited to Chhikara et al. (2025), separates **extraction** from **updating**. The extraction phase uses messages, a conversation summary, and recent message context to propose memories. The update phase retrieves similar existing memories and decides how the candidates should affect the store.

[![Mem0 extracts candidate memories from conversation context, retrieves similar stored memories, and selects ADD, UPDATE, DELETE, or NOOP operations](../resources/lecture-07/mem0-memory-update.png)](../resources/lecture-07/mem0-memory-update.png)

*The Mem0 extraction-and-update diagram used on [PDF page 63](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=63), extracted from the supplied lecture PDF. The slide credits [Chhikara et al., Mem0](https://arxiv.org/pdf/2504.19413).*

**Why separate extraction from update?** They answer different questions. Extraction asks, **"What potentially useful information did this exchange contain?"** Updating asks, **"Given what is already stored, what should change?"** The "New extracted memories" box therefore contains candidates, not facts already committed to the database. A new sentence might add information, repeat an existing fact, or contradict it. Writing every extraction directly to storage would bypass that comparison.

**Practical extension: an example of the two decisions.** Suppose memory already says that a user lives in Boston, and the user now says, "I moved to Seattle last month." Extraction identifies the newly reported location. The update phase compares it with the Boston memory before deciding how to represent the change. If Seattle is already recorded, there may be nothing to change. The same extracted candidate can therefore lead to different operations depending on the current store. The update mechanism still depends on correct extraction and retrieval; it does not guarantee that every conflict will be found.

**What is the database—is it a vector database?** For the base Mem0 architecture, yes: the paper specifies dense-vector similarity search during updating. The cylinder also represents the repository supplying summary/history context, rather than a complete schema or a requirement that all information occupy one vector collection. A useful distinction is between **memory text**, which the LLM can read, and an **embedding**, its numerical search representation. Similarity retrieves candidate records for comparison; it does not itself decide whether to overwrite them.

**Practical extension: picture a memory record.** A record could contain an ID, text such as "the user lives in Boston," an embedding of that text, and metadata such as its user and timestamp. This is an illustrative layout, not a schema specified by the diagram. The embedding helps find the old location fact even though the new sentence says "moved to Seattle" rather than repeating its exact words; the updater reads the retrieved text to assess the relationship.

**Practical extension: details from the source paper.** [Section 2.1, PDF pages 3-5](https://arxiv.org/pdf/2504.19413#page=3), says a new message pair triggers extraction using a stored summary and recent history. A separate asynchronous process periodically refreshes the summary. For each extracted fact, the updater retrieves the top `s` similar memories using embeddings; an LLM selects operations through function calling, and the system executes them. The reported experiment uses `m = 10` previous messages and `s = 10` similar memories. These are experiment settings, not universal requirements or values specified by the lecture diagram. The graph variant on the next slide is a distinct representation.

**In what order do the arrows run?** Read the main path in the slide as these dependencies:

| Step | Arrow or connection in the diagram | What happens |
| --- | --- | --- |
| **1. Receive an exchange** | Messages → extraction phase | New messages provide the material from which to extract candidates. |
| **2. Supply context** | Database → extraction's summary and recent messages | Existing conversation context helps interpret that exchange. These reads precede extraction's use of the context; the diagram does not require them to run serially. |
| **3. Extract candidates** | Extraction LLM → "New extracted memories" | The model proposes salient information from the exchange. It has not yet selected storage operations. |
| **4. Find related stored facts** | Database → "Top `s` similar memories" | For each candidate, similarity retrieval supplies existing memories to compare. The candidate is needed to determine which memories are similar. |
| **5. Choose an operation** | Candidate and similar memories → update LLM / tool call | The model compares new and existing information and selects ADD, UPDATE, DELETE, or NOOP. |
| **6. Apply the change** | Update phase → "New memories" → database | The system executes the selected operations and persists the resulting state. NOOP leaves the relevant memory unchanged. |

The **Summary Generator → database** arrow is a separate background path. The paper describes periodic asynchronous refresh, so do not read its placement as a mandatory step that must finish after every exchange before updating can proceed. Likewise, the database's outgoing arrows are reads and the final returning arrow is a write; they are not repeated copies of one operation.

**Is the similar-memory lookup answering the user?** Not in this diagram. It searches using an extracted candidate to decide how to maintain memory. Retrieving memories for a later user question serves a different purpose. The figure focuses on memory ingestion and maintenance, not the complete response-generation pipeline.

The lecture names four memory actions on [PDF page 64](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=64):

| Action | Meaning |
| --- | --- |
| **ADD** | Insert a new memory |
| **UPDATE** | Revise an existing memory |
| **DELETE** | Remove a memory from the managed store |
| **NOOP** | Make no change; short for "no operation" |

The graph-memory variant pictured on page 64 extracts entities and relations, detects conflicts with existing graph information, and resolves updates. A **relation triplet** represents an entity, a relationship, and another entity. The lecture describes this as a background workflow that detects conflicts and updates memories. The presence of a conflict detector is a mechanism for handling disagreement, not proof that every conflict will be resolved correctly.

### Practical extension: a correction should not become two current facts

Suppose a user says, "I used to prefer window seats; I now prefer the aisle." The system may need to update its current preference memory rather than simply append "prefers aisle" next to an equally current "prefers window." If the current preference already says aisle, NOOP may avoid a duplicate. A genuinely new dietary preference may require ADD. DELETE may be appropriate for information that should no longer be retained under the application's policy.

These are illustrative applications of the operation names, not rules established by the slides for every system. Removing a managed memory also does not by itself establish deletion from conversation logs, backups, or other stores. Those are separate retention decisions.

### Compare all four patterns

The [recap on PDF page 66](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=66) compares the patterns by what they retain, when they write and read, and their tradeoffs:

| Pattern | What it retains | When it writes / reads | Main tradeoff |
| --- | --- | --- | --- |
| **Learning procedures from experience** | Reusable code, workflows, or procedures | Write after useful trajectories or offline induction; read for a related task | Reuse saves effort, but procedures can become stale |
| **Tiered memory hierarchy** | Compact active information plus external detail | Write as information arrives or context pressure grows; use active memory directly and retrieve external memory on demand | Smaller active context requires reliable memory management |
| **Reflective memory consolidation** | Lessons and higher-level inferences | Write after feedback or accumulated observations; read during relevant reasoning and planning | Abstraction improves reuse but can introduce unsupported conclusions |
| **Memory maintenance** | Revised facts, links, indexes, and prepared representations | Write on new evidence, insertion, or background work; read through the maintained store | Better organization requires compute and can lose information |

These patterns can coexist. A system can keep reusable skills, organize information into tiers, derive reflections, and maintain the resulting memories. They describe design choices rather than four mutually exclusive products.

**What to carry forward:** Memory maintenance prepares context and keeps the store useful as information changes. Sleep-time compute emphasizes advance processing, A-Mem emphasizes evolving linked notes, and Mem0 emphasizes explicit update decisions. Each introduces work and opportunities for error that should be included in evaluation.

**Learning check:** A profile contains an old window-seat preference, and the user now requests aisle seats. How would UPDATE differ from ADD or NOOP? What historical evidence might remain outside the profile? If background processing makes the next response faster, what else must be counted before claiming the system costs less overall?

## Part 4: Evaluating agent memory (PDF pages 67-94)

### What should a memory evaluation test?

Part 3 described mechanisms for storing, retrieving, and maintaining information. Evaluation asks whether those mechanisms help the agent do the intended work. A **benchmark** is a collection of tasks and scoring rules used to compare systems. The lecture starts with [four desired properties on PDF page 68](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=68):

| Property | Beginner's question |
| --- | --- |
| **Realistic** | Do both the stored material and the requests resemble the intended use? |
| **Long-context** | Is there enough history to exercise the need for memory? |
| **Challenging** | Can the tasks expose meaningful differences and failures? |
| **Verifiable** | Can we determine whether an answer or task outcome is correct? |

The slide calls the source collection a **haystack**: a large body of material containing relatively little information relevant to a particular query. **Ground truth** is the reference answer or outcome used for scoring. The lecture's long-context requirement motivates testing memory beyond short exchanges that already fit comfortably in context; it does not make every small diagnostic test useless.

The [overview on PDF page 69](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=69) introduces four benchmarks. Read them as different views of memory use, not interchangeable leaderboards.

**Classroom Q&A: Is there one standard metric for memory quality, latency, and cost?** The lecturer says that common benchmarks exist, but he does not see an established single reporting standard covering all these trade-offs. Papers often report their benchmark's task accuracy, sometimes with latency or other measures ([lecture video, 52:20](https://youtu.be/qh5tP6PBZ6U?t=3140)). This is his assessment of the literature at lecture time, not a claim that no useful comparison is possible. Name the task, model, memory setup, and measured costs before comparing scores.

### LoCoMo: recall and reason over long conversations

[LoCoMo, credited to Maharana et al. (2024), on PDF pages 70-74](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=70) uses long simulated conversations. Its task overview includes question answering, event summarization, and multimodal dialogue generation. **Multimodal** means involving more than text alone, such as shared images. The question-answering categories include single-hop, multi-hop, temporal, and adversarial questions: retrieve one relevant fact, combine facts, reason about time, or recognize a question that cannot be answered from the evidence.

The [construction diagram on PDF page 72](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=72) uses a Generative Agents-style architecture with personas, events, memory, and reflection to generate conversations, followed by human editing for consistency. It connects the previous architecture section to benchmark construction, but simulated consistency is not the same as matching real user-assistant interaction.

The [RAG results on PDF page 73](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=73) report both retrieval recall and answer quality. **Recall@k** measures whether relevant evidence reaches the top `k` retrieval results; answer **F1** measures overlap between the predicted answer and reference answer using precision and recall. These are different measures, so their numbers should not be treated as directly interchangeable. The lecture's lesson is that obtaining useful memories does not guarantee using them correctly.

The [properties slide on PDF page 74](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=74) notes roughly 16.6k tokens per conversation and flags the realism limitation of simulated conversations between users. Question answering has reference answers, but that does not imply every task in the benchmark has the same scoring method. The next benchmark moves toward evolving preferences in user-assistant conversations.

### PersonaMem: track preferences as they change

[PersonaMem, credited to Jiang et al. (2025), on PDF pages 75-80](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=75) tests whether responses reflect a user's history and changing preferences. The food example from Part 1 reappears: a useful response accounts for a later allergy and preference update, rather than simply repeating the earliest preference.

The [construction on PDF page 77](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=77) builds personas and time-dependent personal histories, expands them into conversations on multiple topics, and orders the sessions into a long history. The [question example on PDF page 78](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=78) asks the system to choose an appropriate response from alternatives. Incorrect alternatives are **distractors**: plausible options that test whether the system actually uses the relevant information.

The [results on PDF page 79](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=79) compare GPT-4o and GPT-4o-mini with and without Mem0 or RAG across question types. Memory mechanisms help in many displayed conditions, but the gains vary and some conditions decline. The figure is not evidence that one mechanism wins for every type of preference question.

The [properties on PDF page 80](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=80) highlight histories approaching one million tokens and checkable multiple-choice answers. Choosing among supplied responses still differs from generating and carrying out an appropriate action. That distinction motivates testing memory over agent trajectories next.

### LongMemEval-v2: remember details from agent trajectories

[LongMemEval-v2, credited to Wu et al. (2026), on PDF pages 81-86](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=81) uses histories of web-agent actions and observations. It asks about facts, changing information, workflows, unexpected interface details, and cases where the history does not support the question's premise. **Premise awareness** means recognizing that a question assumes something that may not be true.

The [construction slide on PDF page 84](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=84) describes agent rollouts from four web environments, human-curated questions, and a large collection of trajectories with only a few containing the answer. A **rollout** is a recorded run through an environment. The [recap on PDF page 94](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=94) lists tens of millions of tokens for the illustrated LongMemEval-v2 contexts, making evidence selection a central challenge.

There is a source-detail caveat: the [properties slide on PDF page 86](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=86) describes multiple-choice questions, but the [format chart on PDF page 83](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=83) explicitly includes multiple-choice, short-answer, and free-form answers. The narrower lesson is that recalling answers about earlier observations still differs from executing a new task, regardless of the answer format.

The [results on PDF page 85](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=85) compare accuracy and latency. The lecture highlights strong filesystem-based results while noting that the filesystem and retrieval systems use different underlying models. A **confound** is another changing factor that could explain a result: here, model capability changes alongside the memory approach. The plot therefore does not isolate a causal advantage of files over retrieval. A cleaner comparison would hold the model and other execution settings fixed.

### MemoryArena: use memory to complete tasks across sessions

[MemoryArena, credited to He et al. (2026), on PDF pages 87-92](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=87) evaluates agents completing successive subtasks, with memory carried between sessions. The [loop on PDF page 88](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=88) connects memory updates, agent actions, and environmental feedback.

[![MemoryArena combines agent actions, environmental feedback, and memory updates across sessions, with relevant memory retrieved for each subtask](../resources/lecture-07/memoryarena-evaluation-loop.png)](../resources/lecture-07/memoryarena-evaluation-loop.png)

*The evaluation-loop diagram used on [PDF page 88](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=88), extracted from the supplied lecture PDF. The slide credits [He et al., MemoryArena](https://arxiv.org/pdf/2602.16313).*

The [environments on PDF page 89](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=89) include bundled shopping, group travel planning, progressive web search, and formal reasoning. In the [travel example on PDF page 90](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=90), one session plans a trip for Tracy; a later traveler joins with both shared trip requirements and individual preferences. The agent must produce a plan that respects accumulated constraints, rather than only answer what Tracy previously said.

The lecture [rates the benchmark favorably against its four criteria on PDF page 92](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=92): the tasks have long histories, multiple constraints, and verifiable outcomes. The [results on PDF page 91](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=91) show substantial room for improvement, including weak results for the displayed memory-agent group. The slide also warns that a complex task's failure cannot be attributed entirely to memory: planning, tool use, and reasoning can fail even when the relevant information is available.

### Compare the questions each benchmark answers

| Benchmark | Memory source | Main evaluation question | Limit to keep in view |
| --- | --- | --- | --- |
| **LoCoMo** | Simulated conversations between personas | Can the system recall and reason over a long dialogue history? | Simulated user-user dialogue differs from an assistant's operational history |
| **PersonaMem** | Simulated user-assistant histories with evolving preferences | Can it choose responses aligned with current preferences and their history? | Selecting a response is different from generating one and acting |
| **LongMemEval-v2** | Web-agent trajectories | Can it recover detailed knowledge from a large action-and-observation history? | Answering about prior work does not establish new-task competence |
| **MemoryArena** | Experience from successive task sessions | Can it use accumulated information to complete tasks under constraints? | Final failure can reflect problems beyond memory |

The [lecture recap on PDF page 94](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=94) presents these as useful examples with different domains and context profiles. A score from one should not be read as a universal ranking across the others.

**Classroom Q&A: Must memory be a separate system outside the agent harness?** The lecturer says memory access is part of the harness: it provides the read/write tools and controls how information reaches the model. Whether explicit external lookup is needed depends on the task and history length; some tasks can fit their information in context ([lecture video, 1:14:00](https://youtu.be/qh5tP6PBZ6U?t=4440)). An architectural memory box describes a responsibility, not a requirement for a separate service or process.

### Practical extension: diagnose where a memory failure occurred

For the travel assistant, test a sequence in which a user supplies a seat preference, later changes it, and eventually resumes a booking. Check the system in stages:

1. **Retention and maintenance:** Did it store the update and distinguish it from the earlier preference?
2. **Retrieval and context:** Did the current preference reach the model for the booking request?
3. **Interpretation:** Did the model use the update correctly, including any conditions on it?
4. **Task outcome:** Did the booking proposal or action satisfy the relevant constraints?

This is a proposed diagnostic example, not a benchmark from the slides. It combines their distinction between retrieving evidence and using it with their warning about attributing whole-task failures to memory. Holding the model and task settings fixed, comparing memory configurations, and recording storage, preparation, retrieval, and response costs would make the comparison more informative.

**What to carry forward:** Evaluate memory on realistic histories and requests, sufficient scale, meaningful difficulty, and checkable outcomes. Separate retrieval success from correct use and final task success. Read results with their model, task, answer format, and cost settings; a sophisticated memory controller is not automatically better.

**Learning check:** A system retrieves the user's updated seat preference but proposes the old seat type. Is the immediate problem retrieval or use? If it proposes the right seat but fails to complete the booking because a tool errors, what would a task-success score tell you, and what additional trace would you need?

## Part 5: Challenges and open problems (PDF pages 95-100)

Reusable reference: [appropriate use of personal memory](../concepts/appropriate-use-of-personal-memory.md).

### Choosing what to remember and what to forget

The [closing overview on PDF page 96](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=96) identifies three unresolved challenges: retention and forgetting, trust and privacy, and appropriate use. Each concerns a decision that a storage mechanism alone cannot settle.

The [retention slide on PDF page 97](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=97) starts from a difficulty: **future relevance is unknown when a memory is created**. Keeping everything increases retrieval, context, and maintenance costs. Forgetting can instead remove useful evidence or an unresolved commitment, meaning something the agent still needs to do or follow up on.

The slide's scheduling example illustrates why extraction also requires interpretation. A user selects a Thursday meeting after joking about early meetings and pastries, then specifies a thirty-minute duration and its purpose. The concrete meeting arrangement is different from the humorous wording around it. Treating every phrase as an enduring preference would lose that distinction.

**Is storing everything the safest way to avoid forgetting?** It preserves more material, but the lecture explicitly identifies costs of retention. It also leaves the later selection problem: a large store still needs a way to find relevant evidence and avoid treating irrelevant or ambiguous material as a current fact. Conversely, a compact memory that drops a commitment can make continuing a task impossible. The slide frames this as a tradeoff, not a solved rule for what every agent should retain.

### Trust: stored procedures can be poisoned

The [example on PDF page 98](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=98), credited to Chen et al. (2024), shows that procedural memory can become an attack route. **Memory poisoning** means placing malicious material into a memory or knowledge store so later retrieval influences the agent's behavior. In the illustrated framework, malicious demonstrations are retrieved for a triggered request and can steer the agent toward an adversarial action.

This connects back to the advantage of procedural reuse: retrieved examples can influence how the agent acts. A demonstration's presence in a store does not establish that it is a trustworthy procedure. The slide demonstrates a possible failure mechanism, not that every memory system is equally vulnerable or that a specific defense eliminates it.

### Privacy and user control: knowing is different from disclosing

The [privacy example on PDF page 99](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=99), credited to Shao et al. (2025), concerns an agent sending a work summary to a manager while having access to private information about the user's job search. The risk is that information available to the assistant may be inappropriate for that recipient or purpose.

This is not necessarily a false-memory problem. The information can be accurate, relevant to some private discussion, and still unsuitable for a work email. Adding memory extends the information the agent may draw on; it does not establish where that information may be shared. The slide warns that agents may not fully understand what users intend to keep private.

**Practical extension:** For a work-summary assistant, distinguish what it can retain, what it may use to reason, and what it may disclose to the recipient. Useful controls could let the user inspect and correct memories, specify sensitive information, and review an outgoing summary. Stored material should not grant itself authority to send data or change the user's instructions. These are design considerations motivated by the lecture's risks, not defenses demonstrated as sufficient by these slides.

The paper behind the example on PDF page 99 is covered in the [Lecture 1 companion on PrivacyLens](01e-privacylens.md).

### Appropriate use: a true memory can still be irrelevant

The [over-personalization example on PDF page 100](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=100), credited to Hu et al. (2026), shows a response to a question about young voters that unnecessarily incorporates personal memories about healthy habits and the user's children. **Over-personalization** means tailoring a response with personal information beyond what the current request calls for.

The model need not invent anything for this to go wrong. A retrieved fact may be true but irrelevant, distracting, or unwanted in the current interaction. The lecture distinguishes two possible directions: improve retrieval so unhelpful memories are not supplied, or improve the model's ability to ignore unimportant context. It says neither is fully solved and notes that users differ in how much personalization they want.

This sharpens the evaluation lesson from Part 4. We need more than a check that the correct fact was stored or retrieved; we also need to check whether using it was appropriate. Sometimes the right decision is to leave a memory unused.

### Three questions before reusing a memory

| Challenge | Question for the current task |
| --- | --- |
| **Retention and forgetting** | What evidence or commitment must survive, and what would be costly or misleading to retain? |
| **Trust, privacy, and control** | Is the memory trustworthy, and is this use or disclosure appropriate for this recipient and purpose? |
| **Appropriate use** | Does the memory help answer this request, or is it unnecessary personalization? |

**What to carry forward:** Useful memory requires choices about retention, trust, disclosure, and relevance. A fact being stored, true, or retrievable does not establish that it should shape every response or be shared with another person.

**Learning check:** An assistant remembers that a user is privately exploring new jobs and is asked to send a weekly work update to their manager. Why could retrieving an accurate memory still produce a bad outcome? Separately, if the user jokes about disliking early meetings, what should the assistant distinguish before recording a lasting scheduling preference?

### Connect the five parts

The [lecture summary on PDF pages 101-102](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=101) returns to the same sequence. Memory supports personalization, learning from experience, and continuity. Its content can be episodic, semantic, or procedural, while working memory supplies the current decision. Architectures decide what to retain, when to access it, and how to organize and maintain it. Evaluation tests whether those mechanisms improve realistic outcomes; the closing challenges ask whether the agent remembers and uses information appropriately. [PDF page 103](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=103) points ahead to multi-agent systems.

## Practice connections

**Practical extension:** The cases examine particular memory systems; neither establishes general memory accuracy or downstream task success.

| Course idea | Case and evidence | Question to carry into your own system |
| --- | --- | --- |
| Storage is separate from retrieval and use. | [A personal agent OS's memory](../field-notes/personal-agent-os-memory.md): a firsthand audit found a mistaken auto-loading assumption and explains what recorded reads can and cannot show. | What observation would establish that a stored fact reached the current model call? |
| Maintenance does not automatically retire prose whose sources changed. | [Shared compiled wiki](../field-notes/shared-compiled-wiki-citation-recheck.md): a pinned-code study shows stale pages remaining readable after a replacement fails a lexical citation gate. | How should a reader handle an old claim whose source changed, even if its prose still looks authoritative? |

Continue with [Context and memory](../PRACTICE_PATHS.md#context-and-memory).

[lecture-slides]: https://web.stanford.edu/class/cs329z/slides/lecture07.pdf
