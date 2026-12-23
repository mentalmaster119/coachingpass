import { Trophy, Target, Layers, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { TabsContent } from "@/components/ui/tabs.tsx";

type Props = {
  groupLevels: any[] | undefined;
  currentGroup: { groupNumber: number; name: string; badgeColor: string };
  currentTotalScore: number;
};

export default function CoachingQualityLevelsTab({
  groupLevels,
  currentGroup,
  currentTotalScore,
}: Props) {
  return (
    <TabsContent value="levels" className="mt-6 space-y-6">
      <Card className="border-2 border-emerald-200 dark:border-emerald-900/60 shadow-md bg-gradient-to-br from-emerald-50/50 via-card to-indigo-50/30 dark:from-emerald-950/20 dark:via-card dark:to-indigo-950/20">
        <CardHeader className="pb-3 border-b">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-emerald-600" />
                <CardTitle className="text-base md:text-lg font-black text-foreground">
                  MCCI 코칭실습 리포트 3개 그룹 수준 체계표
                </CardTitle>
              </div>
              <CardDescription className="text-xs">
                코치가 작성한 실습일지의 5대 항목 품질 점수에 따라 3개 그룹으로 분류되며, 수퍼비전 활용도와 성장 로드맵을 정의합니다.
              </CardDescription>
            </div>

            <Badge variant="outline" className={`text-xs px-3 py-1 font-bold ${currentGroup.badgeColor}`}>
              현재 나의 위치: {currentGroup.name} ({currentTotalScore}점)
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          {/* 3 Group Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(groupLevels || []).map((lvl: any) => {
              const isCurrent = currentGroup.groupNumber === lvl.groupNumber;
              return (
                <div
                  key={lvl.groupNumber}
                  className={`rounded-2xl border-2 p-5 space-y-3 relative transition-all ${
                    isCurrent
                      ? "border-purple-500 shadow-md ring-2 ring-purple-400/40 bg-card"
                      : `${lvl.borderColor} ${lvl.bgLight} bg-card/60`
                  }`}
                >
                  {isCurrent && (
                    <div className="absolute -top-3 right-4 bg-purple-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-sm flex items-center gap-1 animate-pulse">
                      <span>📍 현재 나의 수준</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className={`text-xs font-bold px-2 py-0.5 ${lvl.badgeColor}`}>
                      {lvl.name} ({lvl.scoreRange})
                    </Badge>
                    <span className="text-xs font-black text-foreground">{lvl.scoreRange}</span>
                  </div>

                  <div>
                    <h3 className="font-bold text-foreground text-sm leading-snug">{lvl.label}</h3>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {lvl.description}
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t text-xs">
                    <span className="font-semibold text-foreground block text-[11px]">
                      📌 주요 리포트 특징:
                    </span>
                    <ul className="space-y-1 pl-4 list-disc text-muted-foreground text-[11px]">
                      {lvl.characteristics.map((c: string, idx: number) => (
                        <li key={idx} className="leading-relaxed">{c}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2 border-t text-xs space-y-1 bg-card/60 p-2.5 rounded-lg border">
                    <span className="font-bold text-foreground text-[11px] block flex items-center gap-1">
                      <Target className="w-3.5 h-3.5 text-purple-600" />
                      도약 및 유지 처방:
                    </span>
                    <p className="text-muted-foreground text-[11px] leading-relaxed">
                      {lvl.prescription}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 5-Dimension Comparison Matrix Table */}
          <Card className="border shadow-none">
            <CardHeader className="py-3 px-4 bg-muted/40 border-b">
              <CardTitle className="text-xs md:text-sm font-bold flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-600" />
                수퍼비전 5대 항목별 그룹 수준 비교표
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 text-xs overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b bg-muted/20 text-[11px] text-muted-foreground">
                    <th className="p-3 w-1/5 font-semibold">평가 항목</th>
                    <th className="p-3 w-1/4 font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50/30">
                      1그룹 (80점 이상 · 우수 표준)
                    </th>
                    <th className="p-3 w-1/4 font-semibold text-amber-800 dark:text-amber-300 bg-amber-50/30">
                      2그룹 (65~79점 · 보완 필요)
                    </th>
                    <th className="p-3 w-1/4 font-semibold text-rose-800 dark:text-rose-300 bg-rose-50/30">
                      3그룹 (64점 이하 · 훈련 필요)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y text-[11px]">
                  <tr>
                    <td className="p-3 font-semibold text-foreground bg-muted/10">1. 완결성 (20점)</td>
                    <td className="p-3 text-muted-foreground bg-emerald-50/10">
                      5대 항목 누락 없이 전 회차에 걸쳐 균일하고 충실하게 작성
                    </td>
                    <td className="p-3 text-muted-foreground bg-amber-50/10">
                      작성한 부분의 질은 높으나 일부 사례에서 미기재 항목 발생
                    </td>
                    <td className="p-3 text-muted-foreground bg-rose-50/10">
                      미기재 항목이 많아 포트폴리오의 일관성과 신뢰도가 낮음
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-foreground bg-muted/10">2. 구체성 (20점)</td>
                    <td className="p-3 text-muted-foreground bg-emerald-50/10">
                      포스트잇, VAK 등 도구 선택 이유, 대화 인용(" "), 시간/수치 묘사
                    </td>
                    <td className="p-3 text-muted-foreground bg-amber-50/10">
                      현장 경험은 솔직하나 도구 사용 맥락이나 고객 반응 묘사 부족
                    </td>
                    <td className="p-3 text-muted-foreground bg-rose-50/10">
                      단순 도구 명칭만 나열하거나 지나치게 축약되어 맥락 파악 불가
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-foreground bg-muted/10">3. 과정추적 (20점)</td>
                    <td className="p-3 text-muted-foreground bg-emerald-50/10">
                      [상태 ➔ 탐색 ➔ 개입 ➔ 반응] 4단계 인과 흐름이 선명하게 연결
                    </td>
                    <td className="p-3 text-muted-foreground bg-amber-50/10">
                      진행 과정은 보이나 고객 반응과 코치 개입의 인과적 구분이 약함
                    </td>
                    <td className="p-3 text-muted-foreground bg-rose-50/10">
                      코치의 주관적 판단/지시와 고객 발견이 혼재되어 상호작용 불명확
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-foreground bg-muted/10">4. 자기성찰 (20점)</td>
                    <td className="p-3 text-muted-foreground bg-emerald-50/10">
                      서두름, 조급함, 침묵 대기 여부, 에고를 정직하게 직시하는 메타인지
                    </td>
                    <td className="p-3 text-muted-foreground bg-amber-50/10">
                      솔직성은 우수하나 단순 감상이나 고객 분석으로 이동하는 경향
                    </td>
                    <td className="p-3 text-muted-foreground bg-rose-50/10">
                      단순 소감("코칭은 좋다")에 그치거나 세션 어려움을 고객 탓으로 돌림
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-foreground bg-muted/10">5. 학습전이 (20점)</td>
                    <td className="p-3 text-muted-foreground bg-emerald-50/10">
                      5-1(고객 과제)과 5-2(코치 행동규칙 Action Rules)를 명확히 분리
                    </td>
                    <td className="p-3 text-muted-foreground bg-amber-50/10">
                      고객 과제만 적고 코치 자신의 다음 실습 개입 규칙이 일부 누락됨
                    </td>
                    <td className="p-3 text-muted-foreground bg-rose-50/10">
                      다음 적용계획이 미기재되었거나 막연한 결심에 그쳐 실행력 부족
                    </td>
                  </tr>
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Roadmap */}
          <div className="rounded-xl border p-4 bg-muted/30 space-y-3">
            <span className="font-bold text-foreground text-xs md:text-sm flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-purple-600" />
              그룹 단계별 도약 전략 (Roadmap to Group 1)
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg border bg-card space-y-1">
                <span className="font-bold text-amber-700 block">
                  🚀 3그룹 ➔ 2그룹 도약 (65점 달성):
                </span>
                <p className="text-muted-foreground leading-relaxed text-[11px]">
                  5대 항목(목표·내용·통찰·성찰·계획)에 빈칸을 남기지 않고, 코칭 내용을 단순 도구 이름이 아닌 [고객 상태 ➔ 탐색 ➔ 개입 ➔ 반응] 4단계 흐름으로 기록하는 훈련만으로도 즉시 65점 이상으로 진입할 수 있습니다.
                </p>
              </div>
              <div className="p-3 rounded-lg border bg-card space-y-1">
                <span className="font-bold text-emerald-700 block">
                  🏆 2그룹 ➔ 1그룹 도약 (80점 우수 표준 달성):
                </span>
                <p className="text-muted-foreground leading-relaxed text-[11px]">
                  고객 통찰을 기존 문제 반복이 아닌 '고객의 실제 깨달음 발화'로 채우고, 다음 적용 계획에 고객 과제(5-1) 외에 <strong>'코치 자신이 실천할 1가지 행동 규칙(5-2 Action Rule, 예: 3초 침묵 기다리기)'</strong>을 분리해 작성하면 80점 이상의 최우수 리포트가 완성됩니다.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </TabsContent>
  );
}
