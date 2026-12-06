import type { TimeElapsed } from '../types/date.types';

export function calculateElapsedTime(startIso: string, nowMs: number = Date.now()): TimeElapsed {
  const start = new Date(startIso).getTime();
  const safeStart = Number.isNaN(start) ? nowMs : start;
  const diff = Math.max(0, nowMs - safeStart);

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds };
}

export function calculateDaysTogether(startIso: string, nowMs: number = Date.now()): number {
  const start = new Date(startIso).getTime();
  if (Number.isNaN(start)) return 0;
  return Math.max(1, Math.floor((nowMs - start) / (1000 * 60 * 60 * 24)));
}
