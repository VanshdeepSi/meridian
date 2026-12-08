import React from 'react';
import { REALMS, RealmId, RealmMeta } from '../data/meridianData';
import { useMeridian } from '../context/ArenaStore';
import { MeridianLogo } from './MeridianLogo';

interface CinemaHudProps {
  activeRealm: RealmMeta;
  activeChapterId: RealmId | null;
  progress: number;
  isValleyMap: boolean;
  isAutoFlight: boolean;
  hideText: boolean;
  focusMode: boolean;
  onToggleHideText: () => void;
  onToggleValleyMap: () => void;
  onToggleAutoFlight: () => void;
  onJumpToRealm: (realm: RealmId) => void;
}

export const CinemaHud: React.FC<CinemaHudProps> = ({
  activeRealm,
  activeChapterId,
  progress,
  isValleyMap,
  isAutoFlight,
  hideText,
  focusMode,
  onToggleHideText,
  onToggleValleyMap,
  onToggleAutoFlight,
  onJumpToRealm,
}) => {
  const { horizonTelemetry } = useMeridian();
  const displayChapter = activeChapterId ?? activeRealm.id;

  return (
    <>
      <header
        className="pointer-events-none fixed top-0 right-0 left-0 z-30"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,8,12,0.68) 0%, rgba(6,8,12,0.28) 70%, rgba(6,8,12,0) 100%)',
        }}
      >
        <div className="mx-auto flex h-16 max-w-[1800px] items-center justify-between gap-3 px-4 sm:px-8 lg:px-12">
          {/* Left: Minimal Wordmark + Coordinates */}
          <div className="pointer-events-auto flex items-center gap-3">
            <button
              type="button"
              onClick={() => onJumpToRealm('origins')}
              className="text-left focus:outline-none"
              aria-label="MERIDIAN Home"
            >
              <MeridianLogo variant="wordmark" />
            </button>
            <span className="hidden h-3.5 w-px bg-white/25 xl:block" aria-hidden="true" />
            <span className="font-mono-telemetry hidden text-[10.5px] tracking-[0.14em] text-white/60 xl:inline">
              32.24° N · 77.18° E
            </span>
          </div>

          {/* Center: Instant 1-Click Utility Navigation Rail */}
          <nav
            aria-label="Workspace Tools"
            className="pointer-events-auto relative hidden items-center gap-5 lg:flex"
          >
            {REALMS.map((r, i) => {
              const isActive = r.id === displayChapter && (progress >= 0.05 || focusMode);
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onJumpToRealm(r.id)}
                  className={`font-ui relative whitespace-nowrap py-1.5 text-[12px] tracking-[0.03em] transition-opacity duration-300 focus:outline-none ${
                    isActive
                      ? 'font-medium text-white opacity-100'
                      : 'text-white opacity-55 hover:opacity-90'
                  }`}
                >
                  <span className="font-mono-telemetry mr-1.5 text-[10px] opacity-65">
                    0{i + 1}
                  </span>
                  <span>{r.name}</span>
                  {isActive && (
                    <span
                      className="absolute right-0 -bottom-0.5 left-0 h-[1px] transition-all duration-300"
                      style={{
                        backgroundColor: r.accent,
                        boxShadow: `0 0 8px ${r.accent}`,
                      }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact mobile quick-jump rail */}
          <nav
            aria-label="Mobile Tools"
            className="pointer-events-auto flex items-center gap-2.5 lg:hidden"
          >
            {REALMS.map((r, i) => {
              const isActive = r.id === displayChapter && (progress >= 0.05 || focusMode);
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onJumpToRealm(r.id)}
                  className={`font-mono-telemetry relative py-1 text-[10.5px] transition-opacity ${
                    isActive ? 'text-white opacity-100' : 'text-white opacity-50'
                  }`}
                >
                  0{i + 1}
                  {isActive && (
                    <span
                      className="absolute right-0 bottom-0 left-0 h-[1px]"
                      style={{ backgroundColor: r.accent }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Text-Only Inline Controls + Live Telemetry Readout */}
          <div className="pointer-events-auto flex items-center gap-2 text-[11.5px] text-white/80 sm:gap-2.5 sm:text-[12px]">
            <button
              type="button"
              onClick={onToggleValleyMap}
              className={`transition-opacity duration-200 hover:text-white ${
                isValleyMap ? 'text-white underline underline-offset-4' : 'opacity-70 hover:opacity-100'
              }`}
            >
              Map
            </button>
            <span className="hidden text-white/30 sm:inline" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onToggleAutoFlight}
              className={`hidden transition-opacity duration-200 hover:text-white sm:inline ${
                isAutoFlight ? 'text-[#F59E0B] opacity-100' : 'opacity-70 hover:opacity-100'
              }`}
            >
              {isAutoFlight ? 'Pause Flight' : 'Auto-Flight'}
            </button>
            <span className="text-white/30" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onToggleHideText}
              className={`whitespace-nowrap transition-opacity duration-200 hover:text-white ${
                hideText ? 'text-[#F59E0B] opacity-100' : 'opacity-70 hover:opacity-100'
              }`}
            >
              {hideText ? 'Show UI' : 'Hide UI'}
            </button>
            <span className="text-white/30" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onJumpToRealm('arena')}
              className="font-mono-telemetry whitespace-nowrap text-[11px] text-[#38BDF8] transition-colors hover:text-white"
              title="Jump to Live Arena Scoreboard"
            >
              {horizonTelemetry.liveCount} live
            </button>
          </div>
        </div>
      </header>

      {isValleyMap && (
        <div className="pointer-events-none fixed top-20 left-1/2 z-20 -translate-x-1/2 text-center">
          <p className="font-mono-telemetry text-[10.5px] tracking-[0.18em] text-white/75 uppercase">
            Drag to orbit · Select a tool beacon
          </p>
        </div>
      )}

      {progress >= 0.04 && !focusMode && (
        <div className="pointer-events-none fixed right-0 bottom-0 left-0 z-20 h-[1px] bg-white/10">
          <div
            className="h-full transition-[width] duration-100"
            style={{
              width: `${Math.round(progress * 1000) / 10}%`,
              backgroundColor: activeRealm.accent,
            }}
          />
        </div>
      )}
    </>
  );
};
