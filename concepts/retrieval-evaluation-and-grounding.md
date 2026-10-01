# Retrieval evaluation and answer grounding

**Course source:** [Lecture 3: Retrieval and measurement](../lectures/03-rag-and-agents.md#part-3-retrieval-ranking-and-measurement-pdf-pages-40-54) | [PDF pages 45-46 and 63](https://drive.google.com/file/d/1q6HIZHlfIKgV8GOXubSdz1EkDukOm7pE/view)

## The question

Did the right evidence reach the model, and does that evidence actually support its answer?

## Evaluate the stages separately

Start with test questions labeled with the expected source or sources and expected behavior: answer, acknowledge insufficient evidence, or escalate. Include exact terms, paraphrases, answers spread across passages, recent updates, and questions outside the collection.

| Check | What it tells you |
| --- | --- |
| **Hit@k / Failed@k** | Whether at least one needed passage appears among the top `k`, or none does. |
| **Recall@k** | What fraction of all needed passages reached the top `k`; important when an answer needs several sources. |
| **MRR or nDCG** | Whether relevant passages appear early enough to be used; nDCG can account for graded relevance. |
| **Answer and citation review** | Whether the final claims are correct, complete, and supported by the cited passages. |

These checks answer different questions. A correct section can appear in the top results without being used. An answer can cite that section yet make a claim the section does not support. A retriever can also return the highest-ranked available passage when the collection has **no answer at all**. Rank is relative to other candidates, not proof of answerability. Test unanswerable cases and define a fallback rather than forcing a plausible answer.

Compare changes on the same source documents, questions, and answer requirements. Keep the top results, source identifiers, prompt context, and final citations in the trace; otherwise a wrong answer is hard to assign to retrieval, context assembly, or generation. For a workflow with fixed tool queries rather than document search, the analogous evaluation checks the necessary evidence, query parameters, final analysis, and behavior when evidence is missing.

## Check your understanding

The correct policy section appears at rank 2, but the answer cites a rank-1 shipping section and gives the wrong refund time. Which retrieval metric may still look good? What additional check reveals the failure?
