import { motion } from "motion/react";
import { FolderOpen, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";

export type DraftQuickItem = {
  id: string;
  title: string;
  subtitle?: string;
  meta?: string;
};

type Props = {
  items: DraftQuickItem[];
  activeTab: string;
  onViewDraftTab: () => void;
  onResume: (id: string) => void;
  onDelete: (id: string) => void;
};

export default function DraftQuickBanner({
  items,
  activeTab,
  onViewDraftTab,
  onResume,
  onDelete,
}: Props) {
  if (items.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-amber-300 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/25 p-4 space-y-3 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center justify-center flex-shrink-0">
            <FolderOpen className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-200">
              작성 중인 임시저장 일지가 {items.length}건 있습니다
            </p>
            <p className="text-[11px] text-amber-700/80 dark:text-amber-300/80">
              아래에서 바로 불러와 이어서 작성하거나 불필요한 임시저장 파일을 삭제할 수 있습니다.
            </p>
          </div>
        </div>
        {activeTab !== "draft" && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onViewDraftTab}
            className="h-7 text-xs text-amber-800 dark:text-amber-300 hover:bg-amber-100 cursor-pointer"
          >
            임시저장 탭 보기 →
          </Button>
        )}
      </div>

      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-background/95 border border-amber-200 dark:border-amber-900/50 rounded-lg px-3 py-2 text-xs"
          >
            <div className="min-w-0">
              <p className="font-semibold text-foreground truncate">
                {item.title}{" "}
                {item.subtitle && (
                  <span className="font-normal text-muted-foreground">· {item.subtitle}</span>
                )}
              </p>
              {item.meta && (
                <p className="text-[11px] text-muted-foreground mt-0.5">{item.meta}</p>
              )}
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <Button
                size="sm"
                variant="outline"
                className="h-7 px-2.5 text-xs border-amber-400 text-amber-800 dark:text-amber-300 hover:bg-amber-100 cursor-pointer"
                onClick={() => onResume(item.id)}
              >
                <Pencil className="w-3 h-3 mr-1" />
                불러오기 (이어 작성)
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                onClick={() => onDelete(item.id)}
              >
                <Trash2 className="w-3.5 h-3.5 mr-1" />
                삭제
              </Button>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
