import React, { useEffect, useRef } from 'react';
import type { Color } from 'chess.js';
import { Flag, FlipVertical2, MessageCircle, PlusCircle, AlertTriangle } from 'lucide-react';
import { COLOR_NAMES_KA, describeSanMoveKa } from '../chessEngine/terminology';
import type { BotProfile, GameResult, MoveHistoryEntry } from '../types/chess';

interface GameSidebarProps {
  turn: Color;
  playerColor: Color;
  isCheck: boolean;
  isBotThinking: boolean;
  gameResult: GameResult | null;
  bot: BotProfile;
  botMessage: string;
  moveEntries: MoveHistoryEntry[];
  onFlipBoard: () => void;
  onResign: () => void;
  onNewGame: () => void;
}

export const GameSidebar: React.FC<GameSidebarProps> = ({
  turn,
  playerColor,
  isCheck,
  isBotThinking,
  gameResult,
  bot,
  botMessage,
  moveEntries,
  onFlipBoard,
  onResign,
  onNewGame,
}) => {
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [moveEntries.length, moveEntries[moveEntries.length - 1]?.black]);

  const isPlayerTurn = turn === playerColor;
  const lastEntry = moveEntries[moveEntries.length - 1];
  const latestSan = lastEntry?.black ?? lastEntry?.white;
  const latestMoveDesc = latestSan ? describeSanMoveKa(latestSan) : null;

  return (
    <aside className="w-full rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/85 p-3.5 sm:p-4 flex flex-col gap-3 h-full lg:max-h-[calc(100vh-120px)]">
      {/* Status Banner */}
      <div
        className={`rounded-xl px-3.5 py-2.5 border flex items-center justify-between gap-2 ${
          gameResult
            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
            : isCheck
              ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
              : isPlayerTurn
                ? 'bg-emerald-50/90 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-300'
                : 'bg-white dark:bg-slate-900/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
        }`}
      >
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
          {isCheck && !gameResult && <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>
            {gameResult
              ? 'პარტია დასრულდა'
              : isCheck
                ? `ქიში! (${COLOR_NAMES_KA[turn]}ს სვლა)`
                : isBotThinking
                  ? `${bot.name} ფიქრობს...`
                  : isPlayerTurn
                    ? `შენი სვლაა (${COLOR_NAMES_KA[turn]})`
                    : `${bot.name}ს სვლაა`}
          </span>
        </div>
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700">
          {moveEntries.length} სვლა
        </span>
      </div>

      {/* Bot Chat Bubble */}
      <div className="rounded-xl border border-emerald-100 dark:border-slate-700 bg-white dark:bg-slate-900/75 px-3.5 py-2.5 flex items-start gap-2.5">
        <MessageCircle className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            {bot.name} ({bot.rating})
          </div>
          <p
            key={botMessage}
            className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 mt-0.5 animate-bubble-pop"
          >
            „{botMessage}“
          </p>
        </div>
      </div>

      {/* Move History */}
      <div className="flex-1 min-h-[150px] lg:min-h-[180px] flex flex-col rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900/60 overflow-hidden">
        <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-900/80 gap-2">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
            სვლების ისტორია
          </span>
          <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium truncate">
            {latestMoveDesc ?? 'თეთრი / შავი'}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
          {moveEntries.length === 0 ? (
            <div className="h-full min-h-[110px] flex items-center justify-center text-xs text-slate-400 dark:text-slate-500 text-center px-4">
              ჯერ სვლა არ გაკეთებულა. გააკეთე პირველი სვლა დაფაზე!
            </div>
          ) : (
            <div className="flex flex-col gap-0.5">
              {moveEntries.map((entry, idx) => {
                const isLatestRow = idx === moveEntries.length - 1;
                return (
                  <div
                    key={entry.moveNumber}
                    className={`grid grid-cols-[36px_1fr_1fr] items-center px-2 py-1 rounded-lg text-xs sm:text-sm font-mono ${
                      isLatestRow
                        ? 'bg-emerald-50/90 dark:bg-emerald-950/35'
                        : 'odd:bg-slate-50/50 dark:odd:bg-slate-800/30'
                    }`}
                  >
                    <span className="text-slate-400 dark:text-slate-500 font-semibold text-xs">
                      {entry.moveNumber}.
                    </span>
                    <span
                      className="font-semibold text-slate-800 dark:text-slate-100"
                      title={entry.white ? describeSanMoveKa(entry.white) : undefined}
                    >
                      {entry.white}
                    </span>
                    <span
                      className="font-semibold text-slate-700 dark:text-slate-300"
                      title={entry.black ? describeSanMoveKa(entry.black) : undefined}
                    >
                      {entry.black ?? ''}
                    </span>
                  </div>
                );
              })}
              <div ref={listEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-2 pt-0.5">
        <button
          type="button"
          onClick={onFlipBoard}
          className="w-full py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 hover:bg-emerald-50 dark:hover:bg-slate-700/70 hover:border-emerald-300 dark:hover:border-emerald-600/60 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <FlipVertical2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>დაფის შეტრიალება</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onResign}
            disabled={Boolean(gameResult)}
            className="py-2.5 px-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/80 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/60 disabled:opacity-45 disabled:cursor-not-allowed text-rose-700 dark:text-rose-300 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Flag className="w-4 h-4" />
            <span>დანებება</span>
          </button>

          <button
            type="button"
            onClick={onNewGame}
            className="py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-500/20 transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>ახალი პარტია</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
