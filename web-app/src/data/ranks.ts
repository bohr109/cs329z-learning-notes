export interface ShinobiRank {
  id: string;
  name: string;
  minXp: number;
  maxXp: number;
  badgeColor: string;
  kanji: string;
  jiraiyaQuote: string;
}

export const SHINOBI_RANKS: ShinobiRank[] = [
  {
    id: 'academy',
    name: 'Academy Prompter',
    minXp: 0,
    maxXp: 399,
    badgeColor: '#94A3B8',
    kanji: '学',
    jiraiyaQuote:
      'Everyone starts throwing prompts at a wall. Let us turn that guesswork into real control loops.',
  },
  {
    id: 'genin',
    name: 'Genin Loop Runner',
    minXp: 400,
    maxXp: 999,
    badgeColor: '#38BDF8',
    kanji: '下',
    jiraiyaQuote:
      'Good—you can trace a ReAct loop and keep a bad tool call from detonating. Keep your chakra balanced.',
  },
  {
    id: 'chunin',
    name: 'Chunin Context Tactician',
    minXp: 1000,
    maxXp: 1899,
    badgeColor: '#10B981',
    kanji: '中',
    jiraiyaQuote:
      'You stopped dumping raw logs into the window like an amateur. Now your context window breathes.',
  },
  {
    id: 'jonin',
    name: 'Jonin Harness Architect',
    minXp: 1900,
    maxXp: 3099,
    badgeColor: '#F59E0B',
    kanji: '上',
    jiraiyaQuote:
      'Frameworks come and go, kid. Harnesses, schemas, and isolation boundaries are what survive production.',
  },
  {
    id: 'sannin',
    name: 'Sannin Eval Master',
    minXp: 3100,
    maxXp: 4499,
    badgeColor: '#A855F7',
    kanji: '仙',
    jiraiyaQuote:
      'Most teams brag about pass@5 demos. You check pass^5 and audit the judge. Dangerous engineer right here.',
  },
  {
    id: 'sage',
    name: 'Legendary Toad Sage of Agents',
    minXp: 4500,
    maxXp: 99999,
    badgeColor: '#EF4444',
    kanji: '蝦',
    jiraiyaQuote:
      'Mount Myoboku acknowledges you. Ship systems that verify truth, bound blast radius, and know when to ask a human.',
  },
];

export function getRankForXp(xp: number): ShinobiRank {
  for (let i = SHINOBI_RANKS.length - 1; i >= 0; i--) {
    if (xp >= SHINOBI_RANKS[i].minXp) return SHINOBI_RANKS[i];
  }
  return SHINOBI_RANKS[0];
}

export function getNextRank(xp: number): ShinobiRank | null {
  const current = getRankForXp(xp);
  const idx = SHINOBI_RANKS.findIndex((r) => r.id === current.id);
  return idx >= 0 && idx < SHINOBI_RANKS.length - 1 ? SHINOBI_RANKS[idx + 1] : null;
}
