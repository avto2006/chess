import React from 'react';
import type { BotId } from '../types/chess';

interface BotAvatarProps {
  botId: BotId;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-9 h-9',
  md: 'w-11 h-11',
  lg: 'w-14 h-14',
};

export const BotAvatar: React.FC<BotAvatarProps> = ({
  botId,
  size = 'md',
  className = '',
}) => {
  const isNino = botId === 'nino';

  return (
    <div
      className={`${SIZE_CLASSES[size]} rounded-2xl flex items-center justify-center shrink-0 overflow-hidden border border-emerald-200 dark:border-emerald-700/60 bg-gradient-to-br ${
        isNino
          ? 'from-emerald-50 to-green-100 dark:from-emerald-950/70 dark:to-slate-800'
          : 'from-slate-50 to-emerald-100 dark:from-slate-800 dark:to-emerald-950/70'
      } ${className}`}
    >
      {isNino ? (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          {/* Hair back */}
          <path
            d="M16 32 C16 17, 48 17, 48 32 L50 47 C45 50, 19 50, 14 47 Z"
            fill="#1E293B"
          />
          {/* Shoulders */}
          <path
            d="M14 64 C16 50, 48 50, 50 64 Z"
            fill="#22C55E"
          />
          {/* Neck */}
          <rect x="27" y="42" width="10" height="10" rx="4" fill="#FDE2C8" />
          {/* Face */}
          <ellipse cx="32" cy="31" rx="11.5" ry="13" fill="#FDE2C8" />
          {/* Hair bangs */}
          <path
            d="M20 27 C22 18, 42 18, 44 27 C39 22, 26 22, 20 27 Z"
            fill="#1E293B"
          />
          {/* Eyes */}
          <circle cx="27.5" cy="31" r="1.6" fill="#0F172A" />
          <circle cx="36.5" cy="31" r="1.6" fill="#0F172A" />
          {/* Smile */}
          <path
            d="M28 36.5 Q32 40 36 36.5"
            fill="none"
            stroke="#B45309"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Subtle blush */}
          <circle cx="24" cy="34.5" r="1.8" fill="#FCA5A5" opacity="0.55" />
          <circle cx="40" cy="34.5" r="1.8" fill="#FCA5A5" opacity="0.55" />
        </svg>
      ) : (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          {/* Shoulders */}
          <path
            d="M13 64 C15 50, 49 50, 51 64 Z"
            fill="#16A34A"
          />
          {/* Collar */}
          <path d="M25 52 L32 58 L39 52" fill="#FFFFFF" opacity="0.9" />
          {/* Neck */}
          <rect x="27" y="42" width="10" height="10" rx="4" fill="#FCD7B6" />
          {/* Face */}
          <ellipse cx="32" cy="31" rx="11.5" ry="13" fill="#FCD7B6" />
          {/* Hair */}
          <path
            d="M19.5 29 C19.5 16, 44.5 16, 44.5 29 C42 22, 36 20, 32 21 C27 20, 22 23, 19.5 29 Z"
            fill="#334155"
          />
          {/* Eyes */}
          <circle cx="27.5" cy="31" r="1.6" fill="#0F172A" />
          <circle cx="36.5" cy="31" r="1.6" fill="#0F172A" />
          {/* Friendly eyebrows */}
          <path d="M25 27.5 Q27.5 26 30 27.5" fill="none" stroke="#334155" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M34 27.5 Q36.5 26 39 27.5" fill="none" stroke="#334155" strokeWidth="1.4" strokeLinecap="round" />
          {/* Smile */}
          <path
            d="M27.5 36.5 Q32 40.5 36.5 36.5"
            fill="none"
            stroke="#9A3412"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
};
