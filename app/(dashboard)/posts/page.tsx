import { redirect } from "next/navigation";

// The backend has no admin post-list endpoint. Post moderation runs through reports.
export default function PostsPage() {
  redirect("/reports");
}
