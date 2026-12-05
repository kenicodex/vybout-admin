"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "../ui/Button";
import { Text } from "../ui/Typography";
import { Menu } from "lucide-react";
import { SideBarContent } from "./Sidebar";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const router = useRouter();

  const name = user?.displayName || user?.email || "Admin";
  const roleLabel = user?.roles.includes("SUPER_ADMIN") ? "Super admin" : "Admin";

  const handleSignOut = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <header className="w-full bg-white shadow px-4 py-3 flex items-center justify-between md:justify-end sticky top-0 z-40">
      <div className="flex items-center md:hidden">
        <Button variant="ghost" size="md" onClick={() => setOpen(!open)} aria-label="Toggle sidebar" className="p-2">
          <Menu className="w-6 h-6 text-gray-700" />
        </Button>
      </div>
      <Text variant="h2" className="hidden md:block font-bold text-lg text-gray-800 mr-auto">
        Welcome{user ? `, ${name}` : ""}
      </Text>
      <nav className="flex items-center gap-4">
        <span className="hidden sm:inline text-xs text-gray-500">{roleLabel}</span>
        <Button variant="outline" size="sm" onClick={handleSignOut}>Sign out</Button>
      </nav>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 md:hidden" onClick={() => setOpen(false)}>
          <aside className="absolute left-0 top-0 h-full w-64" onClick={(e) => e.stopPropagation()}>
            <SideBarContent />
          </aside>
        </div>
      )}
    </header>
  );
}
