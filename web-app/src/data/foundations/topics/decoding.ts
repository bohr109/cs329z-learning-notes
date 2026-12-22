import { FoundationTopic } from '../types';

export const decodingTopic: FoundationTopic = {
  id: 'inference-decoding-and-backprop',
  title: 'Tokens, Logits, Decoding & Forward/Backward Pass',
  shortTitle: 'Decoding & Training',
  category: 'Inference & Decoding',
  kanji: '出',
  accentColor: '#059669',
  softBg: '#A7F3D0',
  badge: 'CS329Z COMPANION',
  readMinutes: 6,
  diagramId: 'decoding',
  tagline: 'Turn raw logit numbers into actual words — and see why inference never updates weights.',
  newbieAnalogy: {
    title: 'Roulette Wheel vs. Always Picking the #1 Slice',
    body: 'After reading your prompt, the LLM hands code a list of scores (logits) for every word in its dictionary. Softmax turns scores into a spinning roulette wheel. Greedy always picks the biggest slice. Temperature tilts how steep the wheel is; Top-k and Top-p trim off silly tiny slices so you don’t land on nonsense!',
  },
  steps: [
    {
      title: '1. Outside the Model: Tokenizer',
      plainEnglish: 'Splits text into subword pieces ("tokens") and maps each piece to an integer ID. After generation finishes, it decodes IDs back into readable text.',
    },
    {
      title: '2. Inside the Model: Forward Pass → Logits',
      plainEnglish: 'During inference, ONLY the forward pass runs. It outputs raw unnormalized scores ("logits") for every token in the vocabulary — no word has been picked yet!',
    },
    {
      title: '3. Generation Control: Softmax + Decoding Strategy',
      plainEnglish: 'Code OUTSIDE the model applies Temperature (divides each raw score z_i by T — lower T sharpens, higher T flattens), Softmax, Top-k (keep top k tokens), or Top-p / nucleus (keep smallest set reaching probability p), renormalizes kept tokens to 100%, then selects one token and loops.',
      example: 'From 02b: probabilities "start" 50%, "begin" 30%, "end" 15%, other 5%. Top-k=2 keeps {start, begin}; Top-p=0.9 keeps {start, begin, end}.',
    },
    {
      title: '4. Training Only: Loss → Backward Pass → Weight Update',
      plainEnglish: 'Only during training do we compare predicted probability to the TRUE next token, compute error (cross-entropy loss), run backpropagation (gradients), and nudge weights to make the right token more likely next time.',
    },
  ],
  formula: 'p_i = \\frac{e^{z_i / T}}{\\sum_j e^{z_j / T}}',
  formulaLabel: 'Softmax with Temperature T (lower T sharpens toward greedy; higher T flattens)',
  table: {
    caption: 'Inference vs. Training at a Glance (lectures/02b-inference-and-training-dry-run.md)',
    headers: ['Step / Requirement', 'Ordinary Inference', 'Training'],
    rows: [
      ['Run forward pass to compute logits?', 'Yes', 'Yes'],
      ['Need ground-truth target token?', 'No', 'Yes'],
      ['Pick a token via Greedy / Sampling?', 'Yes (to emit text)', 'No (loss reads full probs)'],
      ['Run backward pass & update weights?', 'NO', 'YES'],
    ],
  },
  quickCheck: {
    question: 'Does setting temperature = 0 modify the neural network’s weights to be "more accurate"?',
    options: [
      'Yes, it runs a tiny gradient update on every prompt.',
      'No — temperature only scales the logits outside the model before token selection; weights stay frozen.',
      'Yes, it deletes low-probability vocabulary tokens permanently.',
    ],
    correctIndex: 1,
    explanation: 'Temperature is purely a decoding hyperparameter applied to output logits during inference. Lowering it makes sampling greedy/deterministic without altering model parameters.',
  },
  repoRefs: [
    'lectures/02b-inference-and-training-dry-run.md',
    'concepts/forward-and-backward-pass.md',
    'concepts/decoding-strategy-history.md',
  ],
  sourceNote:
    'Grounded in the contributor-created teaching dry run in lectures/02b-inference-and-training-dry-run.md and CS329Z Lecture 2 slides (PDF pp. 18–22).',
};
