/** The next Friday at 19:00 local time, strictly after `now`. Stands in for a drop's release time. */
export function nextDrop(now: Date): Date {
  const d = new Date(now);
  d.setHours(19, 0, 0, 0);
  const daysAhead = (5 - d.getDay() + 7) % 7;
  d.setDate(d.getDate() + daysAhead);
  if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 7);
  return d;
}

export type Remaining = { days: number; hours: number; minutes: number; seconds: number; live: boolean };

export function remaining(target: Date, now: Date): Remaining {
  const ms = target.getTime() - now.getTime();
  if (ms <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, live: true };
  const s = Math.floor(ms / 1000);
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60, live: false };
}

export const two = (n: number) => String(n).padStart(2, '0');
