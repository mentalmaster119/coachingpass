import { motion } from "motion/react";
import {
  TrendingUp,
  AlertTriangle,
  BookOpen,
  HelpCircle,
  Flame,
  Info,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { TabsContent } from "@/components/ui/tabs.tsx";

type Props = {
  mcciGuide: any;
  selectedGuideItem: string;
  onSelectGuideItem: (id: string) => void;
};

export default function CoachingQualityGuideTab({
  mcciGuide,
  selectedGuideItem,
  onSelectGuideItem,
}: Props) {
  return (
    <TabsContent value="guide" className="mt-6 space-y-6">
      {/* Guide Header Banner */}
      <Card className="border-2 border-blue-200 dark:border-blue-900/60 shadow-md bg-gradient-to-br from-blue-50/60 via-card to-indigo-50/30 dark:from-blue-950/20 dark:via-card dark:to-indigo-950/20">
        <CardContent className="pt-6 pb-6 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className="bg-blue-600 text-white text-xs">
              {mcciGuide?.organization || "국제멘탈코칭센터 (MCCI)"}
            </Badge>
            <span className="text-xs text-muted-foreground">공식 실습 리포트 작성 표준 매뉴얼</span>
          </div>
          <h2 className="text-lg md:text-xl font-black text-foreground">
            {mcciGuide?.title || "MCCI 코칭실습 리포트 5개 항목별 작성 가이드"}
          </h2>
          <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">
            {mcciGuide?.philosophy ||
              "코칭실습 리포트는 단순한 과제 제출이나 대화 녹취록이 아닙니다. 코치가 자신의 무의식적 세션 수행을 객관화(메타성찰)하고, 다음 세션의 질을 높이기 위한 자기 수퍼비전 도구입니다."}
          </p>
        </CardContent>
      </Card>

      {/* 5-Dimension Continuity Principle */}
      <Card className="shadow-sm border-purple-100 dark:border-purple-900/30">
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-sm md:text-base flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-purple-600" />
            {mcciGuide?.continuityPrinciple.title || "5개 항목의 유기적 연결성 (Organic Flow)"}
          </CardTitle>
          <CardDescription className="text-xs">
            {mcciGuide?.continuityPrinciple.description ||
              "좋은 코칭 리포트는 5개 항목이 각각 따로 노는 것이 아니라 하나의 스토리라인으로 일관되게 관통됩니다."}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
            {(mcciGuide?.continuityPrinciple.flow || []).map((step: any, i: number) => (
              <div
                key={i}
                className="p-3 rounded-lg border bg-card text-center space-y-1 relative shadow-sm"
              >
                <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                  {step.step}
                </Badge>
                <span className="font-bold text-purple-700 dark:text-purple-400 block text-xs">
                  {step.label}
                </span>
                <p className="text-[11px] text-muted-foreground leading-snug">
                  {step.question}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-lg bg-amber-50/50 dark:bg-amber-950/20 p-3 border border-amber-200 dark:border-amber-900/40 flex items-start gap-2 text-xs text-amber-950 dark:text-amber-300">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>⚠️ 연결성 주의사항: </strong>
              {mcciGuide?.continuityPrinciple.caution}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 5-Item Deep Dive */}
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-600" />
            5대 항목별 상세 가이드 및 모범 예시 (클릭하여 항목 선택)
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {(mcciGuide?.items || []).map((item: any) => (
            <Button
              key={item.id}
              variant={selectedGuideItem === item.id ? "default" : "outline"}
              size="sm"
              className={`text-xs h-9 justify-start gap-1.5 ${
                selectedGuideItem === item.id ? "bg-purple-600 text-white font-bold" : ""
              }`}
              onClick={() => onSelectGuideItem(item.id)}
            >
              <span className="w-4 h-4 rounded-full bg-white/20 text-center text-[10px] leading-4 flex-shrink-0">
                {item.itemNumber}
              </span>
              <span className="truncate">{item.name}</span>
            </Button>
          ))}
        </div>

        {(mcciGuide?.items || [])
          .filter((item: any) => item.id === selectedGuideItem)
          .map((item: any) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="border-2 border-purple-200 dark:border-purple-800/60 shadow-sm overflow-hidden">
                <CardHeader className="bg-purple-50/50 dark:bg-purple-950/20 pb-3 border-b">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-full bg-purple-600 text-white font-black text-xs flex items-center justify-center">
                        {item.itemNumber}
                      </span>
                      <div>
                        <CardTitle className="text-base font-bold text-foreground">
                          {item.name} <span className="text-xs text-muted-foreground font-normal">({item.englishName})</span>
                        </CardTitle>
                        <CardDescription className="text-xs text-purple-900 dark:text-purple-300 font-medium">
                          핵심 역할: {item.coreRole}
                        </CardDescription>
                      </div>
                    </div>

                    {item.itemNumber === 5 && (
                      <Badge className="bg-amber-500 text-white text-xs font-bold animate-pulse">
                        ★ 5-1 & 5-2 분리 필수
                      </Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="pt-4 space-y-4 text-xs">
                  <div className="bg-muted/40 p-3 rounded-lg border space-y-1">
                    <span className="font-semibold text-foreground text-xs flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
                      작성 시 스스로에게 던져야 할 핵심 질문:
                    </span>
                    <ul className="list-disc pl-4 space-y-1 text-muted-foreground text-xs">
                      {item.keyQuestions.map((q: string, idx: number) => (
                        <li key={idx}>{q}</li>
                      ))}
                    </ul>
                  </div>

                  {item.itemNumber === 5 && (
                    <div className="rounded-xl border-2 border-amber-300 bg-amber-50/40 dark:bg-amber-950/20 p-4 space-y-2">
                      <span className="font-bold text-amber-950 dark:text-amber-200 text-sm flex items-center gap-1.5">
                        <Flame className="w-4 h-4 text-amber-600" />
                        가이드의 핵심 원칙: 고객 실행계획(5-1)과 코치 행동규칙(5-2)의 완전 분리
                      </span>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        초보 코치의 80%가 다음 적용 계획에 고객의 과제(매일 달리기 등)만 적고 코치 자신의 적용 계획을 빠뜨립니다. MCCI 표준 리포트는 <strong>5-1(고객 과제)</strong>과 <strong>5-2(코치 다음 실습 행동규칙 Action Rules)</strong>를 반드시 둘 다 기재해야 80점 이상의 고득점을 획득합니다.
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-xl border-2 border-rose-200 dark:border-rose-900/50 bg-rose-50/30 dark:bg-rose-950/10 p-4 space-y-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-rose-500 text-white font-bold text-xs flex items-center justify-center">
                          ✕
                        </span>
                        <span className="font-bold text-rose-900 dark:text-rose-300 text-xs">
                          피해야 할 작성 예 (부족한 예)
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground font-medium">
                        {item.badExample.description}
                      </p>
                      <div className="p-2.5 rounded bg-card/90 border border-rose-200 text-rose-950 dark:text-rose-200 font-mono text-xs whitespace-pre-wrap">
                        {item.badExample.exampleText}
                      </div>
                      <div className="text-[11px] text-rose-800 dark:text-rose-400 leading-snug">
                        <strong>감점 이유:</strong> {item.badExample.whyBad}
                      </div>
                    </div>

                    <div className="rounded-xl border-2 border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/30 dark:bg-emerald-950/10 p-4 space-y-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center">
                          ✓
                        </span>
                        <span className="font-bold text-emerald-900 dark:text-emerald-300 text-xs">
                          좋은 작성 예 (모범 리포트)
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground font-medium">
                        {item.goodExample.description}
                      </p>
                      <div className="p-2.5 rounded bg-card/90 border border-emerald-200 text-emerald-950 dark:text-emerald-200 font-mono text-xs whitespace-pre-wrap">
                        {item.goodExample.exampleText}
                      </div>
                      <div className="text-[11px] text-emerald-800 dark:text-emerald-400 leading-snug">
                        <strong>수퍼비전 가치:</strong> {item.goodExample.whyGood}
                      </div>
                    </div>
                  </div>

                  {item.specialTips?.length > 0 && (
                    <div className="rounded-lg bg-blue-50/40 dark:bg-blue-950/20 p-3 border border-blue-200 dark:border-blue-900/30 flex items-start gap-2">
                      <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div className="text-xs text-blue-950 dark:text-blue-300 space-y-1">
                        <span className="font-bold block">💡 실무 작성 팁:</span>
                        {item.specialTips.map((tip: string, idx: number) => (
                          <p key={idx} className="leading-relaxed">{tip}</p>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
      </div>
    </TabsContent>
  );
}
