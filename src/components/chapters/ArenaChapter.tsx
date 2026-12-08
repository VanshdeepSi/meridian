import React, { useMemo, useState } from 'react';
import {
  ARENA_VENUES,
  KNOCKOUT_BRACKETS,
  STREAM_CAMERAS,
} from '../../data/meridianData';
import { useMeridian } from '../../context/ArenaStore';

export const ArenaChapter: React.FC = () => {
  const { matches, activeFeedMatchId, setActiveFeedMatchId } = useMeridian();
  const [tab, setTab] = useState<'live' | 'schedule' | 'venues' | 'results'>('live');
  const [dayFilter, setDayFilter] = useState<'All' | 'Day 1' | 'Day 2' | 'Day 3'>('All');

  const activeMatch = useMemo(
    () =>
      matches.find((m) => m.id === activeFeedMatchId) ??
      matches.find((m) => m.status === 'LIVE') ??
      matches[1],
    [matches, activeFeedMatchId]
  );

  const activeCamera = useMemo(
    () =>
      STREAM_CAMERAS.find((c) => c.matchId === activeMatch?.id) ?? STREAM_CAMERAS[0],
    [activeMatch?.id]
  );

  const otherFeeds = useMemo(
    () =>
      matches.filter(
        (m) => m.status === 'LIVE' || m.id === 'match-open-cricket'
      ),
    [matches]
  );

  const filteredSchedule = useMemo(
    () =>
      matches.filter((m) => {
        if (dayFilter !== 'All' && m.day !== dayFilter) return false;
        return true;
      }),
    [matches, dayFilter]
  );

  return (
    <article id="chapter-arena" className="text-[#F5F3EE]">
      <p className="font-mono-telemetry text-[10.5px] tracking-[0.18em] text-[#38BDF8]/85 uppercase">
        03 · Arena
      </p>

      <h2 className="font-editorial mt-2 text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.06] font-normal text-[#FAF8F4]">
        Under floodlights, <em className="italic">live</em>.
      </h2>

      <p className="font-ui mt-3 text-[13.5px] leading-[1.6] text-[#E2E8F0]/72">
        Walk out of the tunnel into a full bowl. Live match feeds sync straight to the stadium perimeter ribbons as the clock runs.
      </p>

      {/* Hairline 4-Tab Broadcast Switcher */}
      <div className="mt-6 flex items-center gap-6 border-b border-white/12">
        {[
          { id: 'live', label: 'Live' },
          { id: 'schedule', label: 'Schedule' },
          { id: 'venues', label: 'Venues' },
          { id: 'results', label: 'Results' },
        ].map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as 'live' | 'schedule' | 'venues' | 'results')}
              className={`font-ui relative pb-2.5 text-[12.5px] transition-opacity duration-200 ${
                active
                  ? 'font-medium text-white opacity-100'
                  : 'text-white opacity-45 hover:opacity-80'
              }`}
            >
              {t.label}
              {active && (
                <span className="absolute right-0 -bottom-[1px] left-0 h-[1.5px] bg-[#38BDF8]" />
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: LIVE BROADCAST (FRAMELESS) */}
      {tab === 'live' && activeMatch && (
        <div className="mt-5 space-y-5">
          {/* Hero Live Scoreboard — zero outer card */}
          <div className="border-b border-white/12 pb-4">
            <div className="font-mono-telemetry flex items-center gap-2 text-[10.5px] text-white/60">
              <span className="relative flex h-2 w-2 items-center justify-center">
                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#38BDF8]" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
              </span>
              <span className="text-[#38BDF8]">{activeMatch.clockText}</span>
              <span aria-hidden="true">·</span>
              <span>{activeMatch.venue}</span>
            </div>

            <div className="mt-2.5 flex items-baseline justify-between gap-3">
              <span className="font-ui text-[15px] font-medium text-white">
                {activeMatch.teamA}
              </span>
              <span className="font-editorial text-[2.25rem] leading-none text-[#FAF8F4]">
                {activeMatch.scoreA} — {activeMatch.scoreB}
              </span>
              <span className="font-ui text-right text-[15px] font-medium text-white">
                {activeMatch.teamB}
              </span>
            </div>
          </div>

          {/* Key Moments — 3 quiet commentary lines with aligned left timestamps */}
          <div className="space-y-2">
            {activeCamera.commentary.slice(0, 3).map((line, i) => {
              const parts = line.split('—');
              const stamp = parts.length > 1 ? parts[0].trim() : `0${i + 1}`;
              const text = parts.length > 1 ? parts.slice(1).join('—').trim() : line;
              return (
                <p
                  key={line}
                  className="font-ui flex items-baseline gap-3 text-[12.5px] leading-[1.5] text-white/75"
                >
                  <span className="font-mono-telemetry w-14 shrink-0 text-[10.5px] text-white/45">
                    {stamp}
                  </span>
                  <span>{text}</span>
                </p>
              );
            })}
          </div>

          {/* Switch Active Pitch — borderless hairline-separated list */}
          <div className="pt-1">
            <p className="font-mono-telemetry mb-1.5 text-[10px] tracking-[0.14em] text-white/45 uppercase">
              Switch Pitch Feed
            </p>
            <div className="divide-y divide-white/10 border-t border-white/10">
              {otherFeeds.map((m) => {
                const isSelected = m.id === activeMatch.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveFeedMatchId(m.id)}
                    className={`flex w-full items-center justify-between py-2.5 text-left transition-opacity ${
                      isSelected ? 'opacity-100' : 'opacity-60 hover:opacity-95'
                    }`}
                  >
                    <span className="font-ui flex items-center gap-2 text-[13px] text-white">
                      {isSelected && (
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                      )}
                      <span>
                        {m.teamA} vs {m.teamB}
                      </span>
                    </span>
                    <span className="font-mono-telemetry text-[11px] text-[#F59E0B]">
                      {m.scoreA}–{m.scoreB}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SCHEDULE */}
      {tab === 'schedule' && (
        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-4 border-b border-white/10 pb-2.5">
            {(['All', 'Day 1', 'Day 2', 'Day 3'] as const).map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => setDayFilter(day)}
                className={`font-mono-telemetry text-[11px] transition-opacity ${
                  dayFilter === day
                    ? 'text-[#38BDF8] underline underline-offset-4 opacity-100'
                    : 'text-white opacity-45 hover:opacity-85'
                }`}
              >
                {day}
              </button>
            ))}
          </div>

          <div className="editorial-scroll max-h-[300px] divide-y divide-white/10 overflow-y-auto pr-1">
            {filteredSchedule.map((m) => (
              <div key={m.id} className="flex items-baseline justify-between gap-3 py-2.5">
                <div>
                  <div className="font-ui text-[13px] font-medium text-white">
                    {m.teamA} vs {m.teamB}
                  </div>
                  <div className="font-mono-telemetry text-[10px] text-white/50">
                    {m.day} · {m.sport} · {m.venue}
                  </div>
                </div>
                <span className="font-mono-telemetry shrink-0 text-[11px] text-[#F59E0B]">
                  {m.status === 'OPEN' ? m.clockText : `${m.scoreA}–${m.scoreB}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: VENUES */}
      {tab === 'venues' && (
        <div className="editorial-scroll mt-3 max-h-[330px] divide-y divide-white/10 overflow-y-auto pr-1">
          {ARENA_VENUES.map((v) => (
            <div key={v.id} className="py-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-ui text-[13.5px] font-medium text-white">{v.name}</h3>
                <span className="font-mono-telemetry text-[10px] text-[#38BDF8]">
                  {v.capacity}
                </span>
              </div>
              <p className="font-ui mt-0.5 text-[12px] text-white/68">{v.currentEvent}</p>
              <p className="font-mono-telemetry mt-0.5 text-[10px] text-white/45">
                {v.surface}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: RESULTS */}
      {tab === 'results' && (
        <div className="mt-3 divide-y divide-white/10">
          {KNOCKOUT_BRACKETS.map((r) => (
            <div
              key={`${r.sport}-${r.round}`}
              className="flex items-baseline justify-between gap-3 py-3"
            >
              <div>
                <div className="font-ui text-[13.5px] font-medium text-white">
                  {r.fixture}
                </div>
                <div className="font-mono-telemetry text-[10px] text-white/50">
                  {r.sport} · {r.round} · Winner: {r.winner}
                </div>
              </div>
              <span className="font-editorial text-xl text-[#FAF8F4]">{r.score}</span>
            </div>
          ))}
        </div>
      )}
    </article>
  );
};
