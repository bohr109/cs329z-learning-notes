import React from 'react';
import { JiraiyaState } from '../../types/dojo';

interface JiraiyaPortraitProps {
  state: JiraiyaState;
  size?: number;
  className?: string;
}

/**
 * Bold colored Manhwa / Comic-Book bust portrait of Jiraiya (The Toad Sage)
 * Thick sumi-ink outlines, halftone sky backdrop, vivid crimson haori & headband.
 */
export const JiraiyaPortrait: React.FC<JiraiyaPortraitProps> = ({
  state,
  size = 72,
  className = '',
}) => {
  const isSage = state === 'genjutsu_warning';
  const isIntel = state === 'intel_gathering';
  const isTriumph = state === 'triumph';

  const bgPrimary = isSage ? '#EF4444' : isTriumph ? '#F59E0B' : isIntel ? '#10B981' : '#38BDF8';
  const bgLight = isSage ? '#FCA5A5' : isTriumph ? '#FDE68A' : isIntel ? '#6EE7B7' : '#BAE6FD';

  return (
    <div className={`relative inline-flex shrink-0 items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        className="overflow-hidden rounded-2xl border-[3px] border-[#0F172A] shadow-[3px_3px_0px_#0F172A]"
        aria-label={`Jiraiya portrait (${state})`}
      >
        <defs>
          <radialGradient id={`comicBg-${state}`} cx="50%" cy="40%" r="65%">
            <stop offset="0%" stopColor={bgLight} />
            <stop offset="100%" stopColor={bgPrimary} />
          </radialGradient>
        </defs>

        {/* Saturated comic backdrop */}
        <rect x="0" y="0" width="120" height="120" fill={`url(#comicBg-${state})`} />

        {/* Dynamic comic speed rays */}
        <g stroke="#FFFFFF" strokeOpacity={isSage ? '0.5' : '0.35'} strokeWidth="4">
          <line x1="60" y1="60" x2="8" y2="0" />
          <line x1="60" y1="60" x2="112" y2="0" />
          <line x1="60" y1="60" x2="0" y2="50" />
          <line x1="60" y1="60" x2="120" y2="48" />
          <line x1="60" y1="60" x2="10" y2="112" />
          <line x1="60" y1="60" x2="110" y2="110" />
        </g>

        {/* Wild spiky white mane with bold sumi-ink outlines */}
        <path
          d="M16 90 L4 68 L19 58 L7 38 L25 36 L18 14 L41 25 L52 4 L63 23 L76 4 L86 25 L104 15 L96 38 L114 43 L99 61 L114 73 L98 92 Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {/* Hair shading band */}
        <path
          d="M18 82 L26 60 L96 60 L102 82 Z"
          fill="#E2E8F0"
          opacity="0.7"
        />

        {/* Crimson Haori cloak + dark mesh under-shirt */}
        <path
          d="M16 122 C22 92, 40 84, 60 84 C80 84, 98 92, 104 122 Z"
          fill="#DC2626"
          stroke="#0F172A"
          strokeWidth="4"
        />
        <path d="M40 86 L60 116 L80 86" fill="#1E293B" stroke="#0F172A" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M46 90 L52 104 M74 90 L68 104" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />

        {/* Face (warm manhwa skin tone + cel shadow) */}
        <path
          d="M34 45 C34 30, 86 30, 86 45 L83 74 C81 88, 71 95, 60 95 C49 95, 39 88, 37 74 Z"
          fill="#FDBA74"
          stroke="#0F172A"
          strokeWidth="3.5"
        />
        <path d="M36 46 L84 46 L82 72 C80 86, 70 92, 60 92 C49 92, 40 85, 38 72 Z" fill="#FED7AA" />
        <path d="M38 70 Q60 76 82 70" fill="none" stroke="#EA580C" strokeOpacity="0.18" strokeWidth="6" />

        {/* Horned Red Forehead Protector */}
        <path
          d="M31 44 L43 32 L50 25 L56 35 L64 35 L70 25 L77 32 L89 44 L86 52 L34 52 Z"
          fill="#E11D48"
          stroke="#0F172A"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Glossy silver plate with bold Oil kanji */}
        <rect x="46" y="34" width="28" height="18" rx="3" fill="#F8FAFC" stroke="#0F172A" strokeWidth="3" />
        <text x="60" y="48.5" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#0F172A" fontFamily="serif">
          油
        </text>

        {/* Side hair spikes */}
        <path d="M34 44 L22 76 L35 66 L32 90 L42 74" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
        <path d="M86 44 L98 76 L85 66 L88 90 L78 74" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />

        {/* Iconic crimson facial lines */}
        <path
          d={isSage ? 'M45 65 L41 86 L50 81 Z' : 'M45 67 L43 82'}
          stroke="#DC2626"
          fill={isSage ? '#DC2626' : 'none'}
          strokeWidth={isSage ? '3' : '3.8'}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={isSage ? 'M75 65 L79 86 L70 81 Z' : 'M75 67 L77 82'}
          stroke="#DC2626"
          fill={isSage ? '#DC2626' : 'none'}
          strokeWidth={isSage ? '3' : '3.8'}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Sage Mode fiery red eyeshadow */}
        {isSage && (
          <>
            <path d="M36 59 Q47 52 56 60 L54 64 Q46 58 38 63 Z" fill="#B91C1C" stroke="#0F172A" strokeWidth="1.5" />
            <path d="M84 59 Q73 52 64 60 L66 64 Q74 58 82 63 Z" fill="#B91C1C" stroke="#0F172A" strokeWidth="1.5" />
          </>
        )}

        {/* Expressive eyebrows */}
        <path
          d={isSage ? 'M39 55 L55 59' : isTriumph ? 'M39 57 Q47 51 54 57' : 'M40 57 L54 56'}
          stroke="#0F172A"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d={isSage ? 'M81 55 L65 59' : isTriumph ? 'M81 57 Q73 51 66 57' : 'M80 57 L66 56'}
          stroke="#0F172A"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Bold Manga Eyes */}
        <ellipse cx="47" cy="64" rx="6" ry="4.4" fill={isSage ? '#FACC15' : '#FFFFFF'} stroke="#0F172A" strokeWidth="2.8" />
        <ellipse cx="73" cy="64" rx="6" ry="4.4" fill={isSage ? '#FACC15' : '#FFFFFF'} stroke="#0F172A" strokeWidth="2.8" />
        {isSage ? (
          <>
            <rect x="43" y="62.7" width="8" height="2.6" rx="1" fill="#0F172A" />
            <rect x="69" y="62.7" width="8" height="2.6" rx="1" fill="#0F172A" />
          </>
        ) : (
          <>
            <circle cx="47.5" cy="64" r="2.4" fill="#0F172A" />
            <circle cx="72.5" cy="64" r="2.4" fill="#0F172A" />
            <circle cx="46.5" cy="63" r="0.9" fill="#FFFFFF" />
            <circle cx="71.5" cy="63" r="0.9" fill="#FFFFFF" />
          </>
        )}

        {/* Nose */}
        <path d="M58 69 L60 73 L63 70" fill="none" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

        {/* Expressive Mouth */}
        {isTriumph ? (
          <path d="M48 79 Q60 90 72 79 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
        ) : isSage ? (
          <path d="M50 82 L70 80" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
        ) : (
          <path d="M49 80 Q60 86 71 79" fill="none" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
        )}

        {/* Intel scroll prop */}
        {isIntel && (
          <g transform="translate(74,80) rotate(-14)">
            <rect x="0" y="0" width="32" height="15" rx="3" fill="#FEF3C7" stroke="#0F172A" strokeWidth="2.5" />
            <line x1="6" y1="7.5" x2="26" y2="7.5" stroke="#B45309" strokeWidth="2.2" strokeDasharray="4 2" />
          </g>
        )}
      </svg>
    </div>
  );
};
