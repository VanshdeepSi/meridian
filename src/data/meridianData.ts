export type RealmId = 'origins' | 'grounds' | 'arena' | 'horizon';

export interface RealmMeta {
  id: RealmId;
  chapter: string;
  name: string;
  descriptor: string;
  subtitle: string;
  eraLabel: string;
  coords: string;
  progress: number;
  range: [number, number];
  accent: string;
  ctaLabel: string;
  hotspotLabel: string;
  hotspotPos: [number, number, number];
  beaconPos: [number, number, number];
}

export const REALMS: RealmMeta[] = [
  {
    id: 'origins',
    chapter: '01 · Atlas',
    name: 'Atlas',
    descriptor: 'Field Specs & Rules',
    subtitle: 'Official pitches, courts & regulations.',
    eraLabel: 'Sanctuary Reference · 01',
    coords: '32.24° N · 77.18° E',
    progress: 0.14,
    range: [0.08, 0.235],
    accent: '#D97736',
    ctaLabel: 'Open Atlas',
    hotspotLabel: '01 · Atlas',
    hotspotPos: [0, 4.4, -26],
    beaconPos: [0, 12, -20],
  },
  {
    id: 'grounds',
    chapter: '02 · Bracket Builder',
    name: 'Bracket Builder',
    descriptor: 'Tournament Organizer',
    subtitle: 'Knockout trees & round-robin tables.',
    eraLabel: 'Outdoor Grounds · 02',
    coords: '32.24° N · 77.19° E',
    progress: 0.36,
    range: [0.30, 0.48],
    accent: '#2B6E7D',
    ctaLabel: 'Open Bracket Builder',
    hotspotLabel: '02 · Bracket Builder',
    hotspotPos: [2, 5.5, -118],
    beaconPos: [0, 13, -118],
  },
  {
    id: 'arena',
    chapter: '03 · Live Arena',
    name: 'Live Arena',
    descriptor: 'Broadcast Scoreboard',
    subtitle: 'Real fixtures synced to stadium LEDs.',
    eraLabel: 'Floodlit Bowl · 03',
    coords: '32.25° N · 77.20° E',
    progress: 0.67,
    range: [0.61, 0.785],
    accent: '#38BDF8',
    ctaLabel: 'Open Live Arena',
    hotspotLabel: '03 · Live Arena',
    hotspotPos: [0, 9.2, -222],
    beaconPos: [0, 32, -222],
  },
  {
    id: 'horizon',
    chapter: '04 · Matchday Picks',
    name: 'Matchday Picks',
    descriptor: 'Predictor & Cards',
    subtitle: 'Call real fixtures & share pick cards.',
    eraLabel: 'Observatory · 04',
    coords: '32.25° N · 77.20° E',
    progress: 0.96,
    range: [0.855, 1.0],
    accent: '#F59E0B',
    ctaLabel: 'Open Matchday Picks',
    hotspotLabel: '04 · Matchday Picks',
    hotspotPos: [0, 36.8, -315],
    beaconPos: [0, 48, -315],
  },
];

export type AtlasSportId =
  | 'football'
  | 'cricket'
  | 'basketball'
  | 'wrestling'
  | 'athletics'
  | 'chess';

export interface SportSpec {
  id: AtlasSportId;
  name: string;
  governingBody: string;
  dimensionsMetric: string;
  dimensionsImperial: string;
  keyMarkMetric: string;
  keyMarkImperial: string;
  duration: string;
  scoringRules: string;
  tiebreak: string;
  diagramLabels: {
    metric: [string, string, string];
    imperial: [string, string, string];
  };
}

export const SPORT_SPECS: SportSpec[] = [
  {
    id: 'football',
    name: 'Football',
    governingBody: 'IFAB / FIFA',
    dimensionsMetric: '105m × 68m standard pitch',
    dimensionsImperial: '115yd × 74.4yd (345ft × 223ft)',
    keyMarkMetric: 'Penalty box 40.32m × 16.5m · Goal 7.32m × 2.44m · Spot 11m',
    keyMarkImperial: 'Penalty box 44yd × 18yd · Goal 24ft × 8ft · Spot 12yd',
    duration: '2 × 45 min halves + 15 min interval + stoppage time',
    scoringRules: '1 goal when whole ball crosses goal line between posts. 3 pts win, 1 pt draw in league.',
    tiebreak: 'Knockout ties proceed to 2 × 15 min extra time and 5-kick penalty shootout.',
    diagramLabels: {
      metric: ['105m', '68m', '16.5m Box'],
      imperial: ['345ft', '223ft', '18yd Box'],
    },
  },
  {
    id: 'cricket',
    name: 'Cricket',
    governingBody: 'ICC Laws of Cricket',
    dimensionsMetric: 'Pitch 20.12m × 3.05m · Boundary 65m–82m radius',
    dimensionsImperial: 'Pitch 22yd × 10ft · Boundary 71yd–90yd radius',
    keyMarkMetric: 'Popping crease 1.22m ahead of stumps · 30-yard circle: 27.43m',
    keyMarkImperial: 'Popping crease 4ft ahead of stumps · Fielding circle: 30yd (90ft)',
    duration: 'T20: 20 overs/side (~3h) · ODI: 50 overs · Test: 5 days (90 overs/day)',
    scoringRules: '1–3 runs by crossing creases; 4 runs along ground to rope; 6 runs clearing rope on full.',
    tiebreak: 'Tied white-ball matches go to a 1-over (6 legal balls) Super Over per side.',
    diagramLabels: {
      metric: ['20.12m Pitch', '27.4m Circle', '70m Boundary'],
      imperial: ['22yd Pitch', '30yd Circle', '76yd Boundary'],
    },
  },
  {
    id: 'basketball',
    name: 'Basketball',
    governingBody: 'FIBA / NBA',
    dimensionsMetric: 'FIBA 28m × 15m (NBA 28.65m × 15.24m) · Hoop 3.05m',
    dimensionsImperial: 'FIBA 91.9ft × 49.2ft (NBA 94ft × 50ft) · Hoop 10ft',
    keyMarkMetric: 'FIBA 3pt arc 6.75m (NBA 7.24m) · Free throw 4.6m · Shot clock 24s',
    keyMarkImperial: 'FIBA 3pt arc 22.1ft (NBA 23.75ft) · Free throw 15ft · Shot clock 24s',
    duration: 'FIBA: 4 × 10 min quarters · NBA: 4 × 12 min quarters',
    scoringRules: '1 pt free throw, 2 pts inside arc, 3 pts outside arc; 8s backcourt progression.',
    tiebreak: 'Level scores trigger repeated 5-minute overtime periods with a full 24s shot clock.',
    diagramLabels: {
      metric: ['28m', '15m', '6.75m 3PT'],
      imperial: ['94ft', '50ft', '23.8ft 3PT'],
    },
  },
  {
    id: 'wrestling',
    name: 'Wrestling',
    governingBody: 'United World Wrestling (UWW)',
    dimensionsMetric: '12m × 12m mat · 9m inner wrestling circle · 1m passivity zone',
    dimensionsImperial: '39.4ft × 39.4ft mat · 29.5ft circle · 3.3ft warning band',
    keyMarkMetric: 'Safety apron 1.5m surrounding protection area outside circle',
    keyMarkImperial: 'Safety apron 4.9ft surrounding perimeter beyond circle',
    duration: 'Senior Freestyle & Greco-Roman: 2 × 3 min periods (30s break)',
    scoringRules: 'Takedown 2–4 pts, Exposure 2 pts, Step-out 1 pt; 10-pt lead (FS) or 8-pt (GR) wins by superiority.',
    tiebreak: 'On level points: 1) highest-value hold, 2) fewest cautions, 3) last point scored.',
    diagramLabels: {
      metric: ['12m Mat', '9m Circle', '1.5m Apron'],
      imperial: ['39.4ft Mat', '29.5ft Circle', '4.9ft Apron'],
    },
  },
  {
    id: 'athletics',
    name: 'Athletics',
    governingBody: 'World Athletics',
    dimensionsMetric: '400m oval · 8 lanes × 1.22m width · 84.39m straights · 36.5m bends',
    dimensionsImperial: '437.4yd oval · 8 lanes × 48in width · 276.9ft straights',
    keyMarkMetric: '100m sprint straight extends 115m+ past finish · Track width 9.76m',
    keyMarkImperial: '100m straight spans 328.1ft race + runoff · Track width 32ft',
    duration: 'Single timed heats, semifinals & 8-lane finals (reaction false-start < 0.100s)',
    scoringRules: 'Measured to nearest 0.01s via slit-video photo finish at torso leading edge.',
    tiebreak: 'Dead heats resolved to 0.001s; field jumps/throws compare second-best mark.',
    diagramLabels: {
      metric: ['400m Track', '84.4m Straight', '1.22m Lanes'],
      imperial: ['437yd Track', '277ft Straight', '4ft Lanes'],
    },
  },
  {
    id: 'chess',
    name: 'Chess',
    governingBody: 'FIDE',
    dimensionsMetric: '8×8 grid · Squares 50–60mm · Staunton King height 95mm',
    dimensionsImperial: '8×8 grid · Squares 2.0–2.375in · Staunton King height 3.75in',
    keyMarkMetric: '64 alternating light/dark squares · Total board ~480mm × 480mm',
    keyMarkImperial: '64 alternating squares · Total tournament board ~19in × 19in',
    duration: 'Classical: 90m + 30s inc · Rapid: 15m + 10s · Blitz: 3m + 2s',
    scoringRules: '1 pt win, 0.5 pt draw (stalemate, threefold repetition, 50-move, agreement).',
    tiebreak: 'Equal match/tournament totals use Rapid tiebreak playoffs followed by Blitz.',
    diagramLabels: {
      metric: ['480mm Board', '55mm Square', '95mm King'],
      imperial: ['19in Board', '2.25in Square', '3.75in King'],
    },
  },
];
