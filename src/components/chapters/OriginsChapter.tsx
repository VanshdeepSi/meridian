import React, { useEffect, useMemo, useState } from 'react';
import { CLUBS, ORIGIN_DISCIPLINES, REGISTRATION_SPORTS } from '../../data/meridianData';
import { useMeridian } from '../../context/ArenaStore';

function generateQrMatrix(seedStr: string): boolean[] {
  const size = 9;
  const grid = new Array<boolean>(size * size).fill(false);
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inCorner = (x < 3 && y < 3) || (x > 5 && y < 3) || (x < 3 && y > 5);
      if (inCorner) {
        const edge = x === 0 || x === 2 || x === 6 || x === 8 || y === 0 || y === 2 || y === 6 || y === 8;
        const center = (x === 1 && y === 1) || (x === 7 && y === 1) || (x === 1 && y === 7);
        grid[y * size + x] = edge || center;
      } else {
        hash = Math.imul(hash ^ (x * 31 + y * 17), 16777619);
        grid[y * size + x] = (hash & 1) === 1;
      }
    }
  }
  return grid;
}

interface OriginsChapterProps {
  requestedTab?: 'disciplines' | 'pass';
}

export const OriginsChapter: React.FC<OriginsChapterProps> = ({ requestedTab }) => {
  const { pass, issuePass } = useMeridian();
  const [tab, setTab] = useState<'disciplines' | 'pass'>('disciplines');
  const [expandedId, setExpandedId] = useState<string>(ORIGIN_DISCIPLINES[0].id);

  const [role, setRole] = useState<'athlete' | 'explorer'>(pass?.role ?? 'athlete');
  const [name, setName] = useState(pass?.name ?? '');
  const [club, setClub] = useState(pass?.club ?? CLUBS[0]);
  const [sport, setSport] = useState<string>(
    pass?.sport && (REGISTRATION_SPORTS as readonly string[]).includes(pass.sport)
      ? pass.sport
      : REGISTRATION_SPORTS[0]
  );
  const [entryType, setEntryType] = useState<'Club' | 'Solo'>(pass?.entryType ?? 'Club');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (requestedTab) setTab(requestedTab);
  }, [requestedTab]);

  const qrCells = useMemo(() => (pass ? generateQrMatrix(pass.id + pass.name) : []), [pass]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setErrorMsg('Enter your full name to issue your Explorer Pass.');
      return;
    }
    setErrorMsg('');
    issuePass({
      name: trimmed,
      club,
      role,
      sport: role === 'athlete' ? sport : 'All-Valley Explorer Access',
      entryType: role === 'athlete' ? entryType : 'Solo',
    });
  };

  return (
    <article id="chapter-origins" className="text-[#171411]">
      {/* Muted Micro-Telemetry Eyebrow */}
      <p className="font-mono-telemetry text-[10.5px] tracking-[0.18em] text-[#9A4E1C]/85 uppercase">
        01 · Origins
      </p>

      {/* Editorial Serif Headline */}
      <h2 className="font-editorial mt-2 text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.06] font-normal text-[#171411]">
        Before stadiums, there was <em className="italic">earth</em>.
      </h2>

      {/* Concise 2-Sentence Lead Copy */}
      <p className="font-ui mt-3 text-[13.5px] leading-[1.6] text-[#171411]/72">
        Before concrete and floodlights, competition happened in raked clay pits, stone courtyards, and open-air ranges. Every discipline began with bare ground and clear lines.
      </p>

      {/* Hairline 2-Tab Switcher */}
      <div className="mt-6 flex items-center gap-6 border-b border-[#171411]/12">
        {[
          { id: 'disciplines', label: 'Disciplines' },
          { id: 'pass', label: 'Explorer Pass' },
        ].map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as 'disciplines' | 'pass')}
              className={`font-ui relative pb-2.5 text-[12.5px] transition-opacity duration-200 ${
                active
                  ? 'font-medium text-[#171411] opacity-100'
                  : 'text-[#171411] opacity-45 hover:opacity-80'
              }`}
            >
              {t.label}
              {active && (
                <span className="absolute right-0 -bottom-[1px] left-0 h-[1.5px] bg-[#C46326]" />
              )}
            </button>
          );
        })}
      </div>

      {tab === 'disciplines' ? (
        <div className="mt-2">
          {/* Borderless 4-Row Swiss Editorial Index Accordion */}
          <div className="divide-y divide-[#171411]/12 border-b border-[#171411]/12">
            {ORIGIN_DISCIPLINES.map((disc) => {
              const isOpen = expandedId === disc.id;
              return (
                <div
                  key={disc.id}
                  onMouseEnter={() => setExpandedId(disc.id)}
                  className="py-3 transition-all duration-200"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(disc.id)}
                    className="group flex w-full items-baseline justify-between gap-3 text-left focus:outline-none"
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono-telemetry text-[10.5px] text-[#9A4E1C]/75">
                        {disc.disciplineTag}
                      </span>
                      <span
                        className={`font-ui text-[14px] transition-transform duration-200 group-hover:translate-x-1 ${
                          isOpen
                            ? 'font-semibold text-[#171411]'
                            : 'font-medium text-[#171411]/80'
                        }`}
                      >
                        {disc.name}
                      </span>
                    </div>
                    <span className="font-editorial text-[14px] italic text-[#171411]/55">
                      {disc.classicalSubtitle}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="mt-2 pl-7 pr-1">
                      <p className="font-ui text-[12.5px] leading-[1.55] text-[#171411]/70">
                        {disc.summary}{' '}
                        <span className="text-[#9A4E1C]">{disc.valleyLink}</span>
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Single Underlined Primary Trigger */}
          <div className="mt-5">
            <button
              type="button"
              onClick={() => setTab('pass')}
              className="font-ui inline-flex items-center gap-2 border-b border-[#171411]/55 pb-0.5 text-[13px] font-medium text-[#171411] transition-colors hover:border-[#C46326] hover:text-[#9A4E1C]"
            >
              <span>Claim Explorer Pass (+100 pts)</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      ) : (
        <div id="section-origins-pass" className="mt-5 space-y-5">
          {pass && (
            <div className="flex items-center justify-between gap-4 border-b border-[#171411]/12 pb-4">
              <div>
                <p className="font-mono-telemetry text-[10px] tracking-[0.14em] text-[#9A4E1C] uppercase">
                  Active Pass · {pass.id}
                </p>
                <p className="font-editorial mt-0.5 text-xl text-[#171411]">{pass.name}</p>
                <p className="font-ui text-[12px] text-[#171411]/65">
                  {pass.club} · {pass.sport}
                </p>
              </div>
              <div className="grid shrink-0 grid-cols-9 gap-[1.5px]" aria-label="Pass Matrix">
                {qrCells.map((filled, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 w-1.5 ${filled ? 'bg-[#171411]' : 'bg-transparent'}`}
                  />
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selector */}
            <div className="flex items-center gap-5">
              {(['athlete', 'explorer'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`font-ui relative pb-1 text-[12px] capitalize transition-opacity ${
                    role === r
                      ? 'font-medium text-[#171411] opacity-100'
                      : 'text-[#171411] opacity-45 hover:opacity-80'
                  }`}
                >
                  {r}
                  {role === r && (
                    <span className="absolute right-0 bottom-0 left-0 h-[1px] bg-[#171411]" />
                  )}
                </button>
              ))}
            </div>

            {/* Frameless Hairline Input */}
            <div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name (e.g. Jonas Lind)"
                className="font-ui w-full border-b border-[#171411]/25 bg-transparent py-2 text-[13.5px] text-[#171411] placeholder:text-[#171411]/40 focus:border-[#C46326] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <select
                value={club}
                onChange={(e) => setClub(e.target.value)}
                aria-label="Select Club"
                className="font-ui w-full border-b border-[#171411]/25 bg-transparent py-2 text-[13px] text-[#171411] focus:border-[#C46326] focus:outline-none"
              >
                {CLUBS.map((c) => (
                  <option key={c} value={c} className="bg-[#F6F1E8] text-[#171411]">
                    {c}
                  </option>
                ))}
              </select>

              {role === 'athlete' && (
                <select
                  value={sport}
                  onChange={(e) => setSport(e.target.value)}
                  aria-label="Select Discipline"
                  className="font-ui w-full border-b border-[#171411]/25 bg-transparent py-2 text-[13px] text-[#171411] focus:border-[#C46326] focus:outline-none"
                >
                  {REGISTRATION_SPORTS.map((s) => (
                    <option key={s} value={s} className="bg-[#F6F1E8] text-[#171411]">
                      {s}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {role === 'athlete' && (
              <div className="flex items-center gap-4 pt-1">
                {(['Club', 'Solo'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setEntryType(t)}
                    className={`font-mono-telemetry text-[11px] transition-opacity ${
                      entryType === t
                        ? 'text-[#9A4E1C] underline underline-offset-4 opacity-100'
                        : 'text-[#171411] opacity-45 hover:opacity-80'
                    }`}
                  >
                    {t} entry
                  </button>
                ))}
              </div>
            )}

            {errorMsg && (
              <p className="font-mono-telemetry text-[11px] text-[#B8431B]">{errorMsg}</p>
            )}

            <button
              type="submit"
              className="font-ui inline-flex items-center gap-2 border border-[#171411] px-5 py-2 text-[12.5px] font-medium text-[#171411] transition-colors hover:bg-[#171411] hover:text-[#F7F2E9]"
            >
              <span>{pass ? 'Update Explorer Pass' : 'Claim Explorer Pass · +100 pts'}</span>
              <span aria-hidden="true">→</span>
            </button>
          </form>
        </div>
      )}
    </article>
  );
};
