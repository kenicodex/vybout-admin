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
import type { ContentStatus, Paged, ReportRow, ReportStatus, TargetType } from "@/types/admin";

const LIMIT = 20;
const TARGET_TYPES: TargetType[] = ["POST", "COMMENT", "REVIEW", "EVENT", "PLACE", "USER", "BUSINESS"];
const CONTENT_STATUSES: ContentStatus[] = ["PUBLISHED", "HIDDEN", "REMOVED"];
type ReportAction = "HIDE_CONTENT" | "REMOVE_CONTENT" | "DISMISS";

export default function ReportsPage() {
  const [status, setStatus] = useState<ReportStatus>("OPEN");
  const [page, setPage] = useState(1);
  const [resolution, setResolution] = useState("");
  const [notice, setNotice] = useState<NoticeState>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Direct content status change (for content that has no report)
  const [contentType, setContentType] = useState<TargetType>("POST");
  const [contentId, setContentId] = useState("");
  const [contentStatus, setContentStatus] = useState<ContentStatus>("HIDDEN");
  const [contentBusy, setContentBusy] = useState(false);
  const [contentNotice, setContentNotice] = useState<NoticeState>(null);

  const reports = useFetch<Paged<ReportRow>>(`admin/reports${toQuery({ status, page, limit: LIMIT })}`);

  const resolve = async (report: ReportRow, action: ReportAction) => {
    if (!resolution.trim()) {
      setNotice({ kind: "error", text: "Add a resolution note before resolving a report." });
      return;
    }
    setBusyId(report.id);
    setNotice(null);
    try {
      await apiFetch(`admin/reports/${encodeURIComponent(report.id)}/resolve`, {
        method: "POST",
        body: { action, resolution: resolution.trim() },
      });
      setNotice({ kind: "success", text: "Report resolved." });
      setResolution("");
      reports.reload();
    } catch (err) {
      setNotice({ kind: "error", text: err instanceof ApiError ? err.message : "Could not resolve report." });
    } finally {
      setBusyId(null);
    }
  };

  const setContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contentId.trim()) {
      setContentNotice({ kind: "error", text: "Enter the content ID." });
      return;
    }
    setContentBusy(true);
    setContentNotice(null);
    try {
      await apiFetch(
        `admin/content/${contentType}/${encodeURIComponent(contentId.trim())}/status`,
        { method: "PUT", body: { status: contentStatus } },
      );
      setContentNotice({ kind: "success", text: `${contentType} set to ${contentStatus}.` });
      setContentId("");
    } catch (err) {
      setContentNotice({ kind: "error", text: err instanceof ApiError ? err.message : "Could not update content." });
    } finally {
      setContentBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <Text variant="h1" className="font-bold text-2xl text-gray-800">Reports and moderation</Text>

      <Card title="Reports">
        <div className="flex flex-wrap items-end gap-3 pb-4">
          <div className="flex gap-1">
            {(["OPEN", "RESOLVED", "DISMISSED"] as ReportStatus[]).map((s) => (
              <Button
                key={s}
                size="sm"
                variant={status === s ? "default" : "outline"}
                onClick={() => {
                  setPage(1);
                  setStatus(s);
                }}
              >
                {s}
              </Button>
            ))}
          </div>
          <input
            value={resolution}
            onChange={(e) => setResolution(e.target.value)}
            placeholder="Resolution note (required to resolve)"
            aria-label="Resolution note"
            className="w-96 rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <Notice notice={notice} />
        <div className="mt-3">
          <AsyncState
            loading={reports.loading}
            error={reports.error}
            isEmpty={!reports.data || reports.data.items.length === 0}
            emptyText={`No ${status.toLowerCase()} reports.`}
            onRetry={reports.reload}
          >
            {reports.data && (
              <>
                <SimpleTable
                  rows={reports.data.items}
                  rowKey={(r) => r.id}
                  columns={[
                    { header: "Target", cell: (r) => `${r.targetType} ${r.targetId}` },
                    { header: "Reason", cell: (r) => r.reason },
                    { header: "Reported", cell: (r) => formatDate(r.createdAt) },
                    { header: "Status", cell: (r) => <StatusPill value={r.status} /> },
                    { header: "Resolution", cell: (r) => r.resolution || "-" },
                    {
                      header: "",
                      cell: (r) =>
                        r.status === "OPEN" ? (
                          <div className="flex flex-wrap gap-2">
                            <Button size="sm" variant="outline" disabled={busyId === r.id} onClick={() => resolve(r, "HIDE_CONTENT")}>
                              Hide
                            </Button>
                            <Button size="sm" variant="outline" disabled={busyId === r.id} onClick={() => resolve(r, "REMOVE_CONTENT")}>
                              Remove
                            </Button>
                            <Button size="sm" variant="outline" disabled={busyId === r.id} onClick={() => resolve(r, "DISMISS")}>
                              Dismiss
                            </Button>
                          </div>
                        ) : null,
                    },
                  ]}
                />
                <Pager page={reports.data.page} limit={reports.data.limit} total={reports.data.total} onPageChange={setPage} />
              </>
            )}
          </AsyncState>
        </div>
      </Card>

      <Card title="Set content status">
        <form onSubmit={setContent} className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm">
            Type
            <select value={contentType} onChange={(e) => setContentType(e.target.value as TargetType)} className="rounded border border-gray-300 px-3 py-2">
              {TARGET_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Content ID
            <input value={contentId} onChange={(e) => setContentId(e.target.value)} className="w-72 rounded border border-gray-300 px-3 py-2" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Status
            <select value={contentStatus} onChange={(e) => setContentStatus(e.target.value as ContentStatus)} className="rounded border border-gray-300 px-3 py-2">
              {CONTENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <Button type="submit" loading={contentBusy} disabled={contentBusy}>Apply</Button>
        </form>
        <div className="mt-3"><Notice notice={contentNotice} /></div>
      </Card>
    </div>
  );
}
