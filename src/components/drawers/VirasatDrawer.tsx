import React, { useState } from 'react';
import { History, Medal, Shield } from 'lucide-react';
import { LEGENDS, PAST_URJA_EDITIONS, TRADITIONAL_SPORTS } from '../../data/urjaData';

export const VirasatDrawer: React.FC = () => {
  const [subTab, setSubTab] = useState<'sports' | 'legends' | 'editions'>('sports');
  const [selectedSport, setSelectedSport] = useState(TRADITIONAL_SPORTS[0].id);
  const [selectedLegend, setSelectedLegend] = useState(LEGENDS[0].id);
  const [selectedYear, setSelectedYear] = useState(PAST_URJA_EDITIONS[PAST_URJA_EDITIONS.length - 1].year);

  const sportItem = TRADITIONAL_SPORTS.find((s) => s.id === selectedSport) ?? TRADITIONAL_SPORTS[0];
  const legendItem = LEGENDS.find((l) => l.id === selectedLegend) ?? LEGENDS[0];
  const editionItem = PAST_URJA_EDITIONS.find((e) => e.year === selectedYear) ?? PAST_URJA_EDITIONS[0];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-1.5 border-b border-white/10 pb-3">
        {[
          { id: 'sports', label: 'TRADITIONAL', icon: Shield },
          { id: 'legends', label: 'LEGENDS WALL', icon: Medal },
          { id: 'editions', label: 'PAST URJA', icon: History },
        ].map(({ id, label, icon: Icon }) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id as typeof subTab)}
              className={`font-mono-tabular flex items-center justify-center gap-1.5 border px-2 py-2 text-[10px] font-semibold tracking-[0.12em] transition ${
                active
                  ? 'border-[#D97736] bg-[#D97736]/20 text-amber-200'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {subTab === 'sports' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {TRADITIONAL_SPORTS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedSport(s.id)}
                className={`font-mono-tabular border px-2.5 py-1.5 text-[10px] tracking-[0.12em] transition ${
                  s.id === sportItem.id
                    ? 'border-[#D97736] bg-[#D97736] font-semibold text-[#0B0D14]'
                    : 'border-white/15 bg-white/5 text-slate-300 hover:border-white/35'
                }`}
              >
                {s.name.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="border border-white/15 bg-black/35 p-4">
            <div className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#D97736]">
              VIRASAT DOSSIER · {sportItem.tagline.toUpperCase()}
            </div>
            <h3 className="font-cinzel mt-1.5 text-xl font-semibold text-white">{sportItem.name}</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">{sportItem.heritageNote}</p>

            <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
              <div>
                <div className="font-mono-tabular text-[9px] tracking-[0.18em] text-slate-400">
                  TECHNICAL CODE
                </div>
                <div className="mt-0.5 text-xs text-amber-100">{sportItem.rulesSnapshot}</div>
              </div>
              <div>
                <div className="font-mono-tabular text-[9px] tracking-[0.18em] text-slate-400">
                  AT URJA 2027
                </div>
                <div className="mt-0.5 text-xs font-medium text-emerald-300">{sportItem.urjaStatus}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'legends' && (
        <div className="space-y-4">
          <p className="text-xs text-slate-300">
            Six carved limestone-and-brass monoliths line the VIRASAT river walk. Select any legend plaque to inspect their career milestone.
          </p>

          <div className="grid grid-cols-2 gap-2">
            {LEGENDS.map((leg) => {
              const active = leg.id === legendItem.id;
              return (
                <button
                  key={leg.id}
                  type="button"
                  onClick={() => setSelectedLegend(leg.id)}
                  className={`border p-3 text-left transition ${
                    active
                      ? 'border-[#E8B954] bg-[#E8B954]/12'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                  }`}
                >
                  <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#D97736]">
                    {leg.discipline.toUpperCase()}
                  </div>
                  <div className="font-cinzel mt-1 text-sm font-semibold text-white">{leg.name}</div>
                  <div className="font-mono-tabular mt-0.5 text-[10px] text-slate-400">{leg.years}</div>
                </button>
              );
            })}
          </div>

          <div className="border border-[#E8B954]/40 bg-gradient-to-b from-[#1A140C]/80 to-black/50 p-4">
            <div className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#E8B954]">
              MONUMENT PLAQUE · {legendItem.title.toUpperCase()}
            </div>
            <h3 className="font-cinzel mt-1 text-lg font-semibold text-white">{legendItem.name}</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-200">{legendItem.achievement}</p>
            <blockquote className="mt-3 border-l-2 border-[#E8B954] pl-3 text-xs italic text-amber-100/85">
              &ldquo;{legendItem.quote}&rdquo;
            </blockquote>
          </div>
        </div>
      )}

      {subTab === 'editions' && (
        <div className="space-y-4">
          <div className="grid grid-cols-5 gap-1.5">
            {PAST_URJA_EDITIONS.map((ed) => {
              const active = ed.year === editionItem.year;
              return (
                <button
                  key={ed.year}
                  type="button"
                  onClick={() => setSelectedYear(ed.year)}
                  className={`font-mono-tabular border py-2 text-xs font-bold transition ${
                    active
                      ? 'border-[#E8B954] bg-[#E8B954] text-[#090C14]'
                      : 'border-white/15 bg-white/5 text-slate-300 hover:border-white/35'
                  }`}
                >
                  {ed.year}
                </button>
              );
            })}
          </div>

          <div className="border border-white/15 bg-black/35 p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#D97736]">
                URJA {editionItem.year} ARCHIVE
              </span>
              <span className="font-mono-tabular border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 text-[10px] text-amber-200">
                CHAMPION: {editionItem.overallChampion.toUpperCase()}
              </span>
            </div>
            <h3 className="font-cinzel mt-1.5 text-lg font-semibold text-white">
              &ldquo;{editionItem.theme}&rdquo;
            </h3>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="border border-white/10 bg-white/[0.03] p-2.5 text-center">
                <div className="font-mono-tabular text-lg font-bold text-[#E8B954]">
                  {editionItem.colleges}
                </div>
                <div className="font-mono-tabular text-[9px] tracking-widest text-slate-400">
                  COLLEGES
                </div>
              </div>
              <div className="border border-white/10 bg-white/[0.03] p-2.5 text-center">
                <div className="font-mono-tabular text-lg font-bold text-white">
                  {editionItem.athletes.toLocaleString()}
                </div>
                <div className="font-mono-tabular text-[9px] tracking-widest text-slate-400">
                  ATHLETES
                </div>
              </div>
              <div className="border border-white/10 bg-white/[0.03] p-2.5 text-center">
                <div className="font-mono-tabular text-lg font-bold text-emerald-300">
                  {editionItem.events}
                </div>
                <div className="font-mono-tabular text-[9px] tracking-widest text-slate-400">
                  SPORTS
                </div>
              </div>
            </div>

            <div className="mt-3 border-t border-white/10 pt-3">
              <div className="font-mono-tabular text-[9px] tracking-[0.18em] text-slate-400">
                ICONIC MOMENT
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                {editionItem.signatureMoment}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
