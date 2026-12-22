import React from 'react';
import { ARCS } from '../../data/arcs';
import { ArcId } from '../../types/dojo';

interface MasteryRadarProps {
  mastery: Record<ArcId, number>;
  size?: number;
}

export const MasteryRadar: React.FC<MasteryRadarProps> = ({ mastery, size = 320 }) => {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.31;
  const count = ARCS.length;

  const pointFor = (idx: number, ratio: number): [number, number] => {
    const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
    return [cx + Math.cos(angle) * radius * ratio, cy + Math.sin(angle) * radius * ratio];
  };

  const ringLevels = [0.25, 0.5, 0.75, 1];
  const dataPoints = ARCS.map((arc, i) => pointFor(i, Math.max(0.1, (mastery[arc.id] || 0) / 100)));
  const polyStr = dataPoints.map((p) => p.join(',')).join(' ');

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label="Six-axis CS329Z mastery radar chart"
      className="mx-auto w-full max-w-[350px] overflow-visible"
    >
      {ringLevels.map((lvl) => {
        const pts = ARCS.map((_, i) => pointFor(i, lvl).join(',')).join(' ');
        return <polygon key={lvl} points={pts} fill={lvl === 1 ? '#FEF3C7' : 'none'} stroke="#0F172A" strokeOpacity="0.28" strokeWidth="1.5" />;
      })}
      {ARCS.map((arc, i) => {
        const [x, y] = pointFor(i, 1);
        const [lx, ly] = pointFor(i, 1.32);
        return (
          <g key={arc.id}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke="#0F172A" strokeOpacity="0.25" strokeWidth="1.5" />
            <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill="#0F172A" fontSize="12" fontFamily="JetBrains Mono, monospace" fontWeight="800">
              A{arc.number}: {mastery[arc.id] || 0}%
            </text>
          </g>
        );
      })}
      <polygon points={polyStr} fill="#38BDF8" fillOpacity="0.55" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
      {dataPoints.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="6" fill={ARCS[i].themeColor} stroke="#0F172A" strokeWidth="2.5" />
      ))}
    </svg>
  );
};
