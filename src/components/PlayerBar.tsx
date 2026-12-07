import React from 'react';
import type { Color, PieceSymbol } from 'chess.js';
import { Clock, User } from 'lucide-react';
import { COLOR_NAMES_KA, formatTime } from '../chessEngine/terminology';
import type { BotProfile } from '../types/chess';
import { BotAvatar } from './BotAvatar';
import { ChessPiece } from './ChessPiece';

interface PlayerBarProps {
  isBot: boolean;
  bot?: BotProfile;
  color: Color;
  isTurn: boolean;
  timeRemaining: number | null;
  capturedPieces: PieceSymbol[];
  materialAdvantage: number;
  botMessage?: string;
  isBotThinking?: boolean;
}

export const PlayerBar: React.FC<PlayerBarProps> = ({
  isBot,
  bot,
  color,
  isTurn,
  timeRemaining,
  capturedPieces,
  materialAdvantage,
  botMessage,
  isBotThinking,
}) => {
  // Captured pieces shown on this player's bar are the OPPONENT's color pieces
  const capturedPieceColor: Color = color === 'w' ? 'b' : 'w';
  const isLowTime = timeRemaining !== null && timeRemaining <= 20 && timeRemaining > 0;
  const isTimeOut = timeRemaining !== null && timeRemaining === 0;

  return (
    <div
      className={`w-full rounded-xl border px-3 py-2 sm:px-3.5 sm:py-2.5 flex items-center justify-between gap-2.5 transition-all ${
        isTurn
          ? 'border-emerald-400 dark:border-emerald-500/80 bg-emerald-50/70 dark:bg-slate-800 shadow-sm'
          : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60'
      }`}
    >
      {/* Left: Avatar + Identity + Captured */}
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        {isBot && bot ? (
          <BotAvatar botId={bot.id} size="sm" />
        ) : (
          <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 border border-emerald-200 dark:border-emerald-700/60 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shrink-0">
            <User className="w-4 h-4" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {isBot && bot ? bot.name : 'შენ'}
            </span>
            {isBot && bot && (
              <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300">
                {bot.rating}
              </span>
            )}
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              ({COLOR_NAMES_KA[color]})
            </span>
            {isBotThinking && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 animate-pulse">
                ფიქრობს...
              </span>
            )}
          </div>

          {/* Captured pieces + advantage */}
          <div className="flex items-center gap-1 mt-0.5 min-h-[18px] flex-wrap">
            {capturedPieces.length > 0 ? (
              <>
                <div className="flex items-center -space-x-1">
                  {capturedPieces.map((piece, idx) => (
                    <ChessPiece
                      key={`${piece}-${idx}`}
                      type={piece}
                      color={capturedPieceColor}
                      className="w-4 h-4"
                    />
                  ))}
                </div>
                {materialAdvantage > 0 && (
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 ml-1">
                    +{materialAdvantage}
                  </span>
                )}
              </>
            ) : isBot && botMessage ? (
              <span className="text-xs text-emerald-700 dark:text-emerald-300 font-medium truncate">
                „{botMessage}“
              </span>
            ) : (
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                {isTurn ? 'სვლის ჯერია' : 'ელოდება სვლას'}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Middle-Right: Bot Speech Bubble on Desktop when captured pieces also exist */}
      {isBot && botMessage && capturedPieces.length > 0 && (
        <div
          key={botMessage}
          className="hidden sm:block max-w-[200px] px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/70 text-[11px] font-medium text-emerald-800 dark:text-emerald-300 truncate animate-bubble-pop"
          title={botMessage}
        >
          „{botMessage}“
        </div>
      )}

      {/* Timer */}
      <div
        className={`shrink-0 px-3 py-1.5 rounded-xl font-mono text-sm sm:text-base font-extrabold flex items-center gap-1.5 border transition-colors ${
          isTimeOut
            ? 'bg-rose-100 dark:bg-rose-950/70 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300'
            : isLowTime && isTurn
              ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 animate-pulse'
              : isTurn
                ? 'bg-emerald-500 dark:bg-emerald-500 border-emerald-500 text-white dark:text-slate-950 shadow-xs'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
        }`}
      >
        <Clock className="w-3.5 h-3.5 opacity-80" />
        <span>{formatTime(timeRemaining)}</span>
      </div>
    </div>
  );
};
