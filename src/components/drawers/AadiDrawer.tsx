import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { COLLEGES, ORIGIN_DISCIPLINES, REGISTRATION_SPORTS } from '../../data/urjaData';
import { useUrja } from '../../context/UrjaStore';

interface AadiDrawerProps {
  initialTab?: string;
}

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

export const AadiDrawer: React.FC<AadiDrawerProps> = ({ initialTab }) => {
  const { pass, issuePass } = useUrja();
  const [section, setSection] = useState<'origins' | 'pass'>(initialTab === 'pass' ? 'pass' : 'origins');
  const [selectedOrigin, setSelectedOrigin] = useState(ORIGIN_DISCIPLINES[0].id);

  useEffect(() => {
    if (initialTab === 'pass') setSection('pass');
  }, [initialTab]);

  // Registration Form State
  const [role, setRole] = useState<'athlete' | 'spectator'>(pass?.role ?? 'athlete');
  const [name, setName] = useState(pass?.name ?? '');
  const [college, setCollege] = useState(pass?.college ?? COLLEGES[0]);
  const [sport, setSport] = useState(pass?.sport ?? REGISTRATION_SPORTS[0]);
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
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="grid grid-cols-2 gap-2 border-b border-white/10 pb-3">
        <button
          type="button"
          onClick={() => setSection('origins')}
          className={`font-mono-tabular border px-3 py-2 text-[11px] font-semibold tracking-[0.14em] transition ${
            section === 'origins'
              ? 'border-[#E8B954] bg-[#E8B954]/15 text-[#FFE5A3]'
              : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/30'
          }`}
        >
          01 · ORIGIN SPORTS
        </button>
        <button
          type="button"
          onClick={() => setSection('pass')}
          className={`font-mono-tabular border px-3 py-2 text-[11px] font-semibold tracking-[0.14em] transition ${
            section === 'pass'
              ? 'border-[#E8B954] bg-[#E8B954]/15 text-[#FFE5A3]'
              : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/30'
          }`}
        >
          02 · CLAIM DIGITAL PASS
        </button>
      </div>

      {section === 'origins' ? (
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-slate-300">
            Before synthetic tracks and floodlight bowls, Indian sport took shape on sunken red earth, bowstrings, and ashtapada stone grids. Select a pillar of origin to inspect its lineage into URJA 2027.
          </p>

          <div className="grid grid-cols-2 gap-2">
            {ORIGIN_DISCIPLINES.map((disc) => {
              const active = disc.id === activeDiscipline.id;
              return (
                <button
                  key={disc.id}
                  type="button"
                  onClick={() => setSelectedOrigin(disc.id)}
                  className={`border p-3 text-left transition ${
                    active
                      ? 'border-[#E8B954] bg-[#E8B954]/10'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                  }`}
                >
                  <div className="font-mono-tabular text-[9px] tracking-[0.18em] text-[#E8B954]">
                    {disc.disciplineTag}
                  </div>
                  <div className="font-cinzel mt-1 text-sm font-semibold text-white">{disc.name}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{disc.sanskritName}</div>
                </button>
              );
            })}
          </div>

          <div className="border border-white/15 bg-black/35 p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#E8B954]">
                {activeDiscipline.era}
              </span>
              <span className="font-mono-tabular border border-white/15 px-2 py-0.5 text-[9px] text-slate-300">
                SANCTUARY ARCHIVE
              </span>
            </div>
            <h3 className="font-cinzel mt-2 text-lg font-semibold text-white">
              {activeDiscipline.name} — {activeDiscipline.sanskritName}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">{activeDiscipline.summary}</p>
            <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3 text-xs text-amber-200/90">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#E8B954]" />
              <span>{activeDiscipline.urjaLink}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSection('pass')}
            className="font-mono-tabular flex w-full items-center justify-center gap-2 border border-[#E8B954] bg-[#E8B954] px-4 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#090C14] transition hover:bg-[#f2cb72]"
          >
            <Award className="h-4 w-4" />
            <span>REGISTER &amp; CLAIM +100 WELCOME PTS →</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Metallic Digital Pass Card Preview */}
          {pass && (
            <div className="relative overflow-hidden border border-[#E8B954]/60 bg-gradient-to-br from-[#1C160C] via-[#0D1322] to-[#13100A] p-4 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-mono-tabular flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.22em] text-[#E8B954]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>URJA 2027 OFFICIAL CREDENTIAL</span>
                  </div>
                  <div className="font-syne mt-1.5 text-lg font-bold tracking-wide text-white">
                    {pass.name}
                  </div>
                  <div className="font-mono-tabular text-xs text-amber-100/80">{pass.college}</div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <span className="font-mono-tabular border border-[#E8B954]/40 bg-[#E8B954]/15 px-2 py-0.5 text-[10px] text-[#FFE4A0]">
                      {pass.id}
                    </span>
                    <span className="font-mono-tabular border border-white/20 bg-white/5 px-2 py-0.5 text-[10px] text-slate-200 uppercase">
                      {pass.role}
                    </span>
                    <span className="font-mono-tabular border border-white/20 bg-white/5 px-2 py-0.5 text-[10px] text-slate-200">
                      {pass.sport} ({pass.entryType})
                    </span>
                  </div>
                </div>

                {/* Deterministic SVG QR Grid */}
                <div className="shrink-0 border border-[#E8B954]/50 bg-white p-1.5">
                  <div className="grid grid-cols-9 gap-[1.5px]">
                    {qrCells.map((on, idx) => (
                      <div
                        key={idx}
                        className={`h-1.5 w-1.5 ${on ? 'bg-[#090C14]' : 'bg-white'}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <div className="font-mono-tabular mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-[10px] text-emerald-300">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> ACTIVE · ISSUED {pass.issuedAt}
                </span>
                <span>TIET PATIALA ARENAS</span>
              </div>
            </div>
          )}

          {/* Sign-Up / Update Form */}
          <form onSubmit={handleSubmit} className="space-y-3 border border-white/15 bg-black/35 p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-tabular text-[11px] font-semibold tracking-[0.16em] text-white">
                {pass ? 'UPDATE PASS CREDENTIALS' : 'ISSUE INSTANT URJA PASS (+100 PTS)'}
              </span>
              <div className="flex border border-white/15 bg-black/40 p-0.5">
                {(['athlete', 'spectator'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`font-mono-tabular px-2.5 py-1 text-[10px] font-semibold uppercase transition ${
                      role === r ? 'bg-[#E8B954] text-[#090C14]' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="font-mono-tabular mb-1 block text-[10px] tracking-[0.15em] text-slate-400">
                FULL NAME
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Kabir Sharma"
                className="w-full border border-white/15 bg-[#0B1222] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#E8B954] focus:outline-none"
              />
            </div>

            <div>
              <label className="font-mono-tabular mb-1 block text-[10px] tracking-[0.15em] text-slate-400">
                INSTITUTION / COLLEGE
              </label>
              <select
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full border border-white/15 bg-[#0B1222] px-3 py-2 text-xs text-white focus:border-[#E8B954] focus:outline-none"
              >
                {COLLEGES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {role === 'athlete' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-mono-tabular mb-1 block text-[10px] tracking-[0.15em] text-slate-400">
                    PRIMARY SPORT
                  </label>
                  <select
                    value={sport}
                    onChange={(e) => setSport(e.target.value)}
                    className="w-full border border-white/15 bg-[#0B1222] px-3 py-2 text-xs text-white focus:border-[#E8B954] focus:outline-none"
                  >
                    {REGISTRATION_SPORTS.map((sp) => (
                      <option key={sp} value={sp}>
                        {sp}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-mono-tabular mb-1 block text-[10px] tracking-[0.15em] text-slate-400">
                    ENTRY FORMAT
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['Team', 'Solo'] as const).map((et) => (
                      <button
                        key={et}
                        type="button"
                        onClick={() => setEntryType(et)}
                        className={`font-mono-tabular border py-2 text-xs font-semibold transition ${
                          entryType === et
                            ? 'border-[#E8B954] bg-[#E8B954]/20 text-[#FFE5A3]'
                            : 'border-white/15 bg-[#0B1222] text-slate-400 hover:text-white'
                        }`}
                      >
                        {et}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}

            <button
              type="submit"
              className="font-mono-tabular flex w-full items-center justify-center gap-2 bg-[#E8B954] px-4 py-2.5 text-xs font-bold tracking-[0.16em] text-[#080B12] transition hover:bg-[#f6cf78]"
            >
              <UserCheck className="h-4 w-4" />
              <span>{pass ? 'UPDATE DIGITAL PASS' : 'GENERATE PASS & CLAIM +100 PTS'}</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
