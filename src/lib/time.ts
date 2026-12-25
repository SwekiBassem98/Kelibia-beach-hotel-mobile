import type { TimeRange } from '@/types/content';

export type OpenState = 'open' | 'closed' | 'always';

export function nowMinutes(now: Date = new Date()): number {
  return now.getHours() * 60 + now.getMinutes();
}

export function getOpenState(
  schedule?: TimeRange[],
  alwaysOpen?: boolean,
  now: Date = new Date(),
): OpenState | null {
  if (alwaysOpen) return 'always';
  if (!schedule || schedule.length === 0) return null;
  const minutes = nowMinutes(now);
  return schedule.some((range) => minutes >= range.start && minutes < range.end) ? 'open' : 'closed';
}

export function formatMinutes(total: number): string {
  const wrapped = total % 1440;
  const hours = Math.floor(wrapped / 60);
  const minutes = wrapped % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function formatSchedule(schedule: TimeRange[]): string {
  return schedule.map((range) => `${formatMinutes(range.start)} – ${formatMinutes(range.end)}`).join(' · ');
}

/** 07:00 → 420 */
export function hm(hours: number, minutes: number = 0): number {
  return hours * 60 + minutes;
}
