"use client";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Typography";
import { AsyncState } from "@/components/admin/AsyncState";
import { Pager } from "@/components/admin/Pager";
import { SimpleTable } from "@/components/admin/SimpleTable";
import { useFetch } from "@/hooks/useFetch";
import { formatDate, toQuery } from "@/lib/api";
import type { AuditLogRow, Paged } from "@/types/admin";

const LIMIT = 20;

export default function AuditLogsPage() {
  const [targetType, setTargetType] = useState("");
  const [draft, setDraft] = useState("");
  const [page, setPage] = useState(1);
  const logs = useFetch<Paged<AuditLogRow>>(`admin/audit-logs${toQuery({ targetType, page, limit: LIMIT })}`);

  const apply = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setTargetType(draft.trim());
  };

  return (
    <div className="space-y-6">
      <Text variant="h1" className="font-bold text-2xl text-gray-800">Audit log</Text>
      <Card title="Admin actions">
        <div className="flex flex-wrap items-end gap-3 pb-4">
          <form onSubmit={apply} className="flex gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Target type, e.g. USER"
              aria-label="Target type"
              className="w-64 rounded border border-gray-300 px-3 py-2 text-sm"
            />
            <Button type="submit" size="sm" variant="outline">Filter</Button>
          </form>
        </div>
        <AsyncState
          loading={logs.loading}
          error={logs.error}
          isEmpty={!logs.data || logs.data.items.length === 0}
          emptyText="No audit entries match this filter."
          onRetry={logs.reload}
        >
          {logs.data && (
            <>
              <SimpleTable
                rows={logs.data.items}
                rowKey={(l) => l.id}
                columns={[
                  { header: "When", cell: (l) => formatDate(l.createdAt) },
                  { header: "Actor", cell: (l) => l.actor?.email || l.actorId || "system" },
                  { header: "Action", cell: (l) => <span className="font-mono text-xs">{l.action}</span> },
                  { header: "Target", cell: (l) => `${l.targetType} ${l.targetId}` },
                  {
                    header: "Metadata",
                    cell: (l) => (
                      <span className="font-mono text-xs text-gray-600">
                        {l.metadata ? JSON.stringify(l.metadata).slice(0, 120) : "-"}
                      </span>
                    ),
                  },
                ]}
              />
              <Pager page={logs.data.page} limit={logs.data.limit} total={logs.data.total} onPageChange={setPage} />
            </>
          )}
        </AsyncState>
      </Card>
    </div>
  );
}
