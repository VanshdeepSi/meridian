import React, { useEffect, useMemo, useState } from 'react';
import { useMeridian } from '../../context/ArenaStore';
import { downloadPickCardPng, PickCardItem } from '../../lib/canvasExport';

interface HorizonChapterProps {
  focusMode: boolean;
  onToggleFocusMode: () => void;
}

interface PredictableFixture {
  id: string;
  source: 'live' | 'bracket';
  league: string;
  homeTeam: string;
  awayTeam: string;
  label: string;
  allowDraw: boolean;
}

export const HorizonChapter: React.FC<HorizonChapterProps> = ({
  focusMode,
  onToggleFocusMode,
}) => {
  const {
    feeds,
    bracket,
    picks,
    gradedPicks,
    pickStats,
    lockPick,
    removePick,
  } = useMeridian();

  const [tab, setTab] = useState<'predict' | 'picks'>('predict');
  const [sourceMode, setSourceMode] = useState<'live' | 'bracket'>('live');
  const [selectedId, setSelectedId] = useState<string>('');
  const [pickedWinner, setPickedWinner] = useState<string>('');
  const [scoreA, setScoreA] = useState<string>('');
  const [scoreB, setScoreB] = useState<string>('');

  const liveFixtures = useMemo<PredictableFixture[]>(() => {
    const combined = [...feeds.football, ...feeds.cricket, ...feeds.basketball];
    const open = combined.filter((m) => m.phase === 'upcoming' || m.phase === 'live');
    const pool = open.length > 0 ? open : combined;
    return pool.slice(0, 8).map((m) => ({
      id: m.id,
      source: 'live' as const,
      league: m.league,
      homeTeam: m.homeTeam,
      awayTeam: m.awayTeam,
      label: `${m.homeShort} vs ${m.awayShort}`,
      allowDraw: m.sport === 'football',
    }));
  }, [feeds]);

  const bracketFixtures = useMemo<PredictableFixture[]>(() => {
    return bracket.matches
      .filter((m) => m.teamA !== 'TBD' && m.teamB !== 'TBD' && !m.winner)
      .map((m) => ({
        id: m.id,
        source: 'bracket' as const,
        league: `${bracket.title} · ${m.roundLabel}`,
        homeTeam: m.teamA,
        awayTeam: m.teamB,
        label: `${m.teamA.slice(0, 8)} vs ${m.teamB.slice(0, 8)}`,
        allowDraw: bracket.sport === 'Football' && bracket.format === 'rr-4',
      }));
  }, [bracket]);

  const fixtureList = sourceMode === 'live' ? liveFixtures : bracketFixtures;

  const activeFixture = useMemo(() => {
    if (fixtureList.length === 0) return null;
    return fixtureList.find((f) => f.id === selectedId) ?? fixtureList[0];
  }, [fixtureList, selectedId]);

  const existingPick = activeFixture ? picks[activeFixture.id] : undefined;

  useEffect(() => {
    if (!activeFixture) return;
    if (existingPick) {
      setPickedWinner(existingPick.pickedWinner);
      setScoreA(existingPick.predictedScoreA);
      setScoreB(existingPick.predictedScoreB);
    } else {
      setPickedWinner(activeFixture.homeTeam);
      setScoreA('');
      setScoreB('');
    }
  }, [activeFixture?.id, existingPick]);

  const handleSavePick = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFixture || !pickedWinner) return;
    lockPick(
      {
        id: activeFixture.id,
        source: activeFixture.source,
        league: activeFixture.league,
        homeTeam: activeFixture.homeTeam,
        awayTeam: activeFixture.awayTeam,
      },
      pickedWinner,
      scoreA,
      scoreB
    );
  };

  const handleDownloadCard = () => {
    const items: PickCardItem[] = gradedPicks.map((p) => ({
      league: p.league,
      fixture: `${p.homeTeam} vs ${p.awayTeam}`,
      pickedWinner: p.pickedWinner,
      predictedScore:
        p.predictedScoreA && p.predictedScoreB
          ? `${p.predictedScoreA}-${p.predictedScoreB}`
          : '',
      statusLabel:
        p.grade === 'exact'
          ? 'Exact Score'
          : p.grade === 'correct'
            ? 'Correct'
            : p.grade === 'missed'
              ? 'Missed'
              : 'Open',
    }));
    downloadPickCardPng(items, {
      accuracy: pickStats.accuracy,
      correct: pickStats.correct,
      settled: pickStats.settled,
      streak: pickStats.streak,
    });
  };

  return (
    <article id="chapter-horizon" className="text-[#F5F3EE]">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-mono-telemetry text-[10.5px] tracking-[0.18em] text-[#F59E0B]/90 uppercase">
          04 · Matchday Picks
        </p>
        <div className="flex items-center gap-3 text-[11px]">
          <span id="section-horizon-accuracy" className="font-mono-telemetry text-white/60">
            {pickStats.settled > 0
              ? `${pickStats.accuracy}% acc · ${pickStats.streak} streak`
              : `${gradedPicks.length} picks locked`}
          </span>
          <span className="text-white/25" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onToggleFocusMode}
            className="font-ui whitespace-nowrap border-b border-white/35 pb-0.5 text-white/80 hover:border-[#F59E0B] hover:text-[#F59E0B]"
          >
            {focusMode ? '3D View' : 'Focus Mode ↗'}
          </button>
        </div>
      </div>

      <h2 className="font-editorial mt-2 text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.06] font-normal text-[#FAF8F4]">
        Call the fixture <em className="italic">before</em> kickoff.
      </h2>

      {/* Tabs + Shareable Pick Card Trigger */}
      <div className="mt-4 flex items-center justify-between border-b border-white/12 pb-2.5">
        <div className="flex items-center gap-6">
          {[
            { id: 'predict', label: 'Predict' },
            { id: 'picks', label: `My Picks (${gradedPicks.length})` },
          ].map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as 'predict' | 'picks')}
                className={`font-ui relative text-[12.5px] transition-opacity ${
                  active ? 'font-medium text-white opacity-100' : 'text-white opacity-45 hover:opacity-85'
                }`}
              >
                {t.label}
                {active && (
                  <span className="absolute right-0 -bottom-[11px] left-0 h-[1.5px] bg-[#F59E0B]" />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleDownloadCard}
          className="font-ui border-b border-[#38BDF8]/65 pb-0.5 text-[11.5px] text-[#38BDF8] hover:text-white"
        >
          Download Pick Card PNG →
        </button>
      </div>

      {/* TAB 1: PREDICT REAL OR CUSTOM BRACKET FIXTURES */}
      {tab === 'predict' && (
        <div className="mt-4 space-y-4">
          {/* Source Selector */}
          <div className="flex items-center gap-5 text-[11.5px]">
            <button
              type="button"
              onClick={() => {
                setSourceMode('live');
                setSelectedId('');
              }}
              className={`font-mono-telemetry transition-opacity ${
                sourceMode === 'live'
                  ? 'text-[#38BDF8] underline underline-offset-4 opacity-100'
                  : 'text-white opacity-45 hover:opacity-85'
              }`}
            >
              Real Schedule ({liveFixtures.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setSourceMode('bracket');
                setSelectedId('');
              }}
              className={`font-mono-telemetry transition-opacity ${
                sourceMode === 'bracket'
                  ? 'text-[#F59E0B] underline underline-offset-4 opacity-100'
                  : 'text-white opacity-45 hover:opacity-85'
              }`}
            >
              Bracket Games ({bracketFixtures.length})
            </button>
          </div>

          {!activeFixture ? (
            <p className="font-ui py-4 text-[13px] text-white/60">
              {sourceMode === 'bracket'
                ? 'All seeded Zone 02 bracket games already have results or await prior round winners.'
                : 'Fetching live fixtures...'}
            </p>
          ) : (
            <form onSubmit={handleSavePick} className="space-y-4">
              {/* Inline Fixture Picker */}
              <div className="editorial-scroll flex items-center gap-x-4 overflow-x-auto border-b border-white/10 pb-2">
                {fixtureList.map((f) => {
                  const active = f.id === activeFixture.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedId(f.id)}
                      className={`font-mono-telemetry shrink-0 pb-0.5 text-[11px] transition-opacity ${
                        active
                          ? 'text-white underline underline-offset-4 opacity-100'
                          : 'text-white opacity-45 hover:opacity-85'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>

              {/* Winner Split Selector */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="font-mono-telemetry text-white/45 uppercase">Pick Outcome</span>
                  <span className="font-mono-telemetry text-white/45">{activeFixture.league}</span>
                </div>

                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 border-b border-white/12 pb-2.5">
                  {[
                    activeFixture.homeTeam,
                    ...(activeFixture.allowDraw ? ['Draw'] : []),
                    activeFixture.awayTeam,
                  ].map((option, idx) => {
                    const selected = pickedWinner === option;
                    return (
                      <React.Fragment key={option}>
                        {idx > 0 && (
                          <span className="font-editorial text-lg text-white/25" aria-hidden="true">
                            /
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setPickedWinner(option)}
                          className={`font-editorial relative pb-0.5 text-2xl transition-opacity ${
                            selected ? 'text-white opacity-100' : 'text-white opacity-40 hover:opacity-75'
                          }`}
                        >
                          {option}
                          {selected && (
                            <span className="absolute right-0 -bottom-0.5 left-0 h-[2px] bg-[#38BDF8]" />
                          )}
                        </button>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>

              {/* Optional Exact Scoreline */}
              <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
                <span className="font-mono-telemetry text-[10.5px] text-white/50 uppercase">
                  Predicted Score (Optional)
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={scoreA}
                    onChange={(e) => setScoreA(e.target.value)}
                    placeholder="0"
                    aria-label="Predicted home score"
                    className="font-mono-telemetry w-10 border-b border-white/25 bg-transparent py-0.5 text-center text-[12px] text-white focus:border-[#F59E0B] focus:outline-none"
                  />
                  <span className="text-white/40">—</span>
                  <input
                    type="text"
                    value={scoreB}
                    onChange={(e) => setScoreB(e.target.value)}
                    placeholder="0"
                    aria-label="Predicted away score"
                    className="font-mono-telemetry w-10 border-b border-white/25 bg-transparent py-0.5 text-center text-[12px] text-white focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="submit"
                  className="font-ui border border-[#F59E0B] px-5 py-2 text-[12.5px] font-medium text-[#FAF8F4] transition-colors hover:bg-[#F59E0B] hover:text-[#080B12]"
                >
                  {existingPick ? 'Update Pick' : 'Lock Matchday Pick →'}
                </button>
                {existingPick && (
                  <span className="font-mono-telemetry text-[10.5px] text-[#38BDF8]">
                    Saved: {existingPick.pickedWinner}
                  </span>
                )}
              </div>
            </form>
          )}
        </div>
      )}

      {/* TAB 2: LOCKED PICKS & AUTOMATIC RESULT GRADING */}
      {tab === 'picks' && (
        <div className="editorial-scroll mt-3 max-h-[280px] divide-y divide-white/10 overflow-y-auto pr-1">
          {gradedPicks.length === 0 ? (
            <p className="font-ui py-5 text-[13px] text-white/55">
              No picks saved yet. Switch to Predict to call upcoming fixtures.
            </p>
          ) : (
            gradedPicks.map((p) => {
              const badgeColor =
                p.grade === 'exact'
                  ? 'text-[#F59E0B]'
                  : p.grade === 'correct'
                    ? 'text-[#38BDF8]'
                    : p.grade === 'missed'
                      ? 'text-white/45'
                      : 'text-white/70';

              const gradeLabel =
                p.grade === 'exact'
                  ? `Exact Score (${p.actualScoreLabel})`
                  : p.grade === 'correct'
                    ? `Correct (${p.actualScoreLabel})`
                    : p.grade === 'missed'
                      ? `Missed (${p.actualScoreLabel})`
                      : 'Pending kickoff';

              return (
                <div key={p.matchId} className="flex items-baseline justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <div className="font-ui truncate text-[13px] font-medium text-white">
                      {p.homeTeam} vs {p.awayTeam}
                    </div>
                    <div className="font-mono-telemetry truncate text-[10px] text-white/50">
                      Pick: {p.pickedWinner}
                      {p.predictedScoreA && p.predictedScoreB
                        ? ` (${p.predictedScoreA}–${p.predictedScoreB})`
                        : ''}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className={`font-mono-telemetry text-[10.5px] ${badgeColor}`}>
                      {gradeLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => removePick(p.matchId)}
                      className="text-white/35 hover:text-white"
                      aria-label="Remove pick"
                    >
                      ×
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </article>
  );
};
