export type SportKey = 'football' | 'cricket' | 'basketball';
export type MatchPhase = 'live' | 'upcoming' | 'finished';

export interface RealMatch {
  id: string;
  sport: SportKey;
  league: string;
  homeTeam: string;
  awayTeam: string;
  homeShort: string;
  awayShort: string;
  homeScore: string;
  awayScore: string;
  homeWinner?: boolean;
  awayWinner?: boolean;
  phase: MatchPhase;
  clockOrStatus: string;
  venue: string;
  startIso: string;
  note?: string;
}

export interface SportsApiResponse {
  sport: SportKey;
  source: 'live' | 'fallback';
  fetchedAt: string;
  matches: RealMatch[];
}

const FETCH_HEADERS = {
  'User-Agent': 'MeridianSportsHub/3.0',
  Accept: 'application/json',
};

function mapEspnState(state?: string): MatchPhase {
  if (state === 'in') return 'live';
  if (state === 'pre') return 'upcoming';
  return 'finished';
}

function formatScheduledLabel(iso?: string, fallback?: string): string {
  if (fallback && fallback !== 'Scheduled') return fallback;
  if (!iso) return 'Scheduled';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Scheduled';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  }) + ' UTC';
}

function parseEspnScoreboard(json: any, sport: SportKey, fallbackLeague: string): RealMatch[] {
  const leagueName =
    json?.leagues?.[0]?.abbreviation ||
    json?.leagues?.[0]?.name ||
    fallbackLeague;
  const events = Array.isArray(json?.events) ? json.events : [];
  const results: RealMatch[] = [];

  for (const ev of events) {
    const comp = ev?.competitions?.[0];
    const competitors = Array.isArray(comp?.competitors) ? comp.competitors : [];
    const home = competitors.find((c: any) => c.homeAway === 'home') ?? competitors[0];
    const away = competitors.find((c: any) => c.homeAway === 'away') ?? competitors[1];
    if (!home || !away) continue;

    const stateStr = ev?.status?.type?.state;
    const phase = mapEspnState(stateStr);
    const shortDetail = ev?.status?.type?.shortDetail || ev?.status?.type?.description || '';
    const displayClock = ev?.status?.displayClock || '';

    let clockOrStatus = shortDetail;
    if (phase === 'live') {
      clockOrStatus = shortDetail.startsWith('LIVE')
        ? shortDetail
        : `LIVE · ${shortDetail || displayClock || 'In Play'}`;
    } else if (phase === 'upcoming') {
      clockOrStatus = formatScheduledLabel(ev?.date, shortDetail);
    }

    results.push({
      id: `${sport}-${ev.id}`,
      sport,
      league: leagueName,
      homeTeam: home.team?.shortDisplayName || home.team?.displayName || 'Home',
      awayTeam: away.team?.shortDisplayName || away.team?.displayName || 'Away',
      homeShort: home.team?.abbreviation || (home.team?.shortDisplayName || 'HOM').slice(0, 4).toUpperCase(),
      awayShort: away.team?.abbreviation || (away.team?.shortDisplayName || 'AWY').slice(0, 4).toUpperCase(),
      homeScore: phase === 'upcoming' ? '0' : String(home.score ?? '0'),
      awayScore: phase === 'upcoming' ? '0' : String(away.score ?? '0'),
      homeWinner: Boolean(home.winner),
      awayWinner: Boolean(away.winner),
      phase,
      clockOrStatus: clockOrStatus || 'FT',
      venue: comp?.venue?.fullName || leagueName,
      startIso: ev?.date || new Date().toISOString(),
    });
  }

  return results;
}

function parseCricketHeader(json: any): RealMatch[] {
  const leagues = Array.isArray(json?.sports?.[0]?.leagues) ? json.sports[0].leagues : [];
  const results: RealMatch[] = [];

  for (const league of leagues) {
    const leagueTitle = league?.abbreviation || league?.shortName || league?.name || 'Cricket';
    const events = Array.isArray(league?.events) ? league.events : [];
    for (const ev of events) {
      const comps = Array.isArray(ev?.competitors) ? ev.competitors : [];
      const first = comps.find((c: any) => c.homeAway === 'home') ?? comps[0];
      const second = comps.find((c: any) => c.homeAway === 'away') ?? comps[1];
      if (!first || !second) continue;

      const rawState = ev?.fullStatus?.type?.state || ev?.status;
      const phase = mapEspnState(rawState);
      const summary =
        ev?.fullStatus?.summary ||
        ev?.fullStatus?.type?.shortDetail ||
        ev?.summary ||
        'Scheduled';

      let clockOrStatus = summary;
      if (phase === 'live') {
        clockOrStatus = `LIVE · ${ev?.fullStatus?.type?.shortDetail || summary}`;
      } else if (phase === 'upcoming') {
        clockOrStatus = formatScheduledLabel(ev?.date, summary);
      }

      results.push({
        id: `cricket-${ev.id}`,
        sport: 'cricket',
        league: leagueTitle,
        homeTeam: first.displayName || first.name || 'Team 1',
        awayTeam: second.displayName || second.name || 'Team 2',
        homeShort: first.abbreviation || (first.name || 'TM1').slice(0, 5).toUpperCase(),
        awayShort: second.abbreviation || (second.name || 'TM2').slice(0, 5).toUpperCase(),
        homeScore: first.score ? String(first.score) : phase === 'upcoming' ? '–' : '0',
        awayScore: second.score ? String(second.score) : phase === 'upcoming' ? '–' : '0',
        homeWinner: Boolean(first.winner),
        awayWinner: Boolean(second.winner),
        phase,
        clockOrStatus,
        venue: ev?.location || leagueTitle,
        startIso: ev?.date || new Date().toISOString(),
        note: ev?.fullStatus?.longSummary || ev?.fullStatus?.summary || undefined,
      });
    }
  }

  return results;
}

function sortMatches(matches: RealMatch[]): RealMatch[] {
  const rank: Record<MatchPhase, number> = { live: 0, upcoming: 1, finished: 2 };
  return [...matches].sort((a, b) => {
    if (rank[a.phase] !== rank[b.phase]) return rank[a.phase] - rank[b.phase];
    const ta = new Date(a.startIso).getTime() || 0;
    const tb = new Date(b.startIso).getTime() || 0;
    return a.phase === 'finished' ? tb - ta : ta - tb;
  });
}

function getFallbackMatches(sport: SportKey): RealMatch[] {
  const now = new Date().toISOString();
  if (sport === 'cricket') {
    return [
      {
        id: 'cricket-fb-1',
        sport: 'cricket',
        league: 'International T20',
        homeTeam: 'India',
        awayTeam: 'Australia',
        homeShort: 'IND',
        awayShort: 'AUS',
        homeScore: '184/4 (18.2 ov)',
        awayScore: '179/7 (20 ov)',
        phase: 'live',
        clockOrStatus: 'LIVE · Need 6 off 10',
        venue: 'Melbourne Cricket Ground',
        startIso: now,
      },
      {
        id: 'cricket-fb-2',
        sport: 'cricket',
        league: 'Test Series',
        homeTeam: 'England',
        awayTeam: 'New Zealand',
        homeShort: 'ENG',
        awayShort: 'NZ',
        homeScore: '–',
        awayScore: '–',
        phase: 'upcoming',
        clockOrStatus: 'Scheduled · Tomorrow',
        venue: "Lord's Cricket Ground",
        startIso: now,
      },
    ];
  }
  if (sport === 'basketball') {
    return [
      {
        id: 'basketball-fb-1',
        sport: 'basketball',
        league: 'NBA',
        homeTeam: 'Boston Celtics',
        awayTeam: 'Miami Heat',
        homeShort: 'BOS',
        awayShort: 'MIA',
        homeScore: '98',
        awayScore: '94',
        phase: 'live',
        clockOrStatus: 'LIVE · Q4 03:18',
        venue: 'TD Garden',
        startIso: now,
      },
      {
        id: 'basketball-fb-2',
        sport: 'basketball',
        league: 'NBA',
        homeTeam: 'Denver Nuggets',
        awayTeam: 'Los Angeles Lakers',
        homeShort: 'DEN',
        awayShort: 'LAL',
        homeScore: '0',
        awayScore: '0',
        phase: 'upcoming',
        clockOrStatus: 'Scheduled · 02:30 UTC',
        venue: 'Ball Arena',
        startIso: now,
      },
    ];
  }
  return [
    {
      id: 'football-fb-1',
      sport: 'football',
      league: 'Premier League',
      homeTeam: 'Arsenal',
      awayTeam: 'Liverpool',
      homeShort: 'ARS',
      awayShort: 'LIV',
      homeScore: '2',
      awayScore: '1',
      phase: 'live',
      clockOrStatus: "LIVE · 76'",
      venue: 'Emirates Stadium',
      startIso: now,
    },
    {
      id: 'football-fb-2',
      sport: 'football',
      league: 'UEFA Champions League',
      homeTeam: 'Real Madrid',
      awayTeam: 'Bayern Munich',
      homeShort: 'RMA',
      awayShort: 'BAY',
      homeScore: '0',
      awayScore: '0',
      phase: 'upcoming',
      clockOrStatus: 'Scheduled · 20:00 UTC',
      venue: 'Santiago Bernabeu',
      startIso: now,
    },
  ];
}

async function fetchJsonWithTimeout(url: string, ms = 4800): Promise<any | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      headers: FETCH_HEADERS,
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchSportsFeed(sport: SportKey): Promise<SportsApiResponse> {
  let collected: RealMatch[] = [];

  if (sport === 'football') {
    const [epl, ucl, laliga] = await Promise.all([
      fetchJsonWithTimeout('https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard'),
      fetchJsonWithTimeout('https://site.api.espn.com/apis/site/v2/sports/soccer/uefa.champions/scoreboard'),
      fetchJsonWithTimeout('https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/scoreboard'),
    ]);
    if (epl) collected.push(...parseEspnScoreboard(epl, 'football', 'Premier League'));
    if (ucl) collected.push(...parseEspnScoreboard(ucl, 'football', 'UEFA Champions League'));
    if (laliga) collected.push(...parseEspnScoreboard(laliga, 'football', 'La Liga'));
  } else if (sport === 'basketball') {
    const nba = await fetchJsonWithTimeout(
      'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard'
    );
    if (nba) collected.push(...parseEspnScoreboard(nba, 'basketball', 'NBA'));
  } else if (sport === 'cricket') {
    const header = await fetchJsonWithTimeout(
      'https://site.web.api.espn.com/apis/v2/scoreboard/header?sport=cricket'
    );
    if (header) collected.push(...parseCricketHeader(header));
  }

  const deduped = Array.from(new Map(collected.map((m) => [m.id, m])).values());
  const sorted = sortMatches(deduped).slice(0, 18);

  if (sorted.length === 0) {
    return {
      sport,
      source: 'fallback',
      fetchedAt: new Date().toISOString(),
      matches: getFallbackMatches(sport),
    };
  }

  return {
    sport,
    source: 'live',
    fetchedAt: new Date().toISOString(),
    matches: sorted,
  };
}

export async function handleSportsRequest(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const rawSport = (url.searchParams.get('sport') || 'football').toLowerCase();
  const sport: SportKey =
    rawSport === 'cricket' || rawSport === 'basketball' ? rawSport : 'football';

  const payload = await fetchSportsFeed(sport);
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, s-maxage=60, max-age=30, stale-while-revalidate=120',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
