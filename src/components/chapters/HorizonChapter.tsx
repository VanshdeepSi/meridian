import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CLUBS, VAULT_REWARDS } from '../../data/meridianData';
import { useMeridian } from '../../context/ArenaStore';

interface HorizonChapterProps {
  requestedTab?: 'predict' | 'checkin' | 'leaderboard' | 'vault' | 'pass';
}

export const HorizonChapter: React.FC<HorizonChapterProps> = ({ requestedTab }) => {
  const {
    pass,
    points,
    matches,
    predictions,
    checkIns,
    vouchers,
    leaderboard,
    lockPrediction,
    simulateFeaturedFinal,
    verifyVenueCheckIn,
    redeemReward,
  } = useMeridian();

  const normalizedInitial =
    requestedTab === 'pass' ? 'leaderboard' : requestedTab ?? 'predict';

  const [tab, setTab] = useState<'predict' | 'checkin' | 'leaderboard' | 'vault'>(
    normalizedInitial
  );
  const [selectedMatchId, setSelectedMatchId] = useState('pred-northstar-ironvale');
  const [pickWinner, setPickWinner] = useState('Northstar FC');
  const [pickMvp, setPickMvp] = useState('Jonas Lind (NSTAR)');
  const [pickMargin, setPickMargin] = useState('2+ Goals');

  // Check-in state
  const [checkInMatchId, setCheckInMatchId] = useState('match-live-football');
  const [gpsStatus, setGpsStatus] = useState<string>('');
  const [coordsLabel, setCoordsLabel] = useState<string>('');
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Standings filter
  const [clubFilter, setClubFilter] = useState<string>('ALL');

  // Vault size selector
  const [shellSize, setShellSize] = useState<'S' | 'M' | 'L' | 'XL'>('L');

  useEffect(() => {
    if (requestedTab) {
      setTab(requestedTab === 'pass' ? 'leaderboard' : requestedTab);
    }
  }, [requestedTab]);

  const fixtureChoices = useMemo(
    () =>
      matches.filter(
        (m) => m.status !== 'COMPLETED' || m.id === 'pred-northstar-ironvale'
      ).slice(0, 4),
    [matches]
  );

  const selectedMatch = useMemo(
    () => matches.find((m) => m.id === selectedMatchId) ?? matches[0],
    [matches, selectedMatchId]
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

  const handleLockPrediction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMatch) return;
    lockPrediction(selectedMatch.id, pickWinner, pickMvp, pickMargin);
  };

  const handleDetectGps = () => {
    if (navigator.geolocation) {
      setGpsStatus('Locating...');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoordsLabel(
            `${pos.coords.latitude.toFixed(2)}° N · ${pos.coords.longitude.toFixed(2)}° E`
          );
          setGpsStatus('Coordinates verified');
        },
        () => {
          setCoordsLabel('32.24° N · 77.18° E');
          setGpsStatus('Valley beacon locked');
        },
        { timeout: 2500 }
      );
    } else {
      setCoordsLabel('32.24° N · 77.18° E');
      setGpsStatus('Valley beacon locked');
    }
  };

  const handleUseSamplePhoto = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 480, 240);
      grad.addColorStop(0, '#090D16');
      grad.addColorStop(1, '#182A42');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 480, 240);
      ctx.fillStyle = '#38BDF8';
      ctx.font = '500 13px monospace';
      ctx.fillText('MERIDIAN VALLEY · CHECK-IN VERIFIED', 32, 62);
      ctx.fillStyle = '#F5F3EE';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(checkInMatch ? checkInMatch.venue : 'Meridian Bowl', 32, 110);
      ctx.fillStyle = '#F59E0B';
      ctx.font = '13px monospace';
      ctx.fillText('32.24° N · 77.18° E', 32, 148);
    }
    setPhotoPreview(canvas.toDataURL('image/png'));
    if (!coordsLabel) {
      setCoordsLabel('32.24° N · 77.18° E');
      setGpsStatus('Valley beacon locked');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const currentPick = selectedMatch ? predictions[selectedMatch.id] : undefined;

  return (
    <article id="chapter-horizon" className="text-[#F5F3EE]">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-mono-telemetry text-[10.5px] tracking-[0.18em] text-[#F59E0B]/85 uppercase">
          04 · Horizon
        </p>
        <span
          id="section-horizon-points"
          className="font-mono-telemetry text-[10.5px] text-white/60"
        >
          {points} pts
        </span>
      </div>

      <h2 className="font-editorial mt-2 text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.06] font-normal text-[#FAF8F4]">
        Read the game <em className="italic">before</em> it happens.
      </h2>

      <p className="font-ui mt-3 text-[13.5px] leading-[1.6] text-[#E2E8F0]/72">
        Call the winner, pick the standout, and watch your standing update live on the observatory holograms.
      </p>

      {/* Hairline 4-Tab Studio Strip Switcher */}
      <div className="mt-6 flex items-center gap-6 border-b border-white/12">
        {[
          { id: 'predict', label: 'Predict' },
          { id: 'checkin', label: 'Check-In' },
          { id: 'leaderboard', label: 'Standings' },
          { id: 'vault', label: 'Vault' },
        ].map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() =>
                setTab(t.id as 'predict' | 'checkin' | 'leaderboard' | 'vault')
              }
              className={`font-ui relative pb-2.5 text-[12.5px] transition-opacity duration-200 ${
                active
                  ? 'font-medium text-white opacity-100'
                  : 'text-white opacity-45 hover:opacity-80'
              }`}
            >
              {t.label}
              {active && (
                <span className="absolute right-0 -bottom-[1px] left-0 h-[1.5px] bg-[#F59E0B]" />
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: DE-CLUTTERED PREDICTION STUDIO STRIP */}
      {tab === 'predict' && selectedMatch && (
        <form onSubmit={handleLockPrediction} className="mt-4 space-y-4">
          {/* Inline Text Fixture Switcher */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-white/10 pb-2.5">
            {fixtureChoices.map((m, idx) => {
              const active = m.id === selectedMatch.id;
              return (
                <React.Fragment key={m.id}>
                  {idx > 0 && (
                    <span className="text-white/25" aria-hidden="true">·</span>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedMatchId(m.id)}
                    className={`font-mono-telemetry relative pb-0.5 text-[11px] transition-opacity ${
                      active
                        ? 'text-white opacity-100'
                        : 'text-white opacity-45 hover:opacity-85'
                    }`}
                  >
                    {m.shortA}–{m.shortB}
                    {active && (
                      <span className="absolute right-0 -bottom-0.5 left-0 h-[1px] bg-[#38BDF8]" />
                    )}
                  </button>
                </React.Fragment>
              );
            })}
          </div>

          {/* Typographic Split Toggle — Winner */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10.5px]">
              <span className="font-mono-telemetry text-white/45 uppercase">Winner</span>
              <span className="font-mono-telemetry text-white/45">
                {selectedMatch.status === 'COMPLETED'
                  ? `${selectedMatch.scoreA}–${selectedMatch.scoreB} Final`
                  : selectedMatch.venue}
              </span>
            </div>
            <div className="flex items-center gap-4 border-b border-white/12 pb-2.5">
              {[selectedMatch.teamA, selectedMatch.teamB].map((team, i) => {
                const chosen = (currentPick?.winner ?? pickWinner) === team;
                return (
                  <React.Fragment key={team}>
                    {i === 1 && (
                      <span className="font-editorial text-lg text-white/30" aria-hidden="true">
                        /
                      </span>
                    )}
                    <button
                      type="button"
                      disabled={Boolean(currentPick) || selectedMatch.status === 'COMPLETED'}
                      onClick={() => setPickWinner(team)}
                      className={`font-editorial relative pb-1 text-2xl transition-opacity ${
                        chosen ? 'text-white opacity-100' : 'text-white opacity-40 hover:opacity-75'
                      }`}
                    >
                      {team}
                      {chosen && (
                        <span className="absolute right-0 -bottom-0.5 left-0 h-[2px] bg-[#38BDF8]" />
                      )}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Inline Standout Player List with Active Dot */}
          <div className="space-y-1.5">
            <p className="font-mono-telemetry text-[10.5px] text-white/45 uppercase">
              Standout Player
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              {selectedMatch.mvpOptions.map((opt) => {
                const active = (currentPick?.mvp ?? pickMvp) === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(currentPick) || selectedMatch.status === 'COMPLETED'}
                    onClick={() => setPickMvp(opt)}
                    className={`font-ui inline-flex items-center gap-1.5 text-[12.5px] transition-opacity ${
                      active ? 'font-medium text-white opacity-100' : 'text-white opacity-45 hover:opacity-80'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-colors ${
                        active ? 'bg-[#F59E0B]' : 'bg-white/20'
                      }`}
                    />
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hairline Segmented Margin Scale */}
          <div className="space-y-1.5">
            <p className="font-mono-telemetry text-[10.5px] text-white/45 uppercase">
              Margin
            </p>
            <div className="flex flex-wrap items-center gap-4 border-b border-white/10 pb-2.5">
              {selectedMatch.marginOptions.map((mg) => {
                const active = (currentPick?.margin ?? pickMargin) === mg;
                return (
                  <button
                    key={mg}
                    type="button"
                    disabled={Boolean(currentPick) || selectedMatch.status === 'COMPLETED'}
                    onClick={() => setPickMargin(mg)}
                    className={`font-mono-telemetry relative pb-0.5 text-[11px] transition-opacity ${
                      active
                        ? 'text-[#38BDF8] opacity-100'
                        : 'text-white opacity-45 hover:opacity-80'
                    }`}
                  >
                    {mg}
                    {active && (
                      <span className="absolute right-0 -bottom-0.5 left-0 h-[1px] bg-[#38BDF8]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Action + Quiet Simulation Trigger */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            {selectedMatch.status === 'COMPLETED' ? (
              <span className="font-mono-telemetry text-[11px] text-[#F59E0B]">
                Finalized · {selectedMatch.winner} wins ({selectedMatch.scoreA}–{selectedMatch.scoreB})
              </span>
            ) : !currentPick ? (
              <button
                type="submit"
                className="font-ui border border-[#F59E0B] px-5 py-2 text-[12.5px] font-medium text-[#FAF8F4] transition-colors hover:bg-[#F59E0B] hover:text-[#080B12]"
              >
                Lock Pick · +150 pts
              </button>
            ) : (
              <span className="font-mono-telemetry text-[11px] text-[#38BDF8]">
                Locked · {currentPick.winner}
              </span>
            )}

            {selectedMatch.id === 'pred-northstar-ironvale' &&
              selectedMatch.status !== 'COMPLETED' && (
                <button
                  type="button"
                  onClick={simulateFeaturedFinal}
                  className="font-ui border-b border-white/40 pb-0.5 text-[12px] text-white/80 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
                >
                  Simulate final whistle →
                </button>
              )}
          </div>
        </form>
      )}

      {/* TAB 2: VENUE CHECK-IN (FRAMELESS) */}
      {tab === 'checkin' && (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-white/10 pb-2.5">
            {matches
              .filter((m) => m.checkInEligible)
              .map((m) => {
                const active = checkInMatch?.id === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setCheckInMatchId(m.id)}
                    className={`font-ui relative pb-0.5 text-[12px] transition-opacity ${
                      active ? 'font-medium text-white opacity-100' : 'text-white opacity-45 hover:opacity-80'
                    }`}
                  >
                    {m.venue}
                    {active && (
                      <span className="absolute right-0 -bottom-0.5 left-0 h-[1px] bg-[#38BDF8]" />
                    )}
                  </button>
                );
              })}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[12px]">
            <button
              type="button"
              onClick={handleDetectGps}
              className="font-ui border-b border-[#38BDF8]/60 pb-0.5 text-[#38BDF8] hover:text-white"
            >
              {gpsStatus || 'Detect coordinates'}
            </button>
            <button
              type="button"
              onClick={handleUseSamplePhoto}
              className="font-ui border-b border-[#F59E0B]/60 pb-0.5 text-[#F59E0B] hover:text-white"
            >
              Use valley stamp
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="font-ui border-b border-white/35 pb-0.5 text-white/75 hover:text-white"
            >
              Upload photo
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
            <p className="font-mono-telemetry text-[10.5px] text-white/55">
              Beacon: {coordsLabel}
            </p>
          )}

          {photoPreview && (
            <img
              src={photoPreview}
              alt="Venue stamp preview"
              className="h-24 w-auto object-cover opacity-90"
            />
          )}

          {checkInMatch && checkIns[checkInMatch.id] ? (
            <p className="font-mono-telemetry text-[11px] text-[#38BDF8]">
              Verified at {checkIns[checkInMatch.id].venue} (+75 pts credited)
            </p>
          ) : (
            <button
              type="button"
              onClick={() =>
                checkInMatch &&
                verifyVenueCheckIn(
                  checkInMatch.id,
                  coordsLabel || '32.24° N · 77.18° E',
                  photoPreview
                )
              }
              className="font-ui border border-[#F59E0B] px-5 py-2 text-[12.5px] font-medium text-[#FAF8F4] transition-colors hover:bg-[#F59E0B] hover:text-[#080B12]"
            >
              Verify Check-In (+75 pts) →
            </button>
          )}
        </div>
      )}

      {/* TAB 3: STANDINGS */}
      {tab === 'leaderboard' && (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-white/10 pb-2">
            {['ALL', ...CLUBS.slice(0, 4)].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setClubFilter(c)}
                className={`font-mono-telemetry text-[10.5px] transition-opacity ${
                  clubFilter === c
                    ? 'text-[#F59E0B] underline underline-offset-4 opacity-100'
                    : 'text-white opacity-45 hover:opacity-80'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="divide-y divide-white/10">
            {filteredLeaderboard.slice(0, 6).map((entry, idx) => (
              <div
                key={entry.id}
                className={`flex items-baseline justify-between py-2 ${
                  entry.isUser ? 'text-[#F59E0B]' : 'text-white'
                }`}
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-mono-telemetry w-5 text-[10.5px] opacity-55">
                    0{idx + 1}
                  </span>
                  <span className="font-ui text-[13px] font-medium">
                    {entry.name} {entry.isUser && '· You'}
                  </span>
                  <span className="font-ui hidden text-[11px] opacity-45 sm:inline">
                    {entry.club}
                  </span>
                </div>
                <span className="font-mono-telemetry text-[11px]">
                  {entry.points} pts
                </span>
              </div>
            ))}
          </div>

          {pass && (
            <p className="font-mono-telemetry pt-1 text-[10px] text-white/45">
              Pass {pass.id} · {pass.club}
            </p>
          )}
        </div>
      )}

      {/* TAB 4: REWARDS VAULT */}
      {tab === 'vault' && (
        <div className="mt-3 space-y-3">
          <div className="divide-y divide-white/10">
            {VAULT_REWARDS.map((item) => {
              const isShell = item.id === 'reward-jacket';
              return (
                <div key={item.id} className="flex items-baseline justify-between gap-3 py-2.5">
                  <div>
                    <div className="font-ui text-[13px] font-medium text-white">
                      {item.name}
                    </div>
                    <div className="font-ui text-[11.5px] text-white/55">
                      {item.description}
                    </div>
                    {isShell && (
                      <div className="mt-1 flex items-center gap-2.5">
                        {(['S', 'M', 'L', 'XL'] as const).map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setShellSize(sz)}
                            className={`font-mono-telemetry text-[10px] ${
                              shellSize === sz ? 'text-[#38BDF8] underline' : 'text-white/45'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex shrink-0 items-baseline gap-3">
                    <span className="font-mono-telemetry text-[11px] text-[#F59E0B]">
                      {item.cost} pts
                    </span>
                    <button
                      type="button"
                      onClick={() => redeemReward(item.id, isShell ? shellSize : undefined)}
                      className="font-ui border-b border-white/40 pb-0.5 text-[12px] text-white hover:border-[#38BDF8] hover:text-[#38BDF8]"
                    >
                      Claim
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {vouchers.length > 0 && (
            <p className="font-mono-telemetry text-[10.5px] text-[#38BDF8]">
              Claimed: {vouchers.map((v) => `${v.itemName} (${v.code})`).join(' · ')}
            </p>
          )}
        </div>
      )}
    </article>
  );
};
