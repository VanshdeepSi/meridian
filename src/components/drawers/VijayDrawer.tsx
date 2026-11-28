import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Crown,
  Gift,
  Lock,
  MapPin,
  Navigation,
  RotateCcw,
  Smartphone,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { GOODIES_CATALOG, TORCHBEARERS } from '../../data/urjaData';
import { useUrja } from '../../context/UrjaStore';

interface VijayDrawerProps {
  initialTab?: string;
}

type VijayTab = 'predict' | 'checkin' | 'points' | 'goodies' | 'app';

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
  grad.addColorStop(0, '#0C172B');
  grad.addColorStop(1, '#1A2D42');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 480, 240);
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 456, 216);
  ctx.fillStyle = '#E8B954';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('URJA 2027 · MATCHDAY PROOF', 28, 56);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '16px monospace';
  ctx.fillText(venueName.toUpperCase(), 28, 96);
  ctx.fillStyle = '#7DD3FC';
  ctx.font = '13px monospace';
  ctx.fillText('TIET PATIALA · 30.3564 N, 76.3647 E', 28, 134);
  ctx.fillStyle = '#34D399';
  ctx.fillText('STAMP: VERIFIED FAN CAPTURE', 28, 178);
  return canvas.toDataURL('image/png');
}

export const VijayDrawer: React.FC<VijayDrawerProps> = ({ initialTab }) => {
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

  const resolvedInitial: VijayTab =
    initialTab === 'points'
      ? 'points'
      : initialTab === 'checkin'
      ? 'checkin'
      : initialTab === 'goodies'
      ? 'goodies'
      : initialTab === 'app'
      ? 'app'
      : 'predict';

  const [tab, setTab] = useState<VijayTab>(resolvedInitial);
  const [predFilter, setPredFilter] = useState<'OPEN' | 'LIVE' | 'SETTLED'>('OPEN');

  useEffect(() => {
    if (initialTab) setTab(resolvedInitial);
  }, [initialTab, resolvedInitial]);

  // Local draft selections per open match before locking
  const [drafts, setDrafts] = useState<
    Record<string, { winner: string; mvp?: string; margin?: string }>
  >({});

  // Venue check-in state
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
  const [appSubTab, setAppSubTab] = useState<'pass' | 'live' | 'predict' | 'checkin'>('pass');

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
      setGpsStatus('30.3564°N, 76.3647°E · TIET Lock (15m)');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsStatus(
          `${pos.coords.latitude.toFixed(4)}°N, ${pos.coords.longitude.toFixed(4)}°E · Verified (±${Math.round(pos.coords.accuracy)}m)`
        );
      },
      () => {
        setGpsStatus('GPS permission denied — use Simulate TIET Ground GPS Lock below.');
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
    <div className="space-y-4">
      {/* Next-Gen Torchbearers Strip */}
      <div className="border border-white/10 bg-black/35 p-3">
        <div className="font-mono-tabular mb-2 text-[9px] tracking-[0.2em] text-[#38BDF8]">
          NEXT-GEN TORCHBEARERS · VIJAY PANTHEON
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {TORCHBEARERS.map((tb) => (
            <div
              key={tb.id}
              className="min-w-[165px] shrink-0 border border-white/10 bg-white/[0.03] p-2.5"
            >
              <div className="font-mono-tabular text-[9px] text-[#E8B954]">{tb.stat}</div>
              <div className="mt-0.5 text-xs font-semibold text-white">{tb.name}</div>
              <div className="text-[10px] text-slate-400">{tb.discipline}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Main VIJAY Navigation */}
      <div className="grid grid-cols-5 gap-1 border-b border-white/10 pb-3">
        {[
          { id: 'predict', label: 'PREDICT', icon: Target },
          { id: 'checkin', label: 'CHECK-IN', icon: MapPin },
          { id: 'points', label: 'POINTS', icon: Crown },
          { id: 'goodies', label: 'GOODIES', icon: Gift },
          { id: 'app', label: 'APP', icon: Smartphone },
        ].map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as VijayTab)}
              className={`font-mono-tabular flex flex-col items-center justify-center gap-1 border py-2 text-[9px] font-semibold tracking-[0.1em] transition ${
                active
                  ? 'border-[#38BDF8] bg-[#38BDF8]/18 text-sky-200'
                  : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: MATCH PREDICTIONS ENGINE */}
      {tab === 'predict' && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-1.5">
            {(['OPEN', 'LIVE', 'SETTLED'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setPredFilter(f)}
                className={`font-mono-tabular border py-1.5 text-[10px] font-semibold tracking-[0.14em] transition ${
                  predFilter === f
                    ? 'border-[#E8B954] bg-[#E8B954] text-[#090C14]'
                    : 'border-white/15 bg-white/5 text-slate-300 hover:border-white/30'
                }`}
              >
                {f === 'LIVE' ? 'LIVE (LOCKED)' : f}
              </button>
            ))}
          </div>

          {predFilter === 'OPEN' && (
            <div className="space-y-3">
              {openMatches.length === 0 ? (
                <div className="border border-white/15 bg-black/30 p-4 text-center text-xs text-slate-300">
                  All scheduled matches have been settled! Switch to SETTLED to inspect payouts.
                </div>
              ) : (
                openMatches.map((m) => {
                  const locked = predictions[m.id];
                  const draft = drafts[m.id] ?? { winner: locked?.winner ?? '' };

                  return (
                    <div
                      key={m.id}
                      className={`border p-4 ${
                        m.isFeatured
                          ? 'border-[#E8B954]/55 bg-gradient-to-b from-[#17120A]/90 to-black/50'
                          : 'border-white/15 bg-black/35'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tabular text-[9px] tracking-[0.18em] text-[#E8B954]">
                          {m.sport.toUpperCase()} · {m.round}
                        </span>
                        <span className="font-mono-tabular border border-sky-400/35 bg-sky-400/10 px-2 py-0.5 text-[10px] text-sky-200">
                          {m.clockText} {formatCountdown(m.kickoffSeconds)}
                        </span>
                      </div>

                      <div className="font-syne mt-1.5 text-sm font-bold text-white">
                        {m.teamA} vs {m.teamB}
                      </div>
                      <div className="font-mono-tabular text-[10px] text-slate-400">{m.venue}</div>

                      {/* Winner Selection (+50 PTS) */}
                      <div className="mt-3">
                        <div className="font-mono-tabular mb-1.5 flex justify-between text-[10px] text-slate-300">
                          <span>1. PICK MATCH WINNER</span>
                          <span className="text-[#E8B954]">+50 PTS</span>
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
                                  setDrafts((p) => ({ ...p, [m.id]: { ...draft, winner: team } }))
                                }
                                className={`border px-2.5 py-2 text-xs font-semibold transition ${
                                  selected
                                    ? 'border-[#E8B954] bg-[#E8B954]/20 text-[#FFE5A3]'
                                    : 'border-white/15 bg-white/5 text-slate-200 hover:border-white/35'
                                }`}
                              >
                                {team}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Optional Bonus Picks: MVP (+30) & Margin (+40) */}
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div>
                          <div className="font-mono-tabular mb-1 flex justify-between text-[9px] text-slate-400">
                            <span>BONUS: TOP MVP</span>
                            <span className="text-[#38BDF8]">+30 PTS</span>
                          </div>
                          <select
                            disabled={Boolean(locked)}
                            value={locked?.mvp ?? draft.mvp ?? ''}
                            onChange={(e) =>
                              setDrafts((p) => ({
                                ...p,
                                [m.id]: { ...draft, mvp: e.target.value || undefined },
                              }))
                            }
                            className="w-full border border-white/15 bg-[#0A1120] px-2 py-1.5 text-[11px] text-white"
                          >
                            <option value="">Optional MVP pick...</option>
                            {m.mvpOptions.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <div className="font-mono-tabular mb-1 flex justify-between text-[9px] text-slate-400">
                            <span>BONUS: WIN MARGIN</span>
                            <span className="text-[#38BDF8]">+40 PTS</span>
                          </div>
                          <select
                            disabled={Boolean(locked)}
                            value={locked?.margin ?? draft.margin ?? ''}
                            onChange={(e) =>
                              setDrafts((p) => ({
                                ...p,
                                [m.id]: { ...draft, margin: e.target.value || undefined },
                              }))
                            }
                            className="w-full border border-white/15 bg-[#0A1120] px-2 py-1.5 text-[11px] text-white"
                          >
                            <option value="">Optional margin pick...</option>
                            {m.marginOptions.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Lock Prediction or Locked Badge + Pitch Demo Simulation */}
                      <div className="mt-3 flex flex-col gap-2">
                        {locked ? (
                          <div className="font-mono-tabular flex items-center justify-between border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-[10px] text-emerald-200">
                            <span className="flex items-center gap-1.5">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              LOCKED · {locked.winner}
                              {locked.mvp ? ` · MVP: ${locked.mvp}` : ''}
                            </span>
                            <span>{locked.lockedAt}</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={!draft.winner}
                            onClick={() =>
                              lockPrediction(m.id, draft.winner, draft.mvp, draft.margin)
                            }
                            className="font-mono-tabular w-full bg-[#38BDF8] px-3 py-2 text-xs font-bold tracking-[0.14em] text-[#070B14] transition hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            LOCK PREDICTION
                          </button>
                        )}

                        {m.isFeatured && (
                          <button
                            type="button"
                            onClick={simulateFeaturedFinal}
                            className="font-mono-tabular flex w-full items-center justify-center gap-1.5 border border-[#E8B954] bg-[#E8B954]/15 px-3 py-2 text-[11px] font-bold tracking-[0.15em] text-[#FFE4A0] transition hover:bg-[#E8B954] hover:text-[#070B14]"
                          >
                            <Zap className="h-3.5 w-3.5" />
                            <span>SIMULATE FINAL RESULT (PITCH DEMO)</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {predFilter === 'LIVE' && (
            <div className="space-y-2">
              {liveLockedMatches.map((m) => (
                <div key={m.id} className="border border-white/15 bg-black/35 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tabular text-[9px] text-[#FF5E3A]">
                      {m.sport.toUpperCase()} · {m.clockText}
                    </span>
                    <span className="font-mono-tabular flex items-center gap-1 border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 text-[9px] text-amber-200">
                      <Lock className="h-3 w-3" /> PREDICTIONS LOCKED AT KICKOFF
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">
                      {m.teamA} vs {m.teamB}
                    </span>
                    <span className="font-mono-tabular text-sm font-bold text-white">
                      {m.scoreA} – {m.scoreB}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {predFilter === 'SETTLED' && (
            <div className="space-y-2">
              {settledMatches.map((m) => {
                const pick = predictions[m.id];
                return (
                  <div key={m.id} className="border border-white/15 bg-black/35 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tabular text-[9px] text-emerald-300">
                        {m.sport.toUpperCase()} · {m.clockText}
                      </span>
                      <span className="font-mono-tabular text-[10px] font-bold text-[#E8B954]">
                        WINNER: {m.winner}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">
                        {m.teamA} vs {m.teamB}
                      </span>
                      <span className="font-mono-tabular text-sm font-bold text-white">
                        {m.scoreA} – {m.scoreB}
                      </span>
                    </div>
                    {pick && (
                      <div className="font-mono-tabular mt-2 border-t border-white/10 pt-2 text-[10px] text-sky-200">
                        YOUR PICK: {pick.winner} · PAYOUT: +{pick.earned} PTS
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: VENUE ATTENDANCE CHECK-IN */}
      {tab === 'checkin' && selectedVenueMatch && (
        <div className="space-y-4">
          <div className="border border-white/15 bg-black/35 p-4">
            <div className="font-mono-tabular text-[10px] tracking-[0.18em] text-[#38BDF8]">
              VENUE ATTENDANCE CHECK-IN · +75 PTS PER MATCH
            </div>

            <div className="mt-3">
              <label className="font-mono-tabular mb-1 block text-[10px] text-slate-400">
                SELECT LIVE CAMPUS MATCH
              </label>
              <select
                value={selectedVenueMatch.id}
                onChange={(e) => setSelectedCheckInId(e.target.value)}
                className="w-full border border-white/15 bg-[#0A1120] px-3 py-2 text-xs text-white"
              >
                {liveVenueMatches.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.venue} — {m.shortA} vs {m.shortB} ({m.clockText})
                    {checkIns[m.id] ? ' [VERIFIED]' : ''}
                  </option>
                ))}
              </select>
            </div>

            {checkIns[selectedVenueMatch.id] ? (
              <div className="mt-4 border border-emerald-400/40 bg-emerald-500/10 p-3">
                <div className="font-mono-tabular flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" /> CHECKED IN · +75 PTS CREDITED
                </div>
                <div className="font-mono-tabular mt-1 text-[10px] text-slate-300">
                  {checkIns[selectedVenueMatch.id].coordsLabel} ·{' '}
                  {checkIns[selectedVenueMatch.id].verifiedAt}
                </div>
                {checkIns[selectedVenueMatch.id].photoPreview && (
                  <img
                    src={checkIns[selectedVenueMatch.id].photoPreview}
                    alt="Verified matchday check-in"
                    className="mt-2 h-24 w-full border border-white/15 object-cover"
                  />
                )}
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {/* Step 1: GPS Verification */}
                <div className="border border-white/10 bg-white/[0.03] p-3">
                  <div className="font-mono-tabular text-[10px] font-semibold text-white">
                    STEP 1 · VERIFY GROUND GPS
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleRealGps}
                      className="font-mono-tabular flex items-center gap-1.5 border border-white/20 bg-white/5 px-3 py-1.5 text-[10px] text-slate-200 hover:border-white/40"
                    >
                      <Navigation className="h-3 w-3" />
                      <span>Use Live GPS</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setGpsStatus('30.3564°N, 76.3647°E · TIET Ground Lock · 15m')
                      }
                      className="font-mono-tabular border border-[#38BDF8]/50 bg-[#38BDF8]/15 px-3 py-1.5 text-[10px] font-semibold text-sky-200 hover:bg-[#38BDF8]/25"
                    >
                      Simulate TIET Ground GPS Lock · 15m
                    </button>
                  </div>
                  {gpsStatus && (
                    <div className="font-mono-tabular mt-2 text-[10px] text-emerald-300">
                      {gpsStatus}
                    </div>
                  )}
                </div>

                {/* Step 2: Matchday Photo */}
                <div className="border border-white/10 bg-white/[0.03] p-3">
                  <div className="font-mono-tabular text-[10px] font-semibold text-white">
                    STEP 2 · MATCHDAY STADIUM PHOTO
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <label className="font-mono-tabular flex cursor-pointer items-center gap-1.5 border border-white/20 bg-white/5 px-3 py-1.5 text-[10px] text-slate-200 hover:border-white/40">
                      <Camera className="h-3 w-3" />
                      <span>Upload / Camera</span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setPhotoPreview(createDemoPhotoDataUrl(selectedVenueMatch.venue))
                      }
                      className="font-mono-tabular border border-[#E8B954]/50 bg-[#E8B954]/15 px-3 py-1.5 text-[10px] font-semibold text-amber-200 hover:bg-[#E8B954]/25"
                    >
                      Attach Demo Matchday Photo
                    </button>
                  </div>
                  {photoPreview && (
                    <img
                      src={photoPreview}
                      alt="Matchday capture preview"
                      className="mt-2 h-24 w-full border border-white/15 object-cover"
                    />
                  )}
                </div>

                <button
                  type="button"
                  disabled={!gpsStatus || !photoPreview || gpsStatus.startsWith('GPS permission')}
                  onClick={() => {
                    if (gpsStatus && photoPreview) {
                      const ok = verifyVenueCheckIn(
                        selectedVenueMatch.id,
                        gpsStatus,
                        photoPreview
                      );
                      if (ok) {
                        setGpsStatus(null);
                        setPhotoPreview(null);
                      }
                    }
                  }}
                  className="font-mono-tabular w-full bg-[#38BDF8] px-4 py-2.5 text-xs font-bold tracking-[0.15em] text-[#070B14] transition hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  VERIFY &amp; CLAIM +75 PTS
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: PERSONAL POINTS TABLE & LIVE LEADERBOARD */}
      {tab === 'points' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            <div className="border border-[#E8B954]/40 bg-[#E8B954]/10 p-3 text-center">
              <div className="font-mono-tabular text-xl font-bold text-[#E8B954]">{points}</div>
              <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-slate-300">
                TOTAL PTS
              </div>
            </div>
            <div className="border border-white/15 bg-black/35 p-3 text-center">
              <div className="font-mono-tabular text-xl font-bold text-white">#{userRank}</div>
              <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-slate-300">
                LIVE RANK
              </div>
            </div>
            <div className="border border-white/15 bg-black/35 p-3 text-center">
              <div className="font-mono-tabular text-xl font-bold text-sky-300">{hitRate}%</div>
              <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-slate-300">
                HIT RATE
              </div>
            </div>
          </div>

          {/* Live Leaderboard */}
          <div className="border border-white/15 bg-black/35 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.16em] text-white">
                LIVE LEADERBOARD
              </span>
              <div className="flex gap-1">
                {(['ALL', 'COLLEGE'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setLbFilter(mode)}
                    className={`font-mono-tabular border px-2 py-0.5 text-[9px] font-semibold ${
                      lbFilter === mode
                        ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-sky-200'
                        : 'border-white/10 text-slate-400'
                    }`}
                  >
                    {mode === 'ALL' ? 'ALL COLLEGES' : 'MY COLLEGE'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              {displayedLeaderboard.map((row, idx) => (
                <div
                  key={row.id}
                  className={`flex items-center justify-between px-2.5 py-2 text-xs ${
                    row.isUser
                      ? 'border border-[#E8B954]/60 bg-[#E8B954]/15 font-semibold text-white'
                      : 'border border-white/5 bg-white/[0.02] text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-tabular w-5 text-[10px] text-slate-400">
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="text-xs">{row.name}</div>
                      <div className="font-mono-tabular text-[9px] text-slate-400">
                        {row.college}
                      </div>
                    </div>
                  </div>
                  <div className="font-mono-tabular text-xs font-bold text-[#E8B954]">
                    {row.points} PTS
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Itemized Points Ledger */}
          <div className="border border-white/15 bg-black/35 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.16em] text-white">
                POINTS TRANSACTION LEDGER
              </span>
              <button
                type="button"
                onClick={resetDemoState}
                className="font-mono-tabular flex items-center gap-1 text-[9px] text-slate-400 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" /> RESET DEMO
              </button>
            </div>
            {transactions.length === 0 ? (
              <div className="py-3 text-center text-xs text-slate-400">
                No transactions yet. Claim your URJA Pass (+100 PTS), lock predictions, or check in at a live venue!
              </div>
            ) : (
              <div className="space-y-1.5">
                {transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between border border-white/10 bg-white/[0.02] px-2.5 py-2"
                  >
                    <div>
                      <div className="text-xs font-medium text-white">{tx.title}</div>
                      <div className="font-mono-tabular text-[10px] text-slate-400">
                        {tx.detail} · {tx.timestamp}
                      </div>
                    </div>
                    <span
                      className={`font-mono-tabular text-xs font-bold ${
                        tx.delta >= 0 ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {tx.delta >= 0 ? `+${tx.delta}` : tx.delta}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: GOODIES REDEMPTION VAULT */}
      {tab === 'goodies' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border border-[#E8B954]/40 bg-[#E8B954]/10 px-3 py-2">
            <span className="font-mono-tabular text-[10px] tracking-[0.14em] text-amber-100">
              AVAILABLE VAULT BALANCE
            </span>
            <span className="font-mono-tabular text-sm font-bold text-[#E8B954]">
              {points} PTS
            </span>
          </div>

          <div className="space-y-2.5">
            {GOODIES_CATALOG.map((item) => {
              const canAfford = points >= item.cost;
              const isJersey = item.id === 'goodie-jersey';
              return (
                <div key={item.id} className="border border-white/15 bg-black/35 p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#38BDF8]">
                        {item.tag} · {item.stock}
                      </div>
                      <div className="font-syne mt-0.5 text-sm font-bold text-white">
                        {item.name}
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">{item.description}</p>
                    </div>
                    <div className="font-mono-tabular shrink-0 border border-[#E8B954]/40 bg-[#E8B954]/10 px-2.5 py-1 text-xs font-bold text-[#E8B954]">
                      {item.cost} PTS
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    {isJersey ? (
                      <div className="flex gap-1">
                        {(['S', 'M', 'L', 'XL'] as const).map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setJerseySize(sz)}
                            className={`font-mono-tabular border px-2 py-1 text-[10px] font-semibold ${
                              jerseySize === sz
                                ? 'border-white bg-white text-[#080B12]'
                                : 'border-white/15 text-slate-300'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span className="font-mono-tabular text-[10px] text-slate-500">
                        PICKUP AT TIET CENTRAL DESK
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => redeemGoodie(item.id, isJersey ? jerseySize : undefined)}
                      className="font-mono-tabular bg-[#E8B954] px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] text-[#080C14] transition hover:bg-[#f6cf78] disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      {canAfford ? 'REDEEM NOW' : `NEED ${item.cost - points} PTS`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {vouchers.length > 0 && (
            <div className="space-y-2 border-t border-white/10 pt-3">
              <div className="font-mono-tabular text-[10px] tracking-[0.16em] text-emerald-300">
                ACTIVE CAMPUS PICKUP VOUCHERS
              </div>
              {vouchers.map((v) => (
                <div
                  key={v.code}
                  className="flex items-center justify-between border border-emerald-400/40 bg-emerald-500/10 px-3 py-2"
                >
                  <div>
                    <div className="text-xs font-semibold text-white">
                      {v.itemName} {v.size ? `(${v.size})` : ''}
                    </div>
                    <div className="font-mono-tabular text-[10px] text-slate-300">
                      Redeemed {v.redeemedAt}
                    </div>
                  </div>
                  <div className="font-mono-tabular border border-emerald-300/40 bg-black/50 px-2.5 py-1 text-xs font-bold text-emerald-300">
                    {v.code}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: COMPANION MOBILE APP PREVIEW */}
      {tab === 'app' && (
        <div className="flex flex-col items-center">
          <div className="w-full max-w-[300px] border-2 border-white/25 bg-[#050912] p-3 shadow-2xl">
            <div className="mx-auto mb-3 h-1 w-14 rounded-full bg-white/20" />
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-syne text-xs font-extrabold tracking-widest text-white">
                URJA APP
              </span>
              <span className="font-mono-tabular text-[10px] font-bold text-[#E8B954]">
                {points} PTS
              </span>
            </div>

            <div className="min-h-[220px] py-3">
              {appSubTab === 'pass' && (
                <div className="space-y-2 border border-[#E8B954]/45 bg-[#12100B] p-3">
                  <div className="font-mono-tabular text-[9px] text-[#E8B954]">
                    DIGITAL CREDENTIAL
                  </div>
                  <div className="font-syne text-sm font-bold text-white">
                    {pass ? pass.name : 'Unclaimed Guest Pass'}
                  </div>
                  <div className="font-mono-tabular text-[10px] text-slate-300">
                    {pass ? `${pass.id} · ${pass.college}` : 'Claim in AADI Studio for +100 PTS'}
                  </div>
                  <div className="font-mono-tabular mt-2 border-t border-white/10 pt-2 text-[10px] text-sky-300">
                    Rank #{userRank} · {vouchers.length} Voucher(s)
                  </div>
                </div>
              )}

              {appSubTab === 'live' && (
                <div className="space-y-2">
                  {matches.slice(0, 3).map((m) => (
                    <div key={m.id} className="border border-white/10 bg-white/[0.04] p-2">
                      <div className="font-mono-tabular text-[9px] text-[#FF5E3A]">
                        {m.sport} · {m.clockText}
                      </div>
                      <div className="font-mono-tabular mt-0.5 flex justify-between text-xs font-semibold text-white">
                        <span>
                          {m.shortA} vs {m.shortB}
                        </span>
                        <span>
                          {m.scoreA}–{m.scoreB}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {appSubTab === 'predict' && (
                <div className="space-y-2">
                  <div className="font-mono-tabular text-[9px] text-[#38BDF8]">
                    FEATURED PREDICTION
                  </div>
                  <div className="border border-white/10 bg-white/[0.04] p-2.5">
                    <div className="text-xs font-semibold text-white">TIET Patiala vs IIT Roorkee</div>
                    <div className="font-mono-tabular mt-1 text-[10px] text-[#E8B954]">
                      {predictions['pred-tiet-iitr']
                        ? `Locked: ${predictions['pred-tiet-iitr'].winner}`
                        : 'Open · Pick in PREDICT tab'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('predict')}
                    className="font-mono-tabular w-full border border-[#38BDF8] py-1.5 text-[10px] text-sky-200"
                  >
                    OPEN PREDICTIONS →
                  </button>
                </div>
              )}

              {appSubTab === 'checkin' && (
                <div className="space-y-2">
                  <div className="font-mono-tabular text-[9px] text-emerald-300">
                    VERIFIED CHECK-INS ({Object.keys(checkIns).length})
                  </div>
                  <div className="border border-white/10 bg-white/[0.04] p-2.5 text-xs text-slate-300">
                    GPS + Matchday Photo verified attendance adds +75 PTS straight to your synced ledger.
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('checkin')}
                    className="font-mono-tabular w-full border border-emerald-400 py-1.5 text-[10px] text-emerald-200"
                  >
                    LAUNCH CHECK-IN →
                  </button>
                </div>
              )}
            </div>

            {/* Bottom Mobile App Tabs */}
            <div className="grid grid-cols-4 gap-1 border-t border-white/10 pt-2">
              {(['pass', 'live', 'predict', 'checkin'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setAppSubTab(t)}
                  className={`font-mono-tabular py-1 text-[9px] font-semibold uppercase ${
                    appSubTab === t ? 'bg-[#38BDF8] text-[#050912]' : 'text-slate-400'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="font-mono-tabular mt-2 flex items-center gap-1.5 text-[10px] text-slate-400">
            <Sparkles className="h-3 w-3 text-[#38BDF8]" />
            <span>LIVE SYNCED WITH URJA 2027 WORLD STORE</span>
          </div>
        </div>
      )}
    </div>
  );
};
