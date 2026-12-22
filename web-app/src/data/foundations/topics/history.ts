import { FoundationTopic } from '../types';

export const historyTopic: FoundationTopic = {
  id: 'history-of-agents',
  title: 'History of Agents: 1973 to Modern Compound AI',
  shortTitle: 'Agent History',
  category: 'Agent History',
  kanji: '歴',
  accentColor: '#D97706',
  softBg: '#FDE68A',
  badge: 'CS329Z COMPANION',
  readMinutes: 4,
  diagramId: 'history',
  tagline: 'Why modern LLM agents reinvent 40 years of distributed AI ideas — and what each teaches us.',
  newbieAnalogy: {
    title: 'New Engine, Classic Blueprint',
    body: 'LLMs gave agents a turbocharged engine for language and reasoning — but the blueprints for negotiating tasks (Contract Net), composing specialist modules (Society of Mind), and the observe-decide-act loop (Russell & Norvig) were drawn decades ago!',
  },
  steps: [
    {
      title: '1973 · Actors & Latin "agens"',
      plainEnglish: 'From Latin "agens" (one who acts). Hewitt, Bishop & Steiger introduced the Actor model — independent entities communicating strictly by message passing.',
    },
    {
      title: '1980 · Contract Net Protocol (Smith)',
      plainEnglish: 'Decentralized task allocation: a manager announces a task, contractor agents bid, the winner executes and reports back. Direct ancestor of dynamic multi-agent delegation!',
    },
    {
      title: '1986 · The Society of Mind (Marvin Minsky)',
      plainEnglish: 'Complex intelligence emerges from many simple, specialized interacting modules rather than one monolithic genius brain. Direct ancestor of Compound AI Systems!',
    },
    {
      title: '1991–1995 · Autonomous, Social, Reactive, Proactive',
      plainEnglish: 'Maes pushed bottom-up, environment-grounded agents (simple local behaviors interacting instead of giant top-down plans); Wooldridge & Jennings defined the 4 dials (autonomy, social ability, reactivity, proactivity); Russell & Norvig framed AI as perceive → act through sensors & actuators.',
    },
  ],
  table: {
    caption: 'Classic Ideas → Modern CS329Z Equivalent (lectures/01a-history-of-agents.md)',
    headers: ['Classic Landmark', 'Year', 'Modern LLM Agent Equivalent'],
    rows: [
      ['Contract Net Protocol (Smith)', '1980', 'Orchestrator delegation & sub-agent bidding'],
      ['Society of Mind (Minsky)', '1986', 'Compound AI systems (model + tools + memory + code)'],
      ['Maes (Designing Autonomous Agents)', '1991*', 'Simple composable scaffolds over giant planners'],
      ['Wooldridge & Jennings (4 properties)', '1995', 'Separable dials: autonomy, multi-agent, reactive, proactive'],
      ['Russell & Norvig (AIMA)', '1995', 'The observe → decide → act → observe loop'],
    ],
  },
  quickCheck: {
    question: 'Which 1986 book directly previews the modern "Compound AI System" idea that intelligence lives in interacting specialized parts?',
    options: [
      'The Contract Net Protocol by Reid Smith.',
      'The Society of Mind by Marvin Minsky.',
      'Attention Is All You Need by Vaswani et al.',
    ],
    correctIndex: 1,
    explanation: 'Minsky argued a mind is a society of simpler specialized agents interacting — the exact philosophy behind combining LLMs with retrievers, validators, memory, and code.',
  },
  repoRefs: [
    'lectures/01a-history-of-agents.md',
    'lectures/01-introduction-to-agentic-systems.md',
    'concepts/workflows-vs-agents.md',
  ],
  sourceNote:
    'Grounded in lectures/01a-history-of-agents.md (CS329Z Lecture 1 slides 19–21). *Note: MIT Press dates Maes’ edited volume to 1991 while slide 21 lists 1994.',
};
