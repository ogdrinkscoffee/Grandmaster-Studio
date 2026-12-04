import { GameHistoryItem, MoveAnalysis, MoveClassification, PieceColor } from '../types/chess';

/** Standard PGN NAGs for our move-classification badges. */
const NAG_BY_CLASSIFICATION: Partial<Record<MoveClassification, string>> = {
  brilliant: '$3', // !!
  great: '$1', // !
  inaccuracy: '$6', // ?!
  mistake: '$2', // ?
  blunder: '$4', // ??
  missed_win: '$6' // ?!
};

const MATE_THRESHOLD = 15000;

/** Centipawns → PGN `[%eval ...]` body (pawns, or `#n` for forced mates). */
export function formatPgnEval(cp: number): string {
  if (Math.abs(cp) >= MATE_THRESHOLD) {
    const pliesToMate = Math.max(1, Math.round((20000 - Math.abs(cp)) / 2));
    return `${cp > 0 ? '' : '-'}#${pliesToMate}`;
  }
  return (cp / 100).toFixed(2);
}

export interface AnnotatedPgnOptions {
  opening?: { eco: string; name: string } | null;
  whiteName?: string;
  blackName?: string;
}

function pgnDate(date: string): string {
  const parts = date.split('-');
  return parts.length === 3 ? parts.join('.') : new Date().toISOString().slice(0, 10).replace(/-/g, '.');
}

/**
 * Build a PGN with engine evaluation comments and move-quality NAGs, matching what
 * Chessis-style annotated exports contain (eval per move, best-move note, key-move text).
 */
export function buildAnnotatedPgn(game: GameHistoryItem, opts: AnnotatedPgnOptions = {}): string {
  const moves = game.analyzedMoves ?? [];
  const white = opts.whiteName ?? (game.playerColor === 'w' ? 'You' : game.opponentName);
  const black = opts.blackName ?? (game.playerColor === 'b' ? 'You' : game.opponentName);
  const whiteElo = game.playerColor === 'w' ? '' : game.opponentElo;
  const blackElo = game.playerColor === 'b' ? '' : game.opponentElo;

  const headers: [string, string][] = [
    ['Event', 'Grandmaster Studio Review'],
    ['Site', 'Grandmaster Studio'],
    ['Date', pgnDate(game.date)],
    ['Round', '-'],
    ['White', white],
    ['Black', black],
    ['Result', game.result],
    ['WhiteElo', whiteElo ? String(whiteElo) : '?'],
    ['BlackElo', blackElo ? String(blackElo) : '?'],
    ['TimeControl', game.timeControl],
    ['Variant', game.variant === 'standard' ? 'Standard' : game.variant],
    ['Annotator', 'Grandmaster Studio']
  ];
  if (game.startFen) {
    headers.push(['SetUp', '1'], ['FEN', game.startFen]);
  }
  if (opts.opening) {
    headers.push(['ECO', opts.opening.eco], ['Opening', opts.opening.name]);
  }

  const startTurn: PieceColor = game.startFen ? (game.startFen.split(' ')[1] === 'b' ? 'b' : 'w') : 'w';
  let moveNumber = game.startFen ? parseInt(game.startFen.split(' ')[5] || '1', 10) || 1 : 1;
  let turn: PieceColor = startTurn;
  const body: string[] = [];

  moves.forEach(m => {
    if (turn === 'w') body.push(`${moveNumber}.`);
    else if (body.length === 0) body.push(`${moveNumber}...`);

    let token = m.san;
    const nag = NAG_BY_CLASSIFICATION[m.classification];
    if (nag) token += ` ${nag}`;

    const annotations: string[] = [];
    annotations.push(`[%eval ${formatPgnEval(m.evalAfter)}]`);
    if (
      (m.classification === 'mistake' || m.classification === 'blunder' || m.classification === 'missed_win') &&
      m.bestMoveSan &&
      m.bestMoveSan !== m.san
    ) {
      annotations.push(`Best was ${m.bestMoveSan}.`);
    }

    body.push(`${token} { ${annotations.join(' ')} }`);

    if (turn === 'b') moveNumber += 1;
    turn = turn === 'w' ? 'b' : 'w';
  });

  body.push(game.result === '*' ? '*' : game.result);

  const headerText = headers.map(([key, value]) => `[${key} "${value}"]`).join('\n');
  const lineLength = 80;
  const lines: string[] = [];
  let current = '';
  for (const token of body) {
    if (current.length + token.length + 1 > lineLength) {
      lines.push(current);
      current = token;
    } else {
      current = current ? `${current} ${token}` : token;
    }
  }
  if (current) lines.push(current);

  return `${headerText}\n\n${lines.join('\n')}\n`;
}

/** Average centipawn loss for one side (mate scores and missing evals are skipped). */
export function computeAverageCpl(moves: MoveAnalysis[], color: PieceColor): number | null {
  let total = 0;
  let count = 0;
  moves.forEach((m, idx) => {
    const isWhiteMove = idx % 2 === 0;
    if ((color === 'w') !== isWhiteMove) return;
    if (Math.abs(m.evalBefore) >= MATE_THRESHOLD || Math.abs(m.evalAfter) >= MATE_THRESHOLD) return;
    const loss = color === 'w' ? m.evalBefore - m.evalAfter : m.evalAfter - m.evalBefore;
    total += Math.max(0, loss);
    count += 1;
  });
  if (count === 0) return null;
  return Math.round((total / count) * 10) / 10;
}

/** Trigger a `.pgn` download in the browser. */
export function downloadPgn(filename: string, pgn: string): void {
  const blob = new Blob([pgn], { type: 'application/x-chess-pgn;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.pgn') ? filename : `${filename}.pgn`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
