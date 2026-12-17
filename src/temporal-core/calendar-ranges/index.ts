import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { toZonedTime, fromZonedTime } from 'date-fns-tz';

export function dayRangeUtc(date: Date, tz: string) {
  const z = toZonedTime(date, tz);
  return { start: fromZonedTime(startOfDay(z), tz), end: fromZonedTime(endOfDay(z), tz) };
}
export function weekRangeUtc(date: Date, tz: string, weekStartsOn: 0 | 1 = 1) {
  const z = toZonedTime(date, tz);
  return { start: fromZonedTime(startOfWeek(z, { weekStartsOn }), tz), end: fromZonedTime(endOfWeek(z, { weekStartsOn }), tz) };
}
export function monthRangeUtc(date: Date, tz: string) {
  const z = toZonedTime(date, tz);
  return { start: fromZonedTime(startOfMonth(z), tz), end: fromZonedTime(endOfMonth(z), tz) };
}
