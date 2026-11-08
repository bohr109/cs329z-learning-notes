# Retrieval evaluation and answer grounding

**Course source:** [Lecture 3: Retrieval and measurement](../lectures/03-rag-and-agents.md#part-3-retrieval-ranking-and-measurement-pdf-pages-40-54) | [PDF pages 45-46 and 63](https://web.stanford.edu/class/cs329z/slides/lecture03.pdf#page=45)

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

Two of [Lecture 4's opening experiments](../lectures/04-tool-use.md#what-rag-still-cannot-guarantee) show why these checks need to stay separate. As more passages are retrieved, retriever recall keeps rising while answer accuracy levels off after roughly 10-20 passages ([PDF page 7](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=7)). In the citation study, YouChat received the highest ratings for perceived utility and fluency, yet only 11.1% of its generated sentences were fully supported by their citations ([PDF pages 8-9](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf#page=8)).

Compare changes on the same source documents, questions, and answer requirements. Keep the top results, source identifiers, prompt context, and final citations in the trace; otherwise a wrong answer is hard to assign to retrieval, context assembly, or generation. For a workflow with fixed tool queries rather than document search, the analogous evaluation checks the necessary evidence, query parameters, final analysis, and behavior when evidence is missing.

## Memory adds retention and downstream action

Lecture 7's [memory evaluations](../lectures/07-agent-memory-architectures.md#part-4-evaluating-agent-memory-pdf-pages-67-94) extend these questions across sessions. LoCoMo separates retrieval recall from answer quality ([PDF page 73](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=73)); MemoryArena evaluates task completion while warning that final failures can arise outside memory ([PDF pages 88-92](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=88)).

**Practical extension:** Diagnose a changed user preference in four stages: did the system retain or update it, did it reach the prompt, did the model interpret it correctly, and did the resulting action satisfy the task? A successful retrieval does not establish the latter stages. Record the relevant intermediate evidence and compare configurations with the same model and task settings. See [memory updates and forgetting](memory-updates-and-forgetting.md) for the retention stage and [appropriate use of personal memory](appropriate-use-of-personal-memory.md) for relevance and disclosure checks beyond factual correctness.

## Check your understanding

The correct policy section appears at rank 2, but the answer cites a rank-1 shipping section and gives the wrong refund time. Which retrieval metric may still look good? What additional check reveals the failure?
