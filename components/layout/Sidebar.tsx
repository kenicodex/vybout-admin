"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Card } from "../ui/Card";
import { Text } from "../ui/Typography";
import {
  Users, Settings, Building2, FileText, LayoutDashboard, Ticket, Wallet, Banknote, Tags,
  Megaphone, ScrollText, Receipt, Flag, Star, MapPin, CalendarDays,
} from "lucide-react";

const navGroups: { label: string; links: { href: string; label: string; icon: React.ElementType }[] }[] = [
  {
    label: "Overview",
    links: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "People & business",
    links: [
      { href: "/users", label: "Users", icon: Users },
      { href: "/businesses", label: "Businesses", icon: Building2 },
    ],
  },
  {
    label: "Moderation",
    links: [{ href: "/reports", label: "Reports", icon: Flag }],
  },
  {
    label: "Catalog",
    links: [
      { href: "/events", label: "Events", icon: CalendarDays },
      { href: "/campaigns", label: "Campaigns", icon: Megaphone },
      { href: "/categories", label: "Categories", icon: Tags },
      { href: "/placements", label: "Placements", icon: Star },
    ],
  },
  {
    label: "Money",
    links: [
      { href: "/payments", label: "Payments", icon: Ticket },
      { href: "/ledger", label: "Ledger", icon: Receipt },
      { href: "/payouts", label: "Payouts", icon: Banknote },
    ],
  },
  {
    label: "System",
    links: [
      { href: "/announcements", label: "Announcements", icon: FileText },
      { href: "/audit-logs", label: "Audit log", icon: ScrollText },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export const SideBarContent = () => {
  const pathname = usePathname();
  return (
    <Card className="flex flex-col h-full p-4 overflow-y-auto">
      <div className="flex items-center gap-2 mb-6">
        <Image src="/images/vybout-logo.svg" alt="VyBout admin logo" width={32} height={32} className="mr-2" />
        <Text variant="h2" className="font-bold text-lg text-gray-800">VyBout admin</Text>
      </div>
      <nav className="flex flex-col gap-4">
        {navGroups.map((group) => (
          <div key={group.label} className="flex flex-col gap-1">
            <span className="px-3 text-xs font-semibold uppercase tracking-wide text-gray-400">{group.label}</span>
            {group.links.map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-3 px-3 py-2 rounded transition-colors text-gray-700 hover:bg-gray-100 ${isActive ? "bg-gray-200 text-gray-900" : ""}`}
                >
                  <Icon size={18} className={isActive ? "text-gray-900" : "text-gray-500"} />
                  <span className="text-sm">{label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="mt-auto pt-8">
        <Text variant="p" className="text-xs text-gray-400">&copy; {new Date().getFullYear()} VyBout admin</Text>
      </div>
    </Card>
  );
};

export default function Sidebar() {
  return (
    <aside className="hidden md:flex md:flex-col md:w-64 h-screen bg-white border-r shadow-sm fixed top-0 left-0 z-30">
      <SideBarContent />
    </aside>
  );
}
