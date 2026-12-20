import React from 'react';

interface ThreeViewportProps {
  children: React.ReactNode;
  cameraPosition?: [number, number, number];
  fov?: number;
  heightClass?: string;
  title?: string;
  controls?: React.ReactNode;
  telemetry?: React.ReactNode;
  autoRotate?: boolean;
  enableBloom?: boolean;
}

/**
 * Shared bold Comic / Manhwa Interactive Panel Frame
 * Replaces heavy WebGL canvas with a crisp, fast, high-contrast illustrated stage.
 */
export const ThreeViewport: React.FC<ThreeViewportProps> = ({
  children,
  title,
  controls,
  telemetry,
}) => {
  return (
    <div
      className="comic-panel overflow-hidden bg-[#FFFDF7]"
      role="region"
      aria-label={title || 'Interactive Manhwa Simulator'}
    >
      {/* Top Comic Banner Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-[#0F172A] bg-[#FEF0D4] px-5 py-3">
        {title && (
          <div className="flex items-center gap-2.5">
            <span className="h-3.5 w-3.5 rounded-full border-2 border-[#0F172A] bg-[#E11D48]" />
            <span className="font-comic text-2xl tracking-wide text-[#0F172A]">
              {title}
            </span>
          </div>
        )}
        {telemetry && (
          <div className="flex flex-wrap items-center gap-2">
            {telemetry}
          </div>
        )}
      </div>

      {/* Illustrated 2D Stage */}
      <div className="halftone-dots relative bg-gradient-to-b from-[#E0F2FE]/70 via-[#FFFBF0] to-[#FEF3C7]/60 p-4 sm:p-6">
        {children}
      </div>

      {/* Bottom Chunky Controls Bar */}
      {controls && (
        <div className="border-t-[3px] border-[#0F172A] bg-[#FFF7E8] px-5 py-4">
          {controls}
        </div>
      )}
    </div>
  );
};
