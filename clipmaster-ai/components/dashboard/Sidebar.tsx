"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";
import { dashboardNav } from "./nav";

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Logo href="/" />
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Dashboard">
        {dashboardNav.map(({ href, label, icon: Icon }) => {
          const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition",
                active ? "bg-gradient-to-r from-brand-600/25 to-accent-500/10 text-white" : "text-zinc-400 hover:bg-ink-800 hover:text-white",
              )}
            >
              <Icon className={cn("h-4 w-4", active && "text-brand-400")} />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="m-3 rounded-xl border border-ink-700 bg-ink-850 p-4 text-xs text-zinc-400">
        <p className="font-medium text-zinc-200">Preview mode</p>
        <p className="mt-1">Data is stored only in this browser. AI processing isn&apos;t connected yet.</p>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-ink-700 bg-ink-900 lg:block">
      <SidebarContent />
    </aside>
  );
}
