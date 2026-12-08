export type BracketFormat = 'ko-4' | 'ko-8' | 'ko-16' | 'rr-4';
export type BracketSport = 'Football' | 'Cricket' | 'Basketball' | 'Badminton';

export interface BracketMatch {
  id: string;
  roundIndex: number; // 0 = earliest round
  slotIndex: number;
  roundLabel: string;
  teamA: string;
  teamB: string;
  scoreA: string;
  scoreB: string;
  winner: string | null; // Resolved by score or explicit pick when tied
}

export interface BracketState {
  title: string;
  sport: BracketSport;
  format: BracketFormat;
  teams: string[];
  matches: BracketMatch[];
  updatedAt: string;
}

export interface RoundRobinRow {
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  diff: number;
  points: number;
}

export function extractNumericScore(raw: string): number | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;
  // Support cricket scores like "164/4" or "182-7" by taking leading run count
  const match = cleaned.match(/^-?\d+/);
  if (!match) return null;
  const val = Number(match[0]);
  return Number.isFinite(val) ? val : null;
}

function getRoundLabel(totalRounds: number, roundIdx: number): string {
  const fromFinal = totalRounds - 1 - roundIdx;
  if (fromFinal === 0) return 'Final';
  if (fromFinal === 1) return 'Semifinals';
  if (fromFinal === 2) return 'Quarterfinals';
  return 'Round of 16';
}

export function createInitialBracket(
  format: BracketFormat = 'ko-8',
  sport: BracketSport = 'Football',
  title = 'Turf Cup'
): BracketState {
  const count = format === 'ko-16' ? 16 : format === 'ko-8' ? 8 : 4;
  const teams = Array.from({ length: count }, (_, i) => `Team ${i + 1}`);
  const matches = buildMatchesFromTeams(format, teams);
  return {
    title,
    sport,
    format,
    teams,
    matches,
    updatedAt: new Date().toISOString(),
  };
}

export function buildMatchesFromTeams(
  format: BracketFormat,
  teams: string[],
  existingScores?: Record<string, { scoreA: string; scoreB: string; manualWinner?: string | null }>
): BracketMatch[] {
  if (format === 'rr-4') {
    const t = teams.slice(0, 4);
    const pairs: Array<[number, number, number]> = [
      [0, 1, 0],
      [2, 3, 0],
      [0, 2, 1],
      [1, 3, 1],
      [0, 3, 2],
      [1, 2, 2],
    ];
    return pairs.map(([a, b, r], idx) => {
      const id = `rr-${idx}`;
      const prev = existingScores?.[id];
      const sA = prev?.scoreA ?? '';
      const sB = prev?.scoreB ?? '';
      const nA = extractNumericScore(sA);
      const nB = extractNumericScore(sB);
      let winner: string | null = null;
      if (nA !== null && nB !== null) {
        if (nA > nB) winner = t[a];
        else if (nB > nA) winner = t[b];
        else if (prev?.manualWinner === t[a] || prev?.manualWinner === t[b]) winner = prev.manualWinner;
      }
      return {
        id,
        roundIndex: r,
        slotIndex: idx,
        roundLabel: `Round ${r + 1}`,
        teamA: t[a] || `Team ${a + 1}`,
        teamB: t[b] || `Team ${b + 1}`,
        scoreA: sA,
        scoreB: sB,
        winner,
      };
    });
  }

  const size = format === 'ko-16' ? 16 : format === 'ko-8' ? 8 : 4;
  const totalRounds = Math.log2(size);
  const padded = Array.from({ length: size }, (_, i) => teams[i] || `Team ${i + 1}`);
  const allMatches: BracketMatch[] = [];

  for (let r = 0; r < totalRounds; r++) {
    const matchCount = size / 2 ** (r + 1);
    const roundLabel = getRoundLabel(totalRounds, r);

    for (let s = 0; s < matchCount; s++) {
      const id = `r${r}-m${s}`;
      let teamA = 'TBD';
      let teamB = 'TBD';

      if (r === 0) {
        teamA = padded[s * 2];
        teamB = padded[s * 2 + 1];
      } else {
        const prevA = allMatches.find((m) => m.roundIndex === r - 1 && m.slotIndex === s * 2);
        const prevB = allMatches.find((m) => m.roundIndex === r - 1 && m.slotIndex === s * 2 + 1);
        teamA = prevA?.winner ?? 'TBD';
        teamB = prevB?.winner ?? 'TBD';
      }

      const prev = existingScores?.[id];
      const scoreA = teamA === 'TBD' ? '' : (prev?.scoreA ?? '');
      const scoreB = teamB === 'TBD' ? '' : (prev?.scoreB ?? '');
      const nA = extractNumericScore(scoreA);
      const nB = extractNumericScore(scoreB);

      let winner: string | null = null;
      if (teamA !== 'TBD' && teamB !== 'TBD' && nA !== null && nB !== null) {
        if (nA > nB) winner = teamA;
        else if (nB > nA) winner = teamB;
        else if (prev?.manualWinner === teamA || prev?.manualWinner === teamB) {
          winner = prev.manualWinner;
        }
      }

      allMatches.push({
        id,
        roundIndex: r,
        slotIndex: s,
        roundLabel,
        teamA,
        teamB,
        scoreA,
        scoreB,
        winner,
      });
    }
  }

  return allMatches;
}

export function recalculateBracket(state: BracketState): BracketState {
  const existingMap: Record<string, { scoreA: string; scoreB: string; manualWinner?: string | null }> = {};
  for (const m of state.matches) {
    existingMap[m.id] = { scoreA: m.scoreA, scoreB: m.scoreB, manualWinner: m.winner };
  }
  return {
    ...state,
    matches: buildMatchesFromTeams(state.format, state.teams, existingMap),
    updatedAt: new Date().toISOString(),
  };
}

export function computeRoundRobinStandings(state: BracketState): RoundRobinRow[] {
  const map = new Map<string, RoundRobinRow>();
  for (const t of state.teams.slice(0, 4)) {
    map.set(t, { team: t, played: 0, won: 0, drawn: 0, lost: 0, diff: 0, points: 0 });
  }

  for (const m of state.matches) {
    const nA = extractNumericScore(m.scoreA);
    const nB = extractNumericScore(m.scoreB);
    if (nA === null || nB === null) continue;
    const rowA = map.get(m.teamA);
    const rowB = map.get(m.teamB);
    if (!rowA || !rowB) continue;

    rowA.played += 1;
    rowB.played += 1;
    rowA.diff += nA - nB;
    rowB.diff += nB - nA;

    if (nA > nB) {
      rowA.won += 1;
      rowA.points += 3;
      rowB.lost += 1;
    } else if (nB > nA) {
      rowB.won += 1;
      rowB.points += 3;
      rowA.lost += 1;
    } else {
      rowA.drawn += 1;
      rowB.drawn += 1;
      rowA.points += 1;
      rowB.points += 1;
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => b.points - a.points || b.diff - a.diff || b.won - a.won
  );
}

export function getBracketChampion(state: BracketState): string | null {
  if (state.format === 'rr-4') {
    const playedCount = state.matches.filter(
      (m) => extractNumericScore(m.scoreA) !== null && extractNumericScore(m.scoreB) !== null
    ).length;
    if (playedCount < state.matches.length) return null;
    return computeRoundRobinStandings(state)[0]?.team ?? null;
  }
  const finalMatch = state.matches[state.matches.length - 1];
  return finalMatch?.winner ?? null;
}

export function encodeBracketToHash(state: BracketState): string {
  const compact = {
    t: state.title,
    s: state.sport,
    f: state.format,
    tm: state.teams,
    sc: state.matches.map((m) => [m.id, m.scoreA, m.scoreB, m.winner ?? '']),
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeBracketFromHash(hashStr: string): BracketState | null {
  try {
    const clean = hashStr.replace(/^#/, '');
    const prefix = 'bracket=';
    const part = clean.split('&').find((p) => p.startsWith(prefix));
    if (!part) return null;
    const b64url = part.slice(prefix.length);
    const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const bin = atob(b64 + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as {
      t?: string;
      s?: BracketSport;
      f?: BracketFormat;
      tm?: string[];
      sc?: Array<[string, string, string, string]>;
    };
    if (!parsed || !parsed.f || !Array.isArray(parsed.tm)) return null;

    const scoreMap: Record<string, { scoreA: string; scoreB: string; manualWinner?: string | null }> = {};
    if (Array.isArray(parsed.sc)) {
      for (const [id, scoreA, scoreB, winner] of parsed.sc) {
        scoreMap[id] = { scoreA: scoreA ?? '', scoreB: scoreB ?? '', manualWinner: winner || null };
      }
    }
    return {
      title: parsed.t || 'Shared Tournament',
      sport: parsed.s || 'Football',
      format: parsed.f,
      teams: parsed.tm,
      matches: buildMatchesFromTeams(parsed.f, parsed.tm, scoreMap),
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
