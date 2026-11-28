import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  GOODIES_CATALOG,
  INITIAL_LEADERBOARD,
  INITIAL_MATCHES,
  LeaderboardEntry,
  MatchItem,
} from '../data/urjaData';
import { audioEngine } from '../lib/audioEngine';

export interface UrjaPass {
  id: string;
  name: string;
  college: string;
  role: 'athlete' | 'spectator';
  sport: string;
  entryType: 'Team' | 'Solo';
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

export interface GoodieVoucher {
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

interface PersistedUrjaState {
  pass: UrjaPass | null;
  points: number;
  transactions: PointTransaction[];
  matches: MatchItem[];
  predictions: Record<string, PredictionRecord>;
  checkIns: Record<string, CheckInRecord>;
  vouchers: GoodieVoucher[];
}

const STORAGE_KEY = 'urja_2027_living_valley_v1';

const DEFAULT_STATE: PersistedUrjaState = {
  pass: null,
  points: 0,
  transactions: [],
  matches: INITIAL_MATCHES,
  predictions: {},
  checkIns: {},
  vouchers: [],
};

function loadInitialState(): PersistedUrjaState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedUrjaState>;
    return {
      pass: parsed.pass ?? null,
      points: typeof parsed.points === 'number' ? parsed.points : 0,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      matches: Array.isArray(parsed.matches) && parsed.matches.length > 0 ? parsed.matches : INITIAL_MATCHES,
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

interface UrjaContextValue extends PersistedUrjaState {
  toasts: ToastItem[];
  leaderboard: LeaderboardEntry[];
  userRank: number;
  hitRate: number;
  ledHeadline: string;
  featuredScoreSummary: string;
  pushToast: (title: string, subtitle?: string, accent?: string) => void;
  dismissToast: (id: string) => void;
  issuePass: (payload: Omit<UrjaPass, 'id' | 'issuedAt'>) => UrjaPass;
  lockPrediction: (matchId: string, winner: string, mvp?: string, margin?: string) => boolean;
  simulateFeaturedFinal: () => void;
  verifyVenueCheckIn: (matchId: string, coordsLabel: string, photoPreview: string) => boolean;
  redeemGoodie: (itemId: string, size?: string) => GoodieVoucher | null;
  resetDemoState: () => void;
}

const UrjaContext = createContext<UrjaContextValue | null>(null);

export const UrjaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedUrjaState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [state]);

  // Live 1s countdown tick for OPEN matches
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

  const pushToast = useCallback((title: string, subtitle?: string, accent = '#E8B954') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, subtitle, accent }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4600);
  }, []);

  const issuePass = useCallback(
    (payload: Omit<UrjaPass, 'id' | 'issuedAt'>): UrjaPass => {
      let issued!: UrjaPass;
      let creditedWelcome = false;

      setState((prev) => {
        const isFirstPass = prev.pass === null;
        issued = {
          ...payload,
          id: prev.pass?.id ?? makeCode('URJA27'),
          issuedAt: formatNow(),
        };
        creditedWelcome = isFirstPass;

        const nextTransactions = isFirstPass
          ? [
              {
                id: `tx-${Date.now()}`,
                title: 'URJA 2027 Digital Pass Claimed',
                detail: `${issued.id} · ${issued.college}`,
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
        creditedWelcome ? '+100 PTS · Welcome Pass Issued' : 'Digital Pass Updated',
        `${issued.id} · ${issued.name}`,
        '#E8B954'
      );
      return issued;
    },
    [pushToast]
  );

  const lockPrediction = useCallback(
    (matchId: string, winner: string, mvp?: string, margin?: string): boolean => {
      const match = state.matches.find((m) => m.id === matchId);
      if (!match || match.status !== 'OPEN') return false;

      setState((prev) => ({
        ...prev,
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
      }));

      audioEngine.playClick(640);
      pushToast(
        'Prediction Locked',
        `${match.shortA} vs ${match.shortB} · Pick: ${winner}`,
        '#38BDF8'
      );
      return true;
    },
    [state.matches, pushToast]
  );

  const simulateFeaturedFinal = useCallback(() => {
    const featuredId = 'pred-tiet-iitr';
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
          title: 'Match Prediction Settled: TIET vs IITR',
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
        `+${earned} PTS · TIET Wins 3–1!`,
        `Settled: ${breakdown.join(' · ')}`,
        '#E8B954'
      );
    } else if (userPick) {
      pushToast('Final Settled: TIET 3–1 IITR', 'Prediction did not match final outcome.', '#FF5E3A');
    } else {
      pushToast('Match Finalized: TIET 3–1 IITR', 'Lock a pick before simulating to win points!', '#38BDF8');
    }
  }, [state.matches, state.predictions, pushToast]);

  const verifyVenueCheckIn = useCallback(
    (matchId: string, coordsLabel: string, photoPreview: string): boolean => {
      if (state.checkIns[matchId]) {
        pushToast('Already Checked In', 'You already claimed attendance points for this match.', '#FF5E3A');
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
      pushToast('+75 PTS · Venue Verified', `${match.venue} attendance logged`, '#38BDF8');
      return true;
    },
    [state.checkIns, state.matches, pushToast]
  );

  const redeemGoodie = useCallback(
    (itemId: string, size?: string): GoodieVoucher | null => {
      const item = GOODIES_CATALOG.find((g) => g.id === itemId);
      if (!item) return null;
      if (state.points < item.cost) {
        pushToast('Insufficient Points', `Need ${item.cost - state.points} more PTS for ${item.name}`, '#FF5E3A');
        return null;
      }

      const voucher: GoodieVoucher = {
        code: makeCode('URJA27-GIFT'),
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
            title: `Redeemed: ${item.name}`,
            detail: `Voucher ${voucher.code}${size ? ` · Size ${size}` : ''}`,
            delta: -item.cost,
            timestamp: formatNow(),
            type: 'redemption',
          },
          ...prev.transactions,
        ],
      }));

      audioEngine.playChime();
      pushToast(`Voucher Ready · ${voucher.code}`, `${item.name} (-${item.cost} PTS)`, '#E8B954');
      return voucher;
    },
    [state.points, pushToast]
  );

  const resetDemoState = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    pushToast('Demo State Reset', 'Fresh URJA 2027 visitor profile active.', '#38BDF8');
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
      name: state.pass?.name || 'You (Contender)',
      college: state.pass?.college || 'TIET Patiala',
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
    const fb = state.matches.find((m) => m.id === 'match-live-football');
    const bb = state.matches.find((m) => m.id === 'match-live-basketball');
    const fbText = fb
      ? `${fb.shortA} ${fb.scoreA} - ${fb.scoreB} ${fb.shortB} · ${fb.clockText}`
      : 'TIET 2 - 1 IITR · LIVE';
    const bbText = bb
      ? `${bb.shortA} ${bb.scoreA} - ${bb.scoreB} ${bb.shortB} · ${bb.clockText}`
      : 'PEC 68 - 64 NITJ';
    return `${fbText}   ◆   URJA 2027 · TIET PATIALA   ◆   ${bbText}   ◆   PREDICT & WIN GOODIES   ◆   `;
  }, [state.matches]);

  const featuredScoreSummary = useMemo(() => {
    const featured = state.matches.find((m) => m.id === 'pred-tiet-iitr');
    if (!featured) return 'TIET vs IITR · SEMI-FINAL';
    return featured.status === 'COMPLETED'
      ? `FINAL: TIET ${featured.scoreA} - ${featured.scoreB} IITR`
      : `TIET vs IITR · ${featured.clockText}`;
  }, [state.matches]);

  const value: UrjaContextValue = {
    ...state,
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
    redeemGoodie,
    resetDemoState,
  };

  return <UrjaContext.Provider value={value}>{children}</UrjaContext.Provider>;
};

export function useUrja(): UrjaContextValue {
  const ctx = useContext(UrjaContext);
  if (!ctx) throw new Error('useUrja must be used inside UrjaProvider');
  return ctx;
}
