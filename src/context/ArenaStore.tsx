import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_LEADERBOARD,
  INITIAL_MATCHES,
  LeaderboardEntry,
  MatchItem,
  VAULT_REWARDS,
} from '../data/meridianData';
import { audioEngine } from '../lib/audioEngine';

export interface ExplorerPass {
  id: string;
  name: string;
  club: string;
  role: 'athlete' | 'explorer';
  sport: string;
  entryType: 'Club' | 'Solo';
  issuedAt: string;
}

export interface PointTransaction {
  id: string;
  title: string;
  detail: string;
  delta: number;
  timestamp: string;
  type: 'welcome' | 'prediction' | 'checkin' | 'redemption';
}

export interface PredictionRecord {
  matchId: string;
  winner: string;
  mvp?: string;
  margin?: string;
  lockedAt: string;
  settled: boolean;
  earned: number;
}

export interface CheckInRecord {
  matchId: string;
  venue: string;
  coordsLabel: string;
  photoPreview: string;
  verifiedAt: string;
}

export interface RewardVoucher {
  code: string;
  itemId: string;
  itemName: string;
  cost: number;
  size?: string;
  redeemedAt: string;
}

export interface ToastItem {
  id: string;
  title: string;
  subtitle?: string;
  accent?: string;
}

interface PersistedArenaState {
  pass: ExplorerPass | null;
  points: number;
  transactions: PointTransaction[];
  matches: MatchItem[];
  predictions: Record<string, PredictionRecord>;
  checkIns: Record<string, CheckInRecord>;
  vouchers: RewardVoucher[];
}

const STORAGE_KEY = 'meridian_living_arena_v3';

const DEFAULT_STATE: PersistedArenaState = {
  pass: null,
  points: 0,
  transactions: [],
  matches: INITIAL_MATCHES,
  predictions: {},
  checkIns: {},
  vouchers: [],
};

function loadInitialState(): PersistedArenaState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedArenaState>;
    return {
      pass: parsed.pass ?? null,
      points: typeof parsed.points === 'number' ? parsed.points : 0,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      matches:
        Array.isArray(parsed.matches) && parsed.matches.length > 0
          ? parsed.matches
          : INITIAL_MATCHES,
      predictions: parsed.predictions ?? {},
      checkIns: parsed.checkIns ?? {},
      vouchers: Array.isArray(parsed.vouchers) ? parsed.vouchers : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function makeCode(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${suffix}`;
}

function formatNow(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

interface ArenaContextValue extends PersistedArenaState {
  activeFeedMatchId: string;
  setActiveFeedMatchId: (matchId: string) => void;
  toasts: ToastItem[];
  leaderboard: LeaderboardEntry[];
  userRank: number;
  hitRate: number;
  ledHeadline: string;
  featuredScoreSummary: string;
  pushToast: (title: string, subtitle?: string, accent?: string) => void;
  dismissToast: (id: string) => void;
  issuePass: (payload: Omit<ExplorerPass, 'id' | 'issuedAt'>) => ExplorerPass;
  lockPrediction: (matchId: string, winner: string, mvp?: string, margin?: string) => boolean;
  simulateFeaturedFinal: () => void;
  verifyVenueCheckIn: (matchId: string, coordsLabel: string, photoPreview: string) => boolean;
  redeemReward: (itemId: string, size?: string) => RewardVoucher | null;
  resetDemoState: () => void;
}

const ArenaContext = createContext<ArenaContextValue | null>(null);

export const MeridianProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedArenaState>(loadInitialState);
  const [activeFeedMatchId, setActiveFeedMatchIdState] = useState<string>('match-live-football');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [state]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setState((prev) => ({
        ...prev,
        matches: prev.matches.map((m) =>
          m.status === 'OPEN' && m.kickoffSeconds > 0
            ? { ...m, kickoffSeconds: m.kickoffSeconds - 1 }
            : m
        ),
      }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((title: string, subtitle?: string, accent = '#F59E0B') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, subtitle, accent }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4600);
  }, []);

  const issuePass = useCallback(
    (payload: Omit<ExplorerPass, 'id' | 'issuedAt'>): ExplorerPass => {
      let issued!: ExplorerPass;
      let creditedWelcome = false;

      setState((prev) => {
        const isFirstPass = prev.pass === null;
        issued = {
          ...payload,
          id: prev.pass?.id ?? makeCode('MRD'),
          issuedAt: formatNow(),
        };
        creditedWelcome = isFirstPass;

        const nextTransactions = isFirstPass
          ? [
              {
                id: `tx-${Date.now()}`,
                title: 'MERIDIAN Explorer Pass Claimed',
                detail: `${issued.id} · ${issued.club}`,
                delta: 100,
                timestamp: formatNow(),
                type: 'welcome' as const,
              },
              ...prev.transactions,
            ]
          : prev.transactions;

        return {
          ...prev,
          pass: issued,
          points: isFirstPass ? prev.points + 100 : prev.points,
          transactions: nextTransactions,
        };
      });

      audioEngine.playChime();
      pushToast(
        creditedWelcome ? '+100 XP · Explorer Pass Issued' : 'Explorer Pass Updated',
        `${issued.id} · ${issued.name}`,
        '#F59E0B'
      );
      return issued;
    },
    [pushToast]
  );

  const setActiveFeedMatchId = useCallback((matchId: string) => {
    setActiveFeedMatchIdState(matchId);
    audioEngine.playClick(540);
  }, []);

  const lockPrediction = useCallback(
    (matchId: string, winner: string, mvp?: string, margin?: string): boolean => {
      const match = state.matches.find((m) => m.id === matchId);
      if (!match || match.status === 'COMPLETED') return false;
      const alreadyLocked = Boolean(state.predictions[matchId]);
      const lockBonus = alreadyLocked ? 0 : 50;

      setState((prev) => ({
        ...prev,
        points: prev.points + lockBonus,
        predictions: {
          ...prev.predictions,
          [matchId]: {
            matchId,
            winner,
            mvp,
            margin,
            lockedAt: formatNow(),
            settled: false,
            earned: 0,
          },
        },
        transactions:
          lockBonus > 0
            ? [
                {
                  id: `tx-${Date.now()}`,
                  title: `Pick Locked · ${match.shortA} vs ${match.shortB}`,
                  detail: `Call: ${winner}`,
                  delta: lockBonus,
                  timestamp: formatNow(),
                  type: 'prediction',
                },
                ...prev.transactions,
              ]
            : prev.transactions,
      }));

      audioEngine.playClick(640);
      pushToast(
        lockBonus > 0 ? '+50 pts · Pick Locked' : 'Pick Updated',
        `${match.shortA} vs ${match.shortB} · ${winner}`,
        '#38BDF8'
      );
      return true;
    },
    [state.matches, state.predictions, pushToast]
  );

  const simulateFeaturedFinal = useCallback(() => {
    const featuredId = 'pred-northstar-ironvale';
    const featured = state.matches.find((m) => m.id === featuredId);
    if (!featured || !featured.simulatedFinal) return;

    const result = featured.simulatedFinal;
    const userPick = state.predictions[featuredId];

    let earned = 0;
    const breakdown: string[] = [];
    if (userPick && !userPick.settled) {
      if (userPick.winner === result.winner) {
        earned += 50;
        breakdown.push('Winner +50');
      }
      if (userPick.mvp && userPick.mvp === result.mvp) {
        earned += 30;
        breakdown.push('MVP +30');
      }
      if (userPick.margin && userPick.margin === result.margin) {
        earned += 40;
        breakdown.push('Margin +40');
      }
    }

    setState((prev) => {
      const nextMatches = prev.matches.map((m) => {
        if (m.id === featuredId) {
          return {
            ...m,
            status: 'COMPLETED' as const,
            scoreA: result.scoreA,
            scoreB: result.scoreB,
            winner: result.winner,
            clockText: result.clockText,
            kickoffSeconds: 0,
          };
        }
        if (m.id === 'match-live-football') {
          return {
            ...m,
            status: 'COMPLETED' as const,
            scoreA: result.scoreA,
            scoreB: result.scoreB,
            winner: result.winner,
            clockText: 'FULL TIME · FT',
          };
        }
        return m;
      });

      const nextPredictions = { ...prev.predictions };
      if (userPick) {
        nextPredictions[featuredId] = {
          ...userPick,
          settled: true,
          earned,
        };
      }

      const nextTx = [...prev.transactions];
      if (earned > 0) {
        nextTx.unshift({
          id: `tx-${Date.now()}`,
          title: 'Match Call Settled: Northstar vs Ironvale',
          detail: `${breakdown.join(' · ')} (${result.scoreA}-${result.scoreB})`,
          delta: earned,
          timestamp: formatNow(),
          type: 'prediction',
        });
      }

      return {
        ...prev,
        matches: nextMatches,
        predictions: nextPredictions,
        points: prev.points + earned,
        transactions: nextTx,
      };
    });

    audioEngine.playChime();
    if (earned > 0) {
      pushToast(
        `+${earned} XP · Northstar FC Wins 3–1`,
        `Settled: ${breakdown.join(' · ')}`,
        '#F59E0B'
      );
    } else if (userPick) {
      pushToast('Final Settled: Northstar 3–1 Ironvale', 'Call did not match final outcome.', '#D97736');
    } else {
      pushToast('Match Finalized: Northstar 3–1 Ironvale', 'Lock a pick before simulating to win XP.', '#38BDF8');
    }
  }, [state.matches, state.predictions, pushToast]);

  const verifyVenueCheckIn = useCallback(
    (matchId: string, coordsLabel: string, photoPreview: string): boolean => {
      if (state.checkIns[matchId]) {
        pushToast('Already Checked In', 'You already logged attendance points for this venue.', '#D97736');
        return false;
      }
      const match = state.matches.find((m) => m.id === matchId);
      if (!match) return false;

      setState((prev) => ({
        ...prev,
        points: prev.points + 75,
        checkIns: {
          ...prev.checkIns,
          [matchId]: {
            matchId,
            venue: match.venue,
            coordsLabel,
            photoPreview,
            verifiedAt: formatNow(),
          },
        },
        transactions: [
          {
            id: `tx-${Date.now()}`,
            title: `Venue Check-In · ${match.venue}`,
            detail: `${match.shortA} vs ${match.shortB} · ${coordsLabel}`,
            delta: 75,
            timestamp: formatNow(),
            type: 'checkin',
          },
          ...prev.transactions,
        ],
      }));

      audioEngine.playChime();
      pushToast('+75 XP · Venue Verified', `${match.venue} telemetry logged`, '#38BDF8');
      return true;
    },
    [state.checkIns, state.matches, pushToast]
  );

  const redeemReward = useCallback(
    (itemId: string, size?: string): RewardVoucher | null => {
      const item = VAULT_REWARDS.find((g) => g.id === itemId);
      if (!item) return null;
      if (state.points < item.cost) {
        pushToast('Insufficient Balance', `Need ${item.cost - state.points} more XP for ${item.name}`, '#D97736');
        return null;
      }

      const voucher: RewardVoucher = {
        code: makeCode('MRD-VAULT'),
        itemId: item.id,
        itemName: item.name,
        cost: item.cost,
        size,
        redeemedAt: formatNow(),
      };

      setState((prev) => ({
        ...prev,
        points: prev.points - item.cost,
        vouchers: [voucher, ...prev.vouchers],
        transactions: [
          {
            id: `tx-${Date.now()}`,
            title: `Unlocked: ${item.name}`,
            detail: `Voucher ${voucher.code}${size ? ` · Size ${size}` : ''}`,
            delta: -item.cost,
            timestamp: formatNow(),
            type: 'redemption',
          },
          ...prev.transactions,
        ],
      }));

      audioEngine.playChime();
      pushToast(`Crest Voucher Ready · ${voucher.code}`, `${item.name} (-${item.cost} XP)`, '#F59E0B');
      return voucher;
    },
    [state.points, pushToast]
  );

  const resetDemoState = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    pushToast('Arena State Reset', 'Fresh Meridian Valley explorer profile active.', '#38BDF8');
  }, [pushToast]);

  const settledPreds = useMemo(
    () => Object.values(state.predictions).filter((p) => p.settled),
    [state.predictions]
  );
  const hitRate = useMemo(() => {
    if (settledPreds.length === 0) return 0;
    const hits = settledPreds.filter((p) => p.earned > 0).length;
    return Math.round((hits / settledPreds.length) * 100);
  }, [settledPreds]);

  const leaderboard = useMemo<LeaderboardEntry[]>(() => {
    const userRow: LeaderboardEntry = {
      id: 'lb-user',
      name: state.pass?.name || 'You (Explorer)',
      club: state.pass?.club || 'Northstar FC',
      points: state.points,
      accuracy: hitRate || (state.points > 0 ? 100 : 0),
      isUser: true,
    };
    return [...INITIAL_LEADERBOARD, userRow].sort((a, b) => b.points - a.points);
  }, [state.pass, state.points, hitRate]);

  const userRank = useMemo(() => {
    const idx = leaderboard.findIndex((e) => e.isUser);
    return idx >= 0 ? idx + 1 : leaderboard.length;
  }, [leaderboard]);

  const ledHeadline = useMemo(() => {
    const active = state.matches.find((m) => m.id === activeFeedMatchId);
    const fb = state.matches.find((m) => m.id === 'match-live-football');
    const bb = state.matches.find((m) => m.id === 'match-live-basketball');
    const badm = state.matches.find((m) => m.id === 'match-live-badminton');

    const formatFeed = (m: MatchItem) =>
      `${m.teamA.toUpperCase()} ${m.scoreA} - ${m.scoreB} ${m.teamB.toUpperCase()} · ${m.clockText}`;

    const segments: string[] = [];
    if (active) {
      segments.push(`ON PITCH · ${formatFeed(active)}`);
    }
    for (const m of [fb, bb, badm]) {
      if (m && m.id !== activeFeedMatchId) {
        segments.push(formatFeed(m));
      }
    }
    return `${segments.join('   ◆   ')}   ◆   MERIDIAN BOWL · LIVE   ◆   `;
  }, [state.matches, activeFeedMatchId]);

  const featuredScoreSummary = useMemo(() => {
    const featured = state.matches.find((m) => m.id === 'pred-northstar-ironvale');
    if (!featured) return 'NORTHSTAR vs IRONVALE';
    return featured.status === 'COMPLETED'
      ? `FINAL: NSTAR ${featured.scoreA} - ${featured.scoreB} IRNV`
      : `NORTHSTAR vs IRONVALE`;
  }, [state.matches]);

  const value: ArenaContextValue = {
    ...state,
    activeFeedMatchId,
    setActiveFeedMatchId,
    toasts,
    leaderboard,
    userRank,
    hitRate,
    ledHeadline,
    featuredScoreSummary,
    pushToast,
    dismissToast,
    issuePass,
    lockPrediction,
    simulateFeaturedFinal,
    verifyVenueCheckIn,
    redeemReward,
    resetDemoState,
  };

  return <ArenaContext.Provider value={value}>{children}</ArenaContext.Provider>;
};

export function useMeridian(): ArenaContextValue {
  const ctx = useContext(ArenaContext);
  if (!ctx) throw new Error('useMeridian must be used inside MeridianProvider');
  return ctx;
}
