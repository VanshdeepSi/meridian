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
    chapter: '01 · Origins',
    name: 'Origins',
    descriptor: 'Stepwell & Sanctuary',
    subtitle: 'Before stadiums, there was earth.',
    eraLabel: 'Dawn Sanctuary · 06:15',
    coords: '32.24° N · 77.18° E',
    progress: 0.14,
    range: [0.08, 0.235],
    accent: '#D97736',
    ctaLabel: 'Open Origins',
    hotspotLabel: '01 · Origins',
    hotspotPos: [0, 4.4, -26],
    beaconPos: [0, 12, -20],
  },
  {
    id: 'grounds',
    chapter: '02 · Grounds',
    name: 'Grounds',
    descriptor: 'River Bridge & Courts',
    subtitle: 'Built for neighborhoods, played till dusk.',
    eraLabel: 'Afternoon Grounds · 16:15',
    coords: '32.24° N · 77.19° E',
    progress: 0.36,
    range: [0.30, 0.48],
    accent: '#2B6E7D',
    ctaLabel: 'Open Grounds',
    hotspotLabel: '02 · Grounds',
    hotspotPos: [2, 5.5, -118],
    beaconPos: [0, 13, -118],
  },
  {
    id: 'arena',
    chapter: '03 · Arena',
    name: 'Arena',
    descriptor: 'Floodlit Broadcast Bowl',
    subtitle: 'Under floodlights, live.',
    eraLabel: 'Twilight Bowl · 18:45',
    coords: '32.25° N · 77.20° E',
    progress: 0.67,
    range: [0.61, 0.785],
    accent: '#38BDF8',
    ctaLabel: 'Open Arena',
    hotspotLabel: '03 · Arena',
    hotspotPos: [0, 9.2, -222],
    beaconPos: [0, 32, -222],
  },
  {
    id: 'horizon',
    chapter: '04 · Horizon',
    name: 'Horizon',
    descriptor: 'Starlit Observatory',
    subtitle: 'Read the game before it happens.',
    eraLabel: 'Starlit Observatory · 21:30',
    coords: '32.25° N · 77.20° E',
    progress: 0.96,
    range: [0.855, 1.0],
    accent: '#F59E0B',
    ctaLabel: 'Open Horizon',
    hotspotLabel: '04 · Horizon',
    hotspotPos: [0, 36.8, -315],
    beaconPos: [0, 48, -315],
  },
];

export const CLUBS = [
  'Northstar FC',
  'Ironvale United',
  'Crestline SC',
  'Vanguard FC',
  'Solaris BC',
  'Highland Royals',
  'Meridian XI',
  'Aether Strikers',
  'Vale Titans',
  'Summit Hawks',
] as const;

export const REGISTRATION_SPORTS = [
  'Football',
  'Basketball',
  'Cricket',
  'Field Hockey',
  'Volleyball',
  'Badminton',
  'Contact Ring',
  'Tactical Chess',
  'Athletics',
] as const;

export interface OriginDiscipline {
  id: string;
  name: string;
  classicalSubtitle: string;
  era: string;
  summary: string;
  valleyLink: string;
  disciplineTag: string;
}

export const ORIGIN_DISCIPLINES: OriginDiscipline[] = [
  {
    id: 'grappling-rings',
    name: 'Grappling Rings',
    classicalSubtitle: 'Clay, balance, and close quarters',
    era: '500 BCE',
    summary:
      'Groomed mineral-earth rings taught leverage and low centers of gravity inside sunlit stone enclosures.',
    valleyLink: 'Inspires Contact Ring finals in Zone 02.',
    disciplineTag: '01',
  },
  {
    id: 'precision-archery',
    name: 'Field Archery',
    classicalSubtitle: 'Wind, distance, and stillness',
    era: '900 BCE',
    summary:
      'Long-draw bronze sight lines trained steady breathing against cross-valley gusts before arrow release.',
    valleyLink: 'Featured in the North Range Field Trials.',
    disciplineTag: '02',
  },
  {
    id: 'martial-flow',
    name: 'Flow & Combat',
    classicalSubtitle: 'Footwork carved into stone',
    era: '300 BCE',
    summary:
      'Sunken flagstone floors wore smooth along low pivot paths that bridged hand-to-hand balance and court agility.',
    valleyLink: 'Carries forward into East Plaza court drills.',
    disciplineTag: '03',
  },
  {
    id: 'tactical-boards',
    name: 'Board Strategy',
    classicalSubtitle: 'Warfare reduced to sixty-four squares',
    era: '6th Century',
    summary:
      'Recessed limestone grids turned terrain flanking and siege spacing into quiet afternoon study.',
    valleyLink: 'Continues in Meridian Rapid & Blitz boards.',
    disciplineTag: '04',
  },
];

export interface TraditionalDiscipline {
  id: string;
  name: string;
  tagline: string;
  rulesSnapshot: string;
  heritageNote: string;
  divisionStatus: string;
}

export const TRADITIONAL_DISCIPLINES: TraditionalDiscipline[] = [
  {
    id: 'contact-ring',
    name: 'Circle Contact',
    tagline: 'One Breath · Seven Defenders',
    rulesSnapshot: '30-second raid clock · Perimeter zone scoring · Two-point counter hold.',
    heritageNote:
      'From packed mountain-valley clay ovals to televised indoor mats, hip-turn acceleration and breath pacing decide every late-half swing.',
    divisionStatus: 'Invitational Division · Vale Titans vs Summit Hawks',
  },
  {
    id: 'lane-pursuit',
    name: 'Lane Pursuit',
    tagline: 'Split-Second Tag & Post Turn',
    rulesSnapshot: 'Alternating chaser lanes · Nine-minute halves · Pivot acceleration.',
    heritageNote:
      'Born from classical relay pursuit drills on tamped lime lanes, demanding razor-sharp deceleration and spatial anticipation.',
    divisionStatus: 'Civic Showcase · Day 2 Late Afternoon',
  },
  {
    id: 'timber-pillars',
    name: 'Timber Pillars',
    tagline: 'Vertical Teak & Brass Acrobatics',
    rulesSnapshot: 'Tapered hardwood shaft · Core suspension · Symmetrical rotational holds.',
    heritageNote:
      'Adopted across public courtyard grounds to build relentless grip strength, shoulder stability, and effortless mid-air inversion.',
    divisionStatus: 'Bridge Opening Exhibition · Zone 02 Promenade',
  },
  {
    id: 'alpine-turf-hockey',
    name: 'Alpine Field Hockey',
    tagline: 'Close Control & Drag-Flick Geometry',
    rulesSnapshot: 'Four 15-minute quarters · D-circle strikes · Penalty corner set plays.',
    heritageNote:
      'Public meadow pitches and alpine water-based turfs forged lightning stickwork, one-touch passing triangles, and overlapping wing runs.',
    divisionStatus: 'Civic League Cup · Crestline SC vs Vanguard FC',
  },
  {
    id: 'sand-volleyball',
    name: 'Terrace Sand Court',
    tagline: 'Sunlit Rallies Along the Riverbank',
    rulesSnapshot: 'Best of three sets to 21 · Open-sky wind reads · Dive digs.',
    heritageNote:
      'Set beside the granite river bridge, outdoor civic sand courts keep the game tactile, social, and deeply connected to wind and light.',
    divisionStatus: 'Open Civic Bracket · River Terrace West',
  },
];

export interface PioneerProfile {
  id: string;
  name: string;
  eraSpan: string;
  discipline: string;
  title: string;
  achievement: string;
  quote: string;
}

export const PIONEERS: PioneerProfile[] = [
  {
    id: 'paavo-nurmi',
    name: 'Paavo Nurmi',
    eraSpan: '1897 – 1973',
    discipline: 'Distance Running',
    title: 'Pioneer of Paced Split Telemetry',
    achievement: '9 Olympic Gold Medals · Carried a stopwatch on the track to turn endurance into exact science.',
    quote: 'Mind and stopwatch beat chaos over every lap.',
  },
  {
    id: 'suzanne-lenglen',
    name: 'Suzanne Lenglen',
    eraSpan: '1899 – 1938',
    discipline: 'Court Athletics',
    title: 'Architect of Modern Court Movement',
    achievement: '8 Grand Slam Singles Titles · Brought athletic poise and aggressive net geometry to civic lawns.',
    quote: 'Footwork sets the tempo long before the ball crosses the net.',
  },
  {
    id: 'jesse-owens',
    name: 'Jesse Owens',
    eraSpan: '1913 – 1980',
    discipline: 'Sprints & Long Jump',
    title: 'Standard of Explosive Grace',
    achievement: '4 Olympic Golds in 1936 · Set 3 world records and tied another inside 45 minutes.',
    quote: 'Find the clean rhythm in the blocks and let gravity do the rest.',
  },
  {
    id: 'luciana-aymar',
    name: 'Luciana Aymar',
    eraSpan: 'b. 1977',
    discipline: 'Field Hockey',
    title: 'Midfield Playmaker of a Generation',
    achievement: '8-Time FIH World Player of the Year · Turned high-speed dribbling into spatial art.',
    quote: 'Space opens the moment you change speed cleanly inside crowded lanes.',
  },
  {
    id: 'kipchoge-keino',
    name: 'Kipchoge Keino',
    eraSpan: 'b. 1940',
    discipline: 'Altitude Middle Distance',
    title: 'Trailblazer from the Highlands',
    achievement: 'Double Olympic Champion · Showed how high-altitude valleys shape tireless aerobic engines.',
    quote: 'Mountains train the lungs long before the stadium floodlights switch on.',
  },
  {
    id: 'fanny-blankers',
    name: 'Fanny Blankers-Koen',
    eraSpan: '1918 – 2004',
    discipline: 'Multi-Event Athletics',
    title: 'Four-Event Olympic Trailblazer',
    achievement: '4 Olympic Gold Medals across sprints, hurdles, and relay at London 1948.',
    quote: 'Precision across four disciplines comes from loving the craft every morning.',
  },
];

export interface ValleyExhibition {
  year: string;
  theme: string;
  clubsCount: number;
  athletes: number;
  events: number;
  champion: string;
  signatureMoment: string;
}

export const VALLEY_EXHIBITIONS: ValleyExhibition[] = [
  {
    year: '2022',
    theme: 'Timber & Clay',
    clubsCount: 18,
    athletes: 1120,
    events: 14,
    champion: 'Northstar FC',
    signatureMoment: 'Northstar edged Crestline SC in sudden-death penalties as riverside lanterns were lit.',
  },
  {
    year: '2023',
    theme: 'Public Grounds',
    clubsCount: 22,
    athletes: 1480,
    events: 16,
    champion: 'Solaris BC',
    signatureMoment: 'Record 4,200 supporters packed the Glass Court plaza for the triple-overtime tip-off.',
  },
  {
    year: '2024',
    theme: 'Velocity Corridor',
    clubsCount: 26,
    athletes: 1890,
    events: 18,
    champion: 'Meridian XI',
    signatureMoment: 'Meridian XI chased 192 under twilight floodlights inside the hybrid stadium bowl.',
  },
  {
    year: '2025',
    theme: 'Telemetry Live',
    clubsCount: 30,
    athletes: 2240,
    events: 20,
    champion: 'Ironvale United',
    signatureMoment: 'First live sync between match officials and 360-degree LED perimeter ribbon boards.',
  },
  {
    year: '2026',
    theme: 'Horizon Core',
    clubsCount: 34,
    athletes: 2680,
    events: 22,
    champion: 'Northstar FC',
    signatureMoment: 'Vale Titans and Northstar FC co-headlined the inaugural Observatory fan pass finale.',
  },
];

export interface TransformationMilestone {
  year: string;
  title: string;
  impact: string;
}

export const TRANSFORMATION_TIMELINE: TransformationMilestone[] = [
  {
    year: '1896',
    title: 'Civic Arenas Reborn',
    impact: 'Standardized track geometry, timed heats, and international club rules across open bowls.',
  },
  {
    year: '1968',
    title: 'Synthetic Tracks & Timing Gates',
    impact: 'Polyurethane lanes and electronic photo-finishes unlocked hundredth-of-a-second precision.',
  },
  {
    year: '1992',
    title: 'Floodlit Multi-Camera Broadcast',
    impact: 'Cantilevered steel roofs and satellite feeds brought stadium noise into every living room.',
  },
  {
    year: '2027',
    title: 'The Connected Living Arena',
    impact: 'Real-time perimeter LED telemetry, Spatial GPS fan check-ins, and live prediction pulses.',
  },
];

export interface StreamCamera {
  id: string;
  label: string;
  shortLabel: string;
  matchId: string;
  viewers: number;
  venue: string;
  commentary: string[];
}

export const STREAM_CAMERAS: StreamCamera[] = [
  {
    id: 'cam-football',
    label: 'MERIDIAN BOWL · CAM A',
    shortLabel: 'MERIDIAN BOWL',
    matchId: 'match-live-football',
    viewers: 3840,
    venue: 'Meridian Bowl',
    commentary: [
      "74' — Jonas Lind threads a weighted diagonal ball behind the Ironvale back line!",
      "71' — Diving fingertip save at the near post preserves Northstar's narrow lead.",
      "68' — Perimeter LEDs pulse cyan as Northstar shifts into a high 4-3-3 press.",
    ],
  },
  {
    id: 'cam-badminton',
    label: 'GLASS COURT · SHUTTLE CAM',
    shortLabel: 'GLASS COURT',
    matchId: 'match-live-badminton',
    viewers: 1790,
    venue: 'Glass Court',
    commentary: [
      'Set 3 · 18-17 — 39-shot rally concludes with a razor-tight hairline net drop.',
      'Crestline SC holds serve momentum under crisp overhead daylight trusses.',
      'Optical shuttle tracker clocks 314 km/h on the cross-court smash.',
    ],
  },
  {
    id: 'cam-basketball',
    label: 'NORTH PAVILION · HARDWOOD',
    shortLabel: 'NORTH PAVILION',
    matchId: 'match-live-basketball',
    viewers: 2360,
    venue: 'North Pavilion',
    commentary: [
      'Q4 · 02:14 — Solaris BC drills a contested step-back three from the left wing.',
      'Highland Royals call a full timeout to set their inbound baseline play.',
      'Offensive rebound margin climbs to +8 for Solaris BC down the stretch.',
    ],
  },
  {
    id: 'cam-cricket',
    label: 'ALPINE OVAL · FLOODLIGHT FEED',
    shortLabel: 'CRICKET OVAL',
    matchId: 'match-open-cricket',
    viewers: 2710,
    venue: 'Meridian Bowl Cricket Square',
    commentary: [
      '18.2 Ov · Meridian XI 164/4 — clean lofted drive over extra cover under the towers.',
      'Light dew across the rolled central strip; boundary rope set at 70m.',
      'Telemetry radar records 144 km/h yorker accuracy from Aether Strikers.',
    ],
  },
  {
    id: 'cam-volleyball',
    label: 'EAST PLAZA · COURT A',
    shortLabel: 'VOLLEYBALL A',
    matchId: 'match-open-volleyball',
    viewers: 1520,
    venue: 'East Plaza Court A',
    commentary: [
      'Set 2 · 21-19 — Twin block seals the pipe attack along the neon sideline.',
      'Vale Titans run a fast middle-quick tempo against Summit Hawks defenders.',
      'Rotations locked under twilight stadium floodlight masts.',
    ],
  },
];

export interface ArenaVenue {
  id: string;
  name: string;
  zone: string;
  surface: string;
  capacity: string;
  status: 'LIVE NOW' | 'NEXT UP' | 'OPEN PRACTICE';
  currentEvent: string;
}

export const ARENA_VENUES: ArenaVenue[] = [
  {
    id: 'venue-bowl',
    name: 'Meridian Bowl',
    zone: '03 · Arena Central Sector',
    surface: 'Hybrid Match Turf + 22-Yard Central Square',
    capacity: '6,800 Seated',
    status: 'LIVE NOW',
    currentEvent: 'Football Semi-Final · Northstar FC vs Ironvale United',
  },
  {
    id: 'venue-glass',
    name: 'Glass Court',
    zone: '03 · East Steel Arcade',
    surface: 'Maple Sprung Hardwood + Acoustic Glass Enclosure',
    capacity: '1,400 Seated',
    status: 'LIVE NOW',
    currentEvent: 'Court Singles · Crestline SC vs Vanguard FC',
  },
  {
    id: 'venue-pavilion',
    name: 'North Pavilion',
    zone: '03 · Floodlit Plaza',
    surface: 'Cushioned Pro Acrylic FIBA Court',
    capacity: '2,100 Seated',
    status: 'LIVE NOW',
    currentEvent: 'Pro Hardwood Clash · Solaris BC vs Highland Royals',
  },
  {
    id: 'venue-oval',
    name: 'Meridian Cricket Square',
    zone: '03 · Bowl Centerpiece',
    surface: 'Rolled Terracotta Clay Square · Radial Mowed Turf',
    capacity: '6,800 Seated',
    status: 'NEXT UP',
    currentEvent: 'Twilight T20 · Meridian XI vs Aether Strikers',
  },
  {
    id: 'venue-volleyball',
    name: 'East Plaza Court A & River Terrace',
    zone: '03 · Arena East / 02 · Grounds West',
    surface: 'Synthetic Slate-Teal Acrylic / Conditioned Sand',
    capacity: '1,600 Seated',
    status: 'NEXT UP',
    currentEvent: 'Volleyball Semi · Vale Titans vs Summit Hawks',
  },
  {
    id: 'venue-grounds',
    name: 'Civic Clay Ring & Hockey Turf',
    zone: '02 · Valley River Bridge',
    surface: 'Tamped Ochre Clay & Water-Based Astro-Turf',
    capacity: '2,400 Seated',
    status: 'OPEN PRACTICE',
    currentEvent: 'Club Cup Finals · Crestline SC vs Vanguard FC',
  },
];

export interface KnockoutResult {
  sport: string;
  round: string;
  fixture: string;
  score: string;
  winner: string;
}

export const KNOCKOUT_BRACKETS: KnockoutResult[] = [
  {
    sport: 'Field Hockey',
    round: 'SEMI-FINAL 1',
    fixture: 'Northstar FC vs Ironvale United',
    score: '4 - 2',
    winner: 'Northstar FC',
  },
  {
    sport: 'Field Hockey',
    round: 'SEMI-FINAL 2',
    fixture: 'Crestline SC vs Vanguard FC',
    score: '3 - 1',
    winner: 'Crestline SC',
  },
  {
    sport: 'Tactical Chess',
    round: 'FINAL BOARD',
    fixture: 'Meridian XI vs Aether Strikers',
    score: '3.5 - 0.5',
    winner: 'Meridian XI',
  },
  {
    sport: 'Athletics 4x100m',
    round: 'VALLEY HEAT A',
    fixture: 'Vale Titans vs Summit Hawks',
    score: '40.84s',
    winner: 'Vale Titans',
  },
];

export interface HorizonPacemaker {
  id: string;
  name: string;
  discipline: string;
  headline: string;
  stat: string;
}

export const HORIZON_PACEMAKERS: HorizonPacemaker[] = [
  {
    id: 'maya-lin',
    name: 'Maya Lin',
    discipline: 'Northstar FC · Midfield Engine',
    headline: 'Leading tournament assist & distance-covered leader',
    stat: '12.4 km / 90m',
  },
  {
    id: 'lucas-vance',
    name: 'Lucas Vance',
    discipline: 'Solaris BC · Guard',
    headline: 'Perimeter shooting telemetry record across the Glass Plaza',
    stat: '46% 3PT',
  },
  {
    id: 'elena-torres',
    name: 'Elena Torres',
    discipline: 'Vale Titans · 400m & Relay',
    headline: 'Electronic starting-block reaction & anchor split leader',
    stat: '0.132s React',
  },
];

export interface MatchItem {
  id: string;
  day: 'Day 1' | 'Day 2' | 'Day 3';
  sport: string;
  round: string;
  venue: string;
  teamA: string;
  teamB: string;
  shortA: string;
  shortB: string;
  scoreA: number;
  scoreB: number;
  status: 'LIVE' | 'OPEN' | 'COMPLETED';
  clockText: string;
  kickoffSeconds: number;
  isFeatured?: boolean;
  winner?: string;
  mvpOptions: string[];
  marginOptions: string[];
  checkInEligible?: boolean;
  simulatedFinal?: {
    scoreA: number;
    scoreB: number;
    winner: string;
    mvp: string;
    margin: string;
    clockText: string;
  };
}

export const INITIAL_MATCHES: MatchItem[] = [
  {
    id: 'pred-northstar-ironvale',
    day: 'Day 2',
    sport: 'Football',
    round: 'SEMI-FINAL · FEATURED',
    venue: 'Meridian Bowl',
    teamA: 'Northstar FC',
    teamB: 'Ironvale United',
    shortA: 'NSTAR',
    shortB: 'IRNV',
    scoreA: 2,
    scoreB: 1,
    status: 'OPEN',
    clockText: 'KICKOFF IN',
    kickoffSeconds: 42 * 60 + 18,
    isFeatured: true,
    mvpOptions: ['Jonas Lind (NSTAR)', 'Maya Lin (NSTAR)', 'Marcus Vance (IRNV)'],
    marginOptions: ['1 Goal', '2+ Goals', 'Penalties'],
    checkInEligible: true,
    simulatedFinal: {
      scoreA: 3,
      scoreB: 1,
      winner: 'Northstar FC',
      mvp: 'Jonas Lind (NSTAR)',
      margin: '2+ Goals',
      clockText: 'FULL TIME · FT',
    },
  },
  {
    id: 'match-live-football',
    day: 'Day 2',
    sport: 'Football',
    round: 'GROUP STAGE · LIVE',
    venue: 'Meridian Bowl',
    teamA: 'Northstar FC',
    teamB: 'Ironvale United',
    shortA: 'NSTAR',
    shortB: 'IRNV',
    scoreA: 2,
    scoreB: 1,
    status: 'LIVE',
    clockText: "LIVE 74'",
    kickoffSeconds: 0,
    mvpOptions: ['Jonas Lind (NSTAR)', 'Marcus Vance (IRNV)'],
    marginOptions: ['1 Goal', '2+ Goals'],
    checkInEligible: true,
  },
  {
    id: 'match-live-basketball',
    day: 'Day 2',
    sport: 'Basketball',
    round: 'QUARTER-FINAL · LIVE',
    venue: 'North Pavilion',
    teamA: 'Solaris BC',
    teamB: 'Highland Royals',
    shortA: 'SOL',
    shortB: 'HROY',
    scoreA: 68,
    scoreB: 64,
    status: 'LIVE',
    clockText: 'Q4 · 02:14',
    kickoffSeconds: 0,
    mvpOptions: ['Lucas Vance (SOL)', 'Kieran Reid (HROY)'],
    marginOptions: ['1-5 Pts', '6+ Pts'],
    checkInEligible: true,
  },
  {
    id: 'match-live-badminton',
    day: 'Day 2',
    sport: 'Badminton',
    round: 'SINGLES QF · LIVE',
    venue: 'Glass Court',
    teamA: 'Crestline SC',
    teamB: 'Vanguard FC',
    shortA: 'CRST',
    shortB: 'VNGD',
    scoreA: 1,
    scoreB: 1,
    status: 'LIVE',
    clockText: 'SET 3 · 18-17',
    kickoffSeconds: 0,
    mvpOptions: ['Claire Tan (CRST)', 'Nico Weber (VNGD)'],
    marginOptions: ['2-0 Sets', '2-1 Sets'],
    checkInEligible: true,
  },
  {
    id: 'match-open-contact',
    day: 'Day 2',
    sport: 'Contact Ring',
    round: 'INVITATIONAL',
    venue: 'Civic Clay Ring',
    teamA: 'Vale Titans',
    teamB: 'Summit Hawks',
    shortA: 'VALE',
    shortB: 'HAWK',
    scoreA: 0,
    scoreB: 0,
    status: 'OPEN',
    clockText: 'KICKOFF IN',
    kickoffSeconds: 95 * 60 + 10,
    mvpOptions: ['Vikram Shaw (VALE)', 'Darius Cole (HAWK)'],
    marginOptions: ['1-5 Pts', '6+ Pts'],
  },
  {
    id: 'match-open-cricket',
    day: 'Day 3',
    sport: 'Cricket',
    round: 'FLOODLIGHT T20',
    venue: 'Meridian Bowl Cricket Square',
    teamA: 'Meridian XI',
    teamB: 'Aether Strikers',
    shortA: 'MRD',
    shortB: 'AETH',
    scoreA: 164,
    scoreB: 151,
    status: 'OPEN',
    clockText: 'KICKOFF IN',
    kickoffSeconds: 185 * 60 + 44,
    checkInEligible: true,
    mvpOptions: ['Liam Patel (MRD)', 'Owen Mercer (AETH)'],
    marginOptions: ['< 15 Runs / 3 Wkts', '15+ Runs / 4+ Wkts'],
  },
  {
    id: 'match-open-volleyball',
    day: 'Day 2',
    sport: 'Volleyball',
    round: 'CHAMPIONSHIP SF',
    venue: 'East Plaza Court A',
    teamA: 'Vale Titans',
    teamB: 'Summit Hawks',
    shortA: 'VALE',
    shortB: 'HAWK',
    scoreA: 2,
    scoreB: 1,
    status: 'OPEN',
    clockText: 'KICKOFF IN',
    kickoffSeconds: 64 * 60 + 12,
    checkInEligible: true,
    mvpOptions: ['Nora Diaz (VALE)', 'Tomas Novak (HAWK)'],
    marginOptions: ['3-1 Sets', '3-2 Sets'],
  },
  {
    id: 'match-settled-hockey',
    day: 'Day 1',
    sport: 'Field Hockey',
    round: 'SEMI-FINAL 1 · FT',
    venue: 'River Bridge Turf',
    teamA: 'Crestline SC',
    teamB: 'Vanguard FC',
    shortA: 'CRST',
    shortB: 'VNGD',
    scoreA: 4,
    scoreB: 2,
    status: 'COMPLETED',
    clockText: 'FINAL · FT',
    kickoffSeconds: 0,
    winner: 'Crestline SC',
    mvpOptions: ['Hanna Berg (CRST)', 'Samira Reyes (VNGD)'],
    marginOptions: ['1 Goal', '2+ Goals'],
  },
  {
    id: 'match-settled-chess',
    day: 'Day 1',
    sport: 'Tactical Chess',
    round: 'BLITZ FINAL · FT',
    venue: 'Glass Court · Board A',
    teamA: 'Meridian XI',
    teamB: 'Aether Strikers',
    shortA: 'MRD',
    shortB: 'AETH',
    scoreA: 4,
    scoreB: 0,
    status: 'COMPLETED',
    clockText: 'FINAL · FT',
    kickoffSeconds: 0,
    winner: 'Meridian XI',
    mvpOptions: ['Soren Lindqvist (MRD)', 'Clara Hayes (AETH)'],
    marginOptions: ['1-2 Boards', '3+ Boards'],
  },
];

export interface VaultReward {
  id: string;
  name: string;
  cost: number;
  tag: string;
  stock: string;
  description: string;
}

export const VAULT_REWARDS: VaultReward[] = [
  {
    id: 'reward-jacket',
    name: 'Meridian Field Shell',
    cost: 400,
    tag: 'LIMITED EDITION',
    stock: '18 LEFT AT OBSERVATORY DESK',
    description: 'Obsidian & brushed-amber weatherproof shell with woven orbital crest.',
  },
  {
    id: 'reward-flask',
    name: 'Anodized Valley Flask',
    cost: 250,
    tag: 'ATHLETE GEAR',
    stock: '34 IN STOCK',
    description: 'Laser-etched 750ml insulated matte titanium hydration flask.',
  },
  {
    id: 'reward-lounge',
    name: 'Glass Pavilion Sky Deck Access',
    cost: 200,
    tag: 'ARENA PASS',
    stock: '25 PASSES LEFT',
    description: 'Front-row upper balcony seating for Floodlit Finals inside Meridian Bowl.',
  },
  {
    id: 'reward-pins',
    name: 'Four-Era Crest Pin Folio',
    cost: 120,
    tag: 'COLLECTIBLE',
    stock: 'IN STOCK',
    description: 'Precision enamel pin set across Origins, Grounds, Arena & Horizon eras.',
  },
];

export interface LeaderboardEntry {
  id: string;
  name: string;
  club: string;
  points: number;
  accuracy: number;
  isUser?: boolean;
}

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'lb-1', name: 'Maya Lin', club: 'Northstar FC', points: 345, accuracy: 86 },
  { id: 'lb-2', name: 'Lucas Vance', club: 'Solaris BC', points: 310, accuracy: 80 },
  { id: 'lb-3', name: 'Soren Lindqvist', club: 'Meridian XI', points: 275, accuracy: 78 },
  { id: 'lb-4', name: 'Elena Torres', club: 'Vale Titans', points: 230, accuracy: 72 },
  { id: 'lb-5', name: 'Devon Brooks', club: 'Ironvale United', points: 185, accuracy: 67 },
  { id: 'lb-6', name: 'Nadia Okafor', club: 'Highland Royals', points: 145, accuracy: 62 },
];
