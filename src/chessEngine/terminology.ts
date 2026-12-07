import type { Color, PieceSymbol } from 'chess.js';
import type { GameEndReason, GameResult, TimeControlOption } from '../types/chess';

export const PIECE_NAMES_KA: Record<PieceSymbol, string> = {
  p: 'პაიკი',
  n: 'მხედარი',
  b: 'კუ',
  r: 'ეტლი',
  q: 'ლაზიერი',
  k: 'მეფე',
};

export const PROMOTION_PIECES: PieceSymbol[] = ['q', 'r', 'b', 'n'];

export const COLOR_NAMES_KA: Record<Color, string> = {
  w: 'თეთრები',
  b: 'შავები',
};

export const TIME_CONTROLS: TimeControlOption[] = [
  {
    id: '3+0',
    label: '3+0',
    subtitle: 'ბლიცი — 3 წუთი',
    initialSeconds: 180,
  },
  {
    id: '5+0',
    label: '5+0',
    subtitle: 'სწრაფი ბლიცი — 5 წუთი',
    initialSeconds: 300,
  },
  {
    id: '10+0',
    label: '10+0',
    subtitle: 'რაპიდი — 10 წუთი',
    initialSeconds: 600,
  },
  {
    id: 'unlimited',
    label: 'ულიმიტო',
    subtitle: 'დროის გარეშე — მშვიდი პარტია',
    initialSeconds: null,
  },
];

export const GAME_END_REASON_KA: Record<GameEndReason, string> = {
  checkmate: 'შამათი',
  timeout: 'დრო ამოიწურა',
  resignation: 'დანებება',
  stalemate: 'პატი',
  insufficient: 'საკმარისი ფიგურების არქონა',
  threefold: 'სამჯერადი გამეორება',
  fifty_moves: '50 სვლის წესი',
  draw: 'ყაიმი',
};

export function formatTime(seconds: number | null): string {
  if (seconds === null) {
    return '∞';
  }
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getGameResultHeadline(
  result: GameResult,
  playerColor: Color,
  botName: string
): { title: string; subtitle: string; outcome: 'win' | 'loss' | 'draw' } {
  const reasonLabel = GAME_END_REASON_KA[result.reason];

  if (result.winner === 'draw') {
    return {
      title: 'ყაიმი!',
      subtitle: `პარტია დასრულდა ყაიმით — ${reasonLabel}`,
      outcome: 'draw',
    };
  }

  const playerWon = result.winner === playerColor;
  if (playerWon) {
    return {
      title: 'გილოცავ გამარჯვებას!',
      subtitle: `შენ გაიმარჯვე (${reasonLabel})`,
      outcome: 'win',
    };
  }

  return {
    title: `${botName}მ გაიმარჯვა`,
    subtitle: `პარტია დასრულდა — ${reasonLabel}`,
    outcome: 'loss',
  };
}

export function describeSanMoveKa(san: string): string {
  if (san.startsWith('O-O-O')) return 'გრძელი როკირება';
  if (san.startsWith('O-O')) return 'მოკლე როკირება';

  const first = san[0];
  let pieceName = PIECE_NAMES_KA.p;
  if (first === 'N') pieceName = PIECE_NAMES_KA.n;
  else if (first === 'B') pieceName = PIECE_NAMES_KA.b;
  else if (first === 'R') pieceName = PIECE_NAMES_KA.r;
  else if (first === 'Q') pieceName = PIECE_NAMES_KA.q;
  else if (first === 'K') pieceName = PIECE_NAMES_KA.k;

  const isCapture = san.includes('x');
  const isCheckmate = san.endsWith('#');
  const isCheck = san.endsWith('+');

  const base = isCapture ? `${pieceName} (აყვანა)` : pieceName;
  if (isCheckmate) return `${base} — შამათი`;
  if (isCheck) return `${base} — ქიში`;
  return base;
}
