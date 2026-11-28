import React, { useMemo, useState } from 'react';
import { Activity, Calendar, MapPin, Radio, Trophy, Users } from 'lucide-react';
import {
  CAMPUS_VENUES,
  KNOCKOUT_BRACKETS,
  STREAM_CAMERAS,
  TRANSFORMATION_TIMELINE,
} from '../../data/urjaData';
import { useUrja } from '../../context/UrjaStore';

export const UdaanDrawer: React.FC = () => {
  const { matches } = useUrja();
  const [subTab, setSubTab] = useState<'live' | 'schedule' | 'venues'>('live');
  const [activeCamId, setActiveCamId] = useState(STREAM_CAMERAS[0].id);
  const [dayFilter, setDayFilter] = useState<string>('ALL');
  const [sportFilter, setSportFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const activeCam = STREAM_CAMERAS.find((c) => c.id === activeCamId) ?? STREAM_CAMERAS[0];
  const camMatch = matches.find((m) => m.id === activeCam.matchId) ?? matches[1];
  const liveMatches = useMemo(() => matches.filter((m) => m.status === 'LIVE'), [matches]);

  const sportsList = useMemo(
    () => ['ALL', ...Array.from(new Set(matches.map((m) => m.sport)))],
    [matches]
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
    <div className="space-y-4">
      {/* Transformation Timeline Strip */}
      <div className="border border-white/10 bg-black/30 p-3">
        <div className="font-mono-tabular mb-2 text-[9px] tracking-[0.2em] text-[#FF5E3A]">
          THE MODERN AWAKENING · UDAAN TIMELINE
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {TRANSFORMATION_TIMELINE.map((item) => (
            <div key={item.title} className="border border-white/10 bg-white/[0.03] p-2">
              <div className="font-mono-tabular text-[10px] font-bold text-[#FF5E3A]">{item.year}</div>
              <div className="mt-0.5 text-[11px] font-semibold text-white">{item.title}</div>
              <div className="mt-0.5 text-[10px] leading-snug text-slate-400">{item.impact}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="grid grid-cols-3 gap-1.5 border-b border-white/10 pb-3">
        {[
          { id: 'live', label: 'LIVE STREAMS', icon: Radio },
          { id: 'schedule', label: 'SCHEDULE', icon: Calendar },
          { id: 'venues', label: 'VENUES & BRACKETS', icon: MapPin },
        ].map(({ id, label, icon: Icon }) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id as typeof subTab)}
              className={`font-mono-tabular flex items-center justify-center gap-1.5 border px-2 py-2 text-[10px] font-semibold tracking-[0.12em] transition ${
                active
                  ? 'border-[#FF5E3A] bg-[#FF5E3A]/20 text-orange-200'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {subTab === 'live' && (
        <div className="space-y-4">
          {/* Camera Switcher */}
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {STREAM_CAMERAS.map((cam) => (
              <button
                key={cam.id}
                type="button"
                onClick={() => setActiveCamId(cam.id)}
                className={`font-mono-tabular border px-2 py-1.5 text-[9px] font-semibold tracking-[0.12em] transition ${
                  cam.id === activeCam.id
                    ? 'border-[#FF5E3A] bg-[#FF5E3A] text-[#090C14]'
                    : 'border-white/15 bg-white/5 text-slate-300 hover:border-white/35'
                }`}
              >
                {cam.shortLabel}
              </button>
            ))}
          </div>

          {/* Live Tactical Broadcast Frame */}
          <div className="relative overflow-hidden border border-white/20 bg-[#050B16]">
            {/* Animated Tactical Broadcast Pitch Visualization */}
            <div className="relative h-44 w-full bg-[radial-gradient(ellipse_at_center,_rgba(24,91,51,0.45)_0%,_rgba(8,14,26,0.98)_75%)] p-3">
              {/* Top Broadcast Scorebug */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 border border-white/15 bg-black/75 px-2.5 py-1 backdrop-blur-md">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#FF5E3A]" />
                  <span className="font-mono-tabular text-[10px] font-bold text-white">
                    {activeCam.label}
                  </span>
                </div>
                <div className="font-mono-tabular flex items-center gap-1.5 border border-white/15 bg-black/75 px-2.5 py-1 text-[10px] text-slate-200">
                  <Users className="h-3 w-3 text-[#38BDF8]" />
                  <span>{activeCam.viewers.toLocaleString()} LIVE</span>
                </div>
              </div>

              {/* Minimal SVG Tactical Field Overlay */}
              <svg viewBox="0 0 320 110" className="mt-1 h-24 w-full opacity-75">
                <rect x="20" y="10" width="280" height="90" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" />
                <line x1="160" y1="10" x2="160" y2="100" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
                <circle cx="160" cy="55" r="22" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
                <rect x="20" y="30" width="32" height="50" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
                <rect x="268" y="30" width="32" height="50" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
                {/* Live ball telemetry pulse */}
                <circle cx="204" cy="48" r="5" fill="#FF5E3A" />
                <circle cx="204" cy="48" r="11" fill="none" stroke="#FF5E3A" strokeOpacity="0.45" />
                <circle cx="188" cy="36" r="3" fill="#E8B954" />
                <circle cx="218" cy="63" r="3" fill="#38BDF8" />
              </svg>

              {/* Broadcast Scorebug Footer */}
              <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between border border-white/20 bg-black/85 px-3 py-1.5 backdrop-blur-md">
                <div className="font-syne flex items-center gap-2 text-xs font-bold text-white">
                  <span>{camMatch.shortA}</span>
                  <span className="font-mono-tabular bg-[#FF5E3A] px-2 py-0.5 text-xs text-white">
                    {camMatch.scoreA} – {camMatch.scoreB}
                  </span>
                  <span>{camMatch.shortB}</span>
                </div>
                <span className="font-mono-tabular text-[10px] font-semibold text-amber-300">
                  {camMatch.clockText}
                </span>
              </div>
            </div>

            {/* Live Commentary Feed */}
            <div className="space-y-1.5 border-t border-white/10 bg-black/40 p-3">
              <div className="font-mono-tabular text-[9px] tracking-[0.18em] text-slate-400">
                PLAY-BY-PLAY · {activeCam.venue.toUpperCase()}
              </div>
              {activeCam.commentary.map((line, i) => (
                <div
                  key={i}
                  className={`text-xs ${i === 0 ? 'font-medium text-white' : 'text-slate-400'}`}
                >
                  {line}
                </div>
              ))}
            </div>
          </div>

          {/* Live Arena Scorecards */}
          <div className="space-y-2">
            <div className="font-mono-tabular flex items-center gap-1.5 text-[10px] tracking-[0.18em] text-slate-300">
              <Activity className="h-3.5 w-3.5 text-[#FF5E3A]" />
              <span>ALL LIVE ARENA FEEDS (SYNCED TO STADIUM LED)</span>
            </div>
            <div className="space-y-2">
              {liveMatches.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between border border-white/12 bg-white/[0.03] px-3 py-2.5"
                >
                  <div>
                    <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#FF5E3A]">
                      {m.sport.toUpperCase()} · {m.venue}
                    </div>
                    <div className="mt-0.5 text-xs font-semibold text-white">
                      {m.teamA} vs {m.teamB}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono-tabular text-sm font-bold text-white">
                      {m.scoreA} – {m.scoreB}
                    </div>
                    <div className="font-mono-tabular text-[10px] text-emerald-300">{m.clockText}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'schedule' && (
        <div className="space-y-3">
          {/* Filters */}
          <div className="grid grid-cols-3 gap-2">
            <select
              value={dayFilter}
              onChange={(e) => setDayFilter(e.target.value)}
              className="font-mono-tabular border border-white/15 bg-[#0A1120] px-2 py-1.5 text-[10px] text-white"
            >
              <option value="ALL">ALL DAYS</option>
              <option value="Day 1">DAY 1</option>
              <option value="Day 2">DAY 2</option>
              <option value="Day 3">DAY 3</option>
            </select>

            <select
              value={sportFilter}
              onChange={(e) => setSportFilter(e.target.value)}
              className="font-mono-tabular border border-white/15 bg-[#0A1120] px-2 py-1.5 text-[10px] text-white"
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
              className="font-mono-tabular border border-white/15 bg-[#0A1120] px-2 py-1.5 text-[10px] text-white"
            >
              <option value="ALL">ALL STATUS</option>
              <option value="LIVE">LIVE</option>
              <option value="OPEN">UPCOMING</option>
              <option value="COMPLETED">COMPLETED</option>
            </select>
          </div>

          <div className="space-y-2">
            {filteredSchedule.map((m) => (
              <div key={m.id} className="border border-white/12 bg-black/30 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tabular text-[9px] tracking-[0.16em] text-slate-400">
                    {m.day.toUpperCase()} · {m.sport.toUpperCase()} · {m.round}
                  </span>
                  <span
                    className={`font-mono-tabular px-1.5 py-0.5 text-[9px] font-bold ${
                      m.status === 'LIVE'
                        ? 'bg-[#FF5E3A]/20 text-[#FF8C73]'
                        : m.status === 'OPEN'
                        ? 'bg-sky-500/20 text-sky-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {m.status === 'OPEN' ? 'UPCOMING' : m.status}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">
                    {m.teamA} vs {m.teamB}
                  </span>
                  <span className="font-mono-tabular text-xs font-bold text-[#E8B954]">
                    {m.status === 'OPEN' ? 'PRE-MATCH' : `${m.scoreA} – ${m.scoreB}`}
                  </span>
                </div>
                <div className="font-mono-tabular mt-1 text-[10px] text-slate-400">{m.venue}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'venues' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="font-mono-tabular text-[10px] tracking-[0.18em] text-slate-300">
              TIET PATIALA CAMPUS ARENAS
            </div>
            {CAMPUS_VENUES.map((v) => (
              <div key={v.id} className="border border-white/12 bg-black/35 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">{v.name}</span>
                  <span
                    className={`font-mono-tabular px-1.5 py-0.5 text-[9px] font-semibold ${
                      v.status === 'LIVE NOW'
                        ? 'bg-[#FF5E3A]/20 text-[#FF8C73]'
                        : v.status === 'NEXT UP'
                        ? 'bg-sky-500/20 text-sky-300'
                        : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {v.status}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-slate-300">{v.currentEvent}</div>
                <div className="font-mono-tabular mt-1 text-[10px] text-slate-400">
                  {v.zone} · {v.surface} · {v.capacity}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t border-white/10 pt-3">
            <div className="font-mono-tabular flex items-center gap-1.5 text-[10px] tracking-[0.18em] text-[#E8B954]">
              <Trophy className="h-3.5 w-3.5" />
              <span>KNOCKOUT BRACKET HIGHLIGHTS</span>
            </div>
            {KNOCKOUT_BRACKETS.map((k, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between border border-white/10 bg-white/[0.02] px-3 py-2"
              >
                <div>
                  <div className="font-mono-tabular text-[9px] text-slate-400">
                    {k.sport.toUpperCase()} · {k.round}
                  </div>
                  <div className="text-xs text-white">{k.fixture}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono-tabular text-xs font-bold text-[#E8B954]">{k.score}</div>
                  <div className="font-mono-tabular text-[9px] text-emerald-300">W: {k.winner}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
