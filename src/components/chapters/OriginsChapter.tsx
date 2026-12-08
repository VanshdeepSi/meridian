import React, { useMemo, useState } from 'react';
import { CLUBS, ORIGIN_DISCIPLINES, REGISTRATION_SPORTS } from '../../data/meridianData';
import { useMeridian } from '../../context/ArenaStore';
import { MeridianLogo } from '../MeridianLogo';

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

export const OriginsChapter: React.FC = () => {
  const { pass, issuePass } = useMeridian();
  const [tab, setTab] = useState<'origins' | 'pass'>('origins');
  const [selectedOrigin, setSelectedOrigin] = useState(ORIGIN_DISCIPLINES[0].id);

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

  const activeDiscipline = useMemo(
    () => ORIGIN_DISCIPLINES.find((d) => d.id === selectedOrigin) ?? ORIGIN_DISCIPLINES[0],
    [selectedOrigin]
  );

  const qrCells = useMemo(() => (pass ? generateQrMatrix(pass.id + pass.name) : []), [pass]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setErrorMsg('Enter your full name to generate an Explorer Pass.');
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
    <article
      id="chapter-origins"
      className="rounded-[2px] border border-[#191410]/15 bg-[#F8F2E8]/92 text-[#191410] shadow-[0_18px_50px_rgba(0,0,0,0.2)] backdrop-blur-[20px]"
    >
      {/* Sticky Chapter Header */}
      <div className="sticky top-14 z-20 flex items-center justify-between border-b border-[#191410]/14 bg-[#F8F2E8]/95 px-5 py-3 backdrop-blur-md">
        <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.2em] text-[#D97736]">
          01 · ORIGINS — SANCTUARY
        </span>
        <span className="font-mono-tabular text-[10px] tracking-[0.14em] text-[#191410]/60">
          06:15 UTC · DAWN
        </span>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <header className="space-y-1.5">
          <h2 className="font-zodiak text-2xl font-bold leading-snug text-[#191410]">
            Where Discipline Learned Geometry
          </h2>
          <p className="font-satoshi text-[13px] leading-relaxed text-[#191410]/75">
            Raked circular clay rings, open-air bow ranges, and stone courtyard tactical grids at sunrise.
          </p>
        </header>

        {/* Clean 2-Tab Navigation */}
        <div className="grid grid-cols-2 gap-1.5 border-b border-[#191410]/12 pb-3">
          {[
            { id: 'origins', label: '01. CLASSICAL ROOTS' },
            { id: 'pass', label: '02. EXPLORER PASS (+100)' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as 'origins' | 'pass')}
              className={`font-mono-tabular rounded-[2px] border py-2 text-[10px] font-semibold tracking-[0.12em] transition ${
                tab === t.id
                  ? 'border-[#191410] bg-[#191410] text-[#F8F2E8]'
                  : 'border-[#191410]/18 bg-white/50 text-[#191410]/75 hover:border-[#191410]/45'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'origins' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {ORIGIN_DISCIPLINES.map((disc, idx) => {
                const active = disc.id === activeDiscipline.id;
                return (
                  <button
                    key={disc.id}
                    type="button"
                    onClick={() => setSelectedOrigin(disc.id)}
                    className={`rounded-[2px] border p-2.5 text-left transition ${
                      active
                        ? 'border-[#D97736] bg-[#D97736]/12'
                        : 'border-[#191410]/14 bg-white/45 hover:border-[#191410]/35'
                    }`}
                  >
                    <div className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#D97736]">
                      0{idx + 1}. {disc.disciplineTag}
                    </div>
                    <div className="font-zodiak mt-0.5 text-sm font-bold text-[#191410]">
                      {disc.name}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-[2px] border border-[#191410]/14 bg-white/60 p-4">
              <div className="font-mono-tabular text-[9px] font-semibold tracking-[0.18em] text-[#D97736]">
                {activeDiscipline.era} · {activeDiscipline.classicalSubtitle}
              </div>
              <p className="font-satoshi mt-2 text-xs leading-relaxed text-[#191410]/80">
                {activeDiscipline.summary}
              </p>
              <div className="font-mono-tabular mt-3 border-t border-[#191410]/10 pt-2 text-[10px] text-[#D97736]">
                {activeDiscipline.valleyLink}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setTab('pass')}
              className="arch-btn font-mono-tabular flex w-full items-center justify-between border border-[#191410] bg-[#191410] px-4 py-2.5 text-[10px] font-semibold tracking-[0.14em] text-[#F8F2E8] hover:border-[#D97736] hover:bg-[#D97736]"
            >
              <span>CLAIM EXPLORER PASS · +100 XP</span>
              <span>↗</span>
            </button>
          </div>
        ) : (
          <div id="section-origins-pass" className="space-y-4">
            {pass && (
              <div className="rounded-[2px] border border-[#F59E0B]/60 bg-[#0B111E] p-3.5 text-[#F5F2EC]">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <MeridianLogo variant="stamp" />
                      <div>
                        <div className="font-mono-tabular text-[9px] tracking-[0.18em] text-[#F59E0B]">
                          MERIDIAN EXPLORER PASS
                        </div>
                        <div className="font-clash text-sm font-bold text-white">{pass.name}</div>
                      </div>
                    </div>
                    <div className="font-mono-tabular text-[10px] text-[#F59E0B]/85">
                      {pass.id} · {pass.club}
                    </div>
                    <div className="font-mono-tabular text-[9px] text-white/75 uppercase">
                      {pass.role} · {pass.sport}
                    </div>
                  </div>
                  <div className="grid shrink-0 grid-cols-9 gap-[2px] rounded-[2px] bg-white p-1">
                    {qrCells.map((filled, idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 w-1.5 ${filled ? 'bg-[#0B111E]' : 'bg-transparent'}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="space-y-3 rounded-[2px] border border-[#191410]/14 bg-white/55 p-4"
            >
              <div className="grid grid-cols-2 gap-2">
                {(['athlete', 'explorer'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`font-mono-tabular rounded-[2px] border py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase transition ${
                      role === r
                        ? 'border-[#191410] bg-[#191410] text-[#F8F2E8]'
                        : 'border-[#191410]/20 bg-white/60 text-[#191410]/75'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name (e.g. Jonas Lind)"
                className="font-satoshi w-full rounded-[2px] border border-[#191410]/20 bg-white/85 px-3 py-2 text-xs text-[#191410] placeholder:text-[#191410]/40 focus:border-[#D97736] focus:outline-none"
              />

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <select
                  value={club}
                  onChange={(e) => setClub(e.target.value)}
                  className="font-satoshi w-full rounded-[2px] border border-[#191410]/20 bg-white/85 px-2.5 py-2 text-xs text-[#191410] focus:outline-none"
                >
                  {CLUBS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                {role === 'athlete' && (
                  <select
                    value={sport}
                    onChange={(e) => setSport(e.target.value)}
                    className="font-satoshi w-full rounded-[2px] border border-[#191410]/20 bg-white/85 px-2.5 py-2 text-xs text-[#191410] focus:outline-none"
                  >
                    {REGISTRATION_SPORTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {role === 'athlete' && (
                <div className="grid grid-cols-2 gap-2">
                  {(['Club', 'Solo'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setEntryType(t)}
                      className={`font-mono-tabular rounded-[2px] border py-1.5 text-[10px] uppercase transition ${
                        entryType === t
                          ? 'border-[#D97736] bg-[#D97736]/15 font-semibold text-[#D97736]'
                          : 'border-[#191410]/15 bg-white/50 text-[#191410]/70'
                      }`}
                    >
                      {t} Entry
                    </button>
                  ))}
                </div>
              )}

              {errorMsg && <p className="font-mono-tabular text-[10px] text-[#D97736]">{errorMsg}</p>}

              <button
                type="submit"
                className="arch-btn font-mono-tabular flex w-full items-center justify-between border border-[#191410] bg-[#191410] px-4 py-2.5 text-[10px] font-semibold tracking-[0.14em] text-[#F8F2E8] hover:border-[#D97736] hover:bg-[#D97736]"
              >
                <span>{pass ? 'UPDATE EXPLORER PASS' : 'CLAIM EXPLORER PASS · +100 XP'}</span>
                <span>↗</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </article>
  );
};
