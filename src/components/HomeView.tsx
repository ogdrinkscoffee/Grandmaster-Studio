import React, { useEffect, useMemo, useRef, useState } from 'react';
import { animate } from 'motion/react';
import {
  Brain,
  ChevronRight,
  Clock,
  Cpu,
  Flame,
  Globe,
  Swords,
  Target,
  Trophy,
  Users,
  Zap
} from 'lucide-react';
import { UserProfile, GameHistoryItem, VariantId } from '../types/chess';
import { AppTab, QuickPlayRequest } from './AppViewProps';
import { useAppTheme } from '../context/ThemeContext';
import { ChessPieceIcon } from './ChessPieces';
import { DashboardBoard } from './DashboardBoard';
import { BotGalleryModal } from './BotGalleryModal';
import { TiltCard } from './TiltCard';
import { getVariantDisplayName } from '../engine/variants';
import { getCachedDailyPuzzle, fetchDailyLichessPuzzle } from '../engine/puzzles';
import { TrainSection } from './TrainView';

interface HomeViewProps {
  profile: UserProfile;
  matches: GameHistoryItem[];
  onQuickPlay: (req: Omit<QuickPlayRequest, 'key'>) => void;
  onSelectTab: (tab: AppTab) => void;
  onSelectVariant: (variantId: VariantId) => void;
  onOpenDailyPuzzle: () => void;
  onOpenTrainSection: (section: TrainSection) => void;
  onReviewGame: (game: GameHistoryItem) => void;
  onOpenApkModal: () => void;
  onChallengeBot: (botId: string, customElo?: number) => void;
}

/** Counts a rating up into place on mount, and re-rolls whenever it changes. */
const AnimatedElo: React.FC<{ value: number; disabled?: boolean; className?: string }> = ({
  value,
  disabled = false,
  className = ''
}) => {
  const [display, setDisplay] = useState(() => (disabled ? value : Math.max(0, value - 120)));
  const shownRef = useRef(display);

  useEffect(() => {
    if (disabled) {
      setDisplay(value);
      shownRef.current = value;
      return;
    }
    const from = shownRef.current;
    if (from === value) return;
    const controls = animate(from, value, {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: latest => {
        const rounded = Math.round(latest);
        shownRef.current = rounded;
        setDisplay(rounded);
      },
      onComplete: () => {
        shownRef.current = value;
        setDisplay(value);
      }
    });
    return () => controls.stop();
  }, [value, disabled]);

  return <span className={`gm-elo-roll ${className}`}>{display}</span>;
};

const TIME_ICON = (timeControl: string) => {
  if (/bullet/i.test(timeControl)) return <Zap className="w-3 h-3" />;
  if (/blitz/i.test(timeControl)) return <Clock className="w-3 h-3" />;
  return <Clock className="w-3 h-3" />;
};

export const HomeView: React.FC<HomeViewProps> = ({
  profile,
  matches,
  onQuickPlay,
  onSelectTab,
  onOpenDailyPuzzle,
  onReviewGame,
  onChallengeBot
}) => {
  const { theme, pieceSet, settings } = useAppTheme();
  const reducedMotion = Boolean(settings.batterySaver);
  const [dailyPuzzle, setDailyPuzzle] = useState(() => getCachedDailyPuzzle());
  const [botGalleryOpen, setBotGalleryOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetchDailyLichessPuzzle()
      .then(puzzle => {
        if (active) setDailyPuzzle(puzzle);
      })
      .catch(() => {
        // cached daily puzzle stays active offline
      });
    return () => {
      active = false;
    };
  }, []);

  const recentMatches = useMemo(() => matches.slice(0, 6), [matches]);

  const ratingBadges = useMemo(
    () => [
      { label: 'Rapid', elo: profile.ratings.rapid, accent: theme.accentHex, icon: <Swords className="w-3 h-3" /> },
      { label: 'Puzzles', elo: profile.ratings.puzzles, accent: '#e0a531', icon: <Trophy className="w-3 h-3" /> },
      { label: 'Variants', elo: profile.ratings.variants, accent: '#8b7ad6', icon: <Brain className="w-3 h-3" /> }
    ],
    [profile.ratings, theme.accentHex]
  );

  const quickPlayCards = [
    {
      id: 'online',
      title: 'Play Online',
      subtitle: '10 min · Rapid pool',
      icon: <Globe className="w-5 h-5" />,
      primary: true,
      onClick: () => onQuickPlay({ presetId: 'rapid_10_0', mode: 'online', variant: 'standard' })
    },
    {
      id: 'blitz',
      title: 'Blitz',
      subtitle: '3+2 · Fast tactics',
      icon: <Clock className="w-5 h-5" />,
      primary: false,
      onClick: () => onQuickPlay({ presetId: 'blitz_3_2', mode: 'ai', variant: 'standard' })
    },
    {
      id: 'bots',
      title: 'Play Stockfish 19 Bots',
      subtitle: '100 – 3600 Elo ladder',
      icon: <Cpu className="w-5 h-5" />,
      primary: false,
      onClick: () => setBotGalleryOpen(true)
    },
    {
      id: 'friend',
      title: 'Pass & Play / Friend',
      subtitle: 'Local 2-player board',
      icon: <Users className="w-5 h-5" />,
      primary: false,
      onClick: () => onQuickPlay({ presetId: 'rapid_10_0', mode: 'local_2p', variant: 'standard' })
    }
  ];

  return (
    <div className="max-w-[1500px] mx-auto px-3 sm:px-6 py-4 sm:py-5 flex flex-col gap-4 sm:gap-5">
      {/* Player header card */}
      <section
        className="gm-rise relative overflow-hidden rounded-2xl border px-4 sm:px-5 py-4"
        style={{
          backgroundColor: theme.cardHex,
          borderColor: theme.cardBorderHex,
          boxShadow: '0 20px 40px -34px rgba(0,0,0,0.9)'
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(520px 180px at 88% -20%, ${theme.accentHex}22, transparent 70%)`
          }}
        />

        {/* Floating low-poly piece trio */}
        <div aria-hidden="true" className="hidden sm:flex absolute right-3 top-1 items-end gap-1 pointer-events-none opacity-90">
          <div className="w-10 h-10 gm-float" style={{ animationDelay: '0s' }}>
            <ChessPieceIcon type="r" color="b" set={pieceSet} />
          </div>
          <div className="w-12 h-12 gm-float" style={{ animationDelay: '1.1s' }}>
            <ChessPieceIcon type="n" color="w" set={pieceSet} />
          </div>
          <div className="w-9 h-9 gm-float" style={{ animationDelay: '2.2s' }}>
            <ChessPieceIcon type="k" color="w" set={pieceSet} />
          </div>
        </div>

        <div className="relative flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center p-1.5 shrink-0"
              style={{
                backgroundImage: `linear-gradient(140deg, ${theme.accentHex}30, transparent)`,
                backgroundColor: theme.cardSecondaryHex,
                border: `1px solid ${theme.cardBorderHex}`,
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12)'
              }}
            >
              <ChessPieceIcon type="n" color="w" set={pieceSet} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display text-lg sm:text-xl font-extrabold tracking-tight truncate" style={{ color: theme.textPrimary }}>
                  {profile.username}
                </h1>
                <span
                  className="font-mono text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded"
                  style={{ backgroundColor: `${theme.accentHex}1f`, color: theme.accentHex }}
                >
                  {profile.title || 'NM'}
                </span>
              </div>
              <p className="text-[11px] mt-0.5 font-mono tabular-nums" style={{ color: theme.textMutedHex }}>
                {profile.stats.gamesPlayed} games · peak {profile.stats.highestRating}
                {profile.stats.currentStreak > 0 && (
                  <span className="inline-flex items-center gap-1 ml-2 text-orange-400">
                    <Flame className="w-3 h-3" />
                    {profile.stats.currentStreak}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 w-full xl:w-auto">
            {ratingBadges.map(badge => (
              <TiltCard key={badge.label} maxTilt={9} disabled={reducedMotion} className="rounded-xl">
                <div
                  className="rounded-xl px-3 py-2 border h-full"
                  style={{
                    backgroundColor: theme.cardSecondaryHex,
                    borderColor: theme.cardBorderHex,
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), 0 6px 14px -12px rgba(0,0,0,0.9)'
                  }}
                >
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider" style={{ color: theme.textMutedHex }}>
                    <span style={{ color: badge.accent }}>{badge.icon}</span>
                    {badge.label}
                  </div>
                  <div className="font-mono text-base font-extrabold tabular-nums leading-tight" style={{ color: theme.textPrimary }}>
                    <AnimatedElo value={badge.elo} disabled={reducedMotion} />
                  </div>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* Asymmetric dashboard: 65% action + history, 35% live board + training */}
      <div className="grid grid-cols-1 lg:grid-cols-[65fr_35fr] gap-4 sm:gap-5 items-start">
        {/* ---------------- Left column ---------------- */}
        <div className="flex flex-col gap-4 sm:gap-5 min-w-0">
          {/* Quick play command bar */}
          <section
            className="gm-rise rounded-2xl border p-3.5 sm:p-4"
            style={{ backgroundColor: theme.cardHex, borderColor: theme.cardBorderHex, animationDelay: '60ms' }}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-display text-sm font-extrabold tracking-tight" style={{ color: theme.textPrimary }}>
                Quick Play
              </h2>
              <button
                type="button"
                onClick={() => onSelectTab('play')}
                className="text-[11px] font-bold hover:underline cursor-pointer"
                style={{ color: theme.accentHex }}
              >
                Open arena →
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {quickPlayCards.map((card, index) => (
                <TiltCard key={card.id} maxTilt={6} disabled={reducedMotion} className="rounded-xl h-full">
                  <button
                    type="button"
                    onClick={card.onClick}
                    className={`w-full h-full text-left rounded-xl cursor-pointer ${
                      card.primary ? 'gm-btn-3d px-3.5 py-3' : 'gm-card-3d px-3.5 py-3 border'
                    }`}
                    style={
                      card.primary
                        ? { animationDelay: `${index * 40}ms` }
                        : {
                            backgroundColor: theme.cardSecondaryHex,
                            borderColor: theme.cardBorderHex,
                            color: theme.textPrimary,
                            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)'
                          }
                    }
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                        style={
                          card.primary
                            ? {
                                backgroundColor: 'rgba(255,255,255,0.18)',
                                border: '1px solid rgba(255,255,255,0.28)',
                                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)'
                              }
                            : {
                                backgroundImage: `linear-gradient(150deg, ${theme.accentHex}38, ${theme.accentHex}12)`,
                                backgroundColor: theme.cardHex,
                                border: `1px solid ${theme.cardBorderHex}`,
                                color: theme.accentHex,
                                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14), 0 6px 12px -10px rgba(0,0,0,0.9)'
                              }
                        }
                      >
                        {card.icon}
                      </span>
                      <ChevronRight
                        className="w-4 h-4 shrink-0 opacity-70"
                        style={{ color: card.primary ? '#ffffff' : theme.textMutedHex }}
                      />
                    </div>
                    <div
                      className="mt-2.5 font-display font-extrabold text-[13px] leading-tight"
                      style={{ color: card.primary ? '#ffffff' : theme.textPrimary }}
                    >
                      {card.title}
                    </div>
                    <div
                      className="font-mono text-[10px] tabular-nums"
                      style={{ color: card.primary ? 'rgba(255,255,255,0.85)' : theme.textMutedHex }}
                    >
                      {card.subtitle}
                    </div>
                  </button>
                </TiltCard>
              ))}
            </div>
          </section>

          {/* Recent games & match history */}
          <section
            className="gm-rise rounded-2xl border overflow-hidden"
            style={{ backgroundColor: theme.cardHex, borderColor: theme.cardBorderHex, animationDelay: '120ms' }}
          >
            <div className="flex items-center justify-between gap-2 px-3.5 sm:px-4 py-3 border-b" style={{ borderColor: theme.cardBorderHex }}>
              <div>
                <h2 className="font-display text-sm font-extrabold tracking-tight" style={{ color: theme.textPrimary }}>
                  Recent Games
                </h2>
                <p className="text-[10px]" style={{ color: theme.textMutedHex }}>
                  Accuracy graded · one-click Game Review
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectTab('dashboard')}
                className="text-[11px] font-bold hover:underline cursor-pointer whitespace-nowrap"
                style={{ color: theme.accentHex }}
              >
                Archive ({matches.length}) →
              </button>
            </div>

            {recentMatches.length === 0 ? (
              <div className="py-10 text-center text-xs" style={{ color: theme.textMutedHex }}>
                No games yet. Launch a match from Quick Play to start your history.
              </div>
            ) : (
              <div>
                <div
                  className="hidden sm:grid grid-cols-[1fr_92px_64px_64px_88px] gap-2 px-4 py-2 text-[9px] font-bold uppercase tracking-wider"
                  style={{ color: theme.textMutedHex, backgroundColor: theme.cardSecondaryHex }}
                >
                  <span>Opponent</span>
                  <span>Time</span>
                  <span className="text-center">Result</span>
                  <span className="text-right">Accuracy</span>
                  <span className="text-right">Review</span>
                </div>
                <ul>
                  {recentMatches.map((game, index) => {
                    const isWin =
                      (game.result === '1-0' && game.playerColor === 'w') ||
                      (game.result === '0-1' && game.playerColor === 'b');
                    const isDraw = game.result === '1/2-1/2';
                    const delta = isDraw ? '0' : isWin ? '+8' : '-7';
                    const deltaColor = isDraw ? theme.textMutedHex : isWin ? '#81b64c' : '#d9695f';
                    return (
                      <li
                        key={game.id}
                        className="gm-rise grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_92px_64px_64px_88px] items-center gap-2 px-3.5 sm:px-4 py-2.5 border-t transition-colors"
                        style={{
                          borderColor: theme.cardBorderHex,
                          animationDelay: `${160 + index * 45}ms`
                        }}
                        onMouseEnter={event => {
                          event.currentTarget.style.backgroundColor = theme.surfaceHoverHex;
                        }}
                        onMouseLeave={event => {
                          event.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-8 rounded-full shrink-0"
                            style={{ backgroundColor: isWin ? '#81b64c' : isDraw ? '#c9a84c' : '#d9695f' }}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate" style={{ color: theme.textPrimary }}>
                              {game.opponentName}
                              <span className="font-mono font-semibold text-[10px] ml-1.5" style={{ color: theme.textMutedHex }}>
                                ({game.opponentElo})
                              </span>
                            </div>
                            <div className="font-mono text-[10px] truncate" style={{ color: theme.textMutedHex }}>
                              {getVariantDisplayName(game.variant)} · {game.movesCount} moves
                            </div>
                          </div>
                        </div>

                        <div className="hidden sm:flex items-center gap-1 font-mono text-[10px] tabular-nums" style={{ color: theme.textSecondary }}>
                          <span style={{ color: theme.textMutedHex }}>{TIME_ICON(game.timeControl)}</span>
                          <span className="truncate">{game.timeControl}</span>
                        </div>

                        <div className="hidden sm:flex justify-center">
                          <span
                            className="font-mono text-[11px] font-extrabold tabular-nums px-2 py-0.5 rounded"
                            style={{ backgroundColor: `${deltaColor}1f`, color: deltaColor }}
                          >
                            {delta}
                          </span>
                        </div>

                        <div className="hidden sm:block text-right font-mono text-[11px] tabular-nums" style={{ color: theme.textSecondary }}>
                          {typeof game.playerAccuracy === 'number' ? `${game.playerAccuracy.toFixed(1)}%` : '—'}
                        </div>

                        <div className="flex items-center justify-end gap-1.5">
                          <span
                            className="sm:hidden font-mono text-[10px] font-bold tabular-nums px-1.5 py-0.5 rounded"
                            style={{ backgroundColor: `${deltaColor}1f`, color: deltaColor }}
                          >
                            {delta}
                          </span>
                          <button
                            type="button"
                            onClick={() => onReviewGame(game)}
                            className="px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition hover:opacity-85 cursor-pointer whitespace-nowrap"
                            style={{
                              backgroundColor: theme.cardSecondaryHex,
                              borderColor: theme.cardBorderHex,
                              color: theme.accentHex
                            }}
                          >
                            Game Review
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>
        </div>

        {/* ---------------- Right column ---------------- */}
        <div className="flex flex-col gap-4 sm:gap-5 min-w-0">
          {/* Interactive daily puzzle */}
          <section
            className="gm-rise rounded-2xl border p-3.5 sm:p-4"
            style={{ backgroundColor: theme.cardHex, borderColor: theme.cardBorderHex, animationDelay: '90ms' }}
          >
            <DashboardBoard puzzle={dailyPuzzle} onOpenFullPuzzle={onOpenDailyPuzzle} />
          </section>

          {/* Compact training cards */}
          <section
            className="gm-rise flex flex-col gap-2.5"
            style={{ animationDelay: '150ms' }}
            aria-label="Training"
          >
            {[
              {
                id: 'puzzles',
                icon: <Target className="w-5 h-5" />,
                label: 'Puzzles & Rush',
                sub: 'Rated tactics · 3 min rush',
                elo: profile.ratings.puzzles,
                onClick: () => onSelectTab('puzzles')
              },
              {
                id: 'variants',
                icon: <Brain className="w-5 h-5" />,
                label: '36 Variants Studio',
                sub: 'Fairy boards · custom rules',
                elo: profile.ratings.variants,
                onClick: () => onSelectTab('variants')
              }
            ].map(card => (
              <TiltCard key={card.id} maxTilt={5} disabled={reducedMotion} className="rounded-xl">
                <button
                  type="button"
                  onClick={card.onClick}
                  className="gm-card-3d w-full flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left cursor-pointer"
                  style={{
                    backgroundColor: theme.cardHex,
                    borderColor: theme.cardBorderHex,
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)'
                  }}
                >
                  <span
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{
                      backgroundImage: `linear-gradient(150deg, ${theme.accentHex}38, transparent)`,
                      backgroundColor: theme.cardSecondaryHex,
                      border: `1px solid ${theme.cardBorderHex}`,
                      color: theme.accentHex,
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14), 0 8px 14px -12px rgba(0,0,0,0.9)'
                    }}
                  >
                    {card.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[13px] font-extrabold truncate" style={{ color: theme.textPrimary }}>
                      {card.label}
                    </span>
                    <span className="block text-[10px] truncate" style={{ color: theme.textMutedHex }}>
                      {card.sub}
                    </span>
                  </span>
                  <span className="text-right shrink-0">
                    <span className="block font-mono text-sm font-extrabold tabular-nums" style={{ color: theme.accentHex }}>
                      <AnimatedElo value={card.elo} disabled={reducedMotion} />
                    </span>
                    <span className="block text-[9px] uppercase tracking-wider" style={{ color: theme.textMutedHex }}>
                      Elo
                    </span>
                  </span>
                </button>
              </TiltCard>
            ))}
          </section>
        </div>
      </div>

      <BotGalleryModal
        isOpen={botGalleryOpen}
        onClose={() => setBotGalleryOpen(false)}
        onChallengeBot={(botId, customElo) => {
          setBotGalleryOpen(false);
          onChallengeBot(botId, customElo);
        }}
      />
    </div>
  );
};
