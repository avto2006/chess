import React from 'react';
import { BookOpen, Moon, Puzzle, Sun, Swords, Trophy, Volume2, VolumeX } from 'lucide-react';
import { useTheme } from '../theme/ThemeContext';
import type { AppSection, GameStats } from '../types/chess';

interface HeaderProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  stats: GameStats;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onLogoClick?: () => void;
}

const NAV_ITEMS: { id: AppSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'play', label: 'თამაში', icon: Swords },
  { id: 'puzzles', label: 'ფაზლები', icon: Puzzle },
  { id: 'learn', label: 'სწავლება', icon: BookOpen },
];

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  onSelectSection,
  stats,
  soundEnabled,
  onToggleSound,
  onLogoClick,
}) => {
  const { theme, toggleTheme } = useTheme();
  const totalGames = stats.wins + stats.losses + stats.draws;

  return (
    <header className="sticky top-0 z-30 w-full border-b border-emerald-100/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-2.5 group text-left cursor-pointer shrink-0"
          title="მთავარ ეკრანზე გადასვლა"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center shadow-sm shadow-emerald-500/20 group-hover:scale-[1.03] transition-transform">
            <svg
              viewBox="0 0 32 32"
              className="w-5 h-5 sm:w-6 sm:h-6 text-white fill-current"
              aria-hidden="true"
            >
              <path d="M16 4c-.9 0-1.6.7-1.6 1.6 0 .4.1.7.3 1l-.9 1.6c-2.5.7-4.3 2.9-4.3 5.6 0 1.8.8 3.4 2.1 4.4L9.5 23h13l-2.1-4.8c1.3-1 2.1-2.6 2.1-4.4 0-2.7-1.8-4.9-4.3-5.6l-.9-1.6c.2-.3.3-.6.3-1C17.6 4.7 16.9 4 16 4zm-8 20.5c-.6 0-1 .4-1 1v1.5c0 .6.4 1 1 1h16c.6 0 1-.4 1-1v-1.5c0-.6-.4-1-1-1H8z" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
              მოჭადრაკე
            </span>
            <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mt-0.5 hidden lg:block">
              ქართული საჭადრაკო პლატფორმა
            </span>
          </div>
        </button>

        {/* Desktop Center Navigation */}
        <nav
          aria-label="მთავარი ნავიგაცია"
          className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSection(id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-500 text-white dark:text-slate-950 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-700/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Compact Stats Pill */}
          <div
            className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50/80 dark:bg-slate-800/90 border border-emerald-100 dark:border-slate-700/80 text-xs font-semibold"
            title="პირადი სტატისტიკა"
          >
            <Trophy className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-emerald-700 dark:text-emerald-400">
              {stats.wins} მოგება
            </span>
            <span className="text-slate-300 dark:text-slate-600">•</span>
            <span className="text-slate-600 dark:text-slate-300">
              {stats.draws} ყაიმი
            </span>
            <span className="text-slate-300 dark:text-slate-600">•</span>
            <span className="text-rose-600 dark:text-rose-400">
              {stats.losses} წაგება
            </span>
            {totalGames === 0 && <span className="sr-only">სულ 0 პარტია</span>}
          </div>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'ხმის გამორთვა' : 'ხმის ჩართვა'}
            title={soundEnabled ? 'ხმოვანი ეფექტები: ჩართული' : 'ხმოვანი ეფექტები: გამორთული'}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-700/80 hover:border-emerald-300 dark:hover:border-emerald-600/60 transition-colors cursor-pointer text-xs font-semibold"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400 dark:text-slate-500" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? 'ხმა' : 'უხმო'}</span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'მუქ რეჟიმზე გადართვა' : 'ღია რეჟიმზე გადართვა'}
            title={theme === 'light' ? 'მუქი რეჟიმი' : 'ღია რეჟიმი'}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-700/80 hover:border-emerald-300 dark:hover:border-emerald-600/60 transition-colors cursor-pointer text-xs font-semibold"
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-4 h-4 text-slate-700" />
                <span className="hidden sm:inline">მუქი</span>
              </>
            ) : (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">ღია</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Row */}
      <nav
        aria-label="მობილური ნავიგაცია"
        className="md:hidden border-t border-slate-100 dark:border-slate-800 px-3 py-1.5 grid grid-cols-3 gap-1.5 bg-slate-50/70 dark:bg-slate-900/70"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectSection(id)}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? 'bg-emerald-500 text-white dark:text-slate-950 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
};
