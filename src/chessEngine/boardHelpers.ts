import type { Chess, Color, Move, PieceSymbol, Square } from 'chess.js';
import type { CapturedSummary, GameResult, MoveHistoryEntry } from '../types/chess';

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

const INITIAL_COUNTS: Record<Exclude<PieceSymbol, 'k'>, number> = {
  q: 1,
  r: 2,
  b: 2,
  n: 2,
  p: 8,
};

const PIECE_ORDER: Exclude<PieceSymbol, 'k'>[] = ['q', 'r', 'b', 'n', 'p'];

export function computeCapturedAndAdvantage(chess: Chess): CapturedSummary {
  const board = chess.board();
  const onBoardWhite: Record<PieceSymbol, number> = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };
  const onBoardBlack: Record<PieceSymbol, number> = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };

  let whiteMaterial = 0;
  let blackMaterial = 0;

  for (const row of board) {
    for (const cell of row) {
      if (!cell) continue;
      if (cell.color === 'w') {
        onBoardWhite[cell.type]++;
        whiteMaterial += PIECE_VALUES[cell.type];
      } else {
        onBoardBlack[cell.type]++;
        blackMaterial += PIECE_VALUES[cell.type];
      }
    }
  }

  const capturedByWhite: PieceSymbol[] = [];
  const capturedByBlack: PieceSymbol[] = [];

  for (const piece of PIECE_ORDER) {
    const missingBlack = Math.max(0, INITIAL_COUNTS[piece] - onBoardBlack[piece]);
    for (let i = 0; i < missingBlack; i++) {
      capturedByWhite.push(piece);
    }
    const missingWhite = Math.max(0, INITIAL_COUNTS[piece] - onBoardWhite[piece]);
    for (let i = 0; i < missingWhite; i++) {
      capturedByBlack.push(piece);
    }
  }

  const diff = whiteMaterial - blackMaterial;

  return {
    capturedByWhite,
    capturedByBlack,
    whiteAdvantage: diff > 0 ? diff : 0,
    blackAdvantage: diff < 0 ? Math.abs(diff) : 0,
  };
}

export function buildMoveHistoryEntries(sanMoves: string[]): MoveHistoryEntry[] {
  const entries: MoveHistoryEntry[] = [];
  for (let i = 0; i < sanMoves.length; i += 2) {
    entries.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: sanMoves[i],
      black: sanMoves[i + 1],
    });
  }
  return entries;
}

export function evaluateGameOver(chess: Chess): GameResult | null {
  if (!chess.isGameOver()) return null;

  if (chess.isCheckmate()) {
    const winner: Color = chess.turn() === 'w' ? 'b' : 'w';
    return { winner, reason: 'checkmate' };
  }
  if (chess.isStalemate()) {
    return { winner: 'draw', reason: 'stalemate' };
  }
  if (chess.isInsufficientMaterial()) {
    return { winner: 'draw', reason: 'insufficient' };
  }
  if (chess.isThreefoldRepetition()) {
    return { winner: 'draw', reason: 'threefold' };
  }
  if (chess.isDrawByFiftyMoves()) {
    return { winner: 'draw', reason: 'fifty_moves' };
  }
  return { winner: 'draw', reason: 'draw' };
}

export function findKingSquare(chess: Chess, color: Color): Square | null {
  const squares = chess.findPiece({ type: 'k', color });
  return squares.length > 0 ? squares[0] : null;
}

export function getMoveSoundType(chess: Chess, move: Move): 'move' | 'capture' | 'check' | 'castle' {
  if (chess.isCheck()) return 'check';
  if (move.isKingsideCastle() || move.isQueensideCastle()) return 'castle';
  if (move.isCapture() || move.isEnPassant()) return 'capture';
  return 'move';
}
