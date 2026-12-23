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

export type CoachingSessionLike = {
  coachingType: "individual" | "group" | "team" | "buddy" | "mentor" | "sv";
  approvalStatus: "draft" | "pending" | "approved" | "rejected";
  durationMinutes: number;
  ncpClientCategory?: "athlete" | "general";
};

/**
 * Summarize coaching sessions per session count (건당) and hours, excluding drafts from totalCount.
 */
export function summarizeCoachingSessions(logs: CoachingSessionLike[]) {
  const submittedLogs = logs.filter((l) => l.approvalStatus !== "draft");
  const approvedLogs = logs.filter((l) => l.approvalStatus === "approved");

  const approvedHours = approvedLogs.reduce((sum, l) => sum + l.durationMinutes, 0) / 60;
  const individualLogs = approvedLogs.filter((l) => l.coachingType === "individual");
  const groupLogs = approvedLogs.filter((l) => l.coachingType === "group");

  return {
    totalCount: submittedLogs.length,
    approvedSessionCount: approvedLogs.length,
    pendingCount: logs.filter((l) => l.approvalStatus === "pending").length,
    rejectedCount: logs.filter((l) => l.approvalStatus === "rejected").length,
    draftCount: logs.filter((l) => l.approvalStatus === "draft").length,
    individualCount: individualLogs.length,
    groupCount: groupLogs.length,
    athleteClientCount: approvedLogs.filter((l) => l.ncpClientCategory === "athlete").length,
    approvedHours,
  };
}

export function evaluateCompletionStatus(params: {
  approvedSessionCount: number;
  attendanceRate: number;
  athleteClientCount: number;
}) {
  const attendanceMet = params.attendanceRate >= 80;
  const completionCoachingMet = params.approvedSessionCount >= 15;
  const certCoachingMet = params.approvedSessionCount >= 20;
  const athleteMet = params.athleteClientCount >= 8;

  return {
    attendanceMet,
    isCompletionMet: attendanceMet && completionCoachingMet,
    isCertCoachingMet: certCoachingMet && athleteMet,
    remainingForCompletion: Math.max(0, 15 - params.approvedSessionCount),
    remainingForCert: Math.max(0, 20 - params.approvedSessionCount),
  };
}
