export interface Column<T> {
  header: string;
  cell: (row: T) => React.ReactNode;
  className?: string;
}

/** Plain table for server-paged or server-filtered data. Rendering only, no client-side state. */
export function SimpleTable<T>({
  columns,
  rows,
  rowKey,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((c) => (
              <th key={c.header} className="px-4 py-2 text-left font-medium text-gray-700 whitespace-nowrap">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-t border-gray-100 align-top hover:bg-gray-50">
              {columns.map((c) => (
                <td key={c.header} className={`px-4 py-3 ${c.className ?? ""}`}>
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function StatusPill({ value }: { value: string }) {
  const tone =
    ["ACTIVE", "PUBLISHED", "VERIFIED", "PAID", "SUCCESS", "RESOLVED", "COMPLETED"].includes(value)
      ? "bg-green-100 text-green-800"
      : ["SUSPENDED", "REMOVED", "REJECTED", "FAILED", "CANCELLED", "DISPUTED", "HIDDEN", "REFUNDED"].includes(value)
        ? "bg-red-100 text-red-800"
        : ["PENDING", "OPEN", "REQUESTED", "IN_PROGRESS", "DRAFT"].includes(value)
          ? "bg-amber-100 text-amber-800"
          : "bg-gray-100 text-gray-700";
  return <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${tone}`}>{value}</span>;
}
