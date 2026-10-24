# Choosing which directories a coding assistant reads in an OpenWrt-based SDK

**Contributor:** [@owenlili](https://github.com/owenlili)

**Source type:** Personal experience

**Evidence basis:** The contributor's Copilot-assisted investigation, device logs, and verification after a fix. Examples use OpenWrt's public layout instead of the vendor SDK; no controlled comparison is reported.

**Course connections:** [Context engineering for agents](../concepts/context-engineering.md); [Lecture 2: Context engineering](../lectures/02-llms-for-builders.md#context-engineering-choosing-what-the-model-sees)

## Case and context

### The practice

I work on firmware built from a vendor SDK based on OpenWrt. To share this publicly, I use OpenWrt's public directory layout for the examples below instead of the vendor's.

## Approach and evidence

When I use an AI coding assistant (GitHub Copilot) to find the cause of a problem, I prepare context in advance as instruction files that Copilot attaches automatically ([how I set this up](#how-i-set-this-up)):

- **What to read and what to skip.** This practice came from a teammate: write down which directories the assistant should read and which it should skip. As the teammate put it, letting the assistant read every directory takes a long time and uses a lot of tokens. For example, `build_dir` holds files generated during the build, so the assistant should skip it. The directories that hold package Makefiles, and the separate directories that hold the source code, are where it should look.
- **Summaries of some directories.** I added this part myself. I ran the assistant once beforehand to summarize which features some directories contain, and I keep those summaries with the other instruction files.

The two parts keep the assistant's context small in different ways. The list of what to read and what to skip limits which directories it reads, and the summaries give it a short description of some directories instead of their full contents. Because this context is already in place, each investigation needs only one more step: describing the problem and pointing the assistant to a related function or directory.

### How I set this up

I use Copilot Chat in VS Code in Agent mode. I described what the instruction files should contain and asked Copilot to generate them, and Copilot attaches them to requests automatically. They come in two kinds, which differ in when they are attached:

- `.github/copilot-instructions.md` is attached to each Chat request. Mine sets the overall scope: which copy of the SDK to analyze, which build files to read, the analysis priorities, and the reply format.
- `*.instructions.md` files in `.github/instructions/` are attached when the files Copilot is working on match the `applyTo` glob in their frontmatter. The list of directories to skip, and a file describing the build workflow, use `applyTo: "**"`, so they match any file. Each directory summary uses a glob for its own directory, so it applies only when Copilot works on files there.

For configuration details, see the [VS Code documentation on custom instructions](https://code.visualstudio.com/docs/agent-customization/custom-instructions).

### One example

The access point (AP) combines the current boot's log and the previous boot's log into one log and uploads it to a cloud platform. Some entries went missing, but always from the same small group: which ones were missing changed from upload to upload, while all other entries were never affected. That made the cause hard to find, and I didn't know which file was responsible. The instruction files already included a summary of the relevant package directory. I asked the assistant to help me understand how the flow actually works, and it listed the files the flow uses. From those files, I found the one that caused the problem.

I added log prints to that file, rebuilt, and ran the new build on the device. The prints showed that the current boot's log and the previous boot's log each numbered their entries from 1 instead of sharing one counter. The previous boot's log was added second, so its entries overwrote current-boot entries with the same numbers. The entries in that small group were the ones that usually got IDs 1 and 2. After I changed both logs to share one counter, the previous boot's entries appeared in full after the current boot's, and nothing was overwritten.

## Lessons and trade-offs

### What I learned

Finding the root cause starts with knowing which file to look in, and the assistant helped me a lot with that step. Using the instruction files I had prepared in advance, it explained the flow and listed the files it uses, narrowing the search from the whole SDK to a few files. I could start debugging right away instead of searching for the right files.

## Course connections

Lecture 2 explains why not to put everything into the context: as inputs grow longer, models have a harder time finding and using the relevant details, which the slides call context rot ([slides 163-164](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=163)). Both parts of my instruction files keep the context small in this sense.

## Limits and open questions

### Open question

But I currently use one list of what to read and what to skip for every problem. Should the list depend on the kind of problem instead? A directory that is noise for one kind of problem may hold the evidence for another. If so, how should I classify a problem before I know its cause?
