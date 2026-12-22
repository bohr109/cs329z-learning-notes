import { FoundationTopic } from './types';
import { attentionTopic } from './topics/attention';
import { alignmentTopic } from './topics/alignment';
import { decodingTopic } from './topics/decoding';
import { historyTopic } from './topics/history';
import { ragMathTopic } from './topics/rag-math';

/**
 * SINGLE-FILE MODULAR TOPIC REGISTRY
 * To add a brand-new topic later:
 *   1. Duplicate any file in ./topics/ (e.g. ./topics/moe.ts)
 *   2. Import it here and append it to FOUNDATION_TOPICS
 *   3. (Optional) Register a custom SVG diagram in components/foundations/diagrams/diagramRegistry.tsx
 */
export const FOUNDATION_TOPICS: FoundationTopic[] = [
  attentionTopic,
  alignmentTopic,
  decodingTopic,
  ragMathTopic,
  historyTopic,
];

export const FOUNDATION_CATEGORIES = Array.from(
  new Set(FOUNDATION_TOPICS.map((t) => t.category))
);

export function getFoundationById(id: string): FoundationTopic | undefined {
  return FOUNDATION_TOPICS.find((t) => t.id === id);
}
