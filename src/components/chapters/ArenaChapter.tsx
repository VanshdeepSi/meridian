import React, { useMemo, useState } from 'react';
import type { MatchPhase, SportKey } from '../../../worker/sportsApi';
import { useMeridian } from '../../context/ArenaStore';

interface ArenaChapterProps {
  focusMode: boolean;
  onToggleFocusMode: () => void;
}

const SPORTS: Array<{ id: SportKey; label: string }> = [
  { id: 'football', label: 'Football' },
  { id: 'cricket', label: 'Cricket' },
  { id: 'basketball', label: 'Basketball' },
];

const PHASES: Array<{ id: 'all' | MatchPhase; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'live', label: 'Live' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'finished', label: 'Finished' },
];

export const ArenaChapter: React.FC<ArenaChapterProps> = ({
  focusMode,
  onToggleFocusMode,
}) => {
  const {
    feeds,
    feedSource,
    feedUpdatedAt,
    isRefreshing,
    refreshFeeds,
    activeSport,
    setActiveSport,
    selectedMatch,
    setSelectedMatchId,
    setWatchPartyOpen,
  } = useMeridian();

  const [phaseFilter, setPhaseFilter] = useState<'all' | MatchPhase>('all');

  const sportMatches = feeds[activeSport] ?? [];

  const filteredMatches = useMemo(() => {
    if (phaseFilter === 'all') return sportMatches;
    return sportMatches.filter((m) => m.phase === phaseFilter);
  }, [sportMatches, phaseFilter]);

  const spotlight = useMemo(() => {
    if (selectedMatch && selectedMatch.sport === activeSport) return selectedMatch;
    return filteredMatches[0] ?? sportMatches[0] ?? selectedMatch;
  }, [selectedMatch, activeSport, filteredMatches, sportMatches]);

  const updatedLabel = useMemo(() => {
    if (!feedUpdatedAt) return 'Connecting...';
    const d = new Date(feedUpdatedAt);
    const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const src = feedSource[activeSport] === 'live' ? 'Live Feed' : 'Cached Snapshot';
    return `${src} · ${time}`;
  }, [feedUpdatedAt, feedSource, activeSport]);

  return (
    <article id="chapter-arena" className="text-[#F5F3EE]">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-mono-telemetry text-[10.5px] tracking-[0.18em] text-[#38BDF8]/90 uppercase">
          03 · Live Arena
        </p>
        <div className="flex items-center gap-3 text-[11px]">
          <span className="font-mono-telemetry text-white/50">{updatedLabel}</span>
          <button
            type="button"
            onClick={() => void refreshFeeds()}
            className="font-ui text-white/70 hover:text-[#38BDF8]"
          >
            {isRefreshing ? '...' : 'Refresh'}
          </button>
          <span className="text-white/25" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onToggleFocusMode}
            className="font-ui whitespace-nowrap border-b border-white/35 pb-0.5 text-white/80 hover:border-[#38BDF8] hover:text-[#38BDF8]"
          >
            {focusMode ? '3D View' : 'Focus Mode ↗'}
          </button>
        </div>
      </div>

      <h2 className="font-editorial mt-2 text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.06] font-normal text-[#FAF8F4]">
        Real scores, <em className="italic">on the bowl</em>.
      </h2>

      {/* Sport Tabs */}
      <div className="mt-4 flex items-center justify-between gap-4 border-b border-white/12 pb-2.5">
        <div className="flex items-center gap-5">
          {SPORTS.map((s) => {
            const active = activeSport === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setActiveSport(s.id);
                  const first = feeds[s.id]?.[0];
                  if (first) setSelectedMatchId(first.id);
                }}
                className={`font-ui relative text-[13px] transition-opacity ${
                  active ? 'font-medium text-white opacity-100' : 'text-white opacity-45 hover:opacity-85'
                }`}
              >
                {s.label}
                {active && (
                  <span className="absolute right-0 -bottom-[11px] left-0 h-[1.5px] bg-[#38BDF8]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Phase Filter */}
        <div className="flex items-center gap-3">
          {PHASES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPhaseFilter(p.id)}
              className={`font-mono-telemetry text-[10.5px] transition-opacity ${
                phaseFilter === p.id
                  ? 'text-[#F59E0B] underline underline-offset-4 opacity-100'
                  : 'text-white opacity-45 hover:opacity-85'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Match Spotlight Scoreboard + Launch Watch-Party TV */}
      {spotlight && (
        <div className="mt-4 border-b border-white/12 pb-4">
          <div className="flex items-center justify-between gap-2">
            <div className="font-mono-telemetry flex items-center gap-2 text-[10.5px] text-white/60">
              {spotlight.phase === 'live' && (
                <span className="relative flex h-2 w-2 items-center justify-center">
                  <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#38BDF8]" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                </span>
              )}
              <span className={spotlight.phase === 'live' ? 'text-[#38BDF8]' : 'text-[#F59E0B]'}>
                {spotlight.clockOrStatus}
              </span>
              <span aria-hidden="true">·</span>
              <span>{spotlight.league}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedMatchId(spotlight.id);
                setWatchPartyOpen(true);
              }}
              className="font-ui border-b border-[#F59E0B]/65 pb-0.5 text-[11.5px] font-medium text-[#F59E0B] hover:text-white"
            >
              Launch Scoreboard ↗
            </button>
          </div>

          {spotlight.homeScore.length > 7 || spotlight.awayScore.length > 7 ? (
            <div className="mt-2.5 space-y-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-ui text-[14px] font-medium text-white">
                  {spotlight.homeTeam}
                </span>
                <span className="font-mono-telemetry text-[13px] text-[#FAF8F4]">
                  {spotlight.homeScore}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-ui text-[14px] font-medium text-white/80">
                  {spotlight.awayTeam}
                </span>
                <span className="font-mono-telemetry text-[13px] text-[#38BDF8]">
                  {spotlight.awayScore}
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-2.5 flex items-baseline justify-between gap-3">
              <span className="font-ui text-[15px] font-medium text-white">
                {spotlight.homeTeam}
              </span>
              <span className="font-editorial shrink-0 text-[2.1rem] leading-none text-[#FAF8F4]">
                {spotlight.homeScore} — {spotlight.awayScore}
              </span>
              <span className="font-ui text-right text-[15px] font-medium text-white">
                {spotlight.awayTeam}
              </span>
            </div>
          )}

          {(spotlight.note || spotlight.venue) && (
            <p className="font-mono-telemetry mt-1.5 text-[10px] text-white/45">
              {spotlight.note ? `${spotlight.note} · ` : ''}
              {spotlight.venue}
            </p>
          )}
        </div>
      )}

      {/* Real Fixtures Feed List — Clicking Syncs to 3D Stadium LED Ribbons */}
      <div className="mt-2">
        <p className="font-mono-telemetry mb-1 text-[10px] tracking-[0.12em] text-white/45 uppercase">
          Select fixture to project on 3D stadium LEDs
        </p>
        <div
          className={`editorial-scroll divide-y divide-white/10 overflow-y-auto pr-1 ${
            focusMode ? 'max-h-[340px]' : 'max-h-[245px]'
          }`}
        >
          {filteredMatches.length === 0 ? (
            <p className="font-ui py-5 text-[13px] text-white/55">
              No {phaseFilter === 'all' ? '' : phaseFilter} {activeSport} fixtures right now.
            </p>
          ) : (
            filteredMatches.map((m) => {
              const active = m.id === spotlight?.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMatchId(m.id)}
                  className={`flex w-full items-center justify-between gap-3 py-2.5 text-left transition-opacity ${
                    active ? 'opacity-100' : 'opacity-60 hover:opacity-95'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-ui flex items-center gap-2 truncate text-[13px] font-medium text-white">
                      {active && (
                        <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]" />
                      )}
                      <span className="truncate">
                        {m.homeTeam} vs {m.awayTeam}
                      </span>
                    </div>
                    <div className="font-mono-telemetry truncate text-[10px] text-white/45">
                      {m.league} · {m.clockOrStatus}
                    </div>
                  </div>
                  <span className="font-mono-telemetry shrink-0 text-[12px] text-[#F59E0B]">
                    {m.homeScore}–{m.awayScore}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </article>
  );
};
