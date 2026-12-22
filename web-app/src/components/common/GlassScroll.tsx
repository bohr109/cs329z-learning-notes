import React from 'react';

interface GlassScrollProps {
  children: React.ReactNode;
  className?: string;
  accent?: 'cyan' | 'amber' | 'emerald' | 'crimson' | 'purple' | 'none';
}

const ACCENT_BAR: Record<string, string> = {
  cyan: 'bg-[#38BDF8]',
  amber: 'bg-[#FBBF24]',
  emerald: 'bg-[#34D399]',
  crimson: 'bg-[#FB7185]',
  purple: 'bg-[#A78BFA]',
  none: 'bg-[#0F172A]',
};

export const GlassScroll: React.FC<GlassScrollProps> = ({
  children,
  className = '',
  accent = 'cyan',
}) => {
  const bar = ACCENT_BAR[accent] || ACCENT_BAR.cyan;
  return (
    <div className={`comic-panel relative overflow-hidden p-6 sm:p-7 ${className}`}>
      {/* Bold colored comic top ribbon stripe */}
      {accent !== 'none' && (
        <span className={`pointer-events-none absolute inset-x-0 top-0 h-2 border-b-[2.5px] border-[#0F172A] ${bar}`} />
      )}
      <div className={accent !== 'none' ? 'pt-1' : ''}>{children}</div>
    </div>
  );
};
