import { Button } from "@/components/ui/Button";

/** Renders loading, error (with retry), empty, or the children for a loaded resource. */
export function AsyncState({
  loading,
  error,
  isEmpty,
  emptyText = "No records found.",
  onRetry,
  children,
}: {
  loading: boolean;
  error: string | null;
  isEmpty: boolean;
  emptyText?: string;
  onRetry?: () => void;
  children: React.ReactNode;
}) {
  if (loading) return <p className="py-8 text-center text-sm text-gray-500">Loading...</p>;
  if (error) {
    return (
      <div role="alert" className="flex items-center justify-between gap-4 rounded border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        <span>{error}</span>
        {onRetry && (
          <Button size="sm" variant="outline" onClick={onRetry}>
            Retry
          </Button>
        )}
      </div>
    );
  }
  if (isEmpty) return <p className="py-8 text-center text-sm text-gray-500">{emptyText}</p>;
  return <>{children}</>;
}
