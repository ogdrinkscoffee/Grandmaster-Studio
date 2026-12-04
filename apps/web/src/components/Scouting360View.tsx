import React, { useMemo, useState } from 'react';
import { Chess, Square } from 'chess.js';
import {
  Activity,
  Award,
  Check,
  ChevronRight,
  Compass,
  Flame,
  Lightbulb,
  RotateCcw,
  Shield,
  Target,
  TrendingUp
} from 'lucide-react';
import { GameHistoryItem, UserProfile } from '../types/chess';
import { useAppTheme } from '../context/ThemeContext';
import { useSpatialView } from '../hooks/useSpatialMotion';
import { ChessBoard, getBoardMaxWidthPx } from './ChessBoard';
import { sounds } from '../utils/sound';
import {
  buildScoutingReport360,
  loadSolvedWorkouts,
  markWorkoutSolved,
  WorkoutCategory
} from '../engine/scouting360';

interface Scouting360ViewProps {
  profile: UserProfile;
  matches: GameHistoryItem[];
  onOpenEndgames?: () => void;
  onOpenOpenings?: () => void;
  onOpenPuzzles?: (themeName?: string) => void;
}

const CATEGORY_OPTIONS: { id: 'all' | WorkoutCategory; label: string }[] = [
  { id: 'all', label: 'All Drills' },
  { id: 'retry_mistake', label: 'Retry Mistakes' },
  { id: 'convert_edge', label: 'Convert Edge' },
  { id: 'defend_pressure', label: 'Defend Pressure' }
];

/** Aimchess-inspired 360 Scouting Report + Interactive Personal Weakness Workouts. */
export const Scouting360View: React.FC<Scouting360ViewProps> = ({
  profile,
  matches,
  onOpenEndgames,
  onOpenOpenings,
  onOpenPuzzles
}) => {
  const { theme, settings } = useAppTheme();
  const viewRef = useSpatialView<HTMLDivElement>();
  const report = useMemo(() => buildScoutingReport360(profile, matches), [profile, matches]);

  const [categoryFilter, setCategoryFilter] = useState<'all' | WorkoutCategory>('all');
  const [drillIndex, setDrillIndex] = useState(0);
  const [solvedIds, setSolvedIds] = useState<Set<string>>(() => loadSolvedWorkouts());
  const [attemptState, setAttemptState] = useState<'ready' | 'wrong' | 'solved'>('ready');
  const [lastAttemptSan, setLastAttemptSan] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  const visibleWorkouts = useMemo(() => {
    if (categoryFilter === 'all') return report.workouts;
    const filtered = report.workouts.filter(w => w.category === categoryFilter);
    return filtered.length > 0 ? filtered : report.workouts;
  }, [report.workouts, categoryFilter]);

  const activeWorkout = visibleWorkouts[drillIndex % Math.max(1, visibleWorkouts.length)] ?? report.workouts[0];

  const board = useMemo(() => {
    try {
      const c = new Chess(activeWorkout.fen);
      if (attemptState === 'solved') {
        c.move({ from: activeWorkout.bestFrom, to: activeWorkout.bestTo, promotion: 'q' });
      }
      return c;
    } catch {
      return new Chess();
    }
  }, [activeWorkout, attemptState]);

  const selectDrill = (idx: number) => {
    setDrillIndex(idx);
    setAttemptState('ready');
    setLastAttemptSan(null);
    setShowHint(false);
  };

  const handleMakeMove = ({ from, to, promotion }: { from: Square; to: Square; promotion?: string }) => {
    if (attemptState === 'solved') return false;
    try {
      const probe = new Chess(activeWorkout.fen);
      const played = probe.move({ from, to, promotion: promotion || 'q' });
      setLastAttemptSan(played.san);

      const matchesBest =
        (played.from === activeWorkout.bestFrom && played.to === activeWorkout.bestTo) ||
        played.san === activeWorkout.bestMoveSan;

      if (matchesBest) {
        sounds.playPuzzleSuccess();
        setAttemptState('solved');
        setSolvedIds(markWorkoutSolved(activeWorkout.id));
      } else {
        sounds.playBlunder();
        setAttemptState('wrong');
      }
      return true;
    } catch {
      return false;
    }
  };

  // Build 6-axis SVG radar geometry
  const radarSize = 240;
  const cx = radarSize / 2;
  const cy = radarSize / 2;
  const maxR = 82;

  const pointAt = (idx: number, pct: number) => {
    const angle = (-Math.PI / 2) + (idx * (Math.PI * 2)) / 6;
    const r = (Math.max(10, Math.min(100, pct)) / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      lx: cx + (maxR + 24) * Math.cos(angle),
      ly: cy + (maxR + 18) * Math.sin(angle)
    };
  };

  const userPolygon = report.pillars
    .map((p, idx) => {
      const pt = pointAt(idx, p.score);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const benchmarkPolygon = report.pillars
    .map((p, idx) => {
      const pt = pointAt(idx, p.benchmark);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const boardPlateMax = `${getBoardMaxWidthPx(settings.boardSize)}px`;

  return (
    <div ref={viewRef} className="gm-stage flex flex-col gap-5">
      {/* Top 360 Scouting Header & 6-Axis Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section
          aria-label="360 Performance Radar"
          className="lg:col-span-5 gm-panel rounded-xl p-5 flex flex-col justify-between gap-4"
          style={{ backgroundColor: theme.cardHex, border: `1px solid ${theme.cardBorderHex}` }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: theme.accentHex }}>
                <Activity className="w-4 h-4" />
                <span>360 Scouting Report</span>
              </div>
              <h2 className="font-display text-xl font-extrabold mt-1" style={{ color: theme.textPrimary }}>
                Performance Profile
              </h2>
              <p className="text-xs mt-0.5 tabular-nums" style={{ color: theme.textMutedHex }}>
                {report.analyzedGamesCount} analyzed {report.analyzedGamesCount === 1 ? 'game' : 'games'} · {report.totalMovesSampled} player moves · Target {report.peerRating} Elo
              </p>
            </div>
            <div className="text-right font-mono tabular-nums shrink-0">
              <div className="text-[11px]" style={{ color: theme.textMutedHex }}>Overall</div>
              <div className="text-2xl font-black" style={{ color: theme.accentHex }}>
                {report.overallScore}
              </div>
            </div>
          </div>

          <div className="flex justify-center py-1">
            <svg width={radarSize} height={radarSize} viewBox={`0 0 ${radarSize} ${radarSize}`} aria-label="Six-pillar performance radar chart">
              {[25, 50, 75, 100].map(ring => (
                <polygon
                  key={ring}
                  points={[0, 1, 2, 3, 4, 5]
                    .map(i => {
                      const pt = pointAt(i, ring);
                      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke={theme.cardBorderHex}
                  strokeWidth="1"
                  strokeDasharray={ring === 100 ? undefined : '2 2'}
                />
              ))}
              {[0, 1, 2, 3, 4, 5].map(i => {
                const pt = pointAt(i, 100);
                return (
                  <line
                    key={i}
                    x1={cx}
                    y1={cy}
                    x2={pt.x}
                    y2={pt.y}
                    stroke={theme.cardBorderHex}
                    strokeWidth="0.9"
                  />
                );
              })}

              {/* Benchmark dashed outline */}
              <polygon
                points={benchmarkPolygon}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />

              {/* Player area */}
              <polygon
                points={userPolygon}
                fill={`${theme.accentHex}2e`}
                stroke={theme.accentHex}
                strokeWidth="2.2"
              />

              {report.pillars.map((p, idx) => {
                const pt = pointAt(idx, p.score);
                return (
                  <g key={p.id}>
                    <circle cx={pt.x} cy={pt.y} r="3.2" fill={theme.accentHex} />
                    <text
                      x={pt.lx}
                      y={pt.ly}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill={theme.textSecondary}
                    >
                      {p.shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] pt-2 border-t" style={{ borderColor: theme.cardBorderHex }}>
            <span style={{ color: theme.textSecondary }}>
              Strongest: <strong style={{ color: '#10b981' }}>{report.strongestPillar.shortLabel} ({report.strongestPillar.score})</strong>
            </span>
            <span style={{ color: theme.textSecondary }}>
              Focus: <strong style={{ color: '#f97316' }}>{report.weakestPillar.shortLabel} ({report.weakestPillar.score})</strong>
            </span>
          </div>
        </section>

        {/* Right: 6 Pillar Breakdown vs Peer Benchmark */}
        <section
          aria-label="Six Training Pillars"
          className="lg:col-span-7 gm-panel rounded-xl p-5 flex flex-col justify-between gap-4"
          style={{ backgroundColor: theme.cardHex, border: `1px solid ${theme.cardBorderHex}` }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold" style={{ color: theme.textPrimary }}>
                Your 6 Pillars vs {report.peerRating} Benchmark
              </h3>
              <p className="text-xs" style={{ color: theme.textMutedHex }}>
                Pinpoint where rating points leak across openings, conversion, and defense
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px]" style={{ color: theme.textMutedHex }}>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2 rounded-xs inline-block" style={{ backgroundColor: theme.accentHex }} />
                You
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2 rounded-xs inline-block bg-amber-500" />
                {report.peerRating} Target
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {report.pillars.map(pillar => {
              const delta = pillar.score - pillar.benchmark;
              const isFocus = pillar.id === report.weakestPillar.id;
              return (
                <div
                  key={pillar.id}
                  className="rounded-xl p-3 border flex flex-col justify-between gap-2"
                  style={{
                    backgroundColor: isFocus ? `${theme.accentHex}10` : theme.cardSecondaryHex,
                    borderColor: isFocus ? `${theme.accentHex}55` : theme.cardBorderHex
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold truncate" style={{ color: theme.textPrimary }}>
                      {pillar.label}
                    </span>
                    <span className="font-mono text-xs font-extrabold tabular-nums shrink-0" style={{ color: delta >= 0 ? '#10b981' : '#f97316' }}>
                      {pillar.score} ({delta >= 0 ? `+${delta}` : delta})
                    </span>
                  </div>

                  <div className="relative h-2 rounded-full overflow-hidden" style={{ backgroundColor: theme.cardHex }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pillar.score}%`, backgroundColor: delta >= 0 ? '#10b981' : theme.accentHex }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-amber-400"
                      style={{ left: `${pillar.benchmark}%` }}
                      title={`Benchmark: ${pillar.benchmark}`}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate" style={{ color: theme.textMutedHex }}>
                      {pillar.summary}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (pillar.id === 'openings' && onOpenOpenings) onOpenOpenings();
                        else if (pillar.id === 'endgame' && onOpenEndgames) onOpenEndgames();
                        else if (pillar.id === 'tactics' && onOpenPuzzles) onOpenPuzzles('fork');
                        else if (pillar.id === 'capitalization') setCategoryFilter('convert_edge');
                        else if (pillar.id === 'resourcefulness') setCategoryFilter('defend_pressure');
                        else setCategoryFilter('retry_mistake');
                      }}
                      className="font-bold shrink-0 whitespace-nowrap hover:underline cursor-pointer"
                      style={{ color: theme.accentHex }}
                    >
                      {pillar.actionLabel} →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Personal Weakness Workouts Studio */}
      <section
        aria-label="Personal Weakness Workouts"
        className="gm-panel rounded-xl p-5 flex flex-col gap-4"
        style={{ backgroundColor: theme.cardHex, border: `1px solid ${theme.cardBorderHex}` }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: theme.accentHex }}>
              <Target className="w-4 h-4" />
              <span>Weakness Workouts</span>
            </div>
            <h3 className="font-display text-lg font-bold mt-0.5" style={{ color: theme.textPrimary }}>
              Retry Your Exact Mistakes &amp; Missed Edges
            </h3>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 rounded-xl border"
            style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex }}
          >
            {CATEGORY_OPTIONS.map(opt => {
              const active = categoryFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(opt.id);
                    selectDrill(0);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer"
                  style={
                    active
                      ? { backgroundColor: theme.accentHex, color: theme.accentTextHex }
                      : { color: theme.textSecondary }
                  }
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 flex flex-col items-center gap-2.5">
            <div
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl border text-xs font-semibold"
              style={{ maxWidth: boardPlateMax, backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex }}
            >
              <span className="truncate" style={{ color: theme.textPrimary }}>
                {activeWorkout.sideToMove === 'w' ? 'White to move' : 'Black to move'} · {activeWorkout.gameTitle}
              </span>
              <span className="font-mono tabular-nums shrink-0" style={{ color: '#f97316' }}>
                -{(activeWorkout.evalLossCp / 100).toFixed(1)} swing
              </span>
            </div>

            <ChessBoard
              chess={board}
              isFlipped={activeWorkout.sideToMove === 'b'}
              playerColor={activeWorkout.sideToMove}
              premoveMode="off"
              bestMoveArrow={showHint || attemptState === 'solved' ? { from: activeWorkout.bestFrom, to: activeWorkout.bestTo } : null}
              onMakeMove={handleMakeMove}
              disabled={attemptState === 'solved'}
            />
          </div>

          <div className="lg:col-span-6 flex flex-col gap-3">
            <div
              className="rounded-xl p-4 border flex flex-col gap-3"
              style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex }}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold" style={{ color: theme.accentHex }}>
                  {activeWorkout.categoryLabel}
                </span>
                <span className="font-mono tabular-nums" style={{ color: theme.textMutedHex }}>
                  Drill {(drillIndex % visibleWorkouts.length) + 1} / {visibleWorkouts.length}
                </span>
              </div>

              <div className="text-sm font-bold" style={{ color: theme.textPrimary }}>
                In the game you played <span className="font-mono text-rose-400">{activeWorkout.playedSan}</span>. Find the engine’s improvement.
              </div>

              {attemptState === 'wrong' && (
                <div
                  role="status"
                  className="px-3 py-2 rounded-lg text-xs font-semibold border"
                  style={{ backgroundColor: '#f43f5e16', borderColor: '#f43f5e55', color: '#f43f5e' }}
                >
                  {lastAttemptSan} still misses the strongest continuation. Try another candidate move or peek at a hint.
                </div>
              )}

              {attemptState === 'solved' && (
                <div
                  role="status"
                  className="px-3 py-2.5 rounded-lg text-xs border space-y-1"
                  style={{ backgroundColor: '#10b98118', borderColor: '#10b98155', color: theme.textPrimary }}
                >
                  <div className="font-bold flex items-center gap-1.5" style={{ color: '#10b981' }}>
                    <Check className="w-4 h-4" />
                    <span>Solved — {activeWorkout.bestMoveSan}</span>
                  </div>
                  <p style={{ color: theme.textSecondary }}>{activeWorkout.explanation}</p>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowHint(h => !h)}
                  className="gm-3d-btn-surface inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-bold cursor-pointer whitespace-nowrap"
                  style={{ borderColor: theme.cardBorderHex, color: theme.textPrimary }}
                >
                  <Lightbulb className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                  <span>{showHint ? 'Hide Arrow' : 'Hint Arrow'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => selectDrill(drillIndex)}
                  className="gm-3d-btn-surface inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-bold cursor-pointer whitespace-nowrap"
                  style={{ borderColor: theme.cardBorderHex, color: theme.textPrimary }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
                <button
                  type="button"
                  onClick={() => selectDrill((drillIndex + 1) % visibleWorkouts.length)}
                  className="gm-3d-btn ml-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: theme.accentHex, color: theme.accentTextHex }}
                >
                  <span>Next Drill</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Drill Queue Selector */}
            <div
              className="rounded-xl p-2 border max-h-56 overflow-y-auto flex flex-col gap-1"
              style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex }}
            >
              {visibleWorkouts.map((w, idx) => {
                const isSelected = w.id === activeWorkout.id;
                const isDone = solvedIds.has(w.id);
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => selectDrill(idx)}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs transition cursor-pointer"
                    style={{
                      backgroundColor: isSelected ? `${theme.accentHex}1c` : 'transparent',
                      border: `1px solid ${isSelected ? `${theme.accentHex}55` : 'transparent'}`
                    }}
                  >
                    <div className="min-w-0">
                      <div className="font-bold truncate" style={{ color: isSelected ? theme.accentHex : theme.textPrimary }}>
                        {w.gameTitle}
                      </div>
                      <div className="text-[11px] font-mono truncate" style={{ color: theme.textMutedHex }}>
                        {w.categoryLabel} · Played {w.playedSan}
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] font-bold tabular-nums" style={{ color: isDone ? '#10b981' : '#f97316' }}>
                      {isDone ? 'Solved' : `-${(w.evalLossCp / 100).toFixed(1)}`}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom quick insight cards */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl border" style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex }}>
                <div className="flex items-center gap-1.5 font-bold" style={{ color: theme.textSecondary }}>
                  <Flame className="w-3.5 h-3.5 text-orange-400" />
                  <span>Solved Workouts</span>
                </div>
                <div className="font-mono text-lg font-extrabold tabular-nums mt-0.5" style={{ color: theme.accentHex }}>
                  {solvedIds.size}
                </div>
              </div>
              <div className="p-3 rounded-xl border" style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex }}>
                <div className="flex items-center gap-1.5 font-bold" style={{ color: theme.textSecondary }}>
                  {report.weakestPillar.id === 'resourcefulness' ? (
                    <Shield className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                  ) : report.weakestPillar.id === 'openings' ? (
                    <Compass className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                  ) : report.weakestPillar.id === 'tactics' ? (
                    <Award className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                  ) : (
                    <TrendingUp className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                  )}
                  <span>Top Priority</span>
                </div>
                <div className="text-xs font-extrabold truncate mt-1" style={{ color: theme.textPrimary }}>
                  {report.weakestPillar.shortLabel}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
