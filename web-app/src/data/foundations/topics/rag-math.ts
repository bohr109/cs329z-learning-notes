import { FoundationTopic } from '../types';

export const ragMathTopic: FoundationTopic = {
  id: 'rag-marginalization',
  title: 'RAG Marginalization: How Retrievers Learn Without Labels',
  shortTitle: 'RAG Math (03a)',
  category: 'RAG Theory',
  kanji: '検',
  accentColor: '#7C3AED',
  softBg: '#DDD6FE',
  badge: 'CS329Z COMPANION',
  readMinutes: 5,
  diagramId: 'rag-margin',
  tagline: 'Why classic RAG sums over top-K passages — and what modern prompt-stuffing gives up.',
  newbieAnalogy: {
    title: 'Three Scouts Voting With Confidence Weights',
    body: 'Instead of betting everything on your #1 scout ("Hard Top-1"), classic RAG asks ALL K scouts what answer they see, multiplies each answer by how trustworthy you rated that scout, and adds up the votes! When the real answer arrives, you boost whichever scout actually got it right.',
  },
  steps: [
    {
      title: '1. Weighted Sum Over Top-K Passages',
      plainEnglish: 'Classic RAG (Lewis et al., 2020) runs the generator once per passage z and weights each answer probability by the retriever’s probability p(z | x).',
      example: 'From 03a: Passage 1 (0.6) gives "Wednesday" 0.3 → 0.18. Passage 3 (0.1) gives "Wednesday" 0.9 → 0.09. Total P("Wednesday") = 0.27!',
    },
    {
      title: '2. Why the Retriever Learns With Zero Passage Labels',
      plainEnglish: 'When the true label is "Wednesday" (total P = 0.27), Bayes flips weights into posteriors: Passage 1 moves 0.60→0.67 (0.18/0.27), Passage 2 drops 0.30→0.00, and Passage 3 jumps 0.10→0.33 (0.09/0.27)! Gradient descent raises Passage 3’s score automatically — impossible under hard top-1. (Lewis et al. freeze the passage index and fine-tune only the question encoder + generator.)',
    },
    {
      title: '3. RAG-Sequence vs. RAG-Token',
      plainEnglish: 'RAG-Sequence picks one passage to support an ENTIRE answer, then blends answers. RAG-Token mixes different passages at EVERY single generated token!',
    },
    {
      title: '4. What Hosted API "Prompt-Stuffing" Gives Up',
      plainEnglish: 'Modern chat APIs dump all top-K chunks into one prompt. That saves K calls, BUT you lose (1) explicit retriever probability weighting (chunk order/position takes over!), and (2) end-to-end gradient training back into the retriever.',
    },
  ],
  formula: 'p(y \\mid x) \\approx \\sum_{z \\in \\text{top-}K} p(z \\mid x) \\cdot p(y \\mid x, z)',
  formulaLabel: 'Marginalizing out latent passage z (Lewis et al., NeurIPS 2020 · CS329Z Lecture 3 p.16)',
  table: {
    caption: '03a Worked Office-Hour Example (K = 3 Passages)',
    headers: ['Passage (Retriever weight)', '"Thursday 9am"', '"Wednesday"'],
    rows: [
      ['Passage 1 (0.6)', '0.6 × 0.7 = 0.42', '0.6 × 0.3 = 0.18'],
      ['Passage 2 (0.3)', '0.3 × 0.5 = 0.15', '0'],
      ['Passage 3 (0.1)', '0', '0.1 × 0.9 = 0.09'],
      ['Marginal Sum p(y | x)', '0.57', '0.27'],
    ],
  },
  quickCheck: {
    question: 'If you send all top-5 passages inside ONE prompt to a hosted LLM API, which key term from the original RAG formula disappears?',
    options: [
      'The user query x disappears.',
      'Explicit retriever probability weighting p(z | x) and end-to-end retriever gradient signal disappear — chunk order/placement dominates instead.',
      'Tokenization disappears.',
    ],
    correctIndex: 1,
    explanation: 'Stuffing chunks into one prompt lets the LLM attend across them jointly, but retriever confidence scores no longer explicitly weight the answer and gradients do not flow back to train the retriever.',
  },
  repoRefs: [
    'lectures/03a-rag-marginalization.md',
    'lectures/03-rag-and-agents.md',
    'concepts/lexical-dense-and-hybrid-retrieval.md',
  ],
  sourceNote:
    'Grounded in lectures/03a-rag-marginalization.md (CS329Z Lecture 3 PDF pp. 16–17) and Lewis et al. (NeurIPS 2020). The office-hour numerical table is a practical extension.',
};
