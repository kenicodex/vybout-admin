"use client";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Typography";
import { AsyncState } from "@/components/admin/AsyncState";
import { Notice, type NoticeState } from "@/components/admin/Notice";
import { Pager } from "@/components/admin/Pager";
import { SimpleTable, StatusPill } from "@/components/admin/SimpleTable";
import { useFetch } from "@/hooks/useFetch";
import { ApiError, apiFetch, formatDate, formatNaira, toQuery } from "@/lib/api";
import type { Paged, PaymentRow, PaymentStatus } from "@/types/admin";

const LIMIT = 20;
const STATUSES: PaymentStatus[] = ["PENDING", "SUCCESS", "FAILED", "REFUNDED"];

export default function PaymentsPage() {
  const [status, setStatus] = useState<PaymentStatus | "">("");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState<NoticeState>(null);
  const [busyRef, setBusyRef] = useState<string | null>(null);
  const payments = useFetch<Paged<PaymentRow>>(`admin/payments${toQuery({ status, page, limit: LIMIT })}`);

  const refund = async (p: PaymentRow) => {
    if (!window.confirm(`Refund ${formatNaira(p.amountKobo)} for reference ${p.reference}?`)) return;
    setBusyRef(p.reference);
    setNotice(null);
    try {
      await apiFetch(`admin/payments/${encodeURIComponent(p.reference)}/refund`, { method: "POST" });
      setNotice({ kind: "success", text: `Payment ${p.reference} refunded.` });
      payments.reload();
    } catch (err) {
      setNotice({ kind: "error", text: err instanceof ApiError ? err.message : "Refund failed." });
    } finally {
      setBusyRef(null);
    }
  };

  return (
    <div className="space-y-6">
      <Text variant="h1" className="font-bold text-2xl text-gray-800">Payments</Text>
      <Card title="Payments">
        <div className="flex flex-wrap gap-1 pb-4">
          <Button size="sm" variant={status === "" ? "default" : "outline"} onClick={() => { setPage(1); setStatus(""); }}>All</Button>
          {STATUSES.map((s) => (
            <Button key={s} size="sm" variant={status === s ? "default" : "outline"} onClick={() => { setPage(1); setStatus(s); }}>
              {s}
            </Button>
          ))}
        </div>
        <Notice notice={notice} />
        <div className="mt-3">
          <AsyncState
            loading={payments.loading}
            error={payments.error}
            isEmpty={!payments.data || payments.data.items.length === 0}
            emptyText="No payments match this filter."
            onRetry={payments.reload}
          >
            {payments.data && (
              <>
                <SimpleTable
                  rows={payments.data.items}
                  rowKey={(p) => p.id}
                  columns={[
                    { header: "Reference", cell: (p) => <span className="font-mono text-xs">{p.reference}</span> },
                    { header: "Purpose", cell: (p) => p.purpose },
                    { header: "Amount", cell: (p) => formatNaira(p.amountKobo) },
                    { header: "Status", cell: (p) => <StatusPill value={p.status} /> },
                    { header: "Created", cell: (p) => formatDate(p.createdAt) },
                    {
                      header: "",
                      cell: (p) =>
                        p.status === "SUCCESS" ? (
                          <Button size="sm" variant="outline" disabled={busyRef === p.reference} onClick={() => refund(p)}>
                            Refund
                          </Button>
                        ) : null,
                    },
                  ]}
                />
                <Pager page={payments.data.page} limit={payments.data.limit} total={payments.data.total} onPageChange={setPage} />
              </>
            )}
          </AsyncState>
        </div>
      </Card>
    </div>
  );
}
