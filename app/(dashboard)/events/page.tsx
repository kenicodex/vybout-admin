"use client";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Typography";
import { AsyncState } from "@/components/admin/AsyncState";
import { Pager } from "@/components/admin/Pager";
import { SimpleTable, StatusPill } from "@/components/admin/SimpleTable";
import { useFetch } from "@/hooks/useFetch";
import { formatDate, toQuery } from "@/lib/api";
import type { EventRow, EventStatus, Paged } from "@/types/admin";

const LIMIT = 20;
const STATUSES: EventStatus[] = ["DRAFT", "PUBLISHED", "CANCELLED", "REMOVED"];

export default function EventsPage() {
  const [status, setStatus] = useState<EventStatus | "">("");
  const [page, setPage] = useState(1);
  const events = useFetch<Paged<EventRow>>(`admin/events${toQuery({ status, page, limit: LIMIT })}`);

  return (
    <div className="space-y-6">
      <Text variant="h1" className="font-bold text-2xl text-gray-800">Events</Text>
      <Card title="All events">
        <div className="flex flex-wrap gap-1 pb-4">
          <Button size="sm" variant={status === "" ? "default" : "outline"} onClick={() => { setPage(1); setStatus(""); }}>All</Button>
          {STATUSES.map((s) => (
            <Button key={s} size="sm" variant={status === s ? "default" : "outline"} onClick={() => { setPage(1); setStatus(s); }}>
              {s}
            </Button>
          ))}
        </div>
        <AsyncState
          loading={events.loading}
          error={events.error}
          isEmpty={!events.data || events.data.items.length === 0}
          emptyText="No events match this filter."
          onRetry={events.reload}
        >
          {events.data && (
            <>
              <SimpleTable
                rows={events.data.items}
                rowKey={(e) => e.id}
                columns={[
                  { header: "Title", cell: (e) => e.title },
                  { header: "Type", cell: (e) => e.type || "-" },
                  { header: "Venue", cell: (e) => e.venueName || "-" },
                  { header: "Starts", cell: (e) => formatDate(e.startsAt) },
                  { header: "Status", cell: (e) => <StatusPill value={e.status} /> },
                ]}
              />
              <Pager page={events.data.page} limit={events.data.limit} total={events.data.total} onPageChange={setPage} />
            </>
          )}
        </AsyncState>
      </Card>
    </div>
  );
}
