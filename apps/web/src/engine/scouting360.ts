import { Chess, Square } from 'chess.js';
import { GameHistoryItem, MoveAnalysis, UserProfile } from '../types/chess';
import { detectOpening } from './openings';

export type PillarId =
  | 'openings'
  | 'tactics'
  | 'capitalization'
  | 'resourcefulness'
  | 'timeManagement'
  | 'endgame';

export interface ScoutingPillar {
  id: PillarId;
  label: string;
  shortLabel: string;
  score: number;
  benchmark: number;
  sampleCount: number;
  summary: string;
  actionLabel: string;
}

export type WorkoutCategory = 'retry_mistake' | 'convert_edge' | 'defend_pressure';

export interface WeaknessWorkout {
  id: string;
  category: WorkoutCategory;
  categoryLabel: string;
  gameId: string;
  gameTitle: string;
  fen: string;
  sideToMove: 'w' | 'b';
  playedSan: string;
  bestMoveSan: string;
  bestFrom: Square;
  bestTo: Square;
  evalBeforeCp: number;
  evalLossCp: number;
  explanation: string;
}

export interface ScoutingReport360 {
  overallScore: number;
  peerRating: number;
  analyzedGamesCount: number;
  totalMovesSampled: number;
  pillars: ScoutingPillar[];
  weakestPillar: ScoutingPillar;
  strongestPillar: ScoutingPillar;
  workouts: WeaknessWorkout[];
  openingFirstMistakes: {
    eco: string;
    openingName: string;
    gamesCount: number;
    avgOpeningAccuracy: number;
    earliestMistakePly: number | null;
    earliestMistakeSan: string | null;
  }[];
  blunderMotifs: { motif: string; count: number }[];
}

export const WORKOUTS_SOLVED_STORAGE_KEY = 'gm_360_workouts_solved_v1';

export function loadSolvedWorkouts(): Set<string> {
  try {
    const raw = localStorage.getItem(WORKOUTS_SOLVED_STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

export function markWorkoutSolved(id: string): Set<string> {
  const next = loadSolvedWorkouts();
  next.add(id);
  try {
    localStorage.setItem(WORKOUTS_SOLVED_STORAGE_KEY, JSON.stringify([...next]));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

function average(nums: number[]): number | null {
  if (nums.length === 0) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function moveAccuracyOf(m: MoveAnalysis): number {
  if (typeof m.moveAccuracy === 'number') return m.moveAccuracy;
  switch (m.classification) {
    case 'brilliant':
    case 'great':
    case 'best':
    case 'book':
      return 98;
    case 'good':
      return 84;
    case 'inaccuracy':
      return 64;
    case 'mistake':
      return 38;
    case 'missed_win':
      return 35;
    case 'blunder':
      return 12;
    default:
      return 78;
  }
}

export function classifyBlunderMotif(m: MoveAnalysis): string {
  const comment = (m.commentary || '').toLowerCase();
  if (comment.includes('mate')) return 'Missed Checkmate / Mate Threat';
  if (comment.includes('fork') || comment.includes('check')) return 'Missed Fork or Check';
  if (comment.includes('hang') || comment.includes('capture') || comment.includes('undefended')) {
    return 'Hanging Piece / Loose Square';
  }
  if (m.classification === 'missed_win') return 'Missed Winning Shot';
  const before = m.evalBefore ?? 0;
  const after = m.evalAfter ?? 0;
  if (Math.abs(before - after) >= 350) return 'Major Tactical Oversight';
  return 'Positional / Calculation Slip';
}

function buildFallbackWorkouts(): WeaknessWorkout[] {
  return [
    {
      id: 'fallback-retry-fork',
      category: 'retry_mistake',
      categoryLabel: 'Retry Mistakes',
      gameId: 'drill-library',
      gameTitle: 'Italian Attack · Pattern #1',
      fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
      sideToMove: 'w',
      playedSan: 'd3',
      bestMoveSan: 'Ng5',
      bestFrom: 'f3',
      bestTo: 'g5',
      evalBeforeCp: 35,
      evalLossCp: 120,
      explanation: 'Target the vulnerable f7 square right away with Ng5 before Black consolidates with Be7 or d6.'
    },
    {
      id: 'fallback-convert-edge',
      category: 'convert_edge',
      categoryLabel: 'Convert Winning Edge',
      gameId: 'drill-library',
      gameTitle: 'Middlegame Conversion · Pattern #2',
      fen: 'r2q1rk1/ppp2ppp/2np1n2/2b1p1B1/2B1P1b1/2NP1N2/PPP2PPP/R2Q1RK1 w - - 4 8',
      sideToMove: 'w',
      playedSan: 'Be3',
      bestMoveSan: 'Nd5',
      bestFrom: 'c3',
      bestTo: 'd5',
      evalBeforeCp: 190,
      evalLossCp: 155,
      explanation: 'Nd5 exploits the pin on the f6 knight immediately instead of trading calmly and relieving Black’s pressure.'
    },
    {
      id: 'fallback-defend-pressure',
      category: 'defend_pressure',
      categoryLabel: 'Defend Under Pressure',
      gameId: 'drill-library',
      gameTitle: 'Active Defense · Pattern #3',
      fen: 'r1bq1rk1/pp2bppp/2n1pn2/3p4/3P4/2NBPN2/PP3PPP/R1BQ1RK1 b - - 0 9',
      sideToMove: 'b',
      playedSan: 'Bd7',
      bestMoveSan: 'dxc4',
      bestFrom: 'd5',
      bestTo: 'c4',
      evalBeforeCp: -130,
      evalLossCp: 95,
      explanation: 'Relieving tension with dxc4 clarifies the d5 pawn structure and opens play for the queen and rooks.'
    }
  ];
}

export function buildScoutingReport360(
  profile: UserProfile,
  matches: GameHistoryItem[]
): ScoutingReport360 {
  const peerRating = clamp(Math.round((profile.ratings.rapid + 100) / 50) * 50, 800, 2600);
  const benchmark = clamp(Math.round(52 + (peerRating - 1000) * 0.022), 54, 88);

  const openingScores: number[] = [];
  const tacticScores: number[] = [];
  const capitalizationScores: number[] = [];
  const resourcefulnessScores: number[] = [];
  const lateGameScores: number[] = [];
  const endgameScores: number[] = [];

  const openingGroups = new Map<
    string,
    {
      eco: string;
      openingName: string;
      gamesCount: number;
      accs: number[];
      earliestMistakePly: number | null;
      earliestMistakeSan: string | null;
    }
  >();

  const motifCounts = new Map<string, number>();
  const workouts: WeaknessWorkout[] = [];

  let analyzedGamesCount = 0;
  let totalMovesSampled = 0;

  for (const g of matches) {
    const moves = g.analyzedMoves ?? [];
    if (moves.length === 0) continue;
    analyzedGamesCount += 1;

    const isWhite = g.playerColor === 'w';
    const sign = isWhite ? 1 : -1;

    // Detect opening on first 14 SANs
    const sanList = moves.map(m => m.san);
    const detected = detectOpening(sanList.slice(0, 14)) ?? { eco: 'A00', name: 'Irregular Opening' };
    const opKey = `${detected.eco}::${detected.name}`;
    const opEntry = openingGroups.get(opKey) ?? {
      eco: detected.eco,
      openingName: detected.name,
      gamesCount: 0,
      accs: [] as number[],
      earliestMistakePly: null as number | null,
      earliestMistakeSan: null as string | null
    };
    opEntry.gamesCount += 1;

    // Replay standard chess games to capture accurate fenBefore when missing
    let replayChess: Chess | null = null;
    if (g.variant === 'standard') {
      try {
        replayChess = new Chess();
      } catch {
        replayChess = null;
      }
    }

    let prevAdvantage = false;
    let gameCapitalizationHits = 0;
    let gameCapitalizationChances = 0;

    moves.forEach((m, idx) => {
      const fenBeforeReplay = replayChess ? replayChess.fen() : undefined;
      if (replayChess) {
        try {
          replayChess.move(m.san);
        } catch {
          try {
            replayChess.move({ from: m.from, to: m.to, promotion: m.promotion });
          } catch {
            replayChess = null;
          }
        }
      }

      const plyMoverIsPlayer = (idx % 2 === 0) === isWhite;
      if (!plyMoverIsPlayer) return;

      totalMovesSampled += 1;
      const acc = moveAccuracyOf(m);
      const beforeForPlayer = (m.evalBefore ?? 0) * sign;
      const afterForPlayer = (m.evalAfter ?? m.evalBefore ?? 0) * sign;
      const evalLossCp = Math.max(0, Math.round(beforeForPlayer - afterForPlayer));

      if (idx < 14) {
        openingScores.push(acc);
        opEntry.accs.push(acc);
        if (
          (m.classification === 'mistake' || m.classification === 'blunder') &&
          (opEntry.earliestMistakePly === null || idx + 1 < opEntry.earliestMistakePly)
        ) {
          opEntry.earliestMistakePly = idx + 1;
          opEntry.earliestMistakeSan = m.san;
        }
      }

      if (m.classification === 'mistake' || m.classification === 'blunder' || m.classification === 'missed_win') {
        tacticScores.push(acc);
        if (m.classification === 'blunder' || m.classification === 'mistake') {
          const motif = classifyBlunderMotif(m);
          motifCounts.set(motif, (motifCounts.get(motif) ?? 0) + 1);
        }
      } else {
        tacticScores.push(clamp(acc + 4, 0, 100));
      }

      if (beforeForPlayer >= 180) {
        gameCapitalizationChances += 1;
        prevAdvantage = true;
        if (afterForPlayer >= 140) {
          gameCapitalizationHits += 1;
          capitalizationScores.push(Math.max(acc, 78));
        } else {
          capitalizationScores.push(Math.min(acc, 35));
        }
      } else if (prevAdvantage && afterForPlayer >= 150) {
        capitalizationScores.push(acc);
      }

      if (beforeForPlayer <= -140 && beforeForPlayer >= -650) {
        if (evalLossCp <= 60) {
          resourcefulnessScores.push(Math.max(acc, 80));
        } else {
          resourcefulnessScores.push(acc);
        }
      }

      if (idx >= 36) {
        lateGameScores.push(acc);
      }
      if (idx >= 48) {
        endgameScores.push(acc);
      }

      // Extract Weakness Workout drill from real mistakes/blunders/missed wins
      const usableFen = fenBeforeReplay;
      if (
        usableFen &&
        m.bestMoveSan &&
        m.bestMoveFrom &&
        m.bestMoveTo &&
        m.bestMoveSan !== m.san &&
        (m.classification === 'blunder' || m.classification === 'mistake' || m.classification === 'missed_win') &&
        workouts.length < 18
      ) {
        const category: WorkoutCategory =
          beforeForPlayer >= 180
            ? 'convert_edge'
            : beforeForPlayer <= -140
            ? 'defend_pressure'
            : 'retry_mistake';
        const categoryLabel =
          category === 'convert_edge'
            ? 'Convert Winning Edge'
            : category === 'defend_pressure'
            ? 'Defend Under Pressure'
            : 'Retry Mistakes';

        workouts.push({
          id: `${g.id}-ply-${idx}`,
          category,
          categoryLabel,
          gameId: g.id,
          gameTitle: `vs ${g.opponentName} · Move ${Math.floor(idx / 2) + 1}`,
          fen: usableFen,
          sideToMove: g.playerColor,
          playedSan: m.san,
          bestMoveSan: m.bestMoveSan,
          bestFrom: m.bestMoveFrom as Square,
          bestTo: m.bestMoveTo as Square,
          evalBeforeCp: Math.round(beforeForPlayer),
          evalLossCp,
          explanation:
            m.commentary ||
            `${m.bestMoveSan} kept ${(Math.round(beforeForPlayer) / 100).toFixed(1)} instead of dropping ${(evalLossCp / 100).toFixed(1)} pawns with ${m.san}.`
        });
      }
    });

    if (gameCapitalizationChances === 0 && (g.result === (isWhite ? '1-0' : '0-1'))) {
      capitalizationScores.push(86);
    } else if (gameCapitalizationChances > 0 && gameCapitalizationHits === gameCapitalizationChances) {
      capitalizationScores.push(92);
    }

    openingGroups.set(opKey, opEntry);
  }

  const baseFallback = clamp(Math.round(62 + (profile.ratings.rapid - 1200) * 0.02), 45, 92);
  const winRatio =
    profile.stats.gamesPlayed > 0 ? Math.round((profile.stats.wins / profile.stats.gamesPlayed) * 100) : 55;

  const openingsScore = Math.round(average(openingScores) ?? baseFallback + 4);
  const tacticsScore = Math.round(average(tacticScores) ?? baseFallback);
  const capScore = Math.round(average(capitalizationScores) ?? clamp(winRatio + 18, 48, 92));
  const resScore = Math.round(average(resourcefulnessScores) ?? clamp(baseFallback - 4, 42, 88));
  const timeScore = Math.round(average(lateGameScores) ?? clamp(baseFallback + 2, 46, 90));
  const endgameScore = Math.round(average(endgameScores) ?? clamp(baseFallback - 2, 44, 90));

  const pillars: ScoutingPillar[] = [
    {
      id: 'openings',
      label: 'Opening Preparation',
      shortLabel: 'Openings',
      score: clamp(openingsScore, 20, 99),
      benchmark,
      sampleCount: openingScores.length,
      summary: 'Accuracy across the first 7 moves and survival through theory transitions.',
      actionLabel: 'Drill Repertoire'
    },
    {
      id: 'tactics',
      label: 'Tactical Alertness',
      shortLabel: 'Tactics',
      score: clamp(tacticsScore, 20, 99),
      benchmark: clamp(benchmark + 2, 50, 92),
      sampleCount: tacticScores.length,
      summary: 'Blunder avoidance, capture precision, and spotting winning tactical shots.',
      actionLabel: 'Solve Tactical Drills'
    },
    {
      id: 'capitalization',
      label: 'Advantage Capitalization',
      shortLabel: 'Convert Edge',
      score: clamp(capScore, 20, 99),
      benchmark: clamp(benchmark + 1, 50, 90),
      sampleCount: capitalizationScores.length,
      summary: 'Converting ≥ +1.8 pawn edges into clean wins without counterplay slips.',
      actionLabel: 'Practice Conversions'
    },
    {
      id: 'resourcefulness',
      label: 'Resourcefulness & Defense',
      shortLabel: 'Defense',
      score: clamp(resScore, 20, 99),
      benchmark: clamp(benchmark - 3, 46, 86),
      sampleCount: resourcefulnessScores.length,
      summary: 'Holding difficult positions and finding active counter-chances when behind.',
      actionLabel: 'Practice Defense'
    },
    {
      id: 'timeManagement',
      label: 'Late-Middlegame Composure',
      shortLabel: 'Composure',
      score: clamp(timeScore, 20, 99),
      benchmark: clamp(benchmark - 1, 48, 88),
      sampleCount: lateGameScores.length,
      summary: 'Move quality beyond move 18 when clocks tighten and calculation deepens.',
      actionLabel: 'Play Blitz Timed Drills'
    },
    {
      id: 'endgame',
      label: 'Endgame Technique',
      shortLabel: 'Endgame',
      score: clamp(endgameScore, 20, 99),
      benchmark,
      sampleCount: endgameScores.length,
      summary: 'King activity, pawn promotion races, and precision after move 24.',
      actionLabel: 'Open Endgame Lab'
    }
  ];

  const sortedByScore = [...pillars].sort((a, b) => a.score - b.score);
  const weakestPillar = sortedByScore[0];
  const strongestPillar = sortedByScore[sortedByScore.length - 1];
  const overallScore = Math.round(pillars.reduce((acc, p) => acc + p.score, 0) / pillars.length);

  const combinedWorkouts = workouts.length > 0 ? workouts : buildFallbackWorkouts();

  const openingFirstMistakes = [...openingGroups.values()]
    .map(g => ({
      eco: g.eco,
      openingName: g.openingName,
      gamesCount: g.gamesCount,
      avgOpeningAccuracy: Math.round(average(g.accs) ?? 85),
      earliestMistakePly: g.earliestMistakePly,
      earliestMistakeSan: g.earliestMistakeSan
    }))
    .sort((a, b) => a.avgOpeningAccuracy - b.avgOpeningAccuracy);

  const blunderMotifs = [...motifCounts.entries()]
    .map(([motif, count]) => ({ motif, count }))
    .sort((a, b) => b.count - a.count);

  return {
    overallScore,
    peerRating,
    analyzedGamesCount,
    totalMovesSampled,
    pillars,
    weakestPillar,
    strongestPillar,
    workouts: combinedWorkouts,
    openingFirstMistakes,
    blunderMotifs
  };
}
