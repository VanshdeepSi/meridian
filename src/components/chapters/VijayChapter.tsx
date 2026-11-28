import React, { useEffect, useMemo, useState } from 'react';
import { GOODIES_CATALOG, TORCHBEARERS } from '../../data/urjaData';
import { useUrja } from '../../context/UrjaStore';

type VijayTab = 'predict' | 'checkin' | 'points' | 'goodies' | 'app';

interface VijayChapterProps {
  requestedTab?: VijayTab;
}

function formatCountdown(totalSec: number): string {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function createDemoPhotoDataUrl(venueName: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 240;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const grad = ctx.createLinearGradient(0, 0, 480, 240);
  grad.addColorStop(0, '#090D16');
  grad.addColorStop(1, '#17253B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 480, 240);
  ctx.strokeStyle = '#E2C074';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 456, 216);
  ctx.fillStyle = '#E2C074';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('URJA 2027 · MATCHDAY PROOF', 28, 56);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '16px monospace';
  ctx.fillText(venueName.toUpperCase(), 28, 96);
  ctx.fillStyle = '#38BDF8';
  ctx.font = '13px monospace';
  ctx.fillText('TIET PATIALA · 30.3564 N, 76.3647 E', 28, 134);
  ctx.fillStyle = '#10B981';
  ctx.fillText('STAMP: VERIFIED FAN CAPTURE', 28, 178);
  return canvas.toDataURL('image/png');
}

export const VijayChapter: React.FC<VijayChapterProps> = ({ requestedTab }) => {
  const {
    pass,
    points,
    transactions,
    matches,
    predictions,
    checkIns,
    vouchers,
    leaderboard,
    userRank,
    hitRate,
    lockPrediction,
    simulateFeaturedFinal,
    verifyVenueCheckIn,
    redeemGoodie,
    resetDemoState,
  } = useUrja();

  const [tab, setTab] = useState<VijayTab>(requestedTab ?? 'predict');
  const [predFilter, setPredFilter] = useState<'OPEN' | 'LIVE' | 'SETTLED'>('OPEN');

  useEffect(() => {
    if (requestedTab) setTab(requestedTab);
  }, [requestedTab]);

  const [drafts, setDrafts] = useState<
    Record<string, { winner: string; mvp?: string; margin?: string }>
  >({});

  const liveVenueMatches = useMemo(
    () => matches.filter((m) => m.status === 'LIVE' || m.checkInEligible),
    [matches]
  );
  const [selectedCheckInId, setSelectedCheckInId] = useState<string>(
    liveVenueMatches[0]?.id ?? 'match-live-football'
  );
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [lbFilter, setLbFilter] = useState<'ALL' | 'COLLEGE'>('ALL');
  const [jerseySize, setJerseySize] = useState<'S' | 'M' | 'L' | 'XL'>('L');
  const [appSubTab, setAppSubTab] = useState<'pass' | 'live' | 'predict' | 'vault'>('pass');

  const openMatches = useMemo(() => matches.filter((m) => m.status === 'OPEN'), [matches]);
  const liveLockedMatches = useMemo(() => matches.filter((m) => m.status === 'LIVE'), [matches]);
  const settledMatches = useMemo(() => matches.filter((m) => m.status === 'COMPLETED'), [matches]);

  const userCollege = pass?.college ?? 'TIET Patiala';
  const displayedLeaderboard = useMemo(() => {
    if (lbFilter === 'ALL') return leaderboard;
    return leaderboard.filter((row) => row.college === userCollege);
  }, [leaderboard, lbFilter, userCollege]);

  const selectedVenueMatch =
    liveVenueMatches.find((m) => m.id === selectedCheckInId) ?? liveVenueMatches[0];

  const handleRealGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('30.3564°N, 76.3647°E · TIET Lock (14m)');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsStatus(
          `${pos.coords.latitude.toFixed(4)}°N, ${pos.coords.longitude.toFixed(4)}°E · Verified (±${Math.round(pos.coords.accuracy)}m)`
        );
      },
      () => {
        setGpsStatus('GPS permission denied — use Simulate TIET GPS Lock below.');
      },
      { timeout: 4500 }
    );
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <article
      id="chapter-vijay"
      className="rounded-[2px] border border-[#E2C074]/25 bg-[#090B10]/92 text-[#F1F5F9] shadow-[0_18px_50px_rgba(0,0,0,0.55)] backdrop-blur-[22px]"
    >
      {/* Sticky Architectural Chapter Header */}
      <div className="sticky top-14 z-20 flex items-center justify-between border-b border-[#E2C074]/20 bg-[#090B10]/95 px-6 py-3 backdrop-blur-md">
        <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.2em] text-[#E2C074]">
          04 · VIJAY — THE FUTURE
        </span>
        <span className="font-mono-tabular text-[10px] tracking-[0.14em] text-[#38BDF8]">
          {points} PTS · RANK #{userRank}
        </span>
      </div>

      <div className="space-y-7 p-6 sm:p-7">
        {/* Editorial Intro */}
        <header className="space-y-2.5 border-b border-[#E2C074]/20 pb-5">
          <p className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#E2C074]">
            CHAPTER IV · STARLIT SKY-ARENA &amp; CHAMPIONS VAULT
          </p>
          <h2 className="font-clash text-2xl font-bold leading-tight tracking-wide text-[#F1F5F9] sm:text-[28px]">
            Predict, Verify, and Claim the Crest.
          </h2>
          <p className="font-satoshi text-[13px] leading-relaxed text-slate-300">
            Lock pre-match forecasts, verify venue attendance with GPS and matchday photography, climb the inter-college leaderboard, and redeem official URJA &apos;27 gear.
          </p>
        </header>

        {/* Next-Gen Torchbearers Strip */}
        <section className="space-y-2.5">
          <div className="font-mono-tabular text-[9px] tracking-[0.2em] text-[#E2C074]">
            NEXT-GEN TORCHBEARERS
          </div>
          <div className="editorial-scroll flex gap-2 overflow-x-auto pb-1.5">
            {TORCHBEARERS.map((tb) => (
              <div
                key={tb.id}
                className="min-w-[165px] shrink-0 rounded-[2px] border border-[#E2C074]/20 bg-white/[0.03] p-2.5"
              >
                <div className="font-mono-tabular text-[9px] text-[#E2C074]">{tb.stat}</div>
                <div className="font-satoshi mt-0.5 text-xs font-semibold text-white">
                  {tb.name}
                </div>
                <div className="font-satoshi text-[10px] text-slate-400">{tb.discipline}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Main 5-Tab VIJAY Navigation */}
        <section id="section-vijay-points" className="space-y-4 border-t border-[#E2C074]/20 pt-5">
          <div className="grid grid-cols-5 gap-1 border-b border-white/10 pb-3">
            {[
              { id: 'predict', label: 'PREDICT' },
              { id: 'checkin', label: 'CHECK-IN' },
              { id: 'points', label: 'LEDGER' },
              { id: 'goodies', label: 'VAULT' },
              { id: 'app', label: 'APP' },
            ].map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id as VijayTab)}
                  className={`font-mono-tabular rounded-[2px] border py-2 text-[9px] font-semibold tracking-[0.12em] transition ${
                    active
                      ? 'border-[#E2C074] bg-[#E2C074] text-[#090B10]'
                      : 'border-white/12 bg-white/[0.03] text-slate-300 hover:border-[#E2C074]/45'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* 01. MATCH PREDICTIONS ENGINE */}
          {tab === 'predict' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-1.5">
                {(['OPEN', 'LIVE', 'SETTLED'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setPredFilter(f)}
                    className={`font-mono-tabular rounded-[2px] border py-1.5 text-[9px] font-semibold tracking-[0.14em] transition ${
                      predFilter === f
                        ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                        : 'border-white/12 bg-white/[0.03] text-slate-400'
                    }`}
                  >
                    {f === 'OPEN'
                      ? `OPEN (${openMatches.length})`
                      : f === 'LIVE'
                      ? `LOCKED (${liveLockedMatches.length})`
                      : `SETTLED (${settledMatches.length})`}
                  </button>
                ))}
              </div>

              {predFilter === 'OPEN' &&
                openMatches.map((m) => {
                  const locked = predictions[m.id];
                  const draft = drafts[m.id] ?? { winner: m.teamA };

                  return (
                    <div
                      key={m.id}
                      className="space-y-3 rounded-[2px] border border-[#E2C074]/25 bg-white/[0.03] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#E2C074]">
                          {m.sport.toUpperCase()} · {m.round}
                        </span>
                        <span className="font-mono-tabular text-[10px] text-[#38BDF8]">
                          T-{formatCountdown(m.kickoffSeconds)}
                        </span>
                      </div>

                      <div className="font-clash text-sm font-bold text-white">
                        {m.teamA} vs {m.teamB}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {[m.teamA, m.teamB].map((team) => {
                          const selected = (locked?.winner ?? draft.winner) === team;
                          return (
                            <button
                              key={team}
                              type="button"
                              disabled={Boolean(locked)}
                              onClick={() =>
                                setDrafts((prev) => ({
                                  ...prev,
                                  [m.id]: { ...draft, winner: team },
                                }))
                              }
                              className={`font-satoshi rounded-[2px] border px-2.5 py-2 text-xs font-semibold transition ${
                                selected
                                  ? 'border-[#E2C074] bg-[#E2C074]/18 text-[#E2C074]'
                                  : 'border-white/12 bg-white/[0.03] text-slate-300 hover:border-white/30'
                              }`}
                            >
                              {team} (+50)
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <select
                          disabled={Boolean(locked)}
                          value={locked?.mvp ?? draft.mvp ?? ''}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [m.id]: { ...draft, mvp: e.target.value || undefined },
                            }))
                          }
                          className="font-mono-tabular rounded-[2px] border border-white/15 bg-[#090B10] px-2 py-1.5 text-[10px] text-slate-200"
                        >
                          <option value="">BONUS MVP (+30)</option>
                          {m.mvpOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>

                        <select
                          disabled={Boolean(locked)}
                          value={locked?.margin ?? draft.margin ?? ''}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [m.id]: { ...draft, margin: e.target.value || undefined },
                            }))
                          }
                          className="font-mono-tabular rounded-[2px] border border-white/15 bg-[#090B10] px-2 py-1.5 text-[10px] text-slate-200"
                        >
                          <option value="">MARGIN (+40)</option>
                          {m.marginOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      {!locked ? (
                        <button
                          type="button"
                          onClick={() =>
                            lockPrediction(m.id, draft.winner, draft.mvp, draft.margin)
                          }
                          className="arch-btn font-mono-tabular flex w-full items-center justify-between border border-[#E2C074] bg-[#E2C074] px-3.5 py-2 text-[10px] font-semibold tracking-[0.16em] text-[#090B10] hover:bg-[#f2d488]"
                        >
                          <span>LOCK PREDICTION</span>
                          <span>↗</span>
                        </button>
                      ) : (
                        <div className="space-y-2">
                          <div className="font-mono-tabular rounded-[2px] border border-emerald-400/40 bg-emerald-500/10 px-3 py-1.5 text-[10px] text-emerald-300">
                            LOCKED: {locked.winner}
                            {locked.mvp ? ` · ${locked.mvp}` : ''}
                            {locked.margin ? ` · ${locked.margin}` : ''}
                          </div>
                          {m.isFeatured && (
                            <button
                              type="button"
                              onClick={simulateFeaturedFinal}
                              className="arch-btn font-mono-tabular flex w-full items-center justify-between border border-[#38BDF8] bg-[#38BDF8]/15 px-3.5 py-2 text-[10px] font-semibold tracking-[0.14em] text-[#38BDF8] hover:bg-[#38BDF8] hover:text-[#090B10]"
                            >
                              <span>[ SIMULATE FINAL RESULT ]</span>
                              <span>↗</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

              {predFilter === 'LIVE' &&
                liveLockedMatches.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-[2px] border border-white/12 bg-white/[0.03] p-3.5"
                  >
                    <div>
                      <div className="font-mono-tabular text-[9px] text-[#EF4444]">
                        {m.sport.toUpperCase()} · {m.clockText}
                      </div>
                      <div className="font-satoshi mt-0.5 text-xs font-semibold text-white">
                        {m.teamA} {m.scoreA} – {m.scoreB} {m.teamB}
                      </div>
                    </div>
                    <span className="font-mono-tabular rounded-[2px] border border-white/20 px-2 py-1 text-[9px] text-slate-300">
                      PREDICTIONS LOCKED AT START
                    </span>
                  </div>
                ))}

              {predFilter === 'SETTLED' &&
                settledMatches.map((m) => {
                  const p = predictions[m.id];
                  return (
                    <div
                      key={m.id}
                      className="rounded-[2px] border border-white/12 bg-white/[0.03] p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tabular text-[9px] text-emerald-400">
                          SETTLED · WINNER: {m.winner}
                        </span>
                        {p && (
                          <span className="font-mono-tabular text-[10px] font-bold text-[#E2C074]">
                            +{p.earned} PTS
                          </span>
                        )}
                      </div>
                      <div className="font-satoshi mt-1 text-xs font-semibold text-white">
                        {m.teamA} {m.scoreA} – {m.scoreB} {m.teamB}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          {/* 02. VENUE ATTENDANCE CHECK-IN (GPS + PHOTO) */}
          {tab === 'checkin' && (
            <div className="space-y-4">
              <div>
                <label className="font-mono-tabular mb-1.5 block text-[9px] tracking-[0.16em] text-[#E2C074]">
                  SELECT LIVE CAMPUS VENUE
                </label>
                <select
                  value={selectedCheckInId}
                  onChange={(e) => setSelectedCheckInId(e.target.value)}
                  className="font-satoshi w-full rounded-[2px] border border-white/20 bg-[#0D1119] px-3 py-2 text-xs text-white"
                >
                  {liveVenueMatches.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.venue} — {m.sport} ({m.shortA} vs {m.shortB})
                    </option>
                  ))}
                </select>
              </div>

              {/* Step 1: GPS */}
              <div className="space-y-2 rounded-[2px] border border-white/15 bg-white/[0.03] p-3.5">
                <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#38BDF8]">
                  STEP 01 · VERIFY TIET GROUND GPS
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleRealGps}
                    className="font-mono-tabular rounded-[2px] border border-white/20 bg-white/5 px-3 py-2 text-[10px] text-white hover:border-white/45"
                  >
                    USE DEVICE GPS
                  </button>
                  <button
                    type="button"
                    onClick={() => setGpsStatus('30.3564°N, 76.3647°E · TIET LOCK (14M)')}
                    className="font-mono-tabular rounded-[2px] border border-[#38BDF8]/50 bg-[#38BDF8]/15 px-3 py-2 text-[10px] font-semibold text-[#38BDF8] hover:bg-[#38BDF8] hover:text-[#090B10]"
                  >
                    [ SIMULATE TIET GPS LOCK · 14M ]
                  </button>
                </div>
                {gpsStatus && (
                  <div className="font-mono-tabular text-[10px] text-emerald-300">{gpsStatus}</div>
                )}
              </div>

              {/* Step 2: Matchday Photo */}
              <div className="space-y-2 rounded-[2px] border border-white/15 bg-white/[0.03] p-3.5">
                <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#E2C074]">
                  STEP 02 · MATCHDAY PHOTO PROOF
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className="font-mono-tabular cursor-pointer rounded-[2px] border border-white/20 bg-white/5 px-3 py-2 text-center text-[10px] text-white hover:border-white/45">
                    UPLOAD / CAMERA
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoPreview(
                        createDemoPhotoDataUrl(selectedVenueMatch?.venue ?? 'TIET Arena')
                      )
                    }
                    className="font-mono-tabular rounded-[2px] border border-[#E2C074]/50 bg-[#E2C074]/15 px-3 py-2 text-[10px] font-semibold text-[#E2C074] hover:bg-[#E2C074] hover:text-[#090B10]"
                  >
                    [ USE SAMPLE MATCHDAY PHOTO ]
                  </button>
                </div>
                {photoPreview && (
                  <img
                    src={photoPreview}
                    alt="Matchday Proof Preview"
                    className="mt-2 h-28 w-full rounded-[2px] border border-white/15 object-cover"
                  />
                )}
              </div>

              {selectedVenueMatch && (
                <button
                  type="button"
                  disabled={!gpsStatus || !photoPreview || Boolean(checkIns[selectedVenueMatch.id])}
                  onClick={() =>
                    verifyVenueCheckIn(
                      selectedVenueMatch.id,
                      gpsStatus ?? '',
                      photoPreview ?? ''
                    )
                  }
                  className="arch-btn font-mono-tabular flex w-full items-center justify-between border border-[#E2C074] bg-[#E2C074] px-4 py-2.5 text-[10px] font-semibold tracking-[0.15em] text-[#090B10] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>
                    {checkIns[selectedVenueMatch.id]
                      ? 'ALREADY CHECKED IN AT THIS VENUE'
                      : '[ VERIFY & CLAIM +75 PTS ]'}
                  </span>
                  <span>↗</span>
                </button>
              )}
            </div>
          )}

          {/* 03. PERSONAL POINTS LEDGER & LEADERBOARD */}
          {tab === 'points' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-[2px] border border-[#E2C074]/25 bg-white/[0.03] p-3 text-center">
                  <div className="font-clash text-xl font-bold text-[#E2C074]">{points}</div>
                  <div className="font-mono-tabular text-[9px] text-slate-400">TOTAL PTS</div>
                </div>
                <div className="rounded-[2px] border border-white/12 bg-white/[0.03] p-3 text-center">
                  <div className="font-clash text-xl font-bold text-white">#{userRank}</div>
                  <div className="font-mono-tabular text-[9px] text-slate-400">LIVE RANK</div>
                </div>
                <div className="rounded-[2px] border border-white/12 bg-white/[0.03] p-3 text-center">
                  <div className="font-clash text-xl font-bold text-[#38BDF8]">{hitRate}%</div>
                  <div className="font-mono-tabular text-[9px] text-slate-400">HIT RATE</div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#E2C074]">
                  INTER-COLLEGE LEADERBOARD
                </span>
                <div className="flex gap-1">
                  {(['ALL', 'COLLEGE'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setLbFilter(f)}
                      className={`font-mono-tabular rounded-[2px] border px-2 py-1 text-[9px] ${
                        lbFilter === f
                          ? 'border-[#E2C074] bg-[#E2C074]/20 text-[#E2C074]'
                          : 'border-white/15 text-slate-400'
                      }`}
                    >
                      {f === 'ALL' ? 'ALL COLLEGES' : 'MY COLLEGE'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                {displayedLeaderboard.map((row, idx) => (
                  <div
                    key={row.id}
                    className={`flex items-center justify-between rounded-[2px] border px-3 py-2 text-xs ${
                      row.isUser
                        ? 'border-[#E2C074]/60 bg-[#E2C074]/12 font-semibold text-white'
                        : 'border-white/10 bg-white/[0.02] text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-tabular text-[10px] text-[#E2C074]">
                        #{idx + 1}
                      </span>
                      <div>
                        <div className="font-satoshi">{row.name}</div>
                        <div className="font-mono-tabular text-[9px] text-slate-400">
                          {row.college} · {row.accuracy}%
                        </div>
                      </div>
                    </div>
                    <span className="font-mono-tabular font-bold text-[#E2C074]">
                      {row.points} PTS
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 border-t border-white/12 pt-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tabular text-[9px] tracking-[0.16em] text-slate-400">
                    RECENT LEDGER
                  </span>
                  <button
                    type="button"
                    onClick={resetDemoState}
                    className="font-mono-tabular text-[9px] text-slate-400 hover:text-white"
                  >
                    RESET DEMO
                  </button>
                </div>
                {transactions.slice(0, 5).map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between text-[11px] text-slate-300"
                  >
                    <span className="font-satoshi truncate pr-2">{tx.title}</span>
                    <span
                      className={`font-mono-tabular shrink-0 ${
                        tx.delta >= 0 ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {tx.delta >= 0 ? `+${tx.delta}` : tx.delta}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 04. GOODIES REDEMPTION VAULT */}
          {tab === 'goodies' && (
            <div className="space-y-3">
              {vouchers.length > 0 && (
                <div className="space-y-1.5 rounded-[2px] border border-emerald-400/40 bg-emerald-500/10 p-3">
                  <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-emerald-300">
                    ISSUED PICKUP VOUCHERS
                  </div>
                  {vouchers.map((v) => (
                    <div
                      key={v.code}
                      className="font-mono-tabular flex items-center justify-between text-[10px] text-white"
                    >
                      <span>{v.itemName}</span>
                      <span className="text-[#E2C074]">{v.code}</span>
                    </div>
                  ))}
                </div>
              )}

              {GOODIES_CATALOG.map((item) => {
                const canAfford = points >= item.cost;
                return (
                  <div
                    key={item.id}
                    className="rounded-[2px] border border-white/14 bg-white/[0.03] p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tabular text-[9px] tracking-[0.15em] text-[#E2C074]">
                        {item.tag} · {item.stock}
                      </span>
                      <span className="font-mono-tabular text-xs font-bold text-[#E2C074]">
                        {item.cost} PTS
                      </span>
                    </div>
                    <div className="font-clash mt-1 text-sm font-bold text-white">{item.name}</div>
                    <p className="font-satoshi mt-1 text-xs text-slate-400">{item.description}</p>

                    {item.id === 'goodie-jersey' && (
                      <div className="mt-2.5 flex gap-1.5">
                        {(['S', 'M', 'L', 'XL'] as const).map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setJerseySize(sz)}
                            className={`font-mono-tabular rounded-[2px] border px-2 py-0.5 text-[9px] ${
                              jerseySize === sz
                                ? 'border-[#E2C074] bg-[#E2C074] text-[#090B10]'
                                : 'border-white/15 text-slate-300'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() =>
                        redeemGoodie(
                          item.id,
                          item.id === 'goodie-jersey' ? jerseySize : undefined
                        )
                      }
                      className="arch-btn font-mono-tabular mt-3 flex w-full items-center justify-between border border-[#E2C074]/70 bg-[#E2C074]/15 px-3 py-2 text-[10px] font-semibold tracking-[0.14em] text-[#E2C074] hover:bg-[#E2C074] hover:text-[#090B10] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <span>{canAfford ? 'REDEEM VOUCHER' : `NEED ${item.cost - points} MORE PTS`}</span>
                      <span>↗</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* 05. COMPANION MOBILE APP PREVIEW */}
          {tab === 'app' && (
            <div className="flex justify-center py-2">
              <div className="w-[270px] rounded-[6px] border-2 border-[#E2C074]/45 bg-[#06080D] p-3 shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#E2C074]">
                    URJA &apos;27 COMPANION
                  </span>
                  <span className="font-mono-tabular text-[9px] text-[#38BDF8]">{points} PTS</span>
                </div>

                <div className="grid grid-cols-4 gap-1 py-2">
                  {(['pass', 'live', 'predict', 'vault'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setAppSubTab(st)}
                      className={`font-mono-tabular rounded-[2px] py-1 text-[8px] font-semibold uppercase ${
                        appSubTab === st
                          ? 'bg-[#E2C074] text-[#090B10]'
                          : 'bg-white/5 text-slate-400'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <div className="min-h-[160px] rounded-[2px] border border-white/10 bg-white/[0.03] p-3">
                  {appSubTab === 'pass' && (
                    <div className="space-y-1.5">
                      <div className="font-mono-tabular text-[9px] text-[#E2C074]">
                        DIGITAL CREDENTIAL
                      </div>
                      <div className="font-clash text-sm font-bold text-white">
                        {pass ? pass.name : 'Unregistered Guest'}
                      </div>
                      <div className="font-mono-tabular text-[10px] text-slate-400">
                        {pass ? `${pass.id} · ${pass.college}` : 'Claim Pass in Chapter 01'}
                      </div>
                    </div>
                  )}
                  {appSubTab === 'live' && (
                    <div className="space-y-2">
                      <div className="font-mono-tabular text-[9px] text-[#EF4444]">LIVE FEED</div>
                      {liveLockedMatches.slice(0, 2).map((m) => (
                        <div key={m.id} className="border-b border-white/10 pb-1.5 text-[10px]">
                          <div className="text-white">
                            {m.shortA} {m.scoreA}–{m.scoreB} {m.shortB}
                          </div>
                          <div className="font-mono-tabular text-[8px] text-slate-400">
                            {m.sport} · {m.clockText}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {appSubTab === 'predict' && (
                    <div className="space-y-1.5 text-[10px]">
                      <div className="font-mono-tabular text-[9px] text-[#38BDF8]">
                        ACTIVE PICKS ({Object.keys(predictions).length})
                      </div>
                      <div className="text-slate-300">Hit Rate: {hitRate}%</div>
                      <div className="text-slate-400">Rank #{userRank} across 6 colleges</div>
                    </div>
                  )}
                  {appSubTab === 'vault' && (
                    <div className="space-y-1.5 text-[10px]">
                      <div className="font-mono-tabular text-[9px] text-[#E2C074]">
                        VOUCHERS ({vouchers.length})
                      </div>
                      {vouchers.length === 0 ? (
                        <div className="text-slate-400">Redeem gear with earned PTS.</div>
                      ) : (
                        vouchers.map((v) => (
                          <div key={v.code} className="font-mono-tabular text-[9px] text-emerald-300">
                            {v.code} · {v.itemName}
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </article>
  );
};
