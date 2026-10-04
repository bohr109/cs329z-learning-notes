# Choosing which directories a coding assistant reads in an OpenWrt-based SDK

**Type:** Personal experience

**Course connections:** [Context engineering for agents](../concepts/context-engineering.md); [Lecture 2: Context engineering](../lectures/02-llms-for-builders.md#context-engineering-choosing-what-the-model-sees)

## The practice

I work on firmware built from a vendor SDK based on OpenWrt. To share this publicly, I use OpenWrt's public directory layout for the examples below instead of the vendor's.

When I use an AI coding assistant (GitHub Copilot) to find the cause of a problem, I prepare context in advance and keep it in a folder dedicated to description files:

- **What to read and what to skip.** This part is a practice a teammate shared: write down which directories the assistant should read and which it should skip. As the teammate put it, letting the assistant read every directory takes a long time and uses a lot of tokens. For example, `build_dir` holds files generated during the build, so the assistant should skip it. The directories that hold package Makefiles, and the separate directories that hold the source code, are where it should look.
- **Summaries of some directories.** I added this part myself. I ran the assistant once beforehand to summarize which features some directories contain, and I keep those summaries with the other description files.

Because this context is already in place, each investigation needs only one more step: naming the directory related to the problem.

## One example

The access point (AP) combines the current boot's log and the previous boot's log into one log and uploads it to a cloud platform. Some entries went missing, but always from the same small group: which ones were missing changed from upload to upload, while all other entries were never affected. That made the cause hard to find. I didn't know which file was responsible. The description files already included a summary of the relevant package directory. I named that directory and asked the assistant which file was most likely to cause the problem. The directory still held many files, and the assistant pointed to the right one on the first try.

I added log prints to that file, rebuilt, and ran the new build on the device. The prints showed that the current boot's log and the previous boot's log each numbered their entries from 1 instead of sharing one counter. The previous boot's log was added second, so its entries overwrote current-boot entries with the same numbers. The entries in that small group were the ones that usually got IDs 1 and 2. After I changed both logs to share one counter, the previous boot's entries appeared in full after the current boot's, and nothing was overwritten.

## What I learned

Finding the root cause starts with knowing which file to look in, and that first step is where the assistant helped most. Most of the work of choosing its context was done in advance: the description files say what to read, what to skip, and what some directories contain, so it could work within the parts of the SDK that might hold the problem rather than generated files like those in `build_dir`. With that context in place, naming one directory was enough for it to point to the right file among many, and I could start debugging that file right away instead of searching for it.

## Open question

Lecture 2 explains why not to put everything into the context: as inputs grow longer, models have a harder time finding and using the relevant details, which the slides call context rot ([slides 163-164](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=163)). My description files act on this in two ways: the list of what to read and what to skip limits which directories the assistant reads, and the summaries give it a short description of some directories instead of their full contents.

But should the list of what to read and what to skip depend on the kind of problem? A directory that is noise for one kind of problem may hold the evidence for another. If so, how should I classify a problem before I know its cause?
