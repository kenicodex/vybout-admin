"use client";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Typography";
import { AsyncState } from "@/components/admin/AsyncState";
import { Notice, type NoticeState } from "@/components/admin/Notice";
import { SimpleTable, StatusPill } from "@/components/admin/SimpleTable";
import { useFetch } from "@/hooks/useFetch";
import { ApiError, apiFetch, formatDate } from "@/lib/api";
import type { PlacementRow, PlacementTargetType } from "@/types/admin";

const TARGETS: PlacementTargetType[] = ["POST", "EVENT", "PLACE", "BUSINESS"];

export default function PlacementsPage() {
  const placements = useFetch<PlacementRow[]>("admin/placements");
  const [notice, setNotice] = useState<NoticeState>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [targetType, setTargetType] = useState<PlacementTargetType>("EVENT");
  const [targetId, setTargetId] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [creating, setCreating] = useState(false);

  const toggle = async (p: PlacementRow) => {
    setBusyId(p.id);
    setNotice(null);
    try {
      await apiFetch(`admin/placements/${encodeURIComponent(p.id)}`, { method: "PATCH", body: { active: !p.active } });
      setNotice({ kind: "success", text: `Placement ${p.active ? "paused" : "activated"}.` });
      placements.reload();
    } catch (err) {
      setNotice({ kind: "error", text: err instanceof ApiError ? err.message : "Update failed." });
    } finally {
      setBusyId(null);
    }
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const start = new Date(startsAt);
    const end = new Date(endsAt);
    if (!title.trim() || !targetId.trim() || !startsAt || !endsAt) {
      setNotice({ kind: "error", text: "Title, target ID, start and end are required." });
      return;
    }
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      setNotice({ kind: "error", text: "End must be after start." });
      return;
    }
    setCreating(true);
    setNotice(null);
    try {
      await apiFetch("admin/placements", {
        method: "POST",
        body: { title: title.trim(), targetType, targetId: targetId.trim(), startsAt: start.toISOString(), endsAt: end.toISOString() },
      });
      setNotice({ kind: "success", text: "Placement created." });
      setTitle("");
      setTargetId("");
      placements.reload();
    } catch (err) {
      setNotice({ kind: "error", text: err instanceof ApiError ? err.message : "Could not create placement." });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <Text variant="h1" className="font-bold text-2xl text-gray-800">Placements</Text>

      <Card title="Create placement">
        <form onSubmit={create} className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="flex flex-col gap-1 text-sm">
            Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} className="rounded border border-gray-300 px-3 py-2" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Target type
            <select value={targetType} onChange={(e) => setTargetType(e.target.value as PlacementTargetType)} className="rounded border border-gray-300 px-3 py-2">
              {TARGETS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Target ID
            <input value={targetId} onChange={(e) => setTargetId(e.target.value)} className="rounded border border-gray-300 px-3 py-2" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Starts
            <input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className="rounded border border-gray-300 px-3 py-2" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Ends
            <input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className="rounded border border-gray-300 px-3 py-2" />
          </label>
          <div className="flex items-end">
            <Button type="submit" loading={creating} disabled={creating}>Create placement</Button>
          </div>
        </form>
        <div className="mt-3"><Notice notice={notice} /></div>
      </Card>

      <Card title="All placements">
        <AsyncState
          loading={placements.loading}
          error={placements.error}
          isEmpty={!placements.data || placements.data.length === 0}
          emptyText="No placements yet."
          onRetry={placements.reload}
        >
          {placements.data && (
            <SimpleTable
              rows={placements.data}
              rowKey={(p) => p.id}
              columns={[
                { header: "Title", cell: (p) => p.title },
                { header: "Target", cell: (p) => `${p.targetType} ${p.targetId}` },
                { header: "Starts", cell: (p) => formatDate(p.startsAt) },
                { header: "Ends", cell: (p) => formatDate(p.endsAt) },
                { header: "State", cell: (p) => <StatusPill value={p.active ? "ACTIVE" : "SUSPENDED"} /> },
                {
                  header: "",
                  cell: (p) => (
                    <Button size="sm" variant="outline" disabled={busyId === p.id} onClick={() => toggle(p)}>
                      {p.active ? "Pause" : "Activate"}
                    </Button>
                  ),
                },
              ]}
            />
          )}
        </AsyncState>
      </Card>
    </div>
  );
}
