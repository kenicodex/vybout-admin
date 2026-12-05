"use client";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Typography";
import { AsyncState } from "@/components/admin/AsyncState";
import { Notice, type NoticeState } from "@/components/admin/Notice";
import { SimpleTable, StatusPill } from "@/components/admin/SimpleTable";
import { useFetch } from "@/hooks/useFetch";
import { ApiError, apiFetch, toQuery } from "@/lib/api";
import type { CategoryKind, CategoryRow } from "@/types/admin";

const KINDS: CategoryKind[] = ["LOCATION", "EVENT", "BUSINESS"];

export default function CategoriesPage() {
  const [kind, setKind] = useState<CategoryKind | "">("");
  const [notice, setNotice] = useState<NoticeState>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const categories = useFetch<CategoryRow[]>(`admin/categories${toQuery({ kind })}`);

  const [newKind, setNewKind] = useState<CategoryKind>("EVENT");
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [creating, setCreating] = useState(false);

  const toggle = async (c: CategoryRow) => {
    setBusyId(c.id);
    setNotice(null);
    try {
      await apiFetch(`admin/categories/${encodeURIComponent(c.id)}`, { method: "PATCH", body: { active: !c.active } });
      setNotice({ kind: "success", text: `${c.name} ${c.active ? "deactivated" : "activated"}.` });
      categories.reload();
    } catch (err) {
      setNotice({ kind: "error", text: err instanceof ApiError ? err.message : "Update failed." });
    } finally {
      setBusyId(null);
    }
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    const slug = newSlug.trim().toLowerCase();
    if (!name || !slug) {
      setNotice({ kind: "error", text: "Name and slug are required." });
      return;
    }
    setCreating(true);
    setNotice(null);
    try {
      await apiFetch("admin/categories", { method: "POST", body: { kind: newKind, name, slug } });
      setNotice({ kind: "success", text: `Category "${name}" created.` });
      setNewName("");
      setNewSlug("");
      categories.reload();
    } catch (err) {
      setNotice({ kind: "error", text: err instanceof ApiError ? err.message : "Could not create category." });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <Text variant="h1" className="font-bold text-2xl text-gray-800">Categories</Text>

      <Card title="Add category">
        <form onSubmit={create} className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm">
            Kind
            <select value={newKind} onChange={(e) => setNewKind(e.target.value as CategoryKind)} className="rounded border border-gray-300 px-3 py-2">
              {KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Name
            <input value={newName} onChange={(e) => setNewName(e.target.value)} className="rounded border border-gray-300 px-3 py-2" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Slug
            <input value={newSlug} onChange={(e) => setNewSlug(e.target.value)} className="rounded border border-gray-300 px-3 py-2" />
          </label>
          <Button type="submit" loading={creating} disabled={creating}>Create</Button>
        </form>
      </Card>

      <Card title="All categories">
        <div className="flex flex-wrap gap-1 pb-4">
          <Button size="sm" variant={kind === "" ? "default" : "outline"} onClick={() => setKind("")}>All</Button>
          {KINDS.map((k) => (
            <Button key={k} size="sm" variant={kind === k ? "default" : "outline"} onClick={() => setKind(k)}>{k}</Button>
          ))}
        </div>
        <Notice notice={notice} />
        <div className="mt-3">
          <AsyncState
            loading={categories.loading}
            error={categories.error}
            isEmpty={!categories.data || categories.data.length === 0}
            emptyText="No categories yet."
            onRetry={categories.reload}
          >
            {categories.data && (
              <SimpleTable
                rows={categories.data}
                rowKey={(c) => c.id}
                columns={[
                  { header: "Name", cell: (c) => c.name },
                  { header: "Slug", cell: (c) => <span className="font-mono text-xs">{c.slug}</span> },
                  { header: "Kind", cell: (c) => c.kind },
                  { header: "State", cell: (c) => <StatusPill value={c.active ? "ACTIVE" : "SUSPENDED"} /> },
                  {
                    header: "",
                    cell: (c) => (
                      <Button size="sm" variant="outline" disabled={busyId === c.id} onClick={() => toggle(c)}>
                        {c.active ? "Deactivate" : "Activate"}
                      </Button>
                    ),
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
