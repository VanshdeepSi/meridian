import React, { useMemo, useState } from 'react';
import { useMeridian } from '../../context/ArenaStore';
import {
  BracketFormat,
  BracketSport,
  computeRoundRobinStandings,
  extractNumericScore,
  getBracketChampion,
} from '../../lib/bracketEngine';
import { downloadBracketPng } from '../../lib/canvasExport';

interface GroundsChapterProps {
  focusMode: boolean;
  onToggleFocusMode: () => void;
}

const FORMAT_OPTIONS: Array<{ id: BracketFormat; label: string }> = [
  { id: 'ko-4', label: '4 Teams' },
  { id: 'ko-8', label: '8 Teams' },
  { id: 'ko-16', label: '16 Teams' },
  { id: 'rr-4', label: '4 Round Robin' },
];

const SPORT_OPTIONS: BracketSport[] = ['Football', 'Cricket', 'Basketball', 'Badminton'];

export const GroundsChapter: React.FC<GroundsChapterProps> = ({
  focusMode,
  onToggleFocusMode,
}) => {
  const {
    bracket,
    setBracketMeta,
    updateTeamName,
    updateMatchScore,
    selectTiebreakWinner,
    resetBracket,
    copyShareableBracketLink,
  } = useMeridian();

  const [tab, setTab] = useState<'bracket' | 'teams'>('bracket');
  const [selectedRoundIdx, setSelectedRoundIdx] = useState(0);

  const rounds = useMemo(() => {
    const map = new Map<number, typeof bracket.matches>();
    for (const m of bracket.matches) {
      const list = map.get(m.roundIndex) ?? [];
      list.push(m);
      map.set(m.roundIndex, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [bracket.matches]);

  const safeRoundIdx = Math.min(selectedRoundIdx, Math.max(0, rounds.length - 1));
  const activeRoundMatches = rounds[safeRoundIdx]?.[1] ?? [];
  const champion = useMemo(() => getBracketChampion(bracket), [bracket]);
  const standings = useMemo(
    () => (bracket.format === 'rr-4' ? computeRoundRobinStandings(bracket) : []),
    [bracket]
  );

  const renderMatchRow = (m: (typeof bracket.matches)[number]) => {
    const nA = extractNumericScore(m.scoreA);
    const nB = extractNumericScore(m.scoreB);
    const isTiedWithScores = nA !== null && nB !== null && nA === nB && bracket.format !== 'rr-4';
    const ready = m.teamA !== 'TBD' && m.teamB !== 'TBD';

    return (
      <div key={m.id} className="space-y-1.5 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={!isTiedWithScores}
            onClick={() => isTiedWithScores && selectTiebreakWinner(m.id, m.teamA)}
            className={`font-ui truncate text-left text-[13px] ${
              m.winner === m.teamA
                ? 'font-semibold text-[#142030]'
                : m.teamA === 'TBD'
                  ? 'italic text-[#142030]/40'
                  : 'text-[#142030]/80'
            }`}
            title={isTiedWithScores ? 'Click to advance on tiebreak/penalties' : undefined}
          >
            {m.teamA}
            {m.winner === m.teamA ? ' ✓' : ''}
          </button>

          <input
            type="text"
            value={m.scoreA}
            disabled={!ready}
            onChange={(e) => updateMatchScore(m.id, 'A', e.target.value)}
            placeholder="–"
            aria-label={`${m.teamA} score`}
            className="font-mono-telemetry w-12 border-b border-[#142030]/25 bg-transparent py-0.5 text-center text-[12px] text-[#142030] focus:border-[#C46A41] focus:outline-none disabled:opacity-30"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={!isTiedWithScores}
            onClick={() => isTiedWithScores && selectTiebreakWinner(m.id, m.teamB)}
            className={`font-ui truncate text-left text-[13px] ${
              m.winner === m.teamB
                ? 'font-semibold text-[#142030]'
                : m.teamB === 'TBD'
                  ? 'italic text-[#142030]/40'
                  : 'text-[#142030]/80'
            }`}
            title={isTiedWithScores ? 'Click to advance on tiebreak/penalties' : undefined}
          >
            {m.teamB}
            {m.winner === m.teamB ? ' ✓' : ''}
          </button>

          <input
            type="text"
            value={m.scoreB}
            disabled={!ready}
            onChange={(e) => updateMatchScore(m.id, 'B', e.target.value)}
            placeholder="–"
            aria-label={`${m.teamB} score`}
            className="font-mono-telemetry w-12 border-b border-[#142030]/25 bg-transparent py-0.5 text-center text-[12px] text-[#142030] focus:border-[#C46A41] focus:outline-none disabled:opacity-30"
          />
        </div>

        {isTiedWithScores && !m.winner && (
          <p className="font-mono-telemetry text-[10px] text-[#C46A41]">
            Tied — tap a team name to advance on tiebreak
          </p>
        )}
      </div>
    );
  };

  return (
    <article id="chapter-grounds" className="text-[#142030]">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-mono-telemetry text-[10.5px] tracking-[0.18em] text-[#2B6E7D] uppercase">
          02 · Bracket Builder
        </p>
        <button
          type="button"
          onClick={onToggleFocusMode}
          className="font-ui whitespace-nowrap border-b border-[#142030]/40 pb-0.5 text-[11px] text-[#142030]/80 hover:border-[#C46A41] hover:text-[#C46A41]"
        >
          {focusMode ? '3D View' : 'Focus Mode ↗'}
        </button>
      </div>

      {/* Inline Editable Tournament Title */}
      <input
        type="text"
        value={bracket.title}
        onChange={(e) => setBracketMeta({ title: e.target.value })}
        aria-label="Tournament Title"
        placeholder="Tournament Name"
        className="font-editorial mt-1.5 w-full border-b border-transparent bg-transparent text-[clamp(1.9rem,3.4vw,2.6rem)] leading-[1.08] text-[#142030] focus:border-[#2B6E7D] focus:outline-none"
      />

      {/* Setup Strip: Sport & Format */}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px]">
        <div className="flex flex-wrap items-center gap-x-2.5">
          {SPORT_OPTIONS.map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setBracketMeta({ sport: sp })}
              className={`font-ui transition-opacity ${
                bracket.sport === sp
                  ? 'font-semibold text-[#2B6E7D] underline underline-offset-4 opacity-100'
                  : 'text-[#142030] opacity-50 hover:opacity-85'
              }`}
            >
              {sp}
            </button>
          ))}
        </div>
        <span className="text-[#142030]/25" aria-hidden="true">|</span>
        <div className="flex flex-wrap items-center gap-x-2.5">
          {FORMAT_OPTIONS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setBracketMeta({ format: f.id });
                setSelectedRoundIdx(0);
              }}
              className={`font-mono-telemetry text-[11px] transition-opacity ${
                bracket.format === f.id
                  ? 'font-semibold text-[#C46A41] underline underline-offset-4 opacity-100'
                  : 'text-[#142030] opacity-50 hover:opacity-85'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main View Tabs */}
      <div className="mt-4 flex items-center justify-between border-b border-[#142030]/12">
        <div className="flex items-center gap-6">
          {[
            { id: 'bracket', label: bracket.format === 'rr-4' ? 'Matches & Table' : 'Bracket' },
            { id: 'teams', label: `Teams (${bracket.teams.length})` },
          ].map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as 'bracket' | 'teams')}
                className={`font-ui relative pb-2 text-[12.5px] transition-opacity ${
                  active ? 'font-medium text-[#142030] opacity-100' : 'text-[#142030] opacity-45 hover:opacity-80'
                }`}
              >
                {t.label}
                {active && (
                  <span className="absolute right-0 -bottom-[1px] left-0 h-[1.5px] bg-[#2B6E7D]" />
                )}
              </button>
            );
          })}
        </div>
        {champion && (
          <span className="font-mono-telemetry pb-2 text-[10.5px] font-semibold text-[#C46A41]">
            Champion: {champion}
          </span>
        )}
      </div>

      {/* TAB 1: BRACKET OR ROUND ROBIN */}
      {tab === 'bracket' && (
        <div className="mt-3 space-y-4">
          {bracket.format === 'rr-4' ? (
            <div className={focusMode ? 'grid gap-8 md:grid-cols-2' : 'space-y-4'}>
              {/* Round Robin Standings */}
              <div>
                <p className="font-mono-telemetry mb-1.5 text-[10px] tracking-[0.14em] text-[#2B6E7D] uppercase">
                  Standings
                </p>
                <div className="divide-y divide-[#142030]/10 border-y border-[#142030]/12 text-[12px]">
                  <div className="font-mono-telemetry grid grid-cols-[1fr_24px_24px_24px_34px_28px] py-1.5 text-[10px] text-[#142030]/50">
                    <span>Team</span>
                    <span className="text-right">P</span>
                    <span className="text-right">W</span>
                    <span className="text-right">L</span>
                    <span className="text-right">Diff</span>
                    <span className="text-right">Pts</span>
                  </div>
                  {standings.map((row) => (
                    <div
                      key={row.team}
                      className="grid grid-cols-[1fr_24px_24px_24px_34px_28px] items-center py-1.5"
                    >
                      <span className="font-ui truncate font-medium">{row.team}</span>
                      <span className="font-mono-telemetry text-right text-[11px]">{row.played}</span>
                      <span className="font-mono-telemetry text-right text-[11px]">{row.won}</span>
                      <span className="font-mono-telemetry text-right text-[11px]">{row.lost}</span>
                      <span className="font-mono-telemetry text-right text-[11px]">
                        {row.diff >= 0 ? `+${row.diff}` : row.diff}
                      </span>
                      <span className="font-mono-telemetry text-right text-[11px] font-semibold text-[#2B6E7D]">
                        {row.points}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Round Robin Fixtures */}
              <div>
                <p className="font-mono-telemetry mb-1 text-[10px] tracking-[0.14em] text-[#2B6E7D] uppercase">
                  Fixtures
                </p>
                <div className="editorial-scroll max-h-[240px] divide-y divide-[#142030]/10 overflow-y-auto pr-1">
                  {bracket.matches.map((m) => renderMatchRow(m))}
                </div>
              </div>
            </div>
          ) : focusMode ? (
            /* Full Multi-Column Knockout Tree in Focus Mode */
            <div className="editorial-scroll flex gap-8 overflow-x-auto pb-2">
              {rounds.map(([rIdx, rMatches]) => (
                <div key={rIdx} className="min-w-[200px] flex-1">
                  <p className="font-mono-telemetry mb-2 border-b border-[#142030]/15 pb-1 text-[10.5px] font-semibold text-[#2B6E7D] uppercase">
                    {rMatches[0]?.roundLabel}
                  </p>
                  <div className="divide-y divide-[#142030]/10">
                    {rMatches.map((m) => renderMatchRow(m))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Compact Round-Tabbed View for 3D Right Stage & Mobile */
            <>
              <div className="flex flex-wrap items-center gap-4 border-b border-[#142030]/10 pb-2">
                {rounds.map(([rIdx, rMatches]) => (
                  <button
                    key={rIdx}
                    type="button"
                    onClick={() => setSelectedRoundIdx(rIdx)}
                    className={`font-mono-telemetry text-[11px] transition-opacity ${
                      safeRoundIdx === rIdx
                        ? 'font-semibold text-[#C46A41] underline underline-offset-4 opacity-100'
                        : 'text-[#142030] opacity-50 hover:opacity-85'
                    }`}
                  >
                    {rMatches[0]?.roundLabel}
                  </button>
                ))}
              </div>

              <div className="editorial-scroll max-h-[250px] divide-y divide-[#142030]/10 overflow-y-auto pr-1">
                {activeRoundMatches.map((m) => renderMatchRow(m))}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: EDITABLE TEAMS */}
      {tab === 'teams' && (
        <div
          className={`editorial-scroll mt-3 max-h-[280px] gap-x-6 gap-y-2 overflow-y-auto pr-1 ${
            bracket.teams.length > 4 ? 'grid sm:grid-cols-2' : 'space-y-1.5'
          }`}
        >
          {bracket.teams.map((tm, idx) => (
            <div key={idx} className="flex items-center gap-2.5 border-b border-[#142030]/14 py-1.5">
              <span className="font-mono-telemetry w-5 text-[10px] text-[#142030]/45">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <input
                type="text"
                value={tm}
                onChange={(e) => updateTeamName(idx, e.target.value)}
                aria-label={`Seed ${idx + 1} team name`}
                className="font-ui w-full bg-transparent text-[13px] text-[#142030] focus:outline-none"
              />
            </div>
          ))}
        </div>
      )}

      {/* Real Action Utilities Footer */}
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#142030]/12 pt-3 text-[12px]">
        <button
          type="button"
          onClick={() => void copyShareableBracketLink()}
          className="font-ui border-b border-[#2B6E7D] pb-0.5 font-medium text-[#2B6E7D] hover:text-[#142030]"
        >
          Copy Shareable Bracket Link
        </button>
        <button
          type="button"
          onClick={() => downloadBracketPng(bracket)}
          className="font-ui border-b border-[#142030]/45 pb-0.5 text-[#142030] hover:border-[#C46A41] hover:text-[#C46A41]"
        >
          Download Bracket PNG →
        </button>
        <button
          type="button"
          onClick={resetBracket}
          className="font-ui ml-auto text-[#142030]/50 hover:text-[#C46A41]"
        >
          Reset
        </button>
      </div>
    </article>
  );
};
