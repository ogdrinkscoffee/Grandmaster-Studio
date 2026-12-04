import assert from 'node:assert/strict';
import test from 'node:test';
import { Chess } from 'chess.js';
import { GameHistoryItem, MoveAnalysis } from '../types/chess';
import {
  buildAnnotatedPgn,
  computeAverageCpl,
  formatPgnEval
} from './annotatedPgn';
import {
  findGamesWithPosition,
  normalizePositionQuery,
  positionKey
} from './positionSearch';
import { OPENING_TRAPS } from './openingTraps';

const START_FEN = new Chess().fen();

function makeMoves(sans: string[]): MoveAnalysis[] {
  const board = new Chess();
  return sans.map(san => {
    const move = board.move(san);
    return {
      san: move.san,
      from: move.from,
      to: move.to,
      promotion: move.promotion,
      classification: 'good' as const,
      evalBefore: 0,
      evalAfter: 0
    };
  });
}

function makeGame(overrides: Partial<GameHistoryItem> = {}): GameHistoryItem {
  const sans = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'];
  const board = new Chess();
  sans.forEach(san => board.move(san));
  return {
    id: 'test-game',
    date: '2026-11-30',
    variant: 'standard',
    playerColor: 'w',
    opponentName: 'Rival',
    opponentElo: 1520,
    timeControl: 'Blitz 5+0',
    result: '1-0',
    reason: 'checkmate',
    movesCount: sans.length,
    pgn: board.pgn(),
    analyzedMoves: makeMoves(sans),
    ...overrides
  };
}

test('formatPgnEval writes pawns for normal scores and mate distance for forced mates', () => {
  assert.equal(formatPgnEval(35), '0.35');
  assert.equal(formatPgnEval(-420), '-4.20');
  // 20000 - 2n encoding: 19998 is mate in 1, -19994 is mate in 3 against White.
  assert.equal(formatPgnEval(19998), '#1');
  assert.equal(formatPgnEval(-19994), '-#3');
});

test('computeAverageCpl only counts the selected side and skips mate scores', () => {
  const moves: MoveAnalysis[] = [
    { san: 'e4', from: 'e2', to: 'e4', classification: 'best', evalBefore: 20, evalAfter: 20 },
    { san: 'e5', from: 'e7', to: 'e5', classification: 'inaccuracy', evalBefore: 20, evalAfter: 80 },
    { san: 'Nf3', from: 'g1', to: 'f3', classification: 'blunder', evalBefore: 20, evalAfter: -280 },
    { san: 'Nc6', from: 'b8', to: 'c6', classification: 'good', evalBefore: -280, evalAfter: -270 }
  ];
  assert.equal(computeAverageCpl(moves, 'w'), 150);
  assert.equal(computeAverageCpl(moves, 'b'), 35);
  assert.equal(computeAverageCpl([], 'w'), null);
  assert.equal(
    computeAverageCpl(
      [{ san: 'Qh5#', from: 'd1', to: 'h5', classification: 'best', evalBefore: 19998, evalAfter: 19998 }],
      'w'
    ),
    null
  );
});

test('buildAnnotatedPgn emits headers, evaluation comments, NAGs and the result terminator', () => {
  const sans = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'];
  const moves = makeMoves(sans);
  moves[2].classification = 'blunder';
  moves[2].bestMoveSan = 'd4';
  moves[2].evalAfter = -280;

  const pgn = buildAnnotatedPgn(
    makeGame({ analyzedMoves: moves }),
    { opening: { eco: 'C50', name: 'Italian Game' }, whiteName: 'Me', blackName: 'Rival' }
  );

  assert.match(pgn, /\[Event "Grandmaster Studio Review"\]/);
  assert.match(pgn, /\[White "Me"\]/);
  assert.match(pgn, /\[Black "Rival"\]/);
  assert.match(pgn, /\[Result "1-0"\]/);
  assert.match(pgn, /\[ECO "C50"\]/);
  assert.match(pgn, /\[Opening "Italian Game"\]/);
  assert.match(pgn, /\[%eval 0\.00\]/);
  assert.match(pgn, /%eval -2\.80/);
  assert.match(pgn, /\$4/); // ?? for the blunder
  assert.match(pgn, /Best was d4\./);
  assert.ok(pgn.trimEnd().endsWith('1-0'), 'PGN must end with the game result');
  // Move numbering and the NAG-carrying move survive a chess.js round trip.
  const reparsed = new Chess();
  reparsed.loadPgn(pgn);
  assert.deepEqual(reparsed.history(), sans);
});

test('buildAnnotatedPgn keeps a custom start position and black-to-move numbering', () => {
  const fen = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
  const moves: MoveAnalysis[] = [
    { san: 'e5', from: 'e7', to: 'e5', classification: 'good', evalBefore: 20, evalAfter: 25 },
    { san: 'Nf3', from: 'g1', to: 'f3', classification: 'best', evalBefore: 25, evalAfter: 25 }
  ];
  const pgn = buildAnnotatedPgn(makeGame({ startFen: fen, analyzedMoves: moves, result: '*' }), {});
  assert.match(pgn, /\[SetUp "1"\]/);
  assert.ok(pgn.includes(`[FEN "${fen}"]`));
  assert.match(pgn, /1\.\.\. e5/);
  assert.ok(pgn.trimEnd().endsWith('*'));
});

test('buildAnnotatedPgn exports an empty crash-free body for a game with no analyzed moves', () => {
  const pgn = buildAnnotatedPgn(makeGame({ analyzedMoves: [] }));
  assert.match(pgn, /\[Result "1-0"\]/);
  assert.ok(pgn.trimEnd().endsWith('1-0'));
});

test('normalizePositionQuery accepts full FENs and bare piece placements', () => {
  assert.equal(normalizePositionQuery(''), null);
  assert.equal(normalizePositionQuery('   '), null);
  assert.equal(
    normalizePositionQuery('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'),
    START_FEN
  );
  assert.equal(
    normalizePositionQuery('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'),
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1'
  );
  assert.equal(positionKey(START_FEN), 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -');
});

test('findGamesWithPosition finds the start position, later positions and reports the ply', () => {
  const game = makeGame();
  const startHits = findGamesWithPosition([game], START_FEN);
  assert.equal(startHits.length, 1);
  assert.equal(startHits[0].ply, 0);

  const board = new Chess();
  ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'].forEach(san => board.move(san));
  const hits = findGamesWithPosition([game], board.fen());
  assert.equal(hits.length, 1);
  assert.equal(hits[0].ply, 6);
  assert.equal(hits[0].game.id, 'test-game');
});

test('findGamesWithPosition returns nothing for unreached or invalid positions', () => {
  const game = makeGame();
  assert.equal(findGamesWithPosition([game], '8/8/8/8/8/8/8/8 w - -').length, 0);
  assert.equal(findGamesWithPosition([game], 'not-a-fen').length, 0);
  assert.equal(findGamesWithPosition([game], '').length, 0);
});

test('findGamesWithPosition replays PGN-only games when analyzed moves are absent', () => {
  const game = makeGame({ analyzedMoves: undefined });
  const board = new Chess();
  ['e4', 'e5'].forEach(san => board.move(san));
  const hits = findGamesWithPosition([game], board.fen());
  assert.equal(hits.length, 1);
  assert.equal(hits[0].ply, 2);
});

test('findGamesWithPosition skips games whose PGN is unreadable instead of throwing', () => {
  const broken = makeGame({ analyzedMoves: undefined, pgn: '1. e4 e5 2. Qxf7' });
  assert.doesNotThrow(() => findGamesWithPosition([broken], START_FEN));
  assert.equal(findGamesWithPosition([broken], START_FEN).length, 0);
});

test('every opening trap line is legal and the trap move sits on the right side', () => {
  assert.ok(OPENING_TRAPS.length >= 8, 'the trap library should stay populated');

  for (const trap of OPENING_TRAPS) {
    assert.ok(trap.trapPly >= 0 && trap.trapPly < trap.line.length, `${trap.name}: trapPly out of range`);
    assert.ok(trap.line.length > 0, `${trap.name}: empty line`);

    const board = new Chess();
    for (let i = 0; i < trap.line.length; i++) {
      const sideToMove = board.turn();
      if (i === trap.trapPly) {
        assert.equal(
          sideToMove,
          trap.side,
          `${trap.name}: trap move is played by ${sideToMove}, but trap.side is ${trap.side}`
        );
      }
      assert.doesNotThrow(() => board.move(trap.line[i]), `${trap.name}: illegal move ${trap.line[i]} at ply ${i}`);
    }

    assert.ok(trap.idea.length > 0, `${trap.name}: missing idea`);
    assert.ok(trap.payoff.length > 0, `${trap.name}: missing payoff`);
    assert.ok(trap.tags.length > 0, `${trap.name}: missing tags`);
  }
});

test('trap ids are unique and match their data', () => {
  const ids = new Set(OPENING_TRAPS.map(t => t.id));
  assert.equal(ids.size, OPENING_TRAPS.length);
  for (const trap of OPENING_TRAPS) {
    assert.match(trap.eco, /^[A-E]\d{2}$/);
    assert.ok(['w', 'b'].includes(trap.side));
  }
});
