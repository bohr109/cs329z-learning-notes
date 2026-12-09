# Parse once, read by section: keeping course PDFs out of an agent's context

**Contributor:** [@chilfox](https://github.com/chilfox)

**Source type:** Personal experience.

**Evidence basis:** Observed: problems in my study sessions before I built the tool (those sessions were not kept), and my use of the tool since, including one de-identified reading session described below. Inspected: the tool's design in its public repository, [course-material-parser](https://github.com/nilkong/course-material-parser). Measured: only one conversion timeout on my own machine. Answer quality and context use were not measured; the flow diagram is a simplified illustration.

**Course connections:** [Context engineering](../concepts/context-engineering.md); [Lecture 6: Context management patterns](../lectures/06-agent-design-patterns-and-scaffolds.md#part-4-context-management-patterns-pdf-pages-55-75).

## Case and context

I study with a coding agent and ask it about course PDFs: lecture slides and textbooks several hundred pages long. Before building this tool, I let the agent handle each PDF itself. I observed the same problems across sessions:

- **Ad hoc scripts in every session.** The agent wrote a new extraction script each time. The script and its output took up context, the tools it chose varied, and so did the quality. When a script was wrong, rewriting it took up more context.
- **Lost formulas and figures.** Plain text extraction such as `pdftotext` did not keep mathematical formulas readable, and it skipped pictures. Diagrams and charts often carry the point of a slide, but the agent had no sign that a picture was there.
- **Searching before reading.** For a question about one section of a textbook, the agent first had to find the table of contents, then work out which pages held the section, and only then read them. The section was usually a small part of the book; the search and its scripts took up much more context than the answer needed.
- **Repeated expensive conversion.** Converting a long textbook with a layout-aware parser takes substantial computation. In one measurement on my own machine, an 898-page textbook did not finish within a 20-minute timeout before I changed how formulas were processed. Converting again in every session is not practical.

As the context filled with search and extraction work, the quality of the agent's answers visibly dropped. The question became: **which of this work should leave the reading agent's context entirely?**

## Approach and evidence

### Parse once, read through two commands

The skill converts each PDF once with [Docling](https://github.com/docling-project/docling) and stores the result in a local library. Agents use it only through two command-line tools: `parse` to create material and `read` to read it. The agent does not need to know where files are stored, how they are laid out, or what their metadata looks like. It does not list folders or write extraction scripts.

A reading session typically uses three commands: `read list` to find the material, `read toc` to see its chapters and sections, and `read get` to print one section, one chapter, or selected slides. The printed text marks the source page each block came from with `<page N>`, and marks each detected picture with `<visual>`. When a picture matters, `read render` produces an image of that page for the agent to view, so the agent never handles the PDF itself.

```mermaid
flowchart TD
  subgraph Parse["Parse session (once per PDF)"]
    P["Code: convert PDF<br/>with Docling"] --> S["Code: list detected<br/>section headers"]
    S --> A["Agent: plan split into<br/>chapters and sections"]
    A --> V["Code: validate plan"]
    V --> U{"User: approve?"}
    U -->|Changes| A
    U -->|Approve| L["Code: store in library"]
  end
  subgraph Read["Reader sessions (many)"]
    L --> T["Agent: read toc"]
    T --> G["Agent: read get<br/>one section"]
    G --> R{"Agent: visual<br/>matters?"}
    R -->|Yes| I["Code: render page<br/>Agent: view image"]
    R -->|No| X["Agent: answer"]
    I --> X
  end
```

### One reading session

In one session, I asked the agent to write study notes for a 27-page lecture deck from a machine-learning course that had already been parsed. It used three calls to the tool:

1. `read toc` to confirm which deck matched the lecture.
2. `read get` to print the whole deck as text.
3. `read render` for 16 of the 27 pages.

It chose the pages to render from the text, including pages that its reasoning noted "contain only visuals". It then viewed those page images alongside the text. It wrote no extraction script and never located the PDF. The rest of the session went to the notes themselves.

### Splitting textbooks: from a script to an agent with approval

The first version of the tool split textbooks into sections with a fixed script. It often split too much or too little. In one book, the detected headers included chapters 13 and 15 but not 14, so the script merged chapter 14 into its neighbor.

The current version keeps conversion in code but gives the split decision to the agent. After conversion, `parse` returns Docling's detected section headers with their pages, as evidence rather than an authoritative outline. The parsing agent reads this list instead of the whole book and proposes where each chapter and section begins. Where the list is doubtful, such as a missing chapter number, it inspects those pages and marks the boundary itself. Code then validates the plan, and the user must approve the proposed split before it is stored. Each plan is tied to the exact conversion it was written for, so a stale or mismatched plan is rejected rather than applied to the wrong book.

## Lessons and trade-offs

### Move repeatable work out of the reading agent's context

The main lesson for me is that work that does not depend on the question should not be in the reading agent's context at all. Conversion, storage, locating the PDF, and finding a section's pages are the same in every session. Doing them once, in code, before the reader session starts, left the reader's context for the material and the question.

The trade-off is that the reading unit is fixed in advance. A question about one section is cheap to answer; a question about a term is only as cheap as the agent's guess about where the term appears (see [Limits and open questions](#limits-and-open-questions)).

Markers keep the decision about pictures with the agent without loading them by default. `<visual>` tells the agent that a picture exists, and `<page N>` tells it which page to render. Rendering stays optional and limited to the pages that matter (decided by the agent).

### Put the instructions in the tool, not the skill file

The skill file tells the agent little more than how to call the two tools and when to stop and ask the user. How to use each command and how to recover from each error live in the tools: their `--help` output, their responses, and their errors. Short workflow guides keep only what the tools cannot say, such as how to group a textbook into sections and when to ask the user for approval. This keeps command details and the implementation from drifting apart, because they are changed together.

Each warning or error says what went wrong and how to fix it. For example, when a whole chapter exceeds the configured size, `read get` returns:

> chapter … is … characters, over the limit of …; read its reading units one at a time with --id, or re-run with --confirm only if the whole chapter is needed

The first part lets the agent decide whether to tell the user or continue. The second means it does not have to guess a fix each time it meets the same error. Setup problems, such as missing models, are marked as the user's to fix.

### Keep judgment in the loop where structure is unreliable

Code handles what can be checked deterministically: conversion, plan validation, page ranges, and the link between a plan and its conversion. The agent handles what cannot: deciding which detected header is really a chapter or section, and finding a boundary the detector missed. The user approves the result once, and every later reader session relies on it. A fixed script could not recover from incomplete or inconsistent PDF structure; asking the agent to read the whole book would have brought back the context cost this tool was built to remove.

## Course connections

[Context engineering](../concepts/context-engineering.md) includes selecting what the next model call needs instead of loading everything ([Lecture 2, slides 166-167](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=166)). In my interpretation, this tool applies that choice before the session begins: the reading agent requests parsed sections, chapters, slides, or rendered pages, and never extracts the source PDF itself.

[Lecture 6's context management patterns](../lectures/06-agent-design-patterns-and-scaffolds.md#five-compatible-patterns) include **memory offloading**, where useful information is stored outside the prompt and brought back when needed. Here, the parsed library is stored outside every reader session and retrieved by section. Splitting parsing and reading into separate sessions also resembles **context isolation** ([PDF page 69](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf#page=69)): the parsing session's long conversion output and planning work never reach the reader's context.

The [tool interfaces and execution boundaries](../concepts/tool-interfaces-and-execution-boundaries.md#where-agent-skills-fit) page separates what a skill instructs from the interface that carries the call. In this case, I moved most of the instructions out of the skill file into the tool's own help and error messages.

The split decision fits the question in [workflows versus agents](../concepts/workflows-vs-agents.md): who chooses the next step? The first version fixed it in code; the current one lets the agent choose split points within code-checked limits, with user approval.

## Limits and open questions

- **No comparative evaluation.** I have not compared token use, number of calls, or answer quality with and without the tool. The improvements described here are my own experience and observations of context use.
- **No semantic search.** The tool works best for questions about a specific chapter, section, or set of slides. For a question about a specific term, the agent can find it only if the term appears in a title or if it guesses the right section.
- **Dependence on Docling's detection.** When section headers are missing or wrong, the parsing agent has to inspect pages and the user has to review the split. Parsed text also contains recognition errors, such as garbled non-Latin text in a slide title and occasional formula mistakes. In my use, reader sessions still understood the content from the surrounding text.

### Question to explore

A section is already a [retrieval unit](../concepts/retrieval-units-and-indexing.md). Should semantic search over sections belong inside this tool, or in a separate tool that returns section ids for it to read?
