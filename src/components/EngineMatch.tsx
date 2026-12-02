import React, { useEffect, useMemo, useState } from 'react';
import { Chess, Square } from 'chess.js';
import { Cpu, Loader2, Pause, Play, RotateCcw, Swords } from 'lucide-react';
import { ChessBoard, getBoardMaxWidthPx } from './ChessBoard';
import { useAppTheme } from '../context/ThemeContext';
import { useSpatialView } from '../hooks/useSpatialMotion';
import { engineGetAIMove } from '../engine/engineClient';
import { createCustomBotProfile } from '../engine/chessEngine';
import { sounds } from '../utils/sound';

const ELO_OPTIONS = [600, 1000, 1400, 1800, 2200, 2600, 3000, 3300];
const SPEED_OPTIONS = [
  { label: 'Fast', ms: 300 },
  { label: 'Normal', ms: 700 },
  { label: 'Cinematic', ms: 1400 }
];

interface PlayedMove {
  san: string;
  from: Square;
  to: Square;
}

function resultText(board: Chess): string | null {
  if (!board.isGameOver()) return null;
  if (board.isCheckmate()) return `Checkmate — ${board.turn() === 'w' ? 'Black' : 'White'} wins`;
  if (board.isStalemate()) return 'Draw — stalemate';
  if (board.isThreefoldRepetition()) return 'Draw — threefold repetition';
  if (board.isInsufficientMaterial()) return 'Draw — insufficient material';
  if (board.isDraw()) return 'Draw';
  return 'Game over';
}

/** Watch two engines battle each other from any strength pairing. */
export const EngineMatch: React.FC = () => {
  const { theme, settings } = useAppTheme();
  const viewRef = useSpatialView<HTMLDivElement>();
  const [fen, setFen] = useState(() => new Chess().fen());
  const [moves, setMoves] = useState<PlayedMove[]>([]);
  const [whiteElo, setWhiteElo] = useState(2200);
  const [blackElo, setBlackElo] = useState(2200);
  const [speedMs, setSpeedMs] = useState(700);
  const [running, setRunning] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const board = useMemo(() => new Chess(fen), [fen]);
  const lastMove = moves.length > 0 ? moves[moves.length - 1] : null;
  const turn = board.turn();

  useEffect(() => {
    if (!running || result) return;
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      if (cancelled) return;
      const game = new Chess(fen);
      const ended = resultText(game);
      if (ended) {
        setResult(ended);
        setRunning(false);
        return;
      }
      setThinking(true);
      try {
        const bot = createCustomBotProfile(game.turn() === 'w' ? whiteElo : blackElo);
        const move = await engineGetAIMove(game, bot);
        if (cancelled) return;
        if (!move) {
          setResult('Game over');
          setRunning(false);
          return;
        }
        const played = game.move(move);
        setMoves(prev => [...prev, { san: played.san, from: played.from as Square, to: played.to as Square }]);
        setFen(game.fen());
        if (played.san.includes('#') || played.san.includes('+')) sounds.playCheck();
        else if (played.san.includes('x')) sounds.playCapture();
        else sounds.playMove();
        const finished = resultText(game);
        if (finished) {
          setResult(finished);
          setRunning(false);
        }
      } catch {
        if (!cancelled) {
          setError('The engine stopped responding. Adjust the strength and try again.');
          setRunning(false);
        }
      } finally {
        if (!cancelled) setThinking(false);
      }
    }, speedMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [running, fen, whiteElo, blackElo, speedMs, result]);

  const reset = () => {
    setRunning(false);
    setThinking(false);
    setFen(new Chess().fen());
    setMoves([]);
    setResult(null);
    setError(null);
  };

  const selectStyle = {
    backgroundColor: theme.cardSecondaryHex,
    borderColor: theme.cardBorderHex,
    color: theme.textPrimary
  };

  return (
    <div ref={viewRef} className="gm-stage grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 flex flex-col items-center gap-3">
        <div
          className="gm-panel w-full flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl border text-xs font-semibold"
          style={{
            maxWidth: `${getBoardMaxWidthPx(settings.boardSize) + 44}px`,
            backgroundColor: theme.cardHex,
            borderColor: theme.cardBorderHex
          }}
        >
          <span className="flex items-center gap-2" style={{ color: theme.textPrimary }}>
            <Cpu className="w-4 h-4" style={{ color: theme.accentHex }} />
            <span className="font-mono tabular-nums">{whiteElo}</span>
            <span style={{ color: theme.textMutedHex }}>vs</span>
            <span className="font-mono tabular-nums">{blackElo}</span>
          </span>
          <span className="font-mono tabular-nums" style={{ color: theme.textMutedHex }}>
            {result ?? `${turn === 'w' ? 'White' : 'Black'} to move`}
          </span>
        </div>

        <ChessBoard chess={board} isFlipped={false} bestMoveArrow={lastMove ? { from: lastMove.from, to: lastMove.to } : null} disabled />

        <div className="w-full flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (result) reset();
              setRunning(r => !r);
            }}
            className="gm-3d-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition hover:opacity-90"
            style={{ backgroundColor: theme.accentHex, color: theme.accentTextHex }}
          >
            <span className="gm-icon3d gm-icon-pulse">
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </span>
            {running ? 'Pause' : result ? 'New match' : 'Start match'}
          </button>
          <button
            type="button"
            onClick={reset}
            className="gm-3d-btn-surface inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-bold transition hover:opacity-80"
            style={{ borderColor: theme.cardBorderHex, color: theme.textSecondary }}
          >
            <span className="gm-icon3d gm-icon-spin">
              <RotateCcw className="w-3.5 h-3.5" />
            </span>
            Reset
          </button>
          {thinking && <Loader2 className="w-4 h-4 animate-spin" style={{ color: theme.accentHex }} />}
        </div>

        {error && (
          <p className="text-xs font-semibold" style={{ color: '#f43f5e' }} role="alert">
            {error}
          </p>
        )}
      </div>

      <div className="lg:col-span-5 flex flex-col gap-4">
        <div
          data-gm-enter
          className="gm-panel rounded-xl p-4 flex flex-col gap-3"
          style={{ backgroundColor: theme.cardHex, border: `1px solid ${theme.cardBorderHex}` }}
        >
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: theme.textSecondary }}>
            <Swords className="w-4 h-4" style={{ color: theme.accentHex }} />
            Engine matchup
          </span>

          <label className="flex items-center justify-between gap-2 text-xs" style={{ color: theme.textSecondary }}>
            <span className="font-semibold">White engine</span>
            <select
              value={whiteElo}
              onChange={e => {
                setWhiteElo(Number(e.target.value));
                reset();
              }}
              className="px-2 py-1.5 rounded-lg border text-xs font-mono"
              style={selectStyle}
            >
              {ELO_OPTIONS.map(elo => (
                <option key={elo} value={elo}>
                  {elo} Elo
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center justify-between gap-2 text-xs" style={{ color: theme.textSecondary }}>
            <span className="font-semibold">Black engine</span>
            <select
              value={blackElo}
              onChange={e => {
                setBlackElo(Number(e.target.value));
                reset();
              }}
              className="px-2 py-1.5 rounded-lg border text-xs font-mono"
              style={selectStyle}
            >
              {ELO_OPTIONS.map(elo => (
                <option key={elo} value={elo}>
                  {elo} Elo
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center justify-between gap-2 text-xs" style={{ color: theme.textSecondary }}>
            <span className="font-semibold">Pace</span>
            <div className="flex gap-1">
              {SPEED_OPTIONS.map(opt => (
                <button
                  key={opt.ms}
                  type="button"
                  onClick={() => setSpeedMs(opt.ms)}
                  className={`${speedMs === opt.ms ? 'gm-3d-btn gm-3d-compact' : 'gm-3d-btn-surface gm-3d-compact'} px-2 py-1 rounded-md text-[11px] font-bold border transition`}
                  style={
                    speedMs === opt.ms
                      ? { backgroundColor: theme.accentHex, borderColor: theme.accentHex, color: theme.accentTextHex }
                      : { backgroundColor: theme.cardSecondaryHex, borderColor: theme.cardBorderHex, color: theme.textSecondary }
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          className="gm-panel rounded-xl p-4 flex flex-col gap-2"
          style={{ backgroundColor: theme.cardHex, border: `1px solid ${theme.cardBorderHex}` }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.textSecondary }}>
              Moves
            </span>
            <span className="text-[11px] font-mono tabular-nums" style={{ color: theme.textMutedHex }}>
              {moves.length} ply
            </span>
          </div>
          {moves.length === 0 ? (
            <p className="text-xs py-2" style={{ color: theme.textMutedHex }}>
              Press start and watch the engines play. Change either strength to reset the match.
            </p>
          ) : (
            <div className="grid grid-cols-[2.5rem_1fr_1fr] gap-x-2 gap-y-0.5 max-h-56 overflow-y-auto font-mono text-xs">
              {Array.from({ length: Math.ceil(moves.length / 2) }).map((_, row) => (
                <React.Fragment key={row}>
                  <span style={{ color: theme.textMutedHex }}>{row + 1}.</span>
                  <span style={{ color: theme.textPrimary }}>{moves[row * 2]?.san}</span>
                  <span style={{ color: theme.textSecondary }}>{moves[row * 2 + 1]?.san ?? ''}</span>
                </React.Fragment>
              ))}
            </div>
          )}
          {result && (
            <div className="text-xs font-bold pt-2 border-t" style={{ borderColor: theme.cardBorderHex, color: theme.accentHex }}>
              {result}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
