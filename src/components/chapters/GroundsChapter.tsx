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
    <article
      id="chapter-grounds"
      className="rounded-[2px] border border-[#13223A]/16 bg-[#F3EEE4]/92 text-[#13223A] shadow-[0_18px_50px_rgba(0,0,0,0.2)] backdrop-blur-[20px]"
    >
      {/* Sticky Chapter Header */}
      <div className="sticky top-14 z-20 flex items-center justify-between border-b border-[#13223A]/15 bg-[#F3EEE4]/95 px-5 py-3 backdrop-blur-md">
        <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.2em] text-[#2B6E7D]">
          02 · GROUNDS — CIVIC ARCHIVE
        </span>
        <span className="font-mono-tabular text-[10px] tracking-[0.14em] text-[#13223A]/60">
          16:15 UTC · RIVERBRIDGE
        </span>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <header className="space-y-1.5">
          <h2 className="font-zodiak text-2xl font-bold leading-snug text-[#13223A]">
            From Open Grounds to Civic Leagues
          </h2>
          <p className="font-satoshi text-[13px] leading-relaxed text-[#13223A]/75">
            Public clay ovals, riverside sand pitches, hardwood pillars, and community club rivalries across the gorge.
          </p>
        </header>

        {/* Clean 3-Tab Switcher */}
        <div className="grid grid-cols-3 gap-1.5 border-b border-[#13223A]/12 pb-3">
          {[
            { id: 'disciplines', label: 'DISCIPLINES' },
            { id: 'pioneers', label: 'PIONEERS' },
            { id: 'exhibitions', label: 'ARCHIVE' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as 'disciplines' | 'pioneers' | 'exhibitions')}
              className={`font-mono-tabular rounded-[2px] border py-2 text-[10px] font-semibold tracking-[0.14em] transition ${
                tab === t.id
                  ? 'border-[#1B4D57] bg-[#1B4D57] text-[#F3EEE4]'
                  : 'border-[#13223A]/18 bg-white/50 text-[#13223A]/75 hover:border-[#13223A]/45'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'disciplines' && (
          <div className="space-y-3.5">
            <div className="flex flex-wrap gap-1.5">
              {TRADITIONAL_DISCIPLINES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSport(s.id)}
                  className={`font-mono-tabular rounded-[2px] border px-2.5 py-1.5 text-[10px] tracking-[0.1em] transition ${
                    s.id === sportItem.id
                      ? 'border-[#C46A41] bg-[#C46A41] font-semibold text-white'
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
              <div className="font-mono-tabular mt-2 text-[10px] text-[#13223A]/65">
                {sportItem.rulesSnapshot}
              </div>
              <div className="mt-3 border-t border-[#13223A]/10 pt-2.5 text-xs font-semibold text-[#1B4D57]">
                {sportItem.divisionStatus}
              </div>
            </div>
          </div>
        )}

        {tab === 'pioneers' && (
          <div className="space-y-3.5">
            <div className="editorial-scroll flex gap-2 overflow-x-auto pb-1.5">
              {PIONEERS.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPioneer(p.id)}
                  className={`min-w-[160px] shrink-0 rounded-[2px] border p-2.5 text-left transition ${
                    p.id === pioneerItem.id
                      ? 'border-[#B38228] bg-[#B38228]/14'
                      : 'border-[#13223A]/15 bg-white/50'
                  }`}
                >
                  <div className="font-mono-tabular text-[9px] text-[#B38228]">
                    0{i + 1}. {p.discipline.toUpperCase()}
                  </div>
                  <div className="font-zodiak mt-0.5 text-sm font-bold text-[#13223A]">{p.name}</div>
                </button>
              ))}
            </div>

            <div className="rounded-[2px] border border-[#B38228]/45 bg-white/70 p-4">
              <div className="font-mono-tabular text-[9px] font-semibold tracking-[0.16em] text-[#B38228]">
                {pioneerItem.title.toUpperCase()} · {pioneerItem.eraSpan}
              </div>
              <h3 className="font-zodiak mt-1 text-lg font-bold text-[#13223A]">{pioneerItem.name}</h3>
              <p className="font-satoshi mt-1.5 text-xs leading-relaxed text-[#13223A]/85">
                {pioneerItem.achievement}
              </p>
              <blockquote className="font-zodiak mt-2.5 border-l-2 border-[#B38228] pl-3 text-xs italic text-[#13223A]/80">
                &ldquo;{pioneerItem.quote}&rdquo;
              </blockquote>
            </div>
          </div>
        )}

        {tab === 'exhibitions' && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-5 gap-1.5">
              {VALLEY_EXHIBITIONS.map((ed) => (
                <button
                  key={ed.year}
                  type="button"
                  onClick={() => setSelectedYear(ed.year)}
                  className={`font-mono-tabular rounded-[2px] border py-1.5 text-xs font-semibold transition ${
                    ed.year === editionItem.year
                      ? 'border-[#1B4D57] bg-[#1B4D57] text-[#F3EEE4]'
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
                <span className="font-mono-tabular rounded-[2px] bg-[#1B4D57]/15 px-2 py-0.5 text-[9px] font-semibold text-[#1B4D57]">
                  {editionItem.champion.toUpperCase()}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-[2px] border border-[#13223A]/12 bg-white/70 p-2">
                  <div className="font-clash text-base font-bold text-[#1B4D57]">
                    {editionItem.clubsCount}
                  </div>
                  <div className="font-mono-tabular text-[8px] text-[#13223A]/60">CLUBS</div>
                </div>
                <div className="rounded-[2px] border border-[#13223A]/12 bg-white/70 p-2">
                  <div className="font-clash text-base font-bold text-[#B38228]">
                    {editionItem.athletes.toLocaleString()}
                  </div>
                  <div className="font-mono-tabular text-[8px] text-[#13223A]/60">ATHLETES</div>
                </div>
                <div className="rounded-[2px] border border-[#13223A]/12 bg-white/70 p-2">
                  <div className="font-clash text-base font-bold text-[#C46A41]">
                    {editionItem.events}
                  </div>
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
