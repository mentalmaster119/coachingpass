import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  summarizeCoachingSessions,
  evaluateCompletionStatus,
  type CoachingSessionLike,
} from "../src/lib/coaching-metrics.ts";

describe("coaching-workflow end-to-end state transitions", () => {
  it("excludes drafts from submitted totalCount and counts approved sessions per session (건당)", () => {
    const logs: CoachingSessionLike[] = [
      { coachingType: "individual", approvalStatus: "draft", durationMinutes: 90 },
      { coachingType: "individual", approvalStatus: "pending", durationMinutes: 60, ncpClientCategory: "athlete" },
      { coachingType: "individual", approvalStatus: "approved", durationMinutes: 120, ncpClientCategory: "athlete" },
      { coachingType: "group", approvalStatus: "approved", durationMinutes: 90, ncpClientCategory: "general" },
      { coachingType: "mentor", approvalStatus: "rejected", durationMinutes: 60 },
    ];

    const summary = summarizeCoachingSessions(logs);
    assert.equal(summary.draftCount, 1);
    assert.equal(summary.totalCount, 4);
    assert.equal(summary.approvedSessionCount, 2);
    assert.equal(summary.individualCount, 1);
    assert.equal(summary.groupCount, 1);
    assert.equal(summary.athleteClientCount, 1);
    assert.equal(summary.pendingCount, 1);
    assert.equal(summary.rejectedCount, 1);
    assert.equal(summary.approvedHours, 3.5);
  });

  it("simulates draft -> submit -> batch approve -> completion & certification eligibility", () => {
    const sessions: CoachingSessionLike[] = Array.from({ length: 14 }, (_, idx) => ({
      coachingType: "individual",
      approvalStatus: "approved",
      durationMinutes: 60,
      ncpClientCategory: idx < 7 ? "athlete" : "general",
    }));

    // Coach saves a draft first
    sessions.push({
      coachingType: "individual",
      approvalStatus: "draft",
      durationMinutes: 50,
      ncpClientCategory: "athlete",
    });

    let summary = summarizeCoachingSessions(sessions);
    let status = evaluateCompletionStatus({
      approvedSessionCount: summary.approvedSessionCount,
      attendanceRate: 85,
      athleteClientCount: summary.athleteClientCount,
    });
    assert.equal(status.isCompletionMet, false);
    assert.equal(status.remainingForCompletion, 1);

    // Coach submits draft -> pending
    sessions[14].approvalStatus = "pending";
    summary = summarizeCoachingSessions(sessions);
    assert.equal(summary.draftCount, 0);
    assert.equal(summary.pendingCount, 1);

    // Admin batch-approves pending sessions
    for (const s of sessions) {
      if (s.approvalStatus === "pending") {
        s.approvalStatus = "approved";
      }
    }

    summary = summarizeCoachingSessions(sessions);
    status = evaluateCompletionStatus({
      approvedSessionCount: summary.approvedSessionCount,
      attendanceRate: 85,
      athleteClientCount: summary.athleteClientCount,
    });
    assert.equal(summary.approvedSessionCount, 15);
    assert.equal(summary.athleteClientCount, 8);
    assert.equal(status.isCompletionMet, true);
    assert.equal(status.isCertCoachingMet, false);
    assert.equal(status.remainingForCert, 5);
  });
});
