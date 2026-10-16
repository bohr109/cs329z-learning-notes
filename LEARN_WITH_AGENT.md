# Learn with an AI assistant

You can use these notes with an assistant that can read files in a local checkout, or upload the relevant Markdown files to a chat assistant. A link to the repository works only if that assistant can fetch web pages; verify that it actually read the files before relying on its answer.

## A study session

1. Open [the index](INDEX.md) and the [lecture page](INDEX.md#lectures) you want to study, or give those files to your assistant. Open related concept and field-note pages when a question or topic calls for them.
2. In its opening message, have the assistant ask what you already know and show a provisional roadmap, completion criteria, and a rough estimate of the time or number of interactions. The roadmap should include reflection questions from the lecture and any relevant pages it has opened, and say whether each will be covered now, deferred to a named later topic, or treated as optional. The assistant can adjust the roadmap after you answer.
3. Ask the assistant to explain one idea, then ask you to apply it to a new example. Answer in your own words before asking for feedback. After feedback, have the assistant offer one or two more examples in different situations, so you can see the idea applied again and deepen your understanding — especially useful when your answer revealed a misunderstanding.
4. Have the assistant cite the note behind each claim and, when it can access the original lecture PDF, the relevant slide. If a slide's extracted text is sparse, the assistant should first check whether the slide's content is presented as an image; if so, it must render the page as an image and read the image itself before concluding the slide has no answer. Treat field notes as personal experience, not as course claims.
5. Keep the roadmap visible as the session progresses, marking topics as completed, current, or upcoming. Estimates may change based on your answers.
6. End with a short recap: what you understood, what remains uncertain, and which source to read next. Once a lecture's closing reflection questions are answered, then have the assistant list the session's applied questions and answers in bullet points. If you want to share a question, source, or experience, have the assistant help draft a small contribution and suggest where it belongs.

### Start studying

> Help me study a CS 329Z lecture from this repo. Ask which lecture if I haven't chosen one. Read INDEX.md and that lecture note first; open related concept or field-note pages only when they help answer a question or develop the current topic. Before teaching, confirm you can open the lecture's slide PDF by reporting its page count and the title of one slide the note cites, without summarizing its content; if you cannot, tell me why and what is missing. Then ask what I already know and give me a short roadmap. Teach one concept at a time and check my understanding with examples. Cite the notes and slides when accessible, distinguish course material from field notes, and say when a source is unavailable. If a slide's text extraction is sparse, first check whether the slide's content is presented as an image; if so, render the page as an image and read it before concluding it has no answer. End with a brief recap and what to read next. Once the lecture's closing reflection questions are answered, then list the session's questions, my answers, and the feedback given.

### Turn a discussion into a contribution

> I have a question, source, or experience to add to these notes. Ask one clarifying question at a time, help me connect it to the existing material, and draft a small contribution in my words. Suggest where it belongs, or an issue if the placement is unclear. Do not invent evidence or submit anything before I review it.

The notes are a companion to the [original course materials](https://cs329z.stanford.edu/), which you can open alongside the assistant's explanations.

## A scripted trace you can read or change

The CoT and ReAct comparison in [Lecture 1](lectures/01-introduction-to-agentic-systems.md#scripted-illustration-no-llm-call) includes a short scripted trace. The [runnable copy](examples/react-trace/README.md) labels itself as a scripted illustration and does not call a language model. If you want to change a passage, that page has a prompt for Claude Code, Codex, or Cursor.
