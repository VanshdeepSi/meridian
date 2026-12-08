import React, { useEffect, useMemo, useState } from 'react';
import { Radio, MapPin, Trophy, Calendar } from 'lucide-react';
import {
  ARENA_VENUES,
  KNOCKOUT_BRACKETS,
  STREAM_CAMERAS,
} from '../../data/meridianData';
import { useMeridian } from '../../context/ArenaStore';

export const ArenaChapter: React.FC = () => {
  const { matches } = useMeridian();
  const [tab, setTab] = useState<'live' | 'schedule' | 'venues' | 'results'>('live');
  const [selectedCam, setSelectedCam] = useState(STREAM_CAMERAS[0].id);
  const [dayFilter, setDayFilter] = useState<'All' | 'Day 1' | 'Day 2' | 'Day 3'>('All');
  const [sportFilter, setSportFilter] = useState<string>('All');
  const [tickerNow, setTickerNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setTickerNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const activeCamera = useMemo(
    () => STREAM_CAMERAS.find((c) => c.id === selectedCam) ?? STREAM_CAMERAS[0],
    [selectedCam]
  );

  const cameraMatch = useMemo(
    () => matches.find((m) => m.id === activeCamera.matchId) ?? matches[1],
    [matches, activeCamera]
  );

  const formatClock = (seconds: number) => {
    const s = Math.max(0, Math.floor(seconds));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const filteredSchedule = useMemo(
    () =>
      matches.filter((m) => {
        if (dayFilter !== 'All' && m.day !== dayFilter) return false;
        if (sportFilter !== 'All' && m.sport !== sportFilter) return false;
        return true;
      }),
    [matches, dayFilter, sportFilter]
  );

  const elapsedPulse = Math.floor((tickerNow / 1000) % 60);

  return (
    <article
      id="chapter-arena"
      className="rounded-[2px] border border-[#38BDF8]/25 bg-[#0B111E]/92 text-[#F8FAFC] shadow-[0_18px_50px_rgba(0,0,0,0.5)] backdrop-blur-[20px]"
    >
      {/* Sticky Chapter Header */}
      <div className="sticky top-14 z-20 flex items-center justify-between border-b border-white/12 bg-[#0B111E]/95 px-5 py-3 backdrop-blur-md">
        <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.2em] text-[#38BDF8]">
          03 · ARENA — BROADCAST BOWL
        </span>
        <span className="font-mono-tabular flex items-center gap-1.5 text-[10px] tracking-[0.14em] text-[#F59E0B]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#F59E0B]" />
          18:45 UTC · FLOODLIT
        </span>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <header className="space-y-1.5">
          <h2 className="font-zodiak text-2xl font-bold leading-snug text-white">
            Player Tunnel to Broadcast Bowl
          </h2>
          <p className="font-satoshi text-[13px] leading-relaxed text-[#CBD5E1]">
            Step out of the amber-cyan player tunnel into Meridian Bowl: 360° telemetry ribbons, multi-camera broadcast streams, and live fixture grids.
          </p>
        </header>

        {/* 4-Tab Broadcast Hub Navigation */}
        <div className="grid grid-cols-4 gap-1 border-b border-white/12 pb-3">
          {[
            { id: 'live', label: 'LIVE' },
            { id: 'schedule', label: 'SCHEDULE' },
            { id: 'venues', label: 'VENUES' },
            { id: 'results', label: 'RESULTS' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as 'live' | 'schedule' | 'venues' | 'results')}
              className={`font-mono-tabular rounded-[2px] px-2 py-2 text-[9px] font-semibold tracking-[0.14em] transition ${
                tab === t.id
                  ? 'border border-[#38BDF8]/60 bg-[#38BDF8] text-[#070B14]'
                  : 'border border-white/12 bg-white/5 text-[#CBD5E1] hover:border-[#38BDF8]/40'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: LIVE BROADCAST */}
        {tab === 'live' && (
          <div className="space-y-4">
            {/* Simulated Multi-Angle Broadcast Monitor */}
            <div className="rounded-[2px] border border-[#38BDF8]/30 bg-[#070B14] p-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div className="flex items-center gap-2">
                  <Radio className="h-3.5 w-3.5 text-[#38BDF8]" />
                  <span className="font-mono-tabular text-[10px] tracking-[0.16em] text-[#38BDF8]">
                    {activeCamera.label}
                  </span>
                </div>
                <span className="font-mono-tabular text-[9px] tracking-[0.12em] text-[#F59E0B]">
                  {activeCamera.viewers + (elapsedPulse % 17)} VIEWING
                </span>
              </div>

              {cameraMatch && (
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#94A3B8]">
                      {cameraMatch.sport} · {cameraMatch.round}
                    </div>
                    <div className="font-satoshi mt-1 text-base font-bold text-white">
                      {cameraMatch.teamA}{' '}
                      <span className="text-[#94A3B8]">vs</span>{' '}
                      {cameraMatch.teamB}
                    </div>
                  </div>
                  <div className="rounded-[2px] border border-[#F59E0B]/45 bg-[#F59E0B]/10 px-3 py-1.5 text-right">
                    <div className="font-mono-tabular text-lg font-bold tracking-wider text-white">
                      {cameraMatch.scoreA} – {cameraMatch.scoreB}
                    </div>
                    <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#F59E0B]">
                      {cameraMatch.status === 'OPEN'
                        ? formatClock(Math.max(60, cameraMatch.kickoffSeconds - elapsedPulse))
                        : cameraMatch.clockText}
                    </div>
                  </div>
                </div>
              )}

              {/* Play-by-play commentary log */}
              <div className="mt-3 space-y-1.5 border-t border-white/10 pt-2.5">
                {activeCamera.commentary.map((line, i) => (
                  <p
                    key={line}
                    className={`font-satoshi text-[11px] leading-relaxed ${
                      i === 0 ? 'font-medium text-white' : 'text-[#94A3B8]'
                    }`}
                  >
                    <span className="font-mono-tabular mr-1.5 text-[9px] text-[#38BDF8]">
                      0{i + 1}
                    </span>
                    {line}
                  </p>
                ))}
              </div>
            </div>

            {/* Camera Angle Selector */}
            <div className="grid grid-cols-2 gap-1.5">
              {STREAM_CAMERAS.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => setSelectedCam(cam.id)}
                  className={`rounded-[2px] border px-2.5 py-2 text-left transition ${
                    selectedCam === cam.id
                      ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-white'
                      : 'border-white/10 bg-white/[0.03] text-[#CBD5E1] hover:border-white/25'
                  }`}
                >
                  <div className="font-mono-tabular text-[9px] font-semibold tracking-[0.14em] text-[#38BDF8]">
                    {cam.shortLabel}
                  </div>
                  <div className="font-satoshi mt-0.5 truncate text-[11px] text-[#94A3B8]">
                    {cam.venue}
                  </div>
                </button>
              ))}
            </div>

            {/* Live Match Grid */}
            <div className="space-y-2">
              <div className="font-mono-tabular text-[9px] tracking-[0.18em] text-[#94A3B8]">
                ACTIVE BOWL & PLAZA SCOREBOARDS
              </div>
              {matches
                .filter((m) => m.status === 'LIVE')
                .map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-[2px] border border-white/12 bg-white/[0.04] px-3 py-2.5"
                  >
                    <div>
                      <div className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#38BDF8]">
                        {m.sport} · {m.venue}
                      </div>
                      <div className="font-satoshi text-xs font-semibold text-white">
                        {m.shortA} vs {m.shortB}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono-tabular text-sm font-bold text-white">
                        {m.scoreA} – {m.scoreB}
                      </div>
                      <div className="font-mono-tabular text-[9px] text-[#F59E0B]">
                        {m.clockText}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* TAB 2: SCHEDULE */}
        {tab === 'schedule' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Day 1', 'Day 2', 'Day 3'] as const).map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setDayFilter(day)}
                  className={`font-mono-tabular rounded-[2px] border px-2.5 py-1 text-[9px] tracking-[0.14em] ${
                    dayFilter === day
                      ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-white'
                      : 'border-white/12 bg-white/5 text-[#94A3B8]'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                'All',
                'Football',
                'Basketball',
                'Cricket',
                'Field Hockey',
                'Volleyball',
                'Badminton',
                'Contact Ring',
                'Tactical Chess',
              ].map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSportFilter(sp)}
                  className={`font-satoshi rounded-[2px] border px-2 py-0.5 text-[11px] ${
                    sportFilter === sp
                      ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                      : 'border-white/10 bg-white/[0.03] text-[#CBD5E1]'
                  }`}
                >
                  {sp}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {filteredSchedule.length === 0 ? (
                <div className="rounded-[2px] border border-white/10 bg-white/[0.03] p-4 text-center text-xs text-[#94A3B8]">
                  No fixtures match the active Day / Discipline filter.
                </div>
              ) : (
                filteredSchedule.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-[2px] border border-white/12 bg-white/[0.04] p-3"
                  >
                    <div className="flex items-center justify-between text-[9px]">
                      <span className="font-mono-tabular flex items-center gap-1 tracking-[0.14em] text-[#38BDF8]">
                        <Calendar className="h-3 w-3" />
                        {m.day} · {m.sport}
                      </span>
                      <span
                        className={`font-mono-tabular rounded-[2px] px-1.5 py-0.5 tracking-[0.12em] ${
                          m.status === 'LIVE'
                            ? 'bg-[#F59E0B]/20 text-[#F59E0B]'
                            : m.status === 'COMPLETED'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-white/10 text-[#CBD5E1]'
                        }`}
                      >
                        {m.status}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="font-satoshi text-sm font-semibold text-white">
                        {m.teamA} vs {m.teamB}
                      </span>
                      <span className="font-mono-tabular text-xs font-bold text-[#F59E0B]">
                        {m.status === 'OPEN'
                          ? m.clockText
                          : `${m.scoreA} – ${m.scoreB}`}
                      </span>
                    </div>
                    <div className="font-satoshi mt-1 text-[11px] text-[#94A3B8]">
                      {m.venue} · {m.round}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: VENUES */}
        {tab === 'venues' && (
          <div className="space-y-2.5">
            {ARENA_VENUES.map((v) => (
              <div
                key={v.id}
                className="rounded-[2px] border border-white/12 bg-white/[0.04] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono-tabular flex items-center gap-1.5 text-[9px] tracking-[0.14em] text-[#38BDF8]">
                      <MapPin className="h-3 w-3" />
                      {v.zone}
                    </div>
                    <h3 className="font-satoshi mt-1 text-sm font-bold text-white">
                      {v.name}
                    </h3>
                  </div>
                  <span className="font-mono-tabular rounded-[2px] border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-2 py-0.5 text-[9px] tracking-[0.12em] text-[#F59E0B]">
                    {v.status}
                  </span>
                </div>
                <p className="font-satoshi mt-1.5 text-xs text-[#CBD5E1]">
                  {v.currentEvent}
                </p>
                <div className="font-mono-tabular mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-[9px] text-[#94A3B8]">
                  <span>{v.surface}</span>
                  <span className="text-white">{v.capacity}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: RESULTS */}
        {tab === 'results' && (
          <div className="space-y-2.5">
            {KNOCKOUT_BRACKETS.map((r) => (
              <div
                key={`${r.sport}-${r.round}`}
                className="rounded-[2px] border border-white/12 bg-white/[0.04] p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#38BDF8]">
                    {r.sport} · {r.round}
                  </span>
                  <span className="font-mono-tabular flex items-center gap-1 text-[9px] tracking-[0.14em] text-[#F59E0B]">
                    <Trophy className="h-3 w-3" />
                    {r.winner}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="font-satoshi text-sm font-semibold text-white">
                    {r.fixture}
                  </span>
                  <span className="font-mono-tabular text-sm font-bold text-white">
                    {r.score}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
};
