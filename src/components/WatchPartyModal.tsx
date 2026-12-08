import React, { useEffect, useState } from 'react';
import { useMeridian } from '../context/ArenaStore';

export const WatchPartyModal: React.FC = () => {
  const {
    watchPartyOpen,
    setWatchPartyOpen,
    selectedMatch,
    setSelectedMatchId,
    feeds,
    feedSource,
    isRefreshing,
    refreshFeeds,
  } = useMeridian();

  const [clockNow, setClockNow] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );

  useEffect(() => {
    if (!watchPartyOpen) return;
    const id = window.setInterval(() => {
      setClockNow(
        new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    }, 1000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWatchPartyOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [watchPartyOpen, setWatchPartyOpen]);

  if (!watchPartyOpen || !selectedMatch) return null;

  const liveMatches = [...feeds.football, ...feeds.cricket, ...feeds.basketball]
    .filter((m) => m.phase === 'live' || m.id === selectedMatch.id)
    .slice(0, 6);

  const sourceTag =
    feedSource[selectedMatch.sport] === 'live'
      ? 'Live telemetry · 60s refresh'
      : 'Cached snapshot · Refresh to retry';

  return (
    <div
      role="dialog"
      aria-label="Watch-Party Broadcast Scoreboard"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#060910]/96 px-6 py-8 text-[#FAF8F4] backdrop-blur-xl sm:px-14 sm:py-12"
    >
      {/* Top Broadcast Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-4">
        <div className="flex items-center gap-3">
          <span className="relative flex h-2.5 w-2.5 items-center justify-center">
            <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#38BDF8]" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#38BDF8]" />
          </span>
          <span className="font-mono-telemetry text-[11px] tracking-[0.18em] text-[#38BDF8] uppercase">
            {selectedMatch.league} · Watch-Party Display
          </span>
          <span className="hidden text-white/25 sm:inline" aria-hidden="true">·</span>
          <span className="font-mono-telemetry hidden text-[11px] text-white/50 sm:inline">
            {sourceTag}
          </span>
        </div>

        <div className="flex items-center gap-5 text-[12px]">
          <span className="font-mono-telemetry text-white/55">{clockNow}</span>
          <button
            type="button"
            onClick={() => void refreshFeeds()}
            className="font-ui border-b border-white/35 pb-0.5 text-white/80 hover:border-[#38BDF8] hover:text-[#38BDF8]"
          >
            {isRefreshing ? 'Syncing...' : 'Refresh'}
          </button>
          <button
            type="button"
            onClick={() => setWatchPartyOpen(false)}
            className="font-ui border-b border-[#F59E0B]/60 pb-0.5 text-[#F59E0B] hover:text-white"
          >
            Exit TV Mode (Esc)
          </button>
        </div>
      </div>

      {/* Main Monumental Broadcast Scoreboard */}
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center text-center">
        <p className="font-mono-telemetry text-[12px] tracking-[0.22em] text-[#F59E0B] uppercase">
          {selectedMatch.clockOrStatus} · {selectedMatch.venue}
        </p>

        {selectedMatch.homeScore.length > 7 || selectedMatch.awayScore.length > 7 ? (
          <div className="mt-8 w-full max-w-2xl divide-y divide-white/12 border-y border-white/12 text-left">
            <div className="flex flex-wrap items-baseline justify-between gap-4 py-5">
              <div>
                <div className="font-editorial text-3xl text-white sm:text-4xl">
                  {selectedMatch.homeTeam}
                </div>
                <div className="font-mono-telemetry text-[11px] tracking-[0.18em] text-white/45 uppercase">
                  {selectedMatch.homeShort} · Home
                </div>
              </div>
              <div className="font-editorial text-3xl text-[#FAF8F4] sm:text-4xl">
                {selectedMatch.homeScore}
              </div>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-4 py-5">
              <div>
                <div className="font-editorial text-3xl text-white sm:text-4xl">
                  {selectedMatch.awayTeam}
                </div>
                <div className="font-mono-telemetry text-[11px] tracking-[0.18em] text-white/45 uppercase">
                  {selectedMatch.awayShort} · Away
                </div>
              </div>
              <div className="font-editorial text-3xl text-[#FAF8F4] sm:text-4xl">
                {selectedMatch.awayScore}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid w-full grid-cols-1 items-center gap-6 sm:grid-cols-[1fr_auto_1fr] sm:gap-10">
            <div className="sm:text-right">
              <div className="font-editorial text-[clamp(2rem,4.5vw,3.8rem)] leading-tight text-white">
                {selectedMatch.homeTeam}
              </div>
              <div className="font-mono-telemetry mt-1 text-[11px] tracking-[0.2em] text-white/45 uppercase">
                {selectedMatch.homeShort} · Home
              </div>
            </div>

            <div className="font-editorial flex items-baseline justify-center gap-5 text-[clamp(3.2rem,7vw,5.8rem)] leading-none text-[#FAF8F4]">
              <span>{selectedMatch.homeScore}</span>
              <span className="text-white/30">—</span>
              <span>{selectedMatch.awayScore}</span>
            </div>

            <div className="sm:text-left">
              <div className="font-editorial text-[clamp(2rem,4.5vw,3.8rem)] leading-tight text-white">
                {selectedMatch.awayTeam}
              </div>
              <div className="font-mono-telemetry mt-1 text-[11px] tracking-[0.2em] text-white/45 uppercase">
                {selectedMatch.awayShort} · Away
              </div>
            </div>
          </div>
        )}

        {selectedMatch.note && (
          <p className="font-ui mt-6 max-w-xl text-sm text-[#CBD5E1]">{selectedMatch.note}</p>
        )}
      </div>

      {/* Quick Live Switcher Strip at Bottom */}
      <div className="border-t border-white/12 pt-4">
        <div className="editorial-scroll flex items-center gap-6 overflow-x-auto pb-1">
          {liveMatches.map((m) => {
            const active = m.id === selectedMatch.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMatchId(m.id)}
                className={`shrink-0 text-left transition-opacity ${
                  active ? 'opacity-100' : 'opacity-45 hover:opacity-85'
                }`}
              >
                <div className="font-mono-telemetry text-[10px] text-[#38BDF8]">
                  {m.league} · {m.clockOrStatus}
                </div>
                <div className="font-ui text-[13px] font-medium text-white">
                  {m.homeShort} {m.homeScore} — {m.awayScore} {m.awayShort}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
