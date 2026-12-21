import React from 'react';
import { AttentionDiagram } from './AttentionDiagram';
import { AlignmentDiagram } from './AlignmentDiagram';
import { DecodingDiagram } from './DecodingDiagram';
import { HistoryDiagram } from './HistoryDiagram';
import { RagMarginDiagram } from './RagMarginDiagram';

export const DIAGRAM_REGISTRY: Record<string, React.FC> = {
  attention: AttentionDiagram,
  alignment: AlignmentDiagram,
  decoding: DecodingDiagram,
  history: HistoryDiagram,
  'rag-margin': RagMarginDiagram,
};

export const FoundationDiagram: React.FC<{ diagramId: string }> = ({ diagramId }) => {
  const Component = DIAGRAM_REGISTRY[diagramId];
  if (!Component) {
    return (
      <div className="rounded-xl border-2 border-dashed border-[#0F172A]/40 bg-[#FEF0D4] p-6 text-center font-mono text-sm text-[#475569]">
        Add a custom diagram for <code>{diagramId}</code> in <code>diagramRegistry.tsx</code>.
      </div>
    );
  }
  return <Component />;
};
