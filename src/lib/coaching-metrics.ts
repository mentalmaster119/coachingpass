/**
 * Pure helper functions for coaching duration, resource freshness, and session counting.
 */

export const NEW_RESOURCE_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

export function isNewResourceWithinDays(
  creationTime: number,
  nowMs: number = Date.now(),
  windowMs: number = NEW_RESOURCE_WINDOW_MS,
): boolean {
  return nowMs - creationTime <= windowMs;
}

/**
 * Calculate rounded hours (1 decimal place) from "HH:mm" start/end strings.
 * Returns null if invalid or end <= start.
 */
export function calculateHoursFromTimeRange(startTime: string, endTime: string): number | null {
  if (!startTime || !endTime) return null;
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  if ([sh, sm, eh, em].some((n) => Number.isNaN(n))) return null;
  const diffMinutes = eh * 60 + em - (sh * 60 + sm);
  if (diffMinutes <= 0) return null;
  return Math.round((diffMinutes / 60) * 10) / 10;
}

/**
 * Convert a suspected minute value (e.g. 30, 50, 60) into hours (minimum 0.5h).
 */
export function convertMinutesInputToHours(minutesInput: number): number {
  if (Number.isNaN(minutesInput) || minutesInput <= 0) return 0.5;
  return Math.max(0.5, Math.round((minutesInput / 60) * 10) / 10);
}
