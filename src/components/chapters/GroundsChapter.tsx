import React, { useState } from 'react';
import {
  PIONEERS,
  TRADITIONAL_DISCIPLINES,
  VALLEY_EXHIBITIONS,
} from '../../data/meridianData';

export const GroundsChapter: React.FC = () => {
  const [tab, setTab] = useState<'disciplines' | 'pioneers' | 'exhibitions'>('disciplines');
  const [selectedSport, setSelectedSport] = useState(TRADITIONAL_DISCIPLINES[0].id);
  const [selectedPioneer, setSelectedPioneer] = useState(PIONEERS[0].id);
  const [selectedYear, setSelectedYear] = useState(
    VALLEY_EXHIBITIONS[VALLEY_EXHIBITIONS.length - 1].year
  );

  const sportItem =
    TRADITIONAL_DISCIPLINES.find((s) => s.id === selectedSport) ?? TRADITIONAL_DISCIPLINES[0];
  const pioneerItem = PIONEERS.find((p) => p.id === selectedPioneer) ?? PIONEERS[0];
  const editionItem =
    VALLEY_EXHIBITIONS.find((e) => e.year === selectedYear) ?? VALLEY_EXHIBITIONS[0];

  return (
    <article id="chapter-grounds" className="text-[#142030]">
      <p className="font-mono-telemetry text-[10.5px] tracking-[0.18em] text-[#2B6E7D] uppercase">
        02 · Grounds
      </p>

      <h2 className="font-editorial mt-2 text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.06] font-normal text-[#142030]">
        Built for neighborhoods, <em className="italic">played till dusk</em>.
      </h2>

      <p className="font-ui mt-3 text-[13.5px] leading-[1.6] text-[#142030]/72">
        Sport moved out of sanctuaries and into public dust—chalked courts beside rivers, packed bleachers, and rivalries passed down by word of mouth.
      </p>

      {/* Hairline 3-Tab Switcher */}
      <div className="mt-6 flex items-center gap-6 border-b border-[#142030]/12">
        {[
          { id: 'disciplines', label: 'Disciplines' },
          { id: 'pioneers', label: 'Pioneers' },
          { id: 'exhibitions', label: 'Archive' },
        ].map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as 'disciplines' | 'pioneers' | 'exhibitions')}
              className={`font-ui relative pb-2.5 text-[12.5px] transition-opacity duration-200 ${
                active
                  ? 'font-medium text-[#142030] opacity-100'
                  : 'text-[#142030] opacity-45 hover:opacity-80'
              }`}
            >
              {t.label}
              {active && (
                <span className="absolute right-0 -bottom-[1px] left-0 h-[1.5px] bg-[#2B6E7D]" />
              )}
            </button>
          );
        })}
      </div>

      {tab === 'disciplines' && (
        <div className="mt-4 space-y-5">
          {/* Plain Typographic Inline Selector */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#142030]/10 pb-3">
            {TRADITIONAL_DISCIPLINES.map((s) => {
              const active = s.id === sportItem.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSport(s.id)}
                  className={`font-ui relative pb-0.5 text-[12px] transition-opacity ${
                    active
                      ? 'font-semibold text-[#C46A41] opacity-100'
                      : 'text-[#142030] opacity-50 hover:opacity-85'
                  }`}
                >
                  {s.name}
                  {active && (
                    <span className="absolute right-0 -bottom-0.5 left-0 h-[1px] bg-[#C46A41]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Generous Borderless Editorial Readout with Terracotta Left Accent Rule */}
          <div className="space-y-2.5">
            <p className="font-mono-telemetry text-[10.5px] tracking-[0.14em] text-[#2B6E7D]">
              {sportItem.tagline}
            </p>
            <h3 className="font-editorial text-2xl text-[#142030]">{sportItem.name}</h3>
            <p className="font-ui text-[13px] leading-[1.6] text-[#142030]/75">
              {sportItem.heritageNote}
            </p>
            <p className="font-mono-telemetry text-[10.5px] text-[#142030]/55">
              {sportItem.rulesSnapshot}
            </p>
            <div className="border-l-2 border-[#C46A41] pl-3.5 pt-0.5 text-[12.5px] font-medium text-[#142030]">
              {sportItem.divisionStatus}
            </div>
          </div>
        </div>
      )}

      {tab === 'pioneers' && (
        <div className="mt-4 space-y-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#142030]/10 pb-3">
            {PIONEERS.map((p) => {
              const active = p.id === pioneerItem.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPioneer(p.id)}
                  className={`font-ui relative pb-0.5 text-[12px] transition-opacity ${
                    active
                      ? 'font-semibold text-[#142030] opacity-100'
                      : 'text-[#142030] opacity-45 hover:opacity-85'
                  }`}
                >
                  {p.name}
                  {active && (
                    <span className="absolute right-0 -bottom-0.5 left-0 h-[1px] bg-[#B38228]" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            <p className="font-mono-telemetry text-[10.5px] text-[#B38228]">
              {pioneerItem.discipline} · {pioneerItem.eraSpan}
            </p>
            <h3 className="font-editorial text-2xl text-[#142030]">{pioneerItem.name}</h3>
            <p className="font-ui text-[13px] leading-[1.6] text-[#142030]/78">
              {pioneerItem.achievement}
            </p>
            <blockquote className="font-editorial border-l-2 border-[#B38228] pl-3.5 text-[15px] italic text-[#142030]/85">
              &ldquo;{pioneerItem.quote}&rdquo;
            </blockquote>
          </div>
        </div>
      )}

      {tab === 'exhibitions' && (
        <div className="mt-4 space-y-5">
          <div className="flex items-center gap-5 border-b border-[#142030]/10 pb-3">
            {VALLEY_EXHIBITIONS.map((ed) => {
              const active = ed.year === editionItem.year;
              return (
                <button
                  key={ed.year}
                  type="button"
                  onClick={() => setSelectedYear(ed.year)}
                  className={`font-mono-telemetry relative pb-0.5 text-[12px] transition-opacity ${
                    active
                      ? 'font-semibold text-[#142030] opacity-100'
                      : 'text-[#142030] opacity-45 hover:opacity-85'
                  }`}
                >
                  {ed.year}
                  {active && (
                    <span className="absolute right-0 -bottom-0.5 left-0 h-[1px] bg-[#2B6E7D]" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-editorial text-2xl italic text-[#142030]">
                &ldquo;{editionItem.theme}&rdquo;
              </h3>
              <span className="font-mono-telemetry text-[10.5px] text-[#2B6E7D]">
                Champion · {editionItem.champion}
              </span>
            </div>

            <div className="grid grid-cols-3 divide-x divide-[#142030]/12 border-y border-[#142030]/12 py-2.5">
              <div className="pr-3">
                <div className="font-editorial text-2xl text-[#142030]">{editionItem.clubsCount}</div>
                <div className="font-mono-telemetry text-[10px] text-[#142030]/55">Clubs</div>
              </div>
              <div className="px-3">
                <div className="font-editorial text-2xl text-[#142030]">
                  {editionItem.athletes.toLocaleString()}
                </div>
                <div className="font-mono-telemetry text-[10px] text-[#142030]/55">Athletes</div>
              </div>
              <div className="pl-3">
                <div className="font-editorial text-2xl text-[#142030]">{editionItem.events}</div>
                <div className="font-mono-telemetry text-[10px] text-[#142030]/55">Events</div>
              </div>
            </div>

            <p className="font-ui text-[13px] leading-[1.6] text-[#142030]/75">
              {editionItem.signatureMoment}
            </p>
          </div>
        </div>
      )}
    </article>
  );
};
