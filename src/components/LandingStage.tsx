import React from 'react';
import { MeridianLogo } from './MeridianLogo';

interface LandingStageProps {
  progress: number;
  isValleyMap: boolean;
  onStartAutoFlight: () => void;
}

export const LandingStage: React.FC<LandingStageProps> = ({
  progress,
  isValleyMap,
  onStartAutoFlight,
}) => {
  const handoff = Math.max(0, Math.min(1, (progress - 0.04) / 0.08));
  const opacity = isValleyMap ? 0 : 1 - handoff;
  const translateY = -44 * handoff;
  const scale = 1 - 0.08 * handoff;
  const interactive = opacity > 0.25 && !isValleyMap;

  return (
    <section
      aria-label="MERIDIAN Opening Vista"
      className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-between px-4 pt-20 pb-14 sm:pt-24 sm:pb-16"
      style={{
        opacity,
        transform: `translate3d(0, ${translateY}px, 0) scale(${scale})`,
        transition: 'opacity 120ms linear',
      }}
    >
      {/* Top Hairline Eyebrow */}
      <div className="text-center">
        <p className="font-mono-tabular inline-block rounded-[2px] border border-[#F59E0B]/30 bg-[#0B111E]/60 px-4 py-1.5 text-[10px] font-medium tracking-[0.26em] text-[#F8F2E8] backdrop-blur-[6px] sm:text-[11px]">
          MERIDIAN — THE LIVING ARENA
        </p>
      </div>

      {/* Center MERIDIAN Architectural Crest & Lockup */}
      <div className="relative flex flex-col items-center justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-16 sm:-inset-24"
          style={{
            background:
              'radial-gradient(circle, rgba(11,17,30,0.48) 0%, rgba(11,17,30,0) 68%)',
          }}
        />
        <MeridianLogo variant="hero" className="relative z-10" />
        <p className="font-zodiak relative z-10 mt-3 max-w-md text-center text-sm italic tracking-[0.02em] text-[#F5ECD9] drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)] sm:text-base">
          Four Eras of Competitive Play. One Living Valley.
        </p>
      </div>

      {/* Bottom Flight Prompt + Auto-Flight Tour Button */}
      <div className="flex flex-col items-center gap-3">
        <div className="h-7 w-px bg-[#F59E0B]/85 animate-hairline-drop" />
        <span className="font-mono-tabular rounded-[2px] border border-white/15 bg-[#070B14]/65 px-3 py-1 text-[10px] font-medium tracking-[0.24em] text-[#F8F2E8] backdrop-blur-sm">
          SCROLL TO FLY THROUGH THE VALLEY
        </span>
        <button
          type="button"
          onClick={onStartAutoFlight}
          disabled={!interactive}
          className={`arch-btn font-mono-tabular border border-[#F59E0B]/60 bg-[#0B111E]/70 px-4 py-1.5 text-[10px] font-medium tracking-[0.2em] text-[#F8F2E8] backdrop-blur-md hover:border-[#F59E0B] hover:bg-[#F59E0B] hover:text-[#0B111E] ${
            interactive ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          [ AUTO-FLIGHT TOUR ]
        </button>
      </div>
    </section>
  );
};
