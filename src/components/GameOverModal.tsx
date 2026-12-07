import React from 'react';
import type { Color } from 'chess.js';
import { Home, RotateCcw, Trophy, Handshake, ShieldAlert } from 'lucide-react';
import { getGameResultHeadline } from '../chessEngine/terminology';
import type { BotProfile, GameResult } from '../types/chess';
import { BotAvatar } from './BotAvatar';

interface GameOverModalProps {
  result: GameResult;
  playerColor: Color;
  bot: BotProfile;
  botFinalQuote: string;
  moveCount: number;
  onRematch: () => void;
  onMainMenu: () => void;
  onCloseViewBoard: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  result,
  playerColor,
  bot,
  botFinalQuote,
  moveCount,
  onRematch,
  onMainMenu,
  onCloseViewBoard,
}) => {
  const { title, subtitle, outcome } = getGameResultHeadline(result, playerColor, bot.name);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl border border-emerald-200/80 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-2xl animate-bubble-pop">
        {/* Top Outcome Icon */}
        <div className="flex flex-col items-center text-center">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 ${
              outcome === 'win'
                ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400'
                : outcome === 'draw'
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  : 'bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
            }`}
          >
            {outcome === 'win' ? (
              <Trophy className="w-7 h-7" />
            ) : outcome === 'draw' ? (
              <Handshake className="w-7 h-7" />
            ) : (
              <ShieldAlert className="w-7 h-7" />
            )}
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            {title}
          </h2>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mt-1">
            {subtitle}
          </p>
          <span className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            სულ შესრულდა {moveCount} სვლა
          </span>
        </div>

        {/* Bot Final Quote */}
        <div className="mt-5 rounded-xl border border-emerald-100 dark:border-slate-700/80 bg-emerald-50/70 dark:bg-slate-800/80 p-3.5 flex items-center gap-3">
          <BotAvatar botId={bot.id} size="md" />
          <div className="min-w-0">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {bot.name} ({bot.rating})
            </div>
            <div className="text-sm text-emerald-800 dark:text-emerald-300 font-medium mt-0.5">
              „{botFinalQuote}“
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onRematch}
            className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-extrabold text-sm shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>რევანში</span>
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>მთავარ მენიუში დაბრუნება</span>
          </button>

          <button
            type="button"
            onClick={onCloseViewBoard}
            className="w-full py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            დაფის ნახვა
          </button>
        </div>
      </div>
    </div>
  );
};
