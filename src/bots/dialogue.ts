import type { Color, Move } from 'chess.js';
import type { BotProfile, GameResult } from '../types/chess';

interface DialogueContext {
  bot: BotProfile;
  userMoveCount: number;
  lastUserMove: Move | null;
  isUserInCheck?: boolean;
  isBotInCheck?: boolean;
  materialBalanceForUser: number; // positive = user ahead
}

/**
 * Picks a contextual message from the bot:
 * - Reacts to captures or checks occasionally
 * - Every 3 user moves (i.e. every 6 plies), gives one of the signature remarks
 *   (cycling deterministically + contextually so every key line appears naturally)
 */
export function pickBotDialogueOnUserMove(ctx: DialogueContext): string | null {
  const { bot, userMoveCount, lastUserMove, isBotInCheck, materialBalanceForUser } = ctx;

  // Every 3 user moves (move 3, 6, 9, 12, ...), always say a contextual remark
  if (userMoveCount > 0 && userMoveCount % 3 === 0) {
    if (lastUserMove && lastUserMove.isCapture() && materialBalanceForUser >= 2) {
      const idx = Math.floor(userMoveCount / 3) % bot.captureRemarks.length;
      return bot.captureRemarks[idx];
    }
    if (isBotInCheck) {
      return bot.id === 'nino'
        ? 'ძალიან დავიბენი, კარგად თამაშობ'
        : 'ვახ, რთულია შენთან თამაში';
    }
    const remarkIdx = (Math.floor(userMoveCount / 3) - 1) % bot.moveRemarks.length;
    return bot.moveRemarks[remarkIdx];
  }

  // Immediate reaction if user captured a high-value piece (rook/queen)
  if (lastUserMove?.captured === 'q' || lastUserMove?.captured === 'r') {
    return 'ოჰ, ეს ვერ შევამჩნიე!';
  }

  return null;
}

export function pickBotGameEndQuote(
  bot: BotProfile,
  result: GameResult,
  playerColor: Color
): string {
  if (result.winner === 'draw') {
    return bot.drawQuote;
  }
  const playerWon = result.winner === playerColor;
  return playerWon ? bot.loseQuote : bot.winQuote;
}
