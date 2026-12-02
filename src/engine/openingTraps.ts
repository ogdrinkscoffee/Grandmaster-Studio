export interface OpeningTrap {
  id: string;
  name: string;
  eco: string;
  /** Side that springs the trap. */
  side: 'w' | 'b';
  /** Full SAN line from the starting position, including the trap move. */
  line: string[];
  /** Index into `line` of the move the student must find. */
  trapPly: number;
  /** Why the trap works. */
  idea: string;
  /** What happens if the opponent takes the bait. */
  payoff: string;
  tags: string[];
}

/**
 * Famous opening traps used by Trap Training. Every line is validated against chess.js
 * in the unit tests, so the SAN sequences here are guaranteed legal.
 */
export const OPENING_TRAPS: OpeningTrap[] = [
  {
    id: 'scholars_mate',
    name: "Scholar's Mate",
    eco: 'C20',
    side: 'w',
    line: ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7#'],
    trapPly: 6,
    idea: 'Queen and bishop both hit f7, the weakest square in Black’s camp.',
    payoff: 'Qxf7 is checkmate — the king has no flight square and f7 cannot be defended in time.',
    tags: ['Mate', 'Beginner', 'f7']
  },
  {
    id: 'legal_mate',
    name: "Légal's Mate",
    eco: 'C41',
    side: 'w',
    line: ['e4', 'e5', 'Nf3', 'd6', 'Bc4', 'Bg4', 'Nc3', 'g6', 'Nxe5', 'Bxd1', 'Bxf7+', 'Ke7', 'Nd5#'],
    trapPly: 8,
    idea: 'The pinned knight on f3 is bait: the queen “hangs”, but the mate comes first.',
    payoff: 'After ...Bxd1, Bxf7+ Ke7 Nd5 is a model mate with two knights and a bishop.',
    tags: ['Mate', 'Sacrifice', 'Pins']
  },
  {
    id: 'fried_liver',
    name: 'Fried Liver Attack',
    eco: 'C57',
    side: 'w',
    line: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Nxd5', 'Nxf7'],
    trapPly: 10,
    idea: 'Two knights converge on f7 while Black’s king is still stuck in the centre.',
    payoff: 'Nxf7! Kxf7 Qf3+ wins the knight back with a raging attack on the exposed king.',
    tags: ['Sacrifice', 'Attack', 'f7']
  },
  {
    id: 'blackburne_shilling',
    name: 'Blackburne Shilling Gambit',
    eco: 'C50',
    side: 'b',
    line: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nd4', 'Nxe5', 'Qg5'],
    trapPly: 7,
    idea: 'The ...Nd4 fork bait invites Nxe5, when ...Qg5 hits both g2 and the knight.',
    payoff: 'Nxf7 Qxg2 wins a rook, and Rf1 Qxe4+ leaves Black a healthy pawn up with the attack.',
    tags: ['Gambit', 'Fork', 'Trap']
  },
  {
    id: 'englund_trap',
    name: 'Englund Gambit Trap',
    eco: 'A40',
    side: 'b',
    line: ['d4', 'e5', 'dxe5', 'Nc6', 'Nf3', 'Qe7', 'Bf4', 'Qb4+', 'Bd2', 'Qxb2', 'Bc3', 'Bb4', 'Qd2', 'Bxc3', 'Qxc3', 'Qc1#'],
    trapPly: 9,
    idea: 'The queen raids b2 behind a check, calmly collecting a poisoned pawn.',
    payoff: 'After Bc3 Bb4! the white queen is overloaded and ...Qc1 is back-rank mate.',
    tags: ['Mate', 'Gambit', 'Queen raid']
  },
  {
    id: 'lasker_trap',
    name: 'Lasker Trap',
    eco: 'D08',
    side: 'b',
    line: ['d4', 'd5', 'c4', 'e5', 'dxe5', 'd4', 'e3', 'Bb4+', 'Bd2', 'dxe3', 'Bxb4', 'exf2+', 'Ke2', 'fxg1=N+'],
    trapPly: 9,
    idea: 'In the Albin Countergambit the pawn on d4 is a time bomb, not a weakness.',
    payoff: 'The pawn promotes with check — and it promotes to a knight, forking king and queen.',
    tags: ['Promotion', 'Gambit', 'Advanced']
  },
  {
    id: 'fishing_pole',
    name: 'Fishing Pole Trap',
    eco: 'C65',
    side: 'b',
    line: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Nf6', 'O-O', 'Ng4', 'h3', 'h5', 'hxg4', 'hxg4', 'Ne1', 'Qh4'],
    trapPly: 13,
    idea: 'With the h-file open and the f3 knight pinned, every defender is suddenly late.',
    payoff: '...Qh4 threatens mate on h2; f3 g3 Qh1# is unstoppable once the rook joins.',
    tags: ['Mate', 'h-file', 'Advanced']
  },
  {
    id: 'stafford_gambit',
    name: 'Stafford Gambit',
    eco: 'C42',
    side: 'b',
    line: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'd3', 'Bc5', 'Be2', 'h5'],
    trapPly: 11,
    idea: 'Black concedes a pawn for rapid development and a kingside pawn storm.',
    payoff: '...h5 followed by ...h4 and ...Ng4 gives Black a fierce attack on the uncastled king.',
    tags: ['Gambit', 'Attack', 'Petrov']
  }
];
