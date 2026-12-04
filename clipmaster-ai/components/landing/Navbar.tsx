"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";

const links = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#pricing", label: "Pricing" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-ink-700/60 bg-ink-950/80 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-zinc-400 transition hover:text-white">
              {l.label}
            </a>
          ))}
        </div>
        <div className="hidden items-center gap-3 md:flex">
          <Link href="/dashboard" className="text-sm text-zinc-300 hover:text-white">
            Open dashboard
          </Link>
          <ButtonLink href="/dashboard/upload" size="sm">
            Try the demo
          </ButtonLink>
        </div>
        <button
          className="rounded-lg p-2 text-zinc-300 hover:bg-ink-800 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>
      {open && (
        <div className="border-t border-ink-700 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-zinc-300 hover:bg-ink-800">
                {l.label}
              </a>
            ))}
            <Link href="/dashboard" className="rounded-lg px-3 py-2 text-zinc-300 hover:bg-ink-800">
              Open dashboard
            </Link>
            <ButtonLink href="/dashboard/upload" className="mt-2">
              Try the demo
            </ButtonLink>
          </div>
        </div>
      )}
    </header>
  );
}
