# Learn with an AI assistant

You can use these notes with an assistant that can read files in a local checkout, or upload the relevant Markdown files to a chat assistant. A link to the repository works only if that assistant can fetch web pages; verify that it actually read the files before relying on its answer.

## A study session

The [study guide](STUDY_GUIDE.md) suggests what to read. For a topic that spans lectures, use one of its [reading routes](STUDY_GUIDE.md#learn-a-topic-in-order) and start with the first step you can't yet explain. For a specific engineering question, use one of its [question paths](STUDY_GUIDE.md#answer-a-specific-question), which compare cases and end with an exercise. Neither requires loading every linked page.

1. Open [the index](INDEX.md) and the [lecture page](INDEX.md#lectures) you want to study, or give those files to your assistant. If you have a practical question instead, choose a [question path](STUDY_GUIDE.md#answer-a-specific-question). Open related concept and field-note pages when a question or topic calls for them.
2. In its opening message, have the assistant ask what you already know and show a provisional roadmap, completion criteria, and a rough estimate of the time or number of interactions. The roadmap should include reflection questions from the lecture and any relevant pages it has opened, and say whether each will be covered now, deferred to a named later topic, or treated as optional. The assistant can adjust the roadmap after you answer. If you are continuing from an earlier session, have it read your progress file first (attaching it with `@` is more reliable than asking it to read the file), review briefly what was covered, and check what you still remember before the first exercise.
3. Ask the assistant to explain one idea, then ask you to apply it to a new example. Answer in your own words before asking for feedback. After feedback, have the assistant offer one or two more examples in different situations, so you can see the idea applied again and deepen your understanding — especially useful when your answer revealed a misunderstanding.
4. Have the assistant cite the note behind each claim and, when it can access the original lecture PDF, the relevant slide. If a slide's extracted text is sparse, the assistant should first check whether the slide's content is presented as an image; if so, it must render the page as an image and read the image itself before concluding the slide has no answer. If rendering or text extraction fails because no PDF tool is installed, that is a missing tool rather than an unavailable slide; the assistant should name the tool the error identifies instead of reporting the source as inaccessible. Treat field notes as personal experience, not as course claims.
5. Keep the roadmap visible as the session progresses, marking topics as completed, current, or upcoming. Estimates may change based on your answers.
6. End with a short recap: what you understood, what remains uncertain, and which source to read next. Once a lecture's closing reflection questions are answered, then have the assistant list the session's applied questions and answers in bullet points. If you want to share a question, source, or experience, have the assistant help draft a small contribution and suggest where it belongs. If you will continue in another session, have the assistant keep a progress file and update it after each completed topic and again at the end: roadmap status, a few lines on each completed topic, misunderstandings to revisit, and where to start next. Updating after each topic means an interrupted session loses at most one topic. Keep the file in `local-notes/`, which Git ignores, or in a folder outside the repo if your assistant cannot write inside the checkout or you want the file to survive a fresh clone. Name lectures and topics rather than relying on file paths, which can change between sessions.

### Start studying

> Help me study a CS 329Z lecture from this repo. Ask which lecture if I haven't chosen one. If I have a progress file from an earlier session, read it first and briefly review it with me. Read INDEX.md and that lecture note first; open related concept or field-note pages only when they help answer a question or develop the current topic. Before teaching, confirm you can open the lecture's slide PDF by reporting its page count and the title of one slide the note cites, without summarizing its content; if you cannot, tell me what you observed: no slide PDF listed on the course page, a download that failed, or a downloaded PDF you could not read or render. Name the missing tool when the error identifies it. Then ask what I already know and give me a short roadmap. Teach one concept at a time and check my understanding with examples. Cite the notes and slides when accessible, distinguish course material from field notes, and say when a source is unavailable. If a slide's text extraction is sparse, first check whether the slide's content is presented as an image; if so, render the page as an image and read it before concluding it has no answer. End with a brief recap and what to read next. If I keep a progress file, update it after each topic and with the recap. Once the lecture's closing reflection questions are answered, then list the session's questions, my answers, and the feedback given.

### Learn from a field note

Start with a lecture's **Practice connections**, or choose a question in the [study guide](STUDY_GUIDE.md#answer-a-specific-question). Tell the assistant whether you are trying to understand a concept, make a design decision, or debug a failure. You do not need your own deployed system; a hypothetical example is enough.

1. Explain the relevant course idea first, using the linked lecture or concept page.
2. Read one case. Identify the author's situation, decision, evidence, and limits. Separate observed behavior, source-code findings, illustrations, and proposed improvements; do not turn a small experiment into a general recommendation.
3. Answer the case's question in your own words, then propose a decision or check for your situation. Ask what evidence would support or change that decision.
4. When useful, compare a second case with a different failure or constraint. Close with what transfers, what does not, and what remains unverified. Add unresolved questions to the session recap, rather than requiring every path to be completed.

> Help me explore [my question] using the question paths in STUDY_GUIDE.md. Ask about my goal and situation, explain one relevant concept, then read one field note with me. Distinguish observations from proposals and explain what the evidence supports. Ask me to apply the idea before giving feedback or introducing a contrasting case. Cite the pages you actually read.

### Turn a discussion into a contribution

> I have a question, source, or experience to add to these notes. Ask one clarifying question at a time, help me connect it to the existing material, and draft a small contribution in my words. Suggest where it belongs, or an issue if the placement is unclear. Do not invent evidence or submit anything before I review it.

The notes are a companion to the [original course materials](https://cs329z.stanford.edu/), which you can open alongside the assistant's explanations.

## A scripted trace you can read or change

The CoT and ReAct comparison in [Lecture 1](lectures/01-introduction-to-agentic-systems.md#scripted-illustration-no-llm-call) includes a short scripted trace. The [runnable copy](examples/react-trace/README.md) labels itself as a scripted illustration and does not call a language model. If you want to change a passage, that page has a prompt for Claude Code, Codex, or Cursor.
