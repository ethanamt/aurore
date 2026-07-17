import { format, formatDistanceToNow } from 'date-fns';
import { toZonedTime, fromZonedTime } from 'date-fns-tz';

export function getTimeInTimezone(timezone: string): Date {
  const now = new Date();
  return toZonedTime(now, timezone);
}

export function formatTimeInTimezone(timezone: string): string {
  const zoned = getTimeInTimezone(timezone);
  return format(zoned, 'HH:mm');
}

export function getOffsetMinutes(timezone: string): number {
  const now = new Date();
  const utc = now.getTime();
  const local = fromZonedTime(now, timezone).getTime();
  return Math.round((local - utc) / 60000);
}

export function getOffsetLabel(timezoneA: string, timezoneB: string): string {
  const offsetA = getOffsetMinutes(timezoneA);
  const offsetB = getOffsetMinutes(timezoneB);
  const diff = Math.round((offsetB - offsetA) / 60);
  const sign = diff >= 0 ? '+' : '';
  return `${sign}${diff}h`;
}

export function formatRelativeTime(date: string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function detectTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
