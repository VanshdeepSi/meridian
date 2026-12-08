import React from 'react';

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
  // Smoothly fade hero cleanly away between 0.03 and 0.075 before Zone 01 enters
  const handoff = Math.max(0, Math.min(1, (progress - 0.025) / 0.05));
  const opacity = isValleyMap ? 0 : 1 - handoff;
  const translateY = -28 * handoff;
  const interactive = opacity > 0.25 && !isValleyMap;

  if (opacity <= 0.01) return null;

  return (
    <section
      aria-label="MERIDIAN Hero"
      className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-between px-6 pt-24 pb-12 sm:pt-28 sm:pb-14"
      style={{
        opacity,
        transform: `translate3d(0, ${translateY}px, 0)`,
        transition: 'opacity 180ms ease-out',
      }}
    >
      {/* Top quiet spacer eyebrow */}
      <p className="font-mono-telemetry text-[10.5px] tracking-[0.34em] text-[#F8F6F0]/75 uppercase">
        The Living Arena
      </p>

      {/* Frameless Monumental Editorial Title */}
      <div className="relative flex flex-col items-center text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-28 -inset-y-16"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(12,11,9,0.42) 0%, rgba(12,11,9,0.14) 48%, rgba(12,11,9,0) 76%)',
          }}
        />
        <h1 className="font-editorial relative z-10 text-[clamp(3.6rem,9.5vw,7.4rem)] leading-[0.92] font-normal tracking-[-0.025em] text-[#FAF8F4]">
          MERIDIAN
        </h1>
        <p className="font-ui relative z-10 mt-4 max-w-md text-[15px] leading-relaxed font-normal text-[#F5F2EB]/85 sm:text-base">
          Four eras of sport, built into one valley.
        </p>
      </div>

      {/* Bottom Hairline Scroll Trigger + Quiet Underlined Flight Link */}
      <div className="flex flex-col items-center gap-3.5 text-center [text-shadow:0_2px_14px_rgba(10,10,12,0.75)]">
        <div className="h-8 w-[1px] bg-[#F8F6F0]/75 animate-hairline-drop" />
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[12px] text-[#F8F6F0]/90">
          <span className="font-ui tracking-[0.06em]">Scroll to enter</span>
          <span className="text-white/45" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onStartAutoFlight}
            disabled={!interactive}
            className={`font-ui border-b border-[#F8F6F0]/55 pb-0.5 tracking-[0.04em] text-[#FAF8F4] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] ${
              interactive ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
            }`}
          >
            Take the guided flight →
          </button>
        </div>
      </div>
    </section>
  );
};
