import { FoundationTopic } from '../types';

export const attentionTopic: FoundationTopic = {
  id: 'attention-and-kv-cache',
  title: 'Self-Attention, Causal Masking & KV Cache',
  shortTitle: 'Attention & KV',
  category: 'Transformer Internals',
  kanji: '注',
  accentColor: '#0284C7',
  softBg: '#BAE6FD',
  badge: 'CROSS-COURSE BRIDGE',
  readMinutes: 7,
  diagramId: 'attention',
  tagline: 'How a Transformer decides which earlier words matter — and remembers them fast.',
  newbieAnalogy: {
    title: 'Think of a Detective Reading a Notebook',
    body: 'Each new word holds up a Question card (Query: "Who was this about?"). Every earlier word holds up a Label card (Key: "I am a subject/noun") and a Content card (Value: "Here is my meaning"). Words whose Labels best match the Question get the biggest share of attention — and we cache their Keys & Values so we never recompute old pages!',
  },
  steps: [
    {
      title: '1. Turn words into Token + Position vectors',
      plainEnglish: 'Models cannot read letters directly. First, each token gets a meaning vector (token embedding) PLUS a position vector so "dog bit man" differs from "man bit dog."',
      example: 'From 02a: "class" = [1,0] + pos [1,0] → [2,0]; "about" = [1,-1] + pos [0,2] → [1,1].',
    },
    {
      title: '2. Compute Q, K, and V projections',
      plainEnglish: 'Every position creates three vectors using learned weights: Query (what I need), Key (what I offer), and Value (what info I pass along if selected).',
      example: 'In the 02a toy example, "about" has Q = 1 while "class" has K = 2, "The" = 0, "was" = 0, "about" = 1.',
    },
    {
      title: '3. Dot product + Softmax + Causal Mask',
      plainEnglish: 'Multiply Q by every ALLOWED earlier K (M_causal masks out future words during generation!). Divide by √d_k so scores stay calm, then run Softmax to turn scores into weights summing to 100%.',
      example: 'In 02a, each vector has 1 coordinate (d_k = 1 → √d_k = 1). Scores [0, 2, 0, 1] → weights [8.26%, 61.03%, 8.26%, 22.45%]. "class" dominates!',
    },
    {
      title: '4. Weighted sum of Values + Residual step',
      plainEnglish: 'Blend all Values by those weights and ADD the result back onto the original word vector (residual connection: "output = x + change") so earlier meaning is enriched, not erased.',
      example: 'Weighted V ≈ [1.445, 0.472] + original [1, 1] = [2.445, 1.472] → predicts "agents" (58%)!',
    },
    {
      title: '5. Multi-Head Attention & KV Cache (Prefill vs Decode)',
      plainEnglish: 'Real models run dozens of Q/K/V "heads" in parallel — one tracks grammar, another tracks pronouns, another tracks code braces. During generation, Prefill saves every prompt token’s K and V in a KV Cache so each new token (Decode) only computes its own Q, K, V and reads the cache!',
      example: 'Appending "agents" computes only 1 new Q/K/V and scores against all 5 pairs (the 4 cached prompt K/V pairs + its own new pair) to predict ".".',
    },
  ],
  formula: '\\text{Attention}(Q, K, V) = \\text{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}} + M_{\\text{causal}}\\right) V',
  formulaLabel: 'Scaled dot-product causal self-attention (Vaswani et al., 2017 · bridges CS329Z Lecture 2)',
  table: {
    caption: '02a Worked Toy Trace: Prefix "The class was about" predicting "agents"',
    headers: ['Visible Token', 'Key (K)', 'Score (Q×K)', 'Attention Weight', 'Value (V)'],
    rows: [
      ['1 · The', '0', '0', '8.26%', '[0, 1]'],
      ['2 · class', '2', '2', '61.03%', '[2, 0]'],
      ['3 · was', '0', '0', '8.26%', '[0, 2]'],
      ['4 · about', '1', '1', '22.45%', '[1, 1]'],
    ],
  },
  quickCheck: {
    question: 'When generating a long 500-token answer from a 10,000-token prompt, why does the FIRST token take noticeably longer than token #2?',
    options: [
      'The tokenizer runs only in Python on token #1.',
      'Prefill must pass all 10,000 uncached prompt tokens through the model to build the KV Cache; Decode reuses that cache for token #2.',
      'Softmax is skipped on every token after #1.',
    ],
    correctIndex: 1,
    explanation: 'Prefill processes the entire prompt at once to compute and store K/V pairs across all layers. Subsequent Decode tokens only compute one new token and attend to the cached K/V pairs.',
  },
  repoRefs: [
    'lectures/02a-transformer-worked-example.md',
    'concepts/prefill-decode-and-kv-cache.md',
    'concepts/attention-and-usable-context.md',
  ],
  sourceNote:
    'The worked numbers come from the contributor toy example in lectures/02a-transformer-worked-example.md (practical extension). General scaled dot-product attention & multi-head intuition bridge CS224N / CS336 prerequisites.',
};
