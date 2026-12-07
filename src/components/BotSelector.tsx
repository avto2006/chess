import React from 'react';
import { Clock, Play, RotateCcw, Shuffle, Sparkles, Trophy } from 'lucide-react';
import { BOT_LIST } from '../bots/profiles';
import { TIME_CONTROLS } from '../chessEngine/terminology';
import type { BotId, ColorChoice, GameStats, TimeControlId } from '../types/chess';
import { BotAvatar } from './BotAvatar';
import { ChessPiece } from './ChessPiece';

interface BotSelectorProps {
  selectedBotId: BotId;
  onSelectBot: (id: BotId) => void;
  colorChoice: ColorChoice;
  onSelectColor: (color: ColorChoice) => void;
  timeControl: TimeControlId;
  onSelectTimeControl: (tc: TimeControlId) => void;
  onStartGame: () => void;
  stats: GameStats;
  onResetStats: () => void;
}

export const BotSelector: React.FC<BotSelectorProps> = ({
  selectedBotId,
  onSelectBot,
  colorChoice,
  onSelectColor,
  timeControl,
  onSelectTimeControl,
  onStartGame,
  stats,
  onResetStats,
}) => {
  const totalGames = stats.wins + stats.losses + stats.draws;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-5">
      {/* Compact Welcome Banner */}
      <div className="rounded-2xl border border-emerald-100 dark:border-slate-800 bg-gradient-to-r from-emerald-50/90 via-white to-green-50/70 dark:from-slate-800/90 dark:via-slate-800 dark:to-emerald-950/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100/90 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ითამაშე ჭადრაკი ქართულად</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            აირჩიე მეტოქე და დაიწყე პარტია
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
            მეგობრული დამწყები ბოტები, სრული საჭადრაკო წესები და მშვიდი გარემო გასახურებლად.
          </p>
        </div>

        {/* Local Stats Card */}
        <div className="flex items-center gap-3 bg-white dark:bg-slate-900/80 border border-emerald-100 dark:border-slate-700 rounded-xl px-3.5 py-2.5 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Trophy className="w-4 h-4" />
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="text-sm sm:text-base font-extrabold text-emerald-600 dark:text-emerald-400 leading-none">
                {stats.wins}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">მოგება</div>
            </div>
            <div>
              <div className="text-sm sm:text-base font-extrabold text-slate-700 dark:text-slate-200 leading-none">
                {stats.draws}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">ყაიმი</div>
            </div>
            <div>
              <div className="text-sm sm:text-base font-extrabold text-rose-500 dark:text-rose-400 leading-none">
                {stats.losses}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">წაგება</div>
            </div>
          </div>
          {totalGames > 0 && (
            <button
              type="button"
              onClick={onResetStats}
              title="სტატისტიკის განულება"
              aria-label="სტატისტიკის განულება"
              className="ml-1 p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Setup Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Bot Selection (2 Bots) */}
        <section className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              1. აირჩიე ბოტი
            </h2>
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              დამწყები დონე • 300 რეიტინგი
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 flex-1">
            {BOT_LIST.map((bot) => {
              const isSelected = bot.id === selectedBotId;
              return (
                <button
                  key={bot.id}
                  type="button"
                  onClick={() => onSelectBot(bot.id)}
                  className={`text-left rounded-2xl p-4 border-2 transition-all cursor-pointer flex items-start gap-4 ${
                    isSelected
                      ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-50/70 dark:bg-slate-800 shadow-md shadow-emerald-500/10'
                      : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/60 hover:border-emerald-300 dark:hover:border-slate-600 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  <BotAvatar botId={bot.id} size="lg" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                          {bot.name}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300">
                          რეიტინგი: {bot.rating}
                        </span>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-500 dark:border-emerald-400 dark:bg-emerald-400'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-white dark:bg-slate-900" />
                        )}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      {bot.description}
                    </p>
                    <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 mt-2 italic">
                      „{bot.greeting}“
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Color, Time Control & Start Button */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/80 p-4 sm:p-5 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-5">
            {/* Color Choice */}
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                2. ფერის არჩევა
              </h2>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => onSelectColor('w')}
                  className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border-2 text-xs font-bold transition-all cursor-pointer ${
                    colorChoice === 'w'
                      ? 'border-emerald-500 dark:border-emerald-400 bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm'
                      : 'border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/40 text-slate-700 dark:text-slate-300 hover:border-emerald-300'
                  }`}
                >
                  <ChessPiece type="k" color="w" className="w-7 h-7" />
                  <span>თეთრები</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectColor('random')}
                  className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border-2 text-xs font-bold transition-all cursor-pointer ${
                    colorChoice === 'random'
                      ? 'border-emerald-500 dark:border-emerald-400 bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm'
                      : 'border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/40 text-slate-700 dark:text-slate-300 hover:border-emerald-300'
                  }`}
                >
                  <div className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-900/60 flex items-center justify-center text-emerald-700 dark:text-emerald-300">
                    <Shuffle className="w-4 h-4" />
                  </div>
                  <span>შემთხვევითი</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectColor('b')}
                  className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border-2 text-xs font-bold transition-all cursor-pointer ${
                    colorChoice === 'b'
                      ? 'border-emerald-500 dark:border-emerald-400 bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm'
                      : 'border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/40 text-slate-700 dark:text-slate-300 hover:border-emerald-300'
                  }`}
                >
                  <ChessPiece type="k" color="b" className="w-7 h-7" />
                  <span>შავები</span>
                </button>
              </div>
            </div>

            {/* Time Control */}
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>3. დროის კონტროლი</span>
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {TIME_CONTROLS.map((tc) => {
                  const active = tc.id === timeControl;
                  return (
                    <button
                      key={tc.id}
                      type="button"
                      onClick={() => onSelectTimeControl(tc.id)}
                      className={`p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-slate-900 dark:text-white shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/40 text-slate-700 dark:text-slate-300 hover:border-emerald-300'
                      }`}
                    >
                      <div className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                        {tc.label}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-tight">
                        {tc.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Start Game CTA */}
          <button
            type="button"
            onClick={onStartGame}
            className="w-full py-3.5 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-600 active:scale-[0.99] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-extrabold text-base shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>თამაშის დაწყება</span>
          </button>
        </section>
      </div>
    </div>
  );
};
