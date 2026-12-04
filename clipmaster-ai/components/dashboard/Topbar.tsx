"use client";

import { Menu, Plus, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { useDemoStore } from "@/lib/store";
import { dashboardNav } from "./nav";
import { SidebarContent } from "./Sidebar";

export function Topbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { settings } = useDemoStore();
  const current = [...dashboardNav].reverse().find((n) => pathname.startsWith(n.href));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-ink-700 bg-ink-950/80 px-4 backdrop-blur sm:px-6">
        <div className="flex items-center gap-3">
          <button className="rounded-lg p-2 text-zinc-300 hover:bg-ink-800 lg:hidden" onClick={() => setOpen(true)} aria-label="Open navigation">
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-semibold text-white">{current?.label ?? "Dashboard"}</h1>
        </div>
        <div className="flex items-center gap-3">
          <ButtonLink href="/dashboard/upload" size="sm" className="hidden sm:inline-flex">
            <Plus className="h-4 w-4" /> New project
          </ButtonLink>
          <span
            className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-accent-500 text-sm font-semibold text-white"
            title={settings.displayName}
          >
            {settings.displayName.trim().charAt(0).toUpperCase() || "C"}
          </span>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 border-r border-ink-700 bg-ink-900">
            <button className="absolute right-3 top-4 rounded-lg p-2 text-zinc-400 hover:bg-ink-800" onClick={() => setOpen(false)} aria-label="Close navigation">
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
