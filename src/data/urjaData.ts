export type RealmId = 'aadi' | 'virasat' | 'udaan' | 'vijay';

export interface RealmMeta {
  id: RealmId;
  chapter: string;
  name: string;
  sanskrit: string;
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
    id: 'aadi',
    chapter: 'CHAPTER I · AADI',
    name: 'AADI',
    sanskrit: 'आदि · THE ORIGIN',
    subtitle: 'WHERE INDIA LEARNED TO COMPETE',
    eraLabel: 'GOLDEN HIMALAYAN DAWN · 05:48 IST',
    coords: '30.3564° N · 76.3647° E · EL 252M',
    progress: 0.03,
    range: [0.0, 0.25],
    accent: '#D9532F',
    ctaLabel: 'OPEN AADI STUDIO',
    hotspotLabel: '+ ENTER ORIGIN · CLAIM PASS',
    hotspotPos: [0, 4.2, -26],
    beaconPos: [0, 12, -20],
  },
  {
    id: 'virasat',
    chapter: 'CHAPTER II · VIRASAT',
    name: 'VIRASAT',
    sanskrit: 'विरासत · THE HERITAGE',
    subtitle: 'CLAY COURTS, WOOD PILLARS & GOLDEN STICKS',
    eraLabel: 'RADIANT AFTERNOON SUN · 16:15 IST',
    coords: '30.3548° N · 76.3682° E · EL 254M',
    progress: 0.36,
    range: [0.25, 0.54],
    accent: '#1E3A6D',
    ctaLabel: 'OPEN HERITAGE ARCHIVE',
    hotspotLabel: '+ TRADITIONAL SPORTS & LEGENDS',
    hotspotPos: [2, 5.5, -118],
    beaconPos: [0, 13, -118],
  },
  {
    id: 'udaan',
    chapter: 'CHAPTER III · UDAAN',
    name: 'UDAAN',
    sanskrit: 'उड़ान · THE FLOODLIT ROAR',
    subtitle: 'STADIUM TUNNEL TO ROARING ARENA',
    eraLabel: 'CRIMSON-INDIGO TWILIGHT · 18:42 IST',
    coords: '30.3522° N · 76.3711° E · EL 256M',
    progress: 0.66,
    range: [0.54, 0.82],
    accent: '#1D63FF',
    ctaLabel: 'OPEN LIVE BROADCAST',
    hotspotLabel: '+ LIVE SCORES, STREAMS & SCHEDULE',
    hotspotPos: [0, 9.2, -222],
    beaconPos: [0, 32, -222],
  },
  {
    id: 'vijay',
    chapter: 'CHAPTER IV · VIJAY',
    name: 'VIJAY',
    sanskrit: 'विजय · THE SKY SANCTUM',
    subtitle: 'ABOVE THE CLOUDS · PREDICTIONS & GLORY',
    eraLabel: 'STARLIT OBSIDIAN SANCTUM · 21:30 IST',
    coords: '30.3501° N · 76.3749° E · EL 288M',
    progress: 0.97,
    range: [0.82, 1.0],
    accent: '#F4C44E',
    ctaLabel: 'OPEN CHAMPIONS VAULT',
    hotspotLabel: '+ PREDICTIONS, CHECK-IN & GOODIES',
    hotspotPos: [0, 36.8, -315],
    beaconPos: [0, 48, -315],
  },
];

export const COLLEGES = [
  'TIET Patiala',
  'IIT Roorkee',
  'PEC Chandigarh',
  'NIT Jalandhar',
  'DTU Delhi',
  'BITS Pilani',
] as const;

export const REGISTRATION_SPORTS = [
  'Cricket',
  'Football',
  'Basketball',
  'Volleyball',
  'Hockey',
  'Kabaddi',
  'Badminton',
  'Chess',
  'Athletics',
] as const;

export interface OriginDiscipline {
  id: string;
  name: string;
  sanskritName: string;
  era: string;
  summary: string;
  urjaLink: string;
  disciplineTag: string;
}

export const ORIGIN_DISCIPLINES: OriginDiscipline[] = [
  {
    id: 'malla-yuddha',
    name: 'Malla-Yuddha',
    sanskritName: 'मल्लयुद्ध · Wrestling',
    era: '500 BCE · Vedic Akharas',
    summary:
      'Born on circular raked red earth fortified with mustard oil, turmeric, and buttermilk. Every bout begins with grounding both feet in the clay and saluting the akhara rim.',
    urjaLink: 'Echoes today in URJA Wrestling & Kabaddi Contact Rounds.',
    disciplineTag: 'COMBAT & EARTH',
  },
  {
    id: 'dhanurvidya',
    name: 'Dhanurvidya',
    sanskritName: 'धनुर्विद्या · Archery',
    era: '1000 BCE · Classical Epics',
    summary:
      'The discipline of stillness before release — regulating breath between heartbeats while tracking moving bronze rings and wind drift across the valley.',
    urjaLink: 'Echoes in Precision Target & Athletics Field Events at URJA.',
    disciplineTag: 'PRECISION & BREATH',
  },
  {
    id: 'kalaripayattu',
    name: 'Kalaripayattu',
    sanskritName: 'कलरिपयट्टु · Martial Flow',
    era: '300 BCE · Southern Kalaris',
    summary:
      'Rooted in animal stances and fluid rotational footwork inside sunken earth pits, training explosive balance, peripheral awareness, and kinetic symmetry.',
    urjaLink: 'Inspires URJA Agility, Basketball Footwork & Court Speed.',
    disciplineTag: 'KINETIC FLOW',
  },
  {
    id: 'chaturanga',
    name: 'Chaturanga',
    sanskritName: 'चतुरंग · Four-Division Chess',
    era: '6th Century · Gupta Era',
    summary:
      'Originating in northern India on an 8×8 ashtapada board—infantry, cavalry, elephants, and chariots locked in pure strategic geometry.',
    urjaLink: 'Alive in URJA Classical & Blitz Chess Championship.',
    disciplineTag: 'PURE STRATEGY',
  },
];

export interface TraditionalSport {
  id: string;
  name: string;
  tagline: string;
  rulesSnapshot: string;
  heritageNote: string;
  urjaStatus: string;
}

export const TRADITIONAL_SPORTS: TraditionalSport[] = [
  {
    id: 'kabaddi',
    name: 'Kabaddi',
    tagline: 'One Breath · Seven Defenders',
    rulesSnapshot: '30-second raid clock · Baulk & Bonus line geometry · Super Tackle 2-pt surge.',
    heritageNote:
      'From Punjab village clay pits to floodlit Pro Kabaddi mats, breath control and hip-turn acceleration remain unmatched.',
    urjaStatus: '16 College Squads · Heritage Clay & Mat Finals',
  },
  {
    id: 'kho-kho',
    name: 'Kho-Kho',
    tagline: 'Split-Second Tag & Pole Dive',
    rulesSnapshot: '8 seated chasers facing opposite lanes · 9-minute innings · Lightning pole turns.',
    heritageNote:
      'Rooted in ancient chariot pursuit drills, demanding extreme deceleration control and spatial anticipation.',
    urjaStatus: 'Exhibition Showcase · Day 2 Twilight',
  },
  {
    id: 'mallakhamb',
    name: 'Mallakhamb',
    tagline: 'Teak Pillar Acrobatics',
    rulesSnapshot: 'Vertical sheesham/teak pole rubbed with castor oil · Aerial holds & rapid spins.',
    heritageNote:
      'Developed as cross-training for Indian wrestlers to forge iron grip, core torque, and fearless inversion.',
    urjaStatus: 'Ceremonial Opening Display at Virasat Bridge',
  },
  {
    id: 'kushti',
    name: 'Kushti',
    tagline: 'Sacred Soil & Dhobi Pachad',
    rulesSnapshot: 'Sunken red clay pit · Traditional langot grip · Clean shoulder pin victory.',
    heritageNote:
      'Honored across Punjab akharas with morning dands, baithaks, and mud-bath recovery rituals.',
    urjaStatus: 'Weight-Class Invitations · Morning Session',
  },
  {
    id: 'hockey',
    name: "Hockey's Golden Era",
    tagline: 'The Indian Dribble & 8 Olympic Golds',
    rulesSnapshot: '70-minute turf precision · Penalty corner drag-flicks · D-circle artistry.',
    heritageNote:
      'From Amsterdam 1928 to Tokyo 1964, Indian sticks choreographed geometry in motion across grass and astro-turf.',
    urjaStatus: 'URJA Heritage Cup · East Valley Turf',
  },
];

export interface LegendProfile {
  id: string;
  name: string;
  years: string;
  discipline: string;
  title: string;
  achievement: string;
  quote: string;
}

export const LEGENDS: LegendProfile[] = [
  {
    id: 'dhyan-chand',
    name: 'Major Dhyan Chand',
    years: '1905 – 1979',
    discipline: 'Field Hockey',
    title: 'The Wizard of Hockey',
    achievement: '3 Olympic Gold Medals (1928, 1932, 1936) · 570+ international career goals.',
    quote: 'Play for the badge on your chest; the stick remembers every honest hour.',
  },
  {
    id: 'kd-jadhav',
    name: 'K.D. Jadhav',
    years: '1926 – 1984',
    discipline: 'Freestyle Wrestling',
    title: 'Independent India’s First Individual Olympic Medalist',
    achievement: 'Bronze Medal, 1952 Helsinki Olympics · Bridged mud akharas to global mats.',
    quote: 'When you step onto the mat alone, an entire nation stands in your corner.',
  },
  {
    id: 'milkha-singh',
    name: 'Milkha Singh',
    years: '1929 – 2021',
    discipline: 'Track & Field · 400m',
    title: 'The Flying Sikh',
    achievement: '1958 Commonwealth & 4x Asian Games Gold · 45.73s iconic 1960 Rome mark.',
    quote: 'Hard work, willpower, and dedication can outrun any track in the world.',
  },
  {
    id: 'pt-usha',
    name: 'P.T. Usha',
    years: 'b. 1964',
    discipline: '400m Hurdles & Sprints',
    title: 'The Payyoli Express',
    achievement: '4 Gold & 7 Silver Asian Games medals · 55.42s in 1984 LA Olympic final.',
    quote: 'Hundredths of a second separate history from heartbreak — chase every stride.',
  },
  {
    id: 'prakash-padukone',
    name: 'Prakash Padukone',
    years: 'b. 1955',
    discipline: 'Badminton',
    title: 'First Indian All England Champion',
    achievement: '1980 All England Open Champion & World No. 1 · Deception & shuttle mastery.',
    quote: 'Silent footwork and patience turn defense into art.',
  },
  {
    id: 'karnam-malleswari',
    name: 'Karnam Malleswari',
    years: 'b. 1975',
    discipline: 'Weightlifting · 69 kg',
    title: 'First Indian Woman Olympic Medalist',
    achievement: 'Bronze Medal, 2000 Sydney Olympics · 2x World Champion.',
    quote: 'Iron tests your lungs before your muscles; lift calm, lift true.',
  },
];

export interface PastUrjaEdition {
  year: string;
  theme: string;
  colleges: number;
  athletes: number;
  events: number;
  overallChampion: string;
  signatureMoment: string;
}

export const PAST_URJA_EDITIONS: PastUrjaEdition[] = [
  {
    year: '2019',
    theme: 'Forge the Roar',
    colleges: 24,
    athletes: 1450,
    events: 14,
    overallChampion: 'TIET Patiala',
    signatureMoment: 'TIET edged PEC in sudden-death football penalties under mobile floodlights.',
  },
  {
    year: '2022',
    theme: 'Back on the Turf',
    colleges: 28,
    athletes: 1820,
    events: 16,
    overallChampion: 'IIT Roorkee',
    signatureMoment: 'Post-pandemic return saw record 4,200 spectators pack the main basketball court.',
  },
  {
    year: '2024',
    theme: 'Velocity North',
    colleges: 34,
    athletes: 2350,
    events: 18,
    overallChampion: 'TIET Patiala',
    signatureMoment: '4x400m relay shattered the 8-year-old meet record by 2.4 seconds.',
  },
  {
    year: '2025',
    theme: 'Iron & Floodlight',
    colleges: 38,
    athletes: 2790,
    events: 19,
    overallChampion: 'DTU Delhi',
    signatureMoment: 'First live multi-angle broadcast stream reached 28k concurrent campus viewers.',
  },
  {
    year: '2026',
    theme: 'Dawn of Champions',
    colleges: 42,
    athletes: 3150,
    events: 21,
    overallChampion: 'TIET Patiala',
    signatureMoment: 'TIET swept Men’s Hockey & Women’s Badminton in a dramatic final night.',
  },
];

export interface TransformationMilestone {
  year: string;
  title: string;
  impact: string;
}

export const TRANSFORMATION_TIMELINE: TransformationMilestone[] = [
  {
    year: '1983',
    title: 'Prudential World Cup',
    impact: 'Turned fearless underdog belief into India’s modern sporting mass awakening.',
  },
  {
    year: '2008',
    title: 'Abhinav Bindra · 10m Air Rifle Gold',
    impact: 'India’s first individual Olympic Gold proved sports science could conquer any podium.',
  },
  {
    year: '2008',
    title: 'IPL Launch',
    impact: 'Reinvented stadium floodlight entertainment, telemetry, and collegiate fan energy.',
  },
  {
    year: '2014',
    title: 'Pro Kabaddi League',
    impact: 'Brought ancient clay-court kabaddi into prime-time broadcast arenas nationwide.',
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
    label: 'MAIN FOOTBALL TURF',
    shortLabel: 'FOOTBALL TURF',
    matchId: 'match-live-football',
    viewers: 3420,
    venue: 'TIET Main Stadium Bowl',
    commentary: [
      "74' — Arnav Gill threads a diagonal ball down the left wing!",
      "72' — Corner defended cleanly by IITR center-back at the near post.",
      "68' — Roaring north stand cheers as TIET switches to high press 4-3-3.",
    ],
  },
  {
    id: 'cam-badminton',
    label: 'INDOOR BADMINTON HALL',
    shortLabel: 'BADMINTON HALL',
    matchId: 'match-live-badminton',
    viewers: 1680,
    venue: 'TIET Indoor Sports Complex',
    commentary: [
      "Set 3 · 18-17 — 42-shot rally ends with a razor-tight net tumble!",
      'Match point momentum swinging rapidly on Court 1.',
      'Lightning 318 km/h cross-court smash forces defensive lift.',
    ],
  },
  {
    id: 'cam-basketball',
    label: 'BASKETBALL COURT 1',
    shortLabel: 'COURT 1',
    matchId: 'match-live-basketball',
    viewers: 2140,
    venue: 'Floodlit Basketball Arena',
    commentary: [
      "Q4 · 02:14 — PEC sinks a contested step-back three from the top of the arc!",
      'NIT Jalandhar calls full timeout to draw up baseline play.',
      'Rebound differential now +7 in favor of PEC Chandigarh.',
    ],
  },
  {
    id: 'cam-cricket',
    label: 'CRICKET OVAL',
    shortLabel: 'CRICKET OVAL',
    matchId: 'match-open-cricket',
    viewers: 2640,
    venue: 'TIET Cricket Oval',
    commentary: [
      '18.2 Ov · TIET 164/4 — Kapur lofts a clean inside-out six over extra cover.',
      'Floodlight towers at full output; dew factor minimal on the rolled clay strip.',
      'Boundary ropes set at 72m on the square pavilion side.',
    ],
  },
  {
    id: 'cam-volleyball',
    label: 'VOLLEYBALL COURT A',
    shortLabel: 'VOLLEYBALL A',
    matchId: 'match-open-volleyball',
    viewers: 1490,
    venue: 'Floodlit Volleyball Plaza',
    commentary: [
      'Set 2 · 21-19 — Towering middle block seals the back-row pipe attack.',
      'Quick-set tempo from TIET setter keeps DTU blockers guessing.',
      'Warm-up rotation complete under the East Court floodlight rig.',
    ],
  },
];

export interface CampusVenue {
  id: string;
  name: string;
  zone: string;
  surface: string;
  capacity: string;
  status: 'LIVE NOW' | 'NEXT UP' | 'OPEN PRACTICE';
  currentEvent: string;
}

export const CAMPUS_VENUES: CampusVenue[] = [
  {
    id: 'venue-turf',
    name: 'Main Football & Athletics Bowl',
    zone: 'UDAAN Central Sector',
    surface: 'FIFA-Grade Hybrid Turf + 8-Lane Track',
    capacity: '6,500 Seated',
    status: 'LIVE NOW',
    currentEvent: 'Football Semi-Final · TIET vs IITR',
  },
  {
    id: 'venue-indoor',
    name: 'Indoor Badminton & Table Tennis Hall',
    zone: 'North Pavilion',
    surface: 'Maple Sprung Hardwood + Yonex Mats',
    capacity: '1,200 Seated',
    status: 'LIVE NOW',
    currentEvent: 'Singles Quarter-Final · TIET vs DTU',
  },
  {
    id: 'venue-bball',
    name: 'Floodlit Basketball Courts 1 & 2',
    zone: 'West Sports Plaza',
    surface: 'Cushioned Acrylic FIBA Court',
    capacity: '1,800 Seated',
    status: 'LIVE NOW',
    currentEvent: 'Basketball Clash · PEC vs NITJ',
  },
  {
    id: 'venue-cricket',
    name: 'TIET Cricket Oval',
    zone: 'UDAAN Stadium Centerpiece',
    surface: '22-Yard Rolled Clay Square · Radial Mowed Turf',
    capacity: '3,000 Seated',
    status: 'LIVE NOW',
    currentEvent: 'T20 Floodlight · TIET vs IITR',
  },
  {
    id: 'venue-volleyball',
    name: 'Floodlit Volleyball Court A & Heritage Sand Court',
    zone: 'UDAAN Plaza & VIRASAT Terrace',
    surface: 'Synthetic Cobalt-Amber Acrylic / Conditioned Clay',
    capacity: '1,400 Seated',
    status: 'NEXT UP',
    currentEvent: 'Volleyball Semi-Final · TIET vs DTU',
  },
  {
    id: 'venue-virasat',
    name: 'Heritage Kabaddi & Hockey Grounds',
    zone: 'VIRASAT River Valley',
    surface: 'Conditioned Clay Pit & Water-Based Turf',
    capacity: '2,200 Seated',
    status: 'OPEN PRACTICE',
    currentEvent: 'Kabaddi Qualifier Prep · PEC vs NITJ',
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
    fixture: 'TIET Patiala vs PEC Chandigarh',
    score: '4 - 2',
    winner: 'TIET Patiala',
  },
  {
    sport: 'Field Hockey',
    round: 'SEMI-FINAL 2',
    fixture: 'IIT Roorkee vs DTU Delhi',
    score: '3 - 1',
    winner: 'IIT Roorkee',
  },
  {
    sport: 'Chess Blitz',
    round: 'FINAL BOARD',
    fixture: 'TIET Patiala vs BITS Pilani',
    score: '3.5 - 0.5',
    winner: 'TIET Patiala',
  },
  {
    sport: 'Athletics 4x100m',
    round: 'HEAT A FINAL',
    fixture: 'NIT Jalandhar vs DTU Delhi',
    score: '41.28s',
    winner: 'NIT Jalandhar',
  },
];

export interface Torchbearer {
  id: string;
  name: string;
  discipline: string;
  headline: string;
  stat: string;
}

export const TORCHBEARERS: Torchbearer[] = [
  {
    id: 'neeraj',
    name: 'Neeraj Chopra',
    discipline: 'Javelin Throw',
    headline: 'Olympic Gold & Silver · World Champion',
    stat: '89.94m PB',
  },
  {
    id: 'gukesh',
    name: 'D. Gukesh',
    discipline: 'Classical Chess',
    headline: 'Youngest Undisputed World Chess Champion',
    stat: '2783 Peak Elo',
  },
  {
    id: 'olympiad',
    name: 'Chess Olympiad Gold Teams',
    discipline: 'Open & Women · 2024',
    headline: 'Historic Double Gold Sweep at Budapest',
    stat: '21 / 22 Pts',
  },
  {
    id: 'asian-games',
    name: 'Asian Games Contingent',
    discipline: 'Hangzhou 107 Medals',
    headline: 'Iss Paar Sau Paar — Best Ever Haul',
    stat: '28 Gold Medals',
  },
  {
    id: 'urja-contenders',
    name: 'URJA 2027 Contenders',
    discipline: '42 Universities · TIET Patiala',
    headline: 'Student Athletes Carrying the Next Torch',
    stat: '3,400+ Athletes',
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
  kickoffSeconds: number; // used for live ticking countdown on OPEN fixtures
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
    id: 'pred-tiet-iitr',
    day: 'Day 2',
    sport: 'Football',
    round: 'SEMI-FINAL · FEATURED',
    venue: 'Main Football Turf',
    teamA: 'TIET Patiala',
    teamB: 'IIT Roorkee',
    shortA: 'TIET',
    shortB: 'IITR',
    scoreA: 2,
    scoreB: 1,
    status: 'OPEN',
    clockText: 'KICKOFF IN',
    kickoffSeconds: 42 * 60 + 18,
    isFeatured: true,
    mvpOptions: ['Arnav Gill (TIET)', 'Kabir Bedi (TIET)', 'Rohan Rawat (IITR)'],
    marginOptions: ['1 Goal', '2+ Goals', 'Penalties'],
    checkInEligible: true,
    simulatedFinal: {
      scoreA: 3,
      scoreB: 1,
      winner: 'TIET Patiala',
      mvp: 'Arnav Gill (TIET)',
      margin: '2+ Goals',
      clockText: 'FULL TIME · FT',
    },
  },
  {
    id: 'match-live-football',
    day: 'Day 2',
    sport: 'Football',
    round: 'GROUP STAGE · LIVE',
    venue: 'Main Football Turf',
    teamA: 'TIET Patiala',
    teamB: 'IIT Roorkee',
    shortA: 'TIET',
    shortB: 'IITR',
    scoreA: 2,
    scoreB: 1,
    status: 'LIVE',
    clockText: "LIVE 74'",
    kickoffSeconds: 0,
    mvpOptions: ['Arnav Gill (TIET)', 'Rohan Rawat (IITR)'],
    marginOptions: ['1 Goal', '2+ Goals'],
    checkInEligible: true,
  },
  {
    id: 'match-live-basketball',
    day: 'Day 2',
    sport: 'Basketball',
    round: 'QUARTER-FINAL · LIVE',
    venue: 'Basketball Court 1',
    teamA: 'PEC Chandigarh',
    teamB: 'NIT Jalandhar',
    shortA: 'PEC',
    shortB: 'NITJ',
    scoreA: 68,
    scoreB: 64,
    status: 'LIVE',
    clockText: 'Q4 · 02:14',
    kickoffSeconds: 0,
    mvpOptions: ['V. Sharma (PEC)', 'S. Brar (NITJ)'],
    marginOptions: ['1-5 Pts', '6+ Pts'],
    checkInEligible: true,
  },
  {
    id: 'match-live-badminton',
    day: 'Day 2',
    sport: 'Badminton',
    round: 'SINGLES QF · LIVE',
    venue: 'Indoor Badminton Hall',
    teamA: 'TIET Patiala',
    teamB: 'DTU Delhi',
    shortA: 'TIET',
    shortB: 'DTU',
    scoreA: 1,
    scoreB: 1,
    status: 'LIVE',
    clockText: 'SET 3 · 18-17',
    kickoffSeconds: 0,
    mvpOptions: ['A. Mehta (TIET)', 'K. Verma (DTU)'],
    marginOptions: ['2-0 Sets', '2-1 Sets'],
    checkInEligible: true,
  },
  {
    id: 'match-open-kabaddi',
    day: 'Day 2',
    sport: 'Kabaddi',
    round: 'SUPER LEAGUE',
    venue: 'Heritage Clay Court',
    teamA: 'PEC Chandigarh',
    teamB: 'NIT Jalandhar',
    shortA: 'PEC',
    shortB: 'NITJ',
    scoreA: 0,
    scoreB: 0,
    status: 'OPEN',
    clockText: 'KICKOFF IN',
    kickoffSeconds: 95 * 60 + 10,
    mvpOptions: ['Harpreet Gill (PEC)', 'Maninder Sandhu (NITJ)'],
    marginOptions: ['1-5 Pts', '6+ Pts'],
  },
  {
    id: 'match-open-cricket',
    day: 'Day 3',
    sport: 'Cricket',
    round: 'FLOODLIGHT T20',
    venue: 'TIET Cricket Oval',
    teamA: 'TIET Patiala',
    teamB: 'BITS Pilani',
    shortA: 'TIET',
    shortB: 'BITS',
    scoreA: 164,
    scoreB: 151,
    status: 'OPEN',
    clockText: 'KICKOFF IN',
    kickoffSeconds: 185 * 60 + 44,
    checkInEligible: true,
    mvpOptions: ['Devansh Kapur (TIET)', 'Raghav Joshi (BITS)'],
    marginOptions: ['< 15 Runs / 3 Wkts', '15+ Runs / 4+ Wkts'],
  },
  {
    id: 'match-open-volleyball',
    day: 'Day 2',
    sport: 'Volleyball',
    round: 'CHAMPIONSHIP SF',
    venue: 'Floodlit Volleyball Court A',
    teamA: 'TIET Patiala',
    teamB: 'DTU Delhi',
    shortA: 'TIET',
    shortB: 'DTU',
    scoreA: 2,
    scoreB: 1,
    status: 'OPEN',
    clockText: 'KICKOFF IN',
    kickoffSeconds: 64 * 60 + 12,
    checkInEligible: true,
    mvpOptions: ['R. Sandhu (TIET)', 'M. Tiwari (DTU)'],
    marginOptions: ['3-1 Sets', '3-2 Sets'],
  },
  {
    id: 'match-settled-hockey',
    day: 'Day 1',
    sport: 'Field Hockey',
    round: 'SEMI-FINAL 1 · FT',
    venue: 'East Heritage Turf',
    teamA: 'TIET Patiala',
    teamB: 'PEC Chandigarh',
    shortA: 'TIET',
    shortB: 'PEC',
    scoreA: 4,
    scoreB: 2,
    status: 'COMPLETED',
    clockText: 'FINAL · FT',
    kickoffSeconds: 0,
    winner: 'TIET Patiala',
    mvpOptions: ['Gurpreet Singh (TIET)', 'N. Thakur (PEC)'],
    marginOptions: ['1 Goal', '2+ Goals'],
  },
  {
    id: 'match-settled-chess',
    day: 'Day 1',
    sport: 'Chess',
    round: 'BLITZ FINAL · FT',
    venue: 'Indoor Hall · Board A',
    teamA: 'TIET Patiala',
    teamB: 'BITS Pilani',
    shortA: 'TIET',
    shortB: 'BITS',
    scoreA: 4,
    scoreB: 0,
    status: 'COMPLETED',
    clockText: 'FINAL · FT',
    kickoffSeconds: 0,
    winner: 'TIET Patiala',
    mvpOptions: ['S. Bansal (TIET)', 'A. Iyer (BITS)'],
    marginOptions: ['1-2 Boards', '3+ Boards'],
  },
];

export interface GoodieItem {
  id: string;
  name: string;
  cost: number;
  tag: string;
  stock: string;
  description: string;
}

export const GOODIES_CATALOG: GoodieItem[] = [
  {
    id: 'goodie-jersey',
    name: "URJA '27 Matchday Jersey",
    cost: 400,
    tag: 'LIMITED DROP',
    stock: '18 LEFT AT TIET DESK',
    description: 'Obsidian & gold dry-fit knit with embossed TIET 2027 crest.',
  },
  {
    id: 'goodie-sipper',
    name: 'Titanium Insulated Sipper',
    cost: 250,
    tag: 'ATHLETE GEAR',
    stock: '34 IN STOCK',
    description: 'Laser-etched 750ml double-wall matte steel hydration flask.',
  },
  {
    id: 'goodie-vip',
    name: 'Finals VIP Pavilion Pass',
    cost: 200,
    tag: 'ARENA ACCESS',
    stock: '25 PASSES LEFT',
    description: 'Front-row shaded balcony access for Football & Hockey Finals.',
  },
  {
    id: 'goodie-wristband',
    name: 'Collector Wristband & Pin Pack',
    cost: 120,
    tag: 'COLLECTIBLE',
    stock: 'IN STOCK',
    description: 'Woven commemorative wristband + 4 realm enamel pins (Aadi to Vijay).',
  },
];

export interface LeaderboardEntry {
  id: string;
  name: string;
  college: string;
  points: number;
  accuracy: number;
  isUser?: boolean;
}

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'lb-1', name: 'Aarav Mahajan', college: 'TIET Patiala', points: 345, accuracy: 86 },
  { id: 'lb-2', name: 'Ishaan Kulkarni', college: 'IIT Roorkee', points: 310, accuracy: 80 },
  { id: 'lb-3', name: 'Meera Sodhi', college: 'PEC Chandigarh', points: 275, accuracy: 78 },
  { id: 'lb-4', name: 'Riya Chatterjee', college: 'DTU Delhi', points: 230, accuracy: 72 },
  { id: 'lb-5', name: 'Pranav Nair', college: 'BITS Pilani', points: 185, accuracy: 67 },
  { id: 'lb-6', name: 'Harshdeep Gill', college: 'NIT Jalandhar', points: 145, accuracy: 62 },
];
