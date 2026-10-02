# Retrieval units and indexing

**Course source:** [Lecture 3: Indexing](../lectures/03-rag-and-agents.md#part-2-indexing---what-can-the-retriever-search-pdf-pages-23-38) | [PDF pages 23-38](https://drive.google.com/file/d/1q6HIZHlfIKgV8GOXubSdz1EkDukOm7pE/view)

## The question

What should one search result contain, and how do we keep it aligned with its source?

## The design choice

An index is a searchable view of source material. Its **retrieval unit** determines what a search can return and what the reader will see. The lecture explores fixed-size and overlapping chunks, structure-aware splitting, context enrichment, and more elaborate indexes. For an ordinary document collection, start by asking which unit can carry the evidence needed for a typical question:

| Unit | Useful when | Main risk |
| --- | --- | --- |
| Whole file | A known, short document can be loaded directly. | Unrelated text can bury a condition; citations are coarse. |
| Section | Headings mark coherent topics such as a FAQ answer or policy rule. | A section may still be too broad, or a needed condition may live in another section. |
| Small chunk | Long documents need narrower search candidates. | A split can separate a fact from its qualifier or source context. |

A section is also a chunk, with a boundary maintained by the document author. One practical pattern is to search small units but recover their parent section before generation when the answer needs surrounding conditions. Preserve a source identifier and heading path so the result can be inspected and cited. Test the choice on real questions; no unit size wins for every corpus.

The index can lag behind its source. An updated rule may remain invisible until affected sections, lexical terms, and embeddings are refreshed. Record source versions or timestamps where freshness matters, and verify current state before using retrieved text to justify an action. Rebuilding or swapping an index is an operational decision, not a way to fix a poorly chosen retrieval unit.

## Connection to practice

In the [alert-investigation field note](../field-notes/alert-investigation.md), code selects a known Markdown skill and loads the whole file. There is no search over skill chunks. This avoids a chunk boundary dropping a condition, but a growing skill can still be difficult for the model to use consistently. The same unit-size question appears even without a retrieval index.

## Check your understanding

A search returns the sentence "increase by 20%," but the previous paragraph names the service and its safety limit. What would you change in the retrieval unit or returned context? How would you preserve a citation to the source?
