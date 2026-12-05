export type NoticeState = { kind: "success" | "error"; text: string } | null;

/** Feedback line after a mutation (success or error from the API). */
export function Notice({ notice }: { notice: NoticeState }) {
  if (!notice) return null;
  const styles =
    notice.kind === "success"
      ? "border-green-200 bg-green-50 text-green-700"
      : "border-red-200 bg-red-50 text-red-700";
  return (
    <div role={notice.kind === "error" ? "alert" : "status"} className={`rounded border px-4 py-2 text-sm ${styles}`}>
      {notice.text}
    </div>
  );
}
