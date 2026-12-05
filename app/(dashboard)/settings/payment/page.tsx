import { redirect } from "next/navigation";

// Placeholder section with no backend endpoint. Only commission_bps is wired (see /settings).
export default function SettingsSectionPage() {
  redirect("/settings");
}
