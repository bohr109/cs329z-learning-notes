# Learn with an AI assistant

You can use these notes with an assistant that can read files in a local checkout, or upload the relevant Markdown files to a chat assistant. A link to the repository works only if that assistant can fetch web pages; verify that it actually read the files before relying on its answer.

Watch a [two-minute demo](assets/demos/learn-with-agent.gif): clone the repo, find a topic in INDEX.md, then use the prompt below to learn through questions and draft a contribution. The demo combines captured wiki pages and a real Codex CLI conversation, with waiting time shortened.

## A study session

1. Open a [lecture page](INDEX.md#lectures) and its linked concept and field-note pages, or give those files to your assistant.
2. In its opening message, have the assistant ask what you already know and show a provisional roadmap, completion criteria, and a rough estimate of the time or number of interactions. The roadmap should include reflection questions from linked pages and say whether each will be covered now, deferred to a named later topic, or treated as optional. The assistant can adjust the roadmap after you answer.
3. Ask the assistant to explain one idea, then ask you to apply it to a new example. Answer in your own words before asking for feedback.
4. Have the assistant cite the note behind each claim and, when it can access the original lecture PDF, the relevant slide. Treat field notes as personal experience, not as course claims.
5. Keep the roadmap visible as the session progresses, marking topics as completed, current, or upcoming. Estimates may change based on your answers.
6. End with a short recap: what you understood, what remains uncertain, and which source to read next. If you want to share a question, source, or experience, have the assistant help draft a small contribution and suggest where it belongs.

Here is a starting prompt:

> Help me study a lecture from these CS 329Z notes. Ask which lecture I want if I have not named one. Once I choose, read INDEX.md, that lecture page, and the concept and field-note pages it links to. Before teaching, ask what I already know and show me a provisional roadmap of the concepts in this session, the completion criteria, and a rough estimate of the time or number of interactions. Adjust the roadmap after I answer if needed. Include reflection questions from linked pages in the roadmap, marking each as something we will cover now, defer to a named later topic, or treat as optional. Teach one concept at a time, ask me to apply it to an example, and give feedback on my reasoning. Keep the roadmap updated so I can see what is completed, current, and upcoming. Cite the relevant note and, if you can read the course PDF, the original slide. Distinguish Stanford's course material from the author's field notes. Say when the notes do not answer a question or when you cannot access a source. End with a short recap of what I understood, what remains uncertain, and which source to read next. Then ask whether I have a question, additional source, or experience to share. If I do, ask one question at a time to clarify how it connects to the notes, then draft a short contribution in my words. Suggest a relevant section or field note, or an issue if the placement is unclear. Do not invent evidence. Let me review the draft and choose whether to submit it.

The notes are a companion to the [original course materials](https://cs329z.stanford.edu/), which you can open alongside the assistant's explanations.
