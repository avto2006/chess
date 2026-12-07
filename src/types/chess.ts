import type { Color, PieceSymbol, Square } from 'chess.js';

export type ThemeMode = 'light' | 'dark';

export type ColorChoice = 'w' | 'b' | 'random';

export type TimeControlId = '3+0' | '5+0' | '10+0' | 'unlimited';

export interface TimeControlOption {
  id: TimeControlId;
  label: string;
  subtitle: string;
  initialSeconds: number | null; // null for unlimited
}

export type BotId = 'nino' | 'giorgi';

export interface BotProfile {
  id: BotId;
  name: string;
  rating: number;
  gender: 'female' | 'male';
  description: string;
  greeting: string;
  moveRemarks: string[];
  captureRemarks: string[];
  winQuote: string;
  loseQuote: string;
  drawQuote: string;
}

export type GameEndReason =
  | 'checkmate'
  | 'timeout'
  | 'resignation'
  | 'stalemate'
  | 'insufficient'
  | 'threefold'
  | 'fifty_moves'
  | 'draw';

export interface GameResult {
  winner: Color | 'draw';
  reason: GameEndReason;
}

export interface GameStats {
  wins: number;
  losses: number;
  draws: number;
}

export interface PendingPromotion {
  from: Square;
  to: Square;
  color: Color;
}

export interface LastMoveSquares {
  from: Square;
  to: Square;
}

export interface MoveHistoryEntry {
  moveNumber: number;
  white?: string;
  black?: string;
}

export interface CapturedSummary {
  capturedByWhite: PieceSymbol[];
  capturedByBlack: PieceSymbol[];
  whiteAdvantage: number;
  blackAdvantage: number;
}
