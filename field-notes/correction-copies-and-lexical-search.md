# I corrected one sentence, but its copies elsewhere stayed: how many copies can a text search find?

**Contributor:** [@ericweichun](https://github.com/ericweichun)

**Source type:** Personal experience maintaining an AI-assisted knowledge base; a test of a copy-finding tool against past edits.

**Evidence basis:** I retested the tool on one month of my publication-review edits. An AI built the tool, ran the test, and made the item-by-item judgments, as part of a research round I commissioned. I decided what could be published, and I approved adding the tool to the process. I did not review those judgments myself; a second AI spot-checked 11 of them. The numbers come from a private test report. AI-assisted drafting.

**Course connections:** [Lexical, dense, and hybrid retrieval](../concepts/lexical-dense-and-hybrid-retrieval.md); [Retrieval evaluation and answer grounding](../concepts/retrieval-evaluation-and-grounding.md); [Memory updates and forgetting](../concepts/memory-updates-and-forgetting.md).

## Case and context

My knowledge base is a set of Markdown notes that AI coding agents organize for me. After a meeting there is a meeting note, and the AI then writes its content into many other places: project home pages, lists of open questions, change logs, descriptions of links to other notes, and summaries and keyword lines in Chinese and English. The same fact therefore often appears in several files at once. Part of the knowledge base is published for colleagues to read.

Before publishing, I check for sentences that should not be shared and decide, one by one, whether to rewrite them, mark them private, or delete them. The AI then makes the edits. The rule said that copies of the sentence elsewhere must change too, but it did not say how to find them. In practice the AI searched the whole knowledge base for the original sentence. Some copies were still missed and were found only after publishing.

We assumed that a copy was the same sentence, word for word, in another file. In a research round I commissioned, the AI wrote a tool to find such copies and tested it on past edits. I approved adding it to the process after reading the results.

## Approach and evidence

### How the test worked

The AI took 30 edits from one month. Together they changed 661 lines of published content. One edit often changed the same fact in several files. The test went back to the version before each edit, searched with one changed line, and checked whether the tool found the other lines changed in the same edit. Those other lines were the correct answers.

Someone first had to decide which lines counted as copies of the same sentence. The test used two ways of deciding, and they gave very different counts:

| How copies were decided | Rule | Copies |
| --- | --- | --- |
| By wording | Two lines share most of their words | 113 |
| By meaning | An AI judged, line by line, whether a line said the same thing; a second AI checked 11 of these judgments and agreed with 10 | 312 |

The tool cuts each sentence into small pieces of three characters and counts how many pieces two lines share. The first version counted any shared piece, so one long paragraph matched thousands of short lines and the results were unusable. The second version counted only rare pieces. That threw out common words such as names and dates, and reworded copies stopped matching. The version adopted scores all pieces but requires at least six shared rare ones.

### Results

| Measure | Result |
| --- | --- |
| Copies found when "by wording" was the answer key | 72 of 113 (63.7%) |
| Copies found when "by meaning" was the answer key | 125 of 312 (40.1%) |
| Searching again with every copy found | 165 of 312 (52.9%), but extra results rose from 601 to 1,511 |
| Loosest setting tried | at most about 58% |
| Copies found that matched the original word for word | 0 |

Of the 187 copies the tool did not find, 153 had been reworded or shortened by the AI, 19 had been translated into English, 13 survived only as a few keywords, and 2 shared no words with the original.

The tool also listed extra results that were not in the answer key. With the adopted setting and one search from each of the 308 lines the AI had labeled as originals, that came to 601 published lines across the 30 edits, after removing duplicates within each edit. The AI checked 91 of them for the content the edit had deleted: 50 drawn at random from the 601, and 41 drawn at random from the list of a slightly different setting, kept only if they were also among the 601. Eight still had the deleted content, which means they had been missed at the time: 8 of 91, about 9%. If the 91 are treated as a random sample of the 601, an exact binomial 95% interval is about 4% to 17%; the two-step draw makes that interval approximate. None of the 91 came from the 1,511 results of repeated searching. Thirty-one only shared a format and were otherwise unrelated. The other 52 described the same event without the deleted part, so they did not need to change.

Eight earlier misses had been fixed later. Searching only with the sentence I had decided to change would have found three of them at the time; searching with every line that edit changed would have found all eight. Those eight misses were themselves found through similar wording, so they lean toward the kind of copy this tool can find.

### Cleaning up what was left

When the test report was written, six of the eight misses in the sample were still there. When I asked the AI to clean them up this week, four had already been fixed in a later review. Of the other two, one was a single sentence in another meeting note.

The last one had spread much further than the report showed. The original edit had changed the meeting note and two lines of project summary, and the report had sampled one keyword line. The AI then searched by hand for a few distinctive words and their English equivalents, and found the same content in 11 more lines across 5 files: an English status update, one keyword line in each language, a link description, two change logs, the meeting note's own summary and edit record, a list of open questions, and a page in another project. Several of those lines had already been published.

## Lessons and trade-offs

We had assumed that copies were the same sentence repeated, and in this knowledge base they almost never were. The AI summarizes, translates, and shortens things into keywords when it organizes notes, so searching with the original sentence only finds the places that were easy to notice anyway.

Finding nothing does not mean nothing is there. I now treat the tool's results as a list to check, not as proof that the search is complete. The process is now: search with the sentence being changed; after editing, search again with every changed line until nothing new comes up; then search by hand for English keywords and reworded summaries. The test measured the workload of the first step only. One search from each of the 308 original lines produced 601 extra published lines to check, after removing duplicates within each edit: about 2 per search, or about 20 per edit across the 30 edits. In the checked sample, about one in ten was a real miss. Searching again from every copy found raised the total to 1,511, about 50 per edit; the test did not record how many searches that took, and none of those extra results were checked.

How the answer key is defined changes how good the tool looks. The same tool scored 63.7% when copies were decided by wording and 40.1% when they were decided by meaning, because an answer key built from wording favors a tool that matches wording. I ran into the same problem in an [earlier note on extraction scores](extraction-scores-and-changing-ground-truth.md): where the answers come from affects the score.

Translation is another blind spot. The English summaries and keywords are written from Chinese notes, and a search in Chinese does not reach them.

## Course connections

[Lexical, dense, and hybrid retrieval](../concepts/lexical-dense-and-hybrid-retrieval.md) says that word-matching search such as BM25 can miss a reworded sentence: "A paraphrase can miss when its words differ from the source." This test measured exactly that: 153 of the 187 missed copies were rewordings. The same page warns that meaning-based search can return a passage that "may be related but unable to answer the question." Word matching had the same problem here: 52 of the 91 checked extra results were related but did not need to change. I did not test meaning-based search, so I cannot say how many misses it would recover.

[Retrieval evaluation and answer grounding](../concepts/retrieval-evaluation-and-grounding.md) says that a search test needs each question labeled with its correct sources, including reworded versions. Here, labeling the same data in two ways moved the result by more than 20 percentage points.

[Memory updates and forgetting](../concepts/memory-updates-and-forgetting.md) notes that maintenance "can affect relationships and retrieval representations as well as fact text." In my knowledge base, changing one sentence changed one note, while the same fact also lived in summaries, keyword lines, and change logs that the edit did not reach. These are my applications of the course notes to my own case.

## Limits and open questions

These numbers come from my own knowledge base, one month of edits, and two languages, Chinese and English. Another system could look different.

An AI decided which lines counted as copies. A second AI checked 11 of those decisions and agreed with 10; I did not check them myself. An AI also judged which of the extra results still contained the deleted content. My own bar for "this must change" is looser than the AI's, so if I had judged them, the 9% would probably be lower. The records are private, so readers cannot recount them.

I have not tried a search that matches meaning instead of words, or an AI that reads every summary, keyword line, and log entry to decide whether it needs the same change.

One idea I have not tried: whenever an AI writes a summary line or a keyword, it records which sentence it came from. When that sentence is corrected, the AI follows those records to every copy instead of searching the text.
