"use client";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Typography";
import { AsyncState } from "@/components/admin/AsyncState";
import { Notice, type NoticeState } from "@/components/admin/Notice";
import { SimpleTable, StatusPill } from "@/components/admin/SimpleTable";
import { useFetch } from "@/hooks/useFetch";
import { ApiError, apiFetch, formatDate, formatNaira, toQuery } from "@/lib/api";
import type { CampaignRow, CampaignStatus } from "@/types/admin";

const STATUSES: CampaignStatus[] = ["OPEN", "IN_PROGRESS", "COMPLETED", "CANCELLED", "DISPUTED"];

export default function CampaignsPage() {
  const [status, setStatus] = useState<CampaignStatus>("DISPUTED");
  const [reason, setReason] = useState("");
  const [notice, setNotice] = useState<NoticeState>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const campaigns = useFetch<CampaignRow[]>(`admin/campaigns${toQuery({ status })}`);

  const act = async (id: string, path: string, body: Record<string, string>, success: string): Promise<boolean> => {
    setBusyId(id);
    setNotice(null);
    try {
      await apiFetch(`admin/campaigns/${encodeURIComponent(id)}/${path}`, { method: "POST", body });
      setNotice({ kind: "success", text: success });
      campaigns.reload();
      return true;
    } catch (err) {
      setNotice({ kind: "error", text: err instanceof ApiError ? err.message : "Action failed." });
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const flag = (c: CampaignRow) => {
    if (!reason.trim()) {
      setNotice({ kind: "error", text: "Enter a dispute reason before flagging a campaign." });
      return;
    }
    return act(c.id, "dispute", { reason: reason.trim() }, "Campaign flagged as disputed.").then((ok) => {
      if (ok) setReason("");
    });
  };

  return (
    <div className="space-y-6">
      <Text variant="h1" className="font-bold text-2xl text-gray-800">Campaigns</Text>
      <Card title="Campaigns">
        <div className="flex flex-wrap items-end gap-3 pb-4">
          <div className="flex flex-wrap gap-1">
            {STATUSES.map((s) => (
              <Button key={s} size="sm" variant={status === s ? "default" : "outline"} onClick={() => setStatus(s)}>
                {s}
              </Button>
            ))}
          </div>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Dispute reason (for Flag dispute)"
            aria-label="Dispute reason"
            className="w-96 rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <Notice notice={notice} />
        <div className="mt-3">
          <AsyncState
            loading={campaigns.loading}
            error={campaigns.error}
            isEmpty={!campaigns.data || campaigns.data.length === 0}
            emptyText={`No ${status.toLowerCase().replace("_", " ")} campaigns.`}
            onRetry={campaigns.reload}
          >
            {campaigns.data && (
              <SimpleTable
                rows={campaigns.data}
                rowKey={(c) => c.id}
                columns={[
                  { header: "Title", cell: (c) => c.title },
                  { header: "Business", cell: (c) => c.business.name },
                  { header: "Budget", cell: (c) => formatNaira(c.budgetKobo) },
                  { header: "Deadline", cell: (c) => formatDate(c.deadline) },
                  { header: "Status", cell: (c) => <StatusPill value={c.status} /> },
                  {
                    header: "",
                    cell: (c) => {
                      if (c.status === "DISPUTED") {
                        return (
                          <div className="flex flex-wrap gap-2">
                            <Button size="sm" disabled={busyId === c.id} onClick={() => act(c.id, "resolve", { decision: "RELEASE_TO_CREATOR" }, "Funds released to creator.")}>
                              Release to creator
                            </Button>
                            <Button size="sm" variant="outline" disabled={busyId === c.id} onClick={() => act(c.id, "resolve", { decision: "REFUND_BUSINESS" }, "Business refunded.")}>
                              Refund business
                            </Button>
                          </div>
                        );
                      }
                      if (c.status === "OPEN" || c.status === "IN_PROGRESS" || c.status === "COMPLETED") {
                        return (
                          <Button size="sm" variant="outline" disabled={busyId === c.id} onClick={() => flag(c)}>
                            Flag dispute
                          </Button>
                        );
                      }
                      return null;
                    },
                  },
                ]}
              />
            )}
          </AsyncState>
        </div>
      </Card>
    </div>
  );
}
