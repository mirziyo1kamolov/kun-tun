import { formatInTimeZone, toZonedTime, fromZonedTime } from 'date-fns-tz';

export function localDateString(date: Date, tz: string): string {
  return formatInTimeZone(date, tz, 'yyyy-MM-dd');
}
export function localTimeString(date: Date, tz: string): string {
  return formatInTimeZone(date, tz, 'HH:mm');
}
export function zonedToUtc(dateStr: string, timeStr: string, tz: string): Date {
  return fromZonedTime(`${dateStr}T${timeStr}:00`, tz);
}
export function utcToZoned(utcMs: number, tz: string): Date {
  return toZonedTime(new Date(utcMs), tz);
}
