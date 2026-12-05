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
import type { PayoutRow, PayoutStatus } from "@/types/admin";

const STATUSES: PayoutStatus[] = ["REQUESTED", "PAID", "FAILED"];

function bankLabel(details: unknown): string {
  if (details && typeof details === "object") {
    const d = details as { bank?: unknown; account?: unknown };
    return [d.bank, d.account].filter((v) => typeof v === "string" && v).join(" / ") || "-";
  }
  return "-";
}

export default function PayoutsPage() {
  const [status, setStatus] = useState<PayoutStatus>("REQUESTED");
  const [notice, setNotice] = useState<NoticeState>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const payouts = useFetch<PayoutRow[]>(`admin/payouts${toQuery({ status })}`);

  const settle = async (p: PayoutRow, next: "PAID" | "FAILED") => {
    if (!window.confirm(`Mark this payout of ${formatNaira(p.amountKobo)} as ${next}?`)) return;
    setBusyId(p.id);
    setNotice(null);
    try {
      await apiFetch(`admin/payouts/${encodeURIComponent(p.id)}/settle`, { method: "POST", body: { status: next } });
      setNotice({ kind: "success", text: `Payout marked ${next}.` });
      payouts.reload();
    } catch (err) {
      setNotice({ kind: "error", text: err instanceof ApiError ? err.message : "Settlement failed." });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <Text variant="h1" className="font-bold text-2xl text-gray-800">Payouts</Text>
      <Card title="Payout requests">
        <div className="flex gap-1 pb-4">
          {STATUSES.map((s) => (
            <Button key={s} size="sm" variant={status === s ? "default" : "outline"} onClick={() => setStatus(s)}>
              {s}
            </Button>
          ))}
        </div>
        <Notice notice={notice} />
        <div className="mt-3">
          <AsyncState
            loading={payouts.loading}
            error={payouts.error}
            isEmpty={!payouts.data || payouts.data.length === 0}
            emptyText={`No ${status.toLowerCase()} payouts.`}
            onRetry={payouts.reload}
          >
            {payouts.data && (
              <SimpleTable
                rows={payouts.data}
                rowKey={(p) => p.id}
                columns={[
                  { header: "Amount", cell: (p) => formatNaira(p.amountKobo) },
                  { header: "Bank", cell: (p) => bankLabel(p.bankDetails) },
                  { header: "Owner", cell: (p) => (p.wallet ? `${p.wallet.ownerType}${p.wallet.ownerId ? ` ${p.wallet.ownerId}` : ""}` : "-") },
                  { header: "Requested", cell: (p) => formatDate(p.createdAt) },
                  { header: "Settled", cell: (p) => formatDate(p.settledAt) },
                  { header: "Status", cell: (p) => <StatusPill value={p.status} /> },
                  {
                    header: "",
                    cell: (p) =>
                      p.status === "REQUESTED" ? (
                        <div className="flex gap-2">
                          <Button size="sm" disabled={busyId === p.id} onClick={() => settle(p, "PAID")}>Mark paid</Button>
                          <Button size="sm" variant="outline" disabled={busyId === p.id} onClick={() => settle(p, "FAILED")}>Mark failed</Button>
                        </div>
                      ) : null,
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
