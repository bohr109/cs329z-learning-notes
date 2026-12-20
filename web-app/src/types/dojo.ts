export type ArcId = 'arc-1' | 'arc-2' | 'arc-3' | 'arc-4' | 'arc-5' | 'arc-6';

export type JiraiyaState =
  | 'sage_teaching'
  | 'intel_gathering'
  | 'genjutsu_warning'
  | 'triumph';

export type ScrollBadge =
  | 'RESEARCH PAPER'
  | 'ENGINEERING BLOG'
  | 'SPEC / BENCHMARK'
  | 'REPO FIELD NOTE';

export type ScrollDepth = 'Genin Core' | 'Jonin Deep Dive' | 'Sage Frontier';

export interface FieldScroll {
  id: string;
  arcId: ArcId;
  sectionAnchor: string;
  title: string;
  authorsOrOrg: string;
  year: string;
  url: string;
  badge: ScrollBadge;
  depth: ScrollDepth;
  jiraiyaNote: string;
  repoSourcePath?: string;
}

export interface ComparisonTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface MechanicsSection {
  id: string;
  heading: string;
  summary: string;
  bullets: string[];
  formula?: string;
  formulaLabel?: string;
  table?: ComparisonTable;
  callout?: {
    type: 'insight' | 'warning' | 'production';
    title: string;
    body: string;
  };
  repoRefs: string[];
}

export interface FieldDebrief {
  title: string;
  repoPath: string;
  evidenceType: string;
  whatHappened: string;
  rootCause: string;
  observationVsProposal: string;
  fixAndLimit: string;
  jiraiyaTakeaway: string;
}

export interface StudyGuidePath {
  title: string;
  anchor: string;
  question: string;
}

export interface ArcDefinition {
  id: ArcId;
  number: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  themeColor: string;
  accentClass: string;
  xpReward: number;
  prerequisites: ArcId[];
  lectures: { label: string; path: string; slideUrl?: string }[];
  concepts: { label: string; path: string }[];
  studyGuidePaths: StudyGuidePath[];
  mapPosition: [number, number, number];
  missionBriefing: string;
  coreQuestion: string;
  mentalModel: string;
  mechanics: MechanicsSection[];
  fieldDebriefs: FieldDebrief[];
  bossName: string;
  bossSubtitle: string;
  labTitle: string;
  labSubtitle: string;
}

export type QuizFormat =
  | 'TRACE FORENSICS'
  | 'ARCHITECTURE TRADEOFF'
  | 'MATH & EVAL TRAP'
  | 'SPOT THE HARNESS BUG';

export interface QuizQuestion {
  id: string;
  arcId: ArcId;
  format: QuizFormat;
  difficulty: 'Jonin' | 'Anbu' | 'S-Rank';
  title: string;
  prompt: string;
  artifact?: string;
  artifactLanguage?: 'python' | 'json' | 'log' | 'math';
  options: {
    id: 'A' | 'B' | 'C' | 'D';
    text: string;
    whyWrong?: string;
  }[];
  correctId: 'A' | 'B' | 'C' | 'D';
  whyCorrect: string;
  hints: string[];
  citation: {
    label: string;
    repoPath?: string;
    url?: string;
  };
}

export interface CodeLab {
  id: string;
  arcId: ArcId;
  title: string;
  subtitle: string;
  repoBasis?: string;
  objective: string;
  constraints: string[];
  starterCode: string;
  referenceSolution: string;
  testHarnessCode: string;
  hints: string[];
  expectedTraceNote: string;
}

export interface SimulatedTraceEvent {
  step: number;
  phase: 'system' | 'thought' | 'tool_call' | 'guard' | 'observation' | 'answer' | 'error';
  title: string;
  detail: string;
  tokens: number;
  latencyMs: number;
}

export interface LabTestResult {
  name: string;
  passed: boolean;
  message: string;
}

export interface UserProgress {
  xp: number;
  streak: number;
  bestStreak: number;
  completedArcs: ArcId[];
  completedLabs: ArcId[];
  quizScores: Partial<Record<ArcId, { best: number; total: number; bossDefeated: boolean }>>;
  bookmarkedScrolls: string[];
  mastery: Record<ArcId, number>; // 0-100
  performanceMode: boolean;
  hintsUsed: Record<string, number>;
}
