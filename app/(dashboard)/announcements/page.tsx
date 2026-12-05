"use client";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Typography";
import { Notice, type NoticeState } from "@/components/admin/Notice";
import { ApiError, apiFetch } from "@/lib/api";

type Audience = "ALL" | "CREATORS" | "BUSINESSES";

export default function AnnouncementsPage() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<Audience>("ALL");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<NoticeState>(null);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (!title.trim() || !body.trim()) {
      setNotice({ kind: "error", text: "Title and message are required." });
      return;
    }
    const audienceLabel = audience === "ALL" ? "all active users" : audience.toLowerCase();
    if (!window.confirm(`Send this announcement to ${audienceLabel}? This cannot be undone.`)) return;

    setSending(true);
    try {
      const result = await apiFetch<{ recipients: number }>("admin/announcements", {
        method: "POST",
        body: { title: title.trim(), body: body.trim(), audience },
      });
      setNotice({ kind: "success", text: `Announcement sent to ${result.recipients} recipient(s).` });
      setTitle("");
      setBody("");
    } catch (err) {
      setNotice({ kind: "error", text: err instanceof ApiError ? err.message : "Could not send announcement." });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <Text variant="h1" className="font-bold text-2xl text-gray-800">Announcements</Text>
      <Card title="Send announcement">
        <form onSubmit={send} className="space-y-3">
          <label className="flex flex-col gap-1 text-sm">
            Title (max 120)
            <input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} className="rounded border border-gray-300 px-3 py-2" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Message (max 1000)
            <textarea value={body} maxLength={1000} rows={4} onChange={(e) => setBody(e.target.value)} className="rounded border border-gray-300 px-3 py-2" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Audience
            <select value={audience} onChange={(e) => setAudience(e.target.value as Audience)} className="w-64 rounded border border-gray-300 px-3 py-2">
              <option value="ALL">All active users</option>
              <option value="CREATORS">Creators</option>
              <option value="BUSINESSES">Businesses</option>
            </select>
          </label>
          <Button type="submit" loading={sending} disabled={sending}>Send</Button>
        </form>
        <div className="mt-3"><Notice notice={notice} /></div>
      </Card>
    </div>
  );
}
