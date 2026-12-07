import type { Chess, Color, Move, PieceSymbol } from 'chess.js';

const PIECE_VALUE_CP: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Piece-square tables from White's perspective (row 0 = rank 8, row 7 = rank 1)
const PAWN_PST = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5, 5, 10, 27, 27, 10, 5, 5],
  [0, 0, 0, 24, 24, 0, 0, 0],
  [5, -5, -10, 0, 0, -10, -5, 5],
  [5, 10, 10, -22, -22, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

const KNIGHT_PST = [
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 0, 0, 0, -20, -40],
  [-30, 0, 10, 15, 15, 10, 0, -30],
  [-30, 5, 15, 20, 20, 15, 5, -30],
  [-30, 0, 15, 20, 20, 15, 0, -30],
  [-30, 5, 10, 15, 15, 10, 5, -30],
  [-40, -20, 0, 5, 5, 0, -20, -40],
  [-50, -40, -30, -30, -30, -30, -40, -50],
];

const BISHOP_PST = [
  [-20, -10, -10, -10, -10, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 10, 10, 5, 0, -10],
  [-10, 5, 5, 10, 10, 5, 5, -10],
  [-10, 0, 10, 10, 10, 10, 0, -10],
  [-10, 10, 10, 10, 10, 10, 10, -10],
  [-10, 5, 0, 0, 0, 0, 5, -10],
  [-20, -10, -10, -10, -10, -10, -10, -20],
];

const ROOK_PST = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [5, 10, 10, 10, 10, 10, 10, 5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [0, 0, 0, 5, 5, 0, 0, 0],
];

const QUEEN_PST = [
  [-20, -10, -10, -5, -5, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 5, 5, 5, 0, -10],
  [-5, 0, 5, 5, 5, 5, 0, -5],
  [0, 0, 5, 5, 5, 5, 0, -5],
  [-10, 5, 5, 5, 5, 5, 0, -10],
  [-10, 0, 5, 0, 0, 0, 0, -10],
  [-20, -10, -10, -5, -5, -10, -10, -20],
];

const KING_MID_PST = [
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-20, -30, -30, -40, -40, -30, -30, -20],
  [-10, -20, -20, -20, -20, -20, -20, -10],
  [20, 20, 0, 0, 0, 0, 20, 20],
  [20, 30, 10, 0, 0, 10, 30, 20],
];

function getPstBonus(type: PieceSymbol, color: Color, row: number, col: number): number {
  const r = color === 'w' ? row : 7 - row;
  switch (type) {
    case 'p':
      return PAWN_PST[r][col];
    case 'n':
      return KNIGHT_PST[r][col];
    case 'b':
      return BISHOP_PST[r][col];
    case 'r':
      return ROOK_PST[r][col];
    case 'q':
      return QUEEN_PST[r][col];
    case 'k':
      return KING_MID_PST[r][col];
  }
}

function evaluateBoard(chess: Chess, perspective: Color): number {
  if (chess.isCheckmate()) {
    return chess.turn() === perspective ? -99999 : 99999;
  }
  if (chess.isDraw()) {
    return 0;
  }

  const board = chess.board();
  let score = 0;

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (!piece) continue;
      const value = PIECE_VALUE_CP[piece.type] + getPstBonus(piece.type, piece.color, row, col);
      if (piece.color === perspective) {
        score += value;
      } else {
        score -= value;
      }
    }
  }

  return score;
}

function orderMoves(moves: Move[]): Move[] {
  return [...moves].sort((a, b) => {
    const scoreA =
      (a.captured ? PIECE_VALUE_CP[a.captured] * 10 - PIECE_VALUE_CP[a.piece] : 0) +
      (a.promotion ? PIECE_VALUE_CP[a.promotion] : 0) +
      (a.isKingsideCastle() || a.isQueensideCastle() ? 45 : 0);
    const scoreB =
      (b.captured ? PIECE_VALUE_CP[b.captured] * 10 - PIECE_VALUE_CP[b.piece] : 0) +
      (b.promotion ? PIECE_VALUE_CP[b.promotion] : 0) +
      (b.isKingsideCastle() || b.isQueensideCastle() ? 45 : 0);
    return scoreB - scoreA;
  });
}

function alphabeta(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  perspective: Color,
  nodeBudget: { remaining: number }
): number {
  nodeBudget.remaining--;

  if (depth === 0 || chess.isGameOver() || nodeBudget.remaining <= 0) {
    return evaluateBoard(chess, perspective);
  }

  const moves = orderMoves(chess.moves({ verbose: true }));
  if (moves.length === 0) {
    return evaluateBoard(chess, perspective);
  }

  if (maximizing) {
    let best = -Infinity;
    for (const move of moves) {
      chess.move(move);
      const val = alphabeta(chess, depth - 1, alpha, beta, false, perspective, nodeBudget);
      chess.undo();
      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (beta <= alpha || nodeBudget.remaining <= 0) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const move of moves) {
      chess.move(move);
      const val = alphabeta(chess, depth - 1, alpha, beta, true, perspective, nodeBudget);
      chess.undo();
      if (val < best) best = val;
      if (best < beta) beta = best;
      if (beta <= alpha || nodeBudget.remaining <= 0) break;
    }
    return best;
  }
}

function chooseStrongMove(chess: Chess, botColor: Color): Move {
  const moves = orderMoves(chess.moves({ verbose: true }));
  const searchDepth = moves.length <= 28 ? 3 : 2;
  const nodeBudget = { remaining: 2800 };

  let bestScore = -Infinity;
  let bestMoves: Move[] = [];

  for (const move of moves) {
    chess.move(move);

    // Immediate mate-in-1 wins right away
    if (chess.isCheckmate()) {
      chess.undo();
      return move;
    }

    const score = alphabeta(
      chess,
      searchDepth - 1,
      -Infinity,
      Infinity,
      false,
      botColor,
      nodeBudget
    );
    chess.undo();

    if (score > bestScore + 6) {
      bestScore = score;
      bestMoves = [move];
    } else if (Math.abs(score - bestScore) <= 6) {
      bestMoves.push(move);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)] || moves[0];
}

function chooseBeginnerMove(chess: Chess, botColor: Color, botMoveCount: number): Move {
  const moves = chess.moves({ verbose: true });

  // Ramp from 0 (move 13) to 1 (move 22+)
  const easeProgress = Math.min(1, Math.max(0, (botMoveCount - 12) / 10));

  // Probability of making a purely random or naive beginner move
  const randomChance = 0.25 + easeProgress * 0.6; // 25% -> 85%

  if (Math.random() < randomChance) {
    // Among random moves, occasionally prefer non-capturing or slightly careless moves
    // so the player can capture undefended pieces easily
    const carelessMoves = moves.filter((m) => {
      chess.move(m);
      const opponentCanCapture = chess.isAttacked(m.to, botColor === 'w' ? 'b' : 'w');
      chess.undo();
      return opponentCanCapture;
    });

    // At higher easeProgress, sometimes leave pieces undefended (classic 300 Elo blunder)
    if (carelessMoves.length > 0 && Math.random() < 0.35 + easeProgress * 0.3) {
      return carelessMoves[Math.floor(Math.random() * carelessMoves.length)];
    }

    return moves[Math.floor(Math.random() * moves.length)];
  }

  // Otherwise pick a shallow greedy move with heavy noise (ignores deeper tactics)
  let bestMove = moves[0];
  let bestScore = -Infinity;

  for (const move of moves) {
    chess.move(move);
    const baseEval = evaluateBoard(chess, botColor);
    chess.undo();

    // Heavy noise increases as game progresses beyond move 12
    const noiseAmplitude = 150 + easeProgress * 550;
    const noisyScore = baseEval + (Math.random() - 0.5) * noiseAmplitude;

    if (noisyScore > bestScore) {
      bestScore = noisyScore;
      bestMove = move;
    }
  }

  return bestMove;
}

/**
 * Selects a legal move for the bot:
 * - First 12 bot moves: plays smartly like a strong player (alpha-beta + PST)
 * - After 12 moves: progressively weakens into a 300-rated beginner
 */
export function chooseBotMove(chess: Chess, botMoveNumber: number): Move | null {
  const legalMoves = chess.moves({ verbose: true });
  if (legalMoves.length === 0) return null;

  const botColor = chess.turn();

  if (botMoveNumber <= 12) {
    return chooseStrongMove(chess, botColor);
  }

  return chooseBeginnerMove(chess, botColor, botMoveNumber);
}

/**
 * Natural human-like thinking delay between 400ms and 900ms
 */
export function getBotThinkDelayMs(): number {
  return 400 + Math.floor(Math.random() * 501);
}
