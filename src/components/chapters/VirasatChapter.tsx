import React, { useState } from 'react';
import { LEGENDS, PAST_URJA_EDITIONS, TRADITIONAL_SPORTS } from '../../data/urjaData';

export const VirasatChapter: React.FC = () => {
  const [tab, setTab] = useState<'sports' | 'legends' | 'editions'>('sports');
  const [selectedSport, setSelectedSport] = useState(TRADITIONAL_SPORTS[0].id);
  const [selectedLegend, setSelectedLegend] = useState(LEGENDS[0].id);
  const [selectedYear, setSelectedYear] = useState(
    PAST_URJA_EDITIONS[PAST_URJA_EDITIONS.length - 1].year
  );

  const sportItem = TRADITIONAL_SPORTS.find((s) => s.id === selectedSport) ?? TRADITIONAL_SPORTS[0];
  const legendItem = LEGENDS.find((l) => l.id === selectedLegend) ?? LEGENDS[0];
  const editionItem =
    PAST_URJA_EDITIONS.find((e) => e.year === selectedYear) ?? PAST_URJA_EDITIONS[0];

  return (
    <article
      id="chapter-virasat"
      className="rounded-[2px] border border-[#13223A]/16 bg-[#F3EEE4]/92 text-[#13223A] shadow-[0_18px_50px_rgba(0,0,0,0.2)] backdrop-blur-[20px]"
    >
      {/* Sticky Chapter Header */}
      <div className="sticky top-14 z-20 flex items-center justify-between border-b border-[#13223A]/15 bg-[#F3EEE4]/95 px-5 py-3 backdrop-blur-md">
        <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.2em] text-[#1E3A6D]">
          02 · VIRASAT — THE LEGACY
        </span>
        <span className="font-mono-tabular text-[10px] tracking-[0.14em] text-[#13223A]/60">
          16:15 IST · HERITAGE
        </span>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <header className="space-y-1.5">
          <h2 className="font-zodiak text-2xl font-bold leading-snug text-[#13223A]">
            From Village Akharas to Olympic Grass.
          </h2>
          <p className="font-satoshi text-[13px] leading-relaxed text-[#13223A]/75">
            Kabaddi clay, Mallakhamb teak, sand Volleyball, and the Hockey lawn.
          </p>
        </header>

        {/* Clean 3-Tab Switcher */}
        <div className="grid grid-cols-3 gap-1.5 border-b border-[#13223A]/12 pb-3">
          {[
            { id: 'sports', label: 'SPORTS' },
            { id: 'legends', label: 'LEGENDS' },
            { id: 'editions', label: 'PAST URJA' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as 'sports' | 'legends' | 'editions')}
              className={`font-mono-tabular rounded-[2px] border py-2 text-[10px] font-semibold tracking-[0.14em] transition ${
                tab === t.id
                  ? 'border-[#1E3A6D] bg-[#1E3A6D] text-[#F3EEE4]'
                  : 'border-[#13223A]/18 bg-white/50 text-[#13223A]/75 hover:border-[#13223A]/45'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'sports' && (
          <div className="space-y-3.5">
            <div className="flex flex-wrap gap-1.5">
              {TRADITIONAL_SPORTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSport(s.id)}
                  className={`font-mono-tabular rounded-[2px] border px-2.5 py-1.5 text-[10px] tracking-[0.1em] transition ${
                    s.id === sportItem.id
                      ? 'border-[#16A36B] bg-[#16A36B] font-semibold text-white'
                      : 'border-[#13223A]/18 bg-white/50 text-[#13223A]/80'
                  }`}
                >
                  {s.name.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="rounded-[2px] border border-[#13223A]/14 bg-white/60 p-4">
              <div className="font-mono-tabular text-[10px] font-semibold tracking-[0.16em] text-[#B38228]">
                {sportItem.tagline.toUpperCase()}
              </div>
              <h3 className="font-zodiak mt-1 text-lg font-bold text-[#13223A]">{sportItem.name}</h3>
              <p className="font-satoshi mt-1.5 text-xs leading-relaxed text-[#13223A]/80">
                {sportItem.heritageNote}
              </p>
              <div className="mt-3 border-t border-[#13223A]/10 pt-2.5 text-xs text-[#16A36B] font-semibold">
                {sportItem.urjaStatus}
              </div>
            </div>
          </div>
        )}

        {tab === 'legends' && (
          <div className="space-y-3.5">
            <div className="editorial-scroll flex gap-2 overflow-x-auto pb-1.5">
              {LEGENDS.map((leg, i) => (
                <button
                  key={leg.id}
                  type="button"
                  onClick={() => setSelectedLegend(leg.id)}
                  className={`min-w-[160px] shrink-0 rounded-[2px] border p-2.5 text-left transition ${
                    leg.id === legendItem.id
                      ? 'border-[#B38228] bg-[#B38228]/14'
                      : 'border-[#13223A]/15 bg-white/50'
                  }`}
                >
                  <div className="font-mono-tabular text-[9px] text-[#B38228]">
                    0{i + 1}. {leg.discipline.toUpperCase()}
                  </div>
                  <div className="font-zodiak mt-0.5 text-sm font-bold text-[#13223A]">{leg.name}</div>
                </button>
              ))}
            </div>

            <div className="rounded-[2px] border border-[#B38228]/45 bg-white/70 p-4">
              <div className="font-mono-tabular text-[9px] font-semibold tracking-[0.16em] text-[#B38228]">
                {legendItem.title.toUpperCase()} · {legendItem.years}
              </div>
              <h3 className="font-zodiak mt-1 text-lg font-bold text-[#13223A]">{legendItem.name}</h3>
              <p className="font-satoshi mt-1.5 text-xs leading-relaxed text-[#13223A]/85">
                {legendItem.achievement}
              </p>
              <blockquote className="font-zodiak mt-2.5 border-l-2 border-[#B38228] pl-3 text-xs italic text-[#13223A]/80">
                &ldquo;{legendItem.quote}&rdquo;
              </blockquote>
            </div>
          </div>
        )}

        {tab === 'editions' && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-5 gap-1.5">
              {PAST_URJA_EDITIONS.map((ed) => (
                <button
                  key={ed.year}
                  type="button"
                  onClick={() => setSelectedYear(ed.year)}
                  className={`font-mono-tabular rounded-[2px] border py-1.5 text-xs font-semibold transition ${
                    ed.year === editionItem.year
                      ? 'border-[#1E3A6D] bg-[#1E3A6D] text-[#F3EEE4]'
                      : 'border-[#13223A]/18 bg-white/50 text-[#13223A]/80'
                  }`}
                >
                  {ed.year}
                </button>
              ))}
            </div>

            <div className="rounded-[2px] border border-[#13223A]/14 bg-white/60 p-4">
              <div className="flex items-center justify-between">
                <span className="font-zodiak text-base font-bold text-[#13223A]">
                  &ldquo;{editionItem.theme}&rdquo;
                </span>
                <span className="font-mono-tabular rounded-[2px] bg-[#16A36B]/15 px-2 py-0.5 text-[9px] font-semibold text-[#16A36B]">
                  {editionItem.overallChampion.toUpperCase()}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-[2px] border border-[#13223A]/12 bg-white/70 p-2">
                  <div className="font-clash text-base font-bold text-[#1E3A6D]">{editionItem.colleges}</div>
                  <div className="font-mono-tabular text-[8px] text-[#13223A]/60">COLLEGES</div>
                </div>
                <div className="rounded-[2px] border border-[#13223A]/12 bg-white/70 p-2">
                  <div className="font-clash text-base font-bold text-[#B38228]">
                    {editionItem.athletes.toLocaleString()}
                  </div>
                  <div className="font-mono-tabular text-[8px] text-[#13223A]/60">ATHLETES</div>
                </div>
                <div className="rounded-[2px] border border-[#13223A]/12 bg-white/70 p-2">
                  <div className="font-clash text-base font-bold text-[#16A36B]">{editionItem.events}</div>
                  <div className="font-mono-tabular text-[8px] text-[#13223A]/60">EVENTS</div>
                </div>
              </div>

              <p className="font-satoshi mt-3 text-xs leading-relaxed text-[#13223A]/80">
                {editionItem.signatureMoment}
              </p>
            </div>
          </div>
        )}
      </div>
    </article>
  );
};
