import React, { useEffect, useMemo, useState } from 'react';
import { Chess, Square } from 'chess.js';
import {
  Swords,
  Clock,
  Cpu,
  Users,
  ChevronRight,
  Flame,
  Calendar,
  BookOpen,
  History,
  Check,
  Globe,
  Compass,
  Activity,
  GraduationCap
} from 'lucide-react';
import { UserProfile, GameHistoryItem } from '../types/chess';
import {
  AnalyzeSection,
  AppTab,
  LearnSection,
  PlaySection,
  PuzzlesSection,
  QuickPlayRequest
} from './AppViewProps';
import { useAppTheme } from '../context/ThemeContext';
import { resolveBoardTheme } from '../theme/themes';
import { ChessPieceIcon } from './ChessPieces';
import { getVariantDisplayName } from '../engine/variants';
import {
  getCachedDailyPuzzle,
  fetchDailyLichessPuzzle,
  formatPuzzleThemeLabel
} from '../engine/puzzles';
import { computeDailyPuzzleStreak, loadDailyPuzzleStreakState } from '../engine/dailyPuzzleStreak';
import { TiltCard } from './TiltCard';
import { useMagneticGroup, useSpatialEntrance, useSpatialMotion } from '../hooks/useSpatialMotion';

interface HomeViewProps {
  profile: UserProfile;
  matches: GameHistoryItem[];
  onQuickPlay: (req: Omit<QuickPlayRequest, 'key'>) => void;
  onSelectTab: (tab: AppTab) => void;
  onOpenPlaySection: (section: PlaySection) => void;
  onOpenPuzzlesSection: (section: PuzzlesSection) => void;
  onOpenLearnSection: (section: LearnSection) => void;
  onOpenAnalyzeSection: (section: AnalyzeSection) => void;
  onOpenDailyPuzzle: () => void;
  onReviewGame: (game: GameHistoryItem) => void;
  onOpenApkModal: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  profile,
  matches,
  onQuickPlay,
  onSelectTab,
  onOpenPlaySection,
  onOpenPuzzlesSection: _onOpenPuzzlesSection,
  onOpenLearnSection,
  onOpenAnalyzeSection,
  onOpenDailyPuzzle,
  onReviewGame,
  onOpenApkModal: _onOpenApkModal
}) => {
  const { theme, pieceSet, settings } = useAppTheme();
  const boardTheme = resolveBoardTheme(settings);
  const motion = useSpatialMotion(Boolean(settings.batterySaver));
  const entranceRef = useSpatialEntrance<HTMLDivElement>({ disabled: !motion });
  useMagneticGroup(entranceRef, !motion);
  const [dailyPuzzle, setDailyPuzzle] = useState(() => getCachedDailyPuzzle());
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchDailyLichessPuzzle()
      .then(p => {
        if (active) setDailyPuzzle(p);
      })
      .catch(() => {
        // local cached daily puzzle remains active
      });
    return () => {
      active = false;
    };
  }, []);

  const dailySummary = useMemo(() => computeDailyPuzzleStreak(loadDailyPuzzleStreakState()), []);

  const dailyPreviewSquares = useMemo(() => {
    try {
      const board = new Chess(dailyPuzzle.fen);
      const ranks =
        dailyPuzzle.playerColor === 'b'
          ? ['1', '2', '3', '4', '5', '6', '7', '8']
          : ['8', '7', '6', '5', '4', '3', '2', '1'];
      const files =
        dailyPuzzle.playerColor === 'b'
          ? ['h', 'g', 'f', 'e', 'd', 'c', 'b', 'a']
          : ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
      return ranks.flatMap(r =>
        files.map(f => {
          const sq = `${f}${r}` as Square;
          const piece = board.get(sq);
          const fileIdx = f.charCodeAt(0) - 97;
          const rankIdx = Number(r) - 1;
          const darkSquare = (fileIdx + rankIdx) % 2 === 0;
          return {
            sq,
            isLight: !darkSquare,
            piece
          };
        })
      );
    } catch {
      return [];
    }
  }, [dailyPuzzle]);

  const recentMatches = matches.slice(0, 5);

  return (
    <div ref={entranceRef} className="flex flex-col gap-5 max-w-7xl mx-auto px-3 sm:px-6 py-4" style={{ color: theme.textPrimary }}>
      {/* Guided Start Here Section for Everyday Players */}
      <section aria-label="Start Here" className="gm-stage flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h2 className="font-display text-sm sm:text-base font-extrabold tracking-tight" style={{ color: theme.textPrimary }}>
            Start Here
          </h2>
          <span className="text-xs" style={{ color: theme.textMutedHex }}>
            Three easy ways to begin
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div
            data-gm-enter
            className="rounded-2xl p-4 border flex flex-col justify-between gap-3.5"
            style={{ backgroundColor: theme.cardHex, borderColor: theme.cardBorderHex }}
          >
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider" style={{ color: theme.accentHex }}>
                  1 · Play a Match
                </span>
                <Swords className="w-4 h-4 shrink-0" style={{ color: theme.accentHex }} />
              </div>
              <h3 className="font-display text-base font-bold" style={{ color: theme.textPrimary }}>
                Quick Game vs AI
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: theme.textSecondary }}>
                Start an instant 10-minute match tuned to your level, or pass and play with a friend.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onQuickPlay({ presetId: 'rapid_10_0', mode: 'ai', variant: 'standard' })}
              className="gm-3d-btn w-full min-h-[40px] px-3.5 py-2 rounded-xl font-bold text-xs inline-flex items-center justify-center gap-1.5 transition hover:opacity-90 cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: theme.accentHex, color: theme.accentTextHex }}
            >
              <span>Play Now</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </div>

          <div
            data-gm-enter
            className="rounded-2xl p-4 border flex flex-col justify-between gap-3.5"
            style={{ backgroundColor: theme.cardHex, borderColor: theme.cardBorderHex }}
          >
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider" style={{ color: theme.accentHex }}>
                  2 · Daily Puzzle
                </span>
                <Calendar className="w-4 h-4 shrink-0" style={{ color: theme.accentHex }} />
              </div>
              <h3 className="font-display text-base font-bold" style={{ color: theme.textPrimary }}>
                Sharpen Your Tactics
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: theme.textSecondary }}>
                Solve one short position a day to spot forks, pins, and checkmates faster.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenDailyPuzzle}
              className="gm-3d-btn-surface w-full min-h-[40px] px-3.5 py-2 rounded-xl border font-bold text-xs inline-flex items-center justify-center gap-1.5 transition hover:opacity-90 cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: theme.cardSecondaryHex,
                borderColor: theme.cardBorderHex,
                color: theme.textPrimary
              }}
            >
              <span>{dailySummary.dailyChallengeSolvedToday ? 'Replay Today’s Puzzle' : 'Solve Daily Puzzle'}</span>
              <ChevronRight className="w-4 h-4 shrink-0" style={{ color: theme.accentHex }} />
            </button>
          </div>

          <div
            data-gm-enter
            className="rounded-2xl p-4 border flex flex-col justify-between gap-3.5"
            style={{ backgroundColor: theme.cardHex, borderColor: theme.cardBorderHex }}
          >
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider" style={{ color: theme.accentHex }}>
                  3 · Guided Lessons
                </span>
                <BookOpen className="w-4 h-4 shrink-0" style={{ color: theme.accentHex }} />
              </div>
              <h3 className="font-display text-base font-bold" style={{ color: theme.textPrimary }}>
                Learn Step by Step
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: theme.textSecondary }}>
                Explore beginner-friendly openings, traps, and interactive courses at your own pace.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('courses')}
              className="gm-3d-btn-surface w-full min-h-[40px] px-3.5 py-2 rounded-xl border font-bold text-xs inline-flex items-center justify-center gap-1.5 transition hover:opacity-90 cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: theme.cardSecondaryHex,
                borderColor: theme.cardBorderHex,
                color: theme.textPrimary
              }}
            >
              <span>Browse Courses</span>
              <ChevronRight className="w-4 h-4 shrink-0" style={{ color: theme.accentHex }} />
            </button>
          </div>
        </div>
      </section>

      {/* Streamlined Hero Row */}
      <section
        aria-label="Play Chess Hero"
        className="gm-stage grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
      >
        <TiltCard
          maxTilt={4}
          disabled={!motion}
          enter
          className="lg:col-span-7 rounded-2xl p-5 sm:p-6 border flex flex-col justify-between gap-5"
          style={{
            backgroundColor: theme.cardHex,
            borderColor: theme.cardBorderHex
          }}
        >
          <div className="space-y-2.5">
            <h1 data-gm-enter className="font-display text-3xl sm:text-4xl font-black tracking-tight leading-[1.08]" style={{ color: theme.textPrimary }}>
              Play Chess.{' '}
              <span style={{ color: theme.accentHex }}>Train Smarter.</span>
            </h1>

            <p data-gm-enter className="text-sm sm:text-base max-w-xl leading-relaxed" style={{ color: theme.textSecondary }}>
              Jump straight into a match, practice with helpful coaches, or review your recent games move by move.
            </p>
          </div>

          {/* Focused 4-Card Quick-Pairing Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              data-gm-enter
              onClick={() => onQuickPlay({ presetId: 'rapid_10_0', mode: 'online', variant: 'standard' })}
              className="gm-3d-btn flex items-center justify-between gap-2 px-4 py-3 min-h-[56px] rounded-xl font-bold text-left transition hover:opacity-95 active:scale-[0.98] cursor-pointer"
              style={{
                backgroundColor: theme.accentHex,
                color: theme.accentTextHex
              }}
            >
              <div>
                <div className="font-display text-sm font-extrabold">Play Online</div>
                <div className="font-mono text-[11px] opacity-85">Live opponent · Any clock</div>
              </div>
              <span className="gm-icon3d gm-icon-spin shrink-0">
                <Globe className="w-5 h-5" />
              </span>
            </button>

            <button
              type="button"
              data-gm-enter
              onClick={() => onQuickPlay({ presetId: 'rapid_10_0', mode: 'ai', variant: 'standard' })}
              className="gm-3d-btn-surface flex items-center justify-between gap-2 px-4 py-3 min-h-[56px] rounded-xl border font-bold text-left transition hover:opacity-90 active:scale-[0.98] cursor-pointer"
              style={{
                backgroundColor: theme.cardSecondaryHex,
                borderColor: theme.cardBorderHex,
                color: theme.textPrimary
              }}
            >
              <div>
                <div className="font-display text-sm font-bold">Rapid 10+0</div>
                <div className="font-mono text-[11px]" style={{ color: theme.textMutedHex }}>vs Engine AI</div>
              </div>
              <span className="gm-icon3d gm-icon-clink shrink-0">
                <Swords className="w-4 h-4" style={{ color: theme.accentHex }} />
              </span>
            </button>

            <button
              type="button"
              data-gm-enter
              onClick={() => onQuickPlay({ presetId: 'blitz_3_2', mode: 'ai', variant: 'standard' })}
              className="gm-3d-btn-surface flex items-center justify-between gap-2 px-4 py-3 min-h-[56px] rounded-xl border font-bold text-left transition hover:opacity-90 active:scale-[0.98] cursor-pointer"
              style={{
                backgroundColor: theme.cardSecondaryHex,
                borderColor: theme.cardBorderHex,
                color: theme.textPrimary
              }}
            >
              <div>
                <div className="font-display text-sm font-bold">Blitz 3+2</div>
                <div className="font-mono text-[11px]" style={{ color: theme.textMutedHex }}>Fast match</div>
              </div>
              <span className="gm-icon3d gm-icon-socket shrink-0">
                <Clock className="w-4 h-4 text-amber-400" />
              </span>
            </button>

            <button
              type="button"
              data-gm-enter
              onClick={() => onQuickPlay({ presetId: 'rapid_10_0', mode: 'local_2p', variant: 'standard' })}
              className="gm-3d-btn-surface flex items-center justify-between gap-2 px-4 py-3 min-h-[56px] rounded-xl border font-bold text-left transition hover:opacity-90 active:scale-[0.98] cursor-pointer"
              style={{
                backgroundColor: theme.cardSecondaryHex,
                borderColor: theme.cardBorderHex,
                color: theme.textPrimary
              }}
            >
              <div>
                <div className="font-display text-sm font-bold">Pass &amp; Play</div>
                <div className="font-mono text-[11px]" style={{ color: theme.textMutedHex }}>2 Players locally</div>
              </div>
              <span className="gm-icon3d gm-icon-chip shrink-0">
                <Users className="w-4 h-4 text-sky-400" />
              </span>
            </button>
          </div>
        </TiltCard>

        {/* Right: Hero Arena Artwork + Daily Challenge Spotlight */}
        <TiltCard
          maxTilt={7}
          disabled={!motion}
          enter
          className="lg:col-span-5 rounded-2xl overflow-hidden border relative flex flex-col justify-between min-h-[250px]"
          style={{
            backgroundColor: theme.cardHex,
            borderColor: theme.cardBorderHex
          }}
        >
          {!heroImgFailed ? (
            <img
              src="/src/assets/images/hero_chess_arena_1795459574559.jpg"
              alt="Grandmaster Studio tournament chessboard"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{
                background: `radial-gradient(circle at 75% 25%, ${theme.accentHex}30, ${theme.cardSecondaryHex} 75%)`
              }}
            />
          )}

          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(180deg, rgba(7,11,18,0.72) 0%, rgba(7,11,18,0.28) 38%, rgba(7,11,18,0.95) 100%)'
            }}
          />

          <div className="relative z-10 p-4 flex items-center justify-between text-xs font-mono font-bold text-slate-100">
            <span className="flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
              <span>{profile.username}</span>
              <span style={{ color: theme.accentHex }}>{profile.title || 'NM'}</span>
            </span>
            <span className="tabular-nums" style={{ color: theme.accentHex }}>
              {profile.ratings.rapid} Rapid Elo
            </span>
          </div>

          <div data-gm-parallax className="gm-depth-layer relative z-10 p-4 sm:p-5 flex items-center gap-4">
            <button
              type="button"
              onClick={onOpenDailyPuzzle}
              aria-label="Open Daily Puzzle"
              className="w-24 h-24 shrink-0 rounded-lg overflow-hidden border grid grid-cols-8 grid-rows-8 hover:scale-[1.03] transition cursor-pointer shadow-xl"
              style={{ borderColor: 'rgba(255,255,255,0.22)' }}
            >
              {dailyPreviewSquares.map(cell => (
                <div
                  key={cell.sq}
                  className="flex items-center justify-center"
                  style={{
                    backgroundColor: cell.isLight ? boardTheme.lightHex : boardTheme.darkHex
                  }}
                >
                  {cell.piece && (
                    <div className="w-[84%] h-[84%]">
                      <ChessPieceIcon type={cell.piece.type} color={cell.piece.color} set={pieceSet} />
                    </div>
                  )}
                </div>
              ))}
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider" style={{ color: theme.accentHex }}>
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>Daily Puzzle</span>
                {dailySummary.currentStreak > 0 && (
                  <span className="inline-flex items-center gap-1 text-orange-400">
                    · <Flame className="w-3 h-3" /> {dailySummary.currentStreak}d
                  </span>
                )}
              </div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-white truncate mt-0.5">
                {formatPuzzleThemeLabel(dailyPuzzle.theme)}
              </h2>
              <p className="text-xs font-mono text-slate-300 tabular-nums mt-0.5">
                Elo {dailyPuzzle.rating} · {dailyPuzzle.playerColor === 'w' ? 'White to move' : 'Black to move'}
              </p>
              <button
                type="button"
                onClick={onOpenDailyPuzzle}
                className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-bold text-xs transition hover:opacity-90 cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: theme.accentHex,
                  color: theme.accentTextHex
                }}
              >
                {dailySummary.dailyChallengeSolvedToday ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Solved · Replay</span>
                  </>
                ) : (
                  <>
                    <span>Solve Now</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </TiltCard>
      </section>

      {/* Focused Bottom Row: Ratings + Quick Studio Shortcuts & Recent Games */}
      <div className="gm-stage grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section
          aria-label="Ratings and Shortcuts"
          data-gm-enter
          className="lg:col-span-5 rounded-2xl p-5 border flex flex-col justify-between gap-4"
          style={{
            backgroundColor: theme.cardHex,
            borderColor: theme.cardBorderHex
          }}
        >
          <div className="space-y-3">
            <h2 className="font-display text-base font-bold" style={{ color: theme.textPrimary }}>
              Your Ratings
            </h2>

            <div className="grid grid-cols-4 gap-2 text-center font-mono tabular-nums py-2.5 px-2 rounded-xl border" style={{ backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex }}>
              {[
                { label: 'Bullet', val: profile.ratings.bullet },
                { label: 'Blitz', val: profile.ratings.blitz },
                { label: 'Rapid', val: profile.ratings.rapid },
                { label: 'Puzzles', val: profile.ratings.puzzles }
              ].map(r => (
                <div key={r.label}>
                  <div className="text-[10px] uppercase tracking-wider" style={{ color: theme.textMutedHex }}>
                    {r.label}
                  </div>
                  <div className="text-sm font-extrabold" style={{ color: theme.textPrimary }}>
                    {r.val}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider" style={{ color: theme.textMutedHex }}>
              More to Explore
            </div>
            {[
              {
                label: 'Coaches & Openings',
                sub: 'Friendly bots and opening drills',
                icon: <GraduationCap className="w-4 h-4 shrink-0" style={{ color: theme.accentHex }} />,
                onClick: () => onOpenLearnSection('coaches')
              },
              {
                label: '360 Scouting & Audit',
                sub: 'Spot patterns in your past games',
                icon: <Activity className="w-4 h-4 shrink-0 text-amber-400" />,
                onClick: () => onOpenAnalyzeSection('scouting')
              },
              {
                label: 'Variants & Tournaments',
                sub: 'Chess960, Crazyhouse, and Swiss events',
                icon: <Compass className="w-4 h-4 shrink-0 text-sky-400" />,
                onClick: () => onOpenPlaySection('variants')
              }
            ].map(link => (
              <button
                key={link.label}
                type="button"
                onClick={link.onClick}
                className="gm-3d-btn-surface w-full px-3 py-2.5 rounded-xl border text-left transition hover:opacity-90 flex items-center justify-between gap-2.5 cursor-pointer"
                style={{
                  backgroundColor: theme.cardSecondaryHex,
                  borderColor: theme.cardBorderHex
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {link.icon}
                  <div className="min-w-0">
                    <div className="font-bold text-xs truncate" style={{ color: theme.textPrimary }}>
                      {link.label}
                    </div>
                    <div className="text-[11px] truncate" style={{ color: theme.textMutedHex }}>
                      {link.sub}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0" style={{ color: theme.textMutedHex }} />
              </button>
            ))}
          </div>
        </section>

        <section
          aria-label="Recent Games"
          data-gm-enter
          className="lg:col-span-7 rounded-2xl p-5 border flex flex-col justify-start gap-4"
          style={{
            backgroundColor: theme.cardHex,
            borderColor: theme.cardBorderHex
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 shrink-0" style={{ color: theme.accentHex }} />
              <div>
                <h2 className="font-display text-base font-bold" style={{ color: theme.textPrimary }}>
                  Recent Games
                </h2>
                <p className="text-xs" style={{ color: theme.textMutedHex }}>
                  Review your latest matches move by move
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenAnalyzeSection('overview')}
              className="text-xs font-bold hover:underline cursor-pointer whitespace-nowrap"
              style={{ color: theme.accentHex }}
            >
              Full Archive ({matches.length}) →
            </button>
          </div>

          {recentMatches.length === 0 ? (
            <div className="py-8 text-center text-xs" style={{ color: theme.textMutedHex }}>
              No games played yet. Click Play Now above to start your first match.
            </div>
          ) : (
            <div className="divide-y" style={{ borderColor: theme.cardBorderHex }}>
              {recentMatches.map(game => {
                const isWin =
                  (game.result === '1-0' && game.playerColor === 'w') ||
                  (game.result === '0-1' && game.playerColor === 'b');
                const isDraw = game.result === '1/2-1/2';
                const resultColor = isWin ? '#10b981' : isDraw ? '#f59e0b' : '#f43f5e';
                return (
                  <div
                    key={game.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    style={{ borderColor: `${theme.cardBorderHex}66` }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold truncate" style={{ color: theme.textPrimary }}>
                          vs {game.opponentName}
                        </span>
                        <span className="font-mono text-[11px]" style={{ color: theme.textMutedHex }}>
                          ({game.opponentElo})
                        </span>
                      </div>
                      <div className="text-[11px] font-mono mt-0.5 truncate" style={{ color: theme.textMutedHex }}>
                        {getVariantDisplayName(game.variant)} · {game.timeControl} · {game.date}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right font-mono tabular-nums">
                        <div className="font-bold" style={{ color: resultColor }}>
                          {game.result}
                        </div>
                        {typeof game.playerAccuracy === 'number' && (
                          <div className="text-[10px]" style={{ color: theme.accentHex }}>
                            {game.playerAccuracy.toFixed(1)}%
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        data-magnetic
                        onClick={() => onReviewGame(game)}
                        className="gm-3d-btn-surface px-3 py-1.5 rounded-lg border font-semibold text-xs transition hover:opacity-85 cursor-pointer whitespace-nowrap"
                        style={{
                          backgroundColor: theme.cardSecondaryHex,
                          borderColor: theme.cardBorderHex,
                          color: theme.accentHex
                        }}
                      >
                        Review
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
