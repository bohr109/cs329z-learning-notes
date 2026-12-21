import { FoundationTopic } from '../types';

export const alignmentTopic: FoundationTopic = {
  id: 'alignment-and-posttraining',
  title: 'Model Alignment: Pretrain → SFT → RLHF → DPO → GRPO',
  shortTitle: 'Alignment',
  category: 'Alignment & Post-Training',
  kanji: '調',
  accentColor: '#E11D48',
  softBg: '#FECDD3',
  badge: 'CROSS-COURSE BRIDGE',
  readMinutes: 8,
  diagramId: 'alignment',
  tagline: 'How a raw autocomplete engine becomes a helpful, safe, tool-calling agent.',
  newbieAnalogy: {
    title: 'Training a Ninja From Library Student to Field Operative',
    body: 'Pretraining is reading every scroll in the village library — you know everything, but you just blurt out random endings. SFT teaches you proper mission-report format from master examples. Alignment (RLHF / DPO / GRPO) grades your real sparring attempts so you follow orders, refuse traps, and reliably pass tests!',
  },
  steps: [
    {
      title: '1. Pretraining (Next-Token Prediction at Scale)',
      plainEnglish: 'The base model reads trillions of web/code tokens and learns to predict the next token. Result: vast world knowledge, zero manners — asked "What is France’s capital?" it might just output another quiz question!',
    },
    {
      title: '2. Midtraining (Domain Boost)',
      plainEnglish: 'The data mix tilts heavily toward code, math, reasoning traces, and long contexts before teaching chat behavior.',
    },
    {
      title: '3. SFT (Supervised Fine-Tuning / Imitation)',
      plainEnglish: 'Train on curated (Prompt → Good Assistant Response / Tool Call) demonstrations. For agents, apply LOSS MASKING: compute loss ONLY on the agent’s own output tokens — never train the model to memorize user prompts or noisy tool stdout!',
    },
    {
      title: '4. RLHF + PPO (Preference Reward Model)',
      plainEnglish: 'Humans rank two answers (Winner vs. Loser). A Reward Model learns to score outputs, then PPO nudges the LLM to earn higher reward WITHOUT drifting too far from the SFT model (the KL-divergence penalty measures drift between the two probability distributions and keeps text coherent).',
    },
    {
      title: '5. DPO (Direct Preference Optimization)',
      plainEnglish: 'Skips training a separate Reward Model and skips PPO instability! DPO directly increases the probability of the chosen answer relative to the rejected answer using a closed-form loss on preference pairs.',
    },
    {
      title: '6. GRPO & RLVR (Verifiable Rewards for Agents & Math)',
      plainEnglish: 'For code, math, and tools, you don’t need a squishy human judge — a unit test or exact-match verifier gives exact 0/1 rewards! GRPO generates a GROUP of G rollouts per prompt, drops PPO’s expensive Value Critic network, and pushes up rollouts that beat their own group average.',
    },
  ],
  formula: '\\hat{A}_i = \\frac{r_i - \\text{mean}(\\{r_1,\\dots,r_G\\})}{\\text{std}(\\{r_1,\\dots,r_G\\}) + \\epsilon} \\qquad \\mathcal{L}_{\\text{align}} = \\mathbb{E}[\\text{reward}] - \\beta \\cdot D_{\\text{KL}}(\\pi_\\theta \\Vert \\pi_{\\text{ref}})',
  formulaLabel: 'GRPO group-relative advantage (left) & KL-regularized alignment objective (right)',
  table: {
    caption: 'Comparing Post-Training Methods (SFT / RL / On-Policy: CS329Z Lec 2 & 9 · RLHF/DPO: Cross-Course Bridge)',
    headers: ['Method', 'Signal Source', 'Separate Reward Model?', 'Value Critic?', 'Best Used For'],
    rows: [
      ['SFT', 'Gold demonstrations', 'No', 'No', 'Teaching format, chat turns, tool JSON'],
      ['RLHF (PPO)', 'Human preferences', 'Yes (RM)', 'Yes (heavy)', 'Nuanced helpfulness & safety tone'],
      ['DPO', 'Preference pairs (w, l)', 'No (implicit)', 'No', 'Simpler offline preference alignment'],
      ['GRPO / RLVR', 'Code tests / exact checks', 'No (verifier)', 'No (group avg)', 'Math, coding & verifiable agent tasks'],
      ['On-Policy Distill', 'Teacher probabilities on student tries', 'No (teacher)', 'No', 'Shrinking a big model into a fast one'],
    ],
  },
  quickCheck: {
    question: 'Why does RLHF include a KL-divergence penalty (β · KL) anchoring the model to the SFT reference policy?',
    options: [
      'To make training run 10× slower on purpose.',
      'To stop the policy from "reward hacking" into weird high-score gibberish that loses fluency and coherence.',
      'To erase pretraining knowledge completely.',
    ],
    correctIndex: 1,
    explanation: 'Without a KL anchor, RL optimizes loopholes in the imperfect Reward Model (reward hacking). The KL term keeps the model close to coherent language while improving reward.',
  },
  repoRefs: [
    'concepts/training-stages.md',
    'concepts/rewards-and-relative-advantages.md',
    'concepts/agent-trajectories-and-loss-masking.md',
    'lectures/09-optimization.md',
  ],
  sourceNote:
    'Bridges CS329Z Lecture 2 & 9 with RLHF/PPO/DPO alignment fundamentals commonly taught in CS224N / CS324 / CS336. Never treat alignment alone as a security boundary — always keep harness guardrails outside the model!',
};
