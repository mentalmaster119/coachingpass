import { Check } from "lucide-react";
import type { Doc } from "@/convex/_generated/dataModel.d.ts";
import { cn } from "@/lib/utils.ts";

export type CoachingLog = Doc<"coachingLogs"> & { evidenceUrl?: string | null };

export type StateScores = {
  motivation: number | null;
  confidence: number | null;
  focus: number | null;
  calmness: number | null;
  actionWill: number | null;
};

export const DEFAULT_SCORES: StateScores = {
  motivation: 5,
  confidence: 5,
  focus: 5,
  calmness: 5,
  actionWill: 5,
};

export const NA_SCORES: StateScores = {
  motivation: null,
  confidence: null,
  focus: null,
  calmness: null,
  actionWill: null,
};

export const COACHING_TYPES = [
  { value: "individual", label: "개인 코칭" },
  { value: "group", label: "그룹 코칭" },
  { value: "team", label: "팀 코칭" },
  { value: "buddy", label: "버디 코칭" },
  { value: "mentor", label: "멘토 코칭" },
  { value: "sv", label: "SV 코칭" },
] as const;

export const COACHING_PLACES = [
  { value: "hanyang", label: "한양대 올림픽체육관" },
  { value: "center", label: "센터" },
  { value: "zoom", label: "Zoom" },
  { value: "other", label: "기타(직접입력)" },
] as const;

export const SESSION_NUMBERS = [
  { value: "1", label: "1회차" },
  { value: "2", label: "2회차" },
  { value: "3", label: "3회차" },
  { value: "other", label: "기타" },
] as const;

export const COACHEE_TYPES = [
  "선수", "지도자", "학부모", "학생", "직장인", "리더", "코치", "기타",
];

export const CORE_ISSUES = {
  "의욕 영역": ["동기저하", "목표상실", "무기력", "번아웃"],
  "실력 영역": ["집중력", "자신감", "감정조절", "자기통제", "루틴", "기량향상"],
  "실전력 영역": ["실전불안", "압박감", "경기력 저하", "실수 후 회복", "수행불안"],
  "관계 영역": ["부모", "지도자", "팀원", "친구", "동료", "가족"],
  "기타": ["진로", "학업", "생활습관", "정체성", "기타"],
};

export const TECHNIQUES = [
  "히어로인터뷰", "포스트잇", "타임라인", "HPPC", "VAK",
  "루틴", "의자기법", "3F", "3x5 질문법",
];

export const MCCI_DOMAINS = [
  { value: "motivation", label: "의욕" },
  { value: "skill", label: "실력" },
  { value: "performance", label: "실전력" },
  { value: "relationship", label: "관계" },
] as const;

export const STATE_LABELS: (keyof StateScores)[] = [
  "motivation", "confidence", "focus", "calmness", "actionWill",
];

export const STATE_KO: Record<keyof StateScores, string> = {
  motivation: "의욕",
  confidence: "자신감",
  focus: "집중력",
  calmness: "평온함",
  actionWill: "실행의지",
};

export const STEPS = [
  { id: 1, title: "기본정보", short: "기본" },
  { id: 2, title: "코칭 주제", short: "주제" },
  { id: 3, title: "상태 진단", short: "진단" },
  { id: 4, title: "기법 & 발견", short: "기법" },
  { id: 5, title: "실행 & 성장", short: "성장" },
] as const;

export function CheckboxGroup({
  options,
  selected,
  onToggle,
}: {
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onToggle(opt)}
          className={cn(
            "px-3 py-1.5 rounded-full text-xs border transition-colors cursor-pointer",
            selected.includes(opt)
              ? "bg-primary text-primary-foreground border-primary"
              : "border-border text-muted-foreground hover:border-primary/50",
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

function StateScoreRow({
  scores,
  onChange,
}: {
  scores: StateScores;
  onChange: (key: keyof StateScores, val: number | null) => void;
}) {
  return (
    <div className="space-y-3">
      {STATE_LABELS.map((key) => {
        const isNA = scores[key] === null;
        return (
          <div key={key} className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-foreground">{STATE_KO[key]}</span>
              <button
                type="button"
                onClick={() => onChange(key, isNA ? 5 : null)}
                className={cn(
                  "px-2 py-0.5 rounded-full text-[10px] border transition-colors cursor-pointer",
                  isNA
                    ? "bg-muted border-border text-muted-foreground font-semibold"
                    : "border-border text-muted-foreground hover:border-destructive/50 hover:text-destructive/70",
                )}
              >
                {isNA ? "NA (미진단)" : "진단 안함"}
              </button>
            </div>
            {isNA ? (
              <div className="flex items-center h-7 px-2 rounded bg-muted/50">
                <span className="text-xs text-muted-foreground">진단하지 않음</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={1}
                  value={scores[key] ?? 5}
                  onChange={(e) => onChange(key, Number(e.target.value))}
                  className="flex-1"
                />
                <span className="w-5 text-sm font-medium text-right tabular-nums">{scores[key]}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function DiagnosisPanel({
  label,
  value,
  onChange,
}: {
  label: string;
  value: StateScores;
  onChange: (v: StateScores) => void;
}) {
  const allNA = Object.values(value).every((v) => v === null);
  const someNA = !allNA && Object.values(value).some((v) => v === null);
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium">{label}</p>
        <button
          type="button"
          onClick={() => onChange(allNA ? { ...DEFAULT_SCORES } : { ...NA_SCORES })}
          className={cn(
            "px-2.5 py-1 rounded-full text-[10px] border transition-colors cursor-pointer",
            allNA
              ? "bg-muted border-border text-muted-foreground font-semibold"
              : "border-border text-muted-foreground hover:border-primary/50",
          )}
        >
          {allNA ? "전체 NA 해제" : someNA ? "전체 NA 처리" : "전체 진단 안함"}
        </button>
      </div>
      <StateScoreRow
        scores={value}
        onChange={(k, v) => onChange({ ...value, [k]: v })}
      />
    </div>
  );
}

export function StepIndicator({
  currentStep,
  steps,
  onSelectStep,
}: {
  currentStep: number;
  steps: readonly { id: number; title: string; short: string }[];
  onSelectStep?: (stepId: number) => void;
}) {
  return (
    <div className="flex items-center gap-0 mb-3 sm:mb-5">
      {steps.map((step, idx) => {
        const isCompleted = currentStep > step.id;
        const isActive = currentStep === step.id;
        return (
          <div key={step.id} className="flex items-center flex-1 last:flex-none">
            <button
              type="button"
              onClick={() => onSelectStep?.(step.id)}
              className="flex flex-col items-center gap-1 group cursor-pointer focus:outline-none min-w-[32px]"
              title={`${step.id}단계: ${step.title}`}
            >
              <div
                className={cn(
                  "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors border-2 group-hover:border-primary/80",
                  isCompleted
                    ? "bg-primary border-primary text-primary-foreground"
                    : isActive
                    ? "bg-primary/10 border-primary text-primary"
                    : "bg-muted border-border text-muted-foreground",
                )}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" /> : step.id}
              </div>
              <span
                className={cn(
                  "text-[10px] font-medium hidden sm:block",
                  isActive ? "text-primary font-bold" : isCompleted ? "text-primary/70" : "text-muted-foreground",
                )}
              >
                {step.short}
              </span>
            </button>
            {idx < steps.length - 1 && (
              <div
                className={cn(
                  "flex-1 h-0.5 mx-1 transition-colors",
                  currentStep > step.id ? "bg-primary" : "bg-border",
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
