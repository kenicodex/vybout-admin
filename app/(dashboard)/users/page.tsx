"use client";
import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Typography";
import { AsyncState } from "@/components/admin/AsyncState";
import { Pager } from "@/components/admin/Pager";
import { SimpleTable, StatusPill } from "@/components/admin/SimpleTable";
import { useFetch } from "@/hooks/useFetch";
import { formatDate, toQuery } from "@/lib/api";
import type { AdminUserRow, Paged } from "@/types/admin";

const LIMIT = 20;

export default function UsersPage() {
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const path = `admin/users${toQuery({ q, status, page, limit: LIMIT })}`;
  const { data, error, loading, reload } = useFetch<Paged<AdminUserRow>>(path);

  const applySearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setQ(search.trim());
  };

  return (
    <div className="space-y-6">
      <Text variant="h1" className="font-bold text-2xl text-gray-800">Users</Text>
      <Card title="All users">
        <div className="flex flex-wrap items-end gap-3 pb-4">
          <form onSubmit={applySearch} className="flex gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search email or name"
              aria-label="Search users"
              className="w-64 rounded border border-gray-300 px-3 py-2 text-sm"
            />
            <Button type="submit" size="sm" variant="outline">Search</Button>
          </form>
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
            className="rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>

        <AsyncState
          loading={loading}
          error={error}
          isEmpty={!data || data.items.length === 0}
          emptyText="No users match these filters."
          onRetry={reload}
        >
          {data && (
            <>
              <SimpleTable
                rows={data.items}
                rowKey={(u) => u.id}
                columns={[
                  { header: "Name", cell: (u) => u.displayName || "-" },
                  { header: "Email", cell: (u) => u.email },
                  { header: "Roles", cell: (u) => u.roles.join(", ") },
                  { header: "Status", cell: (u) => <StatusPill value={u.status} /> },
                  { header: "Joined", cell: (u) => formatDate(u.createdAt) },
                  {
                    header: "",
                    cell: (u) => (
                      <Link href={`/users/${u.id}`} className="text-blue-600 hover:underline">
                        View
                      </Link>
                    ),
                  },
                ]}
              />
              <Pager page={data.page} limit={data.limit} total={data.total} onPageChange={setPage} />
            </>
          )}
        </AsyncState>
      </Card>
    </div>
  );
}
