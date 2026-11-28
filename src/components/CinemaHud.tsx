import React from 'react';
import { Compass, Map, Pause, Play, Ticket, Volume2, VolumeX } from 'lucide-react';
import { REALMS, RealmId, RealmMeta } from '../data/urjaData';
import { useUrja } from '../context/UrjaStore';

interface CinemaHudProps {
  activeRealm: RealmMeta;
  progress: number;
  isValleyMap: boolean;
  isAutoFlight: boolean;
  isAudioOn: boolean;
  drawerOpen: boolean;
  showIntroMark: boolean;
  onToggleValleyMap: () => void;
  onToggleAutoFlight: () => void;
  onToggleAudio: () => void;
  onJumpToRealm: (realm: RealmId) => void;
  onOpenDrawer: (realm: RealmId, tab?: string) => void;
}

export const CinemaHud: React.FC<CinemaHudProps> = ({
  activeRealm,
  progress,
  isValleyMap,
  isAutoFlight,
  isAudioOn,
  drawerOpen,
  showIntroMark,
  onToggleValleyMap,
  onToggleAutoFlight,
  onToggleAudio,
  onJumpToRealm,
  onOpenDrawer,
}) => {
  const { points, pass } = useUrja();

  const isHeritageSerif = activeRealm.id === 'aadi' || activeRealm.id === 'virasat';
  const showChapterTitle = !isValleyMap && !drawerOpen;

  return (
    <>
      {/* Zero-lag opening mark that dissolves cleanly over the golden dawn vista */}
      <div
        className={`pointer-events-none fixed inset-0 z-40 flex items-center justify-center transition-opacity duration-500 ${
          showIntroMark ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="px-6 py-4 text-center drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
          <div className="font-mono-tabular text-[11px] tracking-[0.35em] text-[#FFE299]">
            THAPAR INSTITUTE · PATIALA
          </div>
          <div className="font-cinzel mt-2 text-3xl font-semibold tracking-[0.26em] text-[#FFFDF7] sm:text-5xl">
            ऊर्जा · URJA 2027
          </div>
          <div className="font-mono-tabular mt-3 text-[11px] tracking-[0.28em] text-amber-100/90">
            THE LIVING VALLEY
          </div>
        </div>
      </div>

      {/* Top Hairline Cinema Bar */}
      <header className="pointer-events-none fixed top-0 right-0 left-0 z-30 border-b border-white/15 bg-gradient-to-b from-black/80 via-black/45 to-transparent backdrop-blur-[4px]">
        <div className="mx-auto flex h-14 max-w-[1800px] items-center justify-between gap-1.5 px-2.5 sm:gap-2 sm:px-7">
          {/* Left: Geometric Crest + Live Coordinates */}
          <div className="pointer-events-auto flex shrink-0 items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => onJumpToRealm('aadi')}
              className="flex items-center gap-1.5 text-left whitespace-nowrap focus:outline-none sm:gap-2"
            >
              <svg width="20" height="20" viewBox="0 0 32 32" fill="none" className="shrink-0 sm:h-[22px] sm:w-[22px]">
                <path d="M16 3L28 26H4L16 3Z" stroke="#E8B954" strokeWidth="1.8" />
                <circle cx="16" cy="18" r="3" fill={activeRealm.accent} />
              </svg>
              <span className="font-syne text-[11px] font-extrabold tracking-[0.08em] text-white whitespace-nowrap sm:text-base sm:tracking-[0.16em]">
                URJA &apos;27
              </span>
            </button>
            <div className="hidden h-4 w-px bg-white/25 md:block" />
            <div className="hidden flex-col md:flex">
              <span className="font-mono-tabular text-[10px] font-medium tracking-[0.18em] text-white/95">
                TIET PATIALA · {activeRealm.coords}
              </span>
              <span className="font-mono-tabular text-[9px] tracking-[0.16em] text-amber-100/80">
                {isValleyMap ? 'ATLAS ORBIT · DRAG TO INSPECT VALLEY' : activeRealm.eraLabel}
              </span>
            </div>
          </div>

          {/* Right: World Mode Controls + Points Pill + Get Pass */}
          <div className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={onToggleValleyMap}
              className={`font-mono-tabular flex items-center gap-1.5 border px-1.5 py-1.5 text-[10px] font-medium tracking-[0.14em] whitespace-nowrap transition sm:px-3 sm:text-[11px] ${
                isValleyMap
                  ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-white'
                  : 'border-white/20 bg-black/50 text-white/90 hover:border-white/50 hover:text-white'
              }`}
            >
              <Map className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">VALLEY MAP</span>
            </button>

            <button
              type="button"
              onClick={onToggleAutoFlight}
              className={`font-mono-tabular flex items-center gap-1.5 border px-1.5 py-1.5 text-[10px] font-medium tracking-[0.14em] whitespace-nowrap transition sm:px-3 sm:text-[11px] ${
                isAutoFlight
                  ? 'border-[#E8B954] bg-[#E8B954]/20 text-[#FFE5A3]'
                  : 'border-white/20 bg-black/50 text-white/90 hover:border-white/50 hover:text-white'
              }`}
            >
              {isAutoFlight ? <Pause className="h-3.5 w-3.5 shrink-0" /> : <Play className="h-3.5 w-3.5 shrink-0" />}
              <span className="hidden lg:inline">{isAutoFlight ? 'FLYING' : 'AUTO-FLIGHT'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleAudio}
              aria-label="Toggle ambient audio"
              className={`font-mono-tabular flex items-center gap-1.5 border px-1.5 py-1.5 text-[10px] whitespace-nowrap transition sm:px-2.5 ${
                isAudioOn
                  ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
                  : 'border-white/20 bg-black/50 text-white/80 hover:border-white/45 hover:text-white'
              }`}
            >
              {isAudioOn ? <Volume2 className="h-3.5 w-3.5 shrink-0" /> : <VolumeX className="h-3.5 w-3.5 shrink-0" />}
              <span className="hidden xl:inline">{isAudioOn ? 'SOUND ON' : 'SOUND'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenDrawer('vijay', 'points')}
              className="font-mono-tabular flex items-center gap-1 border border-[#E8B954]/55 bg-[#090F1C]/90 px-1.5 py-1.5 text-[10px] font-semibold tracking-wider whitespace-nowrap text-[#F4D078] transition hover:border-[#E8B954] hover:bg-[#E8B954]/15 sm:px-2.5 sm:text-[11px]"
              title="Open Points Table & Goodies Vault"
            >
              <span>{points}</span>
              <span className="text-[9px] text-white/75">PTS</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenDrawer('aadi', 'pass')}
              className="font-mono-tabular flex items-center gap-1 border border-white/30 bg-white/95 px-1.5 py-1.5 text-[10px] font-semibold tracking-[0.08em] whitespace-nowrap text-[#080C14] transition hover:bg-[#E8B954] sm:gap-1.5 sm:px-3.5 sm:text-[11px]"
            >
              <Ticket className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">{pass ? pass.id.replace('URJA27-', '#') : 'PASS'}</span>
              <span className="hidden sm:inline">{pass ? pass.id : 'GET PASS'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Valley Map Legend Hint */}
      {isValleyMap && !drawerOpen && (
        <div className="pointer-events-none fixed top-20 left-1/2 z-20 -translate-x-1/2 border border-white/15 bg-[#070D19]/80 px-4 py-1.5 backdrop-blur-md">
          <div className="font-mono-tabular flex items-center gap-2 text-[11px] tracking-[0.18em] text-sky-200">
            <Compass className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>DRAG TO ORBIT VALLEY · CLICK ANY 3D BEACON TO SWOOP IN</span>
          </div>
        </div>
      )}

      {/* Floating Open-Sky Era Title (Bottom-Left Negative Space) */}
      <div
        className={`pointer-events-none fixed bottom-20 left-4 z-20 max-w-lg transition-all duration-500 sm:bottom-24 sm:left-8 ${
          showChapterTitle ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div
            className="font-mono-tabular text-[10px] font-semibold tracking-[0.26em] sm:text-[11px]"
            style={{ color: activeRealm.accent }}
          >
            {activeRealm.chapter} · {activeRealm.sanskrit}
          </div>
        </div>

        <div className="mt-1.5 overflow-hidden">
          <h1
            className={`text-2xl leading-tight font-semibold tracking-[0.06em] text-[#FFFDF9] drop-shadow-[0_2px_18px_rgba(0,0,0,0.75)] sm:text-4xl ${
              isHeritageSerif ? 'font-cinzel' : 'font-syne font-extrabold tracking-[0.03em]'
            }`}
          >
            {activeRealm.subtitle}
          </h1>
        </div>

        <div className="pointer-events-auto mt-4 flex items-center gap-4">
          <button
            type="button"
            onClick={() => onOpenDrawer(activeRealm.id)}
            className="font-mono-tabular border border-white/35 bg-[#080E1A]/75 px-4 py-2 text-[11px] font-semibold tracking-[0.18em] text-white backdrop-blur-md transition hover:border-white hover:bg-white hover:text-[#080C14]"
          >
            {activeRealm.ctaLabel}
          </button>
        </div>
      </div>

      {/* Bottom Minimal Flight Timeline Rail */}
      <footer className="pointer-events-none fixed right-0 bottom-0 left-0 z-30 border-t border-white/10 bg-gradient-to-t from-black/75 via-black/40 to-transparent px-4 pt-3 pb-3.5 sm:px-7">
        <div className="mx-auto max-w-[1800px]">
          {/* Razor-thin progress track */}
          <div className="relative h-[2px] w-full bg-white/15">
            <div
              className="absolute top-0 left-0 h-full transition-[width] duration-75"
              style={{
                width: `${Math.round(progress * 1000) / 10}%`,
                backgroundColor: activeRealm.accent,
              }}
            />
          </div>

          <div className="pointer-events-auto mt-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 sm:gap-6">
              {REALMS.map((r, i) => {
                const isActive = r.id === activeRealm.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onJumpToRealm(r.id)}
                    className={`font-mono-tabular flex items-center gap-1.5 text-[10px] tracking-[0.16em] transition sm:text-[11px] ${
                      isActive ? 'font-semibold text-white' : 'text-white/45 hover:text-white/85'
                    }`}
                  >
                    <span
                      className="inline-block h-1.5 w-1.5 rounded-full transition"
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
            </div>

            <div className="font-mono-tabular hidden items-center gap-3 text-[10px] tracking-[0.2em] text-white/60 sm:flex">
              {progress < 0.04 && !isAutoFlight && !isValleyMap ? (
                <span className="animate-pulse text-[#E8B954]">SCROLL TO FLY ↓</span>
              ) : (
                <span>FLIGHT {Math.round(progress * 100)}%</span>
              )}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
