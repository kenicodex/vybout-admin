"use client";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Typography";
import { AsyncState } from "@/components/admin/AsyncState";
import { Notice, type NoticeState } from "@/components/admin/Notice";
import { SimpleTable } from "@/components/admin/SimpleTable";
import { useFetch } from "@/hooks/useFetch";
import { useAuth } from "@/context/AuthContext";
import { ApiError, apiFetch, formatDate } from "@/lib/api";
import type { SettingRow } from "@/types/admin";

const COMMISSION_KEY = "commission_bps";

function displayValue(value: unknown): string {
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean"
    ? String(value)
    : JSON.stringify(value);
}

export default function SettingsPage() {
  const { isSuperAdmin } = useAuth();
  const settings = useFetch<SettingRow[]>("admin/settings");
  const [notice, setNotice] = useState<NoticeState>(null);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState("");

  const current = settings.data?.find((s) => s.key === COMMISSION_KEY);

  useEffect(() => {
    if (current && typeof current.value === "number") setDraft(String(current.value));
  }, [current]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const bps = Number(draft);
    if (!draft.trim() || !Number.isInteger(bps) || bps < 0 || bps > 5000) {
      setNotice({ kind: "error", text: "Commission must be a whole number of basis points between 0 and 5000." });
      return;
    }
    setSaving(true);
    try {
      await apiFetch(`admin/settings/${COMMISSION_KEY}`, { method: "PUT", body: { value: bps } });
      setNotice({ kind: "success", text: `Commission set to ${(bps / 100).toFixed(2)}% (${bps} bps).` });
      settings.reload();
    } catch (err) {
      setNotice({ kind: "error", text: err instanceof ApiError ? err.message : "Could not save setting." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Text variant="h1" className="font-bold text-2xl text-gray-800">Settings</Text>

      <Card title="Platform commission">
        <p className="mb-3 text-sm text-gray-600">
          Commission charged on payments, in basis points (100 bps = 1%). Allowed range 0 to 5000.
        </p>
        <form onSubmit={save} className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm">
            commission_bps
            <input
              type="number"
              min={0}
              max={5000}
              step={1}
              value={draft}
              disabled={!isSuperAdmin || saving}
              onChange={(e) => setDraft(e.target.value)}
              className="w-40 rounded border border-gray-300 px-3 py-2 disabled:bg-gray-100"
            />
          </label>
          {isSuperAdmin ? (
            <Button type="submit" loading={saving} disabled={saving}>Save</Button>
          ) : (
            <span className="text-sm text-gray-500">Only super admins can change settings.</span>
          )}
        </form>
        <div className="mt-3"><Notice notice={notice} /></div>
        {settings.data && !current && (
          <p className="mt-3 text-xs text-gray-500">No value stored yet. The backend default applies until one is saved.</p>
        )}
      </Card>

      <Card title="Stored settings">
        <AsyncState
          loading={settings.loading}
          error={settings.error}
          isEmpty={!settings.data || settings.data.length === 0}
          emptyText="No settings stored yet."
          onRetry={settings.reload}
        >
          {settings.data && (
            <SimpleTable
              rows={settings.data}
              rowKey={(s) => s.key}
              columns={[
                { header: "Key", cell: (s) => <span className="font-mono text-xs">{s.key}</span> },
                { header: "Value", cell: (s) => displayValue(s.value) },
                { header: "Updated", cell: (s) => formatDate(s.updatedAt) },
              ]}
            />
          )}
        </AsyncState>
      </Card>
    </div>
  );
}
