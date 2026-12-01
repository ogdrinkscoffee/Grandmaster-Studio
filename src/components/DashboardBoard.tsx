import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, Square } from 'chess.js';
import confetti from 'canvas-confetti';
import { Box, Check, LayoutGrid, Lightbulb, RotateCcw, Sparkles } from 'lucide-react';
import { PieceColor, PieceType, Puzzle } from '../types/chess';
import { useAppTheme } from '../context/ThemeContext';
import { resolveBoardTheme } from '../theme/themes';
import { ChessPieceIcon } from './ChessPieces';
import { formatEvaluation, winChanceFromCp } from '../engine/chessEngine';
import { engineSearch } from '../engine/engineClient';
import { detectOpening } from '../engine/openings';
import { recordPuzzleSolvedToday } from '../engine/dailyPuzzleStreak';

interface DashboardBoardProps {
  puzzle: Puzzle;
  onOpenFullPuzzle: () => void;
}

interface BoardPiece {
  id: string;
  type: PieceType;
  color: PieceColor;
  square: Square;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

function readBoard(fen: string): { square: Square; type: PieceType; color: PieceColor }[] {
  const board = new Chess(fen).board();
  const out: { square: Square; type: PieceType; color: PieceColor }[] = [];
  board.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      if (!cell) return;
      out.push({
        square: `${FILES[colIndex]}${8 - rowIndex}` as Square,
        type: cell.type as PieceType,
        color: cell.color as PieceColor
      });
    });
  });
  return out;
}

let pieceSeed = 0;

/** Keeps piece DOM nodes stable between positions so slides animate instead of popping. */
function reconcilePieces(prev: BoardPiece[], fen: string): BoardPiece[] {
  const next = readBoard(fen);
  const remaining = [...prev];
  const assigned = new Map<Square, BoardPiece>();
  const nextSquares = new Set(next.map(n => n.square));

  for (const item of next) {
    const index = remaining.findIndex(
      p => p.square === item.square && p.type === item.type && p.color === item.color
    );
    if (index >= 0) {
      const [piece] = remaining.splice(index, 1);
      assigned.set(item.square, piece);
    }
  }

  for (const item of next) {
    if (assigned.has(item.square)) continue;
    let index = remaining.findIndex(
      p => p.type === item.type && p.color === item.color && !nextSquares.has(p.square)
    );
    if (index < 0) index = remaining.findIndex(p => p.type === item.type && p.color === item.color);
    if (index >= 0) {
      const [piece] = remaining.splice(index, 1);
      assigned.set(item.square, piece);
    }
  }

  return next.map(item => {
    const existing = assigned.get(item.square);
    return {
      id: existing?.id ?? `piece-${pieceSeed++}`,
      type: item.type,
      color: item.color,
      square: item.square
    };
  });
}

function vibrate(pattern: number | number[]) {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // ignore unsupported vibration
  }
}

/**
 * The home-screen Daily Puzzle: a real, playable board with tap-to-move and
 * drag-and-drop, spring piece sliding, legal-move dots, a Stockfish 19 eval bar,
 * an instant opening explorer tag, and a 2D / 3D perspective toggle.
 */
export const DashboardBoard: React.FC<DashboardBoardProps> = ({ puzzle, onOpenFullPuzzle }) => {
  const { theme, pieceSet, settings } = useAppTheme();
  const boardTheme = resolveBoardTheme(settings);
  const reducedMotion = Boolean(settings.batterySaver);

  const [fen, setFen] = useState<string>(puzzle.fen);
  const [sanMoves, setSanMoves] = useState<string[]>([]);
  const [pieces, setPieces] = useState<BoardPiece[]>(() => reconcilePieces([], puzzle.fen));
  const [selected, setSelected] = useState<Square | null>(null);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [wrongSquare, setWrongSquare] = useState<Square | null>(null);
  const [hintSquare, setHintSquare] = useState<Square | null>(null);
  const [solved, setSolved] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [is3d, setIs3d] = useState(false);
  const [evalCp, setEvalCp] = useState(0);
  const [evaluating, setEvaluating] = useState(false);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  const [squareSize, setSquareSize] = useState(44);

  const boardRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef(0);
  const dragFromRef = useRef<Square | null>(null);
  const dragMovedRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const replyTimerRef = useRef<number | null>(null);
  const wrongTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  const game = useMemo(() => new Chess(fen), [fen]);
  const flipped = puzzle.playerColor === 'b';
  const orderedFiles = flipped ? [...FILES].reverse() : FILES;
  const orderedRanks = flipped ? [...RANKS].reverse() : RANKS;

  // Reset the drill whenever the served daily puzzle changes.
  useEffect(() => {
    if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    setFen(puzzle.fen);
    setSanMoves([]);
    setPieces(reconcilePieces([], puzzle.fen));
    setSelected(null);
    setLastMove(null);
    setWrongSquare(null);
    setHintSquare(null);
    setSolved(false);
    setAttempts(0);
    stepRef.current = 0;
  }, [puzzle.id, puzzle.fen]);

  useEffect(() => {
    setPieces(prev => reconcilePieces(prev, fen));
  }, [fen]);

  useEffect(
    () => () => {
      if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
      if (wrongTimerRef.current) window.clearTimeout(wrongTimerRef.current);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    },
    []
  );

  // Stockfish 19 (WASM) evaluation, debounced per position; local heuristic fallback.
  useEffect(() => {
    let cancelled = false;
    const board = new Chess(fen);
    if (board.moves().length === 0) {
      setEvalCp(board.isCheckmate() ? (board.turn() === 'w' ? -15000 : 15000) : 0);
      return;
    }
    setEvaluating(true);
    const timer = window.setTimeout(() => {
      engineSearch(board, 12, 320)
        .then(result => {
          if (!cancelled) setEvalCp(result.score);
        })
        .catch(() => {
          if (!cancelled) {
            // Material-only fallback keeps the bar meaningful when the worker is unavailable.
            const values: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
            let score = 0;
            board.board().forEach(row =>
              row.forEach(cell => {
                if (!cell) return;
                const value = values[cell.type] ?? 0;
                score += cell.color === 'w' ? value : -value;
              })
            );
            setEvalCp(score);
          }
        })
        .finally(() => {
          if (!cancelled) setEvaluating(false);
        });
    }, 200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [fen]);

  const legalTargets = useMemo(() => {
    if (!selected) return [] as Square[];
    try {
      return game.moves({ square: selected, verbose: true }).map(move => move.to as Square);
    } catch {
      return [] as Square[];
    }
  }, [game, selected]);

  const finishSolved = useCallback(() => {
    setSolved(true);
    vibrate([0, 40, 50, 40]);
    recordPuzzleSolvedToday({ isDailyChallenge: true });
    if (!reducedMotion) {
      void confetti({
        particleCount: 90,
        spread: 74,
        startVelocity: 34,
        origin: { x: 0.5, y: 0.62 },
        colors: ['#81b64c', '#ffffff', '#f0d9b5', '#45753c'],
        disableForReducedMotion: true
      });
    }
  }, [reducedMotion]);

  const playOpponentReply = useCallback(
    (baseFen: string) => {
    const expected = puzzle.moves[stepRef.current];
    if (!expected) return;
    const board = new Chess(baseFen);
    try {
      const reply = board.move({
        from: expected.slice(0, 2),
        to: expected.slice(2, 4),
        promotion: expected.length > 4 ? expected[4] : 'q'
      });
      stepRef.current += 1;
      setFen(board.fen());
      setSanMoves(prev => [...prev, reply.san]);
      setLastMove({ from: reply.from as Square, to: reply.to as Square });
      if (board.isCheck()) vibrate([0, 20, 30, 20]);
      if (stepRef.current >= puzzle.moves.length) finishSolved();
    } catch {
      // ignore malformed solution tails
    }
    },
    [finishSolved, puzzle.moves]
  );

  const attemptMove = useCallback(
    (from: Square, to: Square) => {
      if (solved) return;
      const expected = puzzle.moves[stepRef.current];
      if (!expected) return;
      const matches = expected.slice(0, 2) === from && expected.slice(2, 4) === to;
      const board = new Chess(fen);
      if (!matches) {
        setAttempts(prev => prev + 1);
        setWrongSquare(to);
        setSelected(null);
        vibrate(45);
        if (wrongTimerRef.current) window.clearTimeout(wrongTimerRef.current);
        wrongTimerRef.current = window.setTimeout(() => setWrongSquare(null), 620);
        return;
      }
      try {
        const move = board.move({
          from,
          to,
          promotion: expected.length > 4 ? expected[4] : 'q'
        });
        stepRef.current += 1;
        const nextFen = board.fen();
        setFen(nextFen);
        setSanMoves(prev => [...prev, move.san]);
        setLastMove({ from: move.from as Square, to: move.to as Square });
        setSelected(null);
        setWrongSquare(null);
        vibrate(move.captured ? [0, 26, 24, 26] : 22);
        if (board.isCheck()) vibrate([0, 18, 26, 24]);
        if (stepRef.current >= puzzle.moves.length) {
          finishSolved();
        } else {
          // The reply must be played on the position *after* this move, not the captured one.
          replyTimerRef.current = window.setTimeout(() => playOpponentReply(nextFen), 430);
        }
      } catch {
        // illegal per chess.js — treat as a miss
        setAttempts(prev => prev + 1);
        vibrate(45);
      }
    },
    [fen, finishSolved, playOpponentReply, puzzle.moves, solved]
  );

  const squareFromEventTarget = (target: EventTarget | null): Square | null => {
    const el = target as HTMLElement | null;
    const squareEl = el?.closest?.('[data-sq]') as HTMLElement | null;
    const value = squareEl?.getAttribute('data-sq');
    return (value as Square) || null;
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const square = squareFromEventTarget(event.target);
    if (!square) return;
    const piece = game.get(square);
    const rect = boardRef.current?.getBoundingClientRect();
    if (rect) setSquareSize(rect.width / 8);
    const canDrag =
      !!piece &&
      piece.color === game.turn() &&
      game.turn() === puzzle.playerColor &&
      !solved;
    if (canDrag) {
      dragFromRef.current = square;
      dragMovedRef.current = false;
      dragStartRef.current = { x: event.clientX, y: event.clientY };
      setPointer({ x: event.clientX, y: event.clientY });
      setSelected(square);
      try {
        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
      } catch {
        // capture is best effort
      }
    } else {
      dragFromRef.current = null;
      dragStartRef.current = { x: event.clientX, y: event.clientY };
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragFromRef.current || !dragStartRef.current) return;
    const dx = event.clientX - dragStartRef.current.x;
    const dy = event.clientY - dragStartRef.current.y;
    if (Math.hypot(dx, dy) > 6) dragMovedRef.current = true;
    setPointer({ x: event.clientX, y: event.clientY });
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const from = dragFromRef.current;
    const moved = dragMovedRef.current;
    dragFromRef.current = null;
    dragStartRef.current = null;
    setPointer(null);

    const targetSquare =
      squareFromEventTarget(document.elementFromPoint(event.clientX, event.clientY)) ||
      squareFromEventTarget(event.target);

    if (from && moved) {
      if (targetSquare && targetSquare !== from) attemptMove(from, targetSquare);
      return;
    }

    if (!targetSquare) {
      setSelected(null);
      return;
    }
    if (from && targetSquare === from) return;

    if (selected && targetSquare !== selected) {
      const targetPiece = game.get(targetSquare);
      const isOwnPiece =
        !!targetPiece &&
        targetPiece.color === game.turn() &&
        game.turn() === puzzle.playerColor &&
        !legalTargets.includes(targetSquare);
      if (isOwnPiece) {
        setSelected(targetSquare);
        return;
      }
      attemptMove(selected, targetSquare);
      return;
    }

    const piece = game.get(targetSquare);
    if (piece && piece.color === game.turn() && game.turn() === puzzle.playerColor) {
      setSelected(targetSquare);
    } else {
      setSelected(null);
    }
  };

  const resetDrill = () => {
    if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    setFen(puzzle.fen);
    setPieces(reconcilePieces([], puzzle.fen));
    setSanMoves([]);
    setLastMove(null);
    setSelected(null);
    setWrongSquare(null);
    setHintSquare(null);
    setSolved(false);
    setAttempts(0);
    stepRef.current = 0;
  };

  const showHint = () => {
    const expected = puzzle.moves[stepRef.current];
    if (!expected || solved) return;
    setHintSquare(expected.slice(0, 2) as Square);
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => setHintSquare(null), 1400);
  };

  // Subtle board tilt-on-hover while in 3D mode.
  const handleStageMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!is3d || reducedMotion) return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    el.style.setProperty('--board-tilt-z', `${((px - 0.5) * 4).toFixed(2)}deg`);
  };

  const handleStageLeave = () => {
    stageRef.current?.style.setProperty('--board-tilt-z', '0deg');
  };

  const opening = useMemo(() => detectOpening(sanMoves), [sanMoves]);
  const evalText = formatEvaluation(evalCp);
  const whiteShare = winChanceFromCp(evalCp);
  const whiteToMove = game.turn() === 'w';
  const pieceById = useMemo(() => {
    const map = new Map<Square, BoardPiece>();
    pieces.forEach(piece => map.set(piece.square, piece));
    return map;
  }, [pieces]);
  const draggedPiece = pointer && dragFromRef.current ? pieceById.get(dragFromRef.current) : null;

  return (
    <div className="flex flex-col gap-3">
      {/* Widget header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em]" style={{ color: theme.accentHex }}>
            <Sparkles className="w-3.5 h-3.5" />
            <span>Daily Puzzle</span>
          </div>
          <h3 className="font-display text-base font-extrabold leading-tight truncate" style={{ color: theme.textPrimary }}>
            Endgame Technique
          </h3>
          <div className="font-mono text-[11px] tabular-nums" style={{ color: theme.textMutedHex }}>
            {puzzle.rating} Elo · {puzzle.playerColor === 'w' ? 'White' : 'Black'} to move
          </div>
        </div>
        <div
          className="inline-flex rounded-lg p-0.5 shrink-0"
          style={{ backgroundColor: theme.cardSecondaryHex, border: `1px solid ${theme.cardBorderHex}` }}
          role="group"
          aria-label="Board perspective"
        >
          {[
            { id: false, label: '2D', icon: <LayoutGrid className="w-3 h-3" /> },
            { id: true, label: '3D', icon: <Box className="w-3 h-3" /> }
          ].map(option => (
            <button
              key={option.label}
              type="button"
              onClick={() => setIs3d(option.id)}
              aria-pressed={is3d === option.id}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold transition cursor-pointer"
              style={{
                backgroundColor: is3d === option.id ? theme.accentHex : 'transparent',
                color: is3d === option.id ? '#ffffff' : theme.textMutedHex
              }}
            >
              {option.icon}
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Board + evaluation bar */}
      <div className="flex items-stretch gap-2">
        <div
          className="w-3 shrink-0 rounded-full overflow-hidden relative"
          style={{ backgroundColor: '#1c1b19', border: `1px solid ${theme.cardBorderHex}` }}
          title={`Stockfish 19 evaluation ${evalText}`}
          aria-label={`Engine evaluation ${evalText}`}
        >
          <div
            className="gm-eval-fill absolute bottom-0 left-0 right-0 gm-eval-sheen"
            style={{ height: `${whiteShare}%`, backgroundColor: '#f4f1e8' }}
          />
          <div className="absolute inset-x-0 top-0 flex justify-center pt-1">
            <span className="font-mono text-[8px] font-bold tabular-nums" style={{ color: whiteShare > 78 ? '#1c1b19' : '#cfcac1' }}>
              {evaluating ? '···' : evalText}
            </span>
          </div>
        </div>

        <div
          ref={stageRef}
          className={`gm-board-stage relative flex-1 min-w-0 ${is3d ? 'py-4' : ''}`}
          onPointerMove={handleStageMove}
          onPointerLeave={handleStageLeave}
        >
          <div className={`gm-board-plane ${is3d ? 'gm-board-plane-3d' : ''}`} style={{ transformStyle: 'preserve-3d' }}>
            <div
              ref={boardRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`gm-touch-board relative w-full aspect-square rounded-[8px] overflow-hidden select-none ${
                wrongSquare ? 'gm-shake' : ''
              }`}
              style={{
                border: `1px solid ${theme.cardBorderHex}`,
                boxShadow: is3d ? '0 26px 34px -22px rgba(0,0,0,0.9)' : '0 10px 24px -18px rgba(0,0,0,0.85)'
              }}
              role="grid"
              aria-label="Interactive daily puzzle board"
            >
              {orderedRanks.map((rank, rowIndex) =>
                orderedFiles.map((file, colIndex) => {
                  const square = `${file}${rank}` as Square;
                  const isLight = (FILES.indexOf(file) + Number(rank) - 1) % 2 === 0;
                  const isSelected = selected === square;
                  const isLegal = legalTargets.includes(square);
                  const isLast = lastMove && (lastMove.from === square || lastMove.to === square);
                  const occupied = Boolean(game.get(square));
                  return (
                    <button
                      key={square}
                      type="button"
                      data-sq={square}
                      tabIndex={-1}
                      aria-label={`${square}${occupied ? ` ${game.get(square)?.color === 'w' ? 'white' : 'black'} ${game.get(square)?.type}` : ''}`}
                      className="gm-board-square absolute p-0 m-0 border-0 cursor-pointer"
                      style={{
                        width: '12.5%',
                        height: '12.5%',
                        left: `${colIndex * 12.5}%`,
                        top: `${rowIndex * 12.5}%`,
                        backgroundColor: isLight ? boardTheme.lightHex : boardTheme.darkHex,
                        backgroundImage: isLight ? 'var(--square-tex-light)' : 'var(--square-tex-dark)'
                      }}
                    >
                      {isLast && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0"
                          style={{ backgroundColor: 'rgba(246, 246, 105, 0.38)', mixBlendMode: 'multiply' }}
                        />
                      )}
                      {isSelected && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0"
                          style={{ backgroundColor: 'rgba(129, 182, 76, 0.5)', boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.5)' }}
                        />
                      )}
                      {wrongSquare === square && (
                        <span aria-hidden="true" className="absolute inset-0" style={{ backgroundColor: 'rgba(190, 40, 40, 0.55)' }} />
                      )}
                      {hintSquare === square && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0"
                          style={{ boxShadow: 'inset 0 0 0 3px rgba(255, 214, 102, 0.95)' }}
                        />
                      )}
                      {isLegal && (
                        <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <span
                            aria-hidden="true"
                            className="gm-legal-dot rounded-full"
                            style={{
                              width: occupied ? '82%' : '30%',
                              height: occupied ? '82%' : '30%',
                              backgroundColor: occupied ? 'transparent' : 'rgba(20, 20, 18, 0.42)',
                              boxShadow: occupied ? 'inset 0 0 0 4px rgba(20, 20, 18, 0.38)' : 'none'
                            }}
                          />
                        </span>
                      )}
                      {rowIndex === 7 && (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-0.5 right-1 font-mono text-[7px] font-bold pointer-events-none"
                          style={{ color: isLight ? boardTheme.coordLight : boardTheme.coordDark, opacity: 0.65 }}
                        >
                          {file}
                        </span>
                      )}
                      {colIndex === 0 && (
                        <span
                          aria-hidden="true"
                          className="absolute top-0.5 left-1 font-mono text-[7px] font-bold pointer-events-none"
                          style={{ color: isLight ? boardTheme.coordLight : boardTheme.coordDark, opacity: 0.65 }}
                        >
                          {rank}
                        </span>
                      )}
                    </button>
                  );
                })
              )}

              {/* Pieces render on a lifted plane so 3D mode gets real depth */}
              <div className={`absolute inset-0 pointer-events-none ${is3d ? 'gm-board-layer' : ''}`}>
                {pieces.map(piece => {
                  const col = orderedFiles.indexOf(piece.square[0]);
                  const row = orderedRanks.indexOf(piece.square[1]);
                  if (col < 0 || row < 0) return null;
                  const isDragging = dragFromRef.current === piece.square && pointer !== null;
                  return (
                    <div
                      key={piece.id}
                      className={`gm-board-piece absolute ${is3d ? 'gm-board-piece-3d' : ''} ${isDragging ? 'gm-board-piece-dragging' : ''}`}
                      style={{
                        width: '12.5%',
                        height: '12.5%',
                        left: 0,
                        top: 0,
                        transform: `translate3d(${col * 100}%, ${row * 100}%, ${is3d ? '18px' : '0px'})`,
                        opacity: isDragging ? 0.35 : 1,
                        padding: '5%'
                      }}
                    >
                      <ChessPieceIcon type={piece.type} color={piece.color} set={pieceSet} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Drag ghost follows the pointer without intercepting hit testing */}
          {draggedPiece && pointer && (
            <div
              aria-hidden="true"
              className="fixed pointer-events-none z-[80]"
              style={{
                left: pointer.x,
                top: pointer.y,
                width: squareSize,
                height: squareSize,
                transform: 'translate(-50%, -50%) scale(1.12)',
                filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.5))',
                padding: 4
              }}
            >
              <ChessPieceIcon type={draggedPiece.type} color={draggedPiece.color} set={pieceSet} />
            </div>
          )}
        </div>
      </div>

      {/* Opening explorer tag + status */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-semibold max-w-full truncate"
          style={{ backgroundColor: theme.cardSecondaryHex, color: theme.textSecondary, border: `1px solid ${theme.cardBorderHex}` }}
          title="Live opening explorer"
        >
          <span className="font-mono font-bold" style={{ color: theme.accentHex }}>
            {opening?.eco || 'ECO'}
          </span>
          <span className="truncate">{opening?.name || 'Opening Explorer · waiting for book moves'}</span>
        </span>
        <span
          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold font-mono tabular-nums"
          style={{
            backgroundColor: solved ? 'rgba(129,182,76,0.16)' : theme.cardSecondaryHex,
            color: solved ? theme.accentHex : theme.textMutedHex,
            border: `1px solid ${solved ? 'rgba(129,182,76,0.45)' : theme.cardBorderHex}`
          }}
        >
          {solved ? <Check className="w-3 h-3" /> : null}
          {solved ? 'Solved' : `${whiteToMove ? 'White' : 'Black'} to move`}
        </span>
      </div>

      <p className="text-[11px] leading-snug min-h-[15px]" style={{ color: solved ? theme.accentHex : wrongSquare ? '#e07a5f' : theme.textSecondary }}>
        {solved
          ? 'Puzzle solved — streak banked. Open the full trainer for the next one.'
          : wrongSquare
          ? 'Not the move. Look for a forcing idea and try again.'
          : attempts > 0
          ? `${attempts} missed ${attempts === 1 ? 'try' : 'tries'} · drag or tap a piece`
          : 'Drag a piece, or tap a square then its destination.'}
      </p>

      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={resetDrill}
          className="inline-flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-[11px] font-bold transition hover:opacity-85 cursor-pointer"
          style={{ backgroundColor: theme.cardSecondaryHex, color: theme.textSecondary, border: `1px solid ${theme.cardBorderHex}` }}
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
        <button
          type="button"
          onClick={showHint}
          disabled={solved}
          className="inline-flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-[11px] font-bold transition hover:opacity-85 cursor-pointer disabled:opacity-40"
          style={{ backgroundColor: theme.cardSecondaryHex, color: theme.textSecondary, border: `1px solid ${theme.cardBorderHex}` }}
        >
          <Lightbulb className="w-3 h-3" />
          Hint
        </button>
        <button
          type="button"
          onClick={onOpenFullPuzzle}
          className="gm-btn-3d px-2 py-2 text-[11px]"
        >
          Train
        </button>
      </div>
    </div>
  );
};
