import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { RealMatch, SportKey, SportsApiResponse } from '../../worker/sportsApi';
import {
  BracketFormat,
  BracketSport,
  BracketState,
  createInitialBracket,
  decodeBracketFromHash,
  encodeBracketToHash,
  extractNumericScore,
  getBracketChampion,
  recalculateBracket,
} from '../lib/bracketEngine';
import { audioEngine } from '../lib/audioEngine';

export interface UserPick {
  matchId: string;
  source: 'live' | 'bracket';
  league: string;
  homeTeam: string;
  awayTeam: string;
  pickedWinner: string;
  predictedScoreA: string;
  predictedScoreB: string;
  lockedAt: string;
}

export type PickGrade = 'exact' | 'correct' | 'missed' | 'pending';

export interface GradedPick extends UserPick {
  grade: PickGrade;
  actualScoreLabel?: string;
}

export interface ToastItem {
  id: string;
  title: string;
  subtitle?: string;
  accent?: string;
}

export interface HorizonTelemetry {
  accuracy: number;
  correct: number;
  exact: number;
  settled: number;
  streak: number;
  lockedCount: number;
  liveCount: number;
  featuredLine: string;
  featuredSubline: string;
  bracketSummary: string;
}

interface PersistedHubState {
  bracket: BracketState;
  picks: Record<string, UserPick>;
}

const STORAGE_KEY = 'meridian_live_hub_v4';

function loadInitialHubState(): { state: PersistedHubState; loadedFromHash: boolean } {
  const hashBracket =
    typeof window !== 'undefined' ? decodeBracketFromHash(window.location.hash) : null;

  try {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    const parsed = raw ? (JSON.parse(raw) as Partial<PersistedHubState>) : {};
    return {
      state: {
        bracket: hashBracket ?? parsed.bracket ?? createInitialBracket('ko-8', 'Football', 'Turf Cup'),
        picks: parsed.picks ?? {},
      },
      loadedFromHash: Boolean(hashBracket),
    };
  } catch {
    return {
      state: {
        bracket: hashBracket ?? createInitialBracket('ko-8', 'Football', 'Turf Cup'),
        picks: {},
      },
      loadedFromHash: Boolean(hashBracket),
    };
  }
}

interface ArenaContextValue {
  feeds: Record<SportKey, RealMatch[]>;
  feedSource: Record<SportKey, 'live' | 'fallback'>;
  feedUpdatedAt: string | null;
  isRefreshing: boolean;
  refreshFeeds: () => Promise<void>;
  activeSport: SportKey;
  setActiveSport: (sport: SportKey) => void;
  selectedMatchId: string | null;
  setSelectedMatchId: (id: string) => void;
  selectedMatch: RealMatch | null;
  watchPartyOpen: boolean;
  setWatchPartyOpen: (open: boolean) => void;
  bracket: BracketState;
  loadedFromHash: boolean;
  setBracketMeta: (patch: { title?: string; sport?: BracketSport; format?: BracketFormat }) => void;
  updateTeamName: (index: number, name: string) => void;
  updateMatchScore: (matchId: string, side: 'A' | 'B', score: string) => void;
  selectTiebreakWinner: (matchId: string, winner: string) => void;
  resetBracket: () => void;
  copyShareableBracketLink: () => Promise<string>;
  picks: Record<string, UserPick>;
  gradedPicks: GradedPick[];
  pickStats: { accuracy: number; correct: number; exact: number; settled: number; streak: number };
  lockPick: (
    fixture: {
      id: string;
      source: 'live' | 'bracket';
      league: string;
      homeTeam: string;
      awayTeam: string;
    },
    pickedWinner: string,
    predictedScoreA?: string,
    predictedScoreB?: string
  ) => void;
  removePick: (matchId: string) => void;
  ledHeadline: string;
  horizonTelemetry: HorizonTelemetry;
  toasts: ToastItem[];
  pushToast: (title: string, subtitle?: string, accent?: string) => void;
  dismissToast: (id: string) => void;
}

const ArenaContext = createContext<ArenaContextValue | null>(null);

export const MeridianProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadInitialHubState(), []);
  const [hubState, setHubState] = useState<PersistedHubState>(initial.state);
  const [feeds, setFeeds] = useState<Record<SportKey, RealMatch[]>>({
    football: [],
    cricket: [],
    basketball: [],
  });
  const [feedSource, setFeedSource] = useState<Record<SportKey, 'live' | 'fallback'>>({
    football: 'live',
    cricket: 'live',
    basketball: 'live',
  });
  const [feedUpdatedAt, setFeedUpdatedAt] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeSport, setActiveSport] = useState<SportKey>('football');
  const [selectedMatchId, setSelectedMatchIdState] = useState<string | null>(null);
  const [watchPartyOpen, setWatchPartyOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(hubState));
    } catch {
      // Ignore quota restriction
    }
  }, [hubState]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((title: string, subtitle?: string, accent = '#38BDF8') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, subtitle, accent }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const refreshFeeds = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const sports: SportKey[] = ['football', 'cricket', 'basketball'];
      const results = await Promise.all(
        sports.map(async (sp) => {
          const res = await fetch(`/api/sports?sport=${sp}`);
          if (!res.ok) throw new Error(`Feed ${sp} returned ${res.status}`);
          return (await res.json()) as SportsApiResponse;
        })
      );

      const nextFeeds: Record<SportKey, RealMatch[]> = {
        football: [],
        cricket: [],
        basketball: [],
      };
      const nextSources: Record<SportKey, 'live' | 'fallback'> = {
        football: 'live',
        cricket: 'live',
        basketball: 'live',
      };

      for (const r of results) {
        nextFeeds[r.sport] = r.matches;
        nextSources[r.sport] = r.source;
      }

      setFeeds(nextFeeds);
      setFeedSource(nextSources);
      setFeedUpdatedAt(new Date().toISOString());
    } catch {
      // Retain existing feeds cleanly if transient network failure occurs
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void refreshFeeds();
    const id = window.setInterval(() => {
      void refreshFeeds();
    }, 60_000);
    return () => window.clearInterval(id);
  }, [refreshFeeds]);

  const allMatches = useMemo(
    () => [...feeds.football, ...feeds.cricket, ...feeds.basketball],
    [feeds]
  );

  // Pick a sensible initial spotlight match once feeds load
  useEffect(() => {
    if (selectedMatchId && allMatches.some((m) => m.id === selectedMatchId)) return;
    const sportList = feeds[activeSport];
    const preferred =
      sportList.find((m) => m.phase === 'live') ??
      sportList[0] ??
      allMatches.find((m) => m.phase === 'live') ??
      allMatches[0];
    if (preferred) {
      setSelectedMatchIdState(preferred.id);
    }
  }, [feeds, activeSport, allMatches, selectedMatchId]);

  const selectedMatch = useMemo(() => {
    if (selectedMatchId) {
      const found = allMatches.find((m) => m.id === selectedMatchId);
      if (found) return found;
    }
    return feeds[activeSport][0] ?? allMatches[0] ?? null;
  }, [selectedMatchId, allMatches, feeds, activeSport]);

  const setSelectedMatchId = useCallback((id: string) => {
    setSelectedMatchIdState(id);
    audioEngine.playClick(540);
  }, []);

  // Bracket actions
  const setBracketMeta = useCallback(
    (patch: { title?: string; sport?: BracketSport; format?: BracketFormat }) => {
      setHubState((prev) => {
        if (patch.format && patch.format !== prev.bracket.format) {
          const fresh = createInitialBracket(
            patch.format,
            patch.sport ?? prev.bracket.sport,
            patch.title ?? prev.bracket.title
          );
          return { ...prev, bracket: fresh };
        }
        return {
          ...prev,
          bracket: {
            ...prev.bracket,
            title: patch.title ?? prev.bracket.title,
            sport: patch.sport ?? prev.bracket.sport,
            updatedAt: new Date().toISOString(),
          },
        };
      });
    },
    []
  );

  const updateTeamName = useCallback((index: number, name: string) => {
    setHubState((prev) => {
      const nextTeams = [...prev.bracket.teams];
      nextTeams[index] = name;
      const nextBracket = recalculateBracket({ ...prev.bracket, teams: nextTeams });
      return { ...prev, bracket: nextBracket };
    });
  }, []);

  const updateMatchScore = useCallback((matchId: string, side: 'A' | 'B', score: string) => {
    setHubState((prev) => {
      const nextMatches = prev.bracket.matches.map((m) =>
        m.id === matchId
          ? {
              ...m,
              scoreA: side === 'A' ? score : m.scoreA,
              scoreB: side === 'B' ? score : m.scoreB,
              winner: null,
            }
          : m
      );
      const nextBracket = recalculateBracket({ ...prev.bracket, matches: nextMatches });
      return { ...prev, bracket: nextBracket };
    });
  }, []);

  const selectTiebreakWinner = useCallback((matchId: string, winner: string) => {
    setHubState((prev) => {
      const nextMatches = prev.bracket.matches.map((m) =>
        m.id === matchId ? { ...m, winner } : m
      );
      const nextBracket = recalculateBracket({ ...prev.bracket, matches: nextMatches });
      return { ...prev, bracket: nextBracket };
    });
  }, []);

  const resetBracket = useCallback(() => {
    setHubState((prev) => ({
      ...prev,
      bracket: createInitialBracket(prev.bracket.format, prev.bracket.sport, prev.bracket.title),
    }));
    if (window.location.hash.includes('bracket=')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    pushToast('Bracket Reset', 'Cleared scores cleanly for a fresh tournament.', '#2B6E7D');
  }, [pushToast]);

  const copyShareableBracketLink = useCallback(async (): Promise<string> => {
    const encoded = encodeBracketToHash(hubState.bracket);
    const nextUrl = `${window.location.origin}${window.location.pathname}#bracket=${encoded}`;
    window.history.replaceState(null, '', `#bracket=${encoded}`);
    try {
      await navigator.clipboard.writeText(nextUrl);
      pushToast('Shareable Bracket Link Copied', 'Anyone opening this link sees the live bracket.', '#2B6E7D');
    } catch {
      pushToast('Bracket URL Updated', 'Copy the address bar link to share.', '#2B6E7D');
    }
    return nextUrl;
  }, [hubState.bracket, pushToast]);

  // Matchday Pick actions
  const lockPick = useCallback(
    (
      fixture: {
        id: string;
        source: 'live' | 'bracket';
        league: string;
        homeTeam: string;
        awayTeam: string;
      },
      pickedWinner: string,
      predictedScoreA = '',
      predictedScoreB = ''
    ) => {
      setHubState((prev) => ({
        ...prev,
        picks: {
          ...prev.picks,
          [fixture.id]: {
            matchId: fixture.id,
            source: fixture.source,
            league: fixture.league,
            homeTeam: fixture.homeTeam,
            awayTeam: fixture.awayTeam,
            pickedWinner,
            predictedScoreA: predictedScoreA.trim(),
            predictedScoreB: predictedScoreB.trim(),
            lockedAt: new Date().toISOString(),
          },
        },
      }));
      audioEngine.playChime();
      pushToast('Matchday Pick Saved', `${fixture.homeTeam} vs ${fixture.awayTeam} · ${pickedWinner}`, '#F59E0B');
    },
    [pushToast]
  );

  const removePick = useCallback((matchId: string) => {
    setHubState((prev) => {
      const next = { ...prev.picks };
      delete next[matchId];
      return { ...prev, picks: next };
    });
  }, []);

  // Automatic real result grading across live feed matches + bracket matches
  const gradedPicks = useMemo<GradedPick[]>(() => {
    return Object.values(hubState.picks)
      .sort((a, b) => new Date(b.lockedAt).getTime() - new Date(a.lockedAt).getTime())
      .map((pick) => {
        if (pick.source === 'live') {
          const liveMatch = allMatches.find((m) => m.id === pick.matchId);
          if (!liveMatch || liveMatch.phase !== 'finished') {
            return { ...pick, grade: 'pending' };
          }
          const nHome = extractNumericScore(liveMatch.homeScore);
          const nAway = extractNumericScore(liveMatch.awayScore);
          let actualWinner = 'Draw';
          if (liveMatch.homeWinner) actualWinner = liveMatch.homeTeam;
          else if (liveMatch.awayWinner) actualWinner = liveMatch.awayTeam;
          else if (nHome !== null && nAway !== null) {
            if (nHome > nAway) actualWinner = liveMatch.homeTeam;
            else if (nAway > nHome) actualWinner = liveMatch.awayTeam;
          }

          const scoreLabel = `${liveMatch.homeScore}–${liveMatch.awayScore}`;
          const exactMatch =
            pick.predictedScoreA !== '' &&
            pick.predictedScoreB !== '' &&
            nHome !== null &&
            nAway !== null &&
            extractNumericScore(pick.predictedScoreA) === nHome &&
            extractNumericScore(pick.predictedScoreB) === nAway;

          if (exactMatch && pick.pickedWinner === actualWinner) {
            return { ...pick, grade: 'exact', actualScoreLabel: scoreLabel };
          }
          if (pick.pickedWinner === actualWinner) {
            return { ...pick, grade: 'correct', actualScoreLabel: scoreLabel };
          }
          return { ...pick, grade: 'missed', actualScoreLabel: scoreLabel };
        }

        // Bracket match grading
        const bMatch = hubState.bracket.matches.find((m) => m.id === pick.matchId);
        if (!bMatch || !bMatch.winner) {
          return { ...pick, grade: 'pending' };
        }
        const nA = extractNumericScore(bMatch.scoreA);
        const nB = extractNumericScore(bMatch.scoreB);
        const scoreLabel = `${bMatch.scoreA}–${bMatch.scoreB}`;
        const exactMatch =
          pick.predictedScoreA !== '' &&
          pick.predictedScoreB !== '' &&
          nA !== null &&
          nB !== null &&
          extractNumericScore(pick.predictedScoreA) === nA &&
          extractNumericScore(pick.predictedScoreB) === nB;

        if (exactMatch && pick.pickedWinner === bMatch.winner) {
          return { ...pick, grade: 'exact', actualScoreLabel: scoreLabel };
        }
        if (pick.pickedWinner === bMatch.winner) {
          return { ...pick, grade: 'correct', actualScoreLabel: scoreLabel };
        }
        return { ...pick, grade: 'missed', actualScoreLabel: scoreLabel };
      });
  }, [hubState.picks, allMatches, hubState.bracket.matches]);

  const pickStats = useMemo(() => {
    const settledList = gradedPicks.filter((p) => p.grade !== 'pending');
    const exact = settledList.filter((p) => p.grade === 'exact').length;
    const correct = settledList.filter((p) => p.grade === 'exact' || p.grade === 'correct').length;
    const settled = settledList.length;
    const accuracy = settled > 0 ? Math.round((correct / settled) * 100) : 0;

    let streak = 0;
    for (const item of settledList) {
      if (item.grade === 'exact' || item.grade === 'correct') streak += 1;
      else break;
    }
    return { accuracy, correct, exact, settled, streak };
  }, [gradedPicks]);

  const ledHeadline = useMemo(() => {
    const spotlight = selectedMatch;
    const otherLive = allMatches.filter((m) => m.id !== spotlight?.id && m.phase === 'live').slice(0, 3);
    const items: RealMatch[] = spotlight ? [spotlight, ...otherLive] : allMatches.slice(0, 4);

    if (items.length === 0) {
      return 'MERIDIAN ARENA   ◆   SYNCING LIVE SCOREBOARD FEEDS   ◆   FOOTBALL · CRICKET · BASKETBALL   ◆   ';
    }

    const formatted = items.map(
      (m) =>
        `${m.league.toUpperCase()} · ${m.homeTeam.toUpperCase()} ${m.homeScore} - ${m.awayScore} ${m.awayTeam.toUpperCase()} · ${m.clockOrStatus.toUpperCase()}`
    );
    return `${formatted.join('   ◆   ')}   ◆   `;
  }, [selectedMatch, allMatches]);

  const horizonTelemetry = useMemo<HorizonTelemetry>(() => {
    const liveCount = allMatches.filter((m) => m.phase === 'live').length;
    const champ = getBracketChampion(hubState.bracket);
    const bracketSummary = champ
      ? `CHAMPION: ${champ.toUpperCase()}`
      : `${hubState.bracket.title.toUpperCase()} (${hubState.bracket.format.toUpperCase()})`;

    return {
      accuracy: pickStats.accuracy,
      correct: pickStats.correct,
      exact: pickStats.exact,
      settled: pickStats.settled,
      streak: pickStats.streak,
      lockedCount: gradedPicks.length,
      liveCount,
      featuredLine: selectedMatch
        ? `${selectedMatch.homeShort} ${selectedMatch.homeScore} – ${selectedMatch.awayScore} ${selectedMatch.awayShort}`
        : 'LIVE FEED READY',
      featuredSubline: selectedMatch
        ? `${selectedMatch.league} · ${selectedMatch.clockOrStatus}`
        : 'SELECT FIXTURE IN ARENA',
      bracketSummary,
    };
  }, [allMatches, hubState.bracket, pickStats, gradedPicks.length, selectedMatch]);

  const value: ArenaContextValue = {
    feeds,
    feedSource,
    feedUpdatedAt,
    isRefreshing,
    refreshFeeds,
    activeSport,
    setActiveSport,
    selectedMatchId,
    setSelectedMatchId,
    selectedMatch,
    watchPartyOpen,
    setWatchPartyOpen,
    bracket: hubState.bracket,
    loadedFromHash: initial.loadedFromHash,
    setBracketMeta,
    updateTeamName,
    updateMatchScore,
    selectTiebreakWinner,
    resetBracket,
    copyShareableBracketLink,
    picks: hubState.picks,
    gradedPicks,
    pickStats,
    lockPick,
    removePick,
    ledHeadline,
    horizonTelemetry,
    toasts,
    pushToast,
    dismissToast,
  };

  return <ArenaContext.Provider value={value}>{children}</ArenaContext.Provider>;
};

export function useMeridian(): ArenaContextValue {
  const ctx = useContext(ArenaContext);
  if (!ctx) throw new Error('useMeridian must be used inside MeridianProvider');
  return ctx;
}
