import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { evaluateLog } from "../convex/coachingQualityScorer.ts";

describe("coachingQualityScorer", () => {
  it("rewards organically linked Group 1 coaching report with high score and minimal prescriptions", () => {
    const score = evaluateLog({
      id: "log-good",
      sourceType: "coaching",
      typeLabel: "개인 코칭",
      date: "2026-12-20",
      topic: "시합 전 불안 조절",
      durationMinutes: 60,
      coachingGoal: "시합 직전 호흡 루틴으로 불안 수치를 7점에서 4점 이하로 낮추기",
      coachingContent:
        "목표 합의를 마친 뒤 시합 불안이 올라오는 순간을 탐색했다. VAK 감각과 호흡 루틴을 적용해 10분간 연습하자 고객이 '어깨 힘이 빠지고 시야가 넓어졌어요'라고 반응하며 대안을 스스로 선택했다.",
      clientInsight:
        "시합 불안 때문에 서두르지 않고 호흡 루틴으로 현재에 머무르면 집중력이 돌아온다는 점을 발견했다.",
      coachReflection:
        "초반에 내가 서둘렀고 질문을 던진 뒤 침묵을 충분히 기다리지 못한 점이 아쉬웠다. 에고를 내려놓고 경청의 필요성을 배웠다.",
      actionPlan:
        "다음 세션에서는 질문을 던진 뒤 조급함을 내려놓고 침묵을 3초 기다리겠다.",
    });

    assert.ok(score.total >= 85, `Expected Group 1 score >= 85, got ${score.total}`);
    assert.equal(score.learningTransfer, 20);
    assert.equal(score.prescriptions?.length, 0);
  });

  it("detects superficial keyword-stuffing and client-only action plans", () => {
    const score = evaluateLog({
      id: "log-weak",
      sourceType: "coaching",
      typeLabel: "개인 코칭",
      date: "2026-12-20",
      topic: "자신감 향상",
      durationMinutes: 60,
      coachingGoal: "자신감 향상",
      coachingContent: "포스트잇, VAK, 타임라인으로 열심히 했다.",
      clientInsight: "잘 진행되었다.",
      coachReflection: "코칭은 참 좋다.",
      actionPlan: "선수가 매일 연습과 루틴 수행하기",
    });

    assert.ok(score.total < 65, `Expected Group 3 score < 65, got ${score.total}`);
    assert.ok((score.prescriptions?.length ?? 0) >= 4);
    assert.ok(
      score.prescriptions?.some((p) => p.dimension === "학습전이" && p.advice.includes("5-1")),
    );
  });
});
