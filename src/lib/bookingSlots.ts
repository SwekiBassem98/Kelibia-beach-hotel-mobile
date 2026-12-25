import { bookableActivities, diningVenues } from '@/data';
import type { TimeSlot } from '@/components/requests/TimeSlotGrid';

import { todayKey } from './dates';
import { formatMinutes } from './time';

/** Minutes since midnight for HH:MM. */
export function minutesFromTime(value: string): number {
  const [hours, minutes] = value.split(':').map(Number);
  return (hours ?? 0) * 60 + (minutes ?? 0);
}

function nowMinutesOf(now: Date): number {
  return now.getHours() * 60 + now.getMinutes();
}

function isPastSlot(dateKey: string, slotMinutes: number, leadMinutes: number, now: Date): boolean {
  if (dateKey !== todayKey()) return false;
  return slotMinutes < nowMinutesOf(now) + leadMinutes;
}

/**
 * Table times derived from each venue's real schedule, limited to lunch and
 * dinner service (12:00–23:00) in 30-minute steps. Past times today are disabled.
 */
export function getReservationSlots(venueId: string, dateKey: string, now: Date = new Date()): TimeSlot[] {
  const venue = diningVenues.find((item) => item.id === venueId);
  const periods = venue?.schedule && venue.schedule.length > 0
    ? venue.schedule
    : [
        { start: 19 * 60, end: 22 * 60 },
      ];
  const times = new Set<number>();
  for (const period of periods) {
    const start = Math.max(period.start, 12 * 60);
    const end = Math.min(period.end, 23 * 60);
    for (let minute = start; minute <= end - 30; minute += 30) {
      times.add(minute);
    }
  }
  return Array.from(times)
    .sort((a, b) => a - b)
    .map((minute) => ({
      value: formatMinutes(minute),
      disabled: isPastSlot(dateKey, minute, 45, now),
    }));
}

/** Spa slots every hour from 09:00 to 18:00 (treatments end before the 20:00 close). */
export function getSpaSlots(dateKey: string, now: Date = new Date()): TimeSlot[] {
  const slots: TimeSlot[] = [];
  for (let minute = 9 * 60; minute <= 18 * 60; minute += 60) {
    slots.push({
      value: formatMinutes(minute),
      disabled: isPastSlot(dateKey, minute, 60, now),
    });
  }
  return slots;
}

/** Activity sessions from the data file; past sessions today are disabled. */
export function getActivitySlots(activityId: string, dateKey: string, now: Date = new Date()): TimeSlot[] {
  const activity = bookableActivities.find((item) => item.id === activityId);
  if (!activity) return [];
  return activity.slots.map((slot) => {
    const minute = minutesFromTime(slot);
    return {
      value: slot,
      disabled: isPastSlot(dateKey, minute, 20, now),
    };
  });
}

export function isSlotDisabled(slots: TimeSlot[], value: string | null): boolean {
  if (!value) return false;
  return Boolean(slots.find((slot) => slot.value === value)?.disabled);
}

/** Sunbed sessions available today (past sessions are disabled). */
export function getSunbedSessionAvailability(
  dateKey: string,
  now: Date = new Date(),
): Record<'morning' | 'afternoon' | 'fullDay', boolean> {
  const today = dateKey === todayKey();
  const minutes = nowMinutesOf(now);
  if (!today) return { morning: true, afternoon: true, fullDay: true };
  return {
    morning: minutes < 13 * 60,
    fullDay: minutes < 13 * 60,
    afternoon: minutes < 18 * 60,
  };
}

export function defaultDateKey(daysAhead: number = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
