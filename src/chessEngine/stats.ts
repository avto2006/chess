import type { GameStats } from '../types/chess';

const STATS_STORAGE_KEY = 'mochadake_stats_v1';

const DEFAULT_STATS: GameStats = {
  wins: 0,
  losses: 0,
  draws: 0,
};

export function loadStats(): GameStats {
  try {
    const raw = localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    const parsed = JSON.parse(raw) as Partial<GameStats>;
    return {
      wins: typeof parsed.wins === 'number' && parsed.wins >= 0 ? parsed.wins : 0,
      losses: typeof parsed.losses === 'number' && parsed.losses >= 0 ? parsed.losses : 0,
      draws: typeof parsed.draws === 'number' && parsed.draws >= 0 ? parsed.draws : 0,
    };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function saveStats(stats: GameStats): void {
  try {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage errors
  }
}

export function recordGameResult(outcome: 'win' | 'loss' | 'draw'): GameStats {
  const current = loadStats();
  const updated: GameStats = {
    wins: current.wins + (outcome === 'win' ? 1 : 0),
    losses: current.losses + (outcome === 'loss' ? 1 : 0),
    draws: current.draws + (outcome === 'draw' ? 1 : 0),
  };
  saveStats(updated);
  return updated;
}

export function resetStats(): GameStats {
  const fresh = { ...DEFAULT_STATS };
  saveStats(fresh);
  return fresh;
}
