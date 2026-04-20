import { format, formatDistanceToNow, differenceInDays, isPast, isFuture } from 'date-fns';

/**
 * Format an ISO date string to a readable format.
 * e.g. "2026-06-15" → "Jun 15, 2026"
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  try {
    return format(new Date(dateStr), 'MMM d, yyyy');
  } catch { return dateStr; }
}

/**
 * Format a date range.
 * e.g. "Jun 15 – Jun 22, 2026"
 */
export function formatDateRange(startStr, endStr) {
  if (!startStr || !endStr) return '';
  try {
    const start = new Date(startStr);
    const end   = new Date(endStr);
    const sMonth = format(start, 'MMM d');
    const eMonth = format(end,   'MMM d, yyyy');
    return `${sMonth} – ${eMonth}`;
  } catch { return ''; }
}

/**
 * Number of trip days (inclusive).
 */
export function tripDuration(startStr, endStr) {
  if (!startStr || !endStr) return 0;
  const d = differenceInDays(new Date(endStr), new Date(startStr));
  return d + 1;
}

/**
 * Days until a future date, from now.
 */
export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const d = differenceInDays(new Date(dateStr), new Date());
  return d < 0 ? null : d;
}

/**
 * Human-readable distance: "3 days ago", "in 2 weeks".
 */
export function timeFromNow(dateStr) {
  if (!dateStr) return '';
  try {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
  } catch { return ''; }
}

/**
 * Auto-detect trip status from start/end dates.
 */
export function computeTripStatus(startStr, endStr, overrideStatus) {
  if (overrideStatus) return overrideStatus;
  if (!startStr || !endStr) return 'planning';
  const now   = new Date();
  const start = new Date(startStr);
  const end   = new Date(endStr);
  if (now < start) return 'upcoming';
  if (now > end)   return 'completed';
  return 'ongoing';
}

/**
 * Countdown pieces {days, hours, minutes, seconds} from now to targetDate.
 */
export function getCountdown(dateStr) {
  if (!dateStr) return null;
  const target = new Date(dateStr).getTime();
  const now    = Date.now();
  const diff   = target - now;
  if (diff <= 0) return null;

  const days    = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours   = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  return { days, hours, minutes, seconds };
}

/**
 * Today's date as "YYYY-MM-DD" string (for date inputs).
 */
export function todayISO() {
  return new Date().toISOString().split('T')[0];
}
