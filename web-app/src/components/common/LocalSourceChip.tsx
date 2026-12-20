import React from 'react';
import { FileCode2, ExternalLink } from 'lucide-react';

interface LocalSourceChipProps {
  label: string;
  path: string;
  externalUrl?: string;
}

export const LocalSourceChip: React.FC<LocalSourceChipProps> = ({ label, path, externalUrl }) => {
  const baseClass =
    'inline-flex items-center gap-1.5 rounded-lg border-2 border-[#0F172A] bg-white px-3 py-1.5 font-mono text-xs font-semibold text-[#0F172A] shadow-[2px_2px_0px_#0F172A] transition-transform hover:-translate-y-0.5 hover:bg-[#FEF0D4]';

  if (externalUrl) {
    return (
      <a href={externalUrl} target="_blank" rel="noopener noreferrer" className={baseClass} title={`${path} (Stanford Slides)`}>
        <FileCode2 className="h-3.5 w-3.5 text-[#0284C7]" />
        <span>{label}</span>
        <ExternalLink className="h-3 w-3 opacity-70" />
      </a>
    );
  }
  return (
    <span className={baseClass} title={`Local repo path: ${path}`}>
      <FileCode2 className="h-3.5 w-3.5 text-[#059669]" />
      <span>{label}</span>
    </span>
  );
};
