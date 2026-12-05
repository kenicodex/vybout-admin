"use client";
import { Card } from "@/components/ui/Card";
import { Text } from "@/components/ui/Typography";
import { AsyncState } from "@/components/admin/AsyncState";
import { useFetch } from "@/hooks/useFetch";
import { formatNaira } from "@/lib/api";
import type { DashboardStats } from "@/types/admin";

function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <Card>
      <Text variant="small">{label}</Text>
      <Text variant="h1" className="text-3xl font-bold text-gray-800 mt-1">
        {value}
      </Text>
      {hint && <Text variant="small" className="mt-1">{hint}</Text>}
    </Card>
  );
}

export default function DashboardPage() {
  const { data, error, loading, reload } = useFetch<DashboardStats>("admin/dashboard");

  return (
    <div className="space-y-8">
      <Text variant="h1" className="font-bold text-2xl text-gray-800">Dashboard</Text>
      <AsyncState loading={loading} error={error} isEmpty={!data} onRetry={reload}>
        {data && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Stat label="Users" value={data.users.total} hint={`${data.users.active} active`} />
              <Stat
                label="Businesses"
                value={data.businesses.total}
                hint={`${data.businesses.verified} verified, ${data.businesses.pendingVerifications} pending review`}
              />
              <Stat label="Posts" value={data.content.posts} hint={`${data.content.events} events`} />
              <Stat label="Open reports" value={data.moderation.openReports} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Stat
                label="Successful payments"
                value={formatNaira(data.payments.grossKobo)}
                hint={`${data.payments.successfulCount} payments`}
              />
              <Stat label="Platform commission" value={formatNaira(data.platform.commissionKobo)} />
              <Stat label="Paid out" value={formatNaira(data.payouts.paidKobo)} />
            </div>
            <Card title="Campaigns by status">
              {Object.keys(data.campaigns).length === 0 ? (
                <Text variant="small">No campaigns yet.</Text>
              ) : (
                <ul className="flex flex-wrap gap-6 text-sm">
                  {Object.entries(data.campaigns).map(([status, count]) => (
                    <li key={status}>
                      <span className="text-gray-500">{status}: </span>
                      <span className="font-semibold text-gray-800">{count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </>
        )}
      </AsyncState>
    </div>
  );
}
