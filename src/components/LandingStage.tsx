import React from 'react';
import { REALMS, RealmId } from '../data/meridianData';

interface LandingStageProps {
  progress: number;
  isValleyMap: boolean;
  onStartAutoFlight: () => void;
  onJumpToRealm: (realm: RealmId) => void;
}

export const LandingStage: React.FC<LandingStageProps> = ({
  progress,
  isValleyMap,
  onStartAutoFlight,
  onJumpToRealm,
}) => {
  const handoff = Math.max(0, Math.min(1, (progress - 0.025) / 0.05));
  const opacity = isValleyMap ? 0 : 1 - handoff;
  const translateY = -28 * handoff;
  const interactive = opacity > 0.25 && !isValleyMap;

  if (opacity <= 0.01) return null;

  return (
    <section
      aria-label="MERIDIAN Hero"
      className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-between px-6 pt-24 pb-10 sm:pt-28 sm:pb-12"
      style={{
        opacity,
        transform: `translate3d(0, ${translateY}px, 0)`,
        transition: 'opacity 180ms ease-out',
      }}
    >
      <p className="font-mono-telemetry text-[10.5px] tracking-[0.32em] text-[#F8F6F0]/75 uppercase">
        Live Matchday Hub &amp; Sports Toolkit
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
        <p className="font-ui relative z-10 mt-4 max-w-md text-[14.5px] leading-relaxed text-[#F5F2EB]/85 sm:text-base">
          Real-time scores, bracket organizer, field specs, and matchday picks.
        </p>

        {/* Direct 1-click utility shortcuts right on hero */}
        <div className="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[12px] text-[#FAF8F4]/90 [text-shadow:0_2px_10px_rgba(0,0,0,0.65)]">
          {REALMS.map((r, idx) => (
            <React.Fragment key={r.id}>
              {idx > 0 && (
                <span className="text-white/35" aria-hidden="true">·</span>
              )}
              <button
                type="button"
                onClick={() => onJumpToRealm(r.id)}
                disabled={!interactive}
                className={`font-ui border-b border-white/35 pb-0.5 transition-colors hover:border-[#38BDF8] hover:text-[#38BDF8] ${
                  interactive ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
                }`}
              >
                0{idx + 1} {r.name} →
              </button>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Bottom Hairline Scroll Trigger + Guided Flight */}
      <div className="flex flex-col items-center gap-3 text-center [text-shadow:0_2px_14px_rgba(10,10,12,0.75)]">
        <div className="h-7 w-[1px] bg-[#F8F6F0]/75 animate-hairline-drop" />
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[12px] text-[#F8F6F0]/90">
          <span className="font-ui tracking-[0.06em]">Scroll to explore valley</span>
          <span className="text-white/45" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onStartAutoFlight}
            disabled={!interactive}
            className={`font-ui border-b border-[#F8F6F0]/55 pb-0.5 tracking-[0.04em] text-[#FAF8F4] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] ${
              interactive ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
            }`}
          >
            Guided 3D flight →
          </button>
        </div>
      </div>
    </section>
  );
};
