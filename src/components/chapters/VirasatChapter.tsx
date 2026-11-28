import React, { useState } from 'react';
import { LEGENDS, PAST_URJA_EDITIONS, TRADITIONAL_SPORTS } from '../../data/urjaData';

export const VirasatChapter: React.FC = () => {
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
      className="rounded-[2px] border border-[#13223A]/16 bg-[#F3EEE4]/92 text-[#13223A] shadow-[0_18px_50px_rgba(0,0,0,0.22)] backdrop-blur-[22px]"
    >
      {/* Sticky Architectural Chapter Header */}
      <div className="sticky top-14 z-20 flex items-center justify-between border-b border-[#13223A]/15 bg-[#F3EEE4]/95 px-6 py-3 backdrop-blur-md">
        <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.2em] text-[#B38228]">
          02 · VIRASAT — THE LEGACY
        </span>
        <span className="font-mono-tabular text-[10px] tracking-[0.14em] text-[#13223A]/65">
          16:15 IST · HERITAGE
        </span>
      </div>

      <div className="space-y-8 p-6 sm:p-7">
        {/* Editorial Intro */}
        <header className="space-y-2.5 border-b border-[#13223A]/14 pb-6">
          <p className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#1B5E42]">
            CHAPTER II · CLAY COURTS, TEAK PILLARS &amp; GOLDEN STICKS
          </p>
          <h2 className="font-zodiak text-2xl font-bold leading-tight tracking-tight text-[#13223A] sm:text-[28px]">
            From Village Akharas to Olympic Grass.
          </h2>
          <p className="font-satoshi text-[13px] leading-relaxed text-[#13223A]/80">
            Across the arched sandstone river bridge sit the heritage terraces—Kabaddi clay, Mallakhamb teak, sunlit sand Volleyball, and the Hockey lawn honoring eight Olympic golds.
          </p>
        </header>

        {/* 01. Traditional Sports Dossier */}
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.18em] text-[#13223A]/70">
              01. TRADITIONAL SPORTS DOSSIER
            </span>
            <span className="font-mono-tabular text-[9px] tracking-[0.15em] text-[#1B5E42]">
              5 CODES
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TRADITIONAL_SPORTS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedSport(s.id)}
                className={`font-mono-tabular rounded-[2px] border px-2.5 py-1.5 text-[10px] tracking-[0.12em] transition ${
                  s.id === sportItem.id
                    ? 'border-[#13223A] bg-[#13223A] font-semibold text-[#F3EEE4]'
                    : 'border-[#13223A]/20 bg-white/50 text-[#13223A]/80 hover:border-[#13223A]/45'
                }`}
              >
                {s.name.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="rounded-[2px] border border-[#13223A]/15 bg-white/60 p-4">
            <div className="font-mono-tabular text-[10px] font-semibold tracking-[0.18em] text-[#B38228]">
              {sportItem.tagline.toUpperCase()}
            </div>
            <h3 className="font-zodiak mt-1 text-lg font-bold text-[#13223A]">{sportItem.name}</h3>
            <p className="font-satoshi mt-1.5 text-xs leading-relaxed text-[#13223A]/80">
              {sportItem.heritageNote}
            </p>
            <div className="mt-3 space-y-2 border-t border-[#13223A]/10 pt-3">
              <div>
                <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#13223A]/55">
                  TECHNICAL CODE
                </div>
                <div className="font-satoshi mt-0.5 text-xs text-[#13223A]">
                  {sportItem.rulesSnapshot}
                </div>
              </div>
              <div>
                <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#13223A]/55">
                  AT URJA 2027
                </div>
                <div className="font-satoshi mt-0.5 text-xs font-semibold text-[#1B5E42]">
                  {sportItem.urjaStatus}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 02. Legends Wall (Horizontal Swipeable Archival Strip) */}
        <section className="space-y-3.5 border-t border-[#13223A]/14 pt-6">
          <div className="flex items-center justify-between">
            <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.18em] text-[#13223A]/70">
              02. LEGENDS BOULEVARD MONOLITHS
            </span>
            <span className="font-mono-tabular text-[9px] tracking-[0.15em] text-[#B38228]">
              SWIPE ARCHIVE
            </span>
          </div>

          <div className="editorial-scroll flex gap-2.5 overflow-x-auto pb-2">
            {LEGENDS.map((leg, i) => {
              const active = leg.id === legendItem.id;
              return (
                <button
                  key={leg.id}
                  type="button"
                  onClick={() => setSelectedLegend(leg.id)}
                  className={`min-w-[180px] shrink-0 rounded-[2px] border p-3 text-left transition ${
                    active
                      ? 'border-[#B38228] bg-[#B38228]/14'
                      : 'border-[#13223A]/15 bg-white/50 hover:border-[#13223A]/40'
                  }`}
                >
                  <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#B38228]">
                    0{i + 1}. {leg.discipline.toUpperCase()}
                  </div>
                  <div className="font-zodiak mt-1 text-sm font-bold text-[#13223A]">{leg.name}</div>
                  <div className="font-mono-tabular mt-0.5 text-[10px] text-[#13223A]/60">
                    {leg.years}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-[2px] border border-[#B38228]/45 bg-white/70 p-4">
            <div className="font-mono-tabular text-[10px] font-semibold tracking-[0.18em] text-[#B38228]">
              PLAQUE · {legendItem.title.toUpperCase()}
            </div>
            <h3 className="font-zodiak mt-1 text-lg font-bold text-[#13223A]">{legendItem.name}</h3>
            <p className="font-satoshi mt-1.5 text-xs leading-relaxed text-[#13223A]/85">
              {legendItem.achievement}
            </p>
            <blockquote className="font-zodiak mt-3 border-l-2 border-[#B38228] pl-3 text-xs italic text-[#13223A]/80">
              &ldquo;{legendItem.quote}&rdquo;
            </blockquote>
          </div>
        </section>

        {/* 03. URJA Past Editions (2019 · 2022 · 2024 · 2025 · 2026) */}
        <section className="space-y-3.5 border-t border-[#13223A]/14 pt-6">
          <div className="flex items-center justify-between">
            <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.18em] text-[#13223A]/70">
              03. URJA PAST EDITIONS
            </span>
            <span className="font-mono-tabular text-[9px] tracking-[0.15em] text-[#13223A]/60">
              2019 — 2026
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {PAST_URJA_EDITIONS.map((ed) => {
              const active = ed.year === editionItem.year;
              return (
                <button
                  key={ed.year}
                  type="button"
                  onClick={() => setSelectedYear(ed.year)}
                  className={`font-mono-tabular rounded-[2px] border py-2 text-xs font-semibold transition ${
                    active
                      ? 'border-[#13223A] bg-[#13223A] text-[#F3EEE4]'
                      : 'border-[#13223A]/20 bg-white/50 text-[#13223A]/80 hover:border-[#13223A]/45'
                  }`}
                >
                  {ed.year}
                </button>
              );
            })}
          </div>

          <div className="rounded-[2px] border border-[#13223A]/15 bg-white/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.16em] text-[#B38228]">
                URJA {editionItem.year}
              </span>
              <span className="font-mono-tabular rounded-[2px] border border-[#1B5E42]/35 bg-[#1B5E42]/10 px-2 py-0.5 text-[9px] font-semibold text-[#1B5E42]">
                CHAMPION: {editionItem.overallChampion.toUpperCase()}
              </span>
            </div>
            <h3 className="font-zodiak mt-1.5 text-lg font-bold text-[#13223A]">
              &ldquo;{editionItem.theme}&rdquo;
            </h3>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className="rounded-[2px] border border-[#13223A]/12 bg-white/65 p-2.5 text-center">
                <div className="font-clash text-lg font-bold text-[#13223A]">
                  {editionItem.colleges}
                </div>
                <div className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#13223A]/60">
                  COLLEGES
                </div>
              </div>
              <div className="rounded-[2px] border border-[#13223A]/12 bg-white/65 p-2.5 text-center">
                <div className="font-clash text-lg font-bold text-[#B38228]">
                  {editionItem.athletes.toLocaleString()}
                </div>
                <div className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#13223A]/60">
                  ATHLETES
                </div>
              </div>
              <div className="rounded-[2px] border border-[#13223A]/12 bg-white/65 p-2.5 text-center">
                <div className="font-clash text-lg font-bold text-[#1B5E42]">
                  {editionItem.events}
                </div>
                <div className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#13223A]/60">
                  EVENTS
                </div>
              </div>
            </div>

            <p className="font-satoshi mt-3 border-t border-[#13223A]/10 pt-2.5 text-xs leading-relaxed text-[#13223A]/80">
              {editionItem.signatureMoment}
            </p>
          </div>
        </section>
      </div>
    </article>
  );
};
