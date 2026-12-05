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
import { ApiError, apiFetch, formatDate, toQuery } from "@/lib/api";
import type { BusinessRow, Paged, VerificationRow, VerificationStatus } from "@/types/admin";

const LIMIT = 20;
const QUEUE_STATUSES: VerificationStatus[] = ["PENDING", "VERIFIED", "REJECTED"];

export default function BusinessesPage() {
  // Verification queue
  const [queueStatus, setQueueStatus] = useState<VerificationStatus>("PENDING");
  const [notes, setNotes] = useState("");
  const [notice, setNotice] = useState<NoticeState>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const queue = useFetch<VerificationRow[]>(`admin/verifications${toQuery({ status: queueStatus })}`);

  // Business list
  const [verification, setVerification] = useState("");
  const [page, setPage] = useState(1);
  const businesses = useFetch<Paged<BusinessRow>>(
    `admin/businesses${toQuery({ verification, page, limit: LIMIT })}`,
  );

  const decide = async (id: string, decision: "APPROVE" | "REJECT") => {
    setBusyId(id);
    setNotice(null);
    try {
      await apiFetch(`admin/verifications/${encodeURIComponent(id)}/decision`, {
        method: "POST",
        body: { decision, ...(notes.trim() ? { notes: notes.trim() } : {}) },
      });
      setNotice({ kind: "success", text: decision === "APPROVE" ? "Business approved." : "Business rejected." });
      setNotes("");
      queue.reload();
      businesses.reload();
    } catch (err) {
      setNotice({ kind: "error", text: err instanceof ApiError ? err.message : "Decision failed." });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <Text variant="h1" className="font-bold text-2xl text-gray-800">Businesses</Text>

      <Card title="Verification queue">
        <div className="flex flex-wrap items-end gap-3 pb-4">
          <div className="flex gap-1">
            {QUEUE_STATUSES.map((s) => (
              <Button
                key={s}
                size="sm"
                variant={queueStatus === s ? "default" : "outline"}
                onClick={() => setQueueStatus(s)}
              >
                {s}
              </Button>
            ))}
          </div>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Decision notes (optional)"
            aria-label="Decision notes"
            className="w-72 rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <Notice notice={notice} />
        <div className="mt-3">
          <AsyncState
            loading={queue.loading}
            error={queue.error}
            isEmpty={!queue.data || queue.data.length === 0}
            emptyText={`No ${queueStatus.toLowerCase()} verification requests.`}
            onRetry={queue.reload}
          >
            {queue.data && (
              <SimpleTable
                rows={queue.data}
                rowKey={(v) => v.id}
                columns={[
                  { header: "Business", cell: (v) => v.business.name },
                  { header: "Category", cell: (v) => v.business.category || "-" },
                  { header: "Legal name", cell: (v) => v.legalName || "-" },
                  { header: "Registration no.", cell: (v) => v.registrationNo || "-" },
                  {
                    header: "Document",
                    cell: (v) =>
                      v.documentUrl ? (
                        <a href={v.documentUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                          Open
                        </a>
                      ) : (
                        "-"
                      ),
                  },
                  { header: "Submitted", cell: (v) => formatDate(v.submittedAt) },
                  { header: "Status", cell: (v) => <StatusPill value={v.status} /> },
                  {
                    header: "",
                    cell: (v) =>
                      v.status === "PENDING" ? (
                        <div className="flex gap-2">
                          <Button size="sm" disabled={busyId === v.id} onClick={() => decide(v.id, "APPROVE")}>
                            Approve
                          </Button>
                          <Button size="sm" variant="outline" disabled={busyId === v.id} onClick={() => decide(v.id, "REJECT")}>
                            Reject
                          </Button>
                        </div>
                      ) : null,
                  },
                ]}
              />
            )}
          </AsyncState>
        </div>
      </Card>

      <Card title="All businesses">
        <div className="flex flex-wrap items-end gap-3 pb-4">
          <select
            aria-label="Filter by verification"
            value={verification}
            onChange={(e) => {
              setPage(1);
              setVerification(e.target.value);
            }}
            className="rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">All verification states</option>
            <option value="UNVERIFIED">Unverified</option>
            <option value="PENDING">Pending</option>
            <option value="VERIFIED">Verified</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
        <AsyncState
          loading={businesses.loading}
          error={businesses.error}
          isEmpty={!businesses.data || businesses.data.items.length === 0}
          emptyText="No businesses match this filter."
          onRetry={businesses.reload}
        >
          {businesses.data && (
            <>
              <SimpleTable
                rows={businesses.data.items}
                rowKey={(b) => b.id}
                columns={[
                  { header: "Name", cell: (b) => b.name },
                  { header: "Category", cell: (b) => b.category || "-" },
                  { header: "Verification", cell: (b) => <StatusPill value={b.verification} /> },
                  { header: "Created", cell: (b) => formatDate(b.createdAt) },
                ]}
              />
              <Pager
                page={businesses.data.page}
                limit={businesses.data.limit}
                total={businesses.data.total}
                onPageChange={setPage}
              />
            </>
          )}
        </AsyncState>
      </Card>
    </div>
  );
}
