import React, { useMemo, useState } from 'react';
import { COLLEGES, ORIGIN_DISCIPLINES, REGISTRATION_SPORTS } from '../../data/urjaData';
import { useUrja } from '../../context/UrjaStore';
import { UrjaLogo } from '../UrjaLogo';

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

export const AadiChapter: React.FC = () => {
  const { pass, issuePass } = useUrja();
  const [selectedOrigin, setSelectedOrigin] = useState(ORIGIN_DISCIPLINES[0].id);

  // Registration Form State
  const [role, setRole] = useState<'athlete' | 'spectator'>(pass?.role ?? 'athlete');
  const [name, setName] = useState(pass?.name ?? '');
  const [college, setCollege] = useState(pass?.college ?? COLLEGES[0]);
  const [sport, setSport] = useState<string>(
    pass?.sport && (REGISTRATION_SPORTS as readonly string[]).includes(pass.sport)
      ? pass.sport
      : REGISTRATION_SPORTS[0]
  );
  const [entryType, setEntryType] = useState<'Team' | 'Solo'>(pass?.entryType ?? 'Team');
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
      setErrorMsg('Enter your full name to generate an official pass.');
      return;
    }
    setErrorMsg('');
    issuePass({
      name: trimmed,
      college,
      role,
      sport: role === 'athlete' ? sport : 'All-Arena Spectator Access',
      entryType: role === 'athlete' ? entryType : 'Solo',
    });
  };

  return (
    <article
      id="chapter-aadi"
      className="rounded-[2px] border border-[#191410]/15 bg-[#F8F2E8]/92 text-[#191410] shadow-[0_18px_50px_rgba(0,0,0,0.22)] backdrop-blur-[22px]"
    >
      {/* Sticky Architectural Chapter Header */}
      <div className="sticky top-14 z-20 flex items-center justify-between border-b border-[#191410]/14 bg-[#F8F2E8]/95 px-6 py-3 backdrop-blur-md">
        <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.2em] text-[#B54826]">
          01 · AADI — THE ORIGIN
        </span>
        <span className="font-mono-tabular text-[10px] tracking-[0.14em] text-[#191410]/65">
          05:48 IST · DAWN
        </span>
      </div>

      <div className="space-y-8 p-6 sm:p-7">
        {/* Editorial Intro */}
        <header className="space-y-2.5 border-b border-[#191410]/14 pb-6">
          <p className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#B54826]">
            CHAPTER I · STEPWELL &amp; AKHARA SANCTUARY
          </p>
          <h2 className="font-zodiak text-2xl font-bold leading-tight tracking-tight text-[#191410] sm:text-[28px]">
            Where Indian Sport Learned Breath, Grip, and Geometry.
          </h2>
          <p className="font-satoshi text-[13px] leading-relaxed text-[#191410]/80">
            Before floodlit arenas and synthetic tracks, discipline was forged on raked red clay, ash-marked akhara rims, bowstrings, and 8×8 ashtapada stone courts.
          </p>
        </header>

        {/* 01. 4-Tab Origin Disciplines Index */}
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.18em] text-[#191410]/70">
              01. DISCIPLINES OF ORIGIN
            </span>
            <span className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#B54826]">
              SANCTUARY ARCHIVE
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {ORIGIN_DISCIPLINES.map((disc, idx) => {
              const active = disc.id === activeDiscipline.id;
              return (
                <button
                  key={disc.id}
                  type="button"
                  onClick={() => setSelectedOrigin(disc.id)}
                  className={`rounded-[2px] border p-3 text-left transition ${
                    active
                      ? 'border-[#B54826] bg-[#B54826]/10'
                      : 'border-[#191410]/14 bg-white/45 hover:border-[#191410]/35'
                  }`}
                >
                  <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#B54826]">
                    0{idx + 1}. {disc.disciplineTag}
                  </div>
                  <div className="font-zodiak mt-1 text-sm font-bold text-[#191410]">
                    {disc.name}
                  </div>
                  <div className="font-satoshi mt-0.5 text-[11px] text-[#191410]/65">
                    {disc.sanskritName}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-[2px] border border-[#191410]/15 bg-white/60 p-4">
            <div className="flex items-center justify-between border-b border-[#191410]/10 pb-2">
              <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.18em] text-[#B54826]">
                {activeDiscipline.era}
              </span>
              <span className="font-mono-tabular text-[9px] tracking-[0.15em] text-[#191410]/60">
                LINEAGE
              </span>
            </div>
            <h3 className="font-zodiak mt-2.5 text-lg font-bold text-[#191410]">
              {activeDiscipline.name}
            </h3>
            <p className="font-satoshi mt-1.5 text-xs leading-relaxed text-[#191410]/80">
              {activeDiscipline.summary}
            </p>
            <div className="font-mono-tabular mt-3 border-t border-[#191410]/10 pt-2.5 text-[10px] tracking-[0.06em] text-[#B54826]">
              TIET CONNECTION · {activeDiscipline.urjaLink}
            </div>
          </div>
        </section>

        {/* 02. Sign-Up & Instant Metallic Digital Pass Desk */}
        <section id="section-aadi-pass" className="space-y-4 border-t border-[#191410]/14 pt-6">
          <div className="flex items-center justify-between">
            <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.18em] text-[#191410]/70">
              02. CREDENTIAL &amp; PASS DESK
            </span>
            <span className="font-mono-tabular border border-[#B54826]/40 bg-[#B54826]/10 px-2 py-0.5 text-[9px] font-semibold tracking-[0.14em] text-[#B54826]">
              +100 WELCOME PTS
            </span>
          </div>

          {/* Instant Metallic Digital Pass Card */}
          {pass && (
            <div className="rounded-[2px] border border-[#E2C074]/60 bg-[#12100D] p-4 text-[#F5F2EC]">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <UrjaLogo variant="stamp" />
                    <div>
                      <div className="font-mono-tabular text-[9px] font-semibold tracking-[0.2em] text-[#E2C074]">
                        OFFICIAL CREDENTIAL
                      </div>
                      <div className="font-clash text-base font-bold tracking-wide text-white">
                        {pass.name}
                      </div>
                    </div>
                  </div>
                  <div className="font-mono-tabular pt-1 text-[10px] text-[#E2C074]/85">
                    {pass.college}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="font-mono-tabular rounded-[2px] border border-[#E2C074]/45 bg-[#E2C074]/15 px-2 py-0.5 text-[10px] text-[#F4C44E]">
                      {pass.id}
                    </span>
                    <span className="font-mono-tabular rounded-[2px] border border-white/20 px-2 py-0.5 text-[10px] uppercase text-white/85">
                      {pass.role}
                    </span>
                    <span className="font-mono-tabular rounded-[2px] border border-white/20 px-2 py-0.5 text-[10px] text-white/85">
                      {pass.sport}
                    </span>
                  </div>
                </div>

                {/* Deterministic QR Grid */}
                <div className="grid shrink-0 grid-cols-9 gap-[2px] rounded-[2px] bg-white p-1.5">
                  {qrCells.map((filled, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 w-1.5 ${filled ? 'bg-[#12100D]' : 'bg-transparent'}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Registration Form */}
          <form onSubmit={handleSubmit} className="space-y-3 rounded-[2px] border border-[#191410]/15 bg-white/55 p-4">
            <div className="grid grid-cols-2 gap-2">
              {(['athlete', 'spectator'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`font-mono-tabular rounded-[2px] border py-2 text-[10px] font-semibold tracking-[0.16em] uppercase transition ${
                    role === r
                      ? 'border-[#191410] bg-[#191410] text-[#F8F2E8]'
                      : 'border-[#191410]/20 bg-white/60 text-[#191410]/75 hover:border-[#191410]/50'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <div>
              <label className="font-mono-tabular mb-1 block text-[9px] font-semibold tracking-[0.16em] text-[#191410]/70">
                FULL NAME
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Vanshdeep Singh"
                className="font-satoshi w-full rounded-[2px] border border-[#191410]/20 bg-white/80 px-3 py-2 text-xs text-[#191410] placeholder:text-[#191410]/40 focus:border-[#B54826] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="font-mono-tabular mb-1 block text-[9px] font-semibold tracking-[0.16em] text-[#191410]/70">
                  COLLEGE
                </label>
                <select
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  className="font-satoshi w-full rounded-[2px] border border-[#191410]/20 bg-white/80 px-2.5 py-2 text-xs text-[#191410] focus:border-[#B54826] focus:outline-none"
                >
                  {COLLEGES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {role === 'athlete' && (
                <div>
                  <label className="font-mono-tabular mb-1 block text-[9px] font-semibold tracking-[0.16em] text-[#191410]/70">
                    SPORT
                  </label>
                  <select
                    value={sport}
                    onChange={(e) => setSport(e.target.value)}
                    className="font-satoshi w-full rounded-[2px] border border-[#191410]/20 bg-white/80 px-2.5 py-2 text-xs text-[#191410] focus:border-[#B54826] focus:outline-none"
                  >
                    {REGISTRATION_SPORTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {role === 'athlete' && (
              <div className="grid grid-cols-2 gap-2">
                {(['Team', 'Solo'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setEntryType(t)}
                    className={`font-mono-tabular rounded-[2px] border py-1.5 text-[10px] tracking-[0.14em] uppercase transition ${
                      entryType === t
                        ? 'border-[#B54826] bg-[#B54826]/15 font-semibold text-[#B54826]'
                        : 'border-[#191410]/15 bg-white/50 text-[#191410]/70'
                    }`}
                  >
                    {t} Entry
                  </button>
                ))}
              </div>
            )}

            {errorMsg && (
              <p className="font-mono-tabular text-[10px] text-[#B54826]">{errorMsg}</p>
            )}

            <button
              type="submit"
              className="arch-btn font-mono-tabular flex w-full items-center justify-between border border-[#191410] bg-[#191410] px-4 py-2.5 text-[11px] font-semibold tracking-[0.16em] text-[#F8F2E8] hover:bg-[#B54826] hover:border-[#B54826]"
            >
              <span>{pass ? 'UPDATE URJA ’27 CREDENTIAL PASS' : 'ISSUE URJA ’27 PASS (+100 PTS)'}</span>
              <span>↗</span>
            </button>
          </form>
        </section>
      </div>
    </article>
  );
};
