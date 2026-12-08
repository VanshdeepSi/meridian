import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, CheckCircle2, Coins, MapPin, ShieldCheck, Sparkles, Upload } from 'lucide-react';
import {
  CLUBS,
  HORIZON_PACEMAKERS,
  VAULT_REWARDS,
} from '../../data/meridianData';
import { useMeridian } from '../../context/ArenaStore';
import { MeridianLogo } from '../MeridianLogo';

interface HorizonChapterProps {
  requestedTab?: 'predict' | 'checkin' | 'leaderboard' | 'vault' | 'pass';
}

export const HorizonChapter: React.FC<HorizonChapterProps> = ({ requestedTab }) => {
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
    ledHeadline,
    lockPrediction,
    simulateFeaturedFinal,
    verifyVenueCheckIn,
    redeemReward,
    resetDemoState,
  } = useMeridian();

  const [tab, setTab] = useState<'predict' | 'checkin' | 'leaderboard' | 'vault' | 'pass'>('predict');
  const [selectedMatchId, setSelectedMatchId] = useState('pred-northstar-ironvale');
  const [pickWinner, setPickWinner] = useState('Northstar FC');
  const [pickMvp, setPickMvp] = useState('Jonas Lind (NSTAR)');
  const [pickMargin, setPickMargin] = useState('2+ Goals');
  const [countdownNow, setCountdownNow] = useState(() => Date.now());

  // Check-in state
  const [checkInMatchId, setCheckInMatchId] = useState('match-live-football');
  const [gpsStatus, setGpsStatus] = useState<string>('');
  const [coordsLabel, setCoordsLabel] = useState<string>('');
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Leaderboard club filter
  const [clubFilter, setClubFilter] = useState<string>('ALL');

  // Vault size selector for Obsidian Jacket / Shell
  const [shellSize, setShellSize] = useState<'S' | 'M' | 'L' | 'XL'>('L');

  useEffect(() => {
    if (requestedTab) setTab(requestedTab);
  }, [requestedTab]);

  useEffect(() => {
    const id = window.setInterval(() => setCountdownNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const featuredMatch = useMemo(
    () => matches.find((m) => m.id === 'pred-northstar-ironvale') ?? matches[0],
    [matches]
  );

  const selectedMatch = useMemo(
    () => matches.find((m) => m.id === selectedMatchId) ?? featuredMatch,
    [matches, selectedMatchId, featuredMatch]
  );

  useEffect(() => {
    if (!selectedMatch) return;
    setPickWinner(selectedMatch.teamA);
    setPickMvp(selectedMatch.mvpOptions[0] ?? '');
    setPickMargin(selectedMatch.marginOptions[0] ?? '');
  }, [selectedMatch?.id]);

  const checkInMatch = useMemo(
    () => matches.find((m) => m.id === checkInMatchId) ?? matches[1],
    [matches, checkInMatchId]
  );

  const filteredLeaderboard = useMemo(() => {
    if (clubFilter === 'ALL') return leaderboard;
    return leaderboard.filter((e) => e.club === clubFilter);
  }, [leaderboard, clubFilter]);

  const formatCountdown = (seconds: number) => {
    const tickOffset = Math.floor((countdownNow / 1000) % 3600);
    const rem = Math.max(0, seconds - (tickOffset % 180));
    const h = Math.floor(rem / 3600);
    const m = Math.floor((rem % 3600) / 60);
    const s = rem % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleLockPrediction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMatch) return;
    lockPrediction(selectedMatch.id, pickWinner, pickMvp, pickMargin);
  };

  const handleDetectGps = () => {
    if (navigator.geolocation) {
      setGpsStatus('LOCATING MERIDIAN VALLEY SECTOR...');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoordsLabel(
            `${pos.coords.latitude.toFixed(4)}° N · ${pos.coords.longitude.toFixed(4)}° E`
          );
          setGpsStatus('VALLEY GPS TELEMETRY VERIFIED');
        },
        () => {
          setCoordsLabel('32.2432° N · 77.1892° E · MERIDIAN VALLEY');
          setGpsStatus('VALLEY BEACON LOCKED (SIMULATED)');
        },
        { timeout: 3000 }
      );
    } else {
      setCoordsLabel('32.2432° N · 77.1892° E · MERIDIAN VALLEY');
      setGpsStatus('VALLEY BEACON LOCKED');
    }
  };

  const handleUseSamplePhoto = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 270;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 480, 270);
      grad.addColorStop(0, '#0B111E');
      grad.addColorStop(0.55, '#132238');
      grad.addColorStop(1, '#1A2D45');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 480, 270);

      // Floodlight glow beams
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.beginPath();
      ctx.moveTo(75, 25);
      ctx.lineTo(240, 250);
      ctx.lineTo(130, 250);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(245, 158, 11, 0.15)';
      ctx.beginPath();
      ctx.moveTo(405, 25);
      ctx.lineTo(350, 250);
      ctx.lineTo(250, 250);
      ctx.closePath();
      ctx.fill();

      // Stamp box
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 20, 440, 230);

      ctx.fillStyle = '#38BDF8';
      ctx.font = 'bold 15px monospace';
      ctx.fillText('MERIDIAN BOWL · TELEMETRY CHECK-IN STAMP', 38, 60);

      ctx.fillStyle = '#F59E0B';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(checkInMatch ? checkInMatch.venue : 'Meridian Bowl', 38, 112);

      ctx.fillStyle = '#E2E8F0';
      ctx.font = '13px monospace';
      ctx.fillText('MERIDIAN VALLEY · 32.2432° N, 77.1892° E · ELEV. 1,420M', 38, 152);
      ctx.fillText(
        `FIXTURE: ${checkInMatch ? `${checkInMatch.shortA} vs ${checkInMatch.shortB}` : 'BOWL LIVE'}`,
        38,
        180
      );
      ctx.fillStyle = '#34D399';
      ctx.fillText('VERIFIED SECTOR PHOTO +50 PTS', 38, 214);
    }
    setPhotoPreview(canvas.toDataURL('image/png'));
    if (!coordsLabel) {
      setCoordsLabel('32.2432° N · 77.1892° E · MERIDIAN VALLEY');
      setGpsStatus('VALLEY BEACON LOCKED');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmCheckIn = () => {
    if (!checkInMatch) return;
    const finalCoords = coordsLabel || '32.2432° N · 77.1892° E · MERIDIAN VALLEY';
    verifyVenueCheckIn(checkInMatch.id, finalCoords, photoPreview);
  };

  return (
    <article
      id="chapter-horizon"
      className="rounded-[2px] border border-[#F59E0B]/30 bg-[#0B111E]/92 text-[#F8FAFC] shadow-[0_18px_50px_rgba(0,0,0,0.55)] backdrop-blur-[20px]"
    >
      {/* Sticky Chapter Header */}
      <div className="sticky top-14 z-20 flex items-center justify-between border-b border-white/12 bg-[#0B111E]/95 px-5 py-3 backdrop-blur-md">
        <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.2em] text-[#F59E0B]">
          04 · HORIZON — STARLIT OBSERVATORY
        </span>
        <span
          id="section-horizon-points"
          className="font-mono-tabular flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#38BDF8]"
        >
          <Coins className="h-3.5 w-3.5 text-[#F59E0B]" />
          {points} PTS · RANK #{userRank}
        </span>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <header className="space-y-1.5">
          <h2 className="font-zodiak text-2xl font-bold leading-snug text-white">
            Predict, Sync & Unlock the Meridian Crest
          </h2>
          <p className="font-satoshi text-[13px] leading-relaxed text-[#CBD5E1]">
            Every prediction locked, match settled, or venue check-in updates the glowing 3D observatory holograms above the Meridian Astrolabe in real time.
          </p>
        </header>

        {/* Live Telemetry Sync Banner */}
        <div className="flex items-center justify-between rounded-[2px] border border-[#38BDF8]/30 bg-[#070B14] px-3.5 py-2.5">
          <div>
            <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#38BDF8]">
              3D BOWL LED + HOLOGRAM SYNC
            </div>
            <div className="font-mono-tabular mt-0.5 text-[11px] font-semibold text-white">
              {ledHeadline}
            </div>
          </div>
          <span className="font-mono-tabular rounded-[2px] border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-2 py-1 text-[9px] font-bold text-[#F59E0B]">
            HIT {hitRate}%
          </span>
        </div>

        {/* 5-Tab Console Navigation */}
        <div className="grid grid-cols-5 gap-1 border-b border-white/12 pb-3">
          {[
            { id: 'predict', label: 'PREDICT' },
            { id: 'checkin', label: 'CHECK-IN' },
            { id: 'leaderboard', label: 'RANKS' },
            { id: 'vault', label: 'VAULT' },
            { id: 'pass', label: 'PASS' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() =>
                setTab(t.id as 'predict' | 'checkin' | 'leaderboard' | 'vault' | 'pass')
              }
              className={`font-mono-tabular rounded-[2px] px-1.5 py-2 text-[9px] font-semibold tracking-[0.12em] transition ${
                tab === t.id
                  ? 'border border-[#F59E0B]/70 bg-[#F59E0B] text-[#070B14]'
                  : 'border border-white/12 bg-white/5 text-[#CBD5E1] hover:border-[#F59E0B]/40'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: PREDICT */}
        {tab === 'predict' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {matches
                .filter((m) => m.status !== 'COMPLETED' || m.id === 'pred-northstar-ironvale')
                .map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMatchId(m.id)}
                    className={`rounded-[2px] border px-2.5 py-1.5 text-left transition ${
                      selectedMatch?.id === m.id
                        ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-white'
                        : 'border-white/12 bg-white/[0.03] text-[#94A3B8] hover:border-white/25'
                    }`}
                  >
                    <div className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#38BDF8]">
                      {m.sport}
                    </div>
                    <div className="font-satoshi text-[11px] font-semibold">
                      {m.shortA} vs {m.shortB}
                    </div>
                  </button>
                ))}
            </div>

            {selectedMatch && (
              <form
                onSubmit={handleLockPrediction}
                className="space-y-3.5 rounded-[2px] border border-white/12 bg-[#070B14] p-4"
              >
                <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-2.5">
                  <div>
                    <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#F59E0B]">
                      {selectedMatch.round}
                    </div>
                    <h3 className="font-satoshi mt-0.5 text-base font-bold text-white">
                      {selectedMatch.teamA} vs {selectedMatch.teamB}
                    </h3>
                  </div>
                  <div className="text-right">
                    <div className="font-mono-tabular text-xs font-bold text-[#38BDF8]">
                      {selectedMatch.status === 'COMPLETED'
                        ? `${selectedMatch.scoreA} – ${selectedMatch.scoreB} FT`
                        : selectedMatch.status === 'LIVE'
                          ? `${selectedMatch.scoreA} – ${selectedMatch.scoreB} LIVE`
                          : formatCountdown(selectedMatch.kickoffSeconds)}
                    </div>
                    <div className="font-mono-tabular text-[9px] text-[#94A3B8]">
                      {selectedMatch.venue}
                    </div>
                  </div>
                </div>

                {/* Pick Winner */}
                <div className="space-y-1.5">
                  <div className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#94A3B8]">
                    SELECT WINNER (+75 PTS EXACT / +30 LOCK BONUS)
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[selectedMatch.teamA, selectedMatch.teamB].map((team) => (
                      <button
                        key={team}
                        type="button"
                        disabled={Boolean(predictions[selectedMatch.id])}
                        onClick={() => setPickWinner(team)}
                        className={`font-satoshi rounded-[2px] border px-3 py-2 text-xs font-semibold transition ${
                          (predictions[selectedMatch.id]?.winner ?? pickWinner) === team
                            ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-white'
                            : 'border-white/12 bg-white/[0.03] text-[#CBD5E1]'
                        }`}
                      >
                        {team}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pick MVP */}
                <div className="space-y-1.5">
                  <div className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#94A3B8]">
                    PACEMAKER / MVP BONUS (+25 PTS)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedMatch.mvpOptions.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={Boolean(predictions[selectedMatch.id])}
                        onClick={() => setPickMvp(opt)}
                        className={`font-satoshi rounded-[2px] border px-2.5 py-1 text-[11px] transition ${
                          (predictions[selectedMatch.id]?.mvp ?? pickMvp) === opt
                            ? 'border-[#F59E0B] bg-[#F59E0B]/20 text-[#F59E0B]'
                            : 'border-white/12 bg-white/[0.03] text-[#CBD5E1]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pick Margin */}
                <div className="space-y-1.5">
                  <div className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#94A3B8]">
                    VICTORY MARGIN (+25 PTS)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedMatch.marginOptions.map((mg) => (
                      <button
                        key={mg}
                        type="button"
                        disabled={Boolean(predictions[selectedMatch.id])}
                        onClick={() => setPickMargin(mg)}
                        className={`font-mono-tabular rounded-[2px] border px-2.5 py-1 text-[10px] transition ${
                          (predictions[selectedMatch.id]?.margin ?? pickMargin) === mg
                            ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-white'
                            : 'border-white/12 bg-white/[0.03] text-[#CBD5E1]'
                        }`}
                      >
                        {mg}
                      </button>
                    ))}
                  </div>
                </div>

                {!predictions[selectedMatch.id] ? (
                  <button
                    type="submit"
                    className="font-mono-tabular w-full rounded-[2px] bg-[#38BDF8] py-2.5 text-[10px] font-bold tracking-[0.18em] text-[#070B14] transition hover:brightness-110"
                  >
                    LOCK PREDICTION (+30 PTS IMMEDIATELY)
                  </button>
                ) : (
                  <div className="flex items-center justify-between rounded-[2px] border border-emerald-400/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                    <span>
                      Locked: {predictions[selectedMatch.id].winner} ·{' '}
                      {predictions[selectedMatch.id].mvp}
                    </span>
                    <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  </div>
                )}

                {selectedMatch.id === 'pred-northstar-ironvale' &&
                  selectedMatch.status !== 'COMPLETED' && (
                    <button
                      type="button"
                      onClick={simulateFeaturedFinal}
                      className="font-mono-tabular flex w-full items-center justify-center gap-1.5 rounded-[2px] border border-[#F59E0B]/60 bg-[#F59E0B]/12 py-2.5 text-[10px] font-bold tracking-[0.16em] text-[#F59E0B] transition hover:bg-[#F59E0B]/20"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      SIMULATE FINAL WHISTLE & SETTLE BOWL
                    </button>
                  )}
              </form>
            )}

            {/* Pacemakers Strip */}
            <div className="space-y-2">
              <div className="font-mono-tabular text-[9px] tracking-[0.18em] text-[#94A3B8]">
                OBSERVATORY PACEMAKERS TO WATCH
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {HORIZON_PACEMAKERS.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-[2px] border border-white/10 bg-white/[0.03] p-2.5"
                  >
                    <div className="font-mono-tabular text-[9px] font-bold text-[#F59E0B]">
                      {p.stat}
                    </div>
                    <div className="font-satoshi mt-0.5 text-xs font-semibold text-white">
                      {p.name}
                    </div>
                    <div className="font-satoshi text-[10px] text-[#94A3B8]">
                      {p.discipline}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: VENUE CHECK-IN */}
        {tab === 'checkin' && (
          <div className="space-y-4 rounded-[2px] border border-white/12 bg-[#070B14] p-4">
            <div className="space-y-1">
              <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#38BDF8]">
                MERIDIAN VALLEY GPS + PHOTO STAMP (+50 PTS PER VENUE)
              </div>
              <p className="font-satoshi text-xs text-[#CBD5E1]">
                Verify presence at a Valley sector fixture via GPS beacon & stamped match photo.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#94A3B8]">
                SELECT ACTIVE SECTOR FIXTURE
              </div>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {matches
                  .filter((m) => m.checkInEligible)
                  .map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setCheckInMatchId(m.id)}
                      className={`rounded-[2px] border p-2.5 text-left transition ${
                        checkInMatch?.id === m.id
                          ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-white'
                          : 'border-white/12 bg-white/[0.03] text-[#CBD5E1]'
                      }`}
                    >
                      <div className="font-mono-tabular text-[9px] text-[#38BDF8]">
                        {m.venue}
                      </div>
                      <div className="font-satoshi text-xs font-semibold">
                        {m.shortA} vs {m.shortB}
                      </div>
                    </button>
                  ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDetectGps}
                className="font-mono-tabular flex items-center gap-1.5 rounded-[2px] border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-3 py-2 text-[9px] font-semibold tracking-[0.14em] text-[#38BDF8]"
              >
                <MapPin className="h-3.5 w-3.5" />
                {gpsStatus || 'DETECT VALLEY GPS'}
              </button>

              <button
                type="button"
                onClick={handleUseSamplePhoto}
                className="font-mono-tabular rounded-[2px] border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3 py-2 text-[9px] font-semibold tracking-[0.14em] text-[#F59E0B]"
              >
                GENERATE VALLEY STAMP PHOTO
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="font-mono-tabular flex items-center gap-1.5 rounded-[2px] border border-white/20 bg-white/5 px-3 py-2 text-[9px] font-semibold tracking-[0.14em] text-white"
              >
                <Upload className="h-3.5 w-3.5" />
                UPLOAD PHOTO
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {coordsLabel && (
              <div className="font-mono-tabular rounded-[2px] border border-white/10 bg-white/[0.03] px-3 py-2 text-[10px] text-[#CBD5E1]">
                BEACON: {coordsLabel}
              </div>
            )}

            {photoPreview && (
              <img
                src={photoPreview}
                alt="Meridian Valley Venue Check-in Stamp"
                className="w-full rounded-[2px] border border-[#38BDF8]/30 object-cover"
              />
            )}

            {checkInMatch && checkIns[checkInMatch.id] ? (
              <div className="flex items-center gap-2 rounded-[2px] border border-emerald-400/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                <span>
                  Checked in at {checkIns[checkInMatch.id].venue} (+50 PTS awarded).
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleConfirmCheckIn}
                className="font-mono-tabular w-full rounded-[2px] bg-[#F59E0B] py-2.5 text-[10px] font-bold tracking-[0.18em] text-[#070B14] transition hover:brightness-110"
              >
                VERIFY CHECK-IN & AWARD +50 PTS
              </button>
            )}
          </div>
        )}

        {/* TAB 3: LEADERBOARD */}
        {tab === 'leaderboard' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1">
              {['ALL', ...CLUBS.slice(0, 6)].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setClubFilter(c)}
                  className={`font-mono-tabular rounded-[2px] border px-2 py-1 text-[9px] tracking-[0.12em] ${
                    clubFilter === c
                      ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-white'
                      : 'border-white/10 bg-white/[0.03] text-[#94A3B8]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              {filteredLeaderboard.map((entry, idx) => (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between rounded-[2px] border px-3.5 py-2.5 ${
                    entry.isUser
                      ? 'border-[#F59E0B]/60 bg-[#F59E0B]/12'
                      : 'border-white/10 bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono-tabular w-5 text-xs font-bold text-[#38BDF8]">
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="font-satoshi text-xs font-bold text-white">
                        {entry.name} {entry.isUser && '· YOU'}
                      </div>
                      <div className="font-satoshi text-[11px] text-[#94A3B8]">
                        {entry.club}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono-tabular text-xs font-bold text-[#F59E0B]">
                      {entry.points} PTS
                    </div>
                    <div className="font-mono-tabular text-[9px] text-[#94A3B8]">
                      {entry.accuracy}% ACC
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: REWARDS VAULT */}
        {tab === 'vault' && (
          <div className="space-y-3.5">
            <div className="grid gap-2.5">
              {VAULT_REWARDS.map((item) => {
                const isShell = item.id === 'reward-jacket';
                return (
                  <div
                    key={item.id}
                    className="rounded-[2px] border border-white/12 bg-white/[0.04] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#38BDF8]">
                          {item.tag} · {item.stock}
                        </span>
                        <h3 className="font-satoshi mt-0.5 text-sm font-bold text-white">
                          {item.name}
                        </h3>
                      </div>
                      <span className="font-mono-tabular rounded-[2px] border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-2 py-0.5 text-[10px] font-bold text-[#F59E0B]">
                        {item.cost} PTS
                      </span>
                    </div>
                    <p className="font-satoshi mt-1.5 text-xs text-[#CBD5E1]">
                      {item.description}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      {isShell ? (
                        <div className="flex gap-1">
                          {(['S', 'M', 'L', 'XL'] as const).map((sz) => (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => setShellSize(sz)}
                              className={`font-mono-tabular rounded-[2px] border px-2 py-1 text-[9px] ${
                                shellSize === sz
                                  ? 'border-[#38BDF8] bg-[#38BDF8] text-[#070B14]'
                                  : 'border-white/15 bg-white/5 text-[#CBD5E1]'
                              }`}
                            >
                              {sz}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className="font-mono-tabular text-[9px] text-[#94A3B8]">
                          OBSERVATORY CLAIM CODE
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => redeemReward(item.id, isShell ? shellSize : undefined)}
                        className="font-mono-tabular rounded-[2px] bg-[#38BDF8] px-3 py-1.5 text-[9px] font-bold tracking-[0.14em] text-[#070B14] transition hover:brightness-110"
                      >
                        REDEEM
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {vouchers.length > 0 && (
              <div className="space-y-2 rounded-[2px] border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-3">
                <div className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#F59E0B]">
                  ISSUED VAULT VOUCHERS
                </div>
                {vouchers.map((v) => (
                  <div
                    key={v.code}
                    className="flex items-center justify-between rounded-[2px] border border-white/12 bg-[#070B14] px-3 py-2 text-xs"
                  >
                    <span className="font-satoshi font-medium text-white">
                      {v.itemName} {v.size ? `(${v.size})` : ''}
                    </span>
                    <span className="font-mono-tabular font-bold text-[#38BDF8]">
                      {v.code}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: EXPLORER PASS & LEDGER */}
        {tab === 'pass' && (
          <div className="space-y-4">
            <div className="rounded-[2px] border border-[#F59E0B]/45 bg-[#070B14] p-4">
              <div className="flex items-start justify-between">
                <MeridianLogo variant="compact" />
                <span className="font-mono-tabular rounded-[2px] border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-2 py-0.5 text-[9px] text-[#38BDF8]">
                  {pass ? 'SYNCED PASS' : 'GUEST SESSION'}
                </span>
              </div>
              <div className="mt-3">
                <div className="font-satoshi text-base font-bold text-white">
                  {pass ? pass.name : 'Unregistered Explorer'}
                </div>
                <div className="font-mono-tabular text-[10px] tracking-[0.12em] text-[#94A3B8]">
                  {pass
                    ? `${pass.id} · ${pass.club} · ${pass.sport}`
                    : 'Visit Chapter 01 · Origins to mint your personalized Explorer Pass (+100 PTS).'}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[10px]">
                <span className="font-mono-tabular flex items-center gap-1 text-[#F59E0B]">
                  <Award className="h-3.5 w-3.5" />
                  {points} MERIDIAN PTS
                </span>
                <button
                  type="button"
                  onClick={resetDemoState}
                  className="font-mono-tabular text-[9px] tracking-[0.12em] text-[#94A3B8] underline hover:text-white"
                >
                  RESET DEMO SESSION
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="font-mono-tabular flex items-center gap-1.5 text-[9px] tracking-[0.16em] text-[#94A3B8]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#38BDF8]" />
                RECENT POINT LEDGER
              </div>
              {transactions.slice(0, 5).map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between rounded-[2px] border border-white/10 bg-white/[0.03] px-3 py-2 text-xs"
                >
                  <span className="font-satoshi text-[#CBD5E1]">{tx.title}</span>
                  <span
                    className={`font-mono-tabular font-bold ${
                      tx.delta >= 0 ? 'text-emerald-300' : 'text-[#F59E0B]'
                    }`}
                  >
                    {tx.delta >= 0 ? `+${tx.delta}` : tx.delta}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
};
