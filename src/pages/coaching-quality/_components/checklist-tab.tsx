import { Link } from "react-router-dom";
import { ShieldCheck, CheckSquare, Square, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { TabsContent } from "@/components/ui/tabs.tsx";

type Props = {
  mcciGuide: any;
  checkedItems: Record<number, boolean>;
  checkedCount: number;
  onToggleCheck: (no: number) => void;
  onResetChecks: () => void;
};

export default function CoachingQualityChecklistTab({
  mcciGuide,
  checkedItems,
  checkedCount,
  onToggleCheck,
  onResetChecks,
}: Props) {
  return (
    <TabsContent value="checklist" className="mt-6 space-y-6">
      <Card className="border-2 border-emerald-200 dark:border-emerald-900/60 shadow-md">
        <CardHeader className="pb-3 border-b bg-emerald-50/40 dark:bg-emerald-950/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                {mcciGuide?.selfChecklist.title || "작성 완료 전 5대 자기점검 체크리스트"}
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                {mcciGuide?.selfChecklist.subtitle ||
                  "리포트를 최종 제출하기 전, 다음 5가지 질문에 '그렇다'라고 답할 수 있는지 확인하세요."}
              </CardDescription>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs font-semibold px-2.5 py-1">
                점검 완료: {checkedCount} / 5개
              </Badge>
              {checkedCount === 5 && (
                <Badge className="bg-emerald-600 text-white text-xs font-bold animate-bounce">
                  완벽합니다! 🎉
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-5 space-y-4">
          <div className="space-y-3">
            {(mcciGuide?.selfChecklist.questions || []).map((q: any) => {
              const isChecked = !!checkedItems[q.no];
              return (
                <div
                  key={q.no}
                  onClick={() => onToggleCheck(q.no)}
                  className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex items-start gap-3.5 ${
                    isChecked
                      ? "bg-emerald-50/50 border-emerald-400 dark:bg-emerald-950/20"
                      : "bg-card border-border hover:border-emerald-300"
                  }`}
                >
                  <button
                    type="button"
                    className="mt-0.5 text-emerald-600 flex-shrink-0"
                  >
                    {isChecked ? (
                      <CheckSquare className="w-5 h-5" />
                    ) : (
                      <Square className="w-5 h-5 text-muted-foreground" />
                    )}
                  </button>

                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-bold text-xs flex items-center justify-center">
                        {q.no}
                      </span>
                      <span className={`text-sm font-bold ${isChecked ? "text-emerald-950 dark:text-emerald-200 line-through opacity-80" : "text-foreground"}`}>
                        {q.question}
                      </span>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                        점검 대상: {q.targetItem}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed pl-7">
                      💡 <strong>확인 팁:</strong> {q.tip}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t">
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground hover:text-foreground"
              onClick={onResetChecks}
            >
              체크 초기화
            </Button>

            <Link to="/coaching-log">
              <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white text-xs gap-1">
                <span>실습일지 작성하러 가기</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </TabsContent>
  );
}
