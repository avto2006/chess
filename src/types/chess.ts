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

export type AppSection = 'play' | 'puzzles' | 'learn';

export type PuzzleStatus = 'playing' | 'solved' | 'failed';

export interface PuzzleDefinition {
  id: string;
  number: number;
  title: string;
  theme: string;
  description: string;
  playerColor: Color;
  playerMovesCount: number;
  initialFen: string;
  /** Alternating full sequence: [playerMove1, oppReply1, playerMove2, oppReply2, ...] in SAN */
  solutionMoves: string[];
  hint: string;
}

export interface PuzzleState {
  puzzleId: string;
  initialFen: string;
  currentFen: string;
  moveIndex: number;
  attemptsLeft: number;
  status: PuzzleStatus;
  moveHistory: string[];
  lastMove: LastMoveSquares | null;
}

export interface LessonDefinition {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  theoryPoints: string[];
  taskTitle: string;
  taskInstruction: string;
  playerColor: Color;
  initialFen: string;
  /** Either exact SAN sequence (like Lesson 1 & 2) or 'safe_escape_f4' for Lesson 3 */
  validationMode: 'sequence' | 'safe_escape_f4';
  solutionMoves: string[];
  hintText: string;
  successMessage: string;
}
