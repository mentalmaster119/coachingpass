export interface LogPrescription {
  dimension: string;
  guideClause: string;
  advice: string;
}

export interface LogScore {
  completeness: number; // 완결성 (20)
  specificity: number; // 구체성 (20)
  processTracking: number; // 과정추적 (20)
  selfReflection: number; // 자기성찰 (20)
  learningTransfer: number; // 학습전이 (20)
  total: number; // 총점 (100)
  prescriptions?: LogPrescription[];
}

export interface UnifiedPracticeLog {
  id: string;
  sourceType: "coaching" | "bcp" | "mentor" | "sv";
  typeLabel: string;
  date: string;
  topic: string;
  partner?: string;
  durationMinutes: number;
  coachingGoal?: string;
  coachingContent?: string;
  clientInsight?: string;
  coachReflection?: string;
  actionPlan?: string;
}

const STOP_WORDS = new Set([
  "코칭",
  "고객",
  "코치",
  "세션",
  "진행",
  "목표",
  "내용",
  "대한",
  "위해",
  "통해",
  "하고",
  "했다",
  "있는",
  "없는",
  "하는",
  "것을",
  "으로",
  "에서",
]);

function extractMeaningfulTerms(text?: string): string[] {
  if (!text) return [];
  return Array.from(
    new Set(
      text
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .split(/\s+/)
        .map((w) => w.trim())
        .filter((w) => w.length >= 2 && !STOP_WORDS.has(w)),
    ),
  );
}

function countSentences(text?: string): number {
  if (!text) return 0;
  return text
    .split(/[.!?\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 6).length;
}

function hasSubstantiveQuote(text: string): boolean {
  return /["“'][^"”']{4,}["”']/.test(text);
}

export function evaluateLog(log: UnifiedPracticeLog): LogScore {
  const goalText = (log.coachingGoal || "").trim();
  const contentText = (log.coachingContent || "").trim();
  const insightText = (log.clientInsight || "").trim();
  const reflectionText = (log.coachReflection || "").trim();
  const actionPlanText = (log.actionPlan || "").trim();
  const fullText = `${contentText} ${insightText} ${reflectionText} ${actionPlanText}`;

  // 1. 완결성 (Completeness, 20점 만점)
  const fields = [
    goalText.length >= 4,
    contentText.length >= 15,
    insightText.length >= 6,
    reflectionText.length >= 10,
    actionPlanText.length >= 6,
  ];
  const filledCount = fields.filter(Boolean).length;
  let completeness =
    filledCount === 5
      ? 18
      : filledCount === 4
      ? 15
      : filledCount === 3
      ? 11
      : filledCount === 2
      ? 8
      : 5;

  const totalLength =
    goalText.length +
    contentText.length +
    insightText.length +
    reflectionText.length +
    actionPlanText.length;

  if (filledCount === 5 && totalLength >= 320) completeness += 2;
  else if (totalLength >= 200 && completeness < 19) completeness += 1;
  if (totalLength < 60 && completeness > 8) completeness -= 2;
  completeness = Math.min(20, Math.max(4, completeness));

  // 2. 구체성 (Specificity, 20점 만점)
  // 단순 도구 키워드 나열을 방지하기 위해 서술 문장 수, 실질 대화 인용, 수치/장면 맥락을 함께 평가
  let specificity = 10;
  const toolKeywords = [
    "포스트잇", "타임라인", "VAK", "시각화", "심상", "루틴", "호흡", "이완",
    "자기대화", "스케일링", "척도", "감정카드", "9F", "HPPC", "TL", "HI",
    "질문", "GROW", "피드백", "마인드", "스마트", "신체화", "앵커링", "의자기법", "3F",
  ];
  const matchedTools = toolKeywords.filter((k) => fullText.includes(k));
  const contentSentences = countSentences(contentText);

  if (matchedTools.length >= 2 && contentSentences >= 2) specificity += 3;
  else if (matchedTools.length >= 1) specificity += 1;

  if (hasSubstantiveQuote(fullText)) {
    specificity += 3;
  } else if (fullText.includes('"') || fullText.includes("'") || fullText.includes("“")) {
    specificity += 1;
  }

  if (/\d+분|\d+점|\d+회|\d+초/.test(fullText)) {
    specificity += 2;
  }
  if (contentText.length >= 140 && contentSentences >= 3) {
    specificity += 2;
  } else if (contentText.length >= 80) {
    specificity += 1;
  }

  const vaguePhrases = ["열심히 했다", "잘 진행되었다", "좋았다", "별 문제 없"];
  if (vaguePhrases.some((p) => contentText.includes(p)) && contentSentences <= 1) {
    specificity -= 2;
  }
  specificity = Math.min(20, Math.max(6, specificity));

  // 3. 과정추적 (Process Tracking, 20점 만점)
  // [목표 ↔ 내용 ↔ 고객통찰] 유기적 연결성과 4단계 인과 흐름 검증
  let processTracking = 10;
  const processKeywords = ["목표", "탐색", "현실", "대안", "실행", "시작", "마무리", "합의", "선택"];
  const matchedProcess = processKeywords.filter((k) => fullText.includes(k));
  if (matchedProcess.length >= 4) processTracking += 3;
  else if (matchedProcess.length >= 2) processTracking += 1;

  const causalKeywords = ["때문에", "하여", "질문하자", "답변", "반응", "발견", "이끌", "동의", "전환", "깨달"];
  const matchedCausal = causalKeywords.filter((k) => fullText.includes(k));
  if (matchedCausal.length >= 3) processTracking += 3;
  else if (matchedCausal.length >= 1) processTracking += 1;

  // Cross-field continuity: 목표/주제의 핵심어가 코칭 내용 및 고객 통찰로 이어지는지 확인
  const goalTerms = extractMeaningfulTerms(`${log.topic || ""} ${goalText}`);
  const downstreamText = `${contentText} ${insightText}`;
  const linkedGoalTerms = goalTerms.filter((t) => downstreamText.includes(t));
  const hasGoalContinuity = goalTerms.length > 0 && linkedGoalTerms.length >= 1;
  if (hasGoalContinuity && insightText.length >= 12) {
    processTracking += 3;
  } else if (hasGoalContinuity) {
    processTracking += 1;
  }

  if (fullText.includes("욕심이 많다") || fullText.includes("문제를 모른다") || fullText.includes("지시했다")) {
    processTracking -= 2;
  }
  processTracking = Math.min(20, Math.max(6, processTracking));

  // 4. 자기성찰 (Self-Reflection, 20점 만점)
  let selfReflection = 10;
  const metaKeywords = [
    "내가", "나의", "서둘렀", "조급", "기다리지", "놓쳤", "부족했", "성급",
    "개입", "의식하여", "반성", "배운 점", "답을 주려", "기다려주", "머무르지",
    "에고", "인식하게", "흉내", "어려웠다", "실수", "침묵", "경청",
  ];
  const matchedMeta = metaKeywords.filter((k) => reflectionText.includes(k));
  const reflectionSentences = countSentences(reflectionText);

  if (matchedMeta.length >= 4 && reflectionSentences >= 2) selfReflection += 7;
  else if (matchedMeta.length >= 2) selfReflection += 4;
  else if (matchedMeta.length >= 1) selfReflection += 2;

  if (reflectionText.length >= 80 && reflectionSentences >= 2) {
    selfReflection += 2;
  }

  if (reflectionText.includes("코칭은 참 좋다") || reflectionText.includes("좋은 도구다")) {
    selfReflection -= 2;
  }
  if (reflectionText.length < 10) {
    selfReflection = 6;
  }
  selfReflection = Math.min(20, Math.max(6, selfReflection));

  // 5. 학습전이 (Learning Transfer, 20점 만점)
  // 코치 행동규칙(5-2) 수립 여부 + 자기성찰에서 도출한 개선 포인트가 다음 계획으로 이어지는지 검증
  let learningTransfer = 8;
  const coachActionKeywords = [
    "다음에는", "다음 세션", "질문하겠다", "기다리겠다", "경청하겠다",
    "시도하겠다", "의식하겠다", "적용하겠다", "코치로서", "연습하겠다",
    "멈춤", "체크하겠다", "준비하겠다", "기다려", "초 세기",
  ];
  const clientActionKeywords = ["고객이", "선수가", "매일 연습", "훈련", "루틴 수행", "경기 준비"];

  const isCoachAction = coachActionKeywords.some((k) => actionPlanText.includes(k));
  const isClientAction = clientActionKeywords.some((k) => actionPlanText.includes(k));

  const reflectionTerms = extractMeaningfulTerms(reflectionText);
  const reflectionToActionLinked =
    reflectionTerms.length > 0 && reflectionTerms.some((t) => actionPlanText.includes(t));

  if (actionPlanText.length < 6) {
    learningTransfer = 6;
  } else if (isCoachAction && !isClientAction) {
    learningTransfer = reflectionToActionLinked ? 20 : 17;
  } else if (isCoachAction && isClientAction) {
    learningTransfer = reflectionToActionLinked ? 16 : 14;
  } else if (isClientAction) {
    learningTransfer = 10;
  } else {
    learningTransfer = reflectionToActionLinked ? 14 : 12;
  }
  learningTransfer = Math.min(20, Math.max(5, learningTransfer));

  const total = completeness + specificity + processTracking + selfReflection + learningTransfer;

  // ── Data-grounded MCCI Prescriptions ──
  const prescriptions: LogPrescription[] = [];
  if (completeness < 17) {
    const missingNames = [
      !fields[0] ? "목표" : null,
      !fields[1] ? "코칭 내용" : null,
      !fields[2] ? "고객 통찰" : null,
      !fields[3] ? "코치 성찰" : null,
      !fields[4] ? "다음 적용계획" : null,
    ].filter(Boolean);
    prescriptions.push({
      dimension: "완결성",
      guideClause: "가이드 5대 항목 연결성",
      advice:
        missingNames.length > 0
          ? `보완 필요 항목(${missingNames.join(", ")})을 채워 5대 항목의 완결성을 높이세요.`
          : "각 항목의 서술 분량을 조금 더 충실하게 보완해 보세요(총 200자 이상 권장).",
    });
  }
  if (specificity < 15) {
    prescriptions.push({
      dimension: "구체성",
      guideClause: "가이드 2번 코칭 내용",
      advice: !hasSubstantiveQuote(fullText)
        ? "고객의 실제 발화를 큰따옴표(\" \")로 인용하고, 사용한 도구의 선택 이유와 시간·수치를 함께 기록하세요."
        : "단순 요약보다 코치의 질문과 고객의 반응 장면을 2~3문장 이상 구체적으로 묘사하세요.",
    });
  }
  if (processTracking < 15) {
    prescriptions.push({
      dimension: "과정추적",
      guideClause: "가이드 2번 4단계 구조화",
      advice: !hasGoalContinuity
        ? "설정한 코칭 목표와 주제 키워드가 코칭 과정 및 고객 통찰까지 일관되게 연결되도록 흐름을 정리하세요."
        : "[고객 상태 ➔ 탐색 ➔ 개입 ➔ 고객 반응 및 변화] 4단계 인과 연결어를 사용해 과정을 구조화하세요.",
    });
  }
  if (selfReflection < 15) {
    prescriptions.push({
      dimension: "자기성찰",
      guideClause: "가이드 4번 코치 성찰 및 배움",
      advice: "고객 평가나 단순 소감 대신 코치 자신의 수행(서두름, 침묵 대기, 질문 습관, 에고 등)을 메타인지적으로 성찰해 보세요.",
    });
  }
  if (learningTransfer < 15) {
    prescriptions.push({
      dimension: "학습전이",
      guideClause: "가이드 5-2 코치 다음 실습 적용계획",
      advice:
        isClientAction && !isCoachAction
          ? "고객의 훈련/과제(5-1)만 적혀 있습니다. 코치 자신이 다음 세션에서 실천할 행동 규칙(5-2)을 분리해 작성하세요."
          : !reflectionToActionLinked
          ? "자기성찰에서 발견한 보완점을 '다음 세션에서는 ~하겠다' 형태의 코치 행동 규칙(5-2)으로 직접 연결해 보세요."
          : "코치 본인의 다음 실습 행동 규칙(Action Rule)을 더 구체적인 실행 문장으로 다듬어 보세요.",
    });
  }

  return {
    completeness,
    specificity,
    processTracking,
    selfReflection,
    learningTransfer,
    total,
    prescriptions,
  };
}
