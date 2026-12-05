"use client";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Text } from "@/components/ui/Typography";
import { AsyncState } from "@/components/admin/AsyncState";
import { Pager } from "@/components/admin/Pager";
import { SimpleTable } from "@/components/admin/SimpleTable";
import { useFetch } from "@/hooks/useFetch";
import { formatDate, formatNaira, toQuery } from "@/lib/api";
import type { LedgerRow, Paged } from "@/types/admin";

const LIMIT = 20;

export default function LedgerPage() {
  const [page, setPage] = useState(1);
  const ledger = useFetch<Paged<LedgerRow>>(`admin/ledger${toQuery({ page, limit: LIMIT })}`);

  return (
    <div className="space-y-6">
      <Text variant="h1" className="font-bold text-2xl text-gray-800">Ledger</Text>
      <Card title="Wallet entries">
        <AsyncState
          loading={ledger.loading}
          error={ledger.error}
          isEmpty={!ledger.data || ledger.data.items.length === 0}
          emptyText="No ledger entries yet."
          onRetry={ledger.reload}
        >
          {ledger.data && (
            <>
              <SimpleTable
                rows={ledger.data.items}
                rowKey={(l) => l.id}
                columns={[
                  { header: "When", cell: (l) => formatDate(l.createdAt) },
                  { header: "Direction", cell: (l) => l.direction },
                  { header: "Amount", cell: (l) => formatNaira(l.amountKobo) },
                  { header: "Description", cell: (l) => l.description || "-" },
                  { header: "Reference", cell: (l) => <span className="font-mono text-xs">{l.reference || "-"}</span> },
                  { header: "Owner", cell: (l) => (l.wallet ? `${l.wallet.ownerType}${l.wallet.ownerId ? ` ${l.wallet.ownerId}` : ""}` : "-") },
                ]}
              />
              <Pager page={ledger.data.page} limit={ledger.data.limit} total={ledger.data.total} onPageChange={setPage} />
            </>
          )}
        </AsyncState>
      </Card>
    </div>
  );
}
