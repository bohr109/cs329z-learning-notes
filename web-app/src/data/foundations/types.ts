export type FoundationCategory =
  | 'Transformer Internals'
  | 'Alignment & Post-Training'
  | 'Inference & Decoding'
  | 'RAG Theory'
  | 'Agent History';

export interface FoundationStep {
  title: string;
  plainEnglish: string;
  example?: string;
}

export interface FoundationTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface FoundationTopic {
  id: string;
  title: string;
  shortTitle: string;
  category: FoundationCategory;
  kanji: string;
  accentColor: string;
  softBg: string;
  badge: 'PREREQUISITE DEEP-DIVE' | 'CS329Z COMPANION' | 'CROSS-COURSE BRIDGE';
  readMinutes: number;
  diagramId: string;
  tagline: string;
  newbieAnalogy: {
    title: string;
    body: string;
  };
  steps: FoundationStep[];
  formula?: string;
  formulaLabel?: string;
  table?: FoundationTable;
  quickCheck: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
  repoRefs: string[];
  /** Explicitly distinguish CS329Z lecture content vs cross-course background */
  sourceNote: string;
}
