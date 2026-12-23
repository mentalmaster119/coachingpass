import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { motion } from "motion/react";
import { Users, CheckCircle, Clock, AlertCircle, Check } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import type { Doc } from "@/convex/_generated/dataModel.d.ts";
import { Button } from "@/components/ui/button.tsx";
import { Checkbox } from "@/components/ui/checkbox.tsx";
import { Card, CardContent } from "@/components/ui/card.tsx";
import { useCurrentUser } from "@/hooks/use-current-user.ts";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs.tsx";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty.tsx";
import { toast } from "sonner";
import BcpLogCard from "../../../pages/bcp/_components/bcp-log-card.tsx";

type BcpLog = Doc<"bcpLogs"> & {
  userName: string;
  userEmail: string;
  buddy1Name: string;
  buddy2Name: string | null;
  evidenceUrl?: string | null;
};

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card className="shadow-sm">
      <CardContent className="pt-4 pb-4">
        <div className="flex items-start gap-2">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
            {icon}
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-xl font-bold">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminBcpPage() {
  const { user } = useCurrentUser();
  const canApprove = user?.role === "admin" || user?.role === "senior_coach";
  const [activeTab, setActiveTab] = useState("pending");
  const [selectedIds, setSelectedIds] = useState<BcpLog["_id"][]>([]);
  const [isBatchApproving, setIsBatchApproving] = useState(false);
  const logs = useQuery(api.bcp.getAllLogs, {}) as BcpLog[] | undefined;

  const approveLog = useMutation(api.bcp.approve);
  const batchApproveLogs = useMutation(api.bcp.batchApprove);
  const rejectLog = useMutation(api.bcp.reject);

  const filteredLogs =
    logs?.filter((l) => {
      if (activeTab === "all") return true;
      return l.approvalStatus === activeTab;
    }) ?? [];

  const pendingFilteredIds = filteredLogs
    .filter((l) => l.approvalStatus === "pending")
    .map((l) => l._id);
  const selectedPendingIds = selectedIds.filter((id) => pendingFilteredIds.includes(id));
  const allPendingSelected =
    pendingFilteredIds.length > 0 && selectedPendingIds.length === pendingFilteredIds.length;

  const toggleSelect = (id: BcpLog["_id"]) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    if (allPendingSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(pendingFilteredIds);
    }
  };

  const handleBatchApprove = async () => {
    if (selectedPendingIds.length === 0) return;
    setIsBatchApproving(true);
    try {
      const result = await batchApproveLogs({ logIds: selectedPendingIds });
      setSelectedIds([]);
      toast.success(`${result.approvedCount}건의 BCP 기록을 일괄 승인했습니다.`);
    } catch {
      toast.error("일괄 승인 중 오류가 발생했습니다.");
    } finally {
      setIsBatchApproving(false);
    }
  };

  const pendingCount = logs?.filter((l) => l.approvalStatus === "pending").length ?? 0;
  const approvedCount = logs?.filter((l) => l.approvalStatus === "approved").length ?? 0;

  const handleApprove = async (logId: BcpLog["_id"]) => {
    try {
      await approveLog({ logId });
      toast.success("승인되었습니다.");
    } catch {
      toast.error("승인에 실패했습니다.");
    }
  };

  const handleReject = async (logId: BcpLog["_id"], reason: string) => {
    try {
      await rejectLog({ logId, reason });
      toast.success("반려되었습니다.");
    } catch {
      toast.error("반려에 실패했습니다.");
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold">BCP 버디코칭 기록 검토</h1>
        <p className="text-muted-foreground text-sm mt-1">
          코치들의 버디코칭 실습 기록을 검토하고 승인하세요.
        </p>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-3 gap-3"
      >
        {logs === undefined ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
        ) : (
          <>
            <StatCard icon={<AlertCircle className="w-4 h-4 text-amber-500" />} label="검토 대기" value={`${pendingCount}건`} />
            <StatCard icon={<CheckCircle className="w-4 h-4" />} label="승인 완료" value={`${approvedCount}건`} />
            <StatCard icon={<Users className="w-4 h-4" />} label="전체 기록" value={`${logs.length}건`} />
          </>
        )}
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="pending">
              검토 대기
              {pendingCount > 0 && (
                <span className="ml-1.5 bg-amber-500 text-white text-[10px] rounded-full px-1.5 py-0.5 leading-none">
                  {pendingCount}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="approved">승인됨</TabsTrigger>
            <TabsTrigger value="rejected">반려됨</TabsTrigger>
            <TabsTrigger value="all">전체</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-0">
            {logs === undefined ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-24 w-full rounded-xl" />
                ))}
              </div>
            ) : filteredLogs.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon"><Clock /></EmptyMedia>
                  <EmptyTitle>해당하는 기록이 없습니다</EmptyTitle>
                  <EmptyDescription>다른 탭을 확인해 보세요.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <div className="space-y-3">
                {canApprove && pendingFilteredIds.length > 0 && (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 flex-wrap">
                    <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer select-none">
                      <Checkbox
                        checked={allPendingSelected}
                        onCheckedChange={toggleSelectAll}
                      />
                      <span>
                        검토 대기 전체 선택 ({selectedPendingIds.length}/{pendingFilteredIds.length}건)
                      </span>
                    </label>
                    <Button
                      size="sm"
                      disabled={selectedPendingIds.length === 0 || isBatchApproving}
                      onClick={handleBatchApprove}
                      className="h-8 bg-green-600 hover:bg-green-700 text-white text-xs cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5 mr-1" />
                      {isBatchApproving
                        ? "일괄 승인 중..."
                        : `선택한 ${selectedPendingIds.length}건 일괄 승인`}
                    </Button>
                  </div>
                )}
                {filteredLogs.map((log) => (
                  <div key={log._id} className="flex items-start gap-2.5">
                    {canApprove && log.approvalStatus === "pending" && (
                      <div className="pt-4">
                        <Checkbox
                          checked={selectedPendingIds.includes(log._id)}
                          onCheckedChange={() => toggleSelect(log._id)}
                          aria-label={`${log.userName} BCP 기록 선택`}
                          className="cursor-pointer"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <BcpLogCard
                        log={log}
                        isAdmin
                        onApprove={handleApprove}
                        onReject={handleReject}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
