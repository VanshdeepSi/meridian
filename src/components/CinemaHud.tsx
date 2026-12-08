import React from 'react';
import { Compass, Eye, EyeOff, Map, Pause, Play, Ticket, Volume2, VolumeX } from 'lucide-react';
import { REALMS, RealmId, RealmMeta } from '../data/meridianData';
import { useMeridian } from '../context/ArenaStore';
import { MeridianLogo } from './MeridianLogo';

interface CinemaHudProps {
  activeRealm: RealmMeta;
  progress: number;
  isValleyMap: boolean;
  isAutoFlight: boolean;
  isAudioOn: boolean;
  hideText: boolean;
  onToggleHideText: () => void;
  onToggleValleyMap: () => void;
  onToggleAutoFlight: () => void;
  onToggleAudio: () => void;
  onJumpToRealm: (realm: RealmId, subTarget?: string) => void;
}

export const CinemaHud: React.FC<CinemaHudProps> = ({
  activeRealm,
  progress,
  isValleyMap,
  isAutoFlight,
  isAudioOn,
  hideText,
  onToggleHideText,
  onToggleValleyMap,
  onToggleAutoFlight,
  onToggleAudio,
  onJumpToRealm,
}) => {
  const { points, pass } = useMeridian();
  const handoffReady = progress >= 0.04 || isValleyMap || hideText;

  return (
    <>
      <header className="pointer-events-none fixed top-0 right-0 left-0 z-30 border-b border-white/15 bg-gradient-to-b from-[#070B14]/95 via-[#070B14]/82 to-[#070B14]/35 backdrop-blur-[8px]">
        <div className="mx-auto flex h-14 max-w-[1800px] items-center justify-between gap-1.5 px-2.5 sm:gap-3 sm:px-7">
          {/* Left: Compact MeridianLogo + Alpine Coordinates HUD */}
          <div className="pointer-events-auto flex shrink-0 items-center gap-2 sm:gap-3.5">
            <button
              type="button"
              onClick={() => onJumpToRealm('origins')}
              className="flex items-center gap-2 text-left whitespace-nowrap focus:outline-none"
              style={{
                opacity: handoffReady ? 1 : 0.9,
                transition: 'opacity 250ms ease',
              }}
            >
              <MeridianLogo variant="compact" />
            </button>
            <div className="hidden h-4 w-px bg-white/20 xl:block" />
            <div className="hidden flex-col xl:flex">
              <span className="font-mono-tabular text-[10px] font-medium tracking-[0.14em] text-white/95">
                {activeRealm.coords}
              </span>
              <span className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#F59E0B]/90">
                {isValleyMap ? 'ATLAS ORBIT · DRAG TO EXPLORE' : activeRealm.eraLabel}
              </span>
            </div>
          </div>

          {/* Center: Clickable 4-Era Navigation Chapters */}
          <nav
            aria-label="Valley Navigation Chapters"
            className="pointer-events-auto hidden items-center gap-1 border border-white/15 bg-[#070B14]/65 px-2 py-1 backdrop-blur-md lg:flex"
          >
            {REALMS.map((r, i) => {
              const isActive = r.id === activeRealm.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onJumpToRealm(r.id)}
                  className={`font-mono-tabular flex items-center gap-1.5 rounded-[2px] px-2.5 py-1 text-[10px] tracking-[0.15em] transition ${
                    isActive
                      ? 'bg-white/15 font-semibold text-white'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <span
                    className="inline-block h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: isActive ? r.accent : 'rgba(255,255,255,0.28)',
                    }}
                  />
                  <span>
                    0{i + 1} {r.name}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right: Mode Controls + XP + Explorer Pass */}
          <div className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={onToggleHideText}
              className={`arch-btn font-mono-tabular flex items-center gap-1 border px-1.5 py-1.5 text-[10px] font-medium tracking-[0.12em] whitespace-nowrap sm:px-2.5 ${
                hideText
                  ? 'border-[#F59E0B] bg-[#F59E0B]/20 text-[#F59E0B]'
                  : 'border-white/20 bg-black/45 text-white/90 hover:border-white/50 hover:text-white'
              }`}
              title={hideText ? 'Show Editorial Column' : 'Hide Editorial Column for Full 3D'}
            >
              {hideText ? <Eye className="h-3.5 w-3.5 shrink-0" /> : <EyeOff className="h-3.5 w-3.5 shrink-0" />}
              <span className="hidden md:inline">{hideText ? 'SHOW TEXT' : 'HIDE TEXT'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleValleyMap}
              className={`arch-btn font-mono-tabular flex items-center gap-1 border px-1.5 py-1.5 text-[10px] font-medium tracking-[0.12em] whitespace-nowrap sm:px-2.5 ${
                isValleyMap
                  ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-white'
                  : 'border-white/20 bg-black/45 text-white/90 hover:border-white/50 hover:text-white'
              }`}
            >
              <Map className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">VALLEY MAP</span>
            </button>

            <button
              type="button"
              onClick={onToggleAutoFlight}
              className={`arch-btn font-mono-tabular flex items-center gap-1 border px-1.5 py-1.5 text-[10px] font-medium tracking-[0.12em] whitespace-nowrap sm:px-2.5 ${
                isAutoFlight
                  ? 'border-[#F59E0B] bg-[#F59E0B]/20 text-[#F59E0B]'
                  : 'border-white/20 bg-black/45 text-white/90 hover:border-white/50 hover:text-white'
              }`}
            >
              {isAutoFlight ? <Pause className="h-3.5 w-3.5 shrink-0" /> : <Play className="h-3.5 w-3.5 shrink-0" />}
              <span className="hidden xl:inline">{isAutoFlight ? 'FLYING' : 'AUTO-FLIGHT'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleAudio}
              aria-label="Toggle ambient audio"
              className={`arch-btn font-mono-tabular flex items-center gap-1 border px-1.5 py-1.5 text-[10px] whitespace-nowrap sm:px-2 ${
                isAudioOn
                  ? 'border-[#38BDF8]/60 bg-[#38BDF8]/15 text-[#38BDF8]'
                  : 'border-white/20 bg-black/45 text-white/80 hover:border-white/45 hover:text-white'
              }`}
            >
              {isAudioOn ? <Volume2 className="h-3.5 w-3.5 shrink-0" /> : <VolumeX className="h-3.5 w-3.5 shrink-0" />}
            </button>

            <button
              type="button"
              onClick={() => onJumpToRealm('horizon', 'points')}
              className="arch-btn font-mono-tabular flex items-center gap-1 border border-[#F59E0B]/55 bg-[#090D16]/85 px-1.5 py-1.5 text-[10px] font-semibold tracking-wider whitespace-nowrap text-[#F59E0B] hover:border-[#F59E0B] hover:bg-[#F59E0B]/15 sm:px-2.5"
              title="Jump to Horizon Leaderboard & Crest Vault"
            >
              <span>{points}</span>
              <span className="text-[9px] text-white/75">XP</span>
            </button>

            <button
              type="button"
              onClick={() => onJumpToRealm('origins', 'pass')}
              className="arch-btn font-mono-tabular flex items-center gap-1 border border-white/30 bg-white/95 px-1.5 py-1.5 text-[10px] font-semibold tracking-[0.08em] whitespace-nowrap text-[#080C14] hover:bg-[#F59E0B] sm:px-3"
            >
              <Ticket className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">{pass ? pass.id : 'PASS'}</span>
              <span className="hidden sm:inline">{pass ? pass.id : 'EXPLORER PASS'}</span>
            </button>
          </div>
        </div>
      </header>

      {isValleyMap && (
        <div className="pointer-events-none fixed top-20 left-1/2 z-20 -translate-x-1/2 rounded-[2px] border border-white/15 bg-[#070D19]/85 px-4 py-1.5 backdrop-blur-md">
          <div className="font-mono-tabular flex items-center gap-2 text-[10px] tracking-[0.18em] text-sky-200 sm:text-[11px]">
            <Compass className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>DRAG TO ORBIT VALLEY · CLICK ANY 3D BEACON TO FLY IN</span>
          </div>
        </div>
      )}

      {progress >= 0.04 && (
        <div className="pointer-events-none fixed right-0 bottom-0 left-0 z-20 h-[2px] bg-white/10">
          <div
            className="h-full transition-[width] duration-75"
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
