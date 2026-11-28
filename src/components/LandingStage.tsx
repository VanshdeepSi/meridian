import React from 'react';
import { UrjaLogo } from './UrjaLogo';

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
  // Smooth Scroll Handoff (0.04 -> 0.12): lifts and fades cleanly
  const handoff = Math.max(0, Math.min(1, (progress - 0.04) / 0.08));
  const opacity = isValleyMap ? 0 : 1 - handoff;
  const translateY = -44 * handoff;
  const scale = 1 - 0.08 * handoff;
  const interactive = opacity > 0.25 && !isValleyMap;

  return (
    <section
      aria-label="URJA 2027 Opening Vista"
      className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-between px-4 pt-20 pb-14 sm:pt-24 sm:pb-16"
      style={{
        opacity,
        transform: `translate3d(0, ${translateY}px, 0) scale(${scale})`,
        transition: 'opacity 120ms linear',
      }}
    >
      {/* Top Hairline Eyebrow */}
      <div className="text-center">
        <p className="font-mono-tabular inline-block rounded-[2px] border border-[#F4C44E]/25 bg-[#100B07]/50 px-3.5 py-1 text-[10px] font-medium tracking-[0.28em] text-[#F8F2E8] backdrop-blur-[4px] sm:text-[11px]">
          THAPAR INSTITUTE OF ENGINEERING &amp; TECHNOLOGY · PATIALA
        </p>
      </div>

      {/* Dead-Center Official URJA '27 Logo over Whisper-Soft Radial Contrast Scrim */}
      <div className="relative flex flex-col items-center justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-16 sm:-inset-24"
          style={{
            background:
              'radial-gradient(circle, rgba(16,11,7,0.42) 0%, rgba(16,11,7,0) 68%)',
          }}
        />
        <UrjaLogo variant="hero" className="relative z-10" />
        <p className="font-zodiak relative z-10 mt-3 max-w-md text-center text-sm italic tracking-[0.02em] text-[#F5ECD9] drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)] sm:text-base">
          The Evolution of Indian Sports — Four Eras. One Campus.
        </p>
      </div>

      {/* Bottom-Center Minimal Flight Prompt + Auto-Flight Tour Button */}
      <div className="flex flex-col items-center gap-3">
        <div className="h-7 w-px bg-[#F4C44E]/80 animate-hairline-drop" />
        <span className="font-mono-tabular text-[10px] font-medium tracking-[0.24em] text-[#F8F2E8]/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)]">
          SCROLL TO FLY THROUGH THE VALLEY
        </span>
        <button
          type="button"
          onClick={onStartAutoFlight}
          disabled={!interactive}
          className={`arch-btn font-mono-tabular border border-[#F4C44E]/60 bg-[#100B07]/65 px-4 py-1.5 text-[10px] font-medium tracking-[0.2em] text-[#F8F2E8] backdrop-blur-md hover:border-[#F4C44E] hover:bg-[#F4C44E] hover:text-[#100B07] ${
            interactive ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          [ AUTO-FLIGHT TOUR ]
        </button>
      </div>
    </section>
  );
};
