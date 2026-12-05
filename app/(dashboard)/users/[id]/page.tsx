"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Typography";
import { AsyncState } from "@/components/admin/AsyncState";
import { Notice, type NoticeState } from "@/components/admin/Notice";
import { StatusPill } from "@/components/admin/SimpleTable";
import { useFetch } from "@/hooks/useFetch";
import { useAuth } from "@/context/AuthContext";
import { ApiError, apiFetch, formatDate } from "@/lib/api";
import { ALL_ROLES, type AccountStatus, type AdminUserDetail, type Role } from "@/types/admin";

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isSuperAdmin, user: me } = useAuth();
  const { data, error, loading, reload } = useFetch<AdminUserDetail>(`admin/users/${encodeURIComponent(id)}`);

  const [notice, setNotice] = useState<NoticeState>(null);
  const [busy, setBusy] = useState(false);
  const [draftRoles, setDraftRoles] = useState<Role[]>([]);

  useEffect(() => {
    if (data) setDraftRoles(data.roles);
  }, [data]);

  const run = async (fn: () => Promise<unknown>, success: string) => {
    setBusy(true);
    setNotice(null);
    try {
      await fn();
      setNotice({ kind: "success", text: success });
      reload();
    } catch (err) {
      setNotice({ kind: "error", text: err instanceof ApiError ? err.message : "Action failed." });
    } finally {
      setBusy(false);
    }
  };

  const setStatus = (status: AccountStatus) =>
    run(
      () => apiFetch(`admin/users/${encodeURIComponent(id)}/status`, { method: "PATCH", body: { status } }),
      status === "SUSPENDED" ? "Account suspended." : "Account activated.",
    );

  const saveRoles = () => {
    if (draftRoles.length === 0) {
      setNotice({ kind: "error", text: "Select at least one role." });
      return;
    }
    return run(
      () => apiFetch(`admin/users/${encodeURIComponent(id)}/roles`, { method: "PATCH", body: { roles: draftRoles } }),
      "Roles updated.",
    );
  };

  const toggleRole = (role: Role) =>
    setDraftRoles((prev) => (prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]));

  const isSelf = me?.id === id;

  return (
    <div className="space-y-6">
      <Link href="/users" className="text-sm text-blue-600 hover:underline">&larr; Back to users</Link>
      <AsyncState loading={loading} error={error} isEmpty={!data} emptyText="User not found." onRetry={reload}>
        {data && (
          <>
            <Card title="Account">
              <Text variant="h2" className="text-xl font-semibold">{data.profile?.displayName || data.email}</Text>
              <dl className="mt-3 grid grid-cols-1 gap-2 text-sm md:grid-cols-2">
                <div><dt className="text-gray-500">Email</dt><dd>{data.email}</dd></div>
                <div><dt className="text-gray-500">Username</dt><dd>{data.profile?.username || "-"}</dd></div>
                <div><dt className="text-gray-500">Status</dt><dd><StatusPill value={data.status} /></dd></div>
                <div><dt className="text-gray-500">Joined</dt><dd>{formatDate(data.createdAt)}</dd></div>
                <div><dt className="text-gray-500">City</dt><dd>{data.profile?.city || "-"}</dd></div>
                <div><dt className="text-gray-500">Roles</dt><dd>{data.roles.join(", ")}</dd></div>
              </dl>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                {data.status === "ACTIVE" ? (
                  <Button variant="outline" disabled={busy || isSelf} onClick={() => setStatus("SUSPENDED")}>
                    Suspend account
                  </Button>
                ) : (
                  <Button variant="outline" disabled={busy} onClick={() => setStatus("ACTIVE")}>
                    Activate account
                  </Button>
                )}
                {isSelf && <span className="text-xs text-gray-500">You cannot suspend your own account.</span>}
              </div>
            </Card>

            <Card title="Activity">
              <ul className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
                <li>Posts: <strong>{data._count.posts}</strong></li>
                <li>Reviews: <strong>{data._count.reviews}</strong></li>
                <li>Reservations: <strong>{data._count.reservations}</strong></li>
                <li>Followers: <strong>{data._count.followers}</strong></li>
              </ul>
              <h3 className="mt-4 text-sm font-semibold text-gray-700">Business memberships</h3>
              {data.memberships.length === 0 ? (
                <p className="text-sm text-gray-500">None.</p>
              ) : (
                <ul className="mt-1 list-disc pl-5 text-sm">
                  {data.memberships.map((m) => (
                    <li key={`${m.business.id}-${m.role}`}>{m.business.name} ({m.role})</li>
                  ))}
                </ul>
              )}
            </Card>

            <Card title="Roles">
              {isSuperAdmin ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-4 text-sm">
                    {ALL_ROLES.map((role) => (
                      <label key={role} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={draftRoles.includes(role)}
                          onChange={() => toggleRole(role)}
                          disabled={busy || (isSelf && role === "SUPER_ADMIN")}
                        />
                        {role}
                      </label>
                    ))}
                  </div>
                  <Button size="sm" onClick={saveRoles} disabled={busy}>Save roles</Button>
                </div>
              ) : (
                <p className="text-sm text-gray-600">Only super admins can change roles.</p>
              )}
            </Card>
            <Notice notice={notice} />
          </>
        )}
      </AsyncState>
    </div>
  );
}
