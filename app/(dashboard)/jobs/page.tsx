import { redirect } from "next/navigation";

// The backend has no jobs endpoint. The closest real admin list is events.
export default function JobsPage() {
  redirect("/events");
}
