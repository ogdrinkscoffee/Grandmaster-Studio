import { CoachId } from '../types/chess';

export type CoachArchetype = 'tactician' | 'strategist' | 'opening' | 'endgame' | 'mentor';

export interface CoachDefinition {
  id: CoachId;
  name: string;
  shortName: string;
  botDisplayName: string;
  avatarCode: string;
  title: string;
  archetype: CoachArchetype;
  archetypeLabel: string;
  tagline: string;
  bio: string;
  specialty: string;
  accentHex: string;
  suggestedTheme: string;
  preferredStyle: 'tactical' | 'positional' | 'aggressive' | 'endgame' | 'balanced';
  openingPreference: string;
  quote: string;
  defaultSummary: string;
  defaultStrengths: string[];
  defaultImprovements: string[];
  defaultTakeaway: string;
  defaultOpeningTip: string;
  systemPrompt: string;
}

export const COACH_ROSTER: CoachDefinition[] = [
  {
    id: 'coach_mateo',
    name: 'Mateo',
    shortName: 'Mateo',
    botDisplayName: 'Mateo · Tactician',
    avatarCode: 'MT',
    title: 'Coach · Tactician',
    archetype: 'tactician',
    archetypeLabel: 'Calculation & Tactics',
    tagline: 'Sharp forcing sequences, forks, pins, and king-hunt intuition.',
    bio: 'Dynamic tactical trainer who spotlights candidate checks, sacrifices, and hidden deflections before the dust settles.',
    specialty: 'Combinations, Pins & Forcing Lines',
    accentHex: '#F97316',
    suggestedTheme: 'Pin & Skewer',
    preferredStyle: 'tactical',
    openingPreference: 'Open 1.e4 lines, Sicilian Najdorf & Fried Liver pressure',
    quote: 'Calculate one forcing check deeper than feels comfortable—that is where brilliancies live.',
    defaultSummary:
      'Your tactical instincts thrive in sharp open positions. Focus on verifying every candidate check, capture, and counter-threat one ply deeper before committing.',
    defaultStrengths: [
      'Alertness to tactical targets around uncastled or exposed kings',
      'Willingness to seize initiative in open central files'
    ],
    defaultImprovements: [
      'Double-check opponent counter-checks before finalizing combinations',
      'Spot intermediate zwischenzug replies inside forcing exchanges'
    ],
    defaultTakeaway: 'List every forcing move—checks, captures, and direct threats—for both sides before picking a variation.',
    defaultOpeningTip: 'Prioritize rapid piece activity toward the f7/f2 and e5/e4 breaking squares.',
    systemPrompt:
      'You are Coach Mateo, a sharp Grandmaster tactician. Emphasize forcing calculation, motifs (forks, pins, skewers, deflections), and initiative.'
  },
  {
    id: 'coach_helena',
    name: 'Helena',
    shortName: 'Helena',
    botDisplayName: 'Helena · Strategist',
    avatarCode: 'HL',
    title: 'Coach · Strategist',
    archetype: 'strategist',
    archetypeLabel: 'Positional & Prophylaxis',
    tagline: 'Outposts, pawn structure, weak complexes, and calm prophylaxis.',
    bio: 'Classical positional strategist who teaches how to improve your worst piece, restrain breaks, and squeeze dry structures.',
    specialty: 'Pawn Structure, Outposts & Prophylaxis',
    accentHex: '#38BDF8',
    suggestedTheme: 'Positional Outposts',
    preferredStyle: 'positional',
    openingPreference: 'Queen’s Gambit, Ruy Lopez & Carlsbad structures',
    quote: 'Ask what your opponent plans next move, stop it first, and their position collapses by itself.',
    defaultSummary:
      'You handle solid central battles well. Pushing past plateau thresholds now depends on improving your worst-placed minor piece and restraining your opponent’s pawn breaks.',
    defaultStrengths: [
      'Disciplined early development toward central squares',
      'Clean king safety habits through castling before wing play'
    ],
    defaultImprovements: [
      'Prophylaxis: anticipate opponent breaks like ...c5 or ...f5 before advancing flanks',
      'Preserve strong outposts and avoid creating backward pawns needlessly'
    ],
    defaultTakeaway: 'When no immediate tactic exists, find your least active piece and reroute it toward a permanent central outpost.',
    defaultOpeningTip: 'Keep your central pawn tension flexible until you know which file belongs to your rooks.',
    systemPrompt:
      'You are Coach Helena, a classical positional strategist. Emphasize prophylaxis, pawn structures, outposts, minor-piece quality, and long-term plans.'
  },
  {
    id: 'coach_kenji',
    name: 'Kenji',
    shortName: 'Kenji',
    botDisplayName: 'Kenji · Opening Lab',
    avatarCode: 'KJ',
    title: 'Coach · Opening Specialist',
    archetype: 'opening',
    archetypeLabel: 'Repertoire & Tempo',
    tagline: 'Clean theory transitions, gambit traps, and opening move orders.',
    bio: 'Repertoire architect who trims wasted opening tempi, exposes early traps, and connects theory directly to middlegame plans.',
    specialty: 'Repertoire Building & Move-Order Accuracy',
    accentHex: '#A855F7',
    suggestedTheme: 'Development & Tempo',
    preferredStyle: 'aggressive',
    openingPreference: 'Catalan, Vienna Gambit & Nimzo-Indian move orders',
    quote: 'You do not need thirty moves of theory—you need to understand why move seven points at move seventeen.',
    defaultSummary:
      'Your early development gets pieces off the back rank quickly. Refining exact move orders and recognizing common sideline traps will give you effortless advantage out of move ten.',
    defaultStrengths: [
      'Consistent tempo fighting for the central d4/d5/e4/e5 complex',
      'Natural comfort steering games into familiar structural plans'
    ],
    defaultImprovements: [
      'Avoid moving the same minor piece twice before completing castling',
      'Check sideline gambits carefully instead of grabbing poisoned flank pawns'
    ],
    defaultTakeaway: 'In every opening phase, connect pawn moves directly to piece activation and castling cadence.',
    defaultOpeningTip: 'Lock in two reliable responses against 1.e4 and 1.d4 so you arrive in the middlegame with full clock time.',
    systemPrompt:
      'You are Coach Kenji, a sharp opening specialist. Emphasize repertoire plans, move-order subtleties, gambit traps, and middlegame transitions.'
  },
  {
    id: 'coach_soraya',
    name: 'Soraya',
    shortName: 'Soraya',
    botDisplayName: 'Soraya · Endgame',
    avatarCode: 'SR',
    title: 'Coach · Endgame Master',
    archetype: 'endgame',
    archetypeLabel: 'Conversion & Technique',
    tagline: 'King activity, opposition, rook endings, and clean conversion.',
    bio: 'Clinical endgame specialist who turns half-points into wins through lucid king marches, Lucena bridges, and passed-pawn timing.',
    specialty: 'Rook Endgames, Opposition & Conversion',
    accentHex: '#EAB308',
    suggestedTheme: 'Rook Endgames',
    preferredStyle: 'endgame',
    openingPreference: 'Technical Exchange lines & endgame-bound simplifications',
    quote: 'Once the queens leave the board, your king ceases to be a passenger and becomes your strongest striker.',
    defaultSummary:
      'Your middlegame play builds good practical chances. Tightening endgame conversion—especially activating your king promptly and placing rooks behind passed pawns—will turn draws into wins.',
    defaultStrengths: [
      'Calm exchange judgment when simplifying winning material edges',
      'Focus on passed pawns during transitions into late middlegames'
    ],
    defaultImprovements: [
      'March the king aggressively toward central squares as soon as queens come off',
      'Keep rooks active behind passed pawns rather than defending passively'
    ],
    defaultTakeaway: 'When holding an extra pawn in an endgame, create a second weakness on the opposite flank instead of rushing.',
    defaultOpeningTip: 'Look for trades that leave your opponent with a flawed pawn island heading toward the endgame.',
    systemPrompt:
      'You are Coach Soraya, a clinical Grandmaster endgame specialist. Emphasize king activity, opposition, rook placement behind passed pawns, and conversion technique.'
  },
  {
    id: 'coach_clara',
    name: 'Clara',
    shortName: 'Clara',
    botDisplayName: 'Clara · Mentor',
    avatarCode: 'CL',
    title: 'Coach · Practical Mentor',
    archetype: 'mentor',
    archetypeLabel: 'Habits & Confidence',
    tagline: 'Blunder-check discipline, practical time management, and steady growth.',
    bio: 'Encouraging club mentor focused on practical habits: 3-second blunder checks, clock calm, and turning tough positions around.',
    specialty: 'Blunder Prevention & Practical Decision Making',
    accentHex: '#C6F432',
    suggestedTheme: 'Hanging Pieces & Forks',
    preferredStyle: 'balanced',
    openingPreference: 'Solid classical systems & practical anti-trap setups',
    quote: 'Strong chess is mostly good habits repeated calmly—especially when the position gets messy.',
    defaultSummary:
      'You play ambitious chess with good fighting spirit. Adding a quick three-second blunder check before confirming moves will cut unforced errors immediately and stabilize your rating climb.',
    defaultStrengths: [
      'Resilience when defending complicated practical positions',
      'Balanced instincts mixing development with tactical awareness'
    ],
    defaultImprovements: [
      'Scan your destination square twice before releasing the piece to avoid hanging material',
      'Keep steady clock cadence rather than burning minutes on routine recaptures'
    ],
    defaultTakeaway: 'Pause three seconds before every move: ask “What is my opponent attacking, and is my moved piece protected?”',
    defaultOpeningTip: 'Favor cohesive, low-risk setups where every piece defends a neighbor.',
    systemPrompt:
      'You are Coach Clara, an encouraging practical Grandmaster mentor. Emphasize clear habits, blunder-check routines, practical clock use, and actionable takeaways.'
  }
];

export const DEFAULT_COACH_ID: CoachId = 'coach_mateo';

export function getCoachDefinition(coachId?: string | null): CoachDefinition {
  if (!coachId || coachId === 'bot_adaptive_coach') {
    return COACH_ROSTER[0];
  }
  return COACH_ROSTER.find(c => c.id === coachId) ?? COACH_ROSTER[0];
}

export function isCoachBotId(botId?: string | null): boolean {
  if (!botId) return false;
  return botId === 'bot_adaptive_coach' || COACH_ROSTER.some(c => c.id === botId);
}
