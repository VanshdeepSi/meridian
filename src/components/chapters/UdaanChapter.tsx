import React, { useMemo, useState } from 'react';
import {
  CAMPUS_VENUES,
  KNOCKOUT_BRACKETS,
  STREAM_CAMERAS,
  TRANSFORMATION_TIMELINE,
} from '../../data/urjaData';
import { useUrja } from '../../context/UrjaStore';

export const UdaanChapter: React.FC = () => {
  const { matches } = useUrja();
  const [subTab, setSubTab] = useState<'live' | 'schedule' | 'venues' | 'results'>('live');
  const [activeCamId, setActiveCamId] = useState(STREAM_CAMERAS[0].id);
  const [dayFilter, setDayFilter] = useState<string>('ALL');
  const [sportFilter, setSportFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const activeCam = STREAM_CAMERAS.find((c) => c.id === activeCamId) ?? STREAM_CAMERAS[0];
  const camMatch = matches.find((m) => m.id === activeCam.matchId) ?? matches[1];
  const liveMatches = useMemo(() => matches.filter((m) => m.status === 'LIVE'), [matches]);

  const sportsList = useMemo(
    () => [
      'ALL',
      'Cricket',
      'Football',
      'Basketball',
      'Volleyball',
      'Field Hockey',
      'Kabaddi',
      'Badminton',
      'Chess',
    ],
    []
  );

  const filteredSchedule = useMemo(() => {
    return matches.filter((m) => {
      if (dayFilter !== 'ALL' && m.day !== dayFilter) return false;
      if (sportFilter !== 'ALL' && m.sport !== sportFilter) return false;
      if (statusFilter !== 'ALL' && m.status !== statusFilter) return false;
      return true;
    });
  }, [matches, dayFilter, sportFilter, statusFilter]);

  return (
    <article
      id="chapter-udaan"
      className="rounded-[2px] border border-white/15 bg-[#0A111E]/90 text-[#F8FAFC] shadow-[0_18px_50px_rgba(0,0,0,0.45)] backdrop-blur-[22px]"
    >
      {/* Sticky Architectural Chapter Header */}
      <div className="sticky top-14 z-20 flex items-center justify-between border-b border-white/12 bg-[#0A111E]/95 px-6 py-3 backdrop-blur-md">
        <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.2em] text-[#38BDF8]">
          03 · UDAAN — THE TRANSFORMATION
        </span>
        <span className="font-mono-tabular flex items-center gap-1.5 text-[10px] tracking-[0.14em] text-[#EF4444]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#EF4444]" />
          LIVE HUB
        </span>
      </div>

      <div className="space-y-7 p-6 sm:p-7">
        {/* Editorial Intro */}
        <header className="space-y-2.5 border-b border-white/12 pb-5">
          <p className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#38BDF8]">
            CHAPTER III · FLOODLIT MULTI-SPORT COMPLEX
          </p>
          <h2 className="font-clash text-2xl font-bold leading-tight tracking-wide text-[#F8FAFC] sm:text-[28px]">
            Four Arenas Under Twilight Floodlights.
          </h2>
          <p className="font-satoshi text-[13px] leading-relaxed text-[#F8FAFC]/75">
            Emerging from the stadium tunnel into the Cricket Oval centerpiece, flanked by the Floodlit Football Turf, Olympic Cobalt Basketball Plaza, and Championship Volleyball Court.
          </p>
        </header>

        {/* Transformation Strip */}
        <section className="space-y-2.5">
          <div className="font-mono-tabular text-[9px] tracking-[0.2em] text-[#38BDF8]">
            MILESTONES · 1983 — 2014
          </div>
          <div className="grid grid-cols-2 gap-2">
            {TRANSFORMATION_TIMELINE.map((item) => (
              <div
                key={item.title}
                className="rounded-[2px] border border-white/12 bg-white/[0.03] p-2.5"
              >
                <div className="font-mono-tabular text-[10px] font-bold text-[#10B981]">
                  {item.year}
                </div>
                <div className="font-satoshi mt-0.5 text-xs font-semibold text-white">
                  {item.title}
                </div>
                <div className="font-satoshi mt-0.5 text-[11px] leading-snug text-slate-400">
                  {item.impact}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4-Tab Compact Broadcast Hub */}
        <section className="space-y-4 border-t border-white/12 pt-5">
          <div className="grid grid-cols-4 gap-1 border-b border-white/12 pb-3">
            {[
              { id: 'live', label: 'LIVE' },
              { id: 'schedule', label: 'SCHEDULE' },
              { id: 'venues', label: 'VENUES' },
              { id: 'results', label: 'RESULTS' },
            ].map((t) => {
              const active = subTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSubTab(t.id as typeof subTab)}
                  className={`font-mono-tabular rounded-[2px] border py-2 text-[10px] font-semibold tracking-[0.14em] transition ${
                    active
                      ? 'border-[#38BDF8] bg-[#38BDF8]/18 text-[#38BDF8]'
                      : 'border-white/12 bg-white/[0.03] text-slate-300 hover:border-white/30'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {subTab === 'live' && (
            <div className="space-y-4">
              {/* Camera Switcher */}
              <div className="flex flex-wrap gap-1.5">
                {STREAM_CAMERAS.map((cam) => (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => setActiveCamId(cam.id)}
                    className={`font-mono-tabular rounded-[2px] border px-2.5 py-1.5 text-[9px] font-semibold tracking-[0.12em] transition ${
                      cam.id === activeCam.id
                        ? 'border-[#38BDF8] bg-[#38BDF8] text-[#0A111E]'
                        : 'border-white/15 bg-white/[0.03] text-slate-300 hover:border-white/35'
                    }`}
                  >
                    {cam.shortLabel}
                  </button>
                ))}
              </div>

              {/* Live Broadcast Scorebug & Commentary */}
              <div className="rounded-[2px] border border-white/18 bg-[#050A14]">
                <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#EF4444]" />
                    <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.14em] text-white">
                      {activeCam.label}
                    </span>
                  </div>
                  <span className="font-mono-tabular text-[10px] text-[#38BDF8]">
                    {activeCam.viewers.toLocaleString()} VIEWERS
                  </span>
                </div>

                {/* Scorebug */}
                <div className="flex items-center justify-between bg-[#0C172B]/80 px-4 py-3">
                  <div className="font-clash flex items-center gap-3 text-base font-bold text-white">
                    <span>{camMatch.shortA}</span>
                    <span className="font-mono-tabular rounded-[2px] bg-[#1D63FF] px-2.5 py-0.5 text-sm text-white">
                      {camMatch.scoreA} – {camMatch.scoreB}
                    </span>
                    <span>{camMatch.shortB}</span>
                  </div>
                  <span className="font-mono-tabular text-[10px] font-semibold text-[#10B981]">
                    {camMatch.clockText}
                  </span>
                </div>

                <div className="space-y-1.5 border-t border-white/10 p-3.5">
                  <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-slate-400">
                    COMMENTARY · {activeCam.venue.toUpperCase()}
                  </div>
                  {activeCam.commentary.map((line, i) => (
                    <div
                      key={i}
                      className={`font-satoshi text-xs ${
                        i === 0 ? 'font-medium text-white' : 'text-slate-400'
                      }`}
                    >
                      {line}
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Arena Feeds synced to 3D LED */}
              <div className="space-y-2">
                <div className="font-mono-tabular text-[9px] tracking-[0.18em] text-[#10B981]">
                  ALL LIVE FEEDS · SYNCED TO 3D STADIUM LED
                </div>
                {liveMatches.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-[2px] border border-white/12 bg-white/[0.03] px-3 py-2.5"
                  >
                    <div>
                      <div className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#38BDF8]">
                        {m.sport.toUpperCase()} · {m.venue}
                      </div>
                      <div className="font-satoshi mt-0.5 text-xs font-semibold text-white">
                        {m.teamA} vs {m.teamB}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-clash text-sm font-bold text-white">
                        {m.scoreA} – {m.scoreB}
                      </div>
                      <div className="font-mono-tabular text-[9px] text-[#EF4444]">
                        {m.clockText}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {subTab === 'schedule' && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-1.5">
                <select
                  value={dayFilter}
                  onChange={(e) => setDayFilter(e.target.value)}
                  className="font-mono-tabular rounded-[2px] border border-white/15 bg-[#070E1B] px-2 py-1.5 text-[10px] text-white"
                >
                  <option value="ALL">ALL DAYS</option>
                  <option value="Day 1">DAY 1</option>
                  <option value="Day 2">DAY 2</option>
                  <option value="Day 3">DAY 3</option>
                </select>
                <select
                  value={sportFilter}
                  onChange={(e) => setSportFilter(e.target.value)}
                  className="font-mono-tabular rounded-[2px] border border-white/15 bg-[#070E1B] px-2 py-1.5 text-[10px] text-white"
                >
                  {sportsList.map((sp) => (
                    <option key={sp} value={sp}>
                      {sp === 'ALL' ? 'ALL SPORTS' : sp.toUpperCase()}
                    </option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="font-mono-tabular rounded-[2px] border border-white/15 bg-[#070E1B] px-2 py-1.5 text-[10px] text-white"
                >
                  <option value="ALL">ALL STATUS</option>
                  <option value="LIVE">LIVE</option>
                  <option value="OPEN">UPCOMING</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>

              <div className="space-y-2">
                {filteredSchedule.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-[2px] border border-white/12 bg-white/[0.03] px-3 py-2.5"
                  >
                    <div>
                      <div className="font-mono-tabular text-[9px] tracking-[0.14em] text-slate-400">
                        {m.day.toUpperCase()} · {m.sport.toUpperCase()} · {m.venue}
                      </div>
                      <div className="font-satoshi mt-0.5 text-xs font-semibold text-white">
                        {m.teamA} vs {m.teamB}
                      </div>
                    </div>
                    <span
                      className={`font-mono-tabular rounded-[2px] border px-2 py-0.5 text-[9px] font-semibold ${
                        m.status === 'LIVE'
                          ? 'border-[#EF4444]/50 bg-[#EF4444]/15 text-[#EF4444]'
                          : m.status === 'OPEN'
                          ? 'border-[#38BDF8]/40 bg-[#38BDF8]/15 text-[#38BDF8]'
                          : 'border-[#10B981]/40 bg-[#10B981]/15 text-[#10B981]'
                      }`}
                    >
                      {m.status === 'OPEN' ? 'UPCOMING' : m.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {subTab === 'venues' && (
            <div className="space-y-2.5">
              {CAMPUS_VENUES.map((v) => (
                <div
                  key={v.id}
                  className="rounded-[2px] border border-white/12 bg-white/[0.03] p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#38BDF8]">
                      {v.zone.toUpperCase()}
                    </span>
                    <span
                      className={`font-mono-tabular rounded-[2px] px-1.5 py-0.5 text-[9px] font-semibold ${
                        v.status === 'LIVE NOW'
                          ? 'bg-[#EF4444]/20 text-[#EF4444]'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {v.status}
                    </span>
                  </div>
                  <div className="font-clash mt-1 text-sm font-bold text-white">{v.name}</div>
                  <div className="font-satoshi mt-0.5 text-[11px] text-slate-400">
                    {v.surface} · {v.capacity}
                  </div>
                  <div className="font-mono-tabular mt-2 border-t border-white/10 pt-1.5 text-[10px] text-[#10B981]">
                    GPS CHECK-IN ACTIVE · {v.currentEvent}
                  </div>
                </div>
              ))}
            </div>
          )}

          {subTab === 'results' && (
            <div className="space-y-2.5">
              {KNOCKOUT_BRACKETS.map((kb) => (
                <div
                  key={kb.fixture}
                  className="flex items-center justify-between rounded-[2px] border border-white/12 bg-white/[0.03] px-3.5 py-3"
                >
                  <div>
                    <div className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#38BDF8]">
                      {kb.sport.toUpperCase()} · {kb.round}
                    </div>
                    <div className="font-satoshi mt-0.5 text-xs font-semibold text-white">
                      {kb.fixture}
                    </div>
                    <div className="font-mono-tabular mt-0.5 text-[10px] text-[#10B981]">
                      WINNER: {kb.winner}
                    </div>
                  </div>
                  <div className="font-clash text-base font-bold text-white">{kb.score}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </article>
  );
};
